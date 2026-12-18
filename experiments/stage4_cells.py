"""Source text for the Stage 4 (pretrained 'fingerprint') cells appended by build_notebook.py."""

MD_INTRO = r"""## 🧬 Stage 4 — Pretrained "Fingerprints" + Stack + Assignment (final model)
Five pretrained language models (DeBERTa-v3 small/base/large, RoBERTa base/large) each **read every passage once without any training**.
The average of a middle layer and the last layer becomes that passage's "fingerprint" vector. A logistic regression per model learns which fingerprints belong to which LLM.
The five fingerprint classifiers are averaged and blended with the Stage 3 stack (weight 0.4 fingerprints / 0.6 stack), and then the one-passage-per-model assignment is applied as in Stage 3.

**Why this design** (5-fold prompt-grouped CV on train + validation prompts; held-out prompts never used for any choice):

| Model | Grouped-CV balanced accuracy |
|---|---|
| Stage 3 stack + assignment | 46.9% |
| + DeBERTa-v3-small fingerprint | 54.1% |
| + 3 small/base fingerprints | 57.9% |
| **+ all 5 fingerprints (this stage)** | **61.9%** (61.1–62.0% for weights 0.3–0.5) |

The rule "average all five, weight 0.4" was fixed before the held-out test. Some subsets scored up to 62.6% in CV, but picking the best of many combinations would overfit the CV folds.
On the fixed validation split (train-split fits only), the same rule scores **60.9%** (stack + assignment alone: 42.4%).

**Tried and not kept — full fine-tuning.** DeBERTa-v3-small was fine-tuned end to end for 8 epochs on CPU (about 2 hours). Alone it reached only about 28% on validation, below a single frozen fingerprint (35–41%), because 1,900 training passages are too few to retrain a whole transformer.
Blended in at weight 0.1 it moved validation from 60.9% to 62–64% depending on the epoch, but that is 5–10 passages out of 396 (within noise), and it would add several hours of CPU training to this notebook, so it is not part of the final model.

**Cost and requirements:** the first run downloads about 3 GB of pretrained weights from Hugging Face (internet needed once; later runs use the cache).
Embedding about 2,700 passages takes about 45 minutes on a 4-core CPU and a few minutes on a GPU. Nothing is fine-tuned, so peak memory stays modest.
Set `RUN_STAGE4 = False` to skip this stage on a slow PC.
"""

CODE_EMBED = r"""RUN_STAGE4 = True
FINGERPRINT_MODELS = ['microsoft/deberta-v3-small', 'microsoft/deberta-v3-base', 'microsoft/deberta-v3-large',
                      'FacebookAI/roberta-base', 'FacebookAI/roberta-large']
FINGERPRINT_WEIGHT, FINGERPRINT_MAX_TOKENS = 0.4, 320

if RUN_STAGE4:
    from transformers import AutoTokenizer, AutoModel

    @torch.no_grad()
    def fingerprints(texts, model_name, batch_size=32):
        # Mean-pooled middle + last hidden layer of a frozen pretrained model (float32: half precision breaks on CPU).
        tok = AutoTokenizer.from_pretrained(model_name)
        encoder = AutoModel.from_pretrained(model_name, dtype=torch.float32).to(device).eval()
        texts = list(texts)
        order = np.argsort([len(t) for t in texts])
        out = None
        for start in range(0, len(texts), batch_size):
            idx = order[start:start + batch_size]
            enc = tok([texts[i] for i in idx], truncation=True, max_length=FINGERPRINT_MAX_TOKENS,
                      padding=True, return_tensors='pt').to(device)
            hidden = encoder(**enc, output_hidden_states=True).hidden_states
            mask = enc['attention_mask'].unsqueeze(-1).float()
            pooled = torch.cat([(h * mask).sum(1) / mask.sum(1) for h in (hidden[-1], hidden[len(hidden) // 2])], 1)
            if out is None:
                out = np.zeros((len(texts), pooled.shape[1]), dtype=np.float32)
            out[idx] = pooled.float().cpu().numpy()
        del encoder
        return out

    # One pass over every clean labelled passage plus the Kaggle test passages; rows are looked up by id afterwards.
    competition_test = pd.read_csv(DATA_ROOT / 'test.csv', dtype=str, keep_default_na=False)
    all_texts = pd.concat([df[['id', 'text']], competition_test[['id', 'text']]], ignore_index=True)
    row_of = {pid: i for i, pid in enumerate(all_texts.id)}
    FP = {}
    for name in FINGERPRINT_MODELS:
        started = time.perf_counter()
        cache = OUTPUT_DIR / f"fingerprints_{name.split('/')[-1]}_{source_sha256[:8]}.npy"
        if cache.is_file() and np.load(cache).shape[0] == len(all_texts):
            FP[name] = np.load(cache)
        else:
            FP[name] = fingerprints(all_texts.text, name)
            np.save(cache, FP[name])
        print(f'{name}: fingerprints {FP[name].shape} in {time.perf_counter() - started:.0f}s')

    def fingerprint_proba(fit_frame, predict_frame):
        # Average of one logistic regression per pretrained model, each on standardized fingerprints.
        fit_rows = [row_of[i] for i in fit_frame.id]
        pred_rows = [row_of[i] for i in predict_frame.id]
        probs = []
        for name in FINGERPRINT_MODELS:
            scaler = StandardScaler().fit(FP[name][fit_rows])
            clf = LogisticRegression(C=0.1, max_iter=4000).fit(scaler.transform(FP[name][fit_rows]), fit_frame.label)
            probs.append(clf.predict_proba(scaler.transform(FP[name][pred_rows])))
        return np.mean(probs, axis=0)

    fp_val_prob = fingerprint_proba(train_df, val_df)
    final_val_prob = FINGERPRINT_WEIGHT * fp_val_prob + (1 - FINGERPRINT_WEIGHT) * stack_val_prob
    final_val_pred = assign_one_per_model(final_val_prob, val_groups)
    stage4_rows = stage3_rows + [
        {'model': 'Fingerprints only (5 pretrained models)', 'split': 'validation', **scores(y_val, fp_val_prob.argmax(1))},
        {'model': 'Stack + fingerprints', 'split': 'validation', **scores(y_val, final_val_prob.argmax(1))},
        {'model': 'FINAL: stack + fingerprints + assignment', 'split': 'validation', **scores(y_val, final_val_pred)},
    ]
    display(pd.DataFrame(stage4_rows))
"""

MD_TEST = r"""### Stage 4 held-out test (final model, evaluated once)
Fingerprint classifiers and the stack are refit on train + validation and scored once on the held-out prompts.
The topic groups for the assignment are built from held-out text only.
"""

CODE_TEST = r"""if RUN_STAGE4 and RUN_HELDOUT_TEST:
    fp_test_prob = fingerprint_proba(final_dev, heldout_df)
    final_test_prob = FINGERPRINT_WEIGHT * fp_test_prob + (1 - FINGERPRINT_WEIGHT) * test_prob
    final_test_pred = assign_one_per_model(final_test_prob, topic_groups(heldout_df.text))
    stage4_test = pd.concat([stage3_test, pd.DataFrame([
        {'model': 'Fingerprints only (5 pretrained models)', 'split': 'heldout_test', **scores(y_test, fp_test_prob.argmax(1))},
        {'model': 'Stack + fingerprints', 'split': 'heldout_test', **scores(y_test, final_test_prob.argmax(1))},
        {'model': 'FINAL: stack + fingerprints + assignment', 'split': 'heldout_test', **scores(y_test, final_test_pred)},
    ])], ignore_index=True)
    display(stage4_test)
    pd.concat([pd.DataFrame(stage4_rows), stage4_test]).to_csv(OUTPUT_DIR / 'final_model_comparison.csv', index=False)
    report4 = classification_report(y_test, final_test_pred, labels=range(len(class_names)),
                                    target_names=class_names, digits=3, zero_division=0)
    print('HELDOUT_TEST — FINAL model\n', report4)
    (OUTPUT_DIR / 'final_heldout_classification_report.txt').write_text(report4, encoding='utf-8')
    family = lambda i: class_names[i].split('-')[0]
    family_acc = np.mean([family(a) == family(b) for a, b in zip(y_test, final_test_pred)])
    print(f'Held-out accuracy at the model-FAMILY level (claude/gpt/gemini/glm/kimi/qwen): {family_acc:.1%}')
    fig, ax = plt.subplots(figsize=(12, 11))
    ConfusionMatrixDisplay(confusion_matrix(y_test, final_test_pred, labels=range(len(class_names))),
                           display_labels=class_names).plot(ax=ax, xticks_rotation=90, colorbar=False, values_format='d')
    ax.set_title('Confusion matrix — FINAL model, held-out test')
    plt.tight_layout(); plt.savefig(OUTPUT_DIR / 'final_heldout_confusion_matrix.png', dpi=150); plt.show()
"""

MD_SUBMIT = r"""### Final Kaggle-format prediction file (local only)
The final model is refit on all clean labelled passages and writes `submission.parquet` (overwriting the Stage 3 file).
It is a local file only; nothing is uploaded.
"""

CODE_SUBMIT = r"""if RUN_STAGE4 and WRITE_SUBMISSION:
    comp_prob = (FINGERPRINT_WEIGHT * fingerprint_proba(df, competition_test)
                 + (1 - FINGERPRINT_WEIGHT) * stack_all.predict_proba(competition_test.text))
    comp_pred = assign_one_per_model(comp_prob, topic_groups(competition_test.text))
    submission = pd.DataFrame({'id': competition_test.id, 'model': [class_names[i] for i in comp_pred]})
    assert list(submission.columns) == ['id', 'model'] and len(submission) == len(competition_test)
    assert submission.id.tolist() == competition_test.id.tolist() and set(submission.model) <= set(class_names)
    submission.to_parquet(OUTPUT_DIR / 'submission.parquet', index=False, engine='pyarrow')
    print('Saved final submission:', (OUTPUT_DIR / 'submission.parquet').resolve(), '| rows:', len(submission))
    display(submission)
"""
