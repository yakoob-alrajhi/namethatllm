"""Fine-tune a pretrained transformer on the training prompts; score on validation prompts.
Saves per-epoch validation probabilities so they can be blended with the stacked model."""
import sys, time, math, json
import numpy as np, torch
from torch.utils.data import DataLoader
from transformers import AutoTokenizer, AutoModelForSequenceClassification, get_linear_schedule_with_warmup
from sklearn.metrics import balanced_accuracy_score
from harness import SPLITS

MODEL = sys.argv[1] if len(sys.argv) > 1 else 'microsoft/deberta-v3-small'
TAG = sys.argv[2] if len(sys.argv) > 2 else 'deberta_small'
EPOCHS = int(sys.argv[3]) if len(sys.argv) > 3 else 5
LR = float(sys.argv[4]) if len(sys.argv) > 4 else 5e-5
BS = int(sys.argv[5]) if len(sys.argv) > 5 else 16
MAXLEN = 320
torch.manual_seed(42); np.random.seed(42); torch.set_num_threads(4)

T, V = SPLITS['train'], SPLITS['validation']
tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForSequenceClassification.from_pretrained(MODEL, num_labels=18, dtype=torch.float32)  # fp16 default load breaks Adam

def encode(frame):
    enc = tok(list(frame.text), truncation=True, max_length=MAXLEN)
    return [(enc['input_ids'][i], int(frame.label.iloc[i])) for i in range(len(frame))]

def collate(batch):
    L = max(len(ids) for ids, _ in batch)
    ids = torch.full((len(batch), L), tok.pad_token_id); att = torch.zeros((len(batch), L), dtype=torch.long)
    for i, (x, _) in enumerate(batch):
        ids[i, :len(x)] = torch.tensor(x); att[i, :len(x)] = 1
    return ids, att, torch.tensor([y for _, y in batch])

tr, va = encode(T), encode(V)
tl = DataLoader(tr, batch_size=BS, shuffle=True, collate_fn=collate, generator=torch.Generator().manual_seed(42))
# validation sorted by length for speed; restore order afterwards
order = np.argsort([len(x) for x, _ in va]); vl = DataLoader([va[i] for i in order], batch_size=32, collate_fn=collate)
opt = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=0.01)
steps = EPOCHS * len(tl)
sch = get_linear_schedule_with_warmup(opt, int(0.1 * steps), steps)
y = V.label.to_numpy(); t0 = time.time()
for ep in range(1, EPOCHS + 1):
    model.train()
    for i, (ids, att, lab) in enumerate(tl):
        loss = model(input_ids=ids, attention_mask=att, labels=lab).loss
        loss.backward(); torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step(); sch.step(); opt.zero_grad()
        if i % 20 == 0:
            print(f'ep{ep} step {i}/{len(tl)} loss={loss.item():.3f} {time.time()-t0:.0f}s', flush=True)
    model.eval(); probs = []
    with torch.no_grad():
        for ids, att, _ in vl:
            probs.append(model(input_ids=ids, attention_mask=att).logits.softmax(-1).numpy())
    P = np.zeros((len(va), 18)); P[order] = np.concatenate(probs)
    np.save(f'probs/{TAG}_ep{ep}.npy', P)
    print(json.dumps({'tag': TAG, 'epoch': ep, 'val_bal_acc': round(balanced_accuracy_score(y, P.argmax(1)), 4),
                      'seconds': round(time.time() - t0)}), flush=True)
