/* The actions panel on the stage (3/4 view): frames ui.js's chips and buttons in a solid console with a seat plate on
   the left and a message screen on the right, in the look of the current casino (css/actionpanel.css).
   ui.js calls ActionPanel.render() on every redraw; this file remembers what was on the panel before so that the
   one-shot animations (typed messages, buttons popping in, the bet ticking up, Deal's pulse) only play when
   something actually changes. Other layouts keep the plain controls. */
(function (root) {
  'use strict';
  const doc = root.document;
  const reduce = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** True on the stage's 3/4 view, where the panel replaces the plain controls. */
  const active = () => doc.body.dataset.view === '3d' && !!doc.body.dataset.scene;
  const scene = () => doc.body.dataset.scene || '';
  const look = () => scene().replace(/_p\d+$/, '');
  const rank = () => { const m = /_p(\d+)$/.exec(scene()); return m ? +m[1] : 0; };

  // what the panel showed last time
  const last = { msg: null, shown: 0, popKey: null, ready: false, readyAt: 0, amountKey: null, amount: null };
  let typer = null;
  let ticker = null;

  // The first n visible characters of a message that may hold <b> tags (closing any tag left open).
  function partial(html, n) {
    let out = ''; let seen = 0; let open = false;
    for (let i = 0; i < html.length && seen < n; i++) {
      if (html[i] === '<') {
        const j = html.indexOf('>', i);
        const tag = html.slice(i, j + 1);
        out += tag; open = tag[1] !== '/'; i = j;
      } else { out += html[i]; seen++; }
    }
    return out + (open ? '</b>' : '');
  }
  const visibleLength = (html) => html.replace(/<[^>]*>/g, '').length;

  function typeOn(c) {
    root.clearTimeout(typer);
    const step = () => {
      const el = c.querySelector('.ap-msg');
      if (!el || last.msg === null) return;
      const total = visibleLength(last.msg);
      last.shown = Math.min(total, last.shown + 1);
      el.innerHTML = partial(last.msg, last.shown) + (last.shown < total ? '<span class="cur"></span>' : '');
      if (last.shown < total) typer = root.setTimeout(step, 22);
    };
    typer = root.setTimeout(step, 22);
  }

  function tickTo(c, from, to, format) {
    root.clearInterval(ticker);
    let s = 0; const steps = 6;
    ticker = root.setInterval(() => {
      s++;
      const v = s >= steps ? to : from + Math.round(((to - from) * s) / steps / 5) * 5;
      last.amount = v;
      const el = c.querySelector('.ap-amount');
      if (el) { el.textContent = format(v); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
      if (s >= steps) root.clearInterval(ticker);
    }, 40);
  }

  /**
   * Draws the panel into the controls element.
   * p.left:   { label, amount (number or null), key (which bet the amount belongs to), sub }
   * p.middle: the HTML of the chips and buttons (ui.js's own markup)
   * p.screen: { label, msg (may hold <b>), lamp (a warning lamp on Mars) }
   * p.popKey: changes whenever a new set of decision buttons appears (they pop in)
   * p.ready:  Deal is enabled
   * p.format: formats chip amounts
   */
  function render(c, p) {
    const fmt = p.format || String;
    c.classList.add('ap');
    c.dataset.look = look();
    c.style.setProperty('--ap-t', `${Math.round(root.performance.now())}ms`);
    const r = rank();
    const pips = r ? `<div class="ap-pips">${'<i></i>'.repeat(r)}</div>` : '';

    // the bet on the seat plate ticks up (or down) when it changes on the same seat
    const L = p.left;
    const amountChanged = L.amount !== null && last.amountKey === L.key && last.amount !== null && last.amount !== L.amount && !reduce();
    const from = amountChanged ? last.amount : L.amount;
    const shownAmount = L.amount === null ? '—' : fmt(from);

    // the screen types each new message out
    const msg = p.screen.msg;
    const isNew = msg !== last.msg;
    if (isNew) { last.msg = msg; last.shown = reduce() ? visibleLength(msg) : 0; }
    const total = visibleLength(msg);
    const shownMsg = last.shown >= total ? msg : partial(msg, last.shown) + '<span class="cur"></span>';

    c.innerHTML = `<div class="ap-fx"></div>${pips}
      <div class="ap-plate ap-seat"><div class="ap-lab">${L.label}</div><div class="ap-amount">${shownAmount}</div>${L.sub ? `<div class="ap-sub">${L.sub}</div>` : ''}</div>
      <div class="ap-mid">${p.middle}</div>
      <div class="ap-plate ap-screen"><div class="ap-lab">${p.screen.label}<span class="ap-lamp${p.screen.lamp ? ' on' : ''}"></span></div><div class="ap-msg${total > 64 ? ' long' : ''}">${shownMsg}</div></div>`;

    if (isNew && last.shown < total) typeOn(c);
    if (isNew && look() === 'horizon' && !reduce()) c.querySelector('.ap-msg').classList.add('glitch');

    // decision buttons pop in one after another when a new decision comes up
    const row = c.querySelector('.row.actions');
    if (row) {
      row.querySelectorAll('.btn').forEach((b, i) => b.style.setProperty('--i', i));
      if (p.popKey && p.popKey !== last.popKey) row.classList.add('pop');
    }
    last.popKey = p.popKey || null;

    // Deal pulses a few times once the table becomes ready
    const now = root.performance.now();
    if (p.ready && !last.ready) last.readyAt = now;
    last.ready = !!p.ready;
    const deal = c.querySelector('[data-deal]');
    if (deal && p.ready && now - last.readyAt < 2400) { deal.classList.add('ready'); deal.style.setProperty('--ap-ready', `${-Math.round(now - last.readyAt)}ms`); }

    // the chip that was just added bounces
    if (amountChanged && L.amount > from) {
      const chip = c.querySelector('.chip-btn.active-chip');
      if (chip) chip.classList.add('bounce');
    }
    if (amountChanged) tickTo(c, from, L.amount, fmt);
    else { root.clearInterval(ticker); last.amount = L.amount; }
    last.amountKey = L.key;
  }

  /** Back to the plain controls (menu, practice, the stacked layout). */
  function clear(c) {
    if (!c.classList.contains('ap')) return;
    c.classList.remove('ap');
    delete c.dataset.look;
    c.style.removeProperty('--ap-t');
    root.clearTimeout(typer); root.clearInterval(ticker);
    Object.assign(last, { msg: null, shown: 0, popKey: null, ready: false, amountKey: null, amount: null });
  }

  /** "a 10", "an 8", "an Ace", "a King". */
  function cardName(card) {
    const names = { A: 'an Ace', K: 'a King', Q: 'a Queen', J: 'a Jack', 8: 'an 8' };
    return names[card.rank] || `a ${card.rank}`;
  }

  root.ActionPanel = { active, render, clear, cardName };
})(window);
