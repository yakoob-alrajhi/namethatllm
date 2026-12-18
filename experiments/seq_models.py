"""Real comparison of model types on the same split and training loop as the TextCNN:
simple RNN, LSTM and a small Transformer encoder trained from scratch. Validation only."""
import json, sys, torch, torch.nn as nn, math
import harness

class Seq(nn.Module):
    def __init__(self, V, C, cfg):
        super().__init__(); self.cfg = cfg; E, H = cfg['embed_dim'], 128
        self.emb = nn.Embedding(V, E, padding_idx=0); a = cfg['arch']
        if a == 'rnn': self.enc = nn.RNN(E, H, batch_first=True, bidirectional=True)
        elif a == 'lstm': self.enc = nn.LSTM(E, H, batch_first=True, bidirectional=True)
        else:
            self.pos = nn.Embedding(cfg['max_len'] + 8, E)
            self.enc = nn.TransformerEncoder(nn.TransformerEncoderLayer(E, 4, 256, cfg['dropout'], batch_first=True), 2)
            H = E // 2
        self.drop = nn.Dropout(cfg['dropout']); self.out = nn.Linear(4 * H, C)
    def forward(self, x, L):
        mask = torch.arange(x.size(1))[None, :] < L[:, None]
        e = self.emb(x)
        if self.cfg['arch'] == 'transformer':
            h = self.enc(e + self.pos(torch.arange(x.size(1)))[None], src_key_padding_mask=~mask)
        else:
            h = self.enc(nn.utils.rnn.pack_padded_sequence(e, L.clamp(min=1), batch_first=True, enforce_sorted=False))[0]
            h = nn.utils.rnn.pad_packed_sequence(h, batch_first=True, total_length=x.size(1))[0]
        m = mask[:, :, None].float()
        mean = (h * m).sum(1) / m.sum(1).clamp(min=1); mx = h.masked_fill(~mask[:, :, None], -1e4).amax(1)
        return self.out(self.drop(torch.cat([mean, mx], 1)))

harness.TextCNN = Seq
for a in sys.argv[1:]:
    harness.run(dict(name=f'seq_{a}', arch=a, max_vocab=1000, kernel_sizes=(1,), patience=4, epochs=15))
