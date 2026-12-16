"""No-rules accuracy push: strong classical models + style features, scored with
5-fold prompt-grouped CV on train+validation prompts. Held-out test prompts are never used."""
import re, sys, time, unicodedata
import numpy as np, pandas as pd
from scipy.sparse import hstack, csr_matrix
from sklearn.model_selection import train_test_split, GroupKFold
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score

df = pd.read_csv('../data/train.csv', dtype=str, keep_default_na=False)
p = sorted(df.prompt_id.unique())
tr, r = train_test_split(p, test_size=.3, random_state=42)
va, te = train_test_split(r, test_size=.5, random_state=42)
D = df[df.prompt_id.isin(tr + va)].reset_index(drop=True)
classes = sorted(D.model.unique()); y = D.model.map({c: i for i, c in enumerate(classes)}).to_numpy()
folds = list(GroupKFold(5).split(D, groups=D.prompt_id))

PUNCT = ['—', '–', '-', '’', "'", '“', '”', '"', ';', ':', ',', '.', '(', '*', '?', '!', '…']
def style(t):
    sents = [s for s in re.split(r'(?<=[.!?])\s+', t.strip()) if s]
    words = re.findall(r"\w+", t)
    wl = [len(w) for w in words] or [0]
    sl = [len(re.findall(r'\w+', s)) for s in sents] or [0]
    f = [len(t), len(words), len(sents), np.mean(sl), np.std(sl), np.mean(wl),
         len(set(w.lower() for w in words)) / max(len(words), 1),
         sum(c.isupper() for c in t) / max(len(t), 1), t.count(',') / max(len(sents), 1)]
    f += [t.count(c) / max(len(words), 1) for c in PUNCT]
    f += [float(c in t) for c in PUNCT]
    return f
S = np.array([style(t) for t in D.text])

def word_vec(): return TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=False,
                                       token_pattern=r"\w+|[^\w\s]", min_df=2)
def char_vec(): return TfidfVectorizer(analyzer='char', ngram_range=(1, 4), sublinear_tf=True,
                                       lowercase=False, min_df=2, max_features=200_000)

def softmax(z): z = z - z.max(1, keepdims=True); e = np.exp(z); return e / e.sum(1, keepdims=True)

OOF = {k: np.zeros((len(D), len(classes))) for k in ['word_lr', 'word_svm', 'char_lr', 'style_lr', 'all_lr']}
t0 = time.time()
for a, b in folds:
    wv, cv = word_vec(), char_vec()
    Xw, Xwb = wv.fit_transform(D.text[a]), wv.transform(D.text[b])
    Xc, Xcb = cv.fit_transform(D.text[a]), cv.transform(D.text[b])
    sc = StandardScaler().fit(S[a]); Sa, Sb = sc.transform(S[a]), sc.transform(S[b])
    OOF['word_lr'][b] = LogisticRegression(C=10, max_iter=3000).fit(Xw, y[a]).predict_proba(Xwb)
    OOF['word_svm'][b] = softmax(3 * LinearSVC(C=0.5).fit(Xw, y[a]).decision_function(Xwb))
    OOF['char_lr'][b] = LogisticRegression(C=10, max_iter=3000).fit(Xc, y[a]).predict_proba(Xcb)
    OOF['style_lr'][b] = LogisticRegression(C=1, max_iter=3000).fit(Sa, y[a]).predict_proba(Sb)
    Xa = hstack([Xw, Xc, csr_matrix(Sa * 0.3)]).tocsr(); Xb = hstack([Xwb, Xcb, csr_matrix(Sb * 0.3)]).tocsr()
    OOF['all_lr'][b] = softmax(3 * LinearSVC(C=0.3).fit(Xa, y[a]).decision_function(Xb))
    print(f'fold done {time.time() - t0:.0f}s', flush=True)

def ba(P): return balanced_accuracy_score(y, P.argmax(1))
for k, P in OOF.items():
    print(f'{k:10s} grouped-CV bal_acc={ba(P):.4f}')
np.savez('stack_oof.npz', y=y, **OOF)
blends = {'word_lr+char_lr': OOF['word_lr'] + OOF['char_lr'],
          'word_lr+char_lr+style': OOF['word_lr'] + OOF['char_lr'] + 0.5 * OOF['style_lr'],
          'svm+word_lr+char_lr': OOF['word_svm'] + OOF['word_lr'] + OOF['char_lr'],
          'everything': sum(OOF.values())}
for k, P in blends.items():
    print(f'blend {k:24s} grouped-CV bal_acc={ba(P):.4f}')
