/* The Practice Notebook: eight lessons in the Coach panel, each with an exam.
   - Lessons 1-5 (hard totals, soft hands, pairs, doubling, insurance) are 20-hand exams. The dealer deals you the
     lesson's kind of hand on your first seat, from a fresh shoe; only the lesson's decisions are marked.
   - Lessons 6-7 (running count, true count) are 10 quizzes, one after each hand.
   - Lesson 8, the final, is 40 hands with every decision marked plus 5 counting quizzes.
   During an exam the hints, the count and the Notebook are locked and there are no marks until the end; then a
   graded paper: A+ 98%, A 95%, B 90%, C 85%, D 75%. B or better passes (the lesson's Study item), 100% earns the
   gold star, and 100% on all eight makes you Valedictorian (js/achievements.js, js/cosmetics.js).
   Kept in save.notebook { lesson, open, best: { [n]: pct }, practice: { [n]: spots } }.
   Results go out as the document event 'notebook:exam' { lesson, id, pct, grade, pass, perfect, best }.
   ui.js calls Notebook.init() once, and coachHTML / decision / beforeDeal / roundEnd / stop from Practice. */
(function (root) {
  'use strict';
  const doc = root.document;
  const BJ = root.Blackjack;
  const LESSONS = [
    { id: 'hard', ch: 'Basic strategy', n: 'Hard totals', exam: 'hands', size: 20, spot: 'hard-total spots',
      goal: 'Hard totals: stand on 13-16 against 2-6, hit them against 7 or more.',
      why: 'Stand on 13-16 when the dealer shows a bust card (2-6), and on 12 against 4-6. Hit when they show 7 or more. Always stand on 17.' },
    { id: 'soft', n: 'Soft hands', exam: 'hands', size: 20, spot: 'soft-hand spots',
      goal: 'Soft hands: double against weak cards, never stand on soft 17 or less against 9, 10 or an ace.',
      why: 'A soft hand cannot bust on one card, so double it against weak dealer cards and never stand on soft 17 or less against a 9, 10 or ace.' },
    { id: 'pair', n: 'Pairs', exam: 'hands', size: 20, spot: 'pairs',
      goal: 'Pairs: always split aces and eights, never fives or tens.',
      why: 'Always split aces and eights. Never split fives or tens.' },
    { id: 'double', n: 'Doubling', exam: 'hands', size: 20, spot: 'double spots',
      goal: 'Double when the chart says so: 9 vs 3-6, 10 vs 2-9, 11 vs 2-10, soft 13-18 against weak cards.',
      why: 'Double on 9 against 3-6, on 10 against 2-9 and on 11 against everything but an ace.' },
    { id: 'ins', n: 'Insurance', exam: 'hands', size: 20, spot: 'insurance offers',
      goal: 'Insurance: take it only when the true count is +3 or more.',
      why: 'Insurance is only worth it when the true count is +3 or more.' },
    { id: 'rc', ch: 'Counting', n: 'Running count', exam: 'quiz', size: 10, spot: 'hands counted',
      goal: 'Keep the running count in your head: 2-6 = +1, 7-9 = 0, 10-A = −1.',
      why: 'Hi-Lo: 2-6 = +1, 7-9 = 0, 10-A = −1. Add up every card you see since the shuffle. The exam asks for it after each hand.' },
    { id: 'tc', n: 'True count', exam: 'quiz', size: 10, spot: 'hands counted',
      goal: 'True count = running count ÷ decks left, rounded.',
      why: 'True count = running count ÷ decks left (the shoe holds 6 decks). Round to the nearest whole number. The exam asks for it after each hand.' },
    { id: 'final', ch: 'Final', n: 'Final exam', exam: 'final', size: 40, quizzes: 5, spot: 'hands played',
      goal: 'Everything at once: 40 hands and 5 counting quizzes.',
      why: 'Everything at once: 40 hands with every decision marked, and 5 counting quizzes along the way.' },
  ];
  const PASS = 90;
  const grade = (pct) => (pct >= 98 ? 'A+' : pct >= 95 ? 'A' : pct >= 90 ? 'B' : pct >= 85 ? 'C' : pct >= 75 ? 'D' : 'F');
  const ACT = { hit: 'hit', stand: 'stand', double: 'double', split: 'split', surrender: 'surrender' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

  let api = null;   // { save, store, game(), coach(), render() }
  let exam = null;  // { lesson, n0, right, total, missed: [], quiz: null | { kind, answer, options, asked }, quizzes, prev: { hints, count } }

  // ---------------------------------------------------------------- save
  function data() {
    const s = api.save();
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (!isObj(s.notebook)) s.notebook = { lesson: 0, open: false, best: {}, practice: {} };
    const nb = s.notebook;
    if (!isObj(nb.best)) nb.best = {};
    if (!isObj(nb.practice)) nb.practice = {};
    if (!Number.isInteger(nb.lesson) || nb.lesson < 0 || nb.lesson >= LESSONS.length) nb.lesson = 0;
    nb.open = !!nb.open;
    return nb;
  }
  const best = (k) => { const v = data().best[k]; return typeof v === 'number' ? v : null; };
  const perfectCount = () => LESSONS.filter((l, k) => best(k) === 100).length;

  // ---------------------------------------------------------------- which decisions a lesson marks
  function scope(k, info) {
    const L = LESSONS[k].id;
    if (info.kind === 'insurance') return L === 'ins' || L === 'final';
    if (L === 'final') return true;
    if (L === 'ins' || L === 'rc' || L === 'tc') return false;
    const cards = info.cards, v = BJ.handValue(cards), two = cards.length === 2;
    const pair = two && BJ.cardValue(cards[0]) === BJ.cardValue(cards[1]);
    if (L === 'pair') return pair && !info.split;
    if (L === 'soft') return v.soft && !pair;
    if (L === 'hard') return !v.soft && !pair;
    if (L === 'double') return two && !pair && ((!v.soft && v.total >= 9 && v.total <= 11) || (v.soft && v.total >= 13 && v.total <= 18));
    return false;
  }
  const upName = (c) => (c ? (c.rank === 'A' ? 'ace' : BJ.cardValue(c) === 10 ? '10' : c.rank) : '?');
  function describe(info) {
    if (info.kind === 'insurance') return `insurance at true count ${signed(Math.round(info.tc * 10) / 10)} (${info.right ? 'take' : 'decline'})`;
    const v = BJ.handValue(info.cards), two = info.cards.length === 2;
    const pair = two && BJ.cardValue(info.cards[0]) === BJ.cardValue(info.cards[1]);
    const hand = pair ? `${upName(info.cards[0])},${upName(info.cards[1])}` : `${v.soft ? 'soft ' : ''}${v.total}`;
    return `${hand} vs ${upName(info.up)} (${ACT[info.rec] || info.rec})`;
  }

  /** ui.js, after each of your decisions in Practice: { kind: 'action', cards, up, rec, action, split } or { kind: 'insurance', right, take, tc }. */
  function decision(info) {
    const nb = data();
    const ok = info.kind === 'insurance' ? info.take === info.right : info.rec === info.action;
    if (exam) {
      if (!scope(exam.lesson, info)) return;
      exam.total++;
      if (ok) exam.right++;
      else if (exam.missed.length < 6) exam.missed.push(describe(info));
      return;
    }
    // practice: the open lesson counts its spots
    const k = nb.lesson;
    if (LESSONS[k].exam === 'hands' && scope(k, info)) { nb.practice[k] = (nb.practice[k] | 0) + 1; api.store(); }
  }

  // ---------------------------------------------------------------- exams
  function startExam(k) {
    const g = api.game(), c = api.coach(); if (!g || !c || exam) return;
    if (g.phase !== 'betting') return;
    const L = LESSONS[k];
    exam = { lesson: k, n0: g.handNumber, right: 0, total: 0, missed: [], quiz: null, quizzes: 0, prev: { hints: c.hints, count: c.count } };
    c.hints = false; c.count = false; c.feedback = null;
    // a fresh shoe, so the count starts from zero
    g.shoe.shuffle(); g.runningCount = 0;
    g.say(`Exam: ${L.n}. Fresh shoe. ${L.exam === 'quiz' ? `${L.size} hands, a question after each.` : `${L.size} hands.`} Good luck.`);
    doc.body.classList.add('nb-exam');
    closeBook();
    api.render();
  }
  const handsDone = (g) => g.handNumber - exam.n0;
  // The dealer deals the lesson's kind of hand: cards are swapped inside the shoe, so the count stays true.
  function pickHand(id) {
    const R = (a) => a[Math.floor(Math.random() * a.length)];
    const ten = () => R(['10', 'J', 'Q', 'K']);
    const low = ['2', '3', '4', '5', '6', '7', '8', '9'];
    if (id === 'soft') return { you: ['A', R(low)] };
    if (id === 'pair') { const r = R(['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'A']); return { you: r === 'T' ? [ten(), ten()] : [r, r] }; }
    if (id === 'double') {
      if (Math.random() < 0.6) { const t = R([9, 10, 11]); const a = R(low.filter((r) => +r < t - 1 && +r !== t - +r)); return { you: [a, String(t - +a)] }; }
      return { you: ['A', R(['2', '3', '4', '5', '6', '7'])] };
    }
    if (id === 'ins') return { up: 'A' };
    if (id === 'hard') {
      for (;;) {
        const a = R(low.concat(['T'])), b = R(low);
        const va = a === 'T' ? 10 : +a, vb = +b;
        if (va === vb || va + vb < 8 || va + vb > 17) continue;
        return { you: [a === 'T' ? ten() : a, b] };
      }
    }
    if (id === 'final') { const pool = ['hard', 'hard', 'soft', 'pair', 'double', 'ins', null, null]; const p = R(pool); return p ? pickHand(p) : {}; }
    return {};
  }
  function rig(g, want) {
    const order = g.seats.filter((s) => s.type === 'bot' || (s.type === 'player' && s.bet > 0));
    const me = order.findIndex((s) => s.type === 'player'); if (me < 0) return;
    const cards = g.shoe.cards, n = order.length, top = cards.length - 1;
    const reserved = new Set();
    const put = (pos, rank) => {
      if (pos < 0) return;
      reserved.add(pos);
      if (cards[pos].rank === rank) return;
      for (let i = 0; i < top - 2 * (n + 1); i++) if (!reserved.has(i) && cards[i].rank === rank) { [cards[i], cards[pos]] = [cards[pos], cards[i]]; return; }
    };
    if (want.you) { put(top - me, want.you[0]); put(top - (n + 1) - me, want.you[1]); }
    if (want.up) put(top - n, want.up);
  }
  /** ui.js, before dealing in Practice. Returns false while a quiz waits for its answer. */
  function beforeDeal(g) {
    if (!exam) return true;
    if (exam.quiz) { g.say('Answer the question in the Notebook first.'); return false; }
    const L = LESSONS[exam.lesson];
    if (L.exam === 'quiz') return true;
    // reshuffle here (not inside the deal) so the dealt hand is the one picked
    if (g.shoe.roundsDealt >= g.rules.roundsPerShoe || g.shoe.remaining < g.rules.reshuffleMinCards) { g.shoe.shuffle(); g.runningCount = 0; }
    rig(g, pickHand(L.id));
    return true;
  }
  function makeQuiz(g, kind) {
    const answer = kind === 'tc' ? Math.round(g.trueCount) : g.runningCount;
    const opts = new Set([answer]);
    const spread = kind === 'tc' ? [1, -1, 2, -2] : [1, -1, 2, -2, 3, -3, 4];
    while (opts.size < 4) opts.add(answer + spread[Math.floor(Math.random() * spread.length)]);
    return { kind, answer, options: [...opts].sort((a, b) => a - b) };
  }
  /** ui.js, after every hand in Practice. */
  function roundEnd(g) {
    if (!exam) {
      const nb = data(), L = LESSONS[nb.lesson];
      if (L.exam !== 'hands' && (L.exam === 'final' || api.coach().count)) { nb.practice[nb.lesson] = (nb.practice[nb.lesson] | 0) + 1; api.store(); }
      return;
    }
    const L = LESSONS[exam.lesson], h = handsDone(g);
    if (L.exam === 'quiz') { exam.quiz = makeQuiz(g, L.id); api.render(); return; }
    if (L.exam === 'final' && h % Math.round(L.size / L.quizzes) === 0 && exam.quizzes < L.quizzes) { exam.quiz = makeQuiz(g, exam.quizzes % 2 ? 'tc' : 'rc'); api.render(); return; }
    if (h >= L.size) finish();
  }
  function answer(v) {
    if (!exam || !exam.quiz) return;
    const q = exam.quiz, L = LESSONS[exam.lesson];
    exam.total++; exam.quizzes++;
    if (v === q.answer) exam.right++;
    else if (exam.missed.length < 6) exam.missed.push(`${q.kind === 'tc' ? 'true' : 'running'} count was ${signed(q.answer)}, not ${signed(v)}`);
    exam.quiz = null;
    const g = api.game();
    if ((L.exam === 'quiz' && exam.quizzes >= L.size) || (L.exam === 'final' && exam.quizzes >= L.quizzes && handsDone(g) >= L.size)) { finish(); return; }
    api.render();
  }
  function unlock() {
    const c = api.coach();
    if (c && exam) { c.hints = exam.prev.hints; c.count = exam.prev.count; }
    doc.body.classList.remove('nb-exam');
  }
  function finish() {
    const ex = exam; if (!ex) return;
    unlock(); exam = null;
    const k = ex.lesson, L = LESSONS[k];
    const pct = ex.total ? Math.floor((ex.right / ex.total) * 100) : 0;
    const gr = grade(pct), nb = data();
    const before = best(k);
    nb.best[k] = Math.max(before == null ? 0 : before, pct);
    // the next lesson opens once this one is passed
    if (pct >= PASS && nb.lesson === k && k + 1 < LESSONS.length) nb.lesson = k + 1;
    api.store();
    doc.dispatchEvent(new CustomEvent('notebook:exam', { detail: { lesson: k, id: L.id, pct, grade: gr, pass: pct >= PASS, perfect: pct === 100, best: Object.assign({}, nb.best), perfects: perfectCount() } }));
    showPaper({ lesson: L.n, right: ex.right, total: ex.total, pct, grade: gr, missed: ex.missed, first: pct >= PASS && !(before >= PASS), star: pct === 100 && before !== 100 });
    api.render();
  }
  /** ui.js, leaving the table: an unfinished exam is dropped. */
  function stop() { if (exam) { unlock(); exam = null; } closeBook(); }

  // ---------------------------------------------------------------- the Coach panel
  function toggleHTML() {
    const nb = data(), locked = !!exam;
    return `<button class="toggle nb-tg${nb.open || locked ? ' on' : ''}" data-nb-toggle aria-pressed="${nb.open}" ${locked ? 'disabled' : ''}>${locked ? '<span class="lk">🔒</span>' : ''}Notebook</button>`;
  }
  function coachHTML(g) {
    const nb = data();
    if (exam) {
      const L = LESSONS[exam.lesson], h = Math.min(handsDone(g), L.size);
      const q = exam.quiz;
      const quiz = q ? `<div class="nb-quiz"><p class="nb-goal"><b>Question ${exam.quizzes + 1}${L.exam === 'quiz' ? ` / ${L.size}` : ` / ${L.quizzes}`}:</b> what is the ${q.kind === 'tc' ? 'true count (rounded)' : 'running count'}?</p>
          <div class="nb-btns">${q.options.map((o) => `<button class="btn btn-small" data-nb-quiz="${o}">${signed(o)}</button>`).join('')}</div></div>` : '';
      const n = L.exam === 'quiz' ? L.size : L.size;
      const cur = L.exam === 'quiz' ? exam.quizzes : h;
      return `<div class="nb-sec exam"><div class="nb-h"><span>EXAM · ${esc(L.n.toUpperCase())}</span><span class="nb-paused">no marks until the end</span></div>
        <p class="nb-goal">${L.exam === 'quiz' ? `Question <b>${Math.min(n, cur + 1)}</b> / ${n}` : `Hand <b>${Math.min(n, (g.phase === 'betting' ? h + 1 : h) || 1)}</b> / ${n}`} · ${exam.total} answers written down</p>
        <div class="nb-dots">${Array.from({ length: n }, (_, k) => `<i class="${k < cur ? 'd' : k === cur ? 'c' : ''}"></i>`).join('')}</div>
        ${quiz}
        <p class="nb-lockmsg">🔒 Hints, the count and the Notebook are locked. Fresh shoe.</p>
        <div class="nb-btns"><button class="btn btn-small btn-ghost" data-nb-quit>Leave the exam</button></div></div>`;
    }
    if (!nb.open) return '';
    const k = nb.lesson, L = LESSONS[k], b = best(k);
    const have = Math.min(L.size, nb.practice[k] | 0);
    return `<div class="nb-sec"><div class="nb-h"><span>NOTEBOOK</span><button class="btn btn-small btn-ghost" data-nb-open>Open</button></div>
      <p class="nb-lesson">Lesson ${k + 1} · <b>${esc(L.n)}</b>${b != null ? ` · best ${grade(b)}` : ''}</p>
      <p class="nb-goal">${esc(L.goal)}</p>
      <div class="nb-bar"><i style="width:${Math.round((have / L.size) * 100)}%"></i></div>
      <p class="nb-goal">${have} / ${L.size} ${L.spot} this lesson</p>
      <div class="nb-btns"><button class="btn btn-small" data-nb-exam="${k}" ${g.phase === 'betting' ? '' : 'disabled'}>Take the exam · ${examSize(L)}</button></div>
      <p class="nb-val">★ Valedictorian: <b>${perfectCount()} / ${LESSONS.length}</b> exams at 100%</p></div>`;
  }
  const examSize = (L) => (L.exam === 'quiz' ? `${L.size} quizzes` : L.exam === 'final' ? `${L.size} hands + ${L.quizzes} quizzes` : `${L.size} hands`);

  // ---------------------------------------------------------------- the book and the graded paper
  const ov = doc.createElement('div'); ov.className = 'nb-ov'; ov.hidden = true;
  let page = 0;
  function closeBook() { ov.hidden = true; ov.innerHTML = ''; }
  function chart(kind) {
    const S = BJ.basicStrategy; if (!S) return '';
    const ups = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];
    const C = { hit: 'H', stand: 'S', double: 'D', split: 'P', surrender: 'R' };
    let rows;
    if (kind === 'soft') rows = ['2', '3', '4', '5', '6', '7', '8', '9'].map((r) => ({ lab: `A,${r}`, cards: [{ rank: 'A' }, { rank: r }], can: { hit: true, stand: true, double: true } }));
    else if (kind === 'pair') rows = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'].map((r) => ({ lab: `${r},${r}`, cards: [{ rank: r }, { rank: r }], can: { hit: true, stand: true, double: true, split: true, surrender: true } }));
    else rows = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((t) => ({ lab: String(t), cards: t >= 12 ? [{ rank: '10' }, { rank: String(t - 10) }] : [{ rank: t > 10 ? '5' : '3' }, { rank: String(t - (t > 10 ? 5 : 3)) }], can: { hit: true, stand: true, double: true, surrender: true } }));
    return `<table class="nb-chart"><tr><th></th>${ups.map((u) => `<th>${u}</th>`).join('')}</tr>${rows.map((r) => `<tr><th>${r.lab}</th>${ups.map((u) => { const m = C[S(r.cards, { rank: u }, r.can)] || '?'; return `<td class="m-${m}">${m}</td>`; }).join('')}</tr>`).join('')}</table>
      <p class="nb-key"><span class="m-H">H</span> hit <span class="m-S">S</span> stand <span class="m-D">D</span> double <span class="m-P">P</span> split <span class="m-R">R</span> surrender</p>`;
  }
  function openBook(k) {
    page = k == null ? data().lesson : k;
    const L = LESSONS[page], nb = data();
    const kind = ['hard', 'soft', 'pair'].includes(L.id) ? L.id : L.id === 'double' ? 'hard' : null;
    const mark = (i) => { const b = best(i); if (b == null) return i === nb.lesson ? '<b class="nw">now</b>' : ''; return `<b class="st${b === 100 ? ' gold' : b < PASS ? ' no' : ''}">${b === 100 ? '★' : ''}${grade(b)}</b>`; };
    const b = best(page);
    if (!ov.isConnected) doc.body.appendChild(ov);
    ov.innerHTML = `<div class="nb-book" role="dialog" aria-modal="true" aria-label="Notebook">
      <div class="nb-page nb-left"><h2>MY NOTEBOOK</h2><ol class="nb-list">${LESSONS.map((l, i) => `${l.ch ? `<li class="nb-ch">${l.ch}</li>` : ''}<li><button data-nb-page="${i}" class="${i === page ? 'on' : ''}"><span>${i + 1}. ${esc(l.n)}</span>${mark(i)}</button></li>`).join('')}</ol>
        <p class="nb-val">Valedictorian: 100% on all ${LESSONS.length} exams. <b>${perfectCount()} / ${LESSONS.length}</b></p></div>
      <div class="nb-spiral" aria-hidden="true"></div>
      <div class="nb-page nb-right"><h2>${page + 1}. ${esc(L.n.toUpperCase())}</h2>
        <p class="nb-why">${esc(L.why)}</p>
        ${kind ? chart(kind) : ''}
        <p class="nb-ex">Exam: ${examSize(L)}${b != null ? ` · best <b>${grade(b)}</b> (${b}%)` : ''}. B (90%) earns the stamp, 100% the gold star.</p>
        <div class="nb-btns">${page !== nb.lesson ? `<button class="btn btn-small" data-nb-pick="${page}">Study this lesson</button>` : ''}<button class="btn btn-small btn-ghost" data-nb-close>Close</button></div></div></div>`;
    ov.hidden = false;
    const f = ov.querySelector('[data-nb-close]'); if (f) f.focus();
  }
  function showPaper(r) {
    const pass = r.pct >= PASS, perfect = r.pct === 100;
    if (!ov.isConnected) doc.body.appendChild(ov);
    ov.innerHTML = `<div class="nb-paper" role="dialog" aria-modal="true" aria-label="Exam result">
      <span class="np-k">EXAM · ${esc(r.lesson.toUpperCase())}</span>
      <div class="np-grade ${pass ? 'pass' : 'fail'}">${r.grade}</div>
      <p>${r.right} / ${r.total} right · ${r.pct}%</p>
      ${perfect ? '<p class="np-star">★ PERFECT · gold star</p>' : pass ? '<p class="np-stamp">PASSED · stamped</p>' : '<p class="np-try">Not passed yet. B (90%) earns the stamp.</p>'}
      ${r.total === 0 ? '<p class="np-miss">No answers on this paper.</p>' : `<p class="np-miss">${perfect ? 'Not a single mistake.' : `Missed: ${r.missed.map(esc).join('; ')}${r.right + r.missed.length < r.total ? '…' : ''}.`}</p>`}
      <button class="btn btn-small" data-nb-close>Back to the table</button></div>`;
    ov.hidden = false;
    const f = ov.querySelector('[data-nb-close]'); if (f) f.focus();
  }
  ov.addEventListener('click', (e) => { if (e.target === ov) closeBook(); });
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ov.hidden) closeBook(); });
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !api) return;
    const d = b.dataset;
    if (d.nbToggle !== undefined) { if (exam) return; const nb = data(); nb.open = !nb.open; api.store(); api.render(); }
    else if (d.nbOpen !== undefined) openBook();
    else if (d.nbPage !== undefined) openBook(+d.nbPage);
    else if (d.nbPick !== undefined) { data().lesson = +d.nbPick; data().open = true; api.store(); openBook(+d.nbPick); api.render(); }
    else if (d.nbClose !== undefined) closeBook();
    else if (d.nbExam !== undefined) startExam(+d.nbExam);
    else if (d.nbQuiz !== undefined) answer(+d.nbQuiz);
    else if (d.nbQuit !== undefined) { if (b.dataset.armed) { stop(); api.game() && api.game().say('Exam left. No grade this time.'); api.render(); } else { b.dataset.armed = '1'; b.textContent = 'Click again to leave'; } }
  });

  root.Notebook = {
    LESSONS, grade, PASS,
    init(o) { api = o; },
    toggleHTML, coachHTML, decision, beforeDeal, roundEnd, stop,
    inExam: () => !!exam,
    best: (k) => best(k),
    perfects: () => perfectCount(),
  };
})(window);
