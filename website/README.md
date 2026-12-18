# Judges site — Name That LLM (v2 redesign)

**v2 changes (visuals and content only):** `index.html`, `app.css`, `app.js` and `data.js` were rewritten.
`model.py`, `serve.py` and the `/api/predict` contract are unchanged, so it runs exactly as before.
New: "research journal" theme, typewriter + stamp hero, sections mapped to the camp rubric
(data questions, quality checks, hypotheses table, split-separated evaluation, occlusion examples,
use case + 6-step workflow, measured success metrics, review-threshold explorer, risks, safety,
measured sustainability), and a threshold badge in the demo (0.38, chosen on validation).
Extra numbers in `data.js` (`DATA.extras`) were computed from the project with the fixed
grouped split: held-out single passages 45.7% exact / 79.2% top-3; threshold 0.38 accepts 25.6%
at 69.8% accuracy and routes 74.4% to review; CPU timing 12 s load, 7.2 s per single passage,
2.3 s per passage in a batch of 18.

A presentation site with a live predictor. The page uses the saved Stage 4 model
from the project, runs locally, and sends no text to external APIs.

## Run

From this site directory, activate the project's Python environment and start the
server:

```bash
source ../.venv/bin/activate
python serve.py
```

Open the printed URL (normally `http://127.0.0.1:8000`). To use a project folder
at another location, set `NAME_THAT_LLM_PROJECT` to its absolute path before
starting the server.

The site requires the project folder with `camp_2026_outputs/final_model_stage4.pkl`
and the dependencies from its `requirements.txt`. The saved predictor loads when
the server starts. The five pretrained fingerprint encoders load on the first
prediction and are then reused; the first request can take longer than later ones.
If the encoder weights are not cached, Transformers may need to download them.

## What the demo does

- One passage: saved Stage 4 model, blending the trained stack with five
  pretrained fingerprint classifiers.
- Several passages: the same Stage 4 probabilities, followed by the
  one-per-model topic assignment when enabled.
- Real sample and batch buttons include their ground truth for comparison.

## Files

| File | Role |
|---|---|
| `index.html` | Page structure and copy |
| `app.css` | Design tokens and layout |
| `app.js` | Charts, hero canvas, demo client |
| `data.js` | Presentation data exported from project outputs |
| `model.py` | Adapter from the saved model to the site's response format |
| `serve.py` | Static server plus `POST /api/predict`, `GET /api/meta` |
| `assets/final_heldout_confusion_matrix.png` | Real held-out confusion matrix |

## Limits

The 65.9% held-out balanced accuracy is for the full assignment pipeline on
whole prompt groups. Single-passage predictions do not use assignment and are
less accurate; confidence is a model probability, not a guarantee.

## v3 changes (Apple-style + 5 features)
- **Look:** SF Pro / system fonts (falls back to Inter / Segoe UI on Windows), rounded cards, soft shadows, frosted nav.
- **Presentation mode:** press **P** or the "Present" button. 4 full-screen slides (cover, use case & workflow, metrics & risks, safety & sustainability). Arrow keys / Space to move, Esc to exit.
- **Backup mode:** if `serve.py` is not running or crashes, the 6 samples and the batch of 18 still show **real saved answers** from the held-out model (labelled "saved answer"). Tick "backup mode" to use them on purpose.
- **Analyst review:** after a prediction, Accept / Override / Challenge. Decisions go to the review log (stored in this browser) and can be exported as CSV.
- **Interactive confusion matrix:** hover any cell; switch between batch and single-passage mode.
- **Company fallback:** below 0.38, if one company's summed score is ≥ 0.55 (chosen on validation), the site says "probably a GPT model". On held-out: 51% of uncertain passages get this answer, and it is right 87.3% of the time.
- **Demo batch:** now the median held-out prompt (p132, 12/18). The old one (p082) was tied for the worst (7/18). Held-out prompts range from 7 to 16 of 18.
- No change to `model.py`, `serve.py` or the `/api/predict` contract.

## v4 changes
- **Company first:** the prediction now leads with the company (logo + name + company score); the exact model is shown below it.
- **Company logos** (from the MIT-licensed `@lobehub/icons-static-svg` set, in `logos.js`) in the verdict, batch list, hero, ticker, class list and slide 1.
- **Model-type comparison (real runs):** RNN 18.4%, Transformer from scratch 19.2%, LSTM 25.5%, TextCNN 25.8%, fine-tuned DeBERTa 28.0%, TF-IDF + style 33.6%, + frozen pretrained Transformers 41.7%, final 60.6% (validation balanced accuracy, same split). Code: `experiments/seq_models.py`, log `experiments/seq_models.log`.
- "Limits & next steps" section removed.

## v6 — liquid glass + 11-slide presentation (17 Dec)
- New look only: frosted-glass cards, drifting peach/lavender light, halftone grain, italic serif accents, floating capsule nav, dark footer. No numbers, charts or text on the site were changed.
- Presentation mode (press P or "Present") now has 11 slides:
  1 Cover + team (JAZLAAN, YAKOOB, RYAN) · 2 Model types · 3 PRISM-18 system diagram · 4 Who it's for ·
  5 Use case & workflow · 6 What it connects to · 7 Metrics & risks · 8 Financials (estimates) ·
  9 Safety & sustainability · 10 UN SDGs 9/12/13/16 · 11 Thank you / Questions
- Money figures on slide 8 are labelled estimates (assumed 1 min of human checking per passage at AED 100/h; pricing is proposed). CPU times are measured.
- The model and the /api/predict contract are unchanged.
