"""Source text for the Stage 3 cells that build_notebook.py appends."""

MD_INTRO = r"""## 🏆 Stage 3 — Maximum-Accuracy Pipeline (beyond the camp TextCNN brief)
Stages 1–2 follow the camp brief: one small TextCNN, one change at a time. This stage drops those limits to get the
highest **honest** score on unseen prompts. It uses no pretrained weights, no external data and no generation APIs.

**What it adds, and why each part was kept** (chosen with 5-fold prompt-grouped cross-validation on the train and validation
prompts only; the held-out test prompts were never used for any choice):

| Step | Idea | Grouped-CV balanced accuracy |
|---|---|---|
| Word 1–2-gram TF-IDF + logistic regression | Counts style words and punctuation, not just whether they appear | 32.6% |
| + character 1–4-gram TF-IDF + style features, probabilities averaged | Spelling habits, quote/dash types, sentence length | 35.9% |
| + **one-passage-per-model assignment within each topic group** | Every prompt in this dataset was answered once by each of the 18 models, so within a topic group each model can be used only once (solved with the Hungarian algorithm) | **46.9%** |

**The assignment step uses only text.** Passages are grouped by topic with TF-IDF clustering, because Kaggle's `test.csv` has no `prompt_id`.
Clusters recover the true prompt groups for about 95% of passages, and a merged cluster of 36 lets each model appear twice.

**Assumption and limitation:** the assignment helps only when a batch contains complete or near-complete prompt groups, like this dataset.
For a single passage, or a batch with one model per topic, it falls back to the plain stacked prediction (about 36%).
It is a property of how this dataset was built, not evidence about authorship in the wild, and it must be described that way in the presentation.
"""

CODE_FEATURES = r"""import math
from scipy.optimize import linear_sum_assignment
from scipy.sparse import hstack, csr_matrix
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import AgglomerativeClustering

STYLE_MARKS = ['—', '–', '-', '’', "'", '“', '”', '"', ';', ':', ',', '.', '(', '*', '?', '!', '…']

def style_features(text):
    sentences = [s for s in re.split(r'(?<=[.!?])\s+', text.strip()) if s]
    words = re.findall(r'\w+', text)
    word_lengths = [len(w) for w in words] or [0]
    sentence_lengths = [len(re.findall(r'\w+', s)) for s in sentences] or [0]
    n_words, n_sent = max(len(words), 1), max(len(sentences), 1)
    values = [len(text), len(words), len(sentences), np.mean(sentence_lengths), np.std(sentence_lengths),
              np.mean(word_lengths), len({w.lower() for w in words}) / n_words,
              sum(c.isupper() for c in text) / max(len(text), 1), text.count(',') / n_sent]
    values += [text.count(mark) / n_words for mark in STYLE_MARKS]
    values += [float(mark in text) for mark in STYLE_MARKS]
    return values

class StackedAttributor:
    # Word TF-IDF, character TF-IDF and style features; their class probabilities are averaged.
    STYLE_WEIGHT = 0.5

    def fit(self, texts, labels):
        texts = list(texts)
        self.word_vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=False,
                                        token_pattern=r'\w+|[^\w\s]', min_df=2)
        self.char_vec = TfidfVectorizer(analyzer='char', ngram_range=(1, 4), sublinear_tf=True,
                                        lowercase=False, min_df=2, max_features=200_000)
        self.scaler = StandardScaler()
        self.word_clf = LogisticRegression(C=10, max_iter=3000).fit(self.word_vec.fit_transform(texts), labels)
        self.char_clf = LogisticRegression(C=10, max_iter=3000).fit(self.char_vec.fit_transform(texts), labels)
        style = self.scaler.fit_transform(np.array([style_features(t) for t in texts]))
        self.style_clf = LogisticRegression(C=1, max_iter=3000).fit(style, labels)
        return self

    def predict_proba(self, texts):
        texts = list(texts)
        style = self.scaler.transform(np.array([style_features(t) for t in texts]))
        probs = (self.word_clf.predict_proba(self.word_vec.transform(texts))
                 + self.char_clf.predict_proba(self.char_vec.transform(texts))
                 + self.STYLE_WEIGHT * self.style_clf.predict_proba(style))
        return probs / probs.sum(axis=1, keepdims=True)

def topic_groups(texts, n_classes=len(class_names)):
    # Group passages by topic from text only (no prompt_id), aiming for one group per prompt.
    texts = list(texts)
    k = max(1, round(len(texts) / n_classes))
    if k == 1:
        return np.zeros(len(texts), dtype=int)
    X = TfidfVectorizer(stop_words='english', sublinear_tf=True, min_df=2).fit_transform(texts)
    return AgglomerativeClustering(n_clusters=k, metric='cosine', linkage='average').fit_predict(X.toarray())

def assign_one_per_model(probs, groups):
    # Within each topic group, each model may be used ceil(group size / number of models) times.
    pred = probs.argmax(axis=1).copy()
    n_cls = probs.shape[1]
    for g in np.unique(groups):
        idx = np.flatnonzero(groups == g)
        cap = math.ceil(len(idx) / n_cls)
        cost = np.repeat(-np.log(probs[idx] + 1e-9), cap, axis=1)
        rows, cols = linear_sum_assignment(cost)
        pred[idx[rows]] = cols // cap
    return pred

started = time.perf_counter()
stack = StackedAttributor().fit(train_df.text, train_df.label)
stack_val_prob = stack.predict_proba(val_df.text)
stack_val_plain = stack_val_prob.argmax(axis=1)
val_groups = topic_groups(val_df.text)
stack_val_assigned = assign_one_per_model(stack_val_prob, val_groups)
y_val = val_df.label.to_numpy()
group_purity = (pd.DataFrame({'g': val_groups, 'p': val_df.prompt_id})
                .groupby('g').p.agg(lambda s: s.value_counts().iloc[0]).sum() / len(val_df))
stage3_rows = [
    {'model': 'TextCNN (selected in Stage 2)', 'split': 'validation', **scores(val_true, val_pred)},
    {'model': 'Stacked word+char+style', 'split': 'validation', **scores(y_val, stack_val_plain)},
    {'model': 'Stacked + one-per-model assignment', 'split': 'validation', **scores(y_val, stack_val_assigned)},
]
print(f'Stage 3 fit + validation time: {time.perf_counter() - started:.1f}s | '
      f'topic-group purity on validation: {group_purity:.1%}')
display(pd.DataFrame(stage3_rows))
"""

MD_TEST = r"""### Stage 3 held-out test (run once, after every choice above was fixed)
The final stacked model is refit on the **train + validation** prompts, which is allowed because selection is finished,
and scored once on the held-out prompts. The topic groups are built from held-out text only.
"""

CODE_TEST = r"""if RUN_HELDOUT_TEST:
    final_dev = pd.concat([train_df, val_df], ignore_index=True)
    stack_final_eval = StackedAttributor().fit(final_dev.text, final_dev.label)
    test_prob = stack_final_eval.predict_proba(heldout_df.text)
    y_test = heldout_df.label.to_numpy()
    test_assigned = assign_one_per_model(test_prob, topic_groups(heldout_df.text))
    stage3_test = pd.DataFrame([
        {'model': 'TextCNN (selected in Stage 2)', 'split': 'heldout_test', **scores(test_true, test_pred)},
        {'model': 'Stacked word+char+style', 'split': 'heldout_test', **scores(y_test, test_prob.argmax(1))},
        {'model': 'Stacked + one-per-model assignment', 'split': 'heldout_test', **scores(y_test, test_assigned)},
    ])
    display(stage3_test)
    pd.concat([pd.DataFrame(stage3_rows), stage3_test]).to_csv(OUTPUT_DIR / 'stage3_comparison.csv', index=False)
    report3 = classification_report(y_test, test_assigned, labels=range(len(class_names)),
                                    target_names=class_names, digits=3, zero_division=0)
    print('HELDOUT_TEST — Stacked + one-per-model assignment\n', report3)
    (OUTPUT_DIR / 'stage3_heldout_classification_report.txt').write_text(report3, encoding='utf-8')
    fig, ax = plt.subplots(figsize=(12, 11))
    ConfusionMatrixDisplay(confusion_matrix(y_test, test_assigned, labels=range(len(class_names))),
                           display_labels=class_names).plot(ax=ax, xticks_rotation=90, colorbar=False, values_format='d')
    ax.set_title('Confusion matrix — Stage 3 held-out test')
    plt.tight_layout(); plt.savefig(OUTPUT_DIR / 'stage3_heldout_confusion_matrix.png', dpi=150); plt.show()
else:
    print('Held-out test is closed. Enable RUN_HELDOUT_TEST once all choices are final.')
"""

MD_SUBMIT = r"""### Stage 3 Kaggle prediction file
For the competition file, the stacked model is refit on **all** clean labelled passages and then applies the topic grouping
and one-per-model assignment to `test.csv`. This replaces the TextCNN `submission.parquet` written above.
Local held-out results stay as reported above; this refit only affects the Kaggle file.
"""

CODE_SUBMIT = r"""USE_STAGE3_FOR_SUBMISSION = True
if WRITE_SUBMISSION and USE_STAGE3_FOR_SUBMISSION and (DATA_ROOT / 'test.csv').is_file():
    competition_test = pd.read_csv(DATA_ROOT / 'test.csv', dtype=str, keep_default_na=False)
    stack_all = StackedAttributor().fit(df.text, df.label)
    comp_prob = stack_all.predict_proba(competition_test.text)
    comp_pred = assign_one_per_model(comp_prob, topic_groups(competition_test.text))
    submission = pd.DataFrame({'id': competition_test.id, 'model': [class_names[i] for i in comp_pred]})
    assert list(submission.columns) == ['id', 'model'] and len(submission) == len(competition_test)
    assert submission.id.tolist() == competition_test.id.tolist() and not submission.isna().any().any()
    assert set(submission.model).issubset(set(class_names))
    submission_path = OUTPUT_DIR / 'submission.parquet'
    submission.to_parquet(submission_path, index=False, engine='pyarrow')
    pd.testing.assert_frame_equal(submission, pd.read_parquet(submission_path))
    print('Saved Stage 3 submission:', submission_path.resolve(), '| rows:', len(submission))
    display(submission.head())
"""
