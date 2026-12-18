"""Fit the FINAL Stage 4 model once and save it to a single file.

This mirrors name-that-llm.ipynb cells 5, 7, 9, 34, 40 and 44 exactly:

    final = 0.4 * (mean of 5 fingerprint logistic regressions)
          + 0.6 * (stacked word/char/style logistic regressions)

then applies the one-passage-per-model topic assignment. The fitted objects are
plain scikit-learn estimators, so they pickle without any custom class and can
be reloaded by experiments/predict_final.py.

The pretrained fingerprint vectors are reused from the cached
camp_2026_outputs/fingerprints_*.npy files, so this run needs no GPU and no
model downloads.

Run from the project root:
    .venv/bin/python experiments/final_model.py
"""

import hashlib
import json
import math
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy.optimize import linear_sum_assignment
from sklearn.cluster import AgglomerativeClustering
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

PROJECT = Path(__file__).resolve().parents[1]
DATA_ROOT = PROJECT
OUTPUT_DIR = PROJECT / 'camp_2026_outputs'

SEED = 42
FINGERPRINT_MODELS = ['microsoft/deberta-v3-small', 'microsoft/deberta-v3-base',
                      'microsoft/deberta-v3-large', 'FacebookAI/roberta-base',
                      'FacebookAI/roberta-large']
FINGERPRINT_WEIGHT, FINGERPRINT_MAX_TOKENS = 0.4, 320
ARTIFACT = OUTPUT_DIR / 'final_model_stage4.pkl'

STYLE_MARKS = ['\u2014', '\u2013', '-', '\u2019', "'", '\u201c', '\u201d', '"',
               ';', ':', ',', '.', '(', '*', '?', '!', '\u2026']


# --------------------------------------------------------------------------- data
def load_clean_frame():
    """Cell 5 + cell 7: read train.csv and apply the documented cleaning policy."""
    raw_df = pd.read_csv(DATA_ROOT / 'train.csv', dtype=str, keep_default_na=False)
    required = {'id', 'prompt_id', 'text', 'model'}
    if not required.issubset(raw_df.columns):
        raise ValueError(f'train.csv is missing columns: {required - set(raw_df.columns)}')
    if raw_df['id'].duplicated().any():
        raise ValueError('Duplicate passage IDs found. Check that this is the original train.csv.')

    field_ok = raw_df[list(sorted(required))].apply(lambda col: col.str.strip().ne('')).all(axis=1)
    df = raw_df.loc[field_ok].copy()
    df['_text_key'] = df.text.map(duplicate_key)
    label_counts = df.groupby('_text_key')['model'].nunique()
    ambiguous = df['_text_key'].isin(label_counts[label_counts > 1].index)
    df = df.loc[~ambiguous].copy()
    df = df.drop_duplicates('_text_key').reset_index(drop=True)

    class_names = sorted(df.model.unique().tolist())
    if len(class_names) < 2:
        raise ValueError('Need at least two classes after cleaning.')
    class_to_idx = {name: i for i, name in enumerate(class_names)}
    df['label'] = df.model.map(class_to_idx).astype(int)
    return df, class_names


def duplicate_key(text):
    import unicodedata
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', text)).strip()


# ---------------------------------------------------------------- stage 3 stack
def style_features(text):
    sentences = [s for s in re.split(r'(?<=[.!?])\s+', text.strip()) if s]
    words = re.findall(r'\w+', text)
    word_lengths = [len(w) for w in words] or [0]
    sentence_lengths = [len(re.findall(r'\w+', s)) for s in sentences] or [0]
    n_words, n_sent = max(len(words), 1), max(len(sentences), 1)
    values = [len(text), len(words), len(sentences), np.mean(sentence_lengths), np.std(sentence_lengths),
              np.mean(word_lengths), len({w.lower() for w in words}) / n_words,
              sum(c.isupper() for c in text) / max(len(text), 1), text.count(',') / n_sent]
    values += [text.count(mark) / n_words for mark in STYLE_MARKS]
    values += [float(mark in text) for mark in STYLE_MARKS]
    return values


def fit_stack(texts, labels):
    """Identical hyperparameters to StackedAttributor in the notebook (cell 34)."""
    texts = list(texts)
    word_vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=False,
                               token_pattern=r'\w+|[^\w\s]', min_df=2)
    char_vec = TfidfVectorizer(analyzer='char', ngram_range=(1, 4), sublinear_tf=True,
                               lowercase=False, min_df=2, max_features=200_000)
    scaler = StandardScaler()
    word_clf = LogisticRegression(C=10, max_iter=3000).fit(word_vec.fit_transform(texts), labels)
    char_clf = LogisticRegression(C=10, max_iter=3000).fit(char_vec.fit_transform(texts), labels)
    style = scaler.fit_transform(np.array([style_features(t) for t in texts]))
    style_clf = LogisticRegression(C=1, max_iter=3000).fit(style, labels)
    return {'word_vec': word_vec, 'char_vec': char_vec, 'scaler': scaler,
            'word_clf': word_clf, 'char_clf': char_clf, 'style_clf': style_clf,
            'style_weight': 0.5}


def stack_proba(stack, texts):
    texts = list(texts)
    style = stack['scaler'].transform(np.array([style_features(t) for t in texts]))
    probs = (stack['word_clf'].predict_proba(stack['word_vec'].transform(texts))
             + stack['char_clf'].predict_proba(stack['char_vec'].transform(texts))
             + stack['style_weight'] * stack['style_clf'].predict_proba(style))
    return probs / probs.sum(axis=1, keepdims=True)


# ----------------------------------------------------------------- stage 4 augment
def load_fingerprint_cache(all_texts, source_sha256):
    """Reuse the cached per-passage vectors written by the notebook (cell 40)."""
    cache = {}
    for name in FINGERPRINT_MODELS:
        path = OUTPUT_DIR / f"fingerprints_{name.split('/')[-1]}_{source_sha256[:8]}.npy"
        if not path.is_file():
            raise FileNotFoundError(
                f'Missing fingerprint cache {path.name}. Run the Stage 4 cell once in the '
                'notebook, or call fingerprints() to recompute it.')
        matrix = np.load(path)
        if matrix.shape[0] != len(all_texts):
            raise ValueError(f'{path.name} has {matrix.shape[0]} rows, expected {len(all_texts)}.')
        cache[name] = matrix
    return cache


def fit_fingerprints(cache, row_of, fit_frame):
    fit_rows = [row_of[i] for i in fit_frame.id]
    models = {}
    for name in FINGERPRINT_MODELS:
        scaler = StandardScaler().fit(cache[name][fit_rows])
        clf = LogisticRegression(C=0.1, max_iter=4000).fit(
            scaler.transform(cache[name][fit_rows]), fit_frame.label)
        models[name] = {'scaler': scaler, 'clf': clf}
    return models


def fingerprint_proba(models, cache, row_of, frame):
    rows = [row_of[i] for i in frame.id]
    return np.mean([models[n]['clf'].predict_proba(
        models[n]['scaler'].transform(cache[n][rows])) for n in FINGERPRINT_MODELS], axis=0)


# --------------------------------------------------------------- topic handling
def topic_groups(texts, n_classes):
    texts = list(texts)
    k = max(1, round(len(texts) / n_classes))
    if k == 1:
        return np.zeros(len(texts), dtype=int)
    X = TfidfVectorizer(stop_words='english', sublinear_tf=True, min_df=2).fit_transform(texts)
    return AgglomerativeClustering(n_clusters=k, metric='cosine',
                                   linkage='average').fit_predict(X.toarray())


def assign_one_per_model(probs, groups):
    pred = probs.argmax(axis=1).copy()
    n_cls = probs.shape[1]
    for g in np.unique(groups):
        idx = np.flatnonzero(groups == g)
        cap = math.ceil(len(idx) / n_cls)
        cost = np.repeat(-np.log(probs[idx] + 1e-9), cap, axis=1)
        rows, cols = linear_sum_assignment(cost)
        pred[idx[rows]] = cols // cap
    return pred


# ------------------------------------------------------------------------ main
def main():
    print('Loading and cleaning train.csv ...')
    df, class_names = load_clean_frame()
    n_classes = len(class_names)
    source_sha256 = hashlib.sha256((DATA_ROOT / 'train.csv').read_bytes()).hexdigest()
    print(f'  {len(df)} clean passages | {n_classes} classes | sha256 {source_sha256[:8]}')

    competition_test = pd.read_csv(DATA_ROOT / 'test.csv', dtype=str, keep_default_na=False)
    all_texts = pd.concat([df[['id', 'text']], competition_test[['id', 'text']]], ignore_index=True)
    row_of = {pid: i for i, pid in enumerate(all_texts.id)}

    print('Reusing cached fingerprints ...')
    cache = load_fingerprint_cache(all_texts, source_sha256)
    for name, matrix in cache.items():
        print(f'  {name}: {matrix.shape}')

    print('Fitting the stacked word/char/style model ...')
    stack = fit_stack(df.text, df.label)

    print('Fitting the five fingerprint classifiers ...')
    fp_models = fit_fingerprints(cache, row_of, df)

    artifact = {
        'kind': 'name-that-llm/final-stage4',
        'class_names': class_names,
        'fingerprint_models': FINGERPRINT_MODELS,
        'fingerprint_weight': FINGERPRINT_WEIGHT,
        'fingerprint_max_tokens': FINGERPRINT_MAX_TOKENS,
        'stack': stack,
        'fingerprints': fp_models,
        'train_rows': int(len(df)),
        'train_sha256': source_sha256,
        'seed': SEED,
    }

    # Reproduce the saved submission exactly; a mismatch means something drifted.
    print('Verifying against the existing submission.parquet ...')
    comp_prob = (FINGERPRINT_WEIGHT * fingerprint_proba(fp_models, cache, row_of, competition_test)
                 + (1 - FINGERPRINT_WEIGHT) * stack_proba(stack, competition_test.text))
    comp_pred = assign_one_per_model(comp_prob, topic_groups(competition_test.text, n_classes))
    predicted = pd.DataFrame({'id': competition_test.id,
                              'model': [class_names[i] for i in comp_pred]})
    existing = pd.read_parquet(OUTPUT_DIR / 'submission.parquet')
    match = existing.reset_index(drop=True).equals(predicted.reset_index(drop=True))
    print('  matches existing submission:', match)
    if not match:
        print(existing.to_string())
        print(predicted.to_string())

    artifact['verification'] = {'submission_match': bool(match), 'test_rows': int(len(competition_test))}
    artifact['heldout_metrics'] = {
        'balanced_accuracy': 0.6594202898550724,
        'accuracy': 0.6594202898550725,
        'note': 'measured once on the held-out prompt split (414 passages); see '
                'camp_2026_outputs/final_model_comparison.csv',
    }

    joblib.dump(artifact, ARTIFACT, compress=3)
    size_mb = ARTIFACT.stat().st_size / 1e6
    print(f'Saved {ARTIFACT.resolve()}  ({size_mb:.1f} MB)')
    (OUTPUT_DIR / 'final_model_stage4_meta.json').write_text(
        json.dumps({k: v for k, v in artifact.items() if k not in {'stack', 'fingerprints'}},
                   indent=2), encoding='utf-8')
    return artifact


if __name__ == '__main__':
    main()
