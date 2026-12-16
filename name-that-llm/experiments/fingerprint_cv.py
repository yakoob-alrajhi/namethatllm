"""'Fingerprint' approach: a frozen pretrained transformer reads every passage once
(mean-pooled hidden states = the fingerprint), then logistic regression learns which
fingerprints belong to which model. Scored with the same 5-fold prompt-grouped CV as the
stacked model (train+validation prompts only), alone and blended with the stack's
out-of-fold probabilities, with and without the one-per-model assignment."""
import sys, time
import numpy as np, pandas as pd, torch
from transformers import AutoTokenizer, AutoModel
from sklearn.model_selection import train_test_split, GroupKFold
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score as bacc
from assign import topic_groups, assign

MODEL, TAG = sys.argv[1], sys.argv[2]
torch.set_num_threads(4)
df = pd.read_csv('../data/train.csv', dtype=str, keep_default_na=False)
p = sorted(df.prompt_id.unique())
tr, r = train_test_split(p, test_size=.3, random_state=42)
va, te = train_test_split(r, test_size=.5, random_state=42)
D = df[df.prompt_id.isin(tr + va)].reset_index(drop=True)   # same rows/order as stack_cv.py
Z = np.load('stack_oof.npz'); y = Z['y']
folds = list(GroupKFold(5).split(D, groups=D.prompt_id))

t0 = time.time()
tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModel.from_pretrained(MODEL, dtype=torch.float32).eval()
feats = []
order = np.argsort(D.text.str.len().to_numpy())
with torch.no_grad():
    for s in range(0, len(D), 32):
        idx = order[s:s + 32]
        enc = tok(list(D.text.iloc[idx]), truncation=True, max_length=320, padding=True, return_tensors='pt')
        hs = model(**enc, output_hidden_states=True).hidden_states
        m = enc['attention_mask'].unsqueeze(-1).float()
        # mean-pool the last and a middle layer: middle layers often keep more surface style
        pooled = [(h * m).sum(1) / m.sum(1) for h in (hs[-1], hs[len(hs) // 2])]
        feats.append((idx, torch.cat(pooled, 1).numpy()))
E = np.zeros((len(D), feats[0][1].shape[1]), dtype=np.float32)
for idx, f in feats:
    E[idx] = f
np.save(f'emb_{TAG}.npy', E)
print(f'{TAG}: embeddings {E.shape} in {time.time() - t0:.0f}s', flush=True)

stack = Z['word_lr'] + Z['char_lr'] + 0.5 * Z['style_lr']; stack /= stack.sum(1, keepdims=True)
best = None
for C in [0.1, 0.3, 1.0]:
    F = np.zeros_like(stack)
    for a, b in folds:
        sc = StandardScaler().fit(E[a])
        F[b] = LogisticRegression(C=C, max_iter=4000).fit(sc.transform(E[a]), y[a]).predict_proba(sc.transform(E[b]))
    print(f'{TAG} C={C} fingerprint alone plain={bacc(y, F.argmax(1)):.4f}', flush=True)
    if best is None or bacc(y, F.argmax(1)) > best[0]:
        best = (bacc(y, F.argmax(1)), C, F)
_, C, F = best
np.save(f'fp_oof_{TAG}.npy', F)
groups = [topic_groups(D.text[b].tolist()) for _, b in folds]
for w in [0.0, 0.2, 0.35, 0.5]:
    P = w * F + (1 - w) * stack
    pa = P.argmax(1).copy()
    for (a, b), g in zip(folds, groups):
        pa[b] = assign(P[b], g)
    print(f'{TAG} C={C} w_fp={w:.2f} plain={bacc(y, P.argmax(1)):.4f} assigned={bacc(y, pa):.4f}', flush=True)
