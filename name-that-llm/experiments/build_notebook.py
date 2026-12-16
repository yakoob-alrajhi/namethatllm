"""Create name-that-llm.ipynb from the starter with small, targeted edits.
Every edit replaces an exact snippet and fails loudly if the snippet is missing,
so nothing else in the starter changes. Usage: python build_notebook.py EXPERIMENTS_JSON
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
nb = json.loads((ROOT / 'name-that-llm-starter.ipynb').read_text(encoding='utf-8'))
cells = nb['cells']


def src(i):
    return ''.join(cells[i]['source'])


def set_src(i, text):
    cells[i]['source'] = text.splitlines(keepends=True)
    if cells[i]['cell_type'] == 'code':
        cells[i]['outputs'], cells[i]['execution_count'] = [], None


def edit(i, old, new):
    s = src(i)
    assert s.count(old) == 1, f'cell {i}: snippet not found exactly once:\n{old}'
    set_src(i, s.replace(old, new))


# ---- Cell 10: vocabulary building becomes a reusable function (same result for the baseline).
edit(10, """counts = Counter(token for text in train_df.text for token in tokenize(text))
vocab = {'<PAD>': 0, '<UNK>': 1}
# Sort ties by token to make the vocabulary deterministic.
for token, count in sorted(counts.items(), key=lambda item: (-item[1], item[0])):
    if count < MIN_FREQ or len(vocab) >= MAX_VOCAB:
        break
    vocab[token] = len(vocab)

def encode(text):
    ids = [vocab.get(token, 1) for token in tokenize(text)[:MAX_LEN]]
    return ids or [1]  # A whitespace-only custom input still has a valid tensor.
""", """counts = Counter(token for text in train_df.text for token in tokenize(text))

def build_vocab(max_vocab=MAX_VOCAB):
    # Training passages only. An experiment may use a smaller cap (see Stage 2).
    new_vocab = {'<PAD>': 0, '<UNK>': 1}
    # Sort ties by token to make the vocabulary deterministic.
    for token, count in sorted(counts.items(), key=lambda item: (-item[1], item[0])):
        if count < MIN_FREQ or len(new_vocab) >= max_vocab:
            break
        new_vocab[token] = len(new_vocab)
    return new_vocab

vocab = build_vocab()

def encode(text, vocab_map=None):
    vocab_map = vocab if vocab_map is None else vocab_map
    ids = [vocab_map.get(token, 1) for token in tokenize(text)[:MAX_LEN]]
    return ids or [1]  # A whitespace-only custom input still has a valid tensor.
""")

# ---- Cell 12: datasets can be encoded with a run-specific vocabulary.
edit(12, """    def __init__(self, frame):
        self.sequences = [torch.tensor(encode(text), dtype=torch.long) for text in frame.text]""",
     """    def __init__(self, frame, vocab_map=None):
        self.sequences = [torch.tensor(encode(text, vocab_map), dtype=torch.long) for text in frame.text]""")

# ---- Cell 14: TextCNN sizes become constructor arguments (defaults = the starter's settings).
edit(14, """    def __init__(self, vocab_size, num_classes, dropout=0.3):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, EMBED_DIM, padding_idx=0)
        self.convs = nn.ModuleList([nn.Conv1d(EMBED_DIM, NUM_FILTERS, k) for k in KERNEL_SIZES])
        self.dropout = nn.Dropout(dropout)
        self.classifier = nn.Linear(NUM_FILTERS * len(KERNEL_SIZES), num_classes)""",
     """    def __init__(self, vocab_size, num_classes, dropout=0.3, embed_dim=EMBED_DIM,
                 num_filters=NUM_FILTERS, kernel_sizes=KERNEL_SIZES):
        super().__init__()
        self.kernel_sizes = tuple(kernel_sizes)
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.convs = nn.ModuleList([nn.Conv1d(embed_dim, num_filters, k) for k in self.kernel_sizes])
        self.dropout = nn.Dropout(dropout)
        self.classifier = nn.Linear(num_filters * len(self.kernel_sizes), num_classes)""")
edit(14, "for conv, kernel in zip(self.convs, KERNEL_SIZES):",
     "for conv, kernel in zip(self.convs, self.kernel_sizes):")

# ---- Cell 16: fit_run reads optional settings; missing keys keep the baseline behaviour.
edit(16, """def train_one_epoch(model, loader, optimizer, scaler):""",
     """def train_one_epoch(model, loader, optimizer, scaler, label_smoothing=0.0):""")
edit(16, """            loss = nn.functional.cross_entropy(model(tokens, lengths), labels)""",
     """            loss = nn.functional.cross_entropy(model(tokens, lengths), labels,
                                               label_smoothing=label_smoothing)""")
edit(16, """def fit_run(config):
    seed_everything()
    run_model = TextCNN(len(vocab), len(class_names), config['dropout']).to(device)""",
     """def run_architecture(config):
    # Optional keys; a missing key keeps the starter's global setting.
    return {'embed_dim': config.get('embed_dim', EMBED_DIM),
            'num_filters': config.get('num_filters', NUM_FILTERS),
            'kernel_sizes': list(config.get('kernel_sizes', KERNEL_SIZES))}

def fit_run(config):
    seed_everything()
    arch = run_architecture(config)
    assert max(arch['kernel_sizes']) <= max(KERNEL_SIZES), 'collate_batch pads to max(KERNEL_SIZES)'
    run_vocab_cap = config.get('max_vocab', MAX_VOCAB)
    run_vocab = vocab if run_vocab_cap == MAX_VOCAB else build_vocab(run_vocab_cap)
    run_train_ds = train_ds if run_vocab is vocab else PassageDataset(train_df, run_vocab)
    run_val_loader = val_loader if run_vocab is vocab else make_loader(PassageDataset(val_df, run_vocab))
    label_smoothing = config.get('label_smoothing', 0.0)
    run_model = TextCNN(len(run_vocab), len(class_names), config['dropout'], **arch).to(device)
    run_params = sum(p.numel() for p in run_model.parameters())
    assert run_params <= 4_100_000, f'{config["name"]} exceeds the parameter budget: {run_params:,}'""")
edit(16, """    train_loader = make_loader(train_ds, shuffle=True)""",
     """    train_loader = make_loader(run_train_ds, shuffle=True)""")
edit(16, """        train_loss = train_one_epoch(run_model, train_loader, optimizer, scaler)
        val_metrics, _, _, _ = evaluate(run_model, val_loader)""",
     """        train_loss = train_one_epoch(run_model, train_loader, optimizer, scaler, label_smoothing)
        val_metrics, _, _, _ = evaluate(run_model, run_val_loader)""")
edit(16, """    metrics, _, _, _ = evaluate(run_model, val_loader)
    elapsed""", """    metrics, _, _, _ = evaluate(run_model, run_val_loader)
    elapsed""")
edit(16, """    checkpoint = {'state_dict': best_state, 'vocab': vocab, 'class_names': class_names,""",
     """    checkpoint = {'state_dict': best_state, 'vocab': run_vocab, 'class_names': class_names,""")
edit(16, """                  'architecture': {'embed_dim': EMBED_DIM, 'num_filters': NUM_FILTERS,
                                   'kernel_sizes': list(KERNEL_SIZES)},""",
     """                  'architecture': arch,""")
edit(16, """    summary = {**config, **metrics, 'seconds': elapsed, 'peak_cuda_mb': peak_mb,""",
     """    summary = {**config, **metrics, 'parameters': run_params, 'vocab_size': len(run_vocab),
               'seconds': elapsed, 'peak_cuda_mb': peak_mb,""")

# ---- Cell 22: load the selected run's own vocabulary and architecture.
edit(22, """saved = torch.load(selected_path, map_location='cpu', weights_only=True)
assert saved['vocab'] == vocab and saved['class_names'] == class_names
model = TextCNN(len(vocab), len(class_names), saved['config']['dropout']).to(device)""",
     """saved = torch.load(selected_path, map_location='cpu', weights_only=True)
assert saved['class_names'] == class_names
# Use the selected run's training-only vocabulary for every later cell (evaluation,
# explainability, prediction and submission), then rebuild the evaluation loaders with it.
vocab = saved['vocab']
train_ds, val_ds, test_ds = [PassageDataset(part) for part in (train_df, val_df, heldout_df)]
train_eval_loader = make_loader(train_ds)
val_loader, test_loader = make_loader(val_ds), make_loader(test_ds)
model = TextCNN(len(vocab), len(class_names), saved['config']['dropout'],
                **saved['architecture']).to(device)""")

# ---- Stage 2 experiment list (filled from the selection study) and its explanation.
experiments = json.loads(sys.argv[1])
lines = ['    experiment_configs = [\n']
for e in experiments:
    lines.append(f"        # {e['comment']}\n")
    body = ', '.join(f"'{k}': {v!r}" for k, v in e['config'].items())
    lines.append(f"        {{**BASE_CONFIG, {body}}},\n")
lines.append('    ]\n')
edit(20, """    experiment_configs = [
        {**BASE_CONFIG, 'name': 'dropout_0p5', 'dropout': 0.5},
        {**BASE_CONFIG, 'name': 'lr_0p0005', 'lr': 5e-4},
    ]
""", ''.join(lines))
edit(20, """display(comparison[['name', 'lr', 'dropout', 'balanced_accuracy', 'macro_f1',
                    'seconds', 'peak_cuda_mb', 'epochs_run']])""",
     """display(comparison[['name', 'lr', 'dropout', 'vocab_size', 'parameters', 'balanced_accuracy',
                    'macro_f1', 'loss', 'seconds', 'peak_cuda_mb', 'epochs_run']])""")

if len(sys.argv) > 2:  # markdown inserted after the Stage 2 explanation
    md = {'cell_type': 'markdown', 'metadata': {}, 'source': Path(sys.argv[2]).read_text(encoding='utf-8').splitlines(keepends=True)}
    cells.insert(20, md)

# ---- Final run: all choices are fixed, so the held-out test is opened once.
edit(2, "RUN_HELDOUT_TEST = False  # Enable once, after selecting your final settings.",
     "RUN_HELDOUT_TEST = True  # Opened once: every setting below was fixed beforehand on validation/CV.")

# ---- Stage 3 cells go right before the final discussion/checklist cell.
import stage3_cells as s3
def md_cell(t): return {'cell_type': 'markdown', 'metadata': {}, 'source': t.strip('\n').splitlines(keepends=True)}
def code_cell(t): return {'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [],
                          'source': t.strip('\n').splitlines(keepends=True)}
pos = next(i for i, c in enumerate(cells) if ''.join(c['source']).startswith('## 🧪 Student Discussion'))
cells[pos:pos] = [md_cell(s3.MD_INTRO), code_cell(s3.CODE_FEATURES), md_cell(s3.MD_TEST),
                  code_cell(s3.CODE_TEST), md_cell(s3.MD_SUBMIT), code_cell(s3.CODE_SUBMIT)]
import stage4_cells as s4
pos = next(i for i, c in enumerate(cells) if ''.join(c['source']).startswith('## 🧪 Student Discussion'))
cells[pos:pos] = [md_cell(s4.MD_INTRO), code_cell(s4.CODE_EMBED), md_cell(s4.MD_TEST),
                  code_cell(s4.CODE_TEST), md_cell(s4.MD_SUBMIT), code_cell(s4.CODE_SUBMIT)]

nb['metadata']['camp']['starter'] = False
out = ROOT / 'name-that-llm.ipynb'
out.write_text(json.dumps(nb, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print('Wrote', out)
