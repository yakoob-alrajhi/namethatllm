"""Load the saved final model and attribute new passages to an LLM.

    from predict_final import AttributionModel
    model = AttributionModel()          # loads camp_2026_outputs/final_model_stage4.pkl
    model.predict_text("Some prompt answer ...")

Command line:
    .venv/bin/python experiments/predict_final.py "some passage of text"
    .venv/bin/python experiments/predict_final.py --csv data/test.csv --out predictions.csv

The stack part needs only scikit-learn. The fingerprint part (the strong half)
re-encodes new text with the five frozen pretrained models, which needs
transformers and roughly 2.5 GB of cached weights on first use. Pass
use_fingerprints=False to run the weaker word/char/style stack alone.

Note: the one-passage-per-model assignment only makes sense for a whole batch
that covers every prompt once. For a single passage it is a no-op, so
predict_text uses the raw probabilities.
"""

import argparse
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from final_model import (FINGERPRINT_MAX_TOKENS, FINGERPRINT_MODELS,  # noqa: E402
                         assign_one_per_model, stack_proba, topic_groups)

DEFAULT_ARTIFACT = Path(__file__).resolve().parents[1] / 'camp_2026_outputs' / 'final_model_stage4.pkl'


class AttributionModel:
    def __init__(self, path=DEFAULT_ARTIFACT):
        self.path = Path(path)
        bundle = joblib.load(self.path)
        if bundle.get('kind') != 'name-that-llm/final-stage4':
            raise ValueError(f'{self.path} is not a final-stage4 artifact.')
        self.bundle = bundle
        self.class_names = bundle['class_names']
        self.stack = bundle['stack']
        self.fingerprints = bundle['fingerprints']
        self.fingerprint_weight = bundle['fingerprint_weight']
        self.fingerprint_models = bundle['fingerprint_models']
        self.max_tokens = bundle['fingerprint_max_tokens']
        self._encoders = {}

    # ---------------------------------------------------------------- encoding
    def _fingerprint_matrix(self, texts):
        """Same mean-pooled middle + last hidden layer as the notebook, but for new text."""
        import torch
        from transformers import AutoModel, AutoTokenizer

        device = 'mps' if torch.backends.mps.is_available() else 'cpu'
        texts = list(texts)
        out = {}
        with torch.no_grad():
            for name in self.fingerprint_models:
                if name not in self._encoders:
                    tok = AutoTokenizer.from_pretrained(name)
                    enc = AutoModel.from_pretrained(name, dtype=torch.float32).to(device).eval()
                    self._encoders[name] = (tok, enc)
                tok, enc = self._encoders[name]
                batch = tok(texts, truncation=True, max_length=self.max_tokens,
                            padding=True, return_tensors='pt').to(device)
                hidden = enc(**batch, output_hidden_states=True).hidden_states
                mask = batch['attention_mask'].unsqueeze(-1).float()
                pooled = torch.cat([(h * mask).sum(1) / mask.sum(1)
                                    for h in (hidden[-1], hidden[len(hidden) // 2])], 1)
                out[name] = pooled.float().cpu().numpy()
        return out

    def _fingerprint_proba(self, texts):
        mat = self._fingerprint_matrix(texts)
        probs = []
        for name in self.fingerprint_models:
            fitted = self.fingerprints[name]
            probs.append(fitted['clf'].predict_proba(fitted['scaler'].transform(mat[name])))
        return np.mean(probs, axis=0)

    # --------------------------------------------------------------- inference
    def predict_proba(self, texts, use_fingerprints=True):
        texts = list(texts)
        prob = stack_proba(self.stack, texts)
        if use_fingerprints:
            w = self.fingerprint_weight
            prob = w * self._fingerprint_proba(texts) + (1 - w) * prob
        return prob

    def predict_text(self, text, use_fingerprints=True, top_k=3):
        if not isinstance(text, str) or not text.strip():
            raise ValueError('Pass a non-empty passage of text.')
        prob = self.predict_proba([text], use_fingerprints)[0]
        order = np.argsort(prob)[::-1][:top_k]
        return {'candidate_model': self.class_names[int(order[0])],
                'confidence': float(prob[order[0]]),
                'top': [{'model': self.class_names[int(i)], 'probability': float(prob[i])}
                        for i in order]}

    def predict_frame(self, frame, text_column='text', use_fingerprints=True,
                      assignment=True):
        """Predict a whole table. The one-per-model assignment is applied when asked."""
        prob = self.predict_proba(frame[text_column], use_fingerprints)
        if assignment:
            pred = assign_one_per_model(prob, topic_groups(frame[text_column],
                                                           len(self.class_names)))
        else:
            pred = prob.argmax(axis=1)
        result = frame.copy()
        result['model'] = [self.class_names[int(i)] for i in pred]
        result['confidence'] = prob.max(axis=1)
        return result


def main(argv=None):
    parser = argparse.ArgumentParser(description='Attribute passages to the LLM that wrote them.')
    parser.add_argument('text', nargs='?', help='a single passage to classify')
    parser.add_argument('--csv', help='score every row of a CSV')
    parser.add_argument('--out', help='where to write the CSV result')
    parser.add_argument('--text-column', default='text')
    parser.add_argument('--stack-only', action='store_true',
                        help='skip the pretrained fingerprints (fast, weaker)')
    args = parser.parse_args(argv)

    model = AttributionModel()
    use_fingerprints = not args.stack_only

    if args.csv:
        frame = pd.read_csv(args.csv, dtype=str, keep_default_na=False)
        scored = model.predict_frame(frame, args.text_column, use_fingerprints)
        out = Path(args.out) if args.out else Path(args.csv).with_suffix('.predictions.csv')
        scored.to_csv(out, index=False)
        print(f'Wrote {out.resolve()} ({len(scored)} rows)')
        print(scored['model'].value_counts().to_string())
        return 0

    if not args.text:
        parser.error('give a passage to classify, or --csv FILE')

    result = model.predict_text(args.text, use_fingerprints)
    print(f"candidate model: {result['candidate_model']}  "
          f"(confidence {result['confidence']:.3f})")
    for row in result['top']:
        print(f"  {row['model']:<22s} {row['probability']:.3f}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
