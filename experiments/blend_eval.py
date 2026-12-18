"""Blend stacked-model and transformer validation probabilities; score plain and with assignment."""
import sys, numpy as np
from sklearn.metrics import balanced_accuracy_score as bacc
from harness import SPLITS
from assign import topic_groups, assign
V = SPLITS['validation']; y = V.label.to_numpy()
S = np.load('probs/stack_val.npy'); g = topic_groups(V.text.tolist())
for f in sys.argv[1:]:
    D = np.load(f)
    for w in [0.0, 0.3, 0.5, 0.7, 1.0]:
        P = w * D + (1 - w) * S
        print(f'{f.split("/")[-1]:24s} w_transformer={w:.1f} plain={bacc(y, P.argmax(1)):.4f} assigned={bacc(y, assign(P, g)):.4f}')
