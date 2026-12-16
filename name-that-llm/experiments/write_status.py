import docx
d = docx.Document()
d.add_heading('Name That LLM — Status (v2, 15 Dec 2026 night)', 0)
d.add_heading('Simple version', 1)
d.add_paragraph('Our best model now names the right AI 65.9% of the time on the held-out test (passages it never saw). '
                'Before tonight it was 48.6%. Guessing would get 5.6%. It names the right company (Claude, GPT, Gemini, GLM, Kimi, Qwen) 83.6% of the time.')
d.add_heading('Results (balanced accuracy)', 1)
rows = [('Model', 'Validation', 'Held-out test'),
        ('Starter TextCNN (best tuned)', '25.8%', '19.3%'),
        ('Stack: word + char + style', '33.6%', '36.0%'),
        ('Stack + one-per-model assignment (v1)', '42.4%', '48.6%'),
        ('Fingerprints only (5 pretrained models)', '38.6%', '42.5%'),
        ('FINAL v2: stack + fingerprints + assignment', '60.6%', '65.9%')]
t = d.add_table(rows=0, cols=3); t.style = 'Light Grid Accent 1'
for r in rows:
    c = t.add_row().cells
    for i, v in enumerate(r): c[i].text = v
d.add_paragraph('Grouped 5-fold cross-validation of the v2 recipe: 61.9%. The held-out test was opened once for v2, after the recipe was fixed.')
d.add_heading('What changed tonight', 1)
for s in ['Five pretrained language models (DeBERTa-v3 small/base/large, RoBERTa base/large) each read every passage once, without training. '
          'Their internal "fingerprint" of each passage feeds a simple classifier. This is Stage 4 in the notebook.',
          'Their averaged guesses are blended with the stack (40% fingerprints, 60% stack), then the one-passage-per-model assignment is applied.',
          'Full DeBERTa fine-tuning was tried (8 rounds, about 2 hours). Alone it reached only 26–28%, and it did not clearly help the blend, so it was left out.']:
    d.add_paragraph(s, style='List Bullet')
d.add_heading('Tried later tonight and not kept (v3)', 1)
d.add_paragraph('Added 4 more readers (ELECTRA-large, BGE-large, GPT-2 medium, Qwen2.5-0.5B), 9 in total. Practice score (cross-validation) went from 61.9% to 63.6%, '
                'so by our rule it got one go on the held-out test: 65.5%, 2 passages fewer than v2 (65.9%) out of 414. That is a tie. '
                'v2 stays the main model because it is simpler and about 40 minutes faster. v3 is kept in SAVED_v3_65.5pct/ and on Drive as evidence. '
                'Lesson for the presentation: adding more of the same thing stopped helping, and the test set must not be used to pick between models over and over.')
d.add_heading('Weak spots (say this in the presentation)', 1)
d.add_paragraph('Near-twin models are still mixed up: glm-5.3 vs glm-5.3-flash (39% / 26%), the gpt-5.6 luna/sol/terra trio (52–70%), and claude-fable-5 (35%). '
                'Most mistakes stay inside the right company. Best: gemini-3.1-pro-preview 96%, gpt-6-astra 87%.')
d.add_heading('Where the files are', 1)
for s in ['name-that-llm.ipynb — the v2 notebook with all outputs (Stages 1–4). Run time about 50 minutes on a 4-core CPU; set RUN_STAGE4 = False for the fast v1 version.',
          'camp_2026_outputs/ — tables (final_model_comparison.csv), reports, confusion matrices, submission.parquet (local only, nothing uploaded).',
          'SAVED_v1_48.6pct/, SAVED_v2_65.9pct/ and SAVED_v3_65.5pct/ — locked copies of each version. The main notebook is v2.',
          'Google Drive folder "Name That LLM backup" — v1 and v2 zips plus the v3 experiment zip. The large fingerprint cache files are not backed up; the notebook rebuilds them.']:
    d.add_paragraph(s, style='List Bullet')
d.add_heading('Next steps', 1)
for s in ['Wednesday: team idea — add human-written text and a "human or AI?" first step (licensed sources; keep the 18-model score measured the same way).',
          'Thursday: presentation (40% of the grade): use case, 5–7 step workflow, metrics, risks, human review, sustainability. Plus the notebook discussion answers.']:
    d.add_paragraph(s, style='List Number')
d.save('STATUS.docx')
