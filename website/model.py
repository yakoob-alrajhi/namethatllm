"""Adapter between the saved Stage 4 model and the judges-site API."""
import os
import sys
from pathlib import Path

import numpy as np

PROJECT_ROOT = Path(os.environ.get(
    'NAME_THAT_LLM_PROJECT',
    Path(__file__).resolve().parent.parent,
)).expanduser().resolve()
if not (PROJECT_ROOT / 'camp_2026_outputs' / 'final_model_stage4.pkl').is_file():
    raise FileNotFoundError(
        'Could not find camp_2026_outputs/final_model_stage4.pkl under '
        f'{PROJECT_ROOT}. Set NAME_THAT_LLM_PROJECT to the project directory.'
    )

sys.path.insert(0, str(PROJECT_ROOT))
from experiments.final_model import (  # noqa: E402
    assign_one_per_model,
    style_features,
    topic_groups,
)
from experiments.predict_final import AttributionModel  # noqa: E402


class Demo:
    def __init__(self):
        self.model = AttributionModel()
        self.class_names = self.model.class_names
        self.meta = {
            'classes': len(self.class_names),
            'fingerprint_models': self.model.fingerprint_models,
            'fingerprint_weight': self.model.fingerprint_weight,
            'scorer': 'stack+fingerprints',
        }

    def predict(self, texts, assignment=None):
        texts = list(texts)
        if not texts:
            raise ValueError('Pass at least one passage to predict.')

        probs = self.model.predict_proba(texts, use_fingerprints=True)
        stack = self.model.stack
        style = stack['scaler'].transform(
            np.asarray([style_features(text) for text in texts])
        )
        components = {
            'word': stack['word_clf'].predict_proba(
                stack['word_vec'].transform(texts)
            ),
            'char': stack['char_clf'].predict_proba(
                stack['char_vec'].transform(texts)
            ),
            'style': stack['style_clf'].predict_proba(style),
        }

        if assignment is None:
            assignment = len(texts) > 1
        groups = topic_groups(texts, len(self.class_names)) if assignment else None
        predictions = (
            assign_one_per_model(probs, groups)
            if groups is not None
            else probs.argmax(axis=1)
        )

        results = []
        for i, text in enumerate(texts):
            order = np.argsort(probs[i])[::-1][:3]
            label = int(predictions[i])
            results.append({
                'text': text,
                'predicted': self.class_names[label],
                'confidence': float(probs[i][label]),
                'top3': [
                    {'model': self.class_names[int(j)], 'prob': float(probs[i][j])}
                    for j in order
                ],
                'components': {
                    name: float(values[i][label])
                    for name, values in components.items()
                },
                'argmax': self.class_names[int(probs[i].argmax())],
            })

        return {
            'mode': 'assignment' if groups is not None else 'single',
            'scorer': self.meta['scorer'],
            'results': results,
        }
