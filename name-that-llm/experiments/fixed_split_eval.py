"""Fixed-split check: stack + 5 fingerprints (+ optional fine-tuned DeBERTa) on the validation split."""
import sys, glob, numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score as bacc
from harness import SPLITS, CLASSES
from assign import topic_groups, assign
df = pd.read_csv('../data/train.csv', dtype=str, keep_default_na=False)
p = sorted(df.prompt_id.unique())
tr, r = train_test_split(p, test_size=.3, random_state=42)
va, te = train_test_split(r, test_size=.5, random_state=42)
D = df[df.prompt_id.isin(tr + va)].reset_index(drop=True)
pos = {i: k for k, i in enumerate(D.id)}
T, V = SPLITS['train'], SPLITS['validation']
ti = np.array([pos[i] for i in T.id]); vi = np.array([pos[i] for i in V.id])
y, yv = T.label.to_numpy(), V.label.to_numpy()
fps = []
for tag in ['deberta_small', 'deberta_base', 'deberta_large', 'roberta_base', 'roberta_large']:
    E = np.load(f'emb_{tag}.npy'); sc = StandardScaler().fit(E[ti])
    P = LogisticRegression(C=0.1, max_iter=4000).fit(sc.transform(E[ti]), y).predict_proba(sc.transform(E[vi]))
    print(f'{tag:14s} alone {bacc(yv, P.argmax(1)):.4f}', flush=True); fps.append(P)
FP = np.mean(fps, 0); np.save('probs/fp5_val.npy', FP)
S = np.load('probs/stack_val.npy'); g = topic_groups(V.text.tolist())
def show(name, P): print(f'{name:40s} plain={bacc(yv, P.argmax(1)):.4f} assigned={bacc(yv, assign(P, g)):.4f}', flush=True)
show('stack', S)
base = 0.4 * FP + 0.6 * S; show('stack+fp5 (w=0.4)', base)
for f in sorted(glob.glob('probs/deberta_small_ep*.npy')):
    Dt = np.load(f)
    for w in [0.1, 0.2, 0.3]:
        show(f'{f.split("/")[-1]} +{w}', w * Dt + (1 - w) * base)
