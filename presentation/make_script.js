const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, PageBreak } = require('docx');
const F = 'Arial';
const run = (t, o = {}) => new TextRun({ text: t, font: F, size: 24, ...o });
const P = (kids, o = {}) => new Paragraph({ spacing: { after: 120 }, ...o, children: kids });
const H1 = (t) => new Paragraph({ heading: 'Heading1', children: [new TextRun(t)] });
const slide = (t) => new Paragraph({ heading: 'Heading2', children: [new TextRun(t)] });
const note = (t) => P([run('→ ' + t, { italics: true, color: '86868B', size: 21 })], { spacing: { before: 60, after: 160 } });
const line = (t) => new Paragraph({ spacing: { after: 150 }, indent: { left: 300 },
  border: { left: { style: BorderStyle.SINGLE, size: 14, color: 'C2361C', space: 12 } }, children: [run(t, { size: 27 })] });
const cell = (t, w, head) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 90, bottom: 90, left: 120, right: 120 },
  shading: head ? { type: ShadingType.CLEAR, fill: 'F1EFEA', color: 'auto' } : undefined, children: [P([run(t, { bold: !!head, size: 22 })], { spacing: { after: 0 } })] });
const table = (rows, ws) => new Table({ width: { size: ws.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: ws,
  rows: rows.map((r, i) => new TableRow({ children: r.map((c, j) => cell(c, ws[j], i === 0)) })) });
const brk = () => new Paragraph({ children: [new PageBreak()] });

const doc = new Document({
  styles: { default: { document: { run: { font: F, size: 24 } } }, paragraphStyles: [
    { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: F, size: 44, bold: true }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 36, bold: true, color: 'C2361C' }, paragraph: { spacing: { before: 120, after: 160 }, keepNext: true, outlineLevel: 0 } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 27, bold: true, color: '1D1D1F' }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, outlineLevel: 1 } }] },
  sections: [{ properties: { page: { margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } }, children: [
    new Paragraph({ heading: 'Title', children: [new TextRun('Name That LLM — presentation script (11 slides)')] }),
    P([run('About 4–5 minutes of talking (speak calmly), then show the website. Read the lines with the red bar. Grey arrows (→) are what to do, not what to say.', { color: '6E6E73', size: 22 })]),
    table([['Who', 'Slides', 'Time'],
      ['Presenter 1 (Yakoob)', '1 Cover · 2 Model types · 3 PRISM-18', 'about 1½ min'],
      ['Presenter 2', '4 Who it’s for · 5 Use case · 6 Connects to · 7 Numbers & risks', 'about 1½ min'],
      ['Presenter 3', '8 Money · 9 Safety · 10 SDGs · 11 Ending + website demo', 'about 1½ min + demo']], [2600, 5600, 1800]),
    P([run('Before starting: open the website and press P. Right arrow = next slide. Esc = exit. One person holds the laptop.', { size: 22 })], { spacing: { before: 200 } }),
    P([run('Remember 3 words: ', { bold: true, size: 22 }), run('PRISM-18 = the name of our system. “Estimate” = the money numbers. “Planned” = not built yet.', { size: 22 })]),

    brk(),
    H1('PRESENTER 1 (Yakoob)'),
    slide('Slide 1 — Cover'),
    line('Hi, we are Jazlaan, Yakoob and Ryan. Our project is Name That LLM.'),
    line('18 different AIs, like ChatGPT, Claude and Gemini, answered the same questions. Our system reads an answer and guesses which AI wrote it.'),
    line('On questions it had never seen, it picks the exact AI 2 out of 3 times — 65.9%. Guessing would get 1 in 18. And it names the right company 5 out of 6 times.'),
    note('Press right arrow'),
    slide('Slide 2 — We tried 8 model types'),
    line('We tested 8 types of model on the same practice data and kept the best.'),
    line('Models that learn from zero — RNN, LSTM, a small Transformer and a CNN — only got 18 to 26%. With so few examples they just memorise.'),
    line('The best was our final model at 60.6% on practice data.'),
    note('Press right arrow'),
    slide('Slide 3 — Meet PRISM-18'),
    line('We called our system PRISM-18. Here is how the pieces connect.'),
    line('A passage goes in. Three “lenses” look at its style: which words it uses, which letter patterns, and things like punctuation and sentence length. That part counts for 60%.'),
    line('At the same time, 5 big pretrained AI readers turn it into a “fingerprint”. We don’t retrain them — we just use them. That counts for 40%.'),
    line('PRISM-18 blends both into a score for each of the 18 AIs. In batch mode, a puzzle solver makes sure each AI is picked only once. Then: score 0.38 or more is auto-accepted, lower goes to a person.'),
    note('Point at the boxes as you say them. Press right arrow. Hand over to Presenter 2.'),

    H1('PRESENTER 2'),
    slide('Slide 4 — Who it’s for'),
    line('Our main customer is AI research labs. They compare many AIs, and their saved answers sometimes get mixed up. PRISM-18 checks which AI really wrote each one before they publish.'),
    line('It can also help dataset companies and AI policy teams. It is not for catching students — a score is never proof.'),
    note('Press right arrow'),
    slide('Slide 5 — Use case & workflow'),
    line('It works in 6 simple steps: load the answers, quick checks, the model guesses, then the 0.38 rule. Unsure ones go to a person, and every decision is saved so anyone can challenge it.'),
    note('Press right arrow'),
    slide('Slide 6 — What it connects to'),
    line('On the left is what goes in, on the right is what comes out. Green “Live” means it works today: pasting text, our API, and dataset files in; the answer on screen and a review log you can download out.'),
    line('Purple “Planned” means it is our next step, not built yet. And it all runs on one laptop, with no internet.'),
    note('Press right arrow'),
    slide('Slide 7 — Numbers & risks'),
    line('Our main score is 65.9%. Even when it’s confident, it’s wrong 3 times in 10 — so a person always signs off. It takes about 7 seconds per answer on a normal laptop.'),
    line('Biggest risk: twin AIs from the same company write almost the same, so it mixes them up. And it can’t say “none of these”, so text from a different AI gets forced into one of the 18.'),
    note('Press right arrow. Hand over to Presenter 3.'),

    H1('PRESENTER 3'),
    slide('Slide 8 — Money (estimates)'),
    line('Running it costs almost nothing: free open-source models, one laptop, no paid AI. Checking 1,000 answers takes about 39 minutes of computer time — that part we measured.'),
    line('The money numbers are our estimates: about a quarter of the answers are auto-accepted, so people do about 26% less checking. Our proposed pricing: free for students, a paid plan for labs.'),
    note('Press right arrow'),
    slide('Slide 9 — Safety & sustainability'),
    line('Our rule: the model suggests, a person decides. Every answer says “likely”, and anyone can change or challenge it.'),
    line('If it’s not sure which twin wrote it, it still names the company — like “probably GPT” — and that’s right 87% of the time. No text leaves the laptop, and it used about 2.5 times less computer power than retraining a big AI.'),
    note('Press right arrow'),
    slide('Slide 10 — UN goals (SDGs)'),
    line('Our project supports four UN goals: 9, better tools for research; 12, knowing where AI text came from; 13, less computer power, so less energy; and 16, fair decisions that people can check and challenge.'),
    note('Press right arrow'),
    slide('Slide 11 — Ending'),
    line('So: PRISM-18 finds the right AI 2 out of 3 times, and the right company 5 out of 6. Now let us show you the website — then we’re happy to take questions.'),
    note('Press Esc. Go to the Demo section and click “sample 1” — point at the big company logo and the Accept / Override / Challenge buttons. Then hover the confusion matrix if there is time.'),

    brk(),
    H1('JUDGE QUESTIONS (anyone answers)'),
    P([run('Keep it short. If you don’t know, say “we didn’t test that”. Never make up a number.', { color: '6E6E73', size: 22 })]),
    table([['If they ask…', 'Say…'],
      ['Why not 90%?', 'Some AIs are twins from the same company and write almost the same. Honest 66% is better than a fake 90%.'],
      ['Why not an LSTM or Transformer?', 'We tried them on the same data: LSTM 25.5%, Transformer 19.2%, fine-tuned pretrained Transformer 28%. Too little training data — they memorise. Ours got 60.6%.'],
      ['Why is one pasted paragraph lower?', '65.9% is when all 18 answers to one question are checked together, like a puzzle. One paragraph alone: about 46% exact, 79% in the top 3.'],
      ['Why 0.38?', 'We tested it on practice data: it is the lowest score where accepted answers were right at least 70% of the time.'],
      ['Did you test many times to cheat?', 'We chose everything on practice data. We checked the final test once per version (3 versions). The last two tied, so we kept the simpler one and stopped.'],
      ['Easiest / hardest AI?', 'Easiest: gemini-3.1-pro-preview, 96%. Hardest: glm-5.3-flash, 26%. claude-fable-5 often looks like GLM to our model — we don’t claim why.'],
      ['Human writing?', 'Right now it would wrongly pick one of the 18. A human-vs-AI check is the next thing we’d add.'],
      ['Catch students cheating?', 'No. Only for known AIs in a research study, and a score is never proof.'],
      ['What does PRISM-18 mean?', 'Provenance Recognition through Integrated Style Modelling. Provenance = where something came from. 18 = the 18 AIs.'],
      ['Are the money numbers real?', 'The computer times are measured. The money is an estimate: we assumed 1 minute of checking per answer at AED 100 an hour. The prices are proposed, we haven’t sold anything.'],
      ['Does it connect to Hugging Face / make PDF reports?', 'Not yet — those are marked “Planned”. Today it works with pasted text, our API, dataset files and a downloadable review log.'],
      ['Why those SDGs?', 'They match what the project actually does: research tools (9), knowing where AI text comes from (12), less energy (13), and decisions people can challenge (16).']], [3000, 7000])
  ] }]
});
Packer.toBuffer(doc).then((b) => fs.writeFileSync('Presentation_Script_11_slides.docx', b));
