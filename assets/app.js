/* A-Level Maths Practice: interface logic */
(function () {
'use strict';
const MC = window.MC, G = window.MCGraph, katex = window.katex;
const $ = (sel, root) => (root || document).querySelector(sel);
const STORE = 'alevel_maths_v1';
const TOPICS = MC.sortedTopics();
const AREAS = MC.AREAS;
const AREA_BY_ID = Object.fromEntries(AREAS.map(a => [a.id, a]));
const TOPIC_BY_ID = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const ROUTE_NAME = { quotient: 'Quotient rule', product: 'Product rule', default: 'Method' };
const MIXED = { 'mixed-all': 1, 'mixed-pure': 1, 'mixed-stats': 1, 'mixed-mechanics': 1 };
const EXTRA_VIEWS = { revisit: 1, test: 1, progress: 1, custom: 1 };
const DIFF_NAME = { 1: 'Warm up', 2: 'Standard', 3: 'Challenge' };
const SORT_OPTIONS = [
  ['syllabus', 'Syllabus order'],
  ['az', 'A to Z'],
  ['hard', 'Hardest first'],
  ['weak', 'Needs work first'],
  ['year', 'Year 1 then Year 2'],
];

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
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM14 7l3 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    review: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 2.6 5.9M4 12V7m0 5h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    calc: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.8" width="14" height="18.4" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="8" y="6" width="8" height="3.4" rx="1" fill="currentColor"/><circle cx="9" cy="13" r="1.1" fill="currentColor"/><circle cx="12" cy="13" r="1.1" fill="currentColor"/><circle cx="15" cy="13" r="1.1" fill="currentColor"/><circle cx="9" cy="16.8" r="1.1" fill="currentColor"/><circle cx="12" cy="16.8" r="1.1" fill="currentColor"/><circle cx="15" cy="16.8" r="1.1" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  return icons[name] || '';
}
function areaGlyph(area) { return area === 'stats' ? 'σ' : area === 'mechanics' ? '→' : area === 'mixed' ? '∞' : area === 'custom' ? '✷' : '∑'; }
function graphFig(spec, caption) {
  if (!spec) return '';
  const svg = G.render(spec);
  if (!svg) return '';
  return '<figure class="graph-fig"><div class="graph-wrap">' + svg + '</div><figcaption>' + esc(caption || 'Diagram') + '</figcaption></figure>';
}
function diffDots(n) {
  n = Math.max(1, Math.min(3, Number(n) || 2));
  return '<span class="diff" title="Difficulty: level ' + n + ' of 3"><span class="diff-dots" aria-hidden="true">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span><span class="diff-label">' + DIFF_NAME[n] + '</span></span>';
}
function ragLabel(rag) { return rag === 'green' ? 'Strong' : rag === 'amber' ? 'Getting there' : rag === 'red' ? 'Needs work' : 'Not practised yet'; }
function ragFor(topicId) {
  const m = state.mastery[topicId];
  if (!m || (m.r + m.w) === 0) return 'new';
  const n = m.r + m.w, pct = m.r / n;
  if (n >= 2 && pct >= 0.7) return 'green';
  if (pct < 0.5) return 'red';
  return 'amber';
}

// ---------- marks and time ----------
function estimateMarks(q) {
  if (Number.isFinite(q.marks) && q.marks > 0) return q.marks;
  const d = Math.max(1, Math.min(3, Number(q.difficulty) || 1));
  if (q.legacy) return d === 3 ? 3 : 2;
  let m = d === 1 ? 2 : d === 2 ? 4 : 6;
  const txt = q.prompt || '', ans = q.answerTex || '';
  const multiAns = /\\qquad|\\quad[^]*\\quad/.test(ans);
  const words = (txt.match(/\band\b|\bfind\b|\bstate\b|\bshow\b|\bdescribe\b/gi) || []).length;
  if ((q.steps && q.steps.length >= 5) || multiAns || words >= 3) m += 1;
  return Math.max(1, Math.min(9, m));
}
function estimateTime(m) { return m + (m === 1 ? ' minute' : ' minutes'); }

// ---------- local answer checking ----------
const NOT_AUTO = /prove|explain|describe|sketch|translation|stretch|reflection|contradiction|counterexample|Q\.E\.D|is even|is odd|multiple|positive|negative|cannot|both|parallel|perp|independent|accept|reject|evidence|hypothesis|reject|True|False|only|none|increase|decrease|reasonable|assumption|state|write down|give a reason|comment|interpret|simulation|random|systematic|stratified|cluster|opportunity|quota|valid|invalid|claim|significan|for all|all real|what does|why|which/i;
function answerRaw(q) {
  if (q.legacy) {
    const r = (q.sol || [])[0] || {};
    return r.finTex || '';
  }
  return q.answerTex || '';
}
function checkable(q) {
  const raw = String(answerRaw(q) || '').trim();
  if (!raw || raw.length > 120) return false;
  if (/\\\\/.test(raw)) return false;
  if (NOT_AUTO.test(raw)) return false;
  const plain = raw.replace(/\\text\s*\{[^{}]*\}/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}\\]/g, ' ').trim();
  if (!/[0-9]/.test(plain) && plain.length > 24) return false;
  return true;
}
function fracToDiv(s) {
  let out = s, guard = 0;
  while (/\\[dt]?frac\s*\{/.test(out) && guard++ < 20) {
    const next = out.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '((($1)/($2)))');
    if (next === out) break;
    out = next;
  }
  return out;
}
function normalize(s) {
  let t = String(s === undefined || s === null ? '' : s);
  t = t.replace(/\$/g, '');
  t = t.replace(/\\left|\\right/g, '');
  t = t.replace(/\\[,;:! ]/g, '');
  t = t.replace(/\\qquad|\\quad/g, ' ');
  t = t.replace(/\\(?:text|mathrm|operatorname)\s*\{[^{}]*\}/g, ' ');
  t = fracToDiv(t);
  t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)');
  t = t.replace(/\\sqrt\s*([a-zA-Z0-9])/g, 'sqrt($1)');
  t = t.replace(/\\pi/g, 'pi').replace(/\\times|\\cdot/g, '*').replace(/\\div/g, '/');
  t = t.replace(/\\approx|\\simeq/g, '=').replace(/\\le|\\leq/g, '<=').replace(/\\ge|\\geq/g, '>=').replace(/\\ne|\\neq/g, '!=');
  t = t.replace(/\\[a-zA-Z]+/g, ' ');
  t = t.replace(/\^\s*\{([^{}]*)\}/g, '^($1)');
  t = t.replace(/[{}]/g, '');
  t = t.replace(/\^\(([0-9a-z])\)/g, '^$1');
  t = t.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
  t = t.replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁻¹/g, '^(-1)');
  t = t.toLowerCase().replace(/\s+/g, '');
  return t;
}
function stripAssignment(t) { return t.replace(/^[a-z0-9_()\/\\^\-]+=/, ''); }
function normVariants(s) {
  const full = normalize(s), out = new Set();
  if (full) { out.add(full); const stripped = stripAssignment(full); if (stripped) out.add(stripped); }
  return Array.from(out).filter(Boolean);
}
function evalNum(s) {
  if (!s || s.length > 80) return null;
  if (!/^[0-9+\-*/().^pisqrt]+$/.test(s)) return null;
  let e = s.replace(/pi/g, 'Math.PI').replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**');
  try {
    const v = Function('"use strict";return (' + e + ');')();
    return (typeof v === 'number' && isFinite(v)) ? v : null;
  } catch (err) { return null; }
}
function sameValue(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const na = evalNum(a), nb = evalNum(b);
  if (na === null || nb === null) return false;
  const diff = Math.abs(na - nb);
  if (diff <= 1e-6) return true;
  return diff / Math.max(1, Math.abs(na), Math.abs(nb)) <= 2e-3;
}
function gradeAnswer(q, typed) {
  const typedT = String(typed || '').trim();
  if (!typedT) return null;
  const raw = answerRaw(q);
  const expected = new Set();
  normVariants(raw).forEach(v => expected.add(v));
  raw.split(/\\qquad|\\quad|,|;|\(|\)|\bor\b/).forEach(p => normVariants(p).forEach(v => expected.add(v)));
  const typedVars = [];
  normVariants(typedT).forEach(v => typedVars.push(v));
  typedT.split(/,|;|\(|\)|\band\b|\bor\b/).forEach(p => normVariants(p).forEach(v => typedVars.push(v)));
  for (const tv of typedVars) {
    for (const ev of expected) {
      if (tv === ev || sameValue(tv, ev)) return 'right';
    }
  }
  return 'wrong';
}

// ---------- state ----------
function validView(v) { return EXTRA_VIEWS[v] || MIXED[v] || (TOPIC_BY_ID[v] ? true : false); }
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
function cleanList(arr, lo, hi) {
  return Array.isArray(arr) ? arr.map(Number).filter(n => n >= lo && n <= hi) : [];
}
const savedDiff = cleanList(saved.filters && saved.filters.diff, 1, 3);
const savedYears = cleanList(saved.filters && saved.filters.years, 1, 2);
const state = {
  view: validView(saved.view) ? saved.view : 'mixed-all',
  revisit: (Array.isArray(saved.revisit) ? saved.revisit : []).filter(r => r && TOPIC_BY_ID[r.topicId]),
  stats: {
    right: Math.max(0, Number(saved.stats && saved.stats.right) || 0),
    wrong: Math.max(0, Number(saved.stats && saved.stats.wrong) || 0),
    streak: Math.max(0, Number(saved.stats && saved.stats.streak) || 0),
    best: Math.max(0, Number(saved.stats && saved.stats.best) || 0),
  },
  mastery: (saved.mastery && typeof saved.mastery === 'object') ? saved.mastery : {},
  theme: saved.theme === 'dark' ? 'dark' : saved.theme === 'light' ? 'light' : (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
  filters: {
    diff: savedDiff.length ? Array.from(new Set(savedDiff)).sort() : [1, 2, 3],
    years: savedYears.length ? Array.from(new Set(savedYears)).sort() : [1, 2],
    adaptive: saved.filters && typeof saved.filters.adaptive === 'boolean' ? saved.filters.adaptive : true,
    sort: saved.filters && SORT_OPTIONS.some(o => o[0] === saved.filters.sort) ? saved.filters.sort : 'syllabus',
  },
  customTopics: (Array.isArray(saved.customTopics) ? saved.customTopics : []).filter(id => TOPIC_BY_ID[id]),
  customEditing: true,
  customPick: null,
  adaptiveStep: 0,
  sessionStreak: 0,
  current: null,
  test: null,
  testSel: null,
  testCount: 10,
  builderMsg: '',
};
if (state.view === 'custom') state.customEditing = !state.customTopics.length;
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({
      view: state.view, revisit: state.revisit, stats: state.stats, theme: state.theme,
      mastery: state.mastery, filters: state.filters, customTopics: state.customTopics,
    }));
  } catch (e) { /* storage may be blocked */ }
}

// pre-sample each topic at every difficulty level: which levels work and average difficulty
TOPICS.forEach(t => {
  let sum = 0, n = 0; const levels = {};
  for (let lvl = 1; lvl <= 3; lvl++) {
    for (let i = 1; i <= 4; i++) {
      try {
        const q = MC.generate(t.id, ((i * 2654435761) + lvl * 7919) >>> 0, lvl);
        const d = Math.max(1, Math.min(3, Number(q.difficulty) || lvl));
        sum += d; n++; levels[lvl] = true;
      } catch (err) { /* skip bad seed */ }
    }
  }
  t.avgDifficulty = n ? sum / n : 2;
  t.diffLevels = levels;
});

// ---------- pools and generation ----------
function sortedAllowedDiffs() { return [1, 2, 3].filter(d => state.filters.diff.includes(d)); }
function targetDifficulty() {
  const allowed = sortedAllowedDiffs();
  if (!allowed.length) return null;
  if (!state.filters.adaptive) return null;
  const step = Math.max(0, Math.min(allowed.length - 1, state.adaptiveStep));
  return allowed[step];
}
function poolFor(view) {
  let ids;
  if (view === 'mixed-all') ids = TOPICS.map(t => t.id);
  else if (view === 'mixed-pure') ids = TOPICS.filter(t => t.area === 'pure').map(t => t.id);
  else if (view === 'mixed-stats') ids = TOPICS.filter(t => t.area === 'stats').map(t => t.id);
  else if (view === 'mixed-mechanics') ids = TOPICS.filter(t => t.area === 'mechanics').map(t => t.id);
  else if (view === 'custom') ids = state.customTopics.slice();
  else ids = TOPIC_BY_ID[view] ? [view] : [];
  return ids.filter(id => { const t = TOPIC_BY_ID[id]; return t && state.filters.years.includes(t.year); });
}
function signature(q) {
  if (q.legacy) return 'L|' + (q.mode || '') + '|' + q.item.tex;
  return [q.prompt, q.tex, q.answerTex].join('|');
}
function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }
function generateFromPool(pool, avoidSig) {
  if (!pool.length) return null;
  const allowed = sortedAllowedDiffs();
  const adaptive = state.filters.adaptive;
  const target = targetDifficulty();
  // Order the levels to try: the wanted level first, then the other allowed levels.
  let order;
  if (adaptive && target) order = [target].concat(allowed.filter(d => d !== target));
  else if (allowed.length) order = allowed.slice();
  else order = [1, 2, 3];
  const canProduce = (id, lvl) => { const t = TOPIC_BY_ID[id]; return t && t.diffLevels && t.diffLevels[lvl]; };
  let fallback = null, lastErr = null;
  for (let pass = 0; pass < order.length; pass++) {
    const lvl = order[pass];
    let candidates = pool.filter(id => canProduce(id, lvl));
    if (!candidates.length) continue;
    for (let i = 0; i < 12; i++) {
      const tid = candidates.length === 1 ? candidates[0] : candidates[Math.floor(Math.random() * candidates.length)];
      let q;
      try { q = MC.generate(tid, randomSeed(), lvl); } catch (e) { lastErr = e; continue; }
      if (avoidSig && signature(q) === avoidSig) continue;
      if (!allowed.length || allowed.includes(q.difficulty)) return q;
      if (!fallback) fallback = q;
    }
  }
  // Last resort: any allowed question from the pool, even if a topic skipped pre-sampling.
  for (let i = 0; i < 12 && !fallback; i++) {
    const tid = pool[Math.floor(Math.random() * pool.length)];
    const lvl = order[Math.min(order.length - 1, Math.floor(Math.random() * order.length))];
    try { const q = MC.generate(tid, randomSeed(), lvl); if (!allowed.length || allowed.includes(q.difficulty)) fallback = q; }
    catch (e) { lastErr = e; }
  }
  if (!fallback && lastErr) console.error('Question generation failed', lastErr);
  return fallback;
}
function nextQuestion(scroll) {
  if (state.view === 'test') return;
  const prev = state.current && state.current.q && !state.current.fromRevisit ? signature(state.current.q) : null;
  const q = generateFromPool(poolFor(state.view), prev);
  state.current = q ? { q, revealed: false, hinted: false, marked: null, route: 0, fromRevisit: false, typed: '', marks: estimateMarks(q) } : null;
  renderQuestion();
  if (scroll) scrollToCard();
}
function scrollToCard() {
  const el = state.view === 'test' ? $('#testQuestionHost') : (state.view === 'revisit' && state.current && state.current.fromRevisit ? $('#revisitCardHost') : ($('#qcard') || $('#view')));
  if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const y = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
function scrollTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

// ---------- shell rendering ----------
function viewInfo() {
  const v = state.view;
  if (v === 'revisit') {
    return state.current && state.current.fromRevisit ? { crumb: 'Review list', title: 'Try again' } : { crumb: 'Saved questions', title: 'Review list' };
  }
  if (v === 'test') {
    if (!state.test) return { crumb: 'Build a paper', title: 'Test maker' };
    return state.test.finished ? { crumb: 'Test maker', title: 'Test results' } : { crumb: 'Test maker', title: 'Test in progress' };
  }
  if (v === 'progress') return { crumb: 'Your work', title: 'Progress' };
  if (v === 'custom') return { crumb: 'Pick your own', title: (state.customEditing || !state.customTopics.length) ? 'Topic mix' : 'Your topic mix' };
  if (v === 'mixed-all') return { crumb: 'Quickfire practice', title: 'Mixed practice' };
  if (MIXED[v]) { const a = AREA_BY_ID[v.slice(6)]; return { crumb: 'Quickfire practice', title: a.name + ' mixed' }; }
  const t = TOPIC_BY_ID[v];
  if (!t) return { crumb: 'Quickfire practice', title: 'Mixed practice' };
  return { crumb: AREA_BY_ID[t.area].name + ' / ' + t.group, title: t.name };
}
function updateHeader() {
  const info = viewInfo();
  $('#crumb').textContent = info.crumb;
  const titleEl = $('#pageTitle');
  titleEl.textContent = info.title;
  document.title = info.title + ' / SigmaMaths';
  const t = TOPIC_BY_ID[state.view];
  if (t && !state.customEditing) {
    titleEl.dataset.rag = ragFor(t.id);
    titleEl.dataset.area = t.area;
  } else {
    delete titleEl.dataset.rag;
    delete titleEl.dataset.area;
  }
}
function renderStats() {
  const s = state.stats, total = s.right + s.wrong, acc = total ? Math.round(100 * s.right / total) : 0;
  $('#stats').innerHTML =
    '<div class="stat" title="Current streak: ' + s.streak + ' (best: ' + s.best + ')"><span class="stat-ico streak">' + svgIcon('bolt') + '</span><span class="stat-num">' + s.streak + '</span><span class="stat-lbl">streak</span></div>' +
    '<div class="stat" title="Correct answers across all sessions"><span class="stat-ico ok">' + svgIcon('check') + '</span><span class="stat-num">' + s.right + '</span><span class="stat-lbl">correct</span></div>' +
    '<div class="stat" title="Accuracy across all sessions"><span class="stat-ico acc">' + svgIcon('pct') + '</span><span class="stat-num">' + acc + '%</span><span class="stat-lbl">accuracy</span></div>';
}
function sortTopics(ts) {
  const arr = ts.slice(), sort = state.filters.sort;
  const ragOrder = { red: 0, amber: 1, new: 2, green: 3 };
  const ratio = id => { const m = state.mastery[id]; return (m && (m.r + m.w)) ? m.r / (m.r + m.w) : 0.5; };
  if (sort === 'az') arr.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'hard') arr.sort((a, b) => (b.avgDifficulty - a.avgDifficulty) || a.name.localeCompare(b.name));
  else if (sort === 'weak') arr.sort((a, b) => (ragOrder[ragFor(a.id)] - ragOrder[ragFor(b.id)]) || (ratio(a.id) - ratio(b.id)) || a.name.localeCompare(b.name));
  else if (sort === 'year') arr.sort((a, b) => (a.year - b.year) || a.name.localeCompare(b.name));
  return arr;
}
function topicBtn(t) {
  const rag = ragFor(t.id), active = state.view === t.id;
  return '<button class="side-link side-topic rag-' + rag + (active ? ' active' : '') + '" data-view="' + t.id + '"' + (active ? ' aria-current="page"' : '') +
    ' title="' + esc(t.name) + ' (' + MC.YEAR_LABEL[t.year] + ', ' + ragLabel(rag) + ')">' +
    '<span class="topic-dot area-' + t.area + '"></span><span class="side-name topic-name">' + esc(t.name) + '</span>' +
    '<span class="side-year y' + t.year + '">' + (t.year === 1 ? 'Y1' : 'Y2') + '</span></button>';
}
function sideMain(view, icon, name, extra) {
  const active = state.view === view || (view === 'custom' && state.view === 'custom');
  return '<button class="side-link side-main' + (active ? ' active' : '') + '" data-view="' + view + '"' + (active ? ' aria-current="page"' : '') + '><span class="side-ico">' + svgIcon(icon) + '</span><span class="side-name">' + name + '</span>' + (extra || '') + '</button>';
}
function renderSidebar() {
  let h = '<div class="side-block">';
  h += sideMain('mixed-all', 'shuffle', 'Mixed practice', '<span class="side-tag">' + TOPICS.length + '</span>');
  h += sideMain('custom', 'grid', 'Topic mix', state.customTopics.length ? '<span class="side-tag">' + state.customTopics.length + '</span>' : '');
  h += sideMain('test', 'pen', 'Test maker', '');
  h += sideMain('revisit', 'review', 'Review list', state.revisit.length ? '<span class="side-badge">' + state.revisit.length + '</span>' : '');
  h += sideMain('progress', 'chart', 'Progress', '');
  h += '</div>';
  const sort = state.filters.sort;
  AREAS.forEach(area => {
    const all = TOPICS.filter(t => t.area === area.id);
    const ts = sort === 'syllabus' ? all : sortTopics(all);
    const mixId = 'mixed-' + area.id;
    const mixActive = state.view === mixId;
    h += '<div class="side-area area-' + area.id + '"><div class="side-area-head"><span class="side-area-name"><i class="area-dot area-' + area.id + '"></i>' + esc(area.name) + '</span>' +
      '<button class="side-mix' + (mixActive ? ' active' : '') + '" data-view="' + mixId + '" title="Mixed questions from ' + esc(area.name) + '">Mix</button></div>';
    if (sort === 'syllabus') {
      let cur = null;
      ts.forEach(t => {
        if (t.group !== cur) {
          if (cur !== null) h += '</div>';
          cur = t.group;
          h += '<div class="side-group">' + esc(t.group) + '</div><div class="side-items">';
        }
        h += topicBtn(t);
      });
      if (cur !== null) h += '</div>';
    } else {
      h += '<div class="side-items">' + ts.map(topicBtn).join('') + '</div>';
    }
    h += '</div>';
  });
  $('#sideNav').innerHTML = h;
}
function currentStripTone() {
  const v = state.view;
  if (v === 'mixed-all') return 'mixed';
  if (MIXED[v]) return v.slice(6);
  if (v === 'custom') {
    const areas = new Set(state.customTopics.map(id => TOPIC_BY_ID[id] && TOPIC_BY_ID[id].area));
    return areas.size === 1 ? Array.from(areas)[0] : 'custom';
  }
  const t = TOPIC_BY_ID[v];
  return t ? t.area : 'mixed';
}
function pillArea(area, label) {
  return '<span class="pill pill-area area-' + area + '"><i class="area-dot area-' + area + '"></i>' + esc(label || (AREA_BY_ID[area] || {}).name || area) + '</span>';
}
function pillYear(year) { return '<span class="pill pill-year y' + year + '">' + MC.YEAR_LABEL[year] + '</span>'; }
function pillRag(rag) { return '<span class="pill pill-rag rag-' + rag + '"><i class="rag-dot rag-' + rag + '"></i>' + ragLabel(rag) + '</span>'; }
function renderStrip() {
  const head = $('#topicHead'), v = state.view;
  if (!(MIXED[v] || TOPIC_BY_ID[v] || v === 'custom')) { head.hidden = true; head.innerHTML = ''; return; }
  const tone = currentStripTone();
  let glyph = areaGlyph(tone), title = '', blurb = '', tags = '', badges = '', titleRag = '';
  if (v === 'mixed-all') {
    title = 'Mixed practice';
    blurb = 'One question at a time from every Pure, Statistics and Mechanics topic. Work it out, check your answer, then reveal the full working. Warm up, standard and challenge questions across the whole course.';
    tags = '<span class="strip-tag strip-tag-free"><b>100% free</b></span><span class="strip-tag">No paywalls</span><span class="strip-tag">No ads</span><span class="strip-tag">Open source</span>' +
      '<span class="strip-tag"><b>' + TOPICS.length + '</b> topics</span>' + AREAS.map(a => '<span class="strip-tag"><i class="area-dot area-' + a.id + '"></i>' + esc(a.name) + ' <b>' + TOPICS.filter(t => t.area === a.id).length + '</b></span>').join('');
  } else if (MIXED[v]) {
    const area = v.slice(6), a = AREA_BY_ID[area], ts = TOPICS.filter(t => t.area === area);
    title = a.name + ' mixed';
    blurb = a.blurb + ' Questions come from every topic in this area.';
    badges = pillArea(area);
    tags = '<span class="strip-tag"><b>' + ts.length + '</b> topics</span><span class="strip-tag">Full worked solutions</span><span class="strip-tag">1 minute per mark</span>';
  } else if (v === 'custom') {
    const areas = new Set(state.customTopics.map(id => TOPIC_BY_ID[id] && TOPIC_BY_ID[id].area));
    const years = new Set(state.customTopics.map(id => TOPIC_BY_ID[id] && TOPIC_BY_ID[id].year));
    title = 'Your topic mix';
    blurb = 'A practice set built from the topics you picked. The controls below change difficulty, year and topic order.';
    badges = Array.from(areas).map(a => pillArea(a)).join('') + Array.from(years).map(y => pillYear(y)).join('');
    tags = '<span class="strip-tag"><b>' + state.customTopics.length + '</b> topics</span><button type="button" class="strip-edit" data-act="editchoose">Edit topics</button>';
  } else {
    const t = TOPIC_BY_ID[v];
    const rag = ragFor(t.id);
    titleRag = rag;
    title = t.name;
    blurb = t.blurb;
    badges = pillArea(t.area) + pillYear(t.year) + pillRag(rag);
    tags = '<span class="strip-tag">' + esc(t.group) + '</span><span class="strip-tag">Worked solution</span><span class="strip-tag">Typed answer check</span>';
  }
  head.className = 'topic-strip tone-' + tone;
  head.hidden = false;
  head.innerHTML = '<div class="strip-glyph tone-' + tone + '" aria-hidden="true">' + glyph + '</div>' +
    '<div class="strip-body"><div class="strip-top"><h2 class="strip-title' + (titleRag ? ' rag-' + titleRag : '') + '">' + esc(title) + '</h2>' + badges + '</div>' +
    '<p class="strip-blurb">' + esc(blurb) + '</p><div class="strip-tags">' + tags + '</div></div>';
}
function diffChip(d) {
  const on = state.filters.diff.includes(d);
  return '<button type="button" class="chip diff-chip d' + d + (on ? ' on' : '') + '" data-diff="' + d + '" aria-pressed="' + on + '"><span class="diff-dots" aria-hidden="true">' + [1, 2, 3].map(i => '<i class="' + (i <= d ? 'on' : '') + '"></i>').join('') + '</span>' + DIFF_NAME[d] + '</button>';
}
function yearChip(y) {
  const on = state.filters.years.includes(y);
  return '<button type="button" class="chip year-chip y' + y + (on ? ' on' : '') + '" data-year="' + y + '" aria-pressed="' + on + '">Year ' + y + '</button>';
}
function renderControls() {
  const host = $('#controls');
  const show = MIXED[state.view] || TOPIC_BY_ID[state.view] || (state.view === 'custom' && !state.customEditing && state.customTopics.length);
  if (!show) { host.hidden = true; host.innerHTML = ''; return; }
  host.hidden = false;
  const allowed = sortedAllowedDiffs();
  const target = targetDifficulty();
  const adaptive = state.filters.adaptive && allowed.length > 1;
  let stepInfo = '';
  if (state.filters.adaptive && target) {
    const idx = Math.max(0, allowed.indexOf(target));
    stepInfo = '<div class="step-info"><span class="step-meter">Level ' + DIFF_NAME[target] + ' <b>' + (idx + 1) + ' of ' + allowed.length + '</b></span><span class="step-clue">Steps up after two right answers in a row, and down after a wrong one.</span></div>';
  }
  host.innerHTML =
    '<div class="controls-row">' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Pace</span><div class="chip-row"><button type="button" class="chip adaptive-chip' + (state.filters.adaptive ? ' on' : '') + '" data-act="adaptive" aria-pressed="' + !!state.filters.adaptive + '">' + (state.filters.adaptive ? 'Step up on' : 'Step up off') + '</button></div></div>' +
      '<div class="control-group sort-group"><label class="control-label" for="sortSelect">Sort topics</label><select id="sortSelect" class="sort-select">' + SORT_OPTIONS.map(o => '<option value="' + o[0] + '"' + (state.filters.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
    '</div>' + (adaptive ? stepInfo : (state.filters.adaptive ? '' : '<p class="controls-note">Step up is off, so questions use every difficulty you have ticked.</p>'));
}
function toggleDiff(d) {
  d = Number(d);
  const cur = state.filters.diff.slice();
  const idx = cur.indexOf(d);
  if (idx >= 0) { if (cur.length === 1) return; cur.splice(idx, 1); } else cur.push(d);
  state.filters.diff = cur.sort();
  state.adaptiveStep = Math.min(state.adaptiveStep, state.filters.diff.length - 1);
  state.sessionStreak = 0;
  save(); afterFilterChange();
}
function toggleYear(y) {
  y = Number(y);
  const cur = state.filters.years.slice();
  const idx = cur.indexOf(y);
  if (idx >= 0) { if (cur.length === 1) return; cur.splice(idx, 1); } else cur.push(y);
  state.filters.years = cur.sort();
  save(); afterFilterChange();
}
function afterFilterChange() {
  if (state.view === 'test') { renderTest(); return; }
  if (state.view === 'revisit' || state.view === 'progress') return;
  if (state.view === 'custom' && (state.customEditing || !state.customTopics.length)) { renderPicker('custom'); return; }
  renderControls(); renderSidebar(); updateHeader();
  // refresh question if the current one no longer fits the filters
  const c = state.current;
  if (c && c.q && !c.fromRevisit && !c.fromTest) {
    const t = TOPIC_BY_ID[c.q.topicId];
    const pool = poolFor(state.view);
    if (!pool.includes(c.q.topicId) || !state.filters.diff.includes(c.q.difficulty)) nextQuestion(false);
  }
}
function lockedAreas() { return (state.view === 'revisit' || state.view === 'test' || state.view === 'progress'); }
function renderView() {
  updateHeader(); renderSidebar(); renderStats();
  const practice = $('#practice'), revisit = $('#revisit'), testHost = $('#testHost'), pickHost = $('#pickHost'), progressHost = $('#progressHost');
  [practice, revisit, testHost, pickHost, progressHost].forEach(el => { if (el) el.hidden = true; });
  if (state.view === 'revisit') {
    revisit.hidden = false; renderRevisit(); return;
  }
  if (state.view === 'test') {
    testHost.hidden = false; renderTest(); return;
  }
  if (state.view === 'progress') {
    progressHost.hidden = false; renderProgress(); return;
  }
  if (state.view === 'custom' && (state.customEditing || !state.customTopics.length)) {
    pickHost.hidden = false; renderPicker('custom'); return;
  }
  practice.hidden = false;
  renderStrip(); renderControls();
  const pool = poolFor(state.view);
  const keep = state.current && state.current.q && !state.current.fromRevisit && !state.current.fromTest && pool.includes(state.current.q.topicId);
  if (!keep) { state.current = null; nextQuestion(false); } else renderQuestion();
}
function selectView(view) {
  if (!validView(view)) return;
  if (view === 'custom') {
    state.customEditing = true;
    if (!state.customPick) state.customPick = new Set(state.customTopics);
  }
  state.view = view; state.current = null;
  state.test = view === 'test' ? state.test : state.test;
  save(); closeSidebar(false);
  renderView(); scrollTop();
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
function markHtml(c, isTest) {
  if (c.marked === null) {
    return '<div class="mark-panel"><div class="mark-copy"><strong>How did you do?</strong><span>Your answer can look different and still be right, for example with terms in a different order or a common factor taken out.</span></div>' +
      '<div class="mark-actions"><button type="button" class="btn good" data-act="right">Got it right <kbd>1</kbd></button><button type="button" class="btn practice" data-act="wrong">Needs practice <kbd>2</kbd></button></div></div>';
  }
  let title, text, cls;
  if (c.marked === 'right') {
    cls = 'ok';
    if (c.auto) { title = 'Checked on this device: your answer matches.'; text = 'You typed "' + (c.typed || '') + '". Marked as correct. Use the override below if the check got it wrong.'; }
    else if (c.fromRevisit) { title = 'Removed from your review list.'; text = 'You got this one right. It is no longer saved for review.'; }
    else if (isTest) { title = 'Marked right.'; text = 'Full marks for this question. Clear answer.'; }
    else { title = 'Nice work.'; text = 'Marked as correct. Your streak is now ' + state.stats.streak + '.'; }
  } else {
    cls = 'practice';
    if (c.auto) { title = 'Checked on this device: not a match.'; text = 'You typed "' + (c.typed || '') + '". Compare it with the answer above. If your form is equivalent, override the mark.'; }
    else if (c.fromRevisit) {
      const rec = state.revisit.find(r => r.topicId === c.q.topicId && r.seed === c.q.seed);
      title = 'Still on your review list.'; text = 'Marked as needs practice' + (rec && rec.attempts > 1 ? ' (' + rec.attempts + ' attempts so far)' : '') + '. Give it another go soon.';
    }
    else if (isTest) { title = 'Marked as needs practice.'; text = 'No marks for this question. You can try it again later from your review list.'; }
    else { title = 'Saved for review.'; text = 'This question is now in your review list, so you can try it again later.'; }
  }
  const icon = c.marked === 'right' ? '✓' : '↻';
  const overrideTxt = c.marked === 'right' ? 'Actually, I need practice on this' : 'Actually, I got this right';
  const overrideRes = c.marked === 'right' ? 'wrong' : 'right';
  let btns = '';
  if (isTest) {
    const t = state.test, last = t.index >= t.items.length - 1;
    if (t.index > 0) btns += '<button type="button" class="btn ghost" data-act="testprev">Previous</button>';
    btns += last ? '<button type="button" class="btn primary" data-act="endtest">Finish test ' + svgIcon('arrow') + '</button>' : '<button type="button" class="btn primary" data-act="testnext">Next question ' + svgIcon('arrow') + '</button>';
  } else if (c.fromRevisit) {
    btns += '<button type="button" class="btn primary" data-act="backlist">Back to review list</button>';
  } else {
    btns += '<button type="button" class="btn primary" data-act="next">Next question <kbd>N</kbd></button>';
  }
  return '<div class="mark-panel marked' + (c.auto ? ' auto' : '') + '">' +
    '<div class="status ' + cls + '"><span class="status-ico" aria-hidden="true">' + icon + '</span><div class="status-copy"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div>' +
    '<div class="next-row">' + btns + '<button type="button" class="btn ghost small override-btn" data-act="override" data-result="' + overrideRes + '">' + overrideTxt + '</button></div></div>';
}
function questionCardHtml(c, opts) {
  opts = opts || {};
  const q = c.q, isTest = !!opts.test;
  const area = q.area || 'pure';
  const t = TOPIC_BY_ID[q.topicId];
  const year = t ? t.year : 1;
  const rag = ragFor(q.topicId);
  const marks = c.marks || estimateMarks(q);
  const idx = isTest && state.test ? state.test.index : 0;
  const last = isTest && state.test ? idx >= state.test.items.length - 1 : false;
  let h = '<article class="qcard area-' + area + ' y' + year + '" id="qcard" data-glyph="' + esc(areaGlyph(area)) + '">';
  h += '<div class="qcard-head"><div class="qmeta">' +
    '<span class="pill pill-topic" title="Topic rating: ' + ragLabel(rag) + '"><i class="rag-dot rag-' + rag + '"></i>' + esc(q.topicName) + '</span>' +
    pillYear(year) + pillArea(area) +
    '<span class="qstat-chip marks-chip" title="Estimated marks for this question">' + marks + (marks === 1 ? ' mark' : ' marks') + '</span>' +
    '<span class="qstat-chip time-chip" title="Estimated time: 1 minute per mark">' + estimateTime(marks) + '</span>' +
    (q.needsCalc ? '' : '<span class="qstat-chip nocalc-chip" title="Non-calculator question">No calculator</span>') +
    diffDots(q.difficulty) + '<span class="qcode" title="Question code">' + esc(q.code) + '</span>' +
    '</div><div class="qhead-tools"><span class="quickfire-tag">' + svgIcon('bolt') + (isTest ? 'Test' : 'Quickfire') + '</span>' +
    (q.needsCalc ? '<button type="button" class="calc-open-btn" data-act="calc" aria-label="Open the NumWorks calculator" title="Open calculator">' + svgIcon('calc') + '<span>Calculator</span></button>' : '') +
    '</div></div>';
  const noMath = !q.tex && !q.questionGraph;
  h += '<p class="qprompt' + (noMath ? ' solo' : '') + '">' + inline(q.prompt) + '</p>';
  if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  if (q.questionGraph) h += graphFig(q.questionGraph, 'Diagram');
  if (!c.revealed && c.hinted && q.hint) {
    h += '<div class="hint-box" role="note"><div class="hint-head"><span class="hint-tag">Hint</span><span class="hint-cost">Streak &minus;1</span></div><p class="hint-text">' + inline(q.hint) + '</p></div>';
  }
  if (!c.revealed) {
    if (checkable(q)) {
      h += '<div class="answer-box"><label class="answer-label" for="answerInput">Type your answer</label>' +
        '<div class="answer-row"><input id="answerInput" class="answer-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="For example: 2x + 3" value="' + esc(c.typed || '') + '" aria-describedby="answerHelp">' +
        '<button type="button" class="btn check" data-act="check">' + svgIcon('check') + 'Check answer</button></div>' +
        '<p class="answer-note" id="answerHelp">The check runs on this device and compares what you type with the expected form. You can always override the mark.</p></div>';
    } else {
      h += '<p class="judge-note">' + svgIcon('review') + 'This one is best marked by you. Reveal the answer, read the working, then choose a mark.</p>';
    }
    h += '<div class="qactions">';
    if (q.hint && !c.hinted) h += '<button type="button" class="btn ghost hint-btn" data-act="hint" title="Short hint for this topic. Costs 1 from your streak.">' + svgIcon('bulb') + 'Hint</button>';
    h += '<button type="button" class="btn primary lg" data-act="reveal">Reveal answer ' + svgIcon('arrow') + '<kbd>Space</kbd></button>';
    if (isTest) {
      if (idx > 0) h += '<button type="button" class="btn ghost" data-act="testprev">Previous</button>';
      h += last ? '<button type="button" class="btn ghost" data-act="endtest">Finish test</button>' : '<button type="button" class="btn ghost" data-act="testnext">Skip question</button>';
    } else {
      h += '<button type="button" class="btn ghost" data-act="skip">Skip</button>';
    }
    h += '</div>';
    if (!isTest) h += '<div class="kbd-hints" aria-hidden="true"><span><kbd>H</kbd> hint</span><span><kbd>Space</kbd> reveal</span><span><kbd>1</kbd> got it right</span><span><kbd>2</kbd> needs practice</span><span><kbd>N</kbd> next</span></div>';
  } else {
    h += solutionHtml(c);
    h += markHtml(c, isTest);
  }
  h += '</article>';
  return h;
}
function focusFirst(sel) {
  const el = $(sel);
  if (el && el.focus) el.focus({ preventScroll: true });
}
function renderQuestion() {
  const c = state.current;
  const host = c && c.fromRevisit ? $('#revisitCardHost') : $('#questionHost');
  if (!host) return;
  if (!c || !c.q) {
    const poolEmpty = !MIXED[state.view] && !state.customTopics.length && state.view === 'custom';
    const noPool = !poolFor(state.view).length;
    host.innerHTML = '<article class="qcard"><div class="empty-card inline"><div class="empty-ico">!</div><h2>' + (noPool ? 'No topics match these filters' : 'Could not make a question') + '</h2><p>' +
      (noPool ? 'Turn on another year or topic to get questions again.' : 'Something went wrong while generating this question. Try again.') +
      '</p><button type="button" class="btn primary" data-act="next">Try again</button></div></article>';
    return;
  }
  host.innerHTML = questionCardHtml(c);
}

// ---------- hint and calculator ----------
function showHint() {
  const c = state.current;
  if (!c || !c.q || c.revealed || c.hinted) return;
  c.hinted = true;
  // Small streak penalty for using a hint: lose 1 from the current streak (never below 0).
  if (state.stats.streak > 0) state.stats.streak = Math.max(0, state.stats.streak - 1);
  save(); renderStats(); renderCurrentQuestion();
  focusFirst(state.view === 'test' ? '#testQuestionHost [data-act="reveal"]' : '#qcard [data-act="reveal"]');
}
let calcLoaded = false;
function openCalc() {
  const modal = $('#calcModal');
  if (!modal) return;
  const wrap = $('#calcFrameWrap');
  if (!calcLoaded && wrap) {
    wrap.innerHTML = '<div class="calc-loading">Loading the NumWorks calculator...</div>' +
      '<iframe class="calc-frame" title="NumWorks graphing calculator" src="https://www.numworks.com/simulator/embed/" allow="fullscreen; clipboard-write" loading="lazy"></iframe>';
    calcLoaded = true;
  }
  modal.hidden = false;
  document.body.classList.add('calc-open');
  const btn = $('#calcClose');
  if (btn) btn.focus({ preventScroll: true });
}
function closeCalc() {
  const modal = $('#calcModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('calc-open');
  const back = document.querySelector('#qcard [data-act="calc"]') || document.querySelector('#testQuestionHost [data-act="calc"]');
  if (back) back.focus({ preventScroll: true });
}

// ---------- answer actions ----------
function revealCurrent() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  c.revealed = true;
  renderCurrentQuestion();
  focusFirst(state.view === 'test' ? '#testQuestionHost [data-act="right"]' : '#qcard [data-act="right"]');
}
function renderCurrentQuestion() {
  if (state.view === 'test') { renderTest(); return; }
  renderQuestion();
}
function checkCurrent() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  const input = $('#answerInput');
  const typed = input ? input.value : (c.typed || '');
  c.typed = typed;
  if (!typed.trim()) { if (input) input.focus(); return; }
  if (!checkable(c.q)) { revealCurrent(); return; }
  const verdict = gradeAnswer(c.q, typed);
  c.revealed = true;
  mark(verdict, { auto: true });
}
function applyStats(result) {
  if (result === 'right') {
    state.stats.right++; state.stats.streak++;
    if (state.stats.streak > state.stats.best) state.stats.best = state.stats.streak;
  } else { state.stats.wrong++; state.stats.streak = 0; }
}
function unapplyStats(result) {
  if (result === 'right') { state.stats.right = Math.max(0, state.stats.right - 1); state.stats.streak = Math.max(0, state.stats.streak - 1); }
  else { state.stats.wrong = Math.max(0, state.stats.wrong - 1); }
}
function applyMark(q, result) {
  const m = state.mastery[q.topicId] || { r: 0, w: 0 };
  if (result === 'right') m.r++; else m.w++;
  state.mastery[q.topicId] = m;
  const id = q.topicId + ':' + q.seed;
  const idx = state.revisit.findIndex(r => (r.topicId + ':' + r.seed) === id);
  if (result === 'wrong') {
    if (idx >= 0) state.revisit[idx].attempts = (state.revisit[idx].attempts || 1) + 1;
    else state.revisit.unshift({ topicId: q.topicId, seed: q.seed, level: q.difficulty, attempts: 1, added: Date.now() });
  } else if (idx >= 0) state.revisit.splice(idx, 1);
}
function unapplyMark(q, result) {
  const m = state.mastery[q.topicId];
  if (m) {
    if (result === 'right') m.r = Math.max(0, m.r - 1); else m.w = Math.max(0, m.w - 1);
    if (m.r + m.w === 0) delete state.mastery[q.topicId];
  }
  const id = q.topicId + ':' + q.seed;
  const idx = state.revisit.findIndex(r => (r.topicId + ':' + r.seed) === id);
  if (idx >= 0 && result === 'wrong') {
    if ((state.revisit[idx].attempts || 1) > 1) state.revisit[idx].attempts--;
    else state.revisit.splice(idx, 1);
  }
}
function bumpAdaptive(result) {
  if (state.view === 'test' || state.view === 'revisit') return;
  const allowed = sortedAllowedDiffs();
  if (!state.filters.adaptive || allowed.length < 2) return;
  if (result === 'right') {
    state.sessionStreak++;
    if (state.sessionStreak >= 2) { state.adaptiveStep = Math.min(allowed.length - 1, state.adaptiveStep + 1); state.sessionStreak = 0; }
  } else {
    state.sessionStreak = 0;
    state.adaptiveStep = Math.max(0, state.adaptiveStep - 1);
  }
}
function mark(result, opts) {
  const c = state.current;
  if (!c || !c.q || c.marked !== null) return;
  c.revealed = true;
  c.marked = result;
  c.auto = !!(opts && opts.auto);
  applyStats(result); applyMark(c.q, result); bumpAdaptive(result);
  save(); renderStats(); renderSidebar();
  if (state.view === 'test') { renderTest(); focusFirst('#testQuestionHost [data-act="testnext"], #testQuestionHost [data-act="endtest"]'); }
  else if (state.view === 'revisit') { renderRevisit(); focusFirst('#revisitCardHost [data-act="backlist"]'); }
  else { renderStrip(); renderControls(); renderQuestion(); focusFirst('#qcard [data-act="next"]'); }
}
function overrideMark(result) {
  const c = state.current;
  if (!c || !c.q || c.marked === null || c.marked === result) return;
  const prev = c.marked;
  unapplyStats(prev); unapplyMark(c.q, prev);
  c.marked = result; c.auto = false;
  applyStats(result); applyMark(c.q, result);
  save(); renderStats(); renderSidebar();
  if (state.view === 'test') { renderTest(); focusFirst('#testQuestionHost [data-act="testnext"], #testQuestionHost [data-act="endtest"]'); }
  else if (state.view === 'revisit') { renderRevisit(); focusFirst('#revisitCardHost [data-act="backlist"]'); }
  else { renderStrip(); renderControls(); renderQuestion(); focusFirst('#qcard [data-act="next"]'); }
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
    host.innerHTML = '<div class="empty-card"><div class="empty-ico ok">✓</div><h2>Your review list is empty</h2><p>Questions you mark as "Needs practice" are saved here. Open one again, get it right, and it comes off the list.</p><button type="button" class="btn primary" data-view="mixed-all">Start mixed practice ' + svgIcon('arrow') + '</button></div>';
    return;
  }
  let h = '<div class="review-head"><p>You have <b>' + state.revisit.length + '</b> saved question' + (state.revisit.length === 1 ? '' : 's') + '. Open one again and mark it right to remove it.</p><button type="button" class="btn ghost small danger" data-act="clear">Clear list</button></div><div class="review-list">';
  state.revisit.forEach(r => {
    let q = null;
    try { q = MC.generate(r.topicId, r.seed, r.level || 2); } catch (e) { q = null; }
    if (!q) return;
    const id = r.topicId + ':' + r.seed;
    const t = TOPIC_BY_ID[r.topicId];
    const rag = ragFor(r.topicId);
    const marks = estimateMarks(q);
    h += '<article class="review-item area-' + q.area + '"><div class="review-main"><div class="review-meta">' +
      '<span class="pill pill-topic"><i class="rag-dot rag-' + rag + '"></i>' + esc(q.topicName) + '</span>' +
      (t ? pillYear(t.year) : '') + pillArea(q.area) +
      '<span class="qstat-chip">' + marks + (marks === 1 ? ' mark' : ' marks') + '</span>' +
      '<span class="review-attempts">Needs practice' + (r.attempts > 1 ? ' after ' + r.attempts + ' attempts' : '') + '</span></div>' +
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
  try { q = MC.generate(rec.topicId, rec.seed, rec.level || 2); } catch (e) { q = null; }
  if (!q) { alert('This question could not be loaded.'); return; }
  state.current = { q, revealed: false, hinted: false, marked: null, route: 0, fromRevisit: true, typed: '', marks: estimateMarks(q) };
  renderRevisit();
  scrollTop();
}
function backToList() {
  state.current = null;
  renderRevisit();
  scrollTop();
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

// ---------- topic picker (custom set and test builder) ----------
function pickSet(mode) {
  if (mode === 'custom') { if (!state.customPick) state.customPick = new Set(state.customTopics); return state.customPick; }
  if (!state.testSel) state.testSel = new Set(TOPICS.map(t => t.id));
  return state.testSel;
}
function pickerHtml(mode) {
  const sel = pickSet(mode);
  let h = '';
  AREAS.forEach(area => {
    const ts = TOPICS.filter(t => t.area === area.id);
    const chosen = ts.filter(t => sel.has(t.id)).length;
    h += '<section class="pick-area area-' + area.id + '"><div class="pick-area-head"><span class="pick-area-name"><i class="area-dot area-' + area.id + '"></i>' + esc(area.name) + '</span><span class="pick-area-count">' + chosen + ' of ' + ts.length + ' picked</span></div><div class="pick-grid">';
    ts.forEach(t => {
      const on = sel.has(t.id), rag = ragFor(t.id);
      h += '<button type="button" class="pick-chip area-' + area.id + ' rag-' + rag + (on ? ' on' : '') + '" data-pick="' + t.id + '" data-mode="' + mode + '" aria-pressed="' + on + '">' +
        '<span class="pick-box" aria-hidden="true">' + (on ? '✓' : '') + '</span><span class="pick-name">' + esc(t.name) + '</span><span class="pick-year y' + t.year + '">' + (t.year === 1 ? 'Y1' : 'Y2') + '</span></button>';
    });
    h += '</div></section>';
  });
  return h;
}
function renderPicker(mode) {
  const host = $('#pickHost');
  const sel = pickSet(mode);
  const yearPool = TOPICS.filter(t => state.filters.years.includes(t.year));
  const selectedUsable = Array.from(sel).filter(id => { const t = TOPIC_BY_ID[id]; return t && state.filters.years.includes(t.year); }).length;
  host.innerHTML = '<div class="picker-page"><div class="picker-head"><h2>Pick your topics</h2><p>Choose as many topics as you like across Pure, Statistics and Mechanics. Your choices are saved for next time. Year and difficulty controls below apply to the practice questions.</p></div>' +
    '<div class="controls-row picker-controls">' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
    '</div>' +
    '<div class="picker-tools"><button type="button" class="btn ghost small" data-act="pickall" data-mode="custom">Select all</button><button type="button" class="btn ghost small" data-act="picknone" data-mode="custom">Clear all</button>' +
    '<span class="pick-count">' + sel.size + ' picked</span><button type="button" class="btn primary" data-act="startcustom">Practice these topics ' + svgIcon('arrow') + '</button></div>' +
    pickerHtml('custom') +
    (yearPool.length ? '' : '<p class="builder-note">Turn on at least one year above to get questions.</p>') +
    '</div>';
}
function togglePick(id, mode) {
  const sel = pickSet(mode);
  if (sel.has(id)) sel.delete(id); else sel.add(id);
  rerenderPicker(mode);
}
function pickAll(mode, on) {
  const sel = pickSet(mode);
  sel.clear();
  if (on) TOPICS.forEach(t => sel.add(t.id));
  rerenderPicker(mode);
}
function rerenderPicker(mode) {
  if (mode === 'custom') renderPicker('custom'); else renderTest();
}
function startCustom() {
  const sel = pickSet('custom');
  const usable = Array.from(sel).filter(id => TOPIC_BY_ID[id]);
  if (!usable.length) return;
  state.customTopics = usable;
  state.customEditing = false;
  state.current = null;
  save(); renderView(); scrollTop();
}

// ---------- test maker ----------
function genForTestLevel(pool, lvl, sigs) {
  let candidates = pool.filter(id => { const t = TOPIC_BY_ID[id]; return t && t.diffLevels && t.diffLevels[lvl]; });
  if (!candidates.length) candidates = pool;
  let fallback = null;
  for (let i = 0; i < 26; i++) {
    const tid = candidates.length === 1 ? candidates[0] : candidates[Math.floor(Math.random() * candidates.length)];
    let q;
    try { q = MC.generate(tid, randomSeed(), lvl); } catch (e) { continue; }
    const sig = signature(q);
    if (sigs.has(sig)) continue;
    if (!fallback) fallback = { q, sig };
    if (q.difficulty === lvl) return { q, sig };
  }
  return fallback;
}
function buildTest() {
  const sel = pickSet('test');
  const pool = TOPICS.filter(t => sel.has(t.id) && state.filters.years.includes(t.year)).map(t => t.id);
  if (!pool.length) { state.builderMsg = 'Pick at least one topic in an active year before you start.'; renderTest(); return; }
  const allowed = sortedAllowedDiffs();
  const levels = allowed.length ? allowed : [1, 2, 3];
  const items = [], sigs = new Set();
  for (let i = 0; i < state.testCount; i++) {
    const frac = i / Math.max(1, state.testCount - 1);
    const lvl = levels[Math.min(levels.length - 1, Math.floor(frac * levels.length))];
    const got = genForTestLevel(pool, lvl, sigs);
    if (!got) continue;
    sigs.add(got.sig);
    const q = got.q;
    items.push({ q, revealed: false, hinted: false, marked: null, route: 0, typed: '', marks: estimateMarks(q), auto: false, fromTest: true });
  }
  if (!items.length) { state.builderMsg = 'Could not build questions from that choice. Pick more topics and try again.'; renderTest(); return; }
  items.sort((a, b) => (a.q.difficulty - b.q.difficulty));
  state.test = { items, index: 0, finished: false };
  state.current = items[0];
  state.builderMsg = '';
  renderView(); scrollTop();
}
function renderTestBuilder() {
  const host = $('#testHost');
  const sel = pickSet('test');
  const yearTopics = TOPICS.filter(t => state.filters.years.includes(t.year));
  const usable = yearTopics.filter(t => sel.has(t.id)).length;
  const counts = [5, 10, 15, 20];
  host.innerHTML = '<div class="test-builder"><div class="test-intro"><h2>Make a test paper</h2><p>Pick topics, choose how many questions and start. Questions are ordered from easier to harder. Each question shows its estimated marks and time, using 1 minute per mark.</p></div>' +
    '<div class="controls-row builder-controls">' +
      '<div class="control-group"><span class="control-label">Questions</span><div class="chip-row">' + counts.map(c => '<button type="button" class="chip count-chip' + (state.testCount === c ? ' on' : '') + '" data-count="' + c + '" aria-pressed="' + (state.testCount === c) + '">' + c + '</button>').join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
    '</div>' +
    '<div class="picker-tools"><button type="button" class="btn ghost small" data-act="pickall" data-mode="test">Select all</button><button type="button" class="btn ghost small" data-act="picknone" data-mode="test">Clear all</button>' +
    '<span class="pick-count">' + usable + ' topic' + (usable === 1 ? '' : 's') + ' ready, ' + state.testCount + ' questions, about ' + (state.testCount * 4) + ' marks</span>' +
    '<button type="button" class="btn primary" data-act="starttest">Start test ' + svgIcon('arrow') + '</button></div>' +
    (state.builderMsg ? '<p class="builder-note warn">' + esc(state.builderMsg) + '</p>' : '') +
    pickerHtml('test') + '</div>';
}
function testScore() {
  const t = state.test;
  if (!t) return { total: 0, earned: 0, right: 0, wrong: 0, answered: 0 };
  let total = 0, earned = 0, right = 0, wrong = 0, answered = 0;
  t.items.forEach(it => {
    const m = it.marks || estimateMarks(it.q);
    total += m;
    if (it.marked === 'right') { earned += m; right++; answered++; }
    else if (it.marked === 'wrong') { wrong++; answered++; }
  });
  return { total, earned, right, wrong, answered };
}
function renderTestRunner() {
  const t = state.test;
  const host = $('#testHost');
  const item = t.items[t.index];
  state.current = item;
  const sc = testScore();
  const pct = Math.round(((t.index + 1) / t.items.length) * 100);
  host.innerHTML = '<div class="test-runner">' +
    '<div class="test-top"><div class="test-progress"><div class="test-progress-label"><strong>Question ' + (t.index + 1) + ' of ' + t.items.length + '</strong><span>' + sc.answered + ' answered</span></div>' +
    '<div class="progress-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
    '<div class="test-totals"><span class="qstat-chip">Paper: ' + sc.total + ' marks</span><span class="qstat-chip">' + estimateTime(sc.total) + '</span><span class="qstat-chip">Score so far: ' + sc.earned + '/' + sc.total + '</span>' +
    '<button type="button" class="btn ghost small" data-act="endtest">End test</button></div></div>' +
    '<div id="testQuestionHost">' + questionCardHtml(item, { test: true }) + '</div></div>';
}
function renderTestSummary() {
  const t = state.test, host = $('#testHost');
  const sc = testScore();
  const percent = sc.total ? Math.round(100 * sc.earned / sc.total) : 0;
  let list = '';
  t.items.forEach((it, i) => {
    const q = it.q, rag = ragFor(q.topicId);
    const verdict = it.marked === 'right' ? 'Right' : it.marked === 'wrong' ? 'Needs practice' : 'Not answered';
    const cls = it.marked === 'right' ? 'ok' : it.marked === 'wrong' ? 'practice' : 'skipped';
    list += '<li class="summary-item ' + cls + '"><span class="summary-num">' + (i + 1) + '</span><div class="summary-main"><div class="summary-meta"><span class="pill pill-topic"><i class="rag-dot rag-' + rag + '"></i>' + esc(q.topicName) + '</span>' + pillYear(TOPIC_BY_ID[q.topicId] ? TOPIC_BY_ID[q.topicId].year : 1) + '<span class="qstat-chip">' + it.marks + ' mark' + (it.marks === 1 ? '' : 's') + '</span></div><div class="summary-prompt">' + inline(q.prompt) + '</div></div>' +
      '<div class="summary-result"><strong>' + (it.marked === 'right' ? '+' + it.marks : '0') + '/' + it.marks + '</strong><span class="summary-verdict">' + verdict + '</span></div></li>';
  });
  host.innerHTML = '<div class="test-summary"><div class="summary-hero"><div class="summary-score"><span class="summary-pct">' + percent + '%</span><span class="summary-frac">' + sc.earned + ' out of ' + sc.total + ' marks</span></div>' +
    '<div class="summary-copy"><h2>Test complete</h2><p>You answered ' + sc.answered + ' of ' + t.items.length + ' questions. ' + sc.right + ' were right and ' + sc.wrong + ' went to your review list. The paper was worth ' + estimateTime(sc.total) + ' at 1 minute per mark.</p>' +
    '<div class="next-row"><button type="button" class="btn primary" data-act="newtest">Make another test ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-view="revisit">Open review list</button><button type="button" class="btn ghost" data-view="progress">See progress</button></div></div></div>' +
    '<ol class="summary-list">' + list + '</ol></div>';
}
function renderTest() {
  const host = $('#testHost');
  if (!state.test) { renderTestBuilder(); return; }
  if (state.test.finished) { renderTestSummary(); return; }
  renderTestRunner();
  return host;
}
function setTestCount(c) { state.testCount = Number(c) || 10; state.builderMsg = ''; renderTest(); }
function testNext() {
  const t = state.test;
  if (!t) return;
  if (t.index >= t.items.length - 1) { endTest(); return; }
  t.index++; state.current = t.items[t.index];
  renderTest(); scrollToCard();
}
function testPrev() {
  const t = state.test;
  if (!t || t.index <= 0) return;
  t.index--; state.current = t.items[t.index];
  renderTest(); scrollToCard();
}
function endTest() {
  if (!state.test) return;
  state.test.finished = true; state.current = null;
  renderView(); scrollTop();
}
function newTest() {
  state.test = null; state.current = null; state.builderMsg = '';
  renderView(); scrollTop();
}

// ---------- progress view ----------
function renderProgress() {
  const host = $('#progressHost');
  const s = state.stats, total = s.right + s.wrong, acc = total ? Math.round(100 * s.right / total) : 0;
  const practised = TOPICS.filter(t => state.mastery[t.id]);
  const counts = { green: 0, amber: 0, red: 0, new: 0 };
  TOPICS.forEach(t => counts[ragFor(t.id)]++);
  let areasHtml = '';
  AREAS.forEach(area => {
    areasHtml += '<section class="progress-area area-' + area.id + '"><div class="progress-area-head"><span class="pick-area-name"><i class="area-dot area-' + area.id + '"></i>' + esc(area.name) + '</span><span class="pick-area-count">' + TOPICS.filter(t => t.area === area.id && ragFor(t.id) === 'green').length + ' strong</span></div><div class="progress-grid">';
    TOPICS.filter(t => t.area === area.id).forEach(t => {
      const rag = ragFor(t.id), m = state.mastery[t.id] || { r: 0, w: 0 };
      areasHtml += '<button type="button" class="progress-topic rag-' + rag + '" data-view="' + t.id + '" title="Practise ' + esc(t.name) + '"><span class="progress-topic-name">' + esc(t.name) + '</span><span class="progress-topic-meta"><span class="rag-dot rag-' + rag + '"></span>' + (m.r + m.w ? m.r + ' right, ' + m.w + ' to review' : 'Not tried yet') + '</span></button>';
    });
    areasHtml += '</div></section>';
  });
  host.innerHTML = '<div class="progress-page"><div class="progress-hero"><div><h2>Your progress</h2><p>Topic colours follow your accuracy. A topic turns green after two or more questions with at least 70% right, amber when it is mixed, and red below 50%. Topics you have not tried stay plain.</p></div>' +
    '<button type="button" class="btn ghost small danger" data-act="resetprogress">Reset progress</button></div>' +
    '<div class="progress-cards">' +
      '<div class="pcard"><span class="pcard-num">' + acc + '%</span><span class="pcard-lbl">accuracy over ' + total + ' answer' + (total === 1 ? '' : 's') + '</span></div>' +
      '<div class="pcard"><span class="pcard-num">' + practised.length + '</span><span class="pcard-lbl">topics practised of ' + TOPICS.length + '</span></div>' +
      '<div class="pcard"><span class="pcard-num">' + s.best + '</span><span class="pcard-lbl">best streak</span></div>' +
      '<div class="pcard"><span class="pcard-num">' + counts.green + '</span><span class="pcard-lbl">green topics</span></div>' +
    '</div>' +
    '<div class="rag-legend"><span class="legend-item"><i class="rag-dot rag-green"></i>Green: strong</span><span class="legend-item"><i class="rag-dot rag-amber"></i>Amber: getting there</span><span class="legend-item"><i class="rag-dot rag-red"></i>Red: needs work</span><span class="legend-item"><i class="rag-dot rag-new"></i>Plain: not tried yet</span></div>' +
    areasHtml + '</div>';
}
function resetProgress() {
  if (!confirm('Reset your stats, topic colours and review list?')) return;
  state.stats = { right: 0, wrong: 0, streak: 0, best: 0 };
  state.mastery = {};
  state.revisit = [];
  save(); renderView();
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
  const pickBtn = t.closest('[data-pick]');
  if (pickBtn) { togglePick(pickBtn.getAttribute('data-pick'), pickBtn.getAttribute('data-mode')); return; }
  const diffBtn = t.closest('[data-diff]');
  if (diffBtn) { toggleDiff(diffBtn.getAttribute('data-diff')); return; }
  const yearBtn = t.closest('[data-year]');
  if (yearBtn) { toggleYear(yearBtn.getAttribute('data-year')); return; }
  const countBtn = t.closest('[data-count]');
  if (countBtn) { setTestCount(countBtn.getAttribute('data-count')); return; }
  const routeBtn = t.closest('[data-route]');
  if (routeBtn && state.current) { state.current.route = Number(routeBtn.getAttribute('data-route')) || 0; renderCurrentQuestion(); return; }
  const actBtn = t.closest('[data-act]');
  if (!actBtn) return;
  const act = actBtn.getAttribute('data-act');
  switch (act) {
    case 'hint': showHint(); break;
    case 'calc': openCalc(); break;
    case 'closecalc': closeCalc(); break;
    case 'reveal': revealCurrent(); break;
    case 'check': checkCurrent(); break;
    case 'skip': case 'next': nextQuestion(true); break;
    case 'right': mark('right'); break;
    case 'wrong': mark('wrong'); break;
    case 'override': overrideMark(actBtn.getAttribute('data-result')); break;
    case 'backlist': backToList(); break;
    case 'retry': retryReview(actBtn.getAttribute('data-id')); break;
    case 'remove': removeReview(actBtn.getAttribute('data-id')); break;
    case 'clear': clearReview(); break;
    case 'adaptive': state.filters.adaptive = !state.filters.adaptive; state.adaptiveStep = 0; state.sessionStreak = 0; save(); renderControls(); break;
    case 'editchoose': state.customEditing = true; state.customPick = new Set(state.customTopics); state.current = null; renderView(); scrollTop(); break;
    case 'pickall': pickAll(actBtn.getAttribute('data-mode'), true); break;
    case 'picknone': pickAll(actBtn.getAttribute('data-mode'), false); break;
    case 'startcustom': startCustom(); break;
    case 'starttest': buildTest(); break;
    case 'testnext': testNext(); break;
    case 'testprev': testPrev(); break;
    case 'endtest': endTest(); break;
    case 'newtest': newTest(); break;
    case 'resetprogress': resetProgress(); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t && t.id === 'sortSelect') {
    state.filters.sort = t.value; save(); renderSidebar(); renderControls();
  }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'answerInput' && state.current) state.current.typed = e.target.value;
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (document.body.classList.contains('calc-open')) { e.preventDefault(); closeCalc(); return; }
    if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeSidebar(true); }
    return;
  }
  const target = e.target;
  const tag = (target && target.tagName || '').toLowerCase();
  const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';
  if (isInput) {
    if ((target.id === 'answerInput') && e.key === 'Enter') { e.preventDefault(); checkCurrent(); }
    return;
  }
  const c = state.current;
  const inView = c && c.q && (
    (state.view === 'revisit') === !!c.fromRevisit &&
    (state.view === 'test') === !!c.fromTest &&
    (state.view !== 'revisit' && state.view !== 'test' ? (!c.fromRevisit && !c.fromTest) : true)
  );
  if (!inView) return;
  const onControl = tag === 'button' || tag === 'a' || tag === 'summary';
  if (e.key === ' ' || e.code === 'Space') {
    if (!c.revealed && !onControl) { e.preventDefault(); revealCurrent(); }
    return;
  }
  if (e.key === 'Enter' && !onControl && !c.revealed) { e.preventDefault(); revealCurrent(); return; }
  if (!c.revealed && !isInput && e.key.toLowerCase() === 'h') { e.preventDefault(); showHint(); return; }
  if (!c.revealed) return;
  const k = e.key.toLowerCase();
  if (k === '1' && c.marked === null) { e.preventDefault(); mark('right'); }
  else if ((k === '2' || k === 'x') && c.marked === null) { e.preventDefault(); mark('wrong'); }
  else if (k === 'n' && c.marked !== null) {
    e.preventDefault();
    if (state.view === 'test') { if (state.test && state.test.index >= state.test.items.length - 1) endTest(); else testNext(); }
    else if (c.fromRevisit) backToList();
    else nextQuestion(true);
  }
});
window.addEventListener('resize', () => { if (window.innerWidth > 1024 && document.body.classList.contains('nav-open')) closeSidebar(false); });

// ---------- start ----------
applyTheme();
renderView();
})();
