import json
C = {
 'baseline': {},
 'vocab_1000': {'max_vocab': 1000},
 'vocab_2000': {'max_vocab': 2000},
 'v1k_emb64': {'max_vocab': 1000, 'embed_dim': 64},
 'v1k_drop0.5': {'max_vocab': 1000, 'dropout': 0.5},
 'v1k_ls0.1': {'max_vocab': 1000, 'label_smoothing': 0.1},
 'v1k_k12345': {'max_vocab': 1000, 'kernel_sizes': [1, 2, 3, 4, 5]},
 'v1k_filters256': {'max_vocab': 1000, 'num_filters': 256},
 'v1k_lowercase': {'max_vocab': 1000, 'lowercase': True},
}
for i, seed in enumerate([42, 1, 2]):
    pass
jobs = [json.dumps({**cfg, 'name': f'sel_{n}_s{s}', 'seed': s}) for s in [42, 1, 2] for n, cfg in C.items()]
for w in range(4):
    print('\x1f'.join(jobs[w::4]))
