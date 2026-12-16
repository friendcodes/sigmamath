/* A-Level Maths Practice — interface logic */
(function () {
'use strict';
const MC = window.MC, G = window.MCGraph, katex = window.katex;
const $ = (sel, root) => (root || document).querySelector(sel);
const STORE = 'alevel_maths_v1';
const TOPICS = MC.sortedTopics();
const AREAS = MC.AREAS;
const AREA_BY_ID = Object.fromEntries(AREAS.map(a => [a.id, a]));
const ROUTE_NAME = { quotient: 'Quotient rule', product: 'Product rule', default: 'Method' };

// ---------- tiny helpers ----------
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function K(tex, display) {
  if (tex === undefined || tex === null || tex === '') return '';
  try { return katex.renderToString(String(tex), { displayMode: !!display, throwOnError: false, strict: 'ignore' }); }
  catch (e) { return '<code class="tex-fallback">' + esc(tex) + '</code>'; }
}
function inline(text) {
  const parts = String(text === undefined || text === null ? '' : text).split('$');
  return parts.map((p, i) => (i % 2 ? K(p, false) : esc(p).replace(/\n/g, '<br>'))).join('');
}
function svgIcon(name) {
  const icons = {
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.4 2.7 2.7L16.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pct: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 15.5 15.5 8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="9" r="1.4" fill="currentColor"/><circle cx="15" cy="15" r="1.4" fill="currentColor"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7h3.2c2 0 3.1 1 4.1 2.5l2.4 5c1 1.5 2.1 2.5 4.1 2.5h3.2M18 4l3 3-3 3M18 14l3 3-3 3M3.5 17h3.2c1.2 0 2-.4 2.7-1.1M14.8 8.1c.7-.7 1.5-1.1 2.7-1.1h3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    review: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 2.6 5.9M4 12V7m0 5h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  return icons[name] || '';
}
function areaGlyph(area) { return area === 'stats' ? 'σ' : area === 'mechanics' ? '→' : '∑'; }
function graphFig(spec, caption) {
  if (!spec) return '';
  const svg = G.render(spec);
  if (!svg) return '';
  return '<figure class="graph-fig"><div class="graph-wrap">' + svg + '</div><figcaption>' + esc(caption || 'Diagram') + '</figcaption></figure>';
}
function diffDots(n) {
  n = Math.max(1, Math.min(3, Number(n) || 2));
  return '<span class="diff" title="Difficulty: level ' + n + ' of 3"><span class="diff-dots" aria-hidden="true">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span><span class="diff-label">Level ' + n + '</span></span>';
}

// ---------- state ----------
const MIXED = { 'mixed-all': 1, 'mixed-pure': 1, 'mixed-stats': 1, 'mixed-mechanics': 1 };
function validView(v) { return v === 'revisit' || MIXED[v] || (MC.topicById(v) && TOPICS.some(t => t.id === v)); }
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
const state = {
  view: validView(saved.view) ? saved.view : 'mixed-all',
  revisit: (Array.isArray(saved.revisit) ? saved.revisit : []).filter(r => r && validView(r.topicId) && r.topicId !== 'revisit' && MIXED[r.topicId] === undefined),
  stats: {
    right: Math.max(0, Number(saved.stats && saved.stats.right) || 0),
    wrong: Math.max(0, Number(saved.stats && saved.stats.wrong) || 0),
    streak: Math.max(0, Number(saved.stats && saved.stats.streak) || 0),
    best: Math.max(0, Number(saved.stats && saved.stats.best) || 0),
  },
  theme: saved.theme === 'dark' ? 'dark' : saved.theme === 'light' ? 'light' : (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
  current: null,
};
function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ view: state.view, revisit: state.revisit, stats: state.stats, theme: state.theme })); } catch (e) { /* storage may be blocked */ }
}

// ---------- pools and generation ----------
function poolFor(view) {
  if (view === 'mixed-all') return TOPICS.map(t => t.id);
  if (view === 'mixed-pure') return TOPICS.filter(t => t.area === 'pure').map(t => t.id);
  if (view === 'mixed-stats') return TOPICS.filter(t => t.area === 'stats').map(t => t.id);
  if (view === 'mixed-mechanics') return TOPICS.filter(t => t.area === 'mechanics').map(t => t.id);
  return MC.topicById(view) ? [view] : [];
}
function signature(q) { return q.legacy ? 'L|' + q.item.tex : [q.prompt, q.tex, q.answerTex].join('|'); }
function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }
function generateForView(avoidSig) {
  const pool = poolFor(state.view);
  if (!pool.length) return null;
  let lastErr = null;
  for (let i = 0; i < 30; i++) {
    const tid = pool.length === 1 ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
    for (let j = 0; j < 4; j++) {
      try {
        const q = MC.generate(tid, randomSeed());
        if (avoidSig && signature(q) === avoidSig) continue;
        return q;
      } catch (e) { lastErr = e; }
    }
  }
  if (lastErr) console.error('Question generation failed', lastErr);
  return null;
}
function nextQuestion(scroll) {
  const prev = state.current && state.current.q && !state.current.fromRevisit ? signature(state.current.q) : null;
  const q = generateForView(prev);
  state.current = q ? { q, revealed: false, marked: null, route: 0, fromRevisit: false } : { q: null, revealed: false, marked: null, fromRevisit: false };
  renderQuestion();
  if (scroll) scrollToCard();
}
function scrollToCard() {
  const el = $('#qcard') || $('#revisitCardHost');
  if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const y = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}

// ---------- shell rendering ----------
function viewInfo() {
  const v = state.view;
  if (v === 'revisit') {
    return state.current && state.current.fromRevisit ? { crumb: 'Review list', title: 'Try again' } : { crumb: 'Saved questions', title: 'Review list' };
  }
  if (v === 'mixed-all') return { crumb: 'Quickfire practice', title: 'Mixed practice' };
  if (MIXED[v]) { const a = AREA_BY_ID[v.slice(6)]; return { crumb: 'Quickfire practice', title: a.name + ' mixed' }; }
  const t = MC.topicById(v);
  if (!t) return { crumb: 'Quickfire practice', title: 'Mixed practice' };
  return { crumb: AREA_BY_ID[t.area].name + ' · ' + t.group, title: t.name };
}
function updateHeader() {
  const info = viewInfo();
  $('#crumb').textContent = info.crumb;
  $('#pageTitle').textContent = info.title;
  document.title = info.title + ' · A-Level Maths Practice';
}
function renderStats() {
  const s = state.stats, total = s.right + s.wrong, acc = total ? Math.round(100 * s.right / total) : 0;
  $('#stats').innerHTML =
    '<div class="stat" title="Current streak: ' + s.streak + ' (best: ' + s.best + ')"><span class="stat-ico streak">' + svgIcon('bolt') + '</span><span class="stat-num">' + s.streak + '</span><span class="stat-lbl">streak</span></div>' +
    '<div class="stat" title="Correct answers across all sessions"><span class="stat-ico ok">' + svgIcon('check') + '</span><span class="stat-num">' + s.right + '</span><span class="stat-lbl">correct</span></div>' +
    '<div class="stat" title="Accuracy across all sessions"><span class="stat-ico acc">' + svgIcon('pct') + '</span><span class="stat-num">' + acc + '%</span><span class="stat-lbl">accuracy</span></div>';
}
function renderSidebar() {
  let h = '<div class="side-block">';
  h += '<button class="side-link side-main' + (state.view === 'mixed-all' ? ' active' : '') + '" data-view="mixed-all"' + (state.view === 'mixed-all' ? ' aria-current="page"' : '') + '><span class="side-ico">' + svgIcon('shuffle') + '</span><span class="side-name">Mixed practice</span><span class="side-tag">' + TOPICS.length + '</span></button>';
  h += '<button class="side-link side-main' + (state.view === 'revisit' ? ' active' : '') + '" data-view="revisit"' + (state.view === 'revisit' ? ' aria-current="page"' : '') + '><span class="side-ico">' + svgIcon('review') + '</span><span class="side-name">Review list</span>' + (state.revisit.length ? '<span class="side-badge">' + state.revisit.length + '</span>' : '') + '</button>';
  h += '</div>';
  AREAS.forEach(area => {
    const ts = TOPICS.filter(t => t.area === area.id);
    const mixId = 'mixed-' + area.id;
    h += '<div class="side-area"><div class="side-area-head"><span class="side-area-name"><i class="area-dot area-' + area.id + '"></i>' + esc(area.name) + '</span><button class="side-mix' + (state.view === mixId ? ' active' : '') + '" data-view="' + mixId + '" title="Mixed ' + esc(area.name) + ' questions">Mix</button></div>';
    let cur = null;
    ts.forEach(t => {
      if (t.group !== cur) {
        if (cur !== null) h += '</div>';
        cur = t.group;
        h += '<div class="side-group">' + esc(t.group) + '</div><div class="side-items">';
      }
      h += '<button class="side-link side-topic' + (state.view === t.id ? ' active' : '') + '" data-view="' + t.id + '"' + (state.view === t.id ? ' aria-current="page"' : '') + '>' + esc(t.name) + '</button>';
    });
    if (cur !== null) h += '</div>';
    h += '</div>';
  });
  $('#sideNav').innerHTML = h;
}
function renderStrip() {
  const head = $('#topicHead'), v = state.view;
  if (v === 'revisit') { head.hidden = true; head.innerHTML = ''; return; }
  head.hidden = false;
  let area = 'pure', glyph = areaGlyph('pure'), blurb = '', tags = '';
  if (v === 'mixed-all') {
    glyph = '∞';
    blurb = 'One quickfire question at a time, drawn from every Pure, Statistics and Mechanics topic. Work it out, reveal the full solution, then mark yourself honestly.';
    tags = '<span class="strip-tag"><b>' + TOPICS.length + '</b> topics</span>' + AREAS.map(a => '<span class="strip-tag"><i class="area-dot area-' + a.id + '"></i>' + esc(a.name) + ' · <b>' + TOPICS.filter(t => t.area === a.id).length + '</b></span>').join('');
  } else if (MIXED[v]) {
    area = v.slice(6); glyph = areaGlyph(area);
    const a = AREA_BY_ID[area], ts = TOPICS.filter(t => t.area === area);
    blurb = a.blurb + ' Questions are drawn at random from every topic in this area.';
    tags = '<span class="strip-tag"><b>' + ts.length + '</b> topics</span><span class="strip-tag">Full worked solutions</span>';
  } else {
    const t = MC.topicById(v);
    area = t.area; glyph = areaGlyph(area); blurb = t.blurb;
    tags = '<span class="strip-tag"><i class="area-dot area-' + area + '"></i>' + esc(AREA_BY_ID[area].name) + '</span><span class="strip-tag">' + esc(t.group) + '</span><span class="strip-tag">Worked solution</span>';
  }
  head.innerHTML = '<div class="strip-glyph strip-' + area + '" aria-hidden="true">' + glyph + '</div><div class="strip-body"><p class="strip-blurb">' + esc(blurb) + '</p><div class="strip-tags">' + tags + '</div></div>';
}
function renderView() {
  updateHeader(); renderSidebar(); renderStats();
  if (state.view === 'revisit') {
    $('#practice').hidden = true; $('#revisit').hidden = false; $('#topicHead').hidden = true;
    renderRevisit();
  } else {
    $('#practice').hidden = false; $('#revisit').hidden = true; $('#topicHead').hidden = false;
    renderStrip();
    const pool = poolFor(state.view);
    const keep = state.current && state.current.q && !state.current.fromRevisit && pool.includes(state.current.q.topicId);
    if (!keep) { state.current = null; nextQuestion(false); } else renderQuestion();
  }
}
function selectView(view) {
  if (!validView(view)) return;
  state.view = view; state.current = null; save();
  closeSidebar(false);
  renderView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- question rendering ----------
function stepLi(st, i) {
  return '<li class="step"><span class="step-num" aria-hidden="true">' + (i + 1) + '</span><div class="step-body">' +
    (st.lead ? '<div class="step-lead">' + esc(st.lead) + '</div>' : '') +
    '<div class="steptex">' + K(st.tex, true) + '</div></div></li>';
}
function renderLegacyBlock(b) {
  let h = '';
  (b.before || []).forEach(t => { h += '<div class="mline">' + K(t, true) + '</div>'; });
  h += '<div class="rule-title">' + esc(b.title) + '</div>';
  if (b.head) h += '<div class="mline">' + K(b.head + (b.let ? ', \\quad \\text{Let } ' + b.let : ''), true) + '</div>';
  else if (b.let) h += '<div class="mline">' + K('\\text{Let } ' + b.let, true) + '</div>';
  (b.after || []).forEach(t => { h += '<div class="mline">' + K(t, true) + '</div>'; });
  h += '<div class="mline">' + K(b.aligned, true) + '</div>';
  return h;
}
function renderLegacyTemplate(t) {
  const two = t.sides && t.sides.length > 0;
  let h = '<div class="work' + (two ? ' two' : '') + '"><div class="col col-main">' + renderLegacyBlock(t.main) + '</div>';
  if (two) {
    h += '<div class="col col-side"><p class="sidehead">Side working for each red box</p>' + t.sides.map(sd =>
      '<details class="side" open><summary>Working for ' + K(sd.summary, false) + '</summary>' + renderLegacyBlock(sd) + '</details>').join('') + '</div>';
  }
  return h + '</div>';
}
function legacySolutionHtml(c) {
  const q = c.q, sol = q.sol;
  let ri = Number(c.route) || 0; if (!sol[ri]) ri = 0;
  const r = sol[ri];
  let h = '<section class="answer-panel" aria-label="Answer"><div class="ans-label">Answer</div><div class="answer">' + K('\\frac{dy}{dx} = ' + r.finTex, true) + '</div></section>';
  const badge = r.template ? 'Highlighted method' : r.inverse ? 'Full reasoning' : 'Step by step';
  h += '<section class="solution"><div class="sol-head"><h2>Worked solution</h2><span class="sol-badge">' + badge + '</span></div>';
  if (sol.length > 1) {
    h += '<div class="routes" role="tablist" aria-label="Method">' + sol.map((rt, j) =>
      '<button type="button" role="tab" data-route="' + j + '" aria-selected="' + (j === ri) + '">' + esc(ROUTE_NAME[rt.route] || rt.route) + '</button>').join('') + '</div>';
  }
  if (r.inverse) {
    const inv = r.inverse;
    h += '<div class="part"><span class="pnum">1</span><div class="pbody">' + (inv.setup || []).map(t => '<div class="mline">' + K(t, true) + '</div>').join('') + '</div></div>';
    h += '<div class="part"><span class="pnum">2</span><div class="pbody"><div class="mline inv">' + K(inv.aligned, true) + '</div><div class="rnote">' + (inv.noteLines || []).map(l => '<div>' + K(l, false) + '</div>').join('') + '</div></div></div>';
  } else if (r.implicit) {
    h += '<div class="legacy-note">Differentiate both sides with respect to x, then collect the terms with dy/dx on one side.</div><div class="mline imp">' + K(r.implicit.aligned, true) + '</div>';
  } else if (r.template) {
    h += renderLegacyTemplate(r.template);
  } else {
    h += '<ol class="steps">' + (r.steps || []).map(stepLi).join('') + '</ol>';
  }
  h += '</section>';
  return h;
}
function solutionHtml(c) {
  const q = c.q;
  if (q.legacy) return legacySolutionHtml(c);
  let h = '<section class="answer-panel" aria-label="Answer"><div class="ans-label">Answer</div><div class="answer">' + K(q.answerTex, true) + '</div></section>';
  h += '<section class="solution"><div class="sol-head"><h2>Worked solution</h2><span class="sol-badge">Step by step</span></div>';
  h += '<ol class="steps">' + (q.steps || []).map(stepLi).join('') + '</ol>';
  if (q.solutionGraph && q.solutionGraph !== q.questionGraph) h += graphFig(q.solutionGraph, 'Graph');
  h += '</section>';
  return h;
}
function markHtml(c) {
  if (c.marked === null) {
    return '<div class="mark-panel"><div class="mark-copy"><strong>How did you do?</strong><span>Your answer can look different and still be right — for example, with terms in a different order or a common factor taken out.</span></div>' +
      '<div class="mark-actions"><button type="button" class="btn good" data-act="right">Got it right <kbd>1</kbd></button><button type="button" class="btn practice" data-act="wrong">Needs practice <kbd>2</kbd></button></div></div>';
  }
  let title, text, icon;
  if (c.marked === 'right') {
    icon = '✓';
    if (c.fromRevisit) { title = 'Removed from your review list.'; text = 'You got this one right. It is no longer saved for review.'; }
    else { title = 'Nice work.'; text = 'Marked as correct. Your streak is now ' + state.stats.streak + '.'; }
  } else {
    icon = '↻';
    const rec = state.revisit.find(r => r.topicId === c.q.topicId && r.seed === c.q.seed);
    if (c.fromRevisit) { title = 'Still on your review list.'; text = 'Marked as needs practice' + (rec && rec.attempts > 1 ? ' (' + rec.attempts + ' attempts so far)' : '') + '. Give it another go soon.'; }
    else { title = 'Saved for review.'; text = 'This question is now in your review list, so you can try it again later.'; }
  }
  const nextBtn = c.fromRevisit
    ? '<button type="button" class="btn primary" data-act="backlist">Back to review list</button>'
    : '<button type="button" class="btn primary" data-act="next">Next question <kbd>N</kbd></button>';
  return '<div class="mark-panel marked"><div class="status ' + (c.marked === 'right' ? 'ok' : 'practice') + '"><span class="status-ico" aria-hidden="true">' + icon + '</span><div class="status-copy"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div><div class="next-row">' + nextBtn + '</div></div>';
}
function questionCardHtml(c) {
  const q = c.q;
  let h = '<article class="qcard" id="qcard">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill pill-topic">' + esc(q.topicName) + '</span>' + diffDots(q.difficulty) + '<span class="qcode" title="Question code">' + esc(q.code) + '</span></div><span class="quickfire-tag">' + svgIcon('bolt') + 'Quickfire</span></div>';
  const noMath = !q.tex && !q.questionGraph;
  h += '<p class="qprompt' + (noMath ? ' solo' : '') + '">' + inline(q.prompt) + '</p>';
  if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  if (q.questionGraph) h += graphFig(q.questionGraph, 'Diagram');
  if (!c.revealed) {
    h += '<div class="qactions"><button type="button" class="btn primary lg" data-act="reveal">Reveal answer ' + svgIcon('arrow') + '<kbd>Space</kbd></button><button type="button" class="btn ghost" data-act="skip">Skip</button></div>';
    h += '<div class="kbd-hints" aria-hidden="true"><span><kbd>Space</kbd> reveal</span><span><kbd>1</kbd> got it right</span><span><kbd>2</kbd> needs practice</span><span><kbd>N</kbd> next</span></div>';
  } else {
    h += solutionHtml(c);
    h += markHtml(c);
  }
  h += '</article>';
  return h;
}
function renderQuestion() {
  const c = state.current;
  const host = c && c.fromRevisit ? $('#revisitCardHost') : $('#questionHost');
  if (!host) return;
  if (!c || !c.q) {
    host.innerHTML = '<article class="qcard"><div class="empty-card inline"><div class="empty-ico">!</div><h2>Could not make a question</h2><p>Something went wrong while generating this question. Try again.</p><button type="button" class="btn primary" data-act="skip">Try again</button></div></article>';
    return;
  }
  host.innerHTML = questionCardHtml(c);
}

// ---------- review list ----------
function renderRevisit() {
  const host = $('#revisit');
  if (state.current && state.current.fromRevisit) {
    updateHeader();
    host.innerHTML = '<div class="listhead"><button type="button" class="btn ghost small" data-act="backlist">' + svgIcon('back') + 'Back to review list</button><span class="list-count">' + state.revisit.length + ' saved</span></div><div id="revisitCardHost"></div>';
    renderQuestion();
    return;
  }
  updateHeader();
  if (!state.revisit.length) {
    host.innerHTML = '<div class="empty-card"><div class="empty-ico ok">✓</div><h2>Your review list is empty</h2><p>Questions you mark as “Needs practice” are saved here. Open one again, get it right, and it comes off the list.</p><button type="button" class="btn primary" data-view="mixed-all">Start mixed practice ' + svgIcon('arrow') + '</button></div>';
    return;
  }
  let h = '<div class="review-head"><p>You have <b>' + state.revisit.length + '</b> saved question' + (state.revisit.length === 1 ? '' : 's') + '. Open one again and mark it right to remove it.</p><button type="button" class="btn ghost small danger" data-act="clear">Clear list</button></div><div class="review-list">';
  state.revisit.forEach(r => {
    let q = null;
    try { q = MC.generate(r.topicId, r.seed); } catch (e) { q = null; }
    if (!q) return;
    const id = r.topicId + ':' + r.seed;
    h += '<article class="review-item"><div class="review-main"><div class="review-meta"><span class="pill pill-topic">' + esc(q.topicName) + '</span><span class="review-attempts">' + (r.attempts > 1 ? 'Needs practice · ' + r.attempts + ' attempts' : 'Needs practice') + '</span></div>' +
      '<div class="item-q">' + inline(q.prompt) + (q.tex ? '<span class="item-math">' + K(q.tex, false) + '</span>' : '') + '</div></div>' +
      '<div class="review-actions"><button type="button" class="btn primary small" data-act="retry" data-id="' + id + '">Try again</button><button type="button" class="icon-btn subtle" data-act="remove" data-id="' + id + '" aria-label="Remove from review list" title="Remove">' + svgIcon('close') + '</button></div></article>';
  });
  h += '</div>';
  host.innerHTML = h;
}
function retryReview(id) {
  const rec = state.revisit.find(r => (r.topicId + ':' + r.seed) === id);
  if (!rec) return;
  let q = null;
  try { q = MC.generate(rec.topicId, rec.seed); } catch (e) { q = null; }
  if (!q) { alert('This question could not be loaded.'); return; }
  state.current = { q, revealed: false, marked: null, route: 0, fromRevisit: true };
  renderRevisit();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function backToList() {
  state.current = null;
  renderRevisit();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function removeReview(id) {
  state.revisit = state.revisit.filter(r => (r.topicId + ':' + r.seed) !== id);
  save(); renderSidebar(); renderRevisit(); renderStats();
}
function clearReview() {
  if (!confirm('Clear all questions from your review list?')) return;
  state.revisit = [];
  save(); renderSidebar(); renderRevisit(); renderStats();
}

// ---------- actions ----------
function revealCurrent() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  c.revealed = true;
  renderQuestion();
  const f = $('#qcard [data-act="right"]');
  if (f) f.focus({ preventScroll: true });
}
function mark(result) {
  const c = state.current;
  if (!c || !c.q || c.marked !== null || !c.revealed) return;
  c.marked = result;
  if (result === 'right') {
    state.stats.right++; state.stats.streak++;
    if (state.stats.streak > state.stats.best) state.stats.best = state.stats.streak;
  } else {
    state.stats.wrong++; state.stats.streak = 0;
  }
  const id = c.q.topicId + ':' + c.q.seed;
  const idx = state.revisit.findIndex(r => (r.topicId + ':' + r.seed) === id);
  if (result === 'wrong') {
    if (idx >= 0) state.revisit[idx].attempts = (state.revisit[idx].attempts || 1) + 1;
    else state.revisit.unshift({ topicId: c.q.topicId, seed: c.q.seed, attempts: 1, added: Date.now() });
  } else if (idx >= 0) {
    state.revisit.splice(idx, 1);
  }
  save(); renderStats(); renderSidebar(); renderQuestion();
  const f = $('#qcard [data-act="next"], #qcard [data-act="backlist"]');
  if (f) f.focus({ preventScroll: true });
}

// ---------- theme and mobile sidebar ----------
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const btn = $('#themeBtn');
  if (btn) { const label = state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; btn.setAttribute('aria-label', label); btn.title = label; }
}
function toggleTheme() { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); }
function openSidebar() {
  document.body.classList.add('nav-open');
  $('#sidebar').classList.add('open');
  $('#scrim').hidden = false;
  $('#menuBtn').setAttribute('aria-expanded', 'true');
  const btn = $('#sidebarClose'); if (btn) btn.focus({ preventScroll: true });
}
function closeSidebar(focusMenu) {
  const wasOpen = document.body.classList.contains('nav-open');
  document.body.classList.remove('nav-open');
  $('#sidebar').classList.remove('open');
  $('#scrim').hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  if (wasOpen && focusMenu) $('#menuBtn').focus({ preventScroll: true });
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  if (t.closest('#menuBtn')) { openSidebar(); return; }
  if (t.closest('#sidebarClose')) { closeSidebar(true); return; }
  if (t.closest('#scrim')) { closeSidebar(true); return; }
  if (t.closest('#themeBtn')) { toggleTheme(); return; }
  if (t.closest('#brandLink')) { e.preventDefault(); selectView('mixed-all'); return; }
  const viewBtn = t.closest('[data-view]');
  if (viewBtn) { e.preventDefault(); selectView(viewBtn.getAttribute('data-view')); return; }
  const routeBtn = t.closest('[data-route]');
  if (routeBtn && state.current) { state.current.route = Number(routeBtn.getAttribute('data-route')) || 0; renderQuestion(); return; }
  const actBtn = t.closest('[data-act]');
  if (!actBtn) return;
  const act = actBtn.getAttribute('data-act');
  switch (act) {
    case 'reveal': revealCurrent(); break;
    case 'skip': case 'next': nextQuestion(true); break;
    case 'right': mark('right'); break;
    case 'wrong': mark('wrong'); break;
    case 'backlist': backToList(); break;
    case 'retry': retryReview(actBtn.getAttribute('data-id')); break;
    case 'remove': removeReview(actBtn.getAttribute('data-id')); break;
    case 'clear': clearReview(); break;
  }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeSidebar(true); } return; }
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const c = state.current;
  const active = c && c.q && ((state.view === 'revisit') === !!c.fromRevisit);
  if (!active) return;
  const onControl = tag === 'button' || tag === 'a' || tag === 'summary';
  if (e.key === ' ' || e.code === 'Space') {
    if (!c.revealed && !onControl) { e.preventDefault(); revealCurrent(); }
    return;
  }
  if (e.key === 'Enter' && !onControl && !c.revealed) { e.preventDefault(); revealCurrent(); return; }
  if (!c.revealed) return;
  const k = e.key.toLowerCase();
  if (k === '1' && c.marked === null) { e.preventDefault(); mark('right'); }
  else if ((k === '2' || k === 'x') && c.marked === null) { e.preventDefault(); mark('wrong'); }
  else if (k === 'n' && c.marked !== null) { e.preventDefault(); if (c.fromRevisit) backToList(); else nextQuestion(true); }
});
window.addEventListener('resize', () => { if (window.innerWidth > 1024 && document.body.classList.contains('nav-open')) closeSidebar(false); });

// ---------- start ----------
applyTheme();
renderView();
})();
