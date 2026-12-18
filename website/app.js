(() => {
  const D = window.DATA;
  const X = D.extras;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const pct = (v, d = 1) => (Math.round(v * 100 * 10 ** d) / 10 ** d).toFixed(d) + '%';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const THRESH = X.heldout.threshold;

  const COMPANIES = [['claude', 'Claude', '--c-claude'], ['gpt', 'GPT', '--c-gpt'], ['gemini', 'Gemini', '--c-gemini'],
    ['glm', 'GLM', '--c-glm'], ['kimi', 'Kimi', '--c-kimi'], ['qwen', 'Qwen', '--c-qwen']];
  const company = (m) => COMPANIES.find(([k]) => m.startsWith(k)) || ['?', 'Unknown', '--mute'];
  const ccol = (m) => css(company(m)[2]);
  const LOGO = window.LOGOS || {};
  const lkey = (k) => (k.startsWith('qwen') ? 'qwen' : k);
  const logoOf = (k, cls = 'lg') => (LOGO[lkey(k)] ? `<img class="${cls}" src="${LOGO[lkey(k)]}" alt="">` : '');
  const logo = (m, cls) => logoOf(company(m)[0], cls);
  const logoRow = (cls = 'lg') => COMPANIES.map(([k, n]) => `<span class="lr">${logoOf(k, cls)}${n}</span>`).join('');
  $('#hero-logos').innerHTML = logoRow();
  $('#logo-stack').innerHTML = COMPANIES.map(([k]) => logoOf(k, 'ls')).join('');

  /* ---------- nav, progress, active link ---------- */
  const nav = $('#nav'), bar = $('#progress');
  addEventListener('scroll', () => {
    nav.classList.toggle('stuck', scrollY > 12);
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  }, { passive: true });
  $$('[data-scroll]').forEach((b) => b.addEventListener('click', () => $(b.dataset.scroll).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })));
  const links = $$('.nav-links a');
  const secIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => secIO.observe(s));

  /* ---------- reveal + count-up ---------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
    const fmt = (v) => v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduced) { el.textContent = fmt(target); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1300);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const hooks = new Map();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    (hooks.get(e.target) || []).forEach((fn) => fn());
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  const onSeen = (el, fn) => { hooks.set(el, [...(hooks.get(el) || []), fn]); io.observe(el); };
  setTimeout(() => $$('.stats [data-count]').forEach(countUp), 500);

  /* ---------- hero specimen: typewriter + stamp (real held-out passages) ---------- */
  (function specimen() {
    const textEl = $('#spec-text'), stamp = $('#spec-stamp'), num = $('#spec-n');
    const items = D.samples;
    let k = 0;
    const clip = (t) => { const w = t.split(/\s+/); return w.length > 48 ? w.slice(0, 48).join(' ') + ' …' : t; };
    function show() {
      const s = items[k % items.length], txt = clip(s.text);
      num.textContent = String((k % items.length) + 1).padStart(2, '0');
      stamp.classList.remove('hit'); stamp.innerHTML = logo(s.model, 'st') + esc(s.model);
      stamp.style.color = stamp.style.borderColor = ccol(s.model);
      if (reduced) { textEl.textContent = txt; stamp.classList.add('hit'); return; }
      let i = 0;
      const type = () => {
        i += 2;
        textEl.innerHTML = esc(txt.slice(0, i)) + '<span class="caret"></span>';
        if (i < txt.length) setTimeout(type, 16);
        else { setTimeout(() => stamp.classList.add('hit'), 350); setTimeout(() => { k++; show(); }, 4200); }
      };
      type();
    }
    show();
  })();

  /* ---------- ticker ---------- */
  const tick = D.totals.per_model.map(([m]) => `<span>${logo(m, 'tk')}${m}</span>`).join('');
  $('#ticker').innerHTML = tick + tick;

  /* ---------- data ---------- */
  $$('.median-words').forEach((e) => { e.textContent = D.totals.median_words; });
  $('#split-strip').innerHTML = [['train', 'Train · model fitting'], ['validation', 'Validation · all choices'], ['test', 'Held-out test · scored once']]
    .map(([k, l]) => `<div><b>${D.totals.prompt_splits[k]} prompts</b>${l} · ${D.totals.splits[k]} passages</div>`).join('');
  $('#classes').innerHTML = D.totals.per_model.map(([m, n]) =>
    `<div class="cls" title="${m}: ${n} passages">${logo(m, 'cl')}${m}<span>${n}</span></div>`).join('');
  const hist = $('#len-hist'), hmax = Math.max(...D.lengths.counts);
  hist.style.setProperty('--n', D.lengths.counts.length);
  hist.innerHTML = D.lengths.counts.map((c, i) =>
    `<i data-h="${(c / hmax * 100).toFixed(1)}" title="${D.lengths.bins[i]}+ words: ${c} passages"></i>${i % 2 === 0 ? `<span style="left:${((i + .5) / D.lengths.counts.length * 100).toFixed(2)}%">${D.lengths.bins[i]}</span>` : ''}`).join('');
  onSeen(hist.parentElement, () => hist.querySelectorAll('i').forEach((b, i) => setTimeout(() => { b.style.height = b.dataset.h + '%'; }, i * 45)));

  /* ---------- ladder ---------- */
  const fin = (model, split) => D.final.find((r) => r.model === model && r.split === split);
  const rungs = [
    { name: 'Chance', sub: 'pick 1 of 18 at random', v: D.chance, dim: true, note: 'baseline' },
    { name: 'Stage 1 · TextCNN', sub: 'camp starter, from scratch', v: D.experiments[0].balanced_accuracy, note: 'validation' },
    { name: 'Stage 2 · tuned TextCNN', sub: 'vocab 1k + kernels 1–5', v: D.experiments[3].balanced_accuracy, note: 'validation' },
    { name: 'Stage 3a · style stack', sub: 'word + char TF-IDF + style', v: fin('Stacked word+char+style', 'validation').balanced_accuracy, note: 'validation' },
    { name: 'Stage 3b · + assignment', sub: 'one passage per model per prompt', v: fin('Stacked + one-per-model assignment', 'validation').balanced_accuracy, note: 'validation' },
    { name: 'Stage 4 · + fingerprints', sub: '5 frozen pretrained readers', v: fin('FINAL: stack + fingerprints + assignment', 'validation').balanced_accuracy, note: 'validation' },
    { name: 'Final · held-out test', sub: '414 unseen passages, scored once', v: fin('FINAL: stack + fingerprints + assignment', 'heldout_test').balanced_accuracy, note: 'held-out', final: true }
  ];
  const SCALE = 0.7;
  $('#ladder-rows').innerHTML = rungs.map((r) => `
    <div class="rung ${r.dim ? 'dim' : ''} ${r.final ? 'final' : ''}">
      <div class="name"><b>${r.name}</b>${r.sub}</div>
      <div class="track"><span class="chance" style="left:${(D.chance / SCALE * 100).toFixed(1)}%"></span><div class="fill" data-w="${(r.v / SCALE * 100).toFixed(1)}"></div></div>
      <div class="val"><span data-count="${(r.v * 100).toFixed(1)}" data-suffix="%" data-decimals="1">0%</span><small>${r.note}</small></div>
    </div>`).join('');
  onSeen($('#ladder-rows'), () => $$('#ladder-rows .fill').forEach((f, i) => setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 150)));

  /* ---------- model types (real validation runs, same split) ---------- */
  (function types() {
    const T = D.model_types;
    if (!T) return;
    $('#types').innerHTML = T.rows.map((r) => `<div class="trow ${r.best ? 'best' : ''}"><div><b>${r.name}</b><span>${r.sub}</span></div>
      <div class="tt"><i data-w="${(r.v / 0.7 * 100).toFixed(1)}"></i></div><div class="tv">${pct(r.v)}</div></div>`).join('');
    onSeen($('#types'), () => $$('#types i').forEach((b, i) => setTimeout(() => { b.style.width = b.dataset.w + '%'; }, i * 120)));
    $('#types-note').textContent = T.note;
  })();

  /* ---------- experiment table ---------- */
  const EXP = {
    baseline: ['Baseline', '— (camp starter settings)', 'Reference point: full training vocabulary, filter widths 3–5.'],
    vocab_1000: ['Vocab 1k', 'Training vocabulary capped at 1,000 tokens', 'Rare words are mostly topic words; keeping only frequent words and punctuation should push the model toward style and cut overfitting.'],
    kernels_1to5: ['Kernels 1–5', 'Filter widths 1 and 2 added to 3–5', 'Single tokens and pairs (an em-dash, "Moreover,") are strong style clues that 3–5-token filters can miss.'],
    vocab_1000_kernels_1to5: ['Vocab 1k + kernels 1–5', 'Both changes together, after testing each alone', 'Each helped alone; combining them tests whether the gains add up. Selected on validation.']
  };
  $('#exp-table tbody').innerHTML = D.experiments.map((r) => {
    const [n, what, why] = EXP[r.name] || [r.name, '', ''];
    const best = r.name === 'vocab_1000_kernels_1to5';
    return `<tr><td><b>${n}</b></td><td>${what}</td><td>${why}</td><td class="n ${best ? 'hot' : ''}">${pct(r.balanced_accuracy)}</td>
      <td class="n">${r.macro_f1.toFixed(3)}</td><td class="n">${r.parameters.toLocaleString()}</td><td class="n">${Math.round(r.seconds)} s · ${r.epochs_run} ep</td></tr>`;
  }).join('');

  /* ---------- line charts ---------- */
  const W = 520, H = 240, P = { l: 40, r: 12, t: 12, b: 28 };
  const runs = ['baseline', 'vocab_1000', 'kernels_1to5', 'vocab_1000_kernels_1to5'];
  const rc = { baseline: css('--mute'), vocab_1000: css('--gold'), kernels_1to5: css('--teal'), vocab_1000_kernels_1to5: css('--red') };
  const rl = { baseline: 'baseline', vocab_1000: 'vocab 1k', kernels_1to5: 'kernels 1–5', vocab_1000_kernels_1to5: 'vocab 1k + kernels 1–5' };
  const axis = (maxY, step, fmt) => {
    let o = '';
    for (let v = 0; v <= maxY + 1e-9; v += step) {
      const y = H - P.b - (v / maxY) * (H - P.t - P.b);
      o += `<line x1="${P.l}" x2="${W - P.r}" y1="${y}" y2="${y}" stroke="${css('--rule')}"/><text x="${P.l - 7}" y="${y + 3}" fill="${css('--mute')}" font-size="9.5" font-family="ui-monospace,monospace" text-anchor="end">${fmt(v)}</text>`;
    }
    return o + `<text x="${P.l}" y="${H - 8}" fill="${css('--mute')}" font-size="9.5" font-family="ui-monospace,monospace">epoch 1</text><text x="${W - P.r}" y="${H - 8}" fill="${css('--mute')}" font-size="9.5" font-family="ui-monospace,monospace" text-anchor="end">epoch 15</text>`;
  };
  const poly = (vals, maxY, color, dash, n = 15) => {
    const pts = vals.map((v, i) => `${(P.l + (i / (n - 1)) * (W - P.l - P.r)).toFixed(1)},${(H - P.b - (Math.min(v, maxY) / maxY) * (H - P.t - P.b)).toFixed(1)}`).join(' ');
    return `<polyline class="${dash ? '' : 'draw'}" points="${pts}" fill="none" stroke="${color}" stroke-width="${dash ? 1.6 : 2.2}" ${dash ? 'stroke-dasharray="4 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
  };
  const maxLoss = Math.ceil(Math.max(...D.history.baseline.train_loss, ...D.history.baseline.val_loss));
  $('#loss-chart').innerHTML = axis(maxLoss, 1, (v) => v.toFixed(0)) + poly(D.history.baseline.train_loss, maxLoss, css('--ink')) + poly(D.history.baseline.val_loss, maxLoss, css('--red'), true);
  $('#legend-loss').innerHTML = `<span><i style="background:${css('--ink')}"></i>baseline · train loss</span><span><i style="background:${css('--red')}"></i>baseline · validation loss (dashed)</span>`;
  $('#acc-chart').innerHTML = axis(0.3, 0.1, (v) => (v * 100).toFixed(0) + '%') + runs.map((r) => poly(D.history[r].val_balanced_accuracy, 0.3, rc[r])).join('');
  $('#legend-acc').innerHTML = runs.map((r) => `<span><i style="background:${rc[r]}"></i>${rl[r]}</span>`).join('');
  $$('.draw').forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));

  /* ---------- evaluation: split table + per-class ---------- */
  const tr = X.textcnn_train;
  const rows = [
    ['TextCNN (selected)', 'train', tr.accuracy, tr.balanced_accuracy, tr.macro_f1, 'fitting only — shows overfitting'],
    ['TextCNN (selected)', 'val', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('TextCNN (selected in Stage 2)', 'validation')[k]), 'chose the TextCNN settings'],
    ['TextCNN (selected)', 'test', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('TextCNN (selected in Stage 2)', 'heldout_test')[k]), 'final check'],
    ['Stack + assignment (v1)', 'val', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('Stacked + one-per-model assignment', 'validation')[k]), 'design choices'],
    ['Stack + assignment (v1)', 'test', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('Stacked + one-per-model assignment', 'heldout_test')[k]), 'final check'],
    ['Final · single passage', 'test', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('Stack + fingerprints', 'heldout_test')[k]), 'no assignment possible'],
    ['Final · batch (assignment)', 'val', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('FINAL: stack + fingerprints + assignment', 'validation')[k]), 'model selection'],
    ['Final · batch (assignment)', 'test', ...['accuracy', 'balanced_accuracy', 'macro_f1'].map((k) => fin('FINAL: stack + fingerprints + assignment', 'heldout_test')[k]), 'reported result', true]
  ];
  const splitName = { train: 'training', val: 'validation', test: 'held-out test' };
  $('#splits-body').innerHTML = rows.map(([m, s, a, b, f, role, final]) => `<tr class="${final ? 'final-row' : ''}"><td>${m}</td><td><span class="pill ${s}">${splitName[s]}</span></td>
    <td class="n">${pct(a)}</td><td class="n ${final ? 'hot' : ''}">${pct(b)}</td><td class="n">${f.toFixed(3)}</td><td>${role}</td></tr>`).join('');

  $('#perclass-body').innerHTML = [...D.per_class].sort((a, b) => b.f1 - a.f1).map((r) => `<tr><td>${r.model}</td>
    <td class="n">${r.precision.toFixed(2)}</td><td class="n">${r.recall.toFixed(2)}</td><td class="n">${r.f1.toFixed(2)}</td>
    <td><div class="minibar"><i data-w="${(r.f1 * 100).toFixed(0)}" style="background:${ccol(r.model)}"></i></div></td></tr>`).join('');
  onSeen($('.perclass').closest('.reveal'), () => $$('.perclass .minibar i').forEach((b, i) => setTimeout(() => { b.style.width = b.dataset.w + '%'; }, i * 35)));

  /* ---------- occlusion ---------- */
  $('#occl').innerHTML = X.occlusion.map((e) => {
    let html = esc(e.text.replace(/\s+/g, ' '));
    e.spans.forEach((s, i) => {
      const sp = esc(s.span);
      const at = html.indexOf(sp);
      if (at >= 0) html = html.slice(0, at) + `<mark style="--a:${(0.34 - i * 0.09).toFixed(2)}" title="score drop ${pct(s.drop)}">${sp}</mark>` + html.slice(at + sp.length);
    });
    const sib = company(e.true)[1] === company(e.predicted)[1];
    const why = e.correct
      ? `Hiding the top span drops the score for <b>${e.predicted}</b> by ${pct(e.spans[0].drop)}. These spans are what the model leaned on most — some are style, some are topic words.`
      : `True author <b>${e.true}</b>. ${sib ? 'A sibling from the same company — the highlighted phrasing is typical of the whole family, so it points to the wrong twin.' : 'The highlighted phrasing resembles another family\'s style.'} Misleading clue, not evidence.`;
    return `<article class="oc reveal ${e.correct ? 'ok' : 'bad'}"><div class="oc-head"><span class="oc-tag">${e.correct ? 'correct' : 'incorrect'}</span>
      <span>predicted ${e.predicted} · ${pct(e.confidence)}</span></div><p class="oc-text">${html}</p><p class="oc-why">${why}</p></article>`;
  }).join('');
  $$('#occl .reveal').forEach((el) => io.observe(el));

  /* ---------- threshold explorer ---------- */
  const curve = X.heldout_curve; // [t, coverage, accepted accuracy]
  const TW = 520, TH = 260, TP = { l: 40, r: 14, t: 14, b: 34 };
  const tmin = curve[0][0], tmax = curve[curve.length - 1][0];
  const tx = (t) => TP.l + ((t - tmin) / (tmax - tmin)) * (TW - TP.l - TP.r);
  const ty = (v) => TH - TP.b - v * (TH - TP.t - TP.b);
  const tline = (k, color) => `<polyline class="draw" points="${curve.map((c) => `${tx(c[0]).toFixed(1)},${ty(c[k]).toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>`;
  let grid = '';
  for (let v = 0; v <= 1.001; v += 0.25) grid += `<line x1="${TP.l}" x2="${TW - TP.r}" y1="${ty(v)}" y2="${ty(v)}" stroke="${css('--rule')}"/><text x="${TP.l - 7}" y="${ty(v) + 3}" font-size="9.5" fill="${css('--mute')}" text-anchor="end" font-family="ui-monospace,monospace">${v * 100}%</text>`;
  const svg = $('#thr-chart');
  svg.innerHTML = grid + tline(1, css('--teal')) + tline(2, css('--ink')) +
    `<line x1="${tx(THRESH)}" x2="${tx(THRESH)}" y1="${TP.t}" y2="${TH - TP.b}" stroke="${css('--red')}" stroke-width="1.5" stroke-dasharray="3 3"/>
     <text x="${tx(THRESH) + 5}" y="${TP.t + 10}" font-size="10" fill="${css('--red')}" font-family="ui-monospace,monospace">chosen on validation: ${THRESH}</text>
     <line id="thr-cursor" x1="0" x2="0" y1="${TP.t}" y2="${TH - TP.b}" stroke="${css('--ink')}" stroke-width="1"/>
     <circle id="thr-c1" r="4.5" fill="${css('--teal')}"/><circle id="thr-c2" r="4.5" fill="${css('--ink')}"/>
     <text x="${TP.l}" y="${TH - 10}" font-size="9.5" fill="${css('--mute')}" font-family="ui-monospace,monospace">confidence threshold →</text>
     <text x="${TW - TP.r}" y="${TH - 10}" font-size="10" text-anchor="end" font-family="ui-monospace,monospace"><tspan fill="${css('--teal')}">● share auto-accepted</tspan>  <tspan fill="${css('--ink')}">● accuracy of accepted</tspan></text>`;
  $$('#thr-chart .draw').forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
  onSeen($('.thresh'), () => svg.classList.add('in'));
  const slider = $('#thr');
  slider.min = tmin; slider.max = tmax;
  function setThr(t) {
    const c = curve.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a));
    $('#thr-v').textContent = c[0].toFixed(2);
    $('#thr-cov').textContent = pct(c[1]);
    $('#thr-acc').textContent = pct(c[2]);
    $('#thr-rev').textContent = pct(1 - c[1]);
    $('#thr-cursor').setAttribute('x1', tx(c[0])); $('#thr-cursor').setAttribute('x2', tx(c[0]));
    $('#thr-c1').setAttribute('cx', tx(c[0])); $('#thr-c1').setAttribute('cy', ty(c[1]));
    $('#thr-c2').setAttribute('cx', tx(c[0])); $('#thr-c2').setAttribute('cy', ty(c[2]));
  }
  slider.addEventListener('input', () => setThr(+slider.value));
  slider.value = THRESH; setThr(THRESH);
  $('#m-wrong').textContent = pct(X.heldout.wrong_rate_accepted);
  $('#m-cover').textContent = `${pct(X.heldout.coverage)} / ${pct(X.heldout.routed_to_review)}`;

  /* ---------- flow steps ---------- */
  const flow = $('#flow');
  onSeen(flow, () => {});

  /* ---------- sustainability compute bars ---------- */
  const T = X.timing;
  const comp = [
    ['Full DeBERTa fine-tune', 'tried and dropped · 26–28% alone', X.finetune_seconds, css('--red')],
    ['5 frozen fingerprint readers', 'kept · one-off, whole dataset', X.fingerprint_seconds, css('--teal')],
    ['TextCNN training run', 'selected run, 15 epochs', D.experiments[3].seconds, css('--gold')],
    ['Stack refit', 'word + char + style, training split', X.stack_fit_seconds_train, css('--ink-2')],
    ['One prediction', 'single passage, models loaded', T.single_passage_s, css('--green')]
  ];
  const cmax = Math.max(...comp.map((c) => c[2]));
  const fmtT = (s) => (s >= 3600 ? (s / 3600).toFixed(1) + ' h' : s >= 90 ? Math.round(s / 60) + ' min' : s.toFixed(s < 10 ? 1 : 0) + ' s');
  $('#compute').innerHTML = comp.map(([n, sub, s, col]) => `<div class="cbar reveal"><div class="cl"><b>${n}</b><span>${sub}</span></div>
    <div class="ct"><i data-w="${Math.max(0.6, s / cmax * 100).toFixed(2)}" style="background:${col}"></i></div><div class="cv">${fmtT(s)}<small>4-core CPU</small></div></div>`).join('');
  $$('#compute .cbar').forEach((el) => onSeen(el, () => { const i = el.querySelector('i'); i.style.width = i.dataset.w + '%'; }));

  $$('.reveal').forEach((el) => { if (!hooks.has(el)) io.observe(el); });

  /* =====================================================================
     v3 features: interactive confusion matrix, company fallback, backup
     answers, analyst review log, presentation mode
     ===================================================================== */
  const X2 = D.extras2, CL = X2.classes, FAM = X2.company;
  const famOf = (m) => m.split('-')[0];
  const famName = (f) => ({ claude: 'Claude', gemini: 'Gemini', glm: 'GLM', gpt: 'GPT', kimi: 'Kimi', 'qwen3.8': 'Qwen' }[f] || f);
  const norm = (t) => t.replace(/\s+/g, ' ').trim();

  /* ---------- interactive confusion matrix ---------- */
  (function confusion() {
    const el = $('#cm'), tip = $('#cm-tip');
    if (!el) return;
    function draw(kind) {
      const M = kind === 'batch' ? X2.cm_batch : X2.cm_single;
      const rowN = M.map((r) => r.reduce((a, b) => a + b, 0));
      let errs = 0, sameCo = 0, diag = 0;
      M.forEach((r, i) => r.forEach((n, j) => { if (i === j) diag += n; else { errs += n; if (famOf(CL[i]) === famOf(CL[j])) sameCo += n; } }));
      const total = rowN.reduce((a, b) => a + b, 0);
      $('#cm-acc').innerHTML = `<b>${pct(diag / total)}</b> on the diagonal · <b>${sameCo} of ${errs}</b> errors stay inside the same company`;
      let h = '<div></div>' + CL.map((m) => `<div class="lab colh" title="${m}"><i style="background:${ccol(m)}"></i>${m}</div>`).join('');
      M.forEach((r, i) => {
        h += `<div class="lab" title="${CL[i]}"><i style="background:${ccol(CL[i])}"></i>${CL[i]}</div>`;
        r.forEach((n, j) => {
          const a = i === j ? n / rowN[i] : Math.min(1, n / (rowN[i] * 0.5));
          const bg = n === 0 ? '' : i === j ? `rgba(31,85,96,${(0.12 + 0.88 * a).toFixed(3)})` : `rgba(194,54,28,${(0.12 + 0.88 * a).toFixed(3)})`;
          const dark = n && (0.12 + 0.88 * a) > 0.55;
          h += `<div class="c ${n ? 'n' : ''} ${dark ? 'd' : ''}" data-i="${i}" data-j="${j}" style="${bg ? 'background:' + bg : ''}">${n || ''}</div>`;
        });
      });
      el.innerHTML = h;
      el.onmouseover = (e) => {
        const c = e.target.closest('.c');
        if (!c) return;
        const i = +c.dataset.i, j = +c.dataset.j, n = M[i][j];
        el.classList.add('dim');
        el.querySelectorAll('.c').forEach((x) => x.classList.toggle('hl', +x.dataset.i === i || +x.dataset.j === j));
        tip.innerHTML = i === j
          ? `<b>${CL[i]}</b> named correctly <b>${n} of ${rowN[i]}</b> times (${pct(n / rowN[i], 0)} recall).`
          : `True <b>${CL[i]}</b> → predicted <b>${CL[j]}</b>: <b>${n}</b> of ${rowN[i]} passages${n && famOf(CL[i]) === famOf(CL[j]) ? ' · <span style="color:var(--teal)">same company</span>' : n ? ' · different company' : ''}.`;
      };
      el.onmouseleave = () => { el.classList.remove('dim'); el.querySelectorAll('.hl').forEach((x) => x.classList.remove('hl')); tip.textContent = 'Hover a cell to read it.'; };
    }
    $('#cm-seg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cm]');
      if (!b) return;
      $$('#cm-seg button').forEach((x) => x.classList.toggle('on', x === b));
      draw(b.dataset.cm);
    });
    draw('batch');
  })();

  /* ---------- company fallback metric ---------- */
  $('#m-family').textContent = pct(FAM.below_model_threshold_company_accuracy);
  $('#m-family-p').innerHTML = `When a single passage falls below 0.38 (${pct(X.heldout.routed_to_review)} of held-out), ${pct(FAM.below_model_threshold_share_with_company_answer)} of those still get a <strong>company-level answer</strong> ("probably a Gemini model") because the company's summed score is ≥ ${FAM.threshold} — and that answer is right <strong>${pct(FAM.below_model_threshold_company_accuracy)}</strong> of the time. The ${FAM.threshold} cut-off was chosen on validation (first with ≥ 90% company accuracy); on held-out, ${pct(FAM.heldout_accepted_share)} of all passages clear it, at ${pct(FAM.heldout_accepted_accuracy)} company accuracy.`;

  function familyScores(r) {
    const s = {};
    if (r.probs && r.probs.length === CL.length) r.probs.forEach((p, i) => { const f = famOf(CL[i]); s[f] = (s[f] || 0) + p; });
    else r.top3.forEach((t) => { const f = famOf(t.model); s[f] = (s[f] || 0) + t.prob; });
    return Object.entries(s).sort((a, b) => b[1] - a[1]);
  }
  function familyAnswer(r) {
    const box = $('#family-answer');
    if (r.confidence >= THRESH) { box.hidden = true; return; }
    const [[f, p]] = familyScores(r);
    const partial = !(r.probs && r.probs.length === CL.length);
    box.hidden = false;
    box.innerHTML = p >= FAM.threshold
      ? `Exact model unsure — <b>company-level answer:</b> probably a <span class="fam" style="color:${ccol(f)}">${famName(f)}</span> model · company score <b>${pct(p)}</b>${partial ? ' (from top-3 only)' : ''} ≥ ${FAM.threshold}. Right ${pct(FAM.below_model_threshold_company_accuracy)} of the time on held-out.`
      : `Not even the company is clear (best: ${famName(f)} ${pct(p)} &lt; ${FAM.threshold}). <b>Full human review</b> with the top-3 below.`;
  }

  /* ---------- backup answers (real outputs of the held-out model) ---------- */
  const offlineT = $('#offline-toggle');
  const tsec = (res) => (res.offline ? 'saved answer' : res.seconds + 's');
  function savedAnswer(ps, assign) {
    if (ps.length === 1) {
      const i = D.samples.findIndex((s) => norm(s.text) === norm(ps[0]));
      if (i >= 0) return { results: [X2.offline_samples[i]], mode: 'single', offline: true };
    }
    const B = D.batch.items;
    if (ps.length === B.length && ps.every((p, i) => norm(p) === norm(B[i].text))) {
      const res = X2.offline_batch.assignment.map((r) => (assign ? r : { ...r, predicted: r.argmax, confidence: r.probs[CL.indexOf(r.argmax)] }));
      return { results: res, mode: assign ? 'assignment' : 'plain', offline: true };
    }
    return null;
  }
  function setLive(on) {
    const l = $('#live');
    l.classList.toggle('off', !on);
    $('#live-t').textContent = on ? 'local model · no API' : 'backup mode · saved answers';
  }
  offlineT.addEventListener('change', () => { setLive(!offlineT.checked); if (passages().length) predict(); });
  function offlineNote(res) {
    if (!res.offline) return;
    status.insertAdjacentHTML('beforeend', ` <span class="offline-badge">${res.fallback ? 'server unreachable → ' : ''}saved answer · held-out model</span>`);
  }

  /* ---------- analyst review + log ---------- */
  const LOGKEY = 'ntllm-review-log-v1';
  let current = null, action = null;
  const loadLog = () => { try { return JSON.parse(localStorage.getItem(LOGKEY)) || []; } catch (e) { return []; } };
  const saveLog = (l) => { try { localStorage.setItem(LOGKEY, JSON.stringify(l)); } catch (e) { /* private mode */ } };
  const pid = (t) => { let h = 2166136261; for (const ch of norm(t)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return 'P-' + (h >>> 0).toString(16).slice(0, 6).toUpperCase(); };
  $('#override-sel').innerHTML = CL.map((m) => `<option>${m}</option>`).join('');
  function openReview(r) {
    const text = passages()[0] || '';
    current = { id: pid(text), preview: text.split(/\s+/).slice(0, 7).join(' ') + '…', said: r.predicted, conf: r.confidence,
      route: r.confidence >= THRESH ? 'auto-accept' : 'review' };
    action = null;
    $('#review').hidden = false; $('#review-form').hidden = true;
    $$('.rbtn').forEach((b) => b.classList.remove('sel'));
    $('#review .review-done')?.remove();
  }
  function closeReview() { $('#review').hidden = true; current = null; }
  $('.review-actions').addEventListener('click', (e) => {
    const b = e.target.closest('.rbtn');
    if (!b || !current) return;
    action = b.dataset.act;
    $$('.rbtn').forEach((x) => x.classList.toggle('sel', x === b));
    $('#review .review-done')?.remove();
    if (action === 'accept') { commit(); return; }
    $('#review-form').hidden = false;
    $('#override-sel').style.display = action === 'override' ? '' : 'none';
    $('#override-sel').value = current.said;
    $('#review-note').placeholder = action === 'override' ? 'Reason (e.g. export log says gpt-5.5)' : 'What is wrong? (sent back to the senior reviewer)';
    $('#review-note').focus();
  });
  $('#review-save').addEventListener('click', commit);
  $('#review-note').addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(); });
  function commit() {
    if (!current || !action) return;
    const note = $('#review-note').value.trim();
    const final = action === 'override' ? $('#override-sel').value : action === 'challenge' ? 're-review pending' : current.said;
    const log = loadLog();
    log.unshift({ time: new Date().toISOString(), ...current, decision: action, final, note });
    saveLog(log.slice(0, 200));
    $('#review-form').hidden = true; $('#review-note').value = '';
    $('#review').insertAdjacentHTML('beforeend', `<div class="review-done">✓ Recorded: ${action} · ${esc(final)}</div>`);
    renderLog(true);
  }
  function renderLog(fresh) {
    const log = loadLog();
    $('#log-count').textContent = `${log.length} decision${log.length === 1 ? '' : 's'}`;
    $('#log-body').innerHTML = log.length ? log.map((e, k) => `<tr class="${fresh && k === 0 ? 'new' : ''}">
      <td>${new Date(e.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
      <td><b>${e.id}</b><br><span style="color:var(--mute)">${esc(e.preview)}</span></td><td>${e.said}</td><td class="n">${pct(e.conf)}</td>
      <td>${e.route}</td><td><span class="dec ${e.decision}">${e.decision}</span></td><td>${esc(e.final)}</td><td>${esc(e.note || '—')}</td></tr>`).join('')
      : '<tr class="empty"><td colspan="8">No decisions yet. Predict a passage, then Accept, Override or Challenge it.</td></tr>';
  }
  $('#log-csv').addEventListener('click', () => {
    const cols = ['time', 'id', 'preview', 'said', 'conf', 'route', 'decision', 'final', 'note'];
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...loadLog().map((e) => cols.map((c) => q(c === 'conf' ? e.conf.toFixed(4) : e[c])).join(','))].join('\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'review_log.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  });
  $('#log-clear').addEventListener('click', () => { saveLog([]); renderLog(); });
  renderLog();

  /* ---------- presentation mode (11 slides) ---------- */
  (function deck() {
    const card = (b, p, n, k) => `<div class="scard">${k ? `<div class="k">${k}</div>` : ''}${n ? `<div class="n">${n}</div>` : ''}<b>${b}</b>${p ? `<p>${p}</p>` : ''}</div>`;
    const nd = (x, y, d, b, sm, extra = '', cls = '') => `<div class="node ${cls}" style="left:${x}%;top:${y}%;--d:${d}">${extra}<b>${b}</b>${sm ? `<small>${sm}</small>` : ''}</div>`;
    const P = { in: [6, 50], w: [25, 12], c: [25, 34], s: [25, 56], r: [25, 86], st: [43.5, 34], fp: [43.5, 86], core: [61, 55], sol: [78, 20], ver: [78, 62], acc: [94, 40], rev: [94, 84] };
    const vx = (p) => [P[p][0] * 12.4, P[p][1] * 4.7];
    const wire = (a, b, hot, id) => { const [x1, y1] = vx(a), [x2, y2] = vx(b), dx = (x2 - x1) * .5; return `<path id="${id}" class="wire ${hot ? 'hot' : ''}" d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}"/>`; };
    const E = [['in', 'w'], ['in', 'c'], ['in', 's'], ['in', 'r'], ['w', 'st'], ['c', 'st'], ['s', 'st'], ['r', 'fp'], ['st', 'core', 1], ['fp', 'core', 1], ['core', 'sol', 1], ['sol', 'ver', 1], ['core', 'ver', 1], ['ver', 'acc'], ['ver', 'rev']];
    const pulses = E.map((e, i) => `<circle r="${e[2] ? 5 : 3.5}" class="pulse ${i % 3 === 0 ? 'p2' : ''}"><animateMotion dur="${e[2] ? 1.8 : 2.6}s" begin="${(1.6 + i * .17).toFixed(2)}s" repeatCount="indefinite"><mpath href="#w${i}"/></animateMotion></circle>`).join('');
    const SYS = `<div class="sys"><svg class="wires" viewBox="0 0 1240 470" preserveAspectRatio="none"><defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1240" y2="0"><stop offset="0" stop-color="#f0623f"/><stop offset="1" stop-color="#8f7cf3"/></linearGradient></defs>${E.map((e, i) => wire(e[0], e[1], e[2], 'w' + i)).join('')}${pulses}</svg>
      ${nd(...P.in, .1, 'Passage', 'one paragraph · or a batch of 18', '<span class="tag">Input</span>')}
      ${nd(...P.w, .35, 'Word lens', '1–2-word TF-IDF', '<span class="tag">Lens 1</span>')}
      ${nd(...P.c, .45, 'Character lens', '1–4-letter TF-IDF', '<span class="tag">Lens 2</span>')}
      ${nd(...P.s, .55, 'Style lens', 'punctuation · length · rhythm', '<span class="tag">Lens 3</span>')}
      ${nd(...P.r, .65, '5 frozen readers', 'DeBERTa-v3 S·B·L · RoBERTa B·L', '<span class="tag">Pretrained · not retrained</span>')}
      ${nd(...P.st, .9, 'Style stack', 'word + char + ½ style', '<span class="pct">60%</span>')}
      ${nd(...P.fp, 1, 'Fingerprint', 'average of 5 readers', '<span class="pct">40%</span>')}
      ${nd(...P.core, 1.2, 'blend → 18 scores', '', '<span class="brand-mark">PRISM-18</span>', 'core')}
      ${nd(...P.sol, 1.45, 'Puzzle solver', 'one passage per model (Hungarian)', '<span class="tag">Batch mode</span>')}
      ${nd(...P.ver, 1.6, 'Verdict', 'company → model → score', '<span class="tag">Output</span>', 'out')}
      ${nd(...P.acc, 1.8, 'Auto-accept', 'score ≥ 0.38', '<span class="tag">Gate</span>')}
      ${nd(...P.rev, 1.9, 'Human review', 'below 0.38 · company fallback', '<span class="tag">Person decides</span>')}
    </div>`;
    const pill = (b, s, st, d) => `<div class="pillrow" style="--d:${d}"><div>${b}<span>${s}</span></div><i class="${st === 'live' ? 'live' : 'plan'}">${st === 'live' ? 'Live' : 'Planned'}</i></div>`;
    const sdg = (no, nm, c, p, d) => `<div class="sdg" style="--c:${c};--d:${d}"><div class="no">${no}</div><div class="nm">${nm}</div><p>${p}</p></div>`;
    const TEAM = '<div class="team"><span>JAZLAAN</span><span>YAKOOB</span><span>RYAN</span></div>';
    const S = [
      `<span class="eyebrow">AI Winter Camp 2026 · Name That LLM</span>
       <h2>Who <em>wrote</em> this paragraph?</h2>
       ${TEAM}
       <div class="slogos">${logoRow('sl')}</div>
       <div class="big" style="margin-top:2vh">65.9%</div>
       <p class="sub">exact model out of 18, on prompts it never saw (batch mode) — <b>11.9× chance</b>, and the right company <b>83.6%</b> of the time. Single passage: 45.7% exact, 79.2% top-3.</p>`,
      `<span class="eyebrow">How we picked the model</span>
       <h2>We tried 8 model types. <em>Ours won.</em></h2>
       <div class="stypes">${(D.model_types ? D.model_types.rows : []).map((r) => `<div class="strow ${r.best ? 'best' : ''}"><span>${r.name}</span><div class="stt"><i style="width:${(r.v / 0.65 * 100).toFixed(1)}%"></i></div><b>${pct(r.v)}</b></div>`).join('')}</div>
       <p class="sub">Same practice data for every model (validation, balanced accuracy). Models trained from scratch memorise instead of learning style.</p>`,
      `<span class="eyebrow">How we built it · the system</span>
       <h2>Meet <em>PRISM-18</em>.</h2>
       <p class="sub" style="margin-top:6px">Provenance Recognition through Integrated Style Modelling — one passage in, 18 models scored, a person has the last word.</p>
       ${SYS}`,
      `<span class="eyebrow">Who it's for</span>
       <h2>Built for the people who <em>audit</em> AI text.</h2>
       <div class="personas">
         <div class="persona main" style="--d:.15"><div class="ic">🔬</div><b>AI evaluation &amp; research labs</b><p><strong>Pain:</strong> multi-model studies lose or swap labels in exports.<br><strong>Fix:</strong> PRISM-18 re-checks every passage before results are published.<br><strong>Value:</strong> trustworthy benchmarks, fewer corrections later.</p></div>
         <div class="persona" style="--d:.3"><div class="ic">🗂️</div><b>Dataset &amp; annotation companies</b><p>Audit bought or outsourced “AI-generated” data: was it really made by the model the contract named?</p></div>
         <div class="persona" style="--d:.45"><div class="ic">🏛️</div><b>AI policy &amp; trust teams</b><p>Check which provider produced text in a pilot or procurement test — with a logged result anyone can challenge.</p></div>
       </div>
       <p class="notfor"><b>Not for</b> punishing students or employees — a score is a lead, never proof.</p>`,
      `<span class="eyebrow">1 · Use case &amp; workflow</span>
       <h2>A provenance desk for a consented multi-model study.</h2>
       <p class="sub">A research lab compares 18 models on the same prompts. Labels get lost or swapped in exports — before publishing, they must prove which model wrote which passage.</p>
       <div class="sflow">${[['Intake', 'Analyst loads permitted passages · logged'], ['Pre-checks', '30–400 words, English, one of the 18 models'], ['Predict', 'Local model, 2–7 s per passage'], ['Threshold', '≥ 0.38 auto-accept, else review'], ['Human review', 'Senior reviewer checks export logs + top-3'], ['Record & challenge', '"likely X, 0.62" stored · anyone can challenge']].map(([b, p]) => card(b, p)).join('')}</div>`,
      `<span class="eyebrow">What it connects to</span>
       <h2>Plugs into the data you <em>already</em> have.</h2>
       <div class="hub">
         <div class="col"><h4>In</h4>${pill('Paste or batch of 18', 'web dashboard', 'live', .2)}${pill('JSON API', 'POST /api/predict', 'live', .3)}${pill('Parquet dataset files', 'how we trained & tested', 'live', .4)}${pill('Hugging Face datasets', 'load a whole benchmark', 'plan', .5)}</div>
         <div class="core-ring"><span class="orbit"></span><span class="orbit o2"></span><div><b>PRISM-18</b><small>runs on a laptop CPU<br>no internet · no paid API</small></div></div>
         <div class="col"><h4>Out</h4>${pill('Verdict on screen', 'company → model → score', 'live', .6)}${pill('Review log → CSV', 'accept · override · challenge', 'live', .7)}${pill('Audit report (PDF)', 'one page per dataset', 'plan', .8)}${pill('BI / data warehouse', 'scheduled exports', 'plan', .9)}</div>
       </div>`,
      `<span class="eyebrow">2 · Success metrics &amp; risks</span>
       <h2>Measured on held-out prompts, not promised.</h2>
       <div class="sgrid four">${card('balanced accuracy · batch', 'target ≥ 60% · chance is 5.6%', '65.9%')}${card('wrong among auto-accepted', 'single passages at 0.38', pct(X.heldout.wrong_rate_accepted))}${card('auto-accepted / to review', 'manageable human queue', `${pct(X.heldout.coverage, 0)} / ${pct(X.heldout.routed_to_review, 0)}`)}${card('per passage · 4-core CPU', 'no GPU, no paid API', '7 s')}</div>
       <div class="sgrid">${card('Twin models get confused', 'glm-5.3-flash only 26% recall; claude-fable-5 read as GLM 12/23 times.', '', 'high risk')}${card('A score is not proof', '30% of accepted single passages are still wrong → always "likely", human sign-off.', '', 'high risk')}${card('Unknown authors are forced in', 'An AI outside the 18 was labelled gpt-6-astra at 40.5%. Human text would be too.', '', 'high risk')}</div>`,
      `<span class="eyebrow">Financials · estimates</span>
       <h2>Costs almost <em>nothing</em> to run.</h2>
       <div class="fin">
         <div class="panelx"><h4>What it costs (times measured on our laptop)</h4>
           <div class="costrow"><span>Build it once<small>open-source models · ≈ 41 min on a laptop</small></span><b class="g">≈ AED 0</b></div>
           <div class="costrow"><span>Check 1,000 passages<small>${T.per_passage_in_batch_s} s each in batches ≈ ${Math.round(T.per_passage_in_batch_s * 1000 / 60)} min of CPU</small></span><b class="g">&lt; AED 0.05</b></div>
           <div class="costrow"><span>Monthly bills<small>no GPU · no paid API · no cloud</small></span><b class="g">AED 0</b></div>
           <div class="plans"><div class="plan"><b>Free</b><span>students &amp; academia</span></div><div class="plan hot"><b>AED 199</b><span>per month · lab plan</span></div><div class="plan"><b>Custom</b><span>enterprise · retrain on your models</span></div></div>
         </div>
         <div class="panelx"><h4>Human checking cost for 1,000 passages</h4>
           <div class="fbars">
             <div class="fbar"><span>All checked by hand</span><div class="t"><i style="--s:1"></i></div><b>≈ AED 1,670</b></div>
             <div class="fbar us"><span>With PRISM-18 (${pct(X.heldout.routed_to_review, 0)} to review)</span><div class="t"><i style="--s:${X.heldout.routed_to_review.toFixed(3)}"></i></div><b>≈ AED ${(Math.round(1667 * X.heldout.routed_to_review / 10) * 10).toLocaleString()}</b></div>
           </div>
           <div class="donut"><svg viewBox="0 0 120 120"><defs><linearGradient id="dg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="120"><stop offset="0" stop-color="#f0623f"/><stop offset="1" stop-color="#8f7cf3"/></linearGradient></defs><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" style="--len:${(2 * Math.PI * 50 * X.heldout.coverage).toFixed(1)}"/></svg>
             <p><b>${pct(X.heldout.coverage, 0)} auto-accepted</b>≈ ${(1000 * X.heldout.coverage / 60).toFixed(1)} of ${(1000 / 60).toFixed(1)} hours of checking handed back to the team for every 1,000 passages (held-out test, score ≥ 0.38).</p></div>
           <div class="costrow" style="margin-top:1.4vh"><span>Review time saved<small>auto-accepted passages are right ${pct(X.heldout.accepted_accuracy ?? (1 - X.heldout.wrong_rate_accepted))} of the time, so spot-checks stay</small></span><b class="g">≈ ${pct(X.heldout.coverage, 0)}</b></div>
         </div>
       </div>
       <p class="assume">All AED figures are estimates for illustration (assumes 1 min of human checking per passage at AED 100/hour; pricing is proposed, not real sales). CPU times are measured.</p>`,
      `<span class="eyebrow">3 · Safety, human-in-the-loop &amp; sustainability</span>
       <h2>The model suggests. A person decides.</h2>
       <div class="sgrid">${card('Justified threshold', '0.38 chosen on validation (≥ 70% accepted accuracy). Below it → a person.', '0.38')}${card('Company fallback', `Unsure of the twin? Name the company instead — right ${pct(FAM.below_model_threshold_company_accuracy)} of the time.`, pct(FAM.below_model_threshold_company_accuracy))}${card('Override & challenge', 'Analysts accept, override or challenge; every decision is logged and exportable.', '✎')}${card('Private by design', 'Runs fully on a laptop. No text leaves the machine.', '🔒')}${card('Small & local', 'Frozen readers: ≈ 41 min once vs 1.7 h fine-tuning that scored worse.', '2.5×')}${card('Monitoring', 'Monthly re-test on fresh prompts; a 5-point drop triggers retraining.', '↻')}</div>`,
      `<span class="eyebrow">UN Sustainable Development Goals</span>
       <h2>Four goals PRISM-18 <em>pushes</em> forward.</h2>
       <div class="sdgs">
         ${sdg(9, 'Industry, innovation &amp; infrastructure', '#FD6925', 'Free, open tooling that helps labs build AI research people can trust.', .15)}
         ${sdg(12, 'Responsible consumption &amp; production', '#BF8B2E', 'Know where AI-made text came from — responsible production of AI content.', .3)}
         ${sdg(13, 'Climate action', '#3F7E44', 'Frozen models on a laptop CPU: ≈ 2.5× less compute than fine-tuning, no data-centre GPUs.', .45)}
         ${sdg(16, 'Peace, justice &amp; strong institutions', '#00689D', 'Transparent, challengeable decisions: every verdict says “likely”, is logged and can be overridden.', .6)}
       </div>`,
      `<span class="eyebrow">Thank you</span>
       <h2><em>PRISM-18</em> · Name That LLM</h2>
       ${TEAM}
       <div class="stats3"><div><b>65.9%</b><span>exact model · batch</span></div><div><b>83.6%</b><span>right company · batch</span></div><div><b>11.9×</b><span>better than chance</span></div><div><b>${T.per_passage_in_batch_s} s</b><span>per passage · laptop CPU</span></div></div>
       <div class="big" style="margin-top:3vh">Questions?</div>`
    ];
    const deckEl = $('#deck'), track = $('#deck-track'), dots = $('#deck-dots');
    track.innerHTML = S.map((h) => `<section class="slide">${h}</section>`).join('') + '<div class="hint">← → to move · Esc to exit</div>';
    dots.innerHTML = S.map((_, i) => `<i data-i="${i}"></i>`).join('');
    let k = 0;
    const slides = $$('.slide');
    function go(n) {
      k = Math.max(0, Math.min(S.length - 1, n));
      slides.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('prev', i < k); });
      $$('#deck-dots i').forEach((d, i) => d.classList.toggle('on', i === k));
      $('#deck-n').textContent = `${k + 1} / ${S.length}`;
    }
    function open() {
      deckEl.hidden = false; document.body.classList.add('presenting'); go(0);
      try { if (document.fullscreenEnabled) deckEl.requestFullscreen().catch(() => {}); } catch (e) { /* ignore */ }
    }
    function close() {
      deckEl.hidden = true; document.body.classList.remove('presenting');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    $('#present-btn').addEventListener('click', open);
    $('#deck-x').addEventListener('click', close);
    $('#deck-prev').addEventListener('click', () => go(k - 1));
    $('#deck-next').addEventListener('click', () => go(k + 1));
    dots.addEventListener('click', (e) => { const d = e.target.closest('[data-i]'); if (d) go(+d.dataset.i); });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !deckEl.hidden) close(); });
    addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
      if (deckEl.hidden) { if (!typing && (e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey) open(); return; }
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(k + 1); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(k - 1); }
      else if (e.key === 'Escape') close();
      else if (e.key === 'Home') go(0); else if (e.key === 'End') go(S.length - 1);
    });
    let x0 = null;
    track.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(k + (dx < 0 ? 1 : -1)); x0 = null; });
  })();


  /* ---------- liquid glass: pointer highlight, tilt, orb parallax ---------- */
  (function liquid() {
    const sel = '.specimen, .panel, .try, .ecard, .cm-frame, .callout, .oc, .metric, .sf, .stat, .trow, .net-figure, .formula, .check, .cls, .split-strip div';
    $$(sel).forEach((el) => el.classList.add('glow'));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.glow');
      if (el) { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    }, { passive: true });
    if (reduce) return;
    const spec = $('.specimen'), hero = $('.hero'), aur = $('.aurora');
    if (spec && hero) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        spec.style.setProperty('--ry', (x * 10 - 4).toFixed(2) + 'deg'); spec.style.setProperty('--rx', (-y * 8 + 2).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', () => { spec.style.removeProperty('--ry'); spec.style.removeProperty('--rx'); });
    }
    if (aur) { const orbs = [...aur.children]; addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; orbs.forEach((o, i) => { const f = (i + 1) * -14; o.style.translate = `${(x * f).toFixed(1)}px ${(y * f).toFixed(1)}px`; }); }, { passive: true }); }
  })();

  /* ---------- demo (same API as before: POST /api/predict) ---------- */
  const input = $('#input'), count = $('#count'), status = $('#status'), assignToggle = $('#assign-toggle');
  const passages = () => input.value.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
  let truth = null, batchOn = false;
  function refreshCount() {
    const ps = passages();
    count.textContent = `${ps.length} passage${ps.length === 1 ? '' : 's'} · ${input.value.length.toLocaleString()} characters`;
    $('#batch-btn').textContent = batchOn ? 'Clear batch' : 'Load batch of 18';
  }
  input.addEventListener('input', () => { truth = null; batchOn = false; refreshCount(); });
  refreshCount();

  $('#chips').innerHTML = D.samples.map((s, i) => `<button class="chip" data-sample="${i}">sample ${i + 1} · ${s.text.split(/\s+/).length} words</button>`).join('');
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sample]');
    if (!b) return;
    const s = D.samples[+b.dataset.sample];
    truth = [s.model]; batchOn = false; input.value = s.text; refreshCount(); predict();
  });
  $('#batch-btn').addEventListener('click', () => {
    batchOn = !batchOn;
    if (batchOn) { input.value = D.batch.items.map((i) => i.text).join('\n\n'); truth = D.batch.items.map((i) => i.model); }
    else { input.value = ''; truth = null; }
    refreshCount();
    if (batchOn) predict();
  });
  assignToggle.addEventListener('change', () => { if (passages().length) predict(); });

  function setModel(text) { const m = $('#pred-model'); m.textContent = text; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }

  function renderSingle(r, res) {
    setModel(r.predicted);
    const [[bf, bp]] = familyScores(r);
    const full = r.probs && r.probs.length === CL.length;
    const fc = css(company(bf)[2]);
    $('#pred-company').innerHTML = `<div class="fam-hero" style="--fc:${fc}">${logoOf(bf, 'fam-logo')}<div>
      <div class="fam-name">${famName(bf)}</div>
      <div class="fam-sub">company score <b>${pct(bp)}</b>${full ? '' : ' (top-3)'} · right company ${pct(0.778)} of the time for one passage on held-out</div></div></div>`;
    const h = $('#pred-company .fam-hero'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop');
    const hit = truth ? truth[0] === r.predicted : null;
    const verdict = truth ? ` · true author <b>${truth[0]}</b> · ${hit ? '<b style="color:var(--green)">correct</b>' : '<b style="color:var(--red)">missed</b>'}` : '';
    $('#pred-score').innerHTML = `confidence <b>${pct(r.confidence)}</b> · ${tsec(res)}${verdict}`;
    const route = $('#route');
    route.hidden = false;
    const ok = r.confidence >= THRESH;
    route.className = 'route ' + (ok ? 'accept' : 'review');
    route.textContent = ok ? `✓ above ${THRESH} · auto-accept (still "likely")` : `⚑ below ${THRESH} · route to human review`;
    $('#probs').innerHTML = r.top3.map((t) => `<div class="prob-row"><div><div class="lbl">${t.model}</div><div class="prob-track"><i data-w="${(t.prob * 100).toFixed(1)}"></i></div></div><div class="num">${pct(t.prob)}</div></div>`).join('');
    requestAnimationFrame(() => $$('#probs i').forEach((i) => { i.style.width = i.dataset.w + '%'; }));
    $('#pieces').hidden = false;
    $('#p-word').textContent = pct(r.components.word);
    $('#p-char').textContent = pct(r.components.char);
    $('#p-style').textContent = pct(r.components.style);
    $('#mode-label').textContent = 'single passage';
    status.className = 'status-note';
    status.textContent = `Single passage: ${pct(X.heldout.single_bal_acc)} exact and ${pct(X.heldout.top3)} top-3 on held-out. Component scores show how much each sub-model backs the winner.`;
    familyAnswer(r);
    offlineNote(res);
    openReview(r);
  }

  function renderBatch(res) {
    const known = truth && truth.length === res.results.length ? truth : null;
    $('#pieces').hidden = true; $('#route').hidden = true; $('#family-answer').hidden = true; closeReview();
    setModel(`${res.results.length} passages assigned`);
    const famHits = known ? known.filter((t, i) => famOf(t) === famOf(res.results[i].predicted)).length : null;
    $('#pred-company').innerHTML = `<div class="fam-hero pop"><div class="logo-stack">${COMPANIES.map(([k]) => logoOf(k, 'ls')).join('')}</div><div>
      <div class="fam-name">${known ? `${famHits}/${known.length} right company` : 'Companies found'}</div>
      <div class="fam-sub">${known ? `exact model ${known.filter((t, i) => t === res.results[i].predicted).length}/${known.length}` : 'one passage per model'}</div></div></div>`;
    const hits = known ? known.filter((t, i) => t === res.results[i].predicted).length : null;
    const plain = known ? known.filter((t, i) => t === res.results[i].argmax).length : null;
    $('#pred-score').innerHTML = known
      ? `${res.mode === 'assignment' ? 'assignment' : 'plain'} <b>${hits}/${known.length}</b> exact · without assignment ${plain}/${known.length} · ${tsec(res)}`
      : `${res.mode === 'assignment' ? 'one-per-model assignment applied' : 'plain predictions'} · ${tsec(res)}`;
    $('#mode-label').textContent = res.mode === 'assignment' ? 'batch · assignment' : 'batch · plain';
    const holder = document.createElement('div');
    holder.className = 'batch-list'; holder.id = 'probs';
    holder.innerHTML = res.results.map((r, i) => {
      const ok = known ? known[i] === r.predicted : null;
      return `<div class="batch-item ${ok === true ? 'ok' : ok === false ? 'no' : ''}" style="animation-delay:${i * 40}ms"><span>${logo(r.predicted, 'bi')}${r.predicted} <span class="truth">${pct(r.confidence)}</span></span>
        <span class="truth">${known ? (ok ? '✓ correct' : 'true: ' + known[i]) : (r.confidence >= THRESH ? 'accept' : 'review')}</span></div>`;
    }).join('');
    $('#probs').replaceWith(holder);
    status.className = 'status-note';
    status.textContent = known
      ? `Each model may be used once per group, because every prompt was answered once by each model. Real held-out prompt ${D.batch.prompt} — the median prompt. Across all 23 held-out prompts the score ranges from ${Math.min(...X2.prompt_scores)} to ${Math.max(...X2.prompt_scores)} of 18 (average 65.9%).`
      : 'Batch mode treats the passages as topic groups and uses each model once per group. Only valid for complete prompt groups.';
    offlineNote(res);
  }

  async function predict() {
    const ps = passages();
    if (!ps.length) { status.className = 'status-note err'; status.textContent = 'Paste a passage first.'; return; }
    const btn = $('#predict-btn');
    const assign = ps.length > 1 ? assignToggle.checked : false;
    if (offlineT.checked) {
      const saved = savedAnswer(ps, assign);
      if (saved) { show(saved); return; }
      status.className = 'status-note err';
      status.textContent = 'Backup mode only has saved answers for the 6 samples and the batch of 18. Turn backup mode off to use the live model.';
      return;
    }
    btn.disabled = true; btn.textContent = 'Reading…';
    status.className = 'status-note'; status.textContent = 'Running the local pipeline… the first prediction loads the five readers and takes longer.';
    try {
      const r = await fetch('/api/predict', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: ps, assignment: assign }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'prediction failed');
      setLive(true);
      show(data);
    } catch (err) {
      const saved = savedAnswer(ps, assign);
      if (saved) { setLive(false); saved.fallback = true; show(saved); return; }
      setLive(false);
      status.className = 'status-note err';
      status.textContent = 'Demo backend unreachable. Start it with: python serve.py — or tick "backup mode" and use a sample.';
      setModel('Server offline');
      $('#pred-score').textContent = err.message;
    } finally { btn.disabled = false; btn.textContent = 'Predict'; }
  }
  function show(data) {
    const old = $('#probs');
    if (old.classList.contains('batch-list')) { const f = document.createElement('div'); f.id = 'probs'; f.className = 'probs'; old.replaceWith(f); }
    if (data.results.length === 1) renderSingle(data.results[0], data); else renderBatch(data);
  }
  $('#predict-btn').addEventListener('click', predict);
  input.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') predict(); });

  $('#foot-meta').textContent = `final model · ${D.totals.models} classes · ${D.totals.passages.toLocaleString()} passages · local inference`;
})();
