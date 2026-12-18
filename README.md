# PRISM-18: who wrote this paragraph?

**PRISM-18** (Provenance Recognition through Integrated Style Modelling) reads one paragraph and names which of **18 large language models** wrote it, from Claude, GPT, Gemini, GLM, Kimi and Qwen. It runs on a laptop CPU, sends no text to any API, and leaves the final decision to a person.

**2nd place, AI Winter Camp 2026** ("Name That LLM" challenge).

### Team

Built together by **Jazlaan**, **Yakoob** and **Ryan**. The team's original repository is [itzzJaz/namethatllm-main](https://github.com/itzzJaz/namethatllm-main). This repository is a cleaned-up copy with the full experiment record, the presentation and the fixes listed at the end.

---

## Results

All numbers are measured on a **held-out test set of 414 passages (23 per model) from prompts the model never saw**. The test set was checked once per version. Chance is 1 in 18 (5.6%).

| What is measured | Score |
|---|---|
| Exact model, **batch mode** (all 18 answers to one prompt checked together) | **65.9%** balanced accuracy (11.9× chance) |
| Right **company**, batch mode | **83.6%** |
| Exact model, **one passage on its own** | 45.7% |
| True model in the top 3, one passage | 79.2% |
| Right company, one passage | 77.8% |

**Be careful with the headline number:** 65.9% is for batch mode, where a "puzzle solver" uses the fact that each model answered each prompt once. A single pasted paragraph is about **46%**.

Most mistakes are between twin models from the same company. The easiest model is gemini-3.1-pro-preview (96%) and the hardest is glm-5.3-flash (26%).

### We tried 8 model types (same data, validation balanced accuracy)

| Model | Score |
|---|---|
| RNN, bidirectional, from scratch | 18.4% |
| Transformer from scratch (2 layers, 4 heads) | 19.2% |
| LSTM, bidirectional | 25.5% |
| TextCNN (camp starter, tuned) | 25.8% |
| DeBERTa-v3-small, fully fine-tuned | 28.0% |
| TF-IDF + style features | 33.6% |
| + frozen pretrained "fingerprints" | 41.7% |
| **PRISM-18: + one-per-model assignment** | **60.6%** |

With about 1,900 training passages, models trained from scratch memorise instead of learning style. Source: `experiments/seq_models.py` and `experiments/seq_models.log`.

---

## How it works

```
passage ─┬─► word lens   (1–2-word TF-IDF + logistic regression) ─┐
         ├─► letter lens (1–4-character TF-IDF + LR)              ├─► style stack ── 60% ─┐
         ├─► style lens  (punctuation, length, rhythm + LR)       ─┘                      ├─► 18 scores
         └─► 5 frozen readers (DeBERTa-v3 S/B/L, RoBERTa B/L)                              │
               mean-pooled middle + last layer → LR ─────────────────── fingerprint 40% ─┘
                                                                                            │
     batch mode: Hungarian "one passage per model" assignment within topic groups ◄────────┘
                                                                                            │
     verdict: company → model → score  ──►  score ≥ 0.38: auto-accept   /   below: human review
```

- **Frozen readers, not fine-tuning:** the pretrained models only read each passage once (≈ 41 min on a CPU). Full fine-tuning took 1.7 h and scored worse.
- **0.38 threshold**, chosen on validation: 25.6% of single passages are auto-accepted, and 69.8% of those are right. The other 74.4% go to a person.
- **Company fallback:** below 0.38, if one company's summed score is ≥ 0.55, PRISM-18 still says "probably a Gemini model". That is right 87.3% of the time.
- **Speed (4-core CPU):** 7.2 s for one passage, 2.3 s per passage in a batch of 18.

---

## What's in this repository

| Path | What it is |
|---|---|
| `name-that-llm.ipynb` | The full project notebook with all saved outputs (stages 1–4, final evaluation) |
| `name-that-llm-starter.ipynb` | The camp's starter notebook we began from |
| `camp_2026_outputs/` | Results: reports, confusion matrices, comparison tables, the fitted final model (`final_model_stage4.pkl`) and the TextCNN checkpoints |
| `experiments/` | Every experiment script and log, including the model-type comparison, cross-validation, fingerprint layers and timing |
| `experiments/predict_final.py`, `interactive_predict.py` | Load the saved model and classify new text |
| `website/` | The presentation website with a live demo, interactive confusion matrix, review log and an 11-slide presentation mode |
| `presentation/` | The 3-person presentation script (Word) and the script that generates it |
| `poster/index.html` | The animated PRISM-18 logo poster shown beside the stage |
| `data/` | **Empty.** See below. |

## Run it

**Just look at the website (no setup):** open `website/index.html` in a browser and tick **backup mode**. It uses saved real answers. Press **P** for the presentation.

**Live predictions:**

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd website && python serve.py    # then open http://127.0.0.1:8000
```

The first prediction downloads the five pretrained readers from Hugging Face (about 2.5 GB). After that, everything runs offline.

**From the command line:** `python interactive_predict.py`

**Re-run the notebook:** this needs the camp dataset in `data/` (see below). Stage 4 rebuilds the fingerprint caches, which takes about 45 minutes on a fast CPU and much longer on a laptop.

## Data

The dataset (`train.csv`, `test.csv`) and the challenge brief belong to the **AI Winter Camp 2026** and are **not included** here. Put them in `data/` to re-run training. A few short sample passages from the dataset appear in the website's demo and in `experiments/try_samples/`.

## Limits (read before using it)

- **A score is a lead, never proof.** About 30% of auto-accepted single passages are still wrong.
- **It only knows these 18 models.** Human text or text from any other AI is forced into one of the 18.
- **Twin models are the weak spot.** Models from the same company write very alike.
- **Not for judging students or employees.** It was built for research datasets where people consented to the comparison.

## Credits

- **Team:** Jazlaan, Yakoob, Ryan.
- **AI Winter Camp 2026:** the challenge, dataset and starter notebook.
- **Pretrained models:** [microsoft/deberta-v3](https://huggingface.co/microsoft/deberta-v3-base) (small, base, large) and [FacebookAI/roberta](https://huggingface.co/FacebookAI/roberta-base) (base, large), via Hugging Face Transformers.
- **Company logos on the website:** [@lobehub/icons](https://github.com/lobehub/lobe-icons) (MIT licence). They belong to their companies, and this project is not affiliated with them.
- Built with help from Claude (Anthropic) as a coding assistant.

## Fixes compared with the team repository

- The README said "66% accuracy for each passage". 66% is batch mode; one passage is about 46%. This is now explained above.
- The website's coverage card had "65.9% / 34.1%" typed in; it is now the measured 25.6% / 74.4%.
- `website/model.py` now finds the model inside this repository, with no sibling folder needed.
- Added the missing files: the model-type experiment, the scripts behind the website's numbers, timing, the presentation and the poster.
- Removed duplicates and `.DS_Store` files, and left out the camp's dataset and brief.
- The notebook is the original full run with all outputs. The team repository's copy adds Apple-Silicon (MPS) GPU support, if you need it.
