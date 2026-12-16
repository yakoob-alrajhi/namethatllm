import docx
from docx.shared import Pt
d = docx.Document()
d.add_heading('Name That LLM — Instructions for the next chat', 0)
d.add_paragraph('How to use: start a new chat, upload the two v2 zip files from the Google Drive folder "Name That LLM backup" '
                '(v2_65.9pct_part1_notebook_data_code.zip and v2_65.9pct_part2_outputs.zip), then copy everything in the grey box below and paste it as your first message.')
d.add_heading('Paste this into the new chat', 1)
prompt = """I'm continuing my AI Winter Camp 2026 "Name That LLM" project (predict which of 18 LLMs wrote a passage). I've uploaded the v2 project zips. Please unzip them and read STATUS.docx and NEXT_CHAT_INSTRUCTIONS.docx first.

Where we are:
- Final model (v2) = word/char/style "stack" + 5 frozen pretrained "fingerprint" models (DeBERTa-v3 small/base/large, RoBERTa base/large, weight 0.4) + one-passage-per-model assignment. Held-out test: 65.9% balanced accuracy; 83.6% at company level. Without the assignment trick (single passages): 45.7%.
- It's all in name-that-llm.ipynb, Stage 4. Locked copies of v1 (48.6%), v2 (65.9%) and v3 (65.5%, 9 readers, a tie) exist. The held-out test has been used 3 times: do NOT pick models on it any more.
- How I want things explained: very simply, honestly and harshly, but with teacher-like advice. Any document for me must be a Word .docx file (I use an iPad).

TODAY, task 1 — Human vs AI (our team's idea, approved by the instructor):
- Add clearly human-written text (only from properly licensed sources, e.g. public-domain books, Wikipedia; record where it came from) and a first step: "human or AI?". If AI, then name which of the 18 models.
- Keep the 18-model score measured exactly as before so it stays comparable. Report the human-vs-AI score separately. Do not claim it fixes the twin-model confusion.
- Try to make the human text similar in topic and length to the AI passages, otherwise the model just learns "topic" instead of "human vs AI".

TASK 2 — A very nice "paste a passage, get an answer" app/website (instructor wants it to look very, very nice):
- A polished dashboard-style interface. Main part: a big text box, "Analyse" button, then: human or AI verdict, the most likely AI model, top-3 guesses with confidence bars, the company (Claude/GPT/Gemini/GLM/Kimi/Qwen), and a clear "low confidence" warning when the model is unsure.
- Second tab or section: our results dashboard — accuracy journey (22% starter → 48.6% → 65.9%), per-model accuracy chart, confusion matrix, company-level accuracy, and a short "how it works" explainer in simple words.
- Optional: "batch mode" — paste or upload all 18 answers to the same prompt, so the assignment trick can be used (that's where 65.9% comes from; single passages get about 46%). Be honest in the app about which mode gives which accuracy.
- First save the trained model to files (pipeline + scalers + logistic regressions) so the app doesn't retrain each time. Remember the fingerprint readers are big (about 3 GB): suggest the best way to run it (on a laptop with Streamlit/Gradio, or a lighter web version) and tell me the trade-offs before building.
- It must work for a live demo in front of the instructor, and look professional: clean layout, good colours, readable on a laptop screen and an iPad.

TASK 3 (Thursday) — presentation (40% of the grade): use case, 5–7 step workflow, metrics, risks, human review, sustainability; plus the notebook's discussion answers.

Start with task 1. Tell me the plan in simple words before doing long runs."""
p = d.add_paragraph(); r = p.add_run(prompt); r.font.size = Pt(10); r.font.name = 'Courier New'
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
shd = OxmlElement('w:shd'); shd.set(qn('w:val'), 'clear'); shd.set(qn('w:fill'), 'EEEEEE'); p._p.get_or_add_pPr().append(shd)
d.add_heading('Important things to know (simple version)', 1)
for s in ['The 65.9% only works when you give the model all 18 answers to the same prompt at once (it uses the "each AI answered once" trick). '
          'For a single pasted passage, expect about 46%. The app must say this honestly — the instructor may test it with one passage.',
          'The 5 "reader" models are big. The app may need a laptop to run on, not just an iPad. Ask the new chat to explain the options before building.',
          'The human-vs-AI step will probably score high (often 90%+), but it does not make telling twin AIs apart any easier.',
          'Never quote 83.6% as "our accuracy". That is the company-level score. The official score is 65.9%.']:
    d.add_paragraph(s, style='List Bullet')
d.save('NEXT_CHAT_INSTRUCTIONS.docx')
