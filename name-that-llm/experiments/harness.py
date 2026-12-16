"""Experiment harness that reproduces the starter notebook's pipeline exactly
(same cleaning, same grouped split, same TextCNN, same training loop) but lets
one setting change at a time. Used to decide which changes go into the notebook.
Selection uses validation balanced accuracy only; the held-out test is never read here.
"""
import json, random, re, sys, time, unicodedata
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, balanced_accuracy_score, f1_score

SEED = 42
DATA = Path(__file__).resolve().parent.parent / 'data'
import os; torch.set_num_threads(int(os.environ.get("NT", 4)))

BASE = dict(name='baseline', lr=1e-3, dropout=0.3, weight_decay=1e-4,
            max_vocab=30_000, min_freq=2, max_len=384, embed_dim=128,
            num_filters=128, kernel_sizes=(3, 4, 5), batch_size=64,
            epochs=15, patience=4, lowercase=False, label_smoothing=0.0,
            pooling='max', token_dropout=0.0, seed=SEED, tokenizer='word', sched='none', crop=0.0, swa_start=0)


def seed_everything(seed):
    random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)


def load_splits():
    raw = pd.read_csv(DATA / 'train.csv', dtype=str, keep_default_na=False)
    req = ['id', 'model', 'prompt_id', 'text']
    ok = raw[req].apply(lambda c: c.str.strip().ne('')).all(axis=1)
    df = raw.loc[ok].copy()
    df['_k'] = df.text.map(lambda t: re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', t)).strip())
    lc = df.groupby('_k')['model'].nunique()
    df = df.loc[~df._k.isin(lc[lc > 1].index)].drop_duplicates('_k').reset_index(drop=True)
    classes = sorted(df.model.unique())
    df['label'] = df.model.map({c: i for i, c in enumerate(classes)})
    prompts = sorted(df.prompt_id.unique().tolist())
    tr, rest = train_test_split(prompts, test_size=0.30, random_state=SEED)
    va, te = train_test_split(rest, test_size=0.50, random_state=SEED)
    sp = {n: df[df.prompt_id.isin(g)].reset_index(drop=True) for n, g in
          [('train', tr), ('validation', va), ('test', te)]}
    return sp, classes


SPLITS, CLASSES = load_splits()
TOKEN_PATTERN = r"\w+|[^\w\s]"


class TextCNN(nn.Module):
    def __init__(self, V, C, cfg):
        super().__init__()
        self.cfg = cfg
        E, F, K = cfg['embed_dim'], cfg['num_filters'], cfg['kernel_sizes']
        self.embedding = nn.Embedding(V, E, padding_idx=0)
        self.convs = nn.ModuleList([nn.Conv1d(E, F, k) for k in K])
        self.dropout = nn.Dropout(cfg['dropout'])
        mult = 2 if cfg['pooling'] == 'maxmean' else 1
        self.classifier = nn.Linear(F * len(K) * mult, C)

    def forward(self, tokens, lengths):
        if self.training and self.cfg['token_dropout'] > 0:
            drop = (torch.rand(tokens.shape, device=tokens.device) < self.cfg['token_dropout']) & (tokens > 0)
            tokens = tokens.masked_fill(drop, 1)
        x = self.embedding(tokens).transpose(1, 2)
        pooled = []
        for conv, k in zip(self.convs, self.cfg['kernel_sizes']):
            a = torch.relu(conv(x))
            valid = (lengths - k + 1).clamp(min=1)
            pos = torch.arange(a.size(2), device=tokens.device)
            mask = pos[None, :] >= valid[:, None]
            pooled.append(a.masked_fill(mask[:, None, :], float('-inf')).amax(dim=2))
            if self.cfg['pooling'] == 'maxmean':
                pooled.append(a.masked_fill(mask[:, None, :], 0.0).sum(2) / valid[:, None].float())
        return self.classifier(self.dropout(torch.cat(pooled, 1)))


def run(cfg):
    cfg = {**BASE, **cfg}
    pre = (lambda t: t.lower()) if cfg['lowercase'] else (lambda t: t)
    if cfg['tokenizer'] == 'char':
        tok = lambda t: list(pre(t))
    else:
        tok = lambda t: re.findall(TOKEN_PATTERN, pre(t))
    tr, va = SPLITS['train'], SPLITS['validation']
    counts = Counter(w for t in tr.text for w in tok(t))
    vocab = {'<PAD>': 0, '<UNK>': 1}
    for w, c in sorted(counts.items(), key=lambda i: (-i[1], i[0])):
        if c < cfg['min_freq'] or len(vocab) >= cfg['max_vocab']:
            break
        vocab[w] = len(vocab)
    enc = lambda t: [vocab.get(w, 1) for w in tok(t)[:cfg['max_len']]] or [1]

    class DS(Dataset):
        def __init__(s, f): s.x = [torch.tensor(enc(t)) for t in f.text]; s.y = f.label.to_numpy()
        def __len__(s): return len(s.x)
        train_mode = False
        def __getitem__(s, i):
            x = s.x[i]
            if s.train_mode and cfg['crop'] > 0 and len(x) > 8:
                keep = max(8, int(len(x) * random.uniform(cfg['crop'], 1.0)))
                st = random.randint(0, len(x) - keep)
                x = x[st:st + keep]
            return x, int(s.y[i])

    K = cfg['kernel_sizes']
    def collate(b):
        xs, ys = zip(*b)
        L = torch.tensor([len(x) for x in xs])
        P = torch.zeros(len(b), max(int(L.max()), max(K)), dtype=torch.long)
        for i, x in enumerate(xs): P[i, :len(x)] = x
        return P, L, torch.tensor(ys)
    mk = lambda d, sh=False: DataLoader(d, batch_size=cfg['batch_size'], shuffle=sh, collate_fn=collate,
                                        generator=torch.Generator().manual_seed(cfg['seed']))
    trd, vad = DS(tr), DS(va); trd.train_mode = True
    seed_everything(cfg['seed'])
    m = TextCNN(len(vocab), len(CLASSES), cfg)
    nparams = sum(p.numel() for p in m.parameters())
    assert nparams <= 4_100_000, nparams
    opt = torch.optim.AdamW(m.parameters(), lr=cfg['lr'], weight_decay=cfg['weight_decay'])
    tl = mk(trd, True); vl = mk(vad)
    sch = None
    if cfg['sched'] == 'onecycle':
        sch = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=cfg['lr'], epochs=cfg['epochs'], steps_per_epoch=len(tl))
    elif cfg['sched'] == 'cosine':
        sch = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=cfg['epochs'] * len(tl))

    def ev():
        m.eval(); ys, ps, loss, pr = [], [], 0.0, []
        with torch.no_grad():
            for x, L, y in vl:
                lo = m(x, L); loss += nn.functional.cross_entropy(lo, y).item() * len(y)
                ps += lo.argmax(1).tolist(); ys += y.tolist(); pr.append(lo.softmax(1).numpy())
        ev.probs = np.concatenate(pr)
        return balanced_accuracy_score(ys, ps), f1_score(ys, ps, average='macro'), \
            accuracy_score(ys, ps), loss / len(vad)

    best, best_key, stale, hist = None, (-1, -1e9), 0, []
    swa = None
    t0 = time.perf_counter()
    for ep in range(1, cfg['epochs'] + 1):
        m.train()
        for x, L, y in tl:
            opt.zero_grad()
            loss = nn.functional.cross_entropy(m(x, L), y, label_smoothing=cfg['label_smoothing'])
            loss.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.0); opt.step()
            if sch: sch.step()
        if cfg['swa_start'] and ep >= cfg['swa_start']:
            if swa is None:
                swa = torch.optim.swa_utils.AveragedModel(m)
            else:
                swa.update_parameters(m)
            live = {k: v.clone() for k, v in m.state_dict().items()}
            m.load_state_dict(swa.module.state_dict())
            ba, f1, acc, vloss = ev()
            m.load_state_dict(live)
        else:
            ba, f1, acc, vloss = ev()
        hist.append(round(ba, 4))
        key = (ba, -vloss)
        if key > best_key:
            best_key, stale, best = key, 0, dict(epoch=ep, bal_acc=ba, macro_f1=f1, acc=acc, val_loss=vloss)
            best_probs = ev.probs.copy()
        else:
            stale += 1
            if stale >= cfg['patience']: break
    out = dict(name=cfg['name'], params=nparams, vocab=len(vocab), seconds=round(time.perf_counter() - t0, 1),
               **{k: (round(v, 4) if isinstance(v, float) else v) for k, v in best.items()}, curve=hist)
    print(json.dumps(out), flush=True)
    Path('probs').mkdir(exist_ok=True)
    np.save(f"probs/{cfg['name']}.npy", best_probs)
    return out


if __name__ == '__main__':
    for spec in sys.argv[1:]:
        run(json.loads(spec))
