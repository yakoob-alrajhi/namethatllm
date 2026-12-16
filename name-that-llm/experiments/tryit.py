"""Try the v2 model on your own text.
  python3 tryit.py file.txt            -> one passage (whole file)
  python3 tryit.py --batch folder/     -> every .txt file in the folder; uses the one-per-model trick if there are 18+
First run fits the model on all labelled data (a few minutes) and saves it; later runs reuse it."""
import sys, re, math, pathlib, joblib, numpy as np, pandas as pd, unicodedata, torch, warnings
warnings.filterwarnings('ignore')
src = open(pathlib.Path(__file__).with_name('stage3_cells.py')).read()
ns = {'re': re, 'np': np, 'math': math, 'class_names': list(range(18))}
import stage3_cells as s3
code = s3.CODE_FEATURES
exec(code[:code.index('return pred') + len('return pred')], ns)
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'camp_2026_outputs'
MODELS = ['microsoft/deberta-v3-small', 'microsoft/deberta-v3-base', 'microsoft/deberta-v3-large',
          'FacebookAI/roberta-base', 'FacebookAI/roberta-large']
SAVED = OUT / 'tryit_v2_model.joblib'

def clean_df():
    raw = pd.read_csv(ROOT / 'data/train.csv', dtype=str, keep_default_na=False)
    ok = raw[['id', 'model', 'prompt_id', 'text']].apply(lambda c: c.str.strip().ne('')).all(axis=1)
    df = raw.loc[ok].copy()
    df['_k'] = df.text.map(lambda t: re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', t)).strip())
    lc = df.groupby('_k')['model'].nunique()
    return df.loc[~df._k.isin(lc[lc > 1].index)].drop_duplicates('_k').reset_index(drop=True)

def fit():
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler
    df = clean_df(); classes = sorted(df.model.unique()); y = df.model.map({c: i for i, c in enumerate(classes)}).to_numpy()
    print('Fitting the word/char/style stack on', len(df), 'passages...', flush=True)
    stack = ns['StackedAttributor']().fit(df.text, y)
    heads = {}
    for m in MODELS:
        E = np.load(next(OUT.glob(f"fingerprints_{m.split('/')[-1]}_*.npy")))[:len(df)]
        sc = StandardScaler().fit(E); heads[m] = (sc, LogisticRegression(C=0.1, max_iter=4000).fit(sc.transform(E), y))
        print('  fitted fingerprint head for', m, flush=True)
    joblib.dump({'classes': classes, 'stack': stack.__dict__, 'heads': heads}, SAVED)

@torch.no_grad()
def fingerprints(texts, name):
    from transformers import AutoTokenizer, AutoModel
    tok = AutoTokenizer.from_pretrained(name); enc_model = AutoModel.from_pretrained(name, dtype=torch.float32).eval()
    enc = tok(texts, truncation=True, max_length=320, padding=True, return_tensors='pt')
    hs = enc_model(**enc, output_hidden_states=True).hidden_states; m = enc['attention_mask'].unsqueeze(-1).float()
    return torch.cat([(h * m).sum(1) / m.sum(1) for h in (hs[-1], hs[len(hs) // 2])], 1).numpy()

def predict(texts):
    M = joblib.load(SAVED); classes = M['classes']
    st = ns['StackedAttributor'](); st.__dict__.update(M['stack']); M['stack'] = st
    fp = np.mean([M['heads'][m][1].predict_proba(M['heads'][m][0].transform(fingerprints(texts, m))) for m in MODELS], 0)
    P = 0.4 * fp + 0.6 * M['stack'].predict_proba(texts)
    pred = P.argmax(1)
    if len(texts) >= 18:
        pred = ns['assign_one_per_model'](P, np.zeros(len(texts), dtype=int)) if len(texts) < 36 else pred
    return classes, P, pred

if __name__ == '__main__':
    if not SAVED.exists(): fit()
    if sys.argv[1] == '--batch':
        files = sorted(pathlib.Path(sys.argv[2]).glob('*.txt')); texts = [f.read_text() for f in files]
    else:
        files = [pathlib.Path(sys.argv[1])]; texts = [files[0].read_text()]
    classes, P, pred = predict(texts)
    for f, p, k in zip(files, P, pred):
        top = np.argsort(p)[::-1][:3]
        print(f'\n{f.name}: ANSWER = {classes[k]}')
        for i in top: print(f'   {classes[i]:24s} {p[i]:6.1%}')
