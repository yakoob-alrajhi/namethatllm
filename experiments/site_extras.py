"""Extra evidence for the judges site: validation-chosen review threshold, top-3/family metrics,
occlusion examples, timing. Writes site_extras.json."""
import json, time, math, re, numpy as np, warnings
warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score as bacc
from harness import SPLITS, CLASSES
import stage3_cells as s3
ns = {'re': re, 'np': np, 'math': math, 'class_names': CLASSES}
code = s3.CODE_FEATURES; exec(code[:code.index('return pred') + len('return pred')], ns)
import pandas as pd, pathlib
from tryit import clean_df
OUT = pathlib.Path('../camp_2026_outputs')
df = clean_df(); row = {i: k for k, i in enumerate(df.id)}
T, V, H = SPLITS['train'], SPLITS['validation'], SPLITS['test']
TV = pd.concat([T, V], ignore_index=True)
MODELS = ['deberta-v3-small', 'deberta-v3-base', 'deberta-v3-large', 'roberta-base', 'roberta-large']
FP = {m: np.load(next(OUT.glob(f'fingerprints_{m}_*.npy'))) for m in MODELS}
def fp_proba(fit, pred):
    a = [row[i] for i in fit.id]; b = [row[i] for i in pred.id]; ps = []
    for m in MODELS:
        sc = StandardScaler().fit(FP[m][a]); ps.append(LogisticRegression(C=0.1, max_iter=4000).fit(sc.transform(FP[m][a]), fit.label).predict_proba(sc.transform(FP[m][b])))
    return np.mean(ps, 0)
t0 = time.time(); stack_tr = ns['StackedAttributor']().fit(T.text, T.label); stack_fit_s = time.time() - t0
Pv = 0.4 * fp_proba(T, V) + 0.6 * stack_tr.predict_proba(V.text); yv = V.label.to_numpy()
stack_tv = ns['StackedAttributor']().fit(TV.text, TV.label)
Ph = 0.4 * fp_proba(TV, H) + 0.6 * stack_tv.predict_proba(H.text); yh = H.label.to_numpy()
fam = lambda i: CLASSES[i].split('-')[0]
def summary(P, y, t=None):
    top = P.max(1); pred = P.argmax(1); ok = pred == y
    r = {'single_bal_acc': bacc(y, pred), 'top3': float(np.mean([y[i] in np.argsort(P[i])[-3:] for i in range(len(y))])),
         'family': float(np.mean([fam(a) == fam(b) for a, b in zip(y, pred)]))}
    if t is not None:
        acc = top >= t
        r.update({'threshold': t, 'coverage': float(acc.mean()), 'accepted_accuracy': float(ok[acc].mean()),
                  'wrong_rate_accepted': float(1 - ok[acc].mean()), 'routed_to_review': float(1 - acc.mean())})
    return r
# validation: smallest threshold whose accepted accuracy >= 70%
curve = []
for t in np.round(np.arange(0.10, 0.80, 0.02), 2):
    acc = Pv.max(1) >= t
    if acc.sum() >= 10: curve.append((float(t), float(acc.mean()), float((Pv.argmax(1) == yv)[acc].mean())))
t_star = next(t for t, c, a in curve if a >= 0.70)
res = {'validation': summary(Pv, yv, t_star), 'heldout': summary(Ph, yh, t_star), 'val_curve': curve,
       'stack_fit_seconds_train': round(stack_fit_s, 1)}
hc = []
for t, _, _ in curve:
    acc = Ph.max(1) >= t
    if acc.sum(): hc.append((t, float(acc.mean()), float((Ph.argmax(1) == yh)[acc].mean())))
res['heldout_curve'] = hc
# occlusion on validation with the train-fit stack: 2 correct, 2 wrong (most confident)
pred = Pv.argmax(1); conf = Pv.max(1)
def occl(text, label, w=6):
    words = text.split(); spans = []; base = stack_tr.predict_proba([text])[0][label]
    cands = [' '.join(words[:i] + ['<unk>'] * len(words[i:i + w]) + words[i + w:]) for i in range(0, len(words), 3)]
    drops = base - stack_tr.predict_proba(cands)[:, label]
    for k in np.argsort(drops)[::-1][:3]:
        i = 3 * k; spans.append({'span': ' '.join(words[i:i + w]), 'drop': float(drops[k])})
    return float(base), spans
ex = []
for want, n in [(True, 2), (False, 2)]:
    idx = [i for i in np.argsort(conf)[::-1] if (pred[i] == yv[i]) == want and 70 <= len(V.text[i].split()) <= 160][:n]
    for i in idx:
        b, sp = occl(V.text[i], int(pred[i]))
        ex.append({'correct': want, 'true': CLASSES[yv[i]], 'predicted': CLASSES[pred[i]], 'confidence': float(conf[i]),
                   'stack_score': b, 'text': V.text[i], 'spans': sp})
res['occlusion'] = ex
json.dump(res, open('site_extras.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in res.items() if k not in ('occlusion', 'val_curve', 'heldout_curve')}, indent=1))
for e in ex: print(e['correct'], e['true'], '->', e['predicted'], round(e['confidence'], 2), [s['span'] for s in e['spans']])
