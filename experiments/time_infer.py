import time, json, numpy as np, warnings, torch
warnings.filterwarnings('ignore')
from transformers import AutoTokenizer, AutoModel
from harness import SPLITS
torch.set_num_threads(4)
texts = list(SPLITS['test'].text[:18])
M = ['microsoft/deberta-v3-small', 'microsoft/deberta-v3-base', 'microsoft/deberta-v3-large', 'FacebookAI/roberta-base', 'FacebookAI/roberta-large']
t0 = time.time(); enc = [(AutoTokenizer.from_pretrained(m), AutoModel.from_pretrained(m, dtype=torch.float32).eval()) for m in M]; load = time.time() - t0
with torch.no_grad():
    t0 = time.time()
    for tok, mod in enc: mod(**tok(texts[:1], truncation=True, max_length=320, return_tensors='pt'))
    one = time.time() - t0; t0 = time.time()
    for tok, mod in enc: mod(**tok(texts, truncation=True, max_length=320, padding=True, return_tensors='pt'))
    batch = time.time() - t0
json.dump({'load_s': round(load, 1), 'single_passage_s': round(one, 2), 'batch18_s': round(batch, 1), 'per_passage_in_batch_s': round(batch / 18, 2)}, open('timing.json', 'w'))
print(open('timing.json').read())
