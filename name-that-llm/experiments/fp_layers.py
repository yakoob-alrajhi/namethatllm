"""Overnight: mean-pooled fingerprints from EVERY layer of a frozen model (train+val prompts only, same rows as stack_cv.py).
Saves emb_layers_{TAG}.npy with shape (n, layers, hidden) in float16."""
import sys, time, numpy as np, pandas as pd, torch
from transformers import AutoTokenizer, AutoModel
from sklearn.model_selection import train_test_split
MODEL, TAG = sys.argv[1], sys.argv[2]
torch.set_num_threads(4)
df = pd.read_csv('../data/train.csv', dtype=str, keep_default_na=False)
p = sorted(df.prompt_id.unique())
tr, r = train_test_split(p, test_size=.3, random_state=42)
va, te = train_test_split(r, test_size=.5, random_state=42)
D = df[df.prompt_id.isin(tr + va)].reset_index(drop=True)
t0 = time.time()
tok = AutoTokenizer.from_pretrained(MODEL)
if tok.pad_token is None: tok.pad_token = tok.eos_token
model = AutoModel.from_pretrained(MODEL, dtype=torch.float32).eval()
order = np.argsort(D.text.str.len().to_numpy()); E = None
with torch.no_grad():
    for s in range(0, len(D), 16):
        idx = order[s:s + 16]
        enc = tok(list(D.text.iloc[idx]), truncation=True, max_length=320, padding=True, return_tensors='pt')
        hs = model(**enc, output_hidden_states=True).hidden_states
        m = enc['attention_mask'].unsqueeze(-1).float()
        pooled = torch.stack([(h * m).sum(1) / m.sum(1) for h in hs[1:]], 1).numpy()
        if E is None: E = np.zeros((len(D),) + pooled.shape[1:], dtype=np.float16)
        E[idx] = pooled
np.save(f'emb_layers_{TAG}.npy', E)
print(f'{TAG}: {E.shape} in {time.time() - t0:.0f}s', flush=True)
