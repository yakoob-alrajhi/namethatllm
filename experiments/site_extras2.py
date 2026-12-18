"""Offline demo answers, confusion matrices and company-level threshold for the site.
Uses the held-out evaluation model: stack + 5 fingerprints fitted on train+validation."""
import json, math, re, numpy as np, pandas as pd, pathlib, warnings
warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import balanced_accuracy_score as bacc
from harness import SPLITS, CLASSES
import stage3_cells as s3
from tryit import clean_df
ns = {'re': re, 'np': np, 'math': math, 'class_names': CLASSES}
code = s3.CODE_FEATURES; exec(code[:code.index('return pred') + len('return pred')], ns)
OUT = pathlib.Path('../camp_2026_outputs')
df = clean_df(); row = {i: k for k, i in enumerate(df.id)}
T, V, H = SPLITS['train'], SPLITS['validation'], SPLITS['test']; TV = pd.concat([T, V], ignore_index=True)
MODELS = ['deberta-v3-small', 'deberta-v3-base', 'deberta-v3-large', 'roberta-base', 'roberta-large']
FP = {m: np.load(next(OUT.glob(f'fingerprints_{m}_*.npy'))) for m in MODELS}
def fitfp(fit):
    a = [row[i] for i in fit.id]; hs = []
    for m in MODELS:
        sc = StandardScaler().fit(FP[m][a]); hs.append((m, sc, LogisticRegression(C=0.1, max_iter=4000).fit(sc.transform(FP[m][a]), fit.label)))
    return hs
def fpp(hs, frame): b = [row[i] for i in frame.id]; return np.mean([c.predict_proba(sc.transform(FP[m][b])) for m, sc, c in hs], 0)
fam = np.array([c.split('-')[0] for c in CLASSES]); fams = sorted(set(fam))
def famprob(P): return np.stack([P[:, fam == f].sum(1) for f in fams], 1)
out = {}
# --- validation-chosen company threshold (train fit -> validation)
st = ns['StackedAttributor']().fit(T.text, T.label); Pv = 0.4 * fpp(fitfp(T), V) + 0.6 * st.predict_proba(V.text); yv = V.label.to_numpy()
Fv = famprob(Pv); fv_true = np.array([fams.index(fam[y]) for y in yv])
ct = next(t for t in np.round(np.arange(0.40, 0.96, 0.05), 2) if (Fv.argmax(1) == fv_true)[Fv.max(1) >= t].mean() >= 0.90)
# --- held-out model (train+val fit)
stv = ns['StackedAttributor']().fit(TV.text, TV.label); hs = fitfp(TV)
Ph = 0.4 * fpp(hs, H) + 0.6 * stv.predict_proba(H.text); yh = H.label.to_numpy()
pa = ns['assign_one_per_model'](Ph, ns['topic_groups'](H.text))
print('check held-out assignment', round(bacc(yh, pa), 4), 'single', round(bacc(yh, Ph.argmax(1)), 4))
cm = lambda p: [[int(((yh == i) & (p == j)).sum()) for j in range(18)] for i in range(18)]
out['cm_batch'] = cm(pa); out['cm_single'] = cm(Ph.argmax(1))
Fh = famprob(Ph); fh_true = np.array([fams.index(fam[y]) for y in yh]); acc = Fh.max(1) >= ct
low = Ph.max(1) < 0.38
out['company'] = {'threshold': float(ct), 'families': fams,
    'heldout_accepted_share': float(acc.mean()), 'heldout_accepted_accuracy': float((Fh.argmax(1) == fh_true)[acc].mean()),
    'below_model_threshold_share_with_company_answer': float((acc & low).sum() / low.sum()),
    'below_model_threshold_company_accuracy': float((Fh.argmax(1) == fh_true)[acc & low].mean())}
# --- offline answers for the site's samples and batch (all must be held-out passages)
s = open('../judges_site_v2/data.js').read(); D = json.loads(s[s.index('{'):s.index('\nwindow.DATA.extras')].rstrip().rstrip(';'))
import torch
from transformers import AutoTokenizer, AutoModel
torch.set_num_threads(4)
NAMES = {'deberta-v3-small': 'microsoft/deberta-v3-small', 'deberta-v3-base': 'microsoft/deberta-v3-base', 'deberta-v3-large': 'microsoft/deberta-v3-large', 'roberta-base': 'FacebookAI/roberta-base', 'roberta-large': 'FacebookAI/roberta-large'}
@torch.no_grad()
def embed(texts, name):
    tok = AutoTokenizer.from_pretrained(name); mod = AutoModel.from_pretrained(name, dtype=torch.float32).eval(); out = []
    for t in texts:
        e = tok([t], truncation=True, max_length=320, return_tensors='pt'); hs = mod(**e, output_hidden_states=True).hidden_states
        out.append(torch.cat([hs[-1].mean(1), hs[len(hs) // 2].mean(1)], 1)[0].numpy())
    return np.array(out)
heldpref = {t[:80] for t in H.text}
def answers(texts, assign):
    assert all(t[:80] in heldpref for t in texts), 'not a held-out passage'
    P = 0.4 * np.mean([c.predict_proba(sc.transform(embed(texts, NAMES[m]))) for m, sc, c in hs], 0) + 0.6 * stv.predict_proba(texts)
    style = stv.scaler.transform(np.array([ns['style_features'](t) for t in texts]))
    comp = {'word': stv.word_clf.predict_proba(stv.word_vec.transform(texts)), 'char': stv.char_clf.predict_proba(stv.char_vec.transform(texts)), 'style': stv.style_clf.predict_proba(style)}
    pred = ns['assign_one_per_model'](P, np.zeros(len(texts), int)) if assign else P.argmax(1)
    res = []
    for i in range(len(texts)):
        o = np.argsort(P[i])[::-1][:3]; L = int(pred[i])
        res.append({'predicted': CLASSES[L], 'confidence': float(P[i][L]), 'argmax': CLASSES[int(P[i].argmax())],
                    'top3': [{'model': CLASSES[j], 'prob': float(P[i][j])} for j in o],
                    'components': {k: float(v[i][L]) for k, v in comp.items()}, 'probs': [round(float(x), 4) for x in P[i]]})
    return res
out['offline_samples'] = answers([x['text'] for x in D['samples']], False)
bt = [x['text'] for x in D['batch']['items']]
ab = answers(bt, True); P_ = None
out['offline_batch'] = {'assignment': ab}
out['classes'] = CLASSES
json.dump(out, open('site_extras2.json', 'w'))
print(json.dumps(out['company'], indent=1))
print('samples:', [(r['predicted'], round(r['confidence'], 2)) for r in out['offline_samples']], [x['model'] for x in D['samples']])
print('batch assign correct:', sum(r['predicted'] == x['model'] for r, x in zip(out['offline_batch']['assignment'], D['batch']['items'])), '/18')
