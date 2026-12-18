"""Grouped 5-fold CV (train+val prompts) for fingerprint variants. Usage: layer_cv.py RULE TAG1 TAG2 ...
RULE: midlast (middle+last layer, as in v2) | quarter (layers at 1/4, 1/2, 3/4, last).
Tags with emb_layers_{TAG}.npy use that file; others fall back to emb_{TAG}.npy (mid+last, v2)."""
import sys, os, numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, GroupKFold
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score as bacc
from assign import topic_groups, assign
RULE, TAGS = sys.argv[1], sys.argv[2:]
df = pd.read_csv('../data/train.csv', dtype=str, keep_default_na=False)
p = sorted(df.prompt_id.unique())
tr, r = train_test_split(p, test_size=.3, random_state=42)
va, te = train_test_split(r, test_size=.5, random_state=42)
D = df[df.prompt_id.isin(tr + va)].reset_index(drop=True)
Z = np.load('stack_oof.npz'); y = Z['y']
folds = list(GroupKFold(5).split(D, groups=D.prompt_id))
stack = Z['word_lr'] + Z['char_lr'] + 0.5 * Z['style_lr']; stack /= stack.sum(1, keepdims=True)
def feats(tag):
    f = f'emb_layers_{tag}.npy'
    if not os.path.exists(f): return np.load(f'emb_{tag}.npy')
    L = np.load(f).astype(np.float32); n = L.shape[1]
    pick = [n // 2 - 1, n - 1] if RULE == 'midlast' else [n // 4 - 1, n // 2 - 1, 3 * n // 4 - 1, n - 1]
    return L[:, pick].reshape(len(L), -1)
probs = []
for tag in TAGS:
    cache = f'oof_{RULE}_{tag}.npy'
    if os.path.exists(cache): F = np.load(cache)
    else:
        E = feats(tag); F = np.zeros_like(stack)
        for a, b in folds:
            sc = StandardScaler().fit(E[a])
            F[b] = LogisticRegression(C=0.1, max_iter=4000).fit(sc.transform(E[a]), y[a]).predict_proba(sc.transform(E[b]))
        np.save(cache, F)
    print(f'{RULE} {tag:14s} alone={bacc(y, F.argmax(1)):.4f}', flush=True); probs.append(F)
FP = np.mean(probs, 0)
groups = [topic_groups(D.text[b].tolist()) for _, b in folds]
P = 0.4 * FP + 0.6 * stack; pa = P.argmax(1).copy()
for (a, b), g in zip(folds, groups): pa[b] = assign(P[b], g)
print(f'BLEND {RULE} [{" ".join(TAGS)}] fp_alone={bacc(y, FP.argmax(1)):.4f} plain={bacc(y, P.argmax(1)):.4f} assigned={bacc(y, pa):.4f}', flush=True)
