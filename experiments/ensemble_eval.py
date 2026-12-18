"""Average saved validation probabilities of several runs and score the ensemble."""
import sys
import numpy as np
from pathlib import Path
from sklearn.metrics import balanced_accuracy_score, f1_score
sys.argv += []
from harness import SPLITS
y = SPLITS['validation'].label.to_numpy()
prefix = sys.argv[1]
files = sorted(Path('probs').glob(prefix + '*.npy'))
P = [np.load(f) for f in files]
for f, p in zip(files, P):
    print(f'{f.stem:22s} single bal_acc={balanced_accuracy_score(y, p.argmax(1)):.4f}')
for k in range(2, len(P) + 1):
    avg = np.mean(P[:k], axis=0).argmax(1)
    print(f'ensemble of {k}: bal_acc={balanced_accuracy_score(y, avg):.4f} '
          f'macro_f1={f1_score(y, avg, average="macro"):.4f}')
