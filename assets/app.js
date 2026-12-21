/* main interface logic for sigmamath */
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
const EXTRA_VIEWS = { home: 1, revisit: 1, test: 1, progress: 1, custom: 1, problem: 1 };
const DIFF_NAME = { 1: 'Warm up', 2: 'Standard', 3: 'Challenge' };
const SORT_OPTIONS = [
  ['syllabus', 'Syllabus order'],
  ['az', 'A to Z'],
  ['hard', 'Hardest first'],
  ['weak', 'Needs work first'],
  ['year', 'Year 1 then Year 2'],
];

// small helpers
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function safeToken(s) { const value = String(s === undefined || s === null ? '' : s); return /^[a-z0-9_-]+$/i.test(value) ? value : ''; }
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
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4.5h5v3.2a1.8 1.8 0 1 0 3.6 0h1.4v5h-3.2a1.8 1.8 0 1 0 0 3.6V20h-5v-3.2a1.8 1.8 0 1 1-3.6 0H4.5v-5h3.2a1.8 1.8 0 1 0 0-3.6H4.5v-5h5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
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

// marks and time estimates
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

// local answer checking, used by the check answer box
const NOT_AUTO = /prove|explain|describe|sketch|translation|stretch|reflection|contradiction|counterexample|Q\.E\.D|is even|is odd|multiple|positive|negative|cannot|both|parallel|perp|independent|accept|reject|evidence|hypothesis|reject|True|False|only|none|increase|decrease|reasonable|assumption|state|write down|give a reason|comment|interpret|simulation|random|systematic|stratified|cluster|opportunity|quota|valid|invalid|claim|significan|for all|all real|what does|why|which/i;
function answerRaw(q) {
  if (q.legacy) {
    const r = (q.sol || [])[0] || {};
    return r.finTex || '';
  }
  return q.answerTex || '';
}
function checkable(q) {
  return !!(MC.AnswerCheck && MC.AnswerCheck.checkable(q));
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

// saved state
function validView(v) { return EXTRA_VIEWS[v] || MIXED[v] || (TOPIC_BY_ID[v] ? true : false); }
let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
function cleanList(arr, lo, hi) {
  return Array.isArray(arr) ? arr.map(Number).filter(n => n >= lo && n <= hi) : [];
}
const savedDiff = cleanList(saved.filters && saved.filters.diff, 1, 3);
const savedYears = cleanList(saved.filters && saved.filters.years, 1, 2);
const state = {
  view: validView(saved.view) ? saved.view : 'home',
  revisit: (Array.isArray(saved.revisit) ? saved.revisit : []).filter(r => r && TOPIC_BY_ID[r.topicId]),
  stats: {
    right: Math.max(0, Number(saved.stats && saved.stats.right) || 0),
    wrong: Math.max(0, Number(saved.stats && saved.stats.wrong) || 0),
    streak: Math.max(0, Number(saved.stats && saved.stats.streak) || 0),
    best: Math.max(0, Number(saved.stats && saved.stats.best) || 0),
  },
  mastery: (saved.mastery && typeof saved.mastery === 'object') ? saved.mastery : {},
  adaptiveMap: (saved.adaptiveMap && typeof saved.adaptiveMap === 'object') ? saved.adaptiveMap : {},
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
  adaptiveLevel: 1,
  sessionStreak: 0,
  current: null,
  test: null,
  testSel: null,
  testCount: 10,
  builderMsg: '',
  problemFormat: 'all',
  problem: null,
  sidebarOpen: saved.sidebarOpen === undefined ? true : !!saved.sidebarOpen,
  sidebarWidth: Math.max(210, Math.min(440, Number(saved.sidebarWidth) || 292)),
};
if (state.view === 'custom') state.customEditing = !state.customTopics.length;
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({
      view: state.view, revisit: state.revisit, stats: state.stats, theme: state.theme,
      mastery: state.mastery, adaptiveMap: state.adaptiveMap, filters: state.filters, customTopics: state.customTopics,
      sidebarOpen: state.sidebarOpen, sidebarWidth: state.sidebarWidth,
    }));
  } catch (e) { /* storage can be blocked by the browser */ }
}

// pre sample each topic at every level so we know what works and the avg difficulty
TOPICS.forEach(t => {
  let sum = 0, n = 0; const levels = {};
  for (let lvl = 1; lvl <= 3; lvl++) {
    for (let i = 1; i <= 4; i++) {
      try {
        const q = MC.generate(t.id, ((i * 2654435761) + lvl * 7919) >>> 0, lvl);
        const d = Math.max(1, Math.min(3, Number(q.difficulty) || lvl));
        sum += d; n++; levels[lvl] = true;
      } catch (err) { /* bad seed, just skip it */ }
    }
  }
  t.avgDifficulty = n ? sum / n : 2;
  t.diffLevels = levels;
});

// topic pools and question generation
function sortedAllowedDiffs() { return [1, 2, 3].filter(d => state.filters.diff.includes(d)); }
function nearestAllowed(level, allowed) {
  let best = allowed[0], gap = 9;
  allowed.forEach(d => { const g = Math.abs(d - level); if (g < gap) { gap = g; best = d; } });
  return best;
}
function targetDifficulty() {
  const allowed = sortedAllowedDiffs();
  if (!allowed.length) return null;
  if (!state.filters.adaptive) return null;
  return allowed.includes(state.adaptiveLevel) ? state.adaptiveLevel : nearestAllowed(state.adaptiveLevel, allowed);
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
function newCurrentState(q, extra) {
  return Object.assign({
    q: q, revealed: false, hintLevel: 0, marked: null, route: 0, stage: 0, adaptiveMove: '',
    exampleOpen: false, example: null, fromRevisit: false, typed: '', marks: estimateMarks(q),
  }, extra || {});
}
function generateFromPool(pool, avoidSig) {
  if (!pool.length) return null;
  const allowed = sortedAllowedDiffs();
  const adaptive = state.filters.adaptive;
  const target = targetDifficulty();
  // try the wanted level first, then the rest of the allowed ones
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
  // last resort, grab anything allowed from the pool
  for (let i = 0; i < 12 && !fallback; i++) {
    const tid = pool[Math.floor(Math.random() * pool.length)];
    const lvl = order[Math.min(order.length - 1, Math.floor(Math.random() * order.length))];
    try { const q = MC.generate(tid, randomSeed(), lvl); if (!allowed.length || allowed.includes(q.difficulty)) fallback = q; }
    catch (e) { lastErr = e; }
  }
  if (!fallback && lastErr) console.error('Question generation failed', lastErr);
  return fallback;
}
const LOAD_TIPS = [
  'Why was the equal sign so humble? It knew it was not greater or less than anyone else.',
  'Why do plants hate maths? Because it gives them square roots.',
  'What do you call a number that cannot sit still? A roamin numeral.',
  'Why did the two fours skip lunch? They already ate one eight.',
  'Why was the fraction worried about meeting the decimal? It was not sure it would be exact.',
  'Parallel lines have so much in common. It is a shame they never meet.',
  'Zero said to eight: nice belt.',
  'What is a maths teacher favourite dessert? Pi.',
  'Why did the negative number feel left out? It was told it was not real.',
  'A statistician is someone who is good with numbers but lacks the personality to be an accountant.',
];
// adaptive progression: start from past accuracy, then step up or down with each answer
function poolAccuracy(view) {
  let r = 0, w = 0;
  poolFor(view).forEach(id => { const m = state.mastery[id]; if (m) { r += Number(m.r) || 0; w += Number(m.w) || 0; } });
  return { r: r, w: w, n: r + w, acc: (r + w) ? r / (r + w) : 0 };
}
function recommendedLevel(view) {
  if (view === 'revisit' || view === 'test' || view === 'progress' || view === 'home' || view === 'problem') return 1;
  const m = poolAccuracy(view);
  if (m.n >= 8 && m.acc >= 0.85) return 3;
  if (m.n >= 4 && m.acc >= 0.7) return 2;
  return 1;
}
function loadAdaptiveForView(view) {
  const rec = state.adaptiveMap[view];
  const savedLevel = rec && [1, 2, 3].includes(Number(rec.level)) ? Number(rec.level) : null;
  state.adaptiveLevel = savedLevel || recommendedLevel(view);
  state.sessionStreak = savedLevel ? Math.max(0, Math.min(1, Number(rec.streak) || 0)) : 0;
}
function saveAdaptiveForView() {
  const view = state.view;
  if (!view || view === 'test' || view === 'revisit' || view === 'progress' || view === 'home' || view === 'problem') return;
  state.adaptiveMap[view] = { level: state.adaptiveLevel, streak: state.sessionStreak };
}
function loadingHtml(label) {
  const tip = LOAD_TIPS[Math.floor(Math.random() * LOAD_TIPS.length)];
  return '<div class="loading-card" role="status" aria-live="polite"><div class="loading-sigma" aria-hidden="true">∑</div><div class="loading-copy"><strong>' + esc(label || 'Making your next question...') + '</strong><span class="loading-tip">Maths tip while you wait: ' + esc(tip) + '</span></div><div class="loading-dots" aria-hidden="true"><i></i><i></i><i></i></div></div>';
}
let loadToken = 0;
function nextQuestion(scroll) {
  if (state.view === 'test') return;
  const token = ++loadToken;
  const prev = state.current && state.current.q && !state.current.fromRevisit ? signature(state.current.q) : null;
  state.current = null;
  const host = $('#questionHost');
  if (host) host.innerHTML = loadingHtml();
  setTimeout(() => {
    if (token !== loadToken) return;
    const q = generateFromPool(poolFor(state.view), prev);
    state.current = q ? newCurrentState(q) : null;
    renderQuestion();
    if (scroll) scrollToCard();
  }, 320);
}
function scrollToCard() {
  const el = state.view === 'test' ? $('#testQuestionHost') : (state.view === 'revisit' && state.current && state.current.fromRevisit ? $('#revisitCardHost') : ($('#qcard') || $('#view')));
  if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const y = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
function scrollTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }
let announceTimer = 0;
function announce(message) {
  const el = $('#srAnnounce');
  if (!el || !message) return;
  el.textContent = '';
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { el.textContent = message; }, 40);
}

// page shell rendering
function viewInfo() {
  const v = state.view;
  if (v === 'home') return { crumb: 'Quickfire revision', title: 'Home' };
  if (v === 'problem') return { crumb: 'Mixed thinking', title: 'Problem solving' };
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
  document.title = info.title + ' / SigmaMath';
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
  const active = state.view === view;
  return '<button class="side-link side-main' + (active ? ' active' : '') + '" data-view="' + view + '"' + (active ? ' aria-current="page"' : '') + '><span class="side-ico">' + svgIcon(icon) + '</span><span class="side-name">' + name + '</span>' + (extra || '') + '</button>';
}
function renderSidebar() {
  let h = '<div class="side-block">';
  h += sideMain('home', 'home', 'Home', '');
  h += sideMain('mixed-all', 'shuffle', 'Mixed practice', '<span class="side-tag">' + TOPICS.length + '</span>');
  h += sideMain('custom', 'grid', 'Topic mix', state.customTopics.length ? '<span class="side-tag">' + state.customTopics.length + '</span>' : '');
  h += sideMain('test', 'pen', 'Test maker', '');
  h += sideMain('problem', 'puzzle', 'Problem solving', '');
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
  const token = safeToken(area);
  return '<span class="pill pill-area area-' + token + '"><i class="area-dot area-' + token + '"></i>' + esc(label || (AREA_BY_ID[area] || {}).name || area) + '</span>';
}
function pillYear(year) { const token = safeToken(year); return '<span class="pill pill-year y' + token + '">' + esc(MC.YEAR_LABEL[year] || year) + '</span>'; }
function pillRag(rag) { const token = safeToken(rag); return '<span class="pill pill-rag rag-' + token + '"><i class="rag-dot rag-' + token + '"></i>' + esc(ragLabel(rag)) + '</span>'; }
function renderStrip() {
  const head = $('#topicHead'), v = state.view;
  if (!(MIXED[v] || TOPIC_BY_ID[v] || v === 'custom')) { head.hidden = true; head.innerHTML = ''; return; }
  const tone = currentStripTone();
  let glyph = areaGlyph(tone), title = '', blurb = '', tags = '', badges = '', titleRag = '';
  if (v === 'mixed-all') {
    title = 'Mixed practice';
    blurb = 'One question at a time from every Pure, Statistics and Mechanics topic. Work it out, check your answer, then reveal the full working. Warm up, standard and challenge questions across the whole course.';
    tags = '<span class="strip-tag strip-tag-free"><b>100% free</b></span><span class="strip-tag">No paywalls</span><span class="strip-tag">No ads</span><span class="strip-tag">Open source</span>' +
      '<span class="strip-tag"><b>' + TOPICS.length + '</b> topics</span>' + AREAS.map(a => '<span class="strip-tag"><i class="area-dot area-' + safeToken(a.id) + '"></i>' + esc(a.name) + ' <b>' + TOPICS.filter(t => t.area === a.id).length + '</b></span>').join('');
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
    tags = '<span class="strip-tag">Spec ' + esc(t.specCode || '') + '</span><span class="strip-tag">' + esc(t.group) + '</span><span class="strip-tag">Worked solution</span><span class="strip-tag">Hints</span>';
  }
  head.className = 'topic-strip tone-' + safeToken(tone);
  head.hidden = false;
  head.innerHTML = '<div class="strip-glyph tone-' + safeToken(tone) + '" aria-hidden="true">' + glyph + '</div>' +
    '<div class="strip-body"><div class="strip-top"><h2 class="strip-title' + (titleRag ? ' rag-' + safeToken(titleRag) : '') + '">' + esc(title) + '</h2>' + badges + '</div>' +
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
  let stepInfo = '';
  if (state.filters.adaptive && allowed.length === 1) {
    stepInfo = '<div class="step-info"><span class="step-meter">Level ' + DIFF_NAME[allowed[0]] + ' <b>only level ticked</b></span><span class="step-clue">Tick another difficulty above so Step up can move you between levels.</span></div>';
  } else if (state.filters.adaptive && target) {
    const idx = Math.max(0, allowed.indexOf(target));
    const nextLvl = idx < allowed.length - 1 ? allowed[idx + 1] : null;
    const dots = '<span class="level-track" aria-hidden="true">' + allowed.map((d, i) => '<i class="' + (i < idx ? 'done' : i === idx ? 'now' : '') + '"></i>').join('') + '</span>';
    let clue;
    if (!nextLvl) clue = 'You are at your highest selected level. A wrong answer steps back down for practice.';
    else if (state.sessionStreak >= 1) clue = 'One more right answer in a row moves you up to ' + DIFF_NAME[nextLvl] + '.';
    else clue = 'Two right answers in a row moves you up to ' + DIFF_NAME[nextLvl] + '. A wrong answer steps down.';
    stepInfo = '<div class="step-info"><span class="step-meter">' + dots + 'Level ' + DIFF_NAME[target] + ' <b>' + (idx + 1) + ' of ' + allowed.length + '</b></span><span class="step-clue">' + clue + '</span></div>';
  }
  host.innerHTML =
    '<div class="controls-row">' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Pace</span><div class="chip-row"><button type="button" class="chip adaptive-chip' + (state.filters.adaptive ? ' on' : '') + '" data-act="adaptive" aria-pressed="' + !!state.filters.adaptive + '">' + (state.filters.adaptive ? 'Step up on' : 'Step up off') + '</button></div></div>' +
      '<div class="control-group sort-group"><label class="control-label" for="sortSelect">Sort topics</label><select id="sortSelect" class="sort-select">' + SORT_OPTIONS.map(o => '<option value="' + o[0] + '"' + (state.filters.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
    '</div>' + (stepInfo || (state.filters.adaptive ? '' : '<p class="controls-note">Step up is off, so questions use every difficulty you have ticked.</p>'));
}
function toggleDiff(d) {
  d = Number(d);
  const cur = state.filters.diff.slice();
  const idx = cur.indexOf(d);
  if (idx >= 0) { if (cur.length === 1) return; cur.splice(idx, 1); } else cur.push(d);
  state.filters.diff = cur.sort();
  const allowed = sortedAllowedDiffs();
  if (!allowed.includes(state.adaptiveLevel)) state.adaptiveLevel = nearestAllowed(state.adaptiveLevel, allowed);
  state.sessionStreak = 0;
  saveAdaptiveForView();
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
  // get a new question if the old one no longer fits the filters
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
  const practice = $('#practice'), revisit = $('#revisit'), testHost = $('#testHost'), pickHost = $('#pickHost'), progressHost = $('#progressHost'), homeHost = $('#homeHost'), problemHost = $('#problemHost');
  [practice, revisit, testHost, pickHost, progressHost, homeHost, problemHost].forEach(el => { if (el) el.hidden = true; });
  if (state.view === 'home') {
    homeHost.hidden = false; renderHome(); return;
  }
  if (state.view === 'revisit') {
    revisit.hidden = false; renderRevisit(); return;
  }
  if (state.view === 'test') {
    testHost.hidden = false; renderTest(); return;
  }
  if (state.view === 'progress') {
    progressHost.hidden = false; renderProgress(); return;
  }
  if (state.view === 'problem') {
    problemHost.hidden = false; renderProblem(); return;
  }
  if (state.view === 'custom' && (state.customEditing || !state.customTopics.length)) {
    pickHost.hidden = false; renderPicker('custom'); return;
  }
  practice.hidden = false;
  renderStrip(); renderControls();
  const pool = poolFor(state.view);
  const keep = state.current && state.current.q && !state.current.fromRevisit && !state.current.fromTest && pool.includes(state.current.q.topicId);
  if (!keep) { nextQuestion(false); } else renderQuestion();
}
function selectView(view) {
  if (!validView(view)) return;
  if (view === 'custom') {
    state.customEditing = true;
    if (!state.customPick) state.customPick = new Set(state.customTopics);
  }
  loadToken++; probToken++;
  state.view = view; state.current = null;
  loadAdaptiveForView(view);
  if (view === 'problem') state.problem = null;
  save(); closeOverlay();
  renderView(); scrollTop();
}
function closeOverlay() {
  document.body.classList.remove('nav-open');
  $('#sidebar').classList.remove('open');
  $('#scrim').hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
}

// question card rendering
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
function altAnswerHtml(q) {
  const list = (q.altAnswers || []).filter(Boolean);
  if (!list.length) return '';
  return '<div class="alt-answers"><span class="alt-label">Also accepted in unsimplified form:</span> ' + list.map(t => '<span class="alt-tex">' + K(t, false) + '</span>').join(' ') + '</div>';
}
const ALIGNED_DOUBLE_BS = String.fromCharCode(92, 92);
function splitAlignedRows(aligned) {
  const s = String(aligned || '');
  const open = String.fromCharCode(92) + 'begin{aligned}';
  const close = String.fromCharCode(92) + 'end{aligned}';
  if (!s.startsWith(open) || !s.endsWith(close)) return [s];
  const body = s.slice(open.length, s.length - close.length);
  const rows = body.split(ALIGNED_DOUBLE_BS).map(x => {
    x = x.trim();
    if (x.charAt(0) === '[') { const j = x.indexOf(']'); if (j > 0) x = x.slice(j + 1).trim(); }
    return x;
  }).filter(Boolean);
  if (rows.length <= 2) return [s];
  const stages = [];
  for (let i = 0; i < rows.length; i += 3) stages.push(open + rows.slice(i, i + 3).join(' ' + ALIGNED_DOUBLE_BS + '[6pt] ') + close);
  return stages;
}
function renderLegacyTemplateSetup(t) {
  const b = t.main || {};
  let h = '';
  (b.before || []).forEach(x => { h += '<div class="mline">' + K(x, true) + '</div>'; });
  if (b.title) h += '<div class="rule-title">' + esc(b.title) + '</div>';
  if (b.head) h += '<div class="mline">' + K(b.head + (b.let ? ', \\quad \\text{Let } ' + b.let : ''), true) + '</div>';
  else if (b.let) h += '<div class="mline">' + K('\\text{Let } ' + b.let, true) + '</div>';
  (b.after || []).forEach(x => { h += '<div class="mline">' + K(x, true) + '</div>'; });
  return h;
}
function renderLegacyTemplateWork(t) {
  const two = t.sides && t.sides.length > 0;
  let h = '<div class="work' + (two ? ' two' : '') + '"><div class="col col-main"><div class="mline">' + K(t.main.aligned, true) + '</div></div>';
  if (two) {
    h += '<div class="col col-side"><p class="sidehead">Side working for each red box</p>' + t.sides.map(sd =>
      '<details class="side" open><summary>Working for ' + K(sd.summary, false) + '</summary>' + renderLegacyBlock(sd) + '</details>').join('') + '</div>';
  }
  return h + '</div>';
}
function legacyStageModel(r) {
  if (r.inverse) {
    const inv = r.inverse;
    return { kind: 'blocks', stages: [
      '<div class="part"><span class="pnum">1</span><div class="pbody">' + (inv.setup || []).map(t => '<div class="mline">' + K(t, true) + '</div>').join('') + '</div></div>',
      '<div class="part"><span class="pnum">2</span><div class="pbody"><div class="mline inv">' + K(inv.aligned, true) + '</div><div class="rnote">' + (inv.noteLines || []).map(l => '<div>' + K(l, false) + '</div>').join('') + '</div></div></div>',
    ] };
  }
  if (r.implicit) {
    const stages = splitAlignedRows(r.implicit.aligned).map((chunk, i) =>
      (i === 0 ? '<div class="legacy-note">Differentiate both sides with respect to x, then collect the terms with dy/dx on one side.</div>' : '') +
      '<div class="mline imp">' + K(chunk, true) + '</div>');
    return { kind: 'blocks', stages: stages };
  }
  if (r.template) return { kind: 'blocks', stages: [renderLegacyTemplateSetup(r.template), renderLegacyTemplateWork(r.template)] };
  return { kind: 'steps', stages: r.steps || [] };
}
function solutionModel(c) {
  const q = c.q;
  if (q.legacy) {
    const sol = q.sol || [];
    let ri = Number(c.route) || 0;
    if (!sol[ri]) ri = 0;
    const r = sol[ri] || {};
    const lm = legacyStageModel(r);
    const badge = r.template ? 'Highlighted method' : r.inverse ? 'Full reasoning' : 'Step by step';
    return { legacy: true, ri: ri, r: r, kind: lm.kind, stages: lm.stages, answerTex: '\\frac{dy}{dx} = ' + (r.finTex || ''), badge: badge, routes: sol.length > 1 ? sol : null };
  }
  return { legacy: false, kind: 'steps', stages: q.steps || [], answerTex: q.answerTex || '', badge: 'Step by step', routes: null };
}
function legacyStageCount(r) {
  if (!r) return 0;
  if (r.inverse) return 2;
  if (r.implicit) return splitAlignedRows(r.implicit.aligned).length;
  if (r.template) return 2;
  return (r.steps || []).length;
}
function solutionStepCount(q, route) {
  if (q.legacy) {
    const sol = q.sol || [];
    let ri = Number(route) || 0;
    if (!sol[ri]) ri = 0;
    return legacyStageCount(sol[ri]);
  }
  return (q.steps || []).length;
}
function solutionDone(c, model) {
  if (!c || !c.q) return true;
  if (c.marked !== null) return true;
  const total = model ? model.stages.length : solutionStepCount(c.q, c.route);
  return (Number(c.stage) || 0) >= total;
}
function solutionHtml(c, opts) {
  const q = c.q;
  const m = (opts && opts.model) || solutionModel(c);
  const total = m.stages.length;
  const full = !!(opts && opts.full) || total === 0;
  const cap = full || c.marked !== null ? total : (Number(c.stage) || 0);
  const shown = Math.max(0, Math.min(total, cap));
  const done = full || shown >= total;
  let h = '';
  if (done) {
    h += '<section class="answer-panel" aria-label="Answer"><div class="ans-label">Answer</div><div class="answer">' + K(m.answerTex, true) + '</div>' + (m.legacy ? '' : altAnswerHtml(q)) + '</section>';
  }
  const badge = !done && m.badge === 'Step by step' ? 'Step ' + (shown + 1) + ' of ' + total : m.badge;
  h += '<section class="solution' + (done ? '' : ' stepping') + '" aria-label="Worked solution"><div class="sol-head"><h2>Worked solution</h2><span class="sol-badge">' + esc(badge) + '</span></div>';
  if (m.routes && m.routes.length > 1) {
    h += '<div class="routes" role="tablist" aria-label="Method">' + m.routes.map((rt, j) =>
      '<button type="button" role="tab" data-route="' + j + '" aria-selected="' + (j === m.ri) + '">' + esc(ROUTE_NAME[rt.route] || rt.route) + '</button>').join('') + '</div>';
  }
  if (shown > 0) {
    if (m.kind === 'steps') h += '<ol class="steps">' + m.stages.slice(0, shown).map(stepLi).join('') + '</ol>';
    else h += '<div class="stage-blocks">' + m.stages.slice(0, shown).join('') + '</div>';
  } else if (!done) {
    h += '<div class="step-intro"><strong>' + (total === 1 ? 'This solution has one step.' : 'This solution has ' + total + ' steps.') + '</strong><span>Reveal one stage at a time. Try the next bit yourself before you open it.</span></div>';
  }
  if (!done) {
    const dots = '<span class="step-dots" aria-hidden="true">' + m.stages.map((_, i) => '<i class="' + (i < shown ? 'on' : i === shown ? 'now' : '') + '"></i>').join('') + '</span>';
    h += '<div class="step-controls">' +
      '<div class="step-controls-copy">' + dots + '<span class="step-count">' + shown + ' of ' + total + ' step' + (total === 1 ? '' : 's') + ' shown</span><span class="step-tip">' + (shown === 0 ? 'Start with the first stage when you are ready.' : 'Try the next stage yourself before you reveal it.') + '</span></div>' +
      '<div class="step-controls-btns"><button type="button" class="btn primary" data-act="nextstep" title="Reveal the next stage. Key: S">' + (shown === 0 ? 'Show first step' : 'Show next step') + ' ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="allsteps" title="Reveal every step and the final answer. Key: A">Show full solution</button></div></div>';
  }
  if (done && !m.legacy && q.solutionGraph && q.solutionGraph !== q.questionGraph) h += graphFig(q.solutionGraph, 'Graph');
  h += '</section>';
  return h;
}
function markHtml(c, isTest) {
  if (c.marked === null) {
    return '<div class="mark-panel"><div class="mark-copy"><strong>Did you get it right?</strong><span>Compare your answer and working with the solution above, then mark yourself honestly.</span></div>' +
      '<div class="mark-actions"><button type="button" class="btn good" data-act="right">Yes, got it right <kbd>1</kbd></button><button type="button" class="btn practice" data-act="wrong">No, needs practice <kbd>2</kbd></button></div></div>';
  }
  let title, text, cls;
  if (c.marked === 'right') {
    cls = 'ok';
    if (c.fromRevisit) { title = 'Removed from your review list.'; text = 'You got this one right. It is no longer saved for review.'; }
    else if (isTest) { title = 'Marked right.'; text = 'Full marks for this question.'; }
    else { title = 'Marked right.'; text = 'Your streak is now ' + state.stats.streak + '.'; }
  } else {
    cls = 'practice';
    if (c.fromRevisit) {
      const rec = state.revisit.find(r => r.topicId === c.q.topicId && r.seed === c.q.seed);
      title = 'Still on your review list.'; text = 'Marked as needs practice' + (rec && rec.attempts > 1 ? ' (' + rec.attempts + ' attempts so far)' : '') + '. Give it another go soon.';
    }
    else if (isTest) { title = 'Marked as needs practice.'; text = 'No marks for this question. You can try it again later.'; }
    else { title = 'Saved for review.'; text = 'This question is now in your review list, so you can try it again later.'; }
    if (c.adaptiveMove === 'down' && targetDifficulty()) text += ' You stepped back to ' + DIFF_NAME[targetDifficulty()] + ' for extra practice.';
  }
  if (c.marked === 'right' && c.adaptiveMove === 'up' && targetDifficulty()) text += ' Step up: your next questions move to ' + DIFF_NAME[targetDifficulty()] + '.';
  const icon = c.marked === 'right' ? '✓' : '↻';
  let btns = '';
  if (isTest) {
    const t = state.test, last = !t.infinite && t.index >= t.items.length - 1;
    if (t.index > 0) btns += '<button type="button" class="btn ghost" data-act="testprev">Previous</button>';
    btns += last ? '<button type="button" class="btn primary" data-act="endtest">Finish test ' + svgIcon('arrow') + '</button>' : '<button type="button" class="btn primary" data-act="testnext">Next question ' + svgIcon('arrow') + '</button>';
  } else if (c.fromRevisit) {
    btns += '<button type="button" class="btn primary" data-act="backlist">Back to review list</button>';
  } else {
    btns += '<button type="button" class="btn primary" data-act="next">Next question <kbd>N</kbd></button>';
  }
  let mistake = '';
  if (c.marked === 'wrong') {
    const prior = resultShowsMistake(c.checkResult) ? c.checkResult : null;
    mistake = mistakeBoxHtml(c.q, prior, true);
  }
  return '<div class="mark-panel marked">' +
    '<div class="status ' + cls + '"><span class="status-ico" aria-hidden="true">' + icon + '</span><div class="status-copy"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div>' +
    mistake +
    '<div class="next-row">' + btns + '</div></div>';
}
function resultShowsMistake(res) {
  if (!res) return false;
  if (res.status === 'wrong' || res.status === 'close' || res.status === 'incomplete') return true;
  if (res.status === 'partial') return Array.isArray(res.details) && res.details.some(d => d.status === 'wrong' || d.status === 'partial');
  return false;
}
function topicTrap(q) {
  return (q && q.misconception) || (q && MC.TOPIC_MISCONCEPTIONS && MC.TOPIC_MISCONCEPTIONS[q.topicId]) || 'A common slip is to rush the last line. Compare each line of your working with the steps in the solution.';
}
function mistakeExplanation(q, result, selfMarked) {
  const status = result && result.status;
  const details = (result && Array.isArray(result.details)) ? result.details : [];
  const reasons = details.map(d => d.reason).filter(Boolean);
  const missing = details.some(d => d.status === 'empty' || d.status === 'incomplete' || d.missing);
  let title = 'Likely misunderstanding', lead = '', fix = '';
  if (reasons.includes('sign')) {
    title = 'Sign slip';
    lead = 'The size of your answer is close, but the sign does not match. A sign error usually comes from the order of a subtraction, or from choosing the wrong positive direction.';
    fix = 'Check every substitution with its sign. For motion, fix one positive direction at the start and keep it for every value.';
  } else if (reasons.includes('value') || status === 'close') {
    title = 'Rounding or arithmetic slip';
    lead = 'Your value is close, but not close enough. Small errors often come from rounding in the middle of the working.';
    fix = 'Keep full accuracy until the final line, then round to the precision the question asks for. Check the arithmetic on the last step.';
  } else if (missing || reasons.includes('solutions') || status === 'incomplete') {
    title = 'Incomplete answer';
    lead = 'You have part of the answer, but some values or parts are missing. This often happens when a quadratic or a trig equation has more than one solution.';
    fix = 'Re-read the question and count how many answers it needs. Check for extra roots, extra values in the range and every part of a multi-part question.';
  } else if (reasons.includes('extra')) {
    title = 'Extra value';
    lead = 'You gave more values than the question needs. One of them probably comes from a step that does not apply, or from a root outside the range.';
    fix = 'Substitute each value back into the original question. Remove any value that does not fit the range, the domain or the context.';
  } else if (status === 'partial') {
    title = 'Partly right';
    lead = 'Some parts match, but something in your method or final answer is still wrong. Check each part separately so a slip in one part does not hide the rest.';
    fix = 'Compare your working with the first line of the solution, then check the next line. Mark each part of your answer against the question.';
  } else if (selfMarked) {
    title = 'Compare your method';
    lead = 'Your answer did not match. Do not just change the final line. Find the first line where your working differs from the solution.';
    fix = 'Read the first step of the worked solution, cover the rest, and try that step again on your own.';
  } else {
    title = 'Likely misunderstanding';
    lead = 'Your answer does not match yet. Start by checking the setup: the values you wrote down, the formula you chose and the sign of each term.';
    fix = 'Compare your first line with the first step of the worked solution. Fix the earliest difference before you redo the rest.';
  }
  return { title: title, lead: lead, trap: topicTrap(q), fix: fix };
}
function mistakeBoxHtml(q, result, selfMarked) {
  const ex = mistakeExplanation(q, result, selfMarked);
  return '<div class="mistake-box" role="note" tabindex="-1"><div class="mistake-head"><span class="mistake-tag">Explain my mistake</span><span class="mistake-kind">' + esc(ex.title) + '</span></div>' +
    '<p class="mistake-lead">' + esc(ex.lead) + '</p>' +
    '<p class="mistake-trap"><strong>Common trap in ' + esc(q.topicName || 'this topic') + ':</strong> ' + inline(ex.trap) + '</p>' +
    '<p class="mistake-fix"><strong>How to fix it:</strong> ' + esc(ex.fix) + '</p></div>';
}
function hintLevels(q) {
  const gentle = String(q.hint || '').trim() || 'Re-read the question and write down what you need to find.';
  let strong = String(q.hintStrong || '').trim();
  if (!strong) {
    const first = (Array.isArray(q.steps) ? q.steps : [])[0];
    const lead = first && first.lead ? String(first.lead).trim() : '';
    const weakLead = /^(pattern|model answer|here|this|write down|state|identify|look for|recall|note|in this|let\b)/i.test(lead) || lead.length < 12;
    if (lead && !weakLead) strong = 'Start with this step: ' + lead.replace(/[.\s]+$/, '') + '. Use the values from the question and check each line.';
    else if (q.legacy) strong = 'Look at the structure of the expression. Write down the rule you need, then apply it to each part in turn.';
    else strong = 'Break the problem into small steps. Write down what you know, substitute carefully, then check the units and rounding.';
  }
  return { gentle: gentle, strong: strong };
}
function promptSkeleton(q) {
  let s = String(q && q.prompt || '').toLowerCase();
  s = s.replace(/\$[^$]*\$/g, ' # ');
  s = s.replace(/\d+(?:\.\d+)?/g, '#');
  return s.replace(/[^a-z#]+/g, ' ').trim();
}
function skeletonSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 2;
  const A = new Set(a.split(' ').filter(Boolean)), B = new Set(b.split(' ').filter(Boolean));
  if (!A.size || !B.size) return 0;
  let hits = 0;
  A.forEach(w => { if (B.has(w)) hits++; });
  return hits / Math.max(1, A.size + B.size - hits);
}
function buildExample(q) {
  if (!q || !q.topicId) return null;
  const lvl = q.difficulty || 2;
  const sig = signature(q);
  const base = Number(q.seed) || 0;
  const targetSkel = promptSkeleton(q);
  const targetType = q.legacy && q.item ? q.item.type : '';
  let best = null, bestScore = -1;
  for (let i = 1; i <= 24; i++) {
    const seed = ((base + Math.imul(i, 2654435761)) >>> 0) || i;
    let ex = null;
    try { ex = MC.generate(q.topicId, seed, lvl); } catch (e) { ex = null; }
    if (!ex || signature(ex) === sig) continue;
    if (q.legacy) {
      if (!ex.legacy) continue;
      if (targetType && ex.item && ex.item.type === targetType) return ex;
      if (!best) best = ex;
      continue;
    }
    if (!ex.steps || !ex.steps.length) continue;
    const score = skeletonSimilarity(targetSkel, promptSkeleton(ex));
    if (score >= 2) return ex;
    if (score > bestScore) { best = ex; bestScore = score; }
  }
  return best;
}
function workedExampleHtml(c) {
  if (!c.exampleOpen) return '';
  if (!c.example) c.example = buildExample(c.q);
  const ex = c.example;
  if (!ex) return '<div class="example-box" role="note"><div class="example-head"><span class="example-tag">Worked example</span><button type="button" class="btn ghost small" data-act="example">Hide example</button></div><p class="example-missing">A similar example is not available for this question. Press Hint for a nudge instead.</p></div>';
  let h = '<div class="example-box" role="note"><div class="example-head"><div><span class="example-tag">Worked example</span><span class="example-sub">A similar question, fully solved, so you can see the method before you try yours.</span></div><button type="button" class="btn ghost small" data-act="example">Hide example</button></div>';
  h += '<div class="example-q"><span class="example-label">Example question</span><p class="qprompt solo">' + inline(ex.prompt) + '</p>' + (ex.tex ? '<div class="qplate">' + K(ex.tex, true) + '</div>' : '') + (ex.questionGraph ? graphFig(ex.questionGraph, 'Diagram') : '') + '</div>';
  h += '<div class="example-solution">' + solutionHtml({ q: ex, route: 0, marked: null }, { full: true }) + '</div></div>';
  return h;
}
function hintFormulaHtml(q) {
  const list = Array.isArray(q.formula) ? q.formula : (q.formula ? [q.formula] : []);
  const clean = list.filter(Boolean);
  if (!clean.length) return '';
  return '<div class="hint-formulas"><span class="hint-formula-tag">Formula</span><div class="hint-formula-list">' +
    clean.map(f => '<div class="hint-formula">' + K(f, true) + '</div>').join('') + '</div></div>';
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
  const last = isTest && state.test ? (!state.test.infinite && idx >= state.test.items.length - 1) : false;
  let h = '<article class="qcard area-' + area + ' y' + year + '" id="qcard" data-glyph="' + esc(areaGlyph(area)) + '">';
  h += '<div class="qcard-head"><div class="qmeta">' +
    '<span class="pill pill-topic" title="Topic rating: ' + ragLabel(rag) + '"><i class="rag-dot rag-' + rag + '"></i>' + esc(q.topicName) + '</span>' +
    (q.specCode ? '<span class="pill pill-spec" title="' + esc(q.specTitle || '') + '">Spec ' + esc(q.specCode) + '</span>' : '') +
    pillYear(year) + pillArea(area) +
    '<span class="qstat-chip marks-chip" title="Estimated marks for this question">' + marks + (marks === 1 ? ' mark' : ' marks') + '</span>' +
    '<span class="qstat-chip time-chip" title="Estimated time: 1 minute per mark">' + estimateTime(marks) + '</span>' +
    (q.needsCalc ? '' : '<span class="qstat-chip nocalc-chip">No calculator<span class="info-tip" tabindex="0" role="note" aria-label="About non-calculator questions" data-tip="A Level maths allows calculators for all papers, but you should be able to solve this question without one, giving answers in exact form when appropriate.">i</span></span>') +
    diffDots(q.difficulty) + '<span class="qcode" title="Question code">' + esc(q.code) + '</span>' +
    '</div><div class="qhead-tools"><span class="quickfire-tag">' + svgIcon('bolt') + (isTest ? 'Test' : 'Quickfire') + '</span>' +
    (q.needsCalc ? '<button type="button" class="calc-open-btn" data-act="calc" aria-label="Open the NumWorks calculator" title="Open calculator">' + svgIcon('calc') + '<span>Calculator</span></button>' : '') +
    reportBtnHtml() +
    '</div></div>';
  const noMath = !q.tex && !q.questionGraph;
  h += '<p class="qprompt' + (noMath ? ' solo' : '') + '">' + inline(q.prompt) + '</p>';
  if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  if (q.questionGraph) h += graphFig(q.questionGraph, 'Diagram');
  const hintLv = Number(c.hintLevel) || 0;
  if (!c.revealed) h += workedExampleHtml(c);
  if (!c.revealed && hintLv > 0) {
    const hl = hintLevels(q);
    h += '<div class="hint-box" role="note"><div class="hint-head"><span class="hint-tag">Hint 1 · Gentle nudge</span><span class="hint-step">1 of 2</span></div><p class="hint-text">' + inline(hl.gentle) + '</p>';
    if (hintLv >= 2) {
      h += '<div class="hint-strong"><div class="hint-head"><span class="hint-tag">Hint 2 · Stronger hint</span><span class="hint-step">2 of 2</span></div><p class="hint-text">' + inline(hl.strong) + '</p>' + hintFormulaHtml(q) + '</div>';
    }
    h += '</div>';
  }
  if (!c.revealed && checkable(q)) h += answerBoxHtml(c);
  if (!c.revealed) {
    const stepTotal = solutionStepCount(q, c.route);
    h += '<div class="qactions">';
    if (hintLv < 2) h += '<button type="button" class="btn ghost hint-btn" data-act="hint" title="' + (hintLv === 0 ? 'Show a small hint. Hints do not affect your score.' : 'Still stuck? Show a stronger hint and the formula.') + '">' + svgIcon('bulb') + (hintLv === 0 ? 'Hint' : 'Stronger hint') + '</button>';
    h += '<button type="button" class="btn ghost example-btn' + (c.exampleOpen ? ' on' : '') + '" data-act="example" aria-expanded="' + (!!c.exampleOpen) + '" title="Show a similar question with full working before you try this one.">' + svgIcon('pen') + (c.exampleOpen ? 'Hide example' : 'Worked example') + '</button>';
    h += '<button type="button" class="btn primary lg" data-act="reveal">' + (stepTotal > 0 ? 'Reveal step by step' : 'Reveal answer') + ' ' + svgIcon('arrow') + '<kbd>Space</kbd></button>';
    if (isTest) {
      if (idx > 0) h += '<button type="button" class="btn ghost" data-act="testprev">Previous</button>';
      h += last ? '<button type="button" class="btn ghost" data-act="endtest">Finish test</button>' : '<button type="button" class="btn ghost" data-act="testnext">Skip question</button>';
    } else {
      h += '<button type="button" class="btn ghost" data-act="skip">Skip</button>';
    }
    h += '</div>';
    if (!isTest) h += '<div class="kbd-hints" aria-hidden="true"><span><kbd>H</kbd> hint</span><span><kbd>E</kbd> example</span><span><kbd>Space</kbd> reveal</span><span><kbd>1</kbd> got it right</span><span><kbd>2</kbd> needs practice</span><span><kbd>N</kbd> next</span></div>';
  } else {
    const model = solutionModel(c);
    h += solutionHtml(c, { model: model });
    if (solutionDone(c, model)) h += markHtml(c, isTest);
  }
  h += '</article>';
  return h;
}
function focusFirst(sel, allowScroll) {
  const el = $(sel);
  if (el && el.focus) el.focus(allowScroll ? {} : { preventScroll: true });
}
function renderQuestion() {
  const c = state.current;
  const host = c && c.fromRevisit ? $('#revisitCardHost') : $('#questionHost');
  if (!host) return;
  if (!c || !c.q) {
    const noPool = !poolFor(state.view).length;
    host.innerHTML = '<article class="qcard"><div class="empty-card inline"><div class="empty-ico">!</div><h2>' + (noPool ? 'No topics match these filters' : 'Could not make a question') + '</h2><p>' +
      (noPool ? 'Turn on another year or topic to get questions again.' : 'Something went wrong while generating this question. Try again.') +
      '</p><button type="button" class="btn primary" data-act="next">Try again</button></div></article>';
    return;
  }
  host.innerHTML = questionCardHtml(c);
}

// hints, worked examples and step controls
function currentCardRoot() {
  if (state.view === 'test') return '#testQuestionHost';
  if (state.view === 'revisit' && state.current && state.current.fromRevisit) return '#revisitCardHost';
  return '#qcard';
}
function showHint() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  const lv = Number(c.hintLevel) || 0;
  if (lv >= 2) return;
  c.hintLevel = lv + 1;
  renderCurrentQuestion();
  const root = currentCardRoot();
  announce(c.hintLevel >= 2 ? 'Stronger hint and formula shown above.' : 'Small hint shown above. Ask for a stronger hint if you are still stuck.');
  focusFirst(root + (c.hintLevel >= 2 ? ' [data-act="reveal"]' : ' [data-act="hint"]'));
}
function toggleExample() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  c.exampleOpen = !c.exampleOpen;
  renderCurrentQuestion();
  const root = currentCardRoot();
  announce(c.exampleOpen ? 'Worked example shown above. It is a similar solved question.' : 'Worked example hidden.');
  focusFirst(root + (c.exampleOpen ? ' [data-act="example"]' : ' [data-act="reveal"]'));
}
function showNextStep() {
  const c = state.current;
  if (!c || !c.q || !c.revealed) return;
  const total = solutionStepCount(c.q, c.route);
  const cur = Math.max(0, Number(c.stage) || 0);
  if (cur >= total) return;
  c.stage = cur + 1;
  renderCurrentQuestion();
  const root = currentCardRoot();
  if (c.stage >= total) {
    announce('All ' + total + ' steps shown. Final answer and marking buttons are now available.');
    focusFirst(root + ' [data-act="right"]');
  } else {
    announce('Step ' + c.stage + ' of ' + total + ' shown.');
    focusFirst(root + ' [data-act="nextstep"]');
  }
}
function showAllSteps() {
  const c = state.current;
  if (!c || !c.q || !c.revealed) return;
  const total = solutionStepCount(c.q, c.route);
  c.stage = total;
  renderCurrentQuestion();
  announce('Full solution shown. Final answer and marking buttons are now available.');
  focusFirst(currentCardRoot() + ' [data-act="right"]');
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

// answer box: live preview, symbol keys and smart checking
const ANSWER_NOTE_DEFAULT = 'This checks your answer. You still mark yourself after the reveal.';
const ANSWER_INSERTS = {
  frac: { text: '()/()', back: 4 }, pow: { text: '^()', back: 1 }, sqrt: { text: 'sqrt()', back: 1 },
  pi: { text: 'pi', back: 0 }, theta: { text: 'theta', back: 0 }, le: { text: '<=', back: 0 }, ge: { text: '>=', back: 0 },
  deg: { text: '°', back: 0 }, sin: { text: 'sin()', back: 1 }, cos: { text: 'cos()', back: 1 }, ln: { text: 'ln()', back: 1 },
};
let lastAnswerInput = null;
function statusClass(status) {
  if (status === 'right') return 'st-right';
  if (status === 'close' || status === 'incomplete' || status === 'partial') return 'st-' + status;
  if (status === 'wrong') return 'st-wrong';
  return 'st-empty';
}
function getAnswers(c) {
  if (!c.answers || typeof c.answers !== 'object') c.answers = {};
  return c.answers;
}
function fieldAria(f, i, total) {
  let name = '';
  if (f.label) {
    if (f.label.kind === 'math') name = String(f.label.tex || '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}\s]/g, '');
    else name = f.label.text || '';
  }
  if (!name) return total > 1 ? 'Your answer, part ' + (i + 1) : 'Your answer';
  return 'Your answer for ' + name;
}
function answerPrefixHtml(f) {
  if (!f.label) return '';
  if (f.label.kind === 'part') return '<span class="ans-prefix">' + esc(f.label.text || '') + '</span>';
  const body = f.label.kind === 'math' ? '<span class="ans-prefix-tex">' + K(f.label.tex, false) + '</span>' : esc(f.label.text || '');
  return '<span class="ans-prefix">' + body + '<span class="ans-eq">=</span></span>';
}
function answerToolsHtml() {
  const tools = [
    ['frac', 'a/b', 'Fraction'], ['pow', 'x²', 'Power'], ['sqrt', '√', 'Square root'],
    ['pi', 'π', 'Pi'], ['theta', 'θ', 'Theta'], ['le', '≤', 'Less than or equal'],
    ['ge', '≥', 'Greater than or equal'], ['deg', '°', 'Degrees'], ['sin', 'sin', 'Sine'], ['cos', 'cos', 'Cosine'], ['ln', 'ln', 'Natural log'],
  ];
  return '<div class="answer-tools" role="group" aria-label="Insert maths symbol">' +
    tools.map(t => '<button type="button" class="answer-tool" data-insert="' + t[0] + '" title="' + esc(t[2]) + '" aria-label="' + esc(t[2]) + '">' + esc(t[1]) + '</button>').join('') + '</div>';
}
function answerBoxHtml(c) {
  const spec = MC.AnswerCheck.analyze(c.q);
  if (!spec.checkable) return '';
  const ans = getAnswers(c), res = c.checkResult;
  const st = res && res.status ? statusClass(res.status) : '';
  const note = res && res.message ? res.message : ANSWER_NOTE_DEFAULT;
  let fields = '';
  spec.fields.forEach((f, i) => {
    const val = ans[f.key] || '';
    const id = 'answerInput' + (i === 0 ? '' : '_' + f.key);
    const prevTex = val.trim() ? MC.AnswerCheck.toLatex(val) : '';
    fields += '<div class="answer-field' + (f.label ? ' has-prefix' : '') + '">' + answerPrefixHtml(f) +
      '<div class="answer-field-main"><input id="' + id + '" class="answer-input" data-field="' + esc(f.key) + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(f.placeholder) + '" aria-label="' + esc(fieldAria(f, i, spec.fields.length)) + '" value="' + esc(val) + '">' +
      '<div class="answer-preview' + (val.trim() ? ' show' : '') + '" aria-hidden="true">' + (prevTex ? K(prevTex, false) : '') + '</div></div></div>';
  });
  return '<div class="answer-box' + (st ? ' ' + st : '') + '" data-answer-box><div class="answer-label">Check your answer</div>' +
    '<div class="answer-fields">' + fields + '</div>' + answerToolsHtml() +
    '<div class="answer-row"><button type="button" class="btn check" data-act="checkanswer">Check</button><span class="answer-tip">Fractions and powers show as you type.</span></div>' +
    '<p class="answer-note' + (st ? ' ' + st : '') + '" role="status">' + esc(note) + '</p>' +
    (resultShowsMistake(res) ? mistakeBoxHtml(c.q, res, false) : '') + '</div>';
}
function updateAnswerPreview(input) {
  const fieldEl = input.closest('.answer-field');
  if (!fieldEl) return;
  const prev = fieldEl.querySelector('.answer-preview');
  if (!prev) return;
  const val = input.value;
  if (!val.trim()) { prev.innerHTML = ''; prev.classList.remove('show'); return; }
  const tex = MC.AnswerCheck.toLatex(val);
  prev.innerHTML = tex ? K(tex, false) : '';
  prev.classList.toggle('show', !!tex);
}
function insertAnswerText(kind, input) {
  const spec = ANSWER_INSERTS[kind];
  if (!spec || !input) return;
  const start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
  const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : input.value.length;
  const v = input.value;
  input.value = v.slice(0, start) + spec.text + v.slice(end);
  const pos = start + spec.text.length - spec.back;
  input.focus({ preventScroll: true });
  try { input.setSelectionRange(pos, pos); } catch (err) { /* ignore */ }
  input.dispatchEvent(new Event('input', { bubbles: true }));
}
function clearAnswerResultUI(input) {
  const c = state.current;
  if (!c || !c.checkResult) return;
  c.checkResult = null; c.checkMsg = '';
  const box = input.closest('.answer-box');
  if (!box) return;
  box.classList.remove('st-right', 'st-close', 'st-incomplete', 'st-partial', 'st-wrong', 'st-empty');
  box.querySelectorAll('.mistake-box').forEach(el => el.remove());
  const note = box.querySelector('.answer-note');
  if (note) {
    note.classList.remove('st-right', 'st-close', 'st-incomplete', 'st-partial', 'st-wrong', 'st-empty');
    note.textContent = ANSWER_NOTE_DEFAULT;
  }
}

// answer actions
function checkAnswer() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  const spec = MC.AnswerCheck.analyze(c.q);
  if (!spec.checkable) return;
  const ans = getAnswers(c);
  document.querySelectorAll('.answer-box .answer-input').forEach(inp => {
    const k = inp.getAttribute('data-field');
    if (k) ans[k] = inp.value;
  });
  const res = MC.AnswerCheck.grade(c.q, ans);
  c.checkResult = res;
  c.checkMsg = res.message || '';
  renderCurrentQuestion();
  announce('Answer checked. ' + (res.message || '') + (resultShowsMistake(res) ? ' Explain my mistake is shown below.' : ''));
  const next = document.querySelectorAll('.answer-box .answer-input');
  if (next.length) {
    let target = next[0];
    if (res.status === 'incomplete' || res.status === 'empty') {
      for (const inp of next) { if (!inp.value.trim()) { target = inp; break; } }
    }
    target.focus({ preventScroll: true });
  }
}
function revealCurrent() {
  const c = state.current;
  if (!c || !c.q || c.revealed) return;
  c.revealed = true;
  c.stage = 0;
  c.exampleOpen = false;
  renderCurrentQuestion();
  const root = currentCardRoot();
  if (solutionDone(c)) focusFirst(root + ' [data-act="right"]');
  else focusFirst(root + ' [data-act="nextstep"]');
}
function renderCurrentQuestion() {
  if (state.view === 'test') { renderTest(); return; }
  renderQuestion();
}
function applyStats(result) {
  if (result === 'right') {
    state.stats.right++; state.stats.streak++;
    if (state.stats.streak > state.stats.best) state.stats.best = state.stats.streak;
  } else { state.stats.wrong++; state.stats.streak = 0; }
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
function bumpAdaptive(result) {
  if (state.view === 'test' || state.view === 'revisit') return '';
  const allowed = sortedAllowedDiffs();
  if (!state.filters.adaptive || allowed.length < 2) return '';
  const target = targetDifficulty();
  const idx = Math.max(0, allowed.indexOf(target));
  let move = '';
  if (result === 'right') {
    state.sessionStreak++;
    if (state.sessionStreak >= 2) {
      if (idx < allowed.length - 1) { state.adaptiveLevel = allowed[idx + 1]; move = 'up'; }
      state.sessionStreak = 0;
    }
  } else {
    state.sessionStreak = 0;
    if (idx > 0) { state.adaptiveLevel = allowed[idx - 1]; move = 'down'; }
  }
  saveAdaptiveForView();
  return move;
}
function mark(result, opts) {
  const c = state.current;
  if (!c || !c.q || c.marked !== null) return;
  c.revealed = true;
  c.marked = result;
  applyStats(result); applyMark(c.q, result); c.adaptiveMove = bumpAdaptive(result);
  save(); renderStats(); renderSidebar();
  if (result === 'wrong') announce('Marked as needs practice. Explain my mistake is shown below.');
  else announce('Marked right.');
  if (state.view === 'test') {
    renderTest();
    focusFirst(result === 'wrong' ? '#testQuestionHost .mistake-box' : '#testQuestionHost [data-act="testnext"], #testQuestionHost [data-act="endtest"]', result === 'wrong');
  } else if (state.view === 'revisit') {
    renderRevisit();
    focusFirst(result === 'wrong' ? '#revisitCardHost .mistake-box' : '#revisitCardHost [data-act="backlist"]', result === 'wrong');
  } else {
    renderStrip(); renderControls(); renderQuestion();
    focusFirst(result === 'wrong' ? '#qcard .mistake-box' : '#qcard [data-act="next"]', result === 'wrong');
  }
}

// review list
function appendReviewInline(target, source) {
  const parts = String(source === undefined || source === null ? '' : source).split('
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
  const reviewContent = [];
  state.revisit.forEach(r => {
    let q = null;
    try { q = MC.generate(r.topicId, r.seed, r.level || 2); } catch (e) { q = null; }
    if (!q) return;
    const id = r.topicId + ':' + r.seed;
    const t = TOPIC_BY_ID[r.topicId];
    const rag = ragFor(r.topicId);
    const marks = estimateMarks(q);
    const contentIndex = reviewContent.length;
    reviewContent.push({ prompt: q.prompt, tex: q.tex });
    h += '<article class="review-item area-' + safeToken(q.area) + '"><div class="review-main"><div class="review-meta">' +
      '<span class="pill pill-topic"><i class="rag-dot rag-' + safeToken(rag) + '"></i>' + esc(q.topicName) + '</span>' +
      (t ? pillYear(t.year) : '') + pillArea(q.area) +
      '<span class="qstat-chip">' + marks + (marks === 1 ? ' mark' : ' marks') + '</span>' +
      '<span class="review-attempts">Needs practice' + (r.attempts > 1 ? ' after ' + Number(r.attempts) + ' attempts' : '') + '</span></div>' +
      '<div class="item-q" data-review-index="' + contentIndex + '"></div></div>' +
      '<div class="review-actions"><button type="button" class="btn primary small" data-act="retry" data-id="' + esc(id) + '">Try again</button><button type="button" class="icon-btn subtle" data-act="remove" data-id="' + esc(id) + '" aria-label="Remove from review list" title="Remove">' + svgIcon('close') + '</button></div></article>';
  });
  h += '</div>';
  host.innerHTML = h;
  host.querySelectorAll('[data-review-index]').forEach(target => {
    const item = reviewContent[Number(target.getAttribute('data-review-index'))];
    if (!item) return;
    appendReviewInline(target, item.prompt);
    if (item.tex) {
      const math = document.createElement('span');
      math.className = 'item-math';
      try { katex.render(String(item.tex), math, { throwOnError: false, strict: 'ignore' }); }
      catch (e) { math.textContent = String(item.tex); }
      target.appendChild(math);
    }
  });
}
function retryReview(id) {
  const rec = state.revisit.find(r => (r.topicId + ':' + r.seed) === id);
  if (!rec) return;
  let q = null;
  try { q = MC.generate(rec.topicId, rec.seed, rec.level || 2); } catch (e) { q = null; }
  if (!q) { alert('This question could not be loaded.'); return; }
  state.current = newCurrentState(q, { fromRevisit: true });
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

// topic picker for the custom set and test builder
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
  loadAdaptiveForView('custom');
  save(); renderView(); scrollTop();
}

// test maker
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
  const infinite = state.testCount === 'inf';
  const host = $('#testHost');
  if (host) host.innerHTML = '<div class="test-builder">' + loadingHtml(infinite ? 'Starting infinite practice...' : 'Building your test paper...') + '</div>';
  setTimeout(() => {
    if (state.view !== 'test') return;
    const items = [], sigs = new Set();
    const count = infinite ? 1 : state.testCount;
    for (let i = 0; i < count; i++) {
      const frac = infinite ? 0 : i / Math.max(1, count - 1);
      const lvl = infinite ? levels[0] : levels[Math.min(levels.length - 1, Math.floor(frac * levels.length))];
      const got = genForTestLevel(pool, lvl, sigs);
      if (!got) continue;
      sigs.add(got.sig);
      const q = got.q;
      items.push(newCurrentState(q, { fromTest: true, auto: false }));
    }
    if (!items.length) { state.builderMsg = 'Could not build questions from that choice. Pick more topics and try again.'; renderTest(); return; }
    if (!infinite) items.sort((a, b) => (a.q.difficulty - b.q.difficulty));
    state.test = { items, index: 0, finished: false, infinite, pool, levels, sigs };
    state.current = items[0];
    state.builderMsg = '';
    renderView(); scrollTop();
  }, 320);
}
function renderTestBuilder() {
  const host = $('#testHost');
  const sel = pickSet('test');
  const yearTopics = TOPICS.filter(t => state.filters.years.includes(t.year));
  const usable = yearTopics.filter(t => sel.has(t.id)).length;
  const counts = [5, 10, 15, 20, 'inf'];
  const countLbl = c => c === 'inf' ? 'Infinite' : String(c);
  const inf = state.testCount === 'inf';
  host.innerHTML = '<div class="test-builder"><div class="test-intro"><h2>Make a test paper</h2><p>Pick topics, choose how many questions and start. Questions are ordered from easier to harder. Pick Infinite to keep getting new questions in the selected topics until you press End test. Each question shows its estimated marks and time, using 1 minute per mark.</p></div>' +
    '<div class="controls-row builder-controls">' +
      '<div class="control-group"><span class="control-label">Questions</span><div class="chip-row">' + counts.map(c => '<button type="button" class="chip count-chip' + (state.testCount === c ? ' on' : '') + '" data-count="' + c + '" aria-pressed="' + (state.testCount === c) + '">' + countLbl(c) + '</button>').join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
    '</div>' +
    '<div class="picker-tools"><button type="button" class="btn ghost small" data-act="pickall" data-mode="test">Select all</button><button type="button" class="btn ghost small" data-act="picknone" data-mode="test">Clear all</button>' +
    '<span class="pick-count">' + usable + ' topic' + (usable === 1 ? '' : 's') + ' ready, ' + (inf ? 'infinite questions' : state.testCount + ' questions, about ' + (state.testCount * 4) + ' marks') + '</span>' +
    '<button type="button" class="btn primary" data-act="starttest">' + (inf ? 'Start infinite practice ' : 'Start test ') + svgIcon('arrow') + '</button></div>' +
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
  const pct = t.infinite ? 100 : Math.round(((t.index + 1) / t.items.length) * 100);
  const qLabel = t.infinite ? 'Question ' + (t.index + 1) + ' (infinite)' : 'Question ' + (t.index + 1) + ' of ' + t.items.length;
  host.innerHTML = '<div class="test-runner">' +
    '<div class="test-top"><div class="test-progress"><div class="test-progress-label"><strong>' + qLabel + '</strong><span>' + sc.answered + ' answered</span></div>' +
    '<div class="progress-track' + (t.infinite ? ' infinite' : '') + '" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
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
function setTestCount(c) { state.testCount = c === 'inf' ? 'inf' : (Number(c) || 10); state.builderMsg = ''; renderTest(); }
function testNext() {
  const t = state.test;
  if (!t) return;
  if (!t.infinite && t.index >= t.items.length - 1) { endTest(); return; }
  t.index++;
  if (t.infinite && t.index >= t.items.length) {
    const lvl = t.levels[t.index % t.levels.length];
    const got = genForTestLevel(t.pool, lvl, t.sigs);
    if (!got) { endTest(); return; }
    t.sigs.add(got.sig);
    t.items.push(newCurrentState(got.q, { fromTest: true, auto: false }));
  }
  state.current = t.items[t.index];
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

// progress view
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
  if (!confirm('Reset your stats, topic colours, review list and difficulty levels?')) return;
  state.stats = { right: 0, wrong: 0, streak: 0, best: 0 };
  state.mastery = {};
  state.revisit = [];
  state.adaptiveMap = {};
  state.sessionStreak = 0;
  state.adaptiveLevel = 1;
  save(); renderView();
}

// home page
function renderHome() {
  const host = $('#homeHost');
  if (!host) return;
  const nPure = TOPICS.filter(t => t.area === 'pure').length;
  const nStats = TOPICS.filter(t => t.area === 'stats').length;
  const nMech = TOPICS.filter(t => t.area === 'mechanics').length;
  const total = state.stats.right + state.stats.wrong;
  const acc = total ? Math.round(100 * state.stats.right / total) : 0;
  host.innerHTML = '<div class="home-page">' +
    '<section class="home-hero">' +
      '<div class="home-hero-copy"><span class="home-eyebrow">Quickfire A Level Maths revision</span>' +
      '<h2 class="home-title">One question at a time. <span class="home-title-accent">No fuss.</span></h2>' +
      '<p class="home-lead">SigmaMath is a free revision site for A Level Maths. Pick a topic, warm up, answer, then check the full working. Every question is generated fresh, so you can keep going for as long as you like.</p>' +
      '<div class="home-cta"><button type="button" class="btn primary lg" data-view="mixed-all">Start mixed practice ' + svgIcon('arrow') + '</button>' +
      '<button type="button" class="btn ghost lg" data-view="test">Make a test paper</button>' +
      '<button type="button" class="btn ghost lg" data-scroll="home-topics">Browse topics</button></div>' +
      '<div class="home-stats"><span class="home-stat"><b>' + TOPICS.length + '</b> topics</span><span class="home-stat"><b>' + total + '</b> answers checked</span><span class="home-stat"><b>' + acc + '%</b> accuracy</span><span class="home-stat"><b>' + state.stats.streak + '</b> current streak</span></div>' +
      '</div>' +
      '<div class="home-hero-art" aria-hidden="true"><div class="hero-tile t1">∑</div><div class="hero-tile t2">π</div><div class="hero-tile t3">√</div><div class="hero-tile t4">∞</div><div class="hero-ring"></div></div>' +
    '</section>' +
    '<section class="home-features" aria-label="Features">' +
      '<h3 class="home-h">What you can do</h3>' +
      '<div class="feature-grid">' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('bolt') + '</div><h4>Quickfire practice</h4><p>Warm up, standard and challenge questions for every topic. Questions change every time, so you never run out of practice.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('bulb') + '</div><h4>Step-by-step learning</h4><p>Take a small hint first, then a stronger one with the formula. Open a worked example to see a similar solved question, then reveal your solution one step at a time.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-mechanics">' + svgIcon('check') + '</div><h4>Exact answers</h4><p>Answers are in their simplest form. Where the working simplifies a fraction or surd, the unsimplified form is listed as an alternative too.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('calc') + '</div><h4>Calculator or no calculator</h4><p>Each question tells you whether a calculator is allowed. Non-calculator questions have exact answers you can get by hand. A calculator button opens the NumWorks simulator when you need it.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('puzzle') + '</div><h4>Problem solving</h4><p>Linked problems that join two topics, spot the mistake challenges, and which answer is wrong puzzles. They test your reasoning, not just the final number.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-mechanics">' + svgIcon('pen') + '</div><h4>Test maker</h4><p>Build a paper from any mix of topics. Pick 5, 10, 15 or 20 questions, or choose Infinite to keep getting new questions until you stop.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('grid') + '</div><h4>Topic mix</h4><p>Choose exactly the topics you want to practise and switch between them in one set.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('review') + '</div><h4>Learn from mistakes</h4><p>After a wrong answer, Explain my mistake points to the likely misunderstanding. Step up moves you to a harder level as you improve, and a wrong answer steps back down. Progress is saved in this browser.</p></article>' +
      '</div>' +
    '</section>' +
    '<section class="home-topics" id="home-topics" aria-label="Topics">' +
      '<h3 class="home-h">Topics covered</h3>' +
      '<div class="home-area-grid">' +
        '<div class="home-area-card area-pure"><h4><i class="area-dot area-pure"></i>Pure Maths <b>' + nPure + '</b></h4><p>Algebra, functions, quadratics, surds, coordinate geometry, sequences, trigonometry, exponentials and logarithms, differentiation, integration, vectors and numerical methods.</p><button type="button" class="btn ghost small" data-view="mixed-pure">Practise Pure Maths</button></div>' +
        '<div class="home-area-card area-stats"><h4><i class="area-dot area-stats"></i>Statistics <b>' + nStats + '</b></h4><p>Data summary, histograms, boxplots, regression, probability, conditional probability, discrete random variables, binomial and normal distributions, hypothesis testing and sampling.</p><button type="button" class="btn ghost small" data-view="mixed-stats">Practise Statistics</button></div>' +
        '<div class="home-area-card area-mechanics"><h4><i class="area-dot area-mechanics"></i>Mechanics <b>' + nMech + '</b></h4><p>SUVAT, vertical motion, projectiles, Newton laws, connected particles, friction, inclined planes, moments, work, energy, power, momentum and impulse.</p><button type="button" class="btn ghost small" data-view="mixed-mechanics">Practise Mechanics</button></div>' +
      '</div>' +
    '</section>' +
    '<section class="home-how" aria-label="How it works">' +
      '<h3 class="home-h">How it works</h3>' +
      '<ol class="home-steps">' +
        '<li><span>1</span><div><b>Pick a topic or mixed practice</b><p>Use the side panel to choose a single topic, an area or everything mixed together.</p></div></li>' +
        '<li><span>2</span><div><b>See the method, then try it yourself</b><p>Open a worked example for a similar solved question. Take a small hint first, then a stronger one if you are stuck. You can open the calculator on questions that allow it.</p></div></li>' +
        '<li><span>3</span><div><b>Reveal step by step and mark yourself</b><p>Reveal the solution one stage at a time, or show it all at once. Then tap Yes or No. If you get it wrong, Explain my mistake helps you find the slip. Your review list and progress update straight away.</p></div></li>' +
      '</ol>' +
      '<div class="home-note"><strong>Your progress lives in this browser only.</strong> There is no account and no server. Clearing browser data will reset your progress.</div>' +
    '</section>' +
    '<section class="home-cta-band"><div><h3>Ready for a quick question?</h3><p>Most questions take a minute or two. Start with Mixed practice or jump straight to a topic.</p></div><button type="button" class="btn primary lg" data-view="mixed-all">Start right now ' + svgIcon('arrow') + '</button></section>' +
  '</div>';
}

// problem solving
let probToken = 0;
function problemTopicsOf(p) {
  const seen = new Set(), out = [];
  (p.topics || []).forEach(t => { if (t && t.id && !seen.has(t.id)) { seen.add(t.id); out.push(t.id); } });
  return out;
}
function problemNeedsCalc(p) {
  if (p.format === 'multipart') return (p.parts || []).some(q => q.needsCalc);
  if (p.format === 'spot') return !!p.q.needsCalc;
  return (p.options || []).some(o => o.q.needsCalc);
}
function probCalcChip() { return '<span class="qstat-chip">' + svgIcon('calc') + ' Calculator allowed</span>'; }
function newProblem() { probToken++; state.problem = null; renderProblem(); }
function renderProblem() {
  const host = $('#problemHost');
  if (!host) return;
  updateHeader();
  const curFmt = MC.problem.FORMATS.find(f => f.id === state.problemFormat);
  const fmtChips = '<div class="problem-formats"><div class="chip-row">' +
    MC.problem.FORMATS.map(f => '<button type="button" class="chip prob-fmt-chip' + (state.problemFormat === f.id ? ' on' : '') + '" data-probformat="' + f.id + '" aria-pressed="' + (state.problemFormat === f.id) + '">' + esc(f.name) + '</button>').join('') +
    '</div><button type="button" class="btn primary small" data-act="probnext">New problem ' + svgIcon('shuffle') + '</button></div>';
  const intro = '<div class="problem-intro"><h2>Problem solving</h2><p>Mixed problems that pull different topics together, plus formats that make you check the reasoning. Reveal the full working, then mark yourself. You can mark yourself right or wrong and your progress updates.</p>' +
    (curFmt && curFmt.id !== 'all' ? '<p class="problem-format-note">' + esc(curFmt.blurb) + '</p>' : '') + fmtChips + '</div>';
  let s = state.problem;
  if (!s) {
    const token = ++probToken;
    host.innerHTML = '<div class="problem-page">' + intro + loadingHtml('Building a problem for you...') + '</div>';
    setTimeout(() => {
      if (token !== probToken || state.view !== 'problem' || state.problem) return;
      const fmt = state.problemFormat === 'all' ? null : state.problemFormat;
      let p = null;
      for (let k = 0; k < 6 && !p; k++) { try { p = MC.problem.generate(fmt); } catch (e) { p = null; } }
      state.problem = p ? { p, revealed: false, marked: null, choice: null } : null;
      renderProblem();
    }, 320);
    return;
  }
  let body;
  if (!s.p) {
    body = '<article class="qcard"><div class="empty-card inline"><div class="empty-ico">?</div><h2>Could not make a problem</h2><p>Press New problem to try again.</p><button type="button" class="btn primary" data-act="probnext">New problem</button></div></article>';
  } else if (s.p.format === 'multipart') body = problemMultipartHtml(s);
  else if (s.p.format === 'spot') body = problemSpotHtml(s);
  else body = problemOddHtml(s);
  host.innerHTML = '<div class="problem-page">' + intro + body + '</div>';
}
function problemMarkPanel(s) {
  if (s.marked === null) {
    return '<div class="mark-panel"><div class="mark-copy"><strong>Did you get it right?</strong><span>Compare your working with the solution above, then mark yourself honestly.</span></div>' +
      '<div class="mark-actions"><button type="button" class="btn good" data-act="probmark" data-result="right">Yes, got it right</button><button type="button" class="btn practice" data-act="probmark" data-result="wrong">No, needs practice</button></div></div>';
  }
  const right = s.marked === 'right';
  const title = right ? 'Marked right.' : 'Marked as needs practice.';
  const text = right ? 'Your streak is now ' + state.stats.streak + '.' : 'Read the worked solution, then try a new problem to check the method again.';
  let mistake = '';
  if (!right) {
    const p = s.p;
    let q = null;
    if (p.format === 'spot') q = p.q;
    else if (p.format === 'multipart') q = (p.parts || [])[0];
    else if (p.options) q = (p.options.find(o => o.wrong) || p.options[0] || {}).q;
    if (q) mistake = mistakeBoxHtml(q, null, true);
  }
  return '<div class="mark-panel marked"><div class="status ' + (right ? 'ok' : 'practice') + '"><span class="status-ico" aria-hidden="true">' + (right ? '✓' : '↻') + '</span><div class="status-copy"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div>' + mistake +
    '<div class="next-row"><button type="button" class="btn primary" data-act="probnext">New problem ' + svgIcon('arrow') + '</button></div></div>';
}
function problemApply(result) {
  applyStats(result);
  const s = state.problem;
  if (!s) return;
  problemTopicsOf(s.p).forEach(id => {
    const m = state.mastery[id] || { r: 0, w: 0 };
    if (result === 'right') m.r++; else m.w++;
    state.mastery[id] = m;
  });
  save();
}
function problemMark(result) {
  const s = state.problem;
  if (!s || s.marked !== null) return;
  s.revealed = true; s.marked = result;
  problemApply(result);
  renderStats(); renderSidebar(); renderProblem();
}
function problemReveal() {
  const s = state.problem;
  if (!s || s.revealed) return;
  s.revealed = true;
  renderProblem();
  focusFirst('#probCard [data-act="probmark"]');
}
function problemPick(idx) {
  const s = state.problem;
  if (!s || s.revealed) return;
  s.choice = idx;
  s.autoNote = '';
  renderProblem();
}
function probMarkPills(p) {
  return (p.topics || []).slice(0, 4).map(t => '<span class="pill pill-topic" title="Topic in this problem"><i class="rag-dot rag-' + ragFor(t.id) + '"></i>' + esc(t.name) + '</span>' + pillYear(t.year) + pillArea(t.area)).join('');
}
function problemMultipartHtml(s) {
  const p = s.p;
  const area = p.topics[0] ? p.topics[0].area : 'pure';
  const marks = p.parts.reduce((sum, q) => sum + estimateMarks(q), 0);
  let h = '<article class="qcard prob-card area-' + area + '" id="probCard" data-glyph="∞">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Linked problem</span>' + probMarkPills(p) +
    '<span class="qstat-chip marks-chip">' + marks + ' marks</span><span class="qstat-chip time-chip">' + estimateTime(marks) + '</span>' +
    (problemNeedsCalc(p) ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator<span class="info-tip" tabindex="0" role="note" aria-label="About non-calculator questions" data-tip="A Level maths allows calculators for all papers, but you should be able to solve this question without one, giving answers in exact form when appropriate.">i</span></span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">' + esc(p.lead || 'Part (b) uses the result from part (a).') + '</p>';
  p.parts.forEach((q, i) => {
    const letter = i === 0 ? 'a' : 'b';
    h += '<section class="prob-part"><div class="prob-part-head"><span class="prob-part-tag">Part (' + letter + ')</span>' +
      '<span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span>' + pillArea(q.area) +
      (q.needsCalc ? '<span class="qstat-chip">Calculator allowed</span>' : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div>';
    h += '<p class="qprompt">' + inline(q.prompt) + '</p>';
    if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
    if (q.questionGraph) h += graphFig(q.questionGraph, 'Diagram');
    if (s.revealed) h += '<div class="prob-solution">' + solutionHtml({ q, route: 0 }, { full: true }) + '</div>';
    h += '</section>';
  });
  if (!s.revealed) h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  else h += problemMarkPanel(s);
  return h + '</article>';
}
function problemSpotHtml(s) {
  const p = s.p, q = p.q;
  const t = TOPIC_BY_ID[q.topicId];
  let h = '<article class="qcard prob-card area-' + (q.area || 'pure') + '" id="probCard" data-glyph="?">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Spot the mistake</span>' +
    '<span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span>' + (t ? pillYear(t.year) : '') + pillArea(q.area) +
    '<span class="qstat-chip marks-chip">3 marks</span><span class="qstat-chip time-chip">3 minutes</span>' +
    (q.needsCalc ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">One line of this worked solution has been changed so that it is wrong. Pick the wrong line, then reveal the answer.</p>';
  h += '<p class="qprompt">' + inline(q.prompt) + '</p>' + (q.tex ? '<div class="qplate">' + K(q.tex, true) + '</div>' : '');
  h += '<ol class="steps spot-steps">';
  p.steps.forEach((st, i) => {
    const chosen = s.choice === i;
    const isWrong = s.revealed && i === p.wrongIndex;
    h += '<li class="step spot-step' + (chosen ? ' chosen' : '') + (isWrong ? ' wrong-line' : '') + '"><button type="button" class="spot-pick" data-act="spotpick" data-idx="' + i + '"' + (s.revealed ? ' disabled' : '') + ' aria-pressed="' + chosen + '"><span class="step-num">' + (i + 1) + '</span><span class="step-body">' + (st.lead ? '<span class="step-lead">' + esc(st.lead) + '</span>' : '') + '<span class="steptex">' + K(st.tex, true) + '</span></span></button></li>';
  });
  h += '</ol>';
  if (s.revealed) {
    h += '<div class="answer-panel"><div class="ans-label">The wrong line was line ' + (p.wrongIndex + 1) + '</div><div class="answer">' + K(p.correctTex, true) + '</div><div class="prob-correct-note">Correct version: ' + K(p.correctTex, false) + '</div></div>';
        h += '<div class="prob-solution">' + solutionHtml({ q, route: 0 }, { full: true }) + '</div>';
    h += problemMarkPanel(s);
  } else {
    h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  }
  return h + '</article>';
}
function problemOddHtml(s) {
  const p = s.p;
  let h = '<article class="qcard prob-card area-pure" id="probCard" data-glyph="?">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Which answer is wrong?</span>' + probMarkPills(p) + '<span class="qstat-chip marks-chip">4 marks</span><span class="qstat-chip time-chip">4 minutes</span>' + (problemNeedsCalc(p) ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">Four short questions from different topics. Exactly one claimed answer is wrong. Pick the wrong one, then reveal the answer.</p>';
  h += '<div class="odd-grid">';
  p.options.forEach((o, i) => {
    const q = o.q;
    const letter = 'ABCD'[i];
    const chosen = s.choice === i;
    const showWrong = s.revealed && o.wrong;
    h += '<div class="odd-option' + (chosen ? ' chosen' : '') + (showWrong ? ' wrong-line' : '') + '">' +
      '<button type="button" class="odd-pick" data-act="oddpick" data-idx="' + i + '"' + (s.revealed ? ' disabled' : '') + ' aria-pressed="' + chosen + '"><span class="odd-top"><span class="odd-letter">' + letter + '</span><span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span></span>' +
      '<span class="odd-q">' + inline(q.prompt) + (q.tex ? '<span class="odd-tex">' + K(q.tex, false) + '</span>' : '') + '</span>' +
      '<span class="odd-answer"><span class="odd-answer-label">Claimed answer</span>' + K(o.claimed || '?', false) + '</span>' +
      (s.revealed && o.wrong ? '<span class="odd-true"><span class="odd-answer-label">Correct answer</span>' + K(q.answerTex, false) + '</span>' : '') +
      '</button></div>';
  });
  h += '</div>';
  if (s.revealed) h += problemMarkPanel(s);
  else h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  return h + '</article>';
}

// problem reports
const REPORT_TYPES = [
  { id: 'incorrect-question', label: 'Incorrect question', hint: 'The question itself is wrong or missing information.' },
  { id: 'incorrect-answer', label: 'Incorrect answer', hint: 'The answer shown is not the correct answer.' },
  { id: 'typo', label: 'Typo or wording', hint: 'A spelling, wording or maths formatting mistake.' },
  { id: 'makes-no-sense', label: 'Question does not make sense', hint: 'It is confusing or impossible to follow.' },
  { id: 'wrong-solution', label: 'Wrong worked solution', hint: 'One of the steps in the solution is wrong.' },
  { id: 'other', label: 'Something else', hint: 'Another problem with this question.' },
];
const REPORT_GITHUB_NEW = 'https://github.com/friendcodes/sigmamath/issues/new/choose';
let reportState = null;
let reportReturnFocus = null;
function reportBtnHtml() {
  return '<button type="button" class="report-open-btn" data-act="report" aria-label="Report a problem with this question" title="Report a problem with this question">' + svgIcon('flag') + '<span>Report</span></button>';
}
function reportConfig() {
  const cfg = window.SIGMAMATH_CONFIG || {};
  return {
    capEndpoint: typeof cfg.capEndpoint === 'string' && cfg.capEndpoint ? cfg.capEndpoint : '/cap/',
    reportEndpoint: typeof cfg.reportEndpoint === 'string' && cfg.reportEndpoint ? cfg.reportEndpoint : '/api/report',
  };
}
function reportContextFor(trigger) {
  if (trigger && trigger.getAttribute('data-report') === 'general') return { code: '', topic: '', difficulty: '', kind: 'general' };
  if (state.view === 'problem' && state.problem && state.problem.p) {
    const p = state.problem.p;
    if (p.format === 'multipart') {
      const parts = p.parts || [];
      return {
        code: parts.map(q => q.code).filter(Boolean).join(' + ').slice(0, 300),
        topic: (p.topics || []).map(t => t.name).filter(Boolean).join(', ').slice(0, 120),
        difficulty: parts[0] ? parts[0].difficulty : '', kind: 'problem',
      };
    }
    if (p.format === 'spot' && p.q) {
      return { code: String(p.q.code || ''), topic: String(p.q.topicName || ''), difficulty: p.q.difficulty || '', kind: 'problem' };
    }
    if (p.options) {
      return {
        code: p.options.map(o => o.q && o.q.code).filter(Boolean).join(' + ').slice(0, 300),
        topic: Array.from(new Set(p.options.map(o => o.q && o.q.topicName).filter(Boolean))).join(', ').slice(0, 120),
        difficulty: '', kind: 'problem',
      };
    }
  }
  const q = state.current && state.current.q;
  if (!q) return { code: '', topic: '', difficulty: '', kind: 'general' };
  return { code: String(q.code || ''), topic: String(q.topicName || ''), difficulty: q.difficulty || '', kind: 'question' };
}
function reportTypeCardsHtml(selected) {
  return REPORT_TYPES.map(t => {
    const on = selected === t.id;
    return '<label class="report-type' + (on ? ' on' : '') + '"><input type="radio" name="reportType" value="' + t.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="report-type-copy"><strong>' + esc(t.label) + '</strong><span>' + esc(t.hint) + '</span></span></label>';
  }).join('');
}
function reportContextHtml(ctx) {
  if (!ctx || !ctx.code) return '';
  return '<div class="report-context"><span class="report-context-label">Question</span><code class="report-code">' + esc(ctx.code) + '</code>' +
    (ctx.topic ? '<span class="report-context-topic">' + esc(ctx.topic) + '</span>' : '') + '</div>';
}
function reportFormHtml(rs) {
  const cfg = reportConfig();
  const ctx = rs.ctx || {};
  return '<form class="report-form" id="reportForm" novalidate>' +
    reportContextHtml(ctx) +
    '<div class="report-alert-slot" id="reportAlertSlot"></div>' +
    '<fieldset class="report-fieldset" id="reportTypeFieldset" aria-describedby="reportTypeHint">' +
      '<legend class="report-legend">What is wrong? <span class="report-req">Required</span></legend>' +
      '<p class="report-hint" id="reportTypeHint">Pick the one that fits best.</p>' +
      '<div class="report-types">' + reportTypeCardsHtml(rs.type) + '</div>' +
    '</fieldset>' +
    '<div class="report-field" id="reportDetailsField">' +
      '<label class="report-label" for="reportDetails">More details <span class="report-optional">(optional)</span></label>' +
      '<textarea id="reportDetails" class="report-textarea" name="details" rows="3" maxlength="1500" placeholder="Example: The answer says x = 5, but I worked out x = 7." aria-describedby="reportDetailsHint">' + esc(rs.details) + '</textarea>' +
      '<p class="report-hint" id="reportDetailsHint">Do not include personal information. ' + (ctx.code ? 'The question code is added automatically.' : 'The page address is added automatically.') + '</p>' +
    '</div>' +
    '<div class="report-cap">' +
      '<div class="report-cap-label">Human check <span class="report-req">Required</span></div>' +
      '<cap-widget data-cap-api-endpoint="' + esc(cfg.capEndpoint) + '" data-cap-i18n-initial-state="I am human" data-cap-i18n-solved-label="Verified"></cap-widget>' +
      '<p class="report-hint" id="reportCapHint">This stops spam. The check runs in your browser.</p>' +
    '</div>' +
    '<div class="report-actions"><button type="button" class="btn ghost" data-act="closereport">Cancel</button><button type="submit" class="btn primary" id="reportSubmit">Send report</button></div>' +
  '</form>';
}
function openReport(trigger) {
  const modal = $('#reportModal');
  if (!modal) return;
  if (document.body.classList.contains('calc-open')) closeCalc();
  reportReturnFocus = trigger || document.activeElement;
  reportState = { ctx: reportContextFor(trigger), type: '', details: '', submitting: false, error: '', fieldError: '', sent: null };
  const desc = $('#reportDesc');
  if (desc) desc.textContent = reportState.ctx.code
    ? (reportState.ctx.code.length > 80 ? 'This problem is attached automatically. Your report goes to the developer.' : 'Question ' + reportState.ctx.code + ' is attached automatically. Your report goes to the developer.')
    : 'Tell us what is wrong with the page. Your report goes to the developer.';
  modal.hidden = false;
  document.body.classList.add('report-open');
  const body = $('#reportBody');
  if (body) body.innerHTML = reportFormHtml(reportState);
  startReportCap();
  const dialog = $('#reportDialog');
  if (dialog) dialog.focus({ preventScroll: true });
}
function closeReport() {
  const modal = $('#reportModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('report-open');
  reportState = null;
  if (reportReturnFocus && document.body.contains(reportReturnFocus) && typeof reportReturnFocus.focus === 'function') {
    reportReturnFocus.focus({ preventScroll: true });
  }
  reportReturnFocus = null;
}
function reportAlertHtml(kind, text) {
  const ok = kind === 'ok';
  const action = ok || /github/i.test(text) ? '' : ' <a class="report-alert-link" href="' + REPORT_GITHUB_NEW + '" target="_blank" rel="noopener">Report it on GitHub instead</a>';
  return '<div class="report-alert ' + (ok ? 'ok' : 'err') + '" role="' + (ok ? 'status' : 'alert') + '"><span class="report-alert-ico" aria-hidden="true">' + (ok ? '✓' : '!') + '</span><div class="report-alert-copy"><span>' + esc(text) + '</span>' + action + '</div></div>';
}
function setReportError(text) {
  const slot = $('#reportAlertSlot');
  if (slot) slot.innerHTML = text ? reportAlertHtml('err', text) : '';
}
function clearReportFieldError() {
  if (!reportState || !reportState.fieldError) return;
  const which = reportState.fieldError;
  reportState.fieldError = '';
  if (which === 'type') {
    const fs = $('#reportTypeFieldset');
    if (fs) {
      fs.classList.remove('has-error');
      fs.removeAttribute('aria-invalid');
      fs.setAttribute('aria-describedby', 'reportTypeHint');
      const err = $('#reportTypeError');
      if (err) err.remove();
    }
  } else if (which === 'details') {
    const dfield = $('#reportDetailsField'), ta = $('#reportDetails');
    if (dfield) dfield.classList.remove('has-error');
    if (ta) { ta.removeAttribute('aria-invalid'); ta.setAttribute('aria-describedby', 'reportDetailsHint'); }
    const err = $('#reportDetailsError');
    if (err) err.remove();
  }
}
function clearReportError() {
  if (!reportState) return;
  if (reportState.error) { reportState.error = ''; setReportError(''); }
  clearReportFieldError();
}
function showReportFieldError(which) {
  const rs = reportState;
  if (!rs) return;
  rs.fieldError = which;
  rs.error = '';
  setReportError('');
  if (which === 'type') {
    const fs = $('#reportTypeFieldset');
    if (!fs) return;
    fs.classList.add('has-error');
    fs.setAttribute('aria-invalid', 'true');
    fs.setAttribute('aria-describedby', 'reportTypeHint reportTypeError');
    let err = $('#reportTypeError');
    if (!err) {
      err = document.createElement('p');
      err.className = 'report-field-error';
      err.id = 'reportTypeError';
      err.innerHTML = '<span aria-hidden="true">!</span>Choose what is wrong before sending.';
      fs.appendChild(err);
    }
  } else if (which === 'details') {
    const dfield = $('#reportDetailsField'), ta = $('#reportDetails');
    if (!dfield) return;
    dfield.classList.add('has-error');
    if (ta) { ta.setAttribute('aria-invalid', 'true'); ta.setAttribute('aria-describedby', 'reportDetailsHint reportDetailsError'); }
    let err = $('#reportDetailsError');
    if (!err) {
      err = document.createElement('p');
      err.className = 'report-field-error';
      err.id = 'reportDetailsError';
      err.innerHTML = '<span aria-hidden="true">!</span>Tell us a little about the problem before sending.';
      dfield.appendChild(err);
    }
  }
}
function setReportSubmitting(on) {
  const form = $('#reportForm');
  const btn = $('#reportSubmit');
  if (form) form.setAttribute('aria-busy', on ? 'true' : 'false');
  if (!btn) return;
  btn.disabled = !!on;
  btn.innerHTML = on ? '<span class="report-spinner" aria-hidden="true"></span>Sending…' : 'Send report';
}
function startReportCap() {
  const tryStart = () => {
    const w = document.querySelector('#reportForm cap-widget');
    if (!w) return true;
    if (typeof w.solve !== 'function') return false;
    try { Promise.resolve(w.solve()).catch(() => {}); } catch (e) { /* widget reports its own error */ }
    return true;
  };
  if (tryStart()) return;
  let tries = 0;
  const timer = setInterval(() => {
    if (tryStart() || ++tries > 40 || !reportState || reportState.submitting || reportState.sent) clearInterval(timer);
  }, 250);
}
function resetReportCap() {
  const wrap = document.querySelector('#reportForm .report-cap');
  const old = wrap && wrap.querySelector('cap-widget');
  if (!wrap || !old) return;
  const fresh = document.createElement('cap-widget');
  fresh.setAttribute('data-cap-api-endpoint', old.getAttribute('data-cap-api-endpoint') || reportConfig().capEndpoint);
  fresh.setAttribute('data-cap-i18n-initial-state', 'I am human');
  fresh.setAttribute('data-cap-i18n-solved-label', 'Verified');
  old.replaceWith(fresh);
  startReportCap();
}
function submitReport() {
  const rs = reportState;
  const form = $('#reportForm');
  if (!rs || !form || rs.submitting) return;
  const checked = form.querySelector('input[name="reportType"]:checked');
  const ta = $('#reportDetails');
  rs.type = checked ? checked.value : '';
  rs.details = ta ? ta.value : '';
  clearReportError();
  if (!rs.type) {
    showReportFieldError('type');
    if (!checked) { const first = form.querySelector('input[name="reportType"]'); if (first) first.focus({ preventScroll: true }); }
    return;
  }
  if (rs.type === 'other' && !rs.details.trim()) {
    showReportFieldError('details');
    if (ta) ta.focus({ preventScroll: true });
    return;
  }
  const widget = form.querySelector('cap-widget');
  const token = (widget && (widget.token || (widget.querySelector('input[name="cap-token"]') || {}).value)) || '';
  if (!token) {
    const capReady = !!(window.customElements && window.customElements.get('cap-widget'));
    setReportError(capReady ? 'Complete the human check before sending your report.' : 'The human check could not load. Check your connection, then try again.');
    if (widget && typeof widget.focus === 'function') widget.focus({ preventScroll: true });
    return;
  }
  rs.submitting = true;
  setReportSubmitting(true);
  fetch(reportConfig().reportEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: rs.type, details: rs.details.trim(), code: rs.ctx.code || '', topic: rs.ctx.topic || '',
      difficulty: rs.ctx.difficulty || '', page: location.href, 'cap-token': token,
    }),
  }).then(async res => {
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || !data || data.ok !== true) {
      const err = new Error((data && data.error) || 'The report could not be sent. Try again in a moment.');
      err.status = res.status;
      throw err;
    }
    return data;
  }).then(data => {
    if (reportState !== rs) return;
    rs.submitting = false;
    rs.sent = { id: data && data.id };
    const body = $('#reportBody');
    if (!body) return;
    const ref = rs.ctx.code ? (rs.ctx.code.length > 60 ? ' The question details were included.' : ' Question ' + rs.ctx.code + ' was included.') : '';
    body.innerHTML = '<div class="report-done">' + reportAlertHtml('ok', 'Thanks. Your report was sent to the developer.' + ref) +
      '<div class="report-actions"><button type="button" class="btn primary" data-act="closereport">Close</button></div></div>';
    const btn = body.querySelector('[data-act="closereport"]');
    if (btn) btn.focus({ preventScroll: true });
  }).catch(err => {
    if (reportState !== rs) return;
    rs.submitting = false;
    setReportSubmitting(false);
    let msg;
    if (err && err.status === 403) { msg = 'The human check was not accepted. Complete it again, then send your report.'; resetReportCap(); }
    else if (err && err.status === 429) msg = 'Too many reports were sent from this connection. Wait a few minutes and try again.';
    else if (err && err.status === 400) msg = err.message || 'Check the form and try again.';
    else if (err && err.status === 503) msg = 'Reporting is not available on this server yet.';
    else if (err && (err.status === 404 || err.status === 405)) msg = 'Reporting is not connected on this copy of the site.';
    else if (!err || !err.status) msg = 'Could not reach the server. Check your connection, then try again.';
    else msg = 'The report could not be sent. Try again in a moment.';
    rs.error = msg;
    setReportError(msg);
  });
}


// theme and mobile sidebar
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const btn = $('#themeBtn');
  if (btn) { const label = state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; btn.setAttribute('aria-label', label); btn.title = label; }
}
function toggleTheme() { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); }
function isMobileNav() { return window.innerWidth <= 1024; }
function applySidebar() {
  document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px');
  const mobile = isMobileNav();
  const open = mobile ? document.body.classList.contains('nav-open') : state.sidebarOpen;
  document.body.classList.toggle('side-collapsed', !open && !mobile);
  $('#menuBtn').setAttribute('aria-expanded', String(open));
}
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
  if (focusMenu && wasOpen) $('#menuBtn').focus({ preventScroll: true });
  if (!isMobileNav()) closeOverlay(); else $('#menuBtn').setAttribute('aria-expanded', 'false');
}
function toggleSidebar() {
  if (isMobileNav()) {
    if (document.body.classList.contains('nav-open')) { closeOverlay(); $('#menuBtn').focus({ preventScroll: true }); }
    else openSidebar();
  } else {
    state.sidebarOpen = !state.sidebarOpen;
    save(); applySidebar();
  }
}
function initSidebarResize() {
  const handle = $('#sideResize');
  if (!handle) return;
  let dragging = false, startX = 0, startW = 0;
  const down = e => {
    if (isMobileNav()) return;
    dragging = true; startX = e.clientX; startW = state.sidebarWidth;
    document.body.classList.add('resizing');
    try { handle.setPointerCapture(e.pointerId); } catch (err) { /* some browsers dont support this */ }
    e.preventDefault();
  };
  const move = e => {
    if (!dragging) return;
    state.sidebarWidth = Math.max(210, Math.min(440, startW + e.clientX - startX));
    document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px');
  };
  const up = () => {
    if (!dragging) return;
    dragging = false; document.body.classList.remove('resizing'); save();
  };
  handle.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  handle.addEventListener('keydown', e => {
    if (isMobileNav()) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      state.sidebarWidth = Math.max(210, Math.min(440, state.sidebarWidth + (e.key === 'ArrowRight' ? 16 : -16)));
      document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px'); save();
    }
  });
}

// event listeners
document.addEventListener('click', e => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  if (t.closest('#menuBtn')) { toggleSidebar(); return; }
  if (t.closest('#sidebarClose')) { closeSidebar(true); return; }
  if (t.closest('#scrim')) { closeOverlay(); return; }
  if (t.closest('#themeBtn')) { toggleTheme(); return; }
  if (t.closest('#brandLink')) { e.preventDefault(); selectView('home'); return; }
  const scrollBtn = t.closest('[data-scroll]');
  if (scrollBtn) {
    const el = document.getElementById(scrollBtn.getAttribute('data-scroll'));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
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
  const probFmtBtn = t.closest('[data-probformat]');
  if (probFmtBtn) { state.problemFormat = probFmtBtn.getAttribute('data-probformat'); state.problem = null; probToken++; renderProblem(); return; }
  const routeBtn = t.closest('[data-route]');
  if (routeBtn && state.current) { state.current.route = Number(routeBtn.getAttribute('data-route')) || 0; state.current.stage = 0; renderCurrentQuestion(); return; }
  const insertBtn = t.closest('[data-insert]');
  if (insertBtn) {
    const box = insertBtn.closest('.answer-box');
    let input = lastAnswerInput;
    if (!input || !document.body.contains(input) || (box && !box.contains(input))) input = box ? box.querySelector('.answer-input') : null;
    if (input) insertAnswerText(insertBtn.getAttribute('data-insert'), input);
    return;
  }
  const actBtn = t.closest('[data-act]');
  if (!actBtn) return;
  const act = actBtn.getAttribute('data-act');
  switch (act) {
    case 'hint': showHint(); break;
    case 'example': toggleExample(); break;
    case 'nextstep': showNextStep(); break;
    case 'allsteps': showAllSteps(); break;
    case 'calc': openCalc(); break;
    case 'closecalc': closeCalc(); break;
    case 'reveal': revealCurrent(); break;
    case 'checkanswer': checkAnswer(); break;
    case 'skip': case 'next': nextQuestion(true); break;
    case 'right': mark('right'); break;
    case 'wrong': mark('wrong'); break;
    case 'backlist': backToList(); break;
    case 'retry': retryReview(actBtn.getAttribute('data-id')); break;
    case 'remove': removeReview(actBtn.getAttribute('data-id')); break;
    case 'clear': clearReview(); break;
    case 'adaptive': state.filters.adaptive = !state.filters.adaptive; state.sessionStreak = 0; if (state.filters.adaptive) state.adaptiveLevel = recommendedLevel(state.view); saveAdaptiveForView(); save(); renderControls(); break;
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
    case 'probnext': newProblem(); break;
    case 'probreveal': problemReveal(); break;
    case 'probmark': problemMark(actBtn.getAttribute('data-result')); break;
    case 'spotpick': case 'oddpick': problemPick(Number(actBtn.getAttribute('data-idx'))); break;
    case 'report': openReport(actBtn); break;
    case 'closereport': closeReport(); break;
  }
});
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('answer-input')) lastAnswerInput = t;
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t && t.id === 'reportDetails' && reportState) {
    reportState.details = t.value;
    if (reportState.fieldError === 'details') clearReportFieldError();
    if (reportState.error) { reportState.error = ''; setReportError(''); }
  }
  if (!t || !t.classList || !t.classList.contains('answer-input') || !state.current) return;
  const key = t.getAttribute('data-field') || 'f0';
  const ans = getAnswers(state.current);
  ans[key] = t.value;
  if (key === 'f0') state.current.typed = t.value;
  updateAnswerPreview(t);
  clearAnswerResultUI(t);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t && t.name === 'reportType' && t.closest && t.closest('#reportForm') && reportState) {
    reportState.type = t.value;
    if (t.form) t.form.querySelectorAll('.report-type').forEach(l => l.classList.toggle('on', l.contains(t)));
    clearReportError();
    return;
  }
  if (t && t.id === 'sortSelect') {
    state.filters.sort = t.value; save(); renderSidebar(); renderControls();
  }
});
document.addEventListener('submit', e => {
  const form = e.target;
  if (form && form.id === 'reportForm') { e.preventDefault(); submitReport(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (reportState) { e.preventDefault(); closeReport(); return; }
    if (document.body.classList.contains('calc-open')) { e.preventDefault(); closeCalc(); return; }
    if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeSidebar(true); }
    return;
  }
  const target = e.target;
  if (reportState && e.key === 'Tab') {
    const dialog = $('#reportDialog');
    const items = dialog ? Array.from(dialog.querySelectorAll('button, input, textarea, select, a[href], cap-widget')).filter(el => !el.disabled && !el.hidden && el.getClientRects().length) : [];
    if (items.length) {
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) { e.preventDefault(); last.focus(); return; }
      if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); return; }
    }
    return;
  }
  if (reportState) return;
  if (document.body.classList.contains('calc-open') && e.key === 'Tab') {
    // keep keyboard focus inside the calculator modal
    const modal = $('#calcModal');
    const items = modal ? Array.from(modal.querySelectorAll('button, a[href], iframe, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled) : [];
    if (items.length) {
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); return; }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); return; }
    }
  }
  if (target && target.classList && target.classList.contains('answer-input') && e.key === 'Enter') { e.preventDefault(); checkAnswer(); return; }
  const tag = (target && target.tagName || '').toLowerCase();
  const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';
  if (isInput) return;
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
  if (!c.revealed && !isInput && e.key.toLowerCase() === 'e') { e.preventDefault(); toggleExample(); return; }
  if (!c.revealed) return;
  const k = e.key.toLowerCase();
  if (!solutionDone(c)) {
    if (k === 's' || k === 'arrowright') { e.preventDefault(); showNextStep(); return; }
    if (k === 'a') { e.preventDefault(); showAllSteps(); return; }
    return;
  }
  if (k === '1' && c.marked === null) { e.preventDefault(); mark('right'); }
  else if ((k === '2' || k === 'x') && c.marked === null) { e.preventDefault(); mark('wrong'); }
  else if (k === 'n' && c.marked !== null) {
    e.preventDefault();
    if (state.view === 'test') { if (state.test && state.test.index >= state.test.items.length - 1) endTest(); else testNext(); }
    else if (c.fromRevisit) backToList();
    else nextQuestion(true);
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1024 && document.body.classList.contains('nav-open')) closeOverlay();
  applySidebar();
});

// kick everything off
applyTheme();
applySidebar();
initSidebarResize();
loadAdaptiveForView(state.view);
renderView();
})();
);
  parts.forEach((part, index) => {
    if (index % 2) {
      const math = document.createElement('span');
      try { katex.render(part, math, { throwOnError: false, strict: 'ignore' }); }
      catch (e) { math.textContent = part; }
      target.appendChild(math);
      return;
    }
    part.split('\\n').forEach((line, lineIndex) => {
      if (lineIndex) target.appendChild(document.createElement('br'));
      target.appendChild(document.createTextNode(line));
    });
  });
}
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
  const reviewContent = [];
  state.revisit.forEach(r => {
    let q = null;
    try { q = MC.generate(r.topicId, r.seed, r.level || 2); } catch (e) { q = null; }
    if (!q) return;
    const id = r.topicId + ':' + r.seed;
    const t = TOPIC_BY_ID[r.topicId];
    const rag = ragFor(r.topicId);
    const marks = estimateMarks(q);
    const contentIndex = reviewContent.length;
    reviewContent.push({ prompt: q.prompt, tex: q.tex });
    h += '<article class="review-item area-' + safeToken(q.area) + '"><div class="review-main"><div class="review-meta">' +
      '<span class="pill pill-topic"><i class="rag-dot rag-' + safeToken(rag) + '"></i>' + esc(q.topicName) + '</span>' +
      (t ? pillYear(t.year) : '') + pillArea(q.area) +
      '<span class="qstat-chip">' + marks + (marks === 1 ? ' mark' : ' marks') + '</span>' +
      '<span class="review-attempts">Needs practice' + (r.attempts > 1 ? ' after ' + Number(r.attempts) + ' attempts' : '') + '</span></div>' +
      '<div class="item-q" data-review-index="' + contentIndex + '"></div></div>' +
      '<div class="review-actions"><button type="button" class="btn primary small" data-act="retry" data-id="' + esc(id) + '">Try again</button><button type="button" class="icon-btn subtle" data-act="remove" data-id="' + esc(id) + '" aria-label="Remove from review list" title="Remove">' + svgIcon('close') + '</button></div></article>';
  });
  h += '</div>';
  host.innerHTML = h;
  host.querySelectorAll('[data-review-index]').forEach(target => {
    const item = reviewContent[Number(target.getAttribute('data-review-index'))];
    if (!item) return;
    appendReviewInline(target, item.prompt);
    if (item.tex) {
      const math = document.createElement('span');
      math.className = 'item-math';
      try { katex.render(String(item.tex), math, { throwOnError: false, strict: 'ignore' }); }
      catch (e) { math.textContent = String(item.tex); }
      target.appendChild(math);
    }
  });
}
function retryReview(id) {
  const rec = state.revisit.find(r => (r.topicId + ':' + r.seed) === id);
  if (!rec) return;
  let q = null;
  try { q = MC.generate(rec.topicId, rec.seed, rec.level || 2); } catch (e) { q = null; }
  if (!q) { alert('This question could not be loaded.'); return; }
  state.current = newCurrentState(q, { fromRevisit: true });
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

// topic picker for the custom set and test builder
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
  loadAdaptiveForView('custom');
  save(); renderView(); scrollTop();
}

// test maker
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
  const infinite = state.testCount === 'inf';
  const host = $('#testHost');
  if (host) host.innerHTML = '<div class="test-builder">' + loadingHtml(infinite ? 'Starting infinite practice...' : 'Building your test paper...') + '</div>';
  setTimeout(() => {
    if (state.view !== 'test') return;
    const items = [], sigs = new Set();
    const count = infinite ? 1 : state.testCount;
    for (let i = 0; i < count; i++) {
      const frac = infinite ? 0 : i / Math.max(1, count - 1);
      const lvl = infinite ? levels[0] : levels[Math.min(levels.length - 1, Math.floor(frac * levels.length))];
      const got = genForTestLevel(pool, lvl, sigs);
      if (!got) continue;
      sigs.add(got.sig);
      const q = got.q;
      items.push(newCurrentState(q, { fromTest: true, auto: false }));
    }
    if (!items.length) { state.builderMsg = 'Could not build questions from that choice. Pick more topics and try again.'; renderTest(); return; }
    if (!infinite) items.sort((a, b) => (a.q.difficulty - b.q.difficulty));
    state.test = { items, index: 0, finished: false, infinite, pool, levels, sigs };
    state.current = items[0];
    state.builderMsg = '';
    renderView(); scrollTop();
  }, 320);
}
function renderTestBuilder() {
  const host = $('#testHost');
  const sel = pickSet('test');
  const yearTopics = TOPICS.filter(t => state.filters.years.includes(t.year));
  const usable = yearTopics.filter(t => sel.has(t.id)).length;
  const counts = [5, 10, 15, 20, 'inf'];
  const countLbl = c => c === 'inf' ? 'Infinite' : String(c);
  const inf = state.testCount === 'inf';
  host.innerHTML = '<div class="test-builder"><div class="test-intro"><h2>Make a test paper</h2><p>Pick topics, choose how many questions and start. Questions are ordered from easier to harder. Pick Infinite to keep getting new questions in the selected topics until you press End test. Each question shows its estimated marks and time, using 1 minute per mark.</p></div>' +
    '<div class="controls-row builder-controls">' +
      '<div class="control-group"><span class="control-label">Questions</span><div class="chip-row">' + counts.map(c => '<button type="button" class="chip count-chip' + (state.testCount === c ? ' on' : '') + '" data-count="' + c + '" aria-pressed="' + (state.testCount === c) + '">' + countLbl(c) + '</button>').join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Difficulty</span><div class="chip-row">' + [1, 2, 3].map(diffChip).join('') + '</div></div>' +
      '<div class="control-group"><span class="control-label">Year</span><div class="chip-row">' + [1, 2].map(yearChip).join('') + '</div></div>' +
    '</div>' +
    '<div class="picker-tools"><button type="button" class="btn ghost small" data-act="pickall" data-mode="test">Select all</button><button type="button" class="btn ghost small" data-act="picknone" data-mode="test">Clear all</button>' +
    '<span class="pick-count">' + usable + ' topic' + (usable === 1 ? '' : 's') + ' ready, ' + (inf ? 'infinite questions' : state.testCount + ' questions, about ' + (state.testCount * 4) + ' marks') + '</span>' +
    '<button type="button" class="btn primary" data-act="starttest">' + (inf ? 'Start infinite practice ' : 'Start test ') + svgIcon('arrow') + '</button></div>' +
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
  const pct = t.infinite ? 100 : Math.round(((t.index + 1) / t.items.length) * 100);
  const qLabel = t.infinite ? 'Question ' + (t.index + 1) + ' (infinite)' : 'Question ' + (t.index + 1) + ' of ' + t.items.length;
  host.innerHTML = '<div class="test-runner">' +
    '<div class="test-top"><div class="test-progress"><div class="test-progress-label"><strong>' + qLabel + '</strong><span>' + sc.answered + ' answered</span></div>' +
    '<div class="progress-track' + (t.infinite ? ' infinite' : '') + '" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +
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
function setTestCount(c) { state.testCount = c === 'inf' ? 'inf' : (Number(c) || 10); state.builderMsg = ''; renderTest(); }
function testNext() {
  const t = state.test;
  if (!t) return;
  if (!t.infinite && t.index >= t.items.length - 1) { endTest(); return; }
  t.index++;
  if (t.infinite && t.index >= t.items.length) {
    const lvl = t.levels[t.index % t.levels.length];
    const got = genForTestLevel(t.pool, lvl, t.sigs);
    if (!got) { endTest(); return; }
    t.sigs.add(got.sig);
    t.items.push(newCurrentState(got.q, { fromTest: true, auto: false }));
  }
  state.current = t.items[t.index];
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

// progress view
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
  if (!confirm('Reset your stats, topic colours, review list and difficulty levels?')) return;
  state.stats = { right: 0, wrong: 0, streak: 0, best: 0 };
  state.mastery = {};
  state.revisit = [];
  state.adaptiveMap = {};
  state.sessionStreak = 0;
  state.adaptiveLevel = 1;
  save(); renderView();
}

// home page
function renderHome() {
  const host = $('#homeHost');
  if (!host) return;
  const nPure = TOPICS.filter(t => t.area === 'pure').length;
  const nStats = TOPICS.filter(t => t.area === 'stats').length;
  const nMech = TOPICS.filter(t => t.area === 'mechanics').length;
  const total = state.stats.right + state.stats.wrong;
  const acc = total ? Math.round(100 * state.stats.right / total) : 0;
  host.innerHTML = '<div class="home-page">' +
    '<section class="home-hero">' +
      '<div class="home-hero-copy"><span class="home-eyebrow">Quickfire A Level Maths revision</span>' +
      '<h2 class="home-title">One question at a time. <span class="home-title-accent">No fuss.</span></h2>' +
      '<p class="home-lead">SigmaMath is a free revision site for A Level Maths. Pick a topic, warm up, answer, then check the full working. Every question is generated fresh, so you can keep going for as long as you like.</p>' +
      '<div class="home-cta"><button type="button" class="btn primary lg" data-view="mixed-all">Start mixed practice ' + svgIcon('arrow') + '</button>' +
      '<button type="button" class="btn ghost lg" data-view="test">Make a test paper</button>' +
      '<button type="button" class="btn ghost lg" data-scroll="home-topics">Browse topics</button></div>' +
      '<div class="home-stats"><span class="home-stat"><b>' + TOPICS.length + '</b> topics</span><span class="home-stat"><b>' + total + '</b> answers checked</span><span class="home-stat"><b>' + acc + '%</b> accuracy</span><span class="home-stat"><b>' + state.stats.streak + '</b> current streak</span></div>' +
      '</div>' +
      '<div class="home-hero-art" aria-hidden="true"><div class="hero-tile t1">∑</div><div class="hero-tile t2">π</div><div class="hero-tile t3">√</div><div class="hero-tile t4">∞</div><div class="hero-ring"></div></div>' +
    '</section>' +
    '<section class="home-features" aria-label="Features">' +
      '<h3 class="home-h">What you can do</h3>' +
      '<div class="feature-grid">' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('bolt') + '</div><h4>Quickfire practice</h4><p>Warm up, standard and challenge questions for every topic. Questions change every time, so you never run out of practice.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('bulb') + '</div><h4>Step-by-step learning</h4><p>Take a small hint first, then a stronger one with the formula. Open a worked example to see a similar solved question, then reveal your solution one step at a time.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-mechanics">' + svgIcon('check') + '</div><h4>Exact answers</h4><p>Answers are in their simplest form. Where the working simplifies a fraction or surd, the unsimplified form is listed as an alternative too.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('calc') + '</div><h4>Calculator or no calculator</h4><p>Each question tells you whether a calculator is allowed. Non-calculator questions have exact answers you can get by hand. A calculator button opens the NumWorks simulator when you need it.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('puzzle') + '</div><h4>Problem solving</h4><p>Linked problems that join two topics, spot the mistake challenges, and which answer is wrong puzzles. They test your reasoning, not just the final number.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-mechanics">' + svgIcon('pen') + '</div><h4>Test maker</h4><p>Build a paper from any mix of topics. Pick 5, 10, 15 or 20 questions, or choose Infinite to keep getting new questions until you stop.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-pure">' + svgIcon('grid') + '</div><h4>Topic mix</h4><p>Choose exactly the topics you want to practise and switch between them in one set.</p></article>' +
        '<article class="feature-card"><div class="feature-ico area-stats">' + svgIcon('review') + '</div><h4>Learn from mistakes</h4><p>After a wrong answer, Explain my mistake points to the likely misunderstanding. Step up moves you to a harder level as you improve, and a wrong answer steps back down. Progress is saved in this browser.</p></article>' +
      '</div>' +
    '</section>' +
    '<section class="home-topics" id="home-topics" aria-label="Topics">' +
      '<h3 class="home-h">Topics covered</h3>' +
      '<div class="home-area-grid">' +
        '<div class="home-area-card area-pure"><h4><i class="area-dot area-pure"></i>Pure Maths <b>' + nPure + '</b></h4><p>Algebra, functions, quadratics, surds, coordinate geometry, sequences, trigonometry, exponentials and logarithms, differentiation, integration, vectors and numerical methods.</p><button type="button" class="btn ghost small" data-view="mixed-pure">Practise Pure Maths</button></div>' +
        '<div class="home-area-card area-stats"><h4><i class="area-dot area-stats"></i>Statistics <b>' + nStats + '</b></h4><p>Data summary, histograms, boxplots, regression, probability, conditional probability, discrete random variables, binomial and normal distributions, hypothesis testing and sampling.</p><button type="button" class="btn ghost small" data-view="mixed-stats">Practise Statistics</button></div>' +
        '<div class="home-area-card area-mechanics"><h4><i class="area-dot area-mechanics"></i>Mechanics <b>' + nMech + '</b></h4><p>SUVAT, vertical motion, projectiles, Newton laws, connected particles, friction, inclined planes, moments, work, energy, power, momentum and impulse.</p><button type="button" class="btn ghost small" data-view="mixed-mechanics">Practise Mechanics</button></div>' +
      '</div>' +
    '</section>' +
    '<section class="home-how" aria-label="How it works">' +
      '<h3 class="home-h">How it works</h3>' +
      '<ol class="home-steps">' +
        '<li><span>1</span><div><b>Pick a topic or mixed practice</b><p>Use the side panel to choose a single topic, an area or everything mixed together.</p></div></li>' +
        '<li><span>2</span><div><b>See the method, then try it yourself</b><p>Open a worked example for a similar solved question. Take a small hint first, then a stronger one if you are stuck. You can open the calculator on questions that allow it.</p></div></li>' +
        '<li><span>3</span><div><b>Reveal step by step and mark yourself</b><p>Reveal the solution one stage at a time, or show it all at once. Then tap Yes or No. If you get it wrong, Explain my mistake helps you find the slip. Your review list and progress update straight away.</p></div></li>' +
      '</ol>' +
      '<div class="home-note"><strong>Your progress lives in this browser only.</strong> There is no account and no server. Clearing browser data will reset your progress.</div>' +
    '</section>' +
    '<section class="home-cta-band"><div><h3>Ready for a quick question?</h3><p>Most questions take a minute or two. Start with Mixed practice or jump straight to a topic.</p></div><button type="button" class="btn primary lg" data-view="mixed-all">Start right now ' + svgIcon('arrow') + '</button></section>' +
  '</div>';
}

// problem solving
let probToken = 0;
function problemTopicsOf(p) {
  const seen = new Set(), out = [];
  (p.topics || []).forEach(t => { if (t && t.id && !seen.has(t.id)) { seen.add(t.id); out.push(t.id); } });
  return out;
}
function problemNeedsCalc(p) {
  if (p.format === 'multipart') return (p.parts || []).some(q => q.needsCalc);
  if (p.format === 'spot') return !!p.q.needsCalc;
  return (p.options || []).some(o => o.q.needsCalc);
}
function probCalcChip() { return '<span class="qstat-chip">' + svgIcon('calc') + ' Calculator allowed</span>'; }
function newProblem() { probToken++; state.problem = null; renderProblem(); }
function renderProblem() {
  const host = $('#problemHost');
  if (!host) return;
  updateHeader();
  const curFmt = MC.problem.FORMATS.find(f => f.id === state.problemFormat);
  const fmtChips = '<div class="problem-formats"><div class="chip-row">' +
    MC.problem.FORMATS.map(f => '<button type="button" class="chip prob-fmt-chip' + (state.problemFormat === f.id ? ' on' : '') + '" data-probformat="' + f.id + '" aria-pressed="' + (state.problemFormat === f.id) + '">' + esc(f.name) + '</button>').join('') +
    '</div><button type="button" class="btn primary small" data-act="probnext">New problem ' + svgIcon('shuffle') + '</button></div>';
  const intro = '<div class="problem-intro"><h2>Problem solving</h2><p>Mixed problems that pull different topics together, plus formats that make you check the reasoning. Reveal the full working, then mark yourself. You can mark yourself right or wrong and your progress updates.</p>' +
    (curFmt && curFmt.id !== 'all' ? '<p class="problem-format-note">' + esc(curFmt.blurb) + '</p>' : '') + fmtChips + '</div>';
  let s = state.problem;
  if (!s) {
    const token = ++probToken;
    host.innerHTML = '<div class="problem-page">' + intro + loadingHtml('Building a problem for you...') + '</div>';
    setTimeout(() => {
      if (token !== probToken || state.view !== 'problem' || state.problem) return;
      const fmt = state.problemFormat === 'all' ? null : state.problemFormat;
      let p = null;
      for (let k = 0; k < 6 && !p; k++) { try { p = MC.problem.generate(fmt); } catch (e) { p = null; } }
      state.problem = p ? { p, revealed: false, marked: null, choice: null } : null;
      renderProblem();
    }, 320);
    return;
  }
  let body;
  if (!s.p) {
    body = '<article class="qcard"><div class="empty-card inline"><div class="empty-ico">?</div><h2>Could not make a problem</h2><p>Press New problem to try again.</p><button type="button" class="btn primary" data-act="probnext">New problem</button></div></article>';
  } else if (s.p.format === 'multipart') body = problemMultipartHtml(s);
  else if (s.p.format === 'spot') body = problemSpotHtml(s);
  else body = problemOddHtml(s);
  host.innerHTML = '<div class="problem-page">' + intro + body + '</div>';
}
function problemMarkPanel(s) {
  if (s.marked === null) {
    return '<div class="mark-panel"><div class="mark-copy"><strong>Did you get it right?</strong><span>Compare your working with the solution above, then mark yourself honestly.</span></div>' +
      '<div class="mark-actions"><button type="button" class="btn good" data-act="probmark" data-result="right">Yes, got it right</button><button type="button" class="btn practice" data-act="probmark" data-result="wrong">No, needs practice</button></div></div>';
  }
  const right = s.marked === 'right';
  const title = right ? 'Marked right.' : 'Marked as needs practice.';
  const text = right ? 'Your streak is now ' + state.stats.streak + '.' : 'Read the worked solution, then try a new problem to check the method again.';
  let mistake = '';
  if (!right) {
    const p = s.p;
    let q = null;
    if (p.format === 'spot') q = p.q;
    else if (p.format === 'multipart') q = (p.parts || [])[0];
    else if (p.options) q = (p.options.find(o => o.wrong) || p.options[0] || {}).q;
    if (q) mistake = mistakeBoxHtml(q, null, true);
  }
  return '<div class="mark-panel marked"><div class="status ' + (right ? 'ok' : 'practice') + '"><span class="status-ico" aria-hidden="true">' + (right ? '✓' : '↻') + '</span><div class="status-copy"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></div></div>' + mistake +
    '<div class="next-row"><button type="button" class="btn primary" data-act="probnext">New problem ' + svgIcon('arrow') + '</button></div></div>';
}
function problemApply(result) {
  applyStats(result);
  const s = state.problem;
  if (!s) return;
  problemTopicsOf(s.p).forEach(id => {
    const m = state.mastery[id] || { r: 0, w: 0 };
    if (result === 'right') m.r++; else m.w++;
    state.mastery[id] = m;
  });
  save();
}
function problemMark(result) {
  const s = state.problem;
  if (!s || s.marked !== null) return;
  s.revealed = true; s.marked = result;
  problemApply(result);
  renderStats(); renderSidebar(); renderProblem();
}
function problemReveal() {
  const s = state.problem;
  if (!s || s.revealed) return;
  s.revealed = true;
  renderProblem();
  focusFirst('#probCard [data-act="probmark"]');
}
function problemPick(idx) {
  const s = state.problem;
  if (!s || s.revealed) return;
  s.choice = idx;
  s.autoNote = '';
  renderProblem();
}
function probMarkPills(p) {
  return (p.topics || []).slice(0, 4).map(t => '<span class="pill pill-topic" title="Topic in this problem"><i class="rag-dot rag-' + ragFor(t.id) + '"></i>' + esc(t.name) + '</span>' + pillYear(t.year) + pillArea(t.area)).join('');
}
function problemMultipartHtml(s) {
  const p = s.p;
  const area = p.topics[0] ? p.topics[0].area : 'pure';
  const marks = p.parts.reduce((sum, q) => sum + estimateMarks(q), 0);
  let h = '<article class="qcard prob-card area-' + area + '" id="probCard" data-glyph="∞">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Linked problem</span>' + probMarkPills(p) +
    '<span class="qstat-chip marks-chip">' + marks + ' marks</span><span class="qstat-chip time-chip">' + estimateTime(marks) + '</span>' +
    (problemNeedsCalc(p) ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator<span class="info-tip" tabindex="0" role="note" aria-label="About non-calculator questions" data-tip="A Level maths allows calculators for all papers, but you should be able to solve this question without one, giving answers in exact form when appropriate.">i</span></span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">' + esc(p.lead || 'Part (b) uses the result from part (a).') + '</p>';
  p.parts.forEach((q, i) => {
    const letter = i === 0 ? 'a' : 'b';
    h += '<section class="prob-part"><div class="prob-part-head"><span class="prob-part-tag">Part (' + letter + ')</span>' +
      '<span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span>' + pillArea(q.area) +
      (q.needsCalc ? '<span class="qstat-chip">Calculator allowed</span>' : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div>';
    h += '<p class="qprompt">' + inline(q.prompt) + '</p>';
    if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
    if (q.questionGraph) h += graphFig(q.questionGraph, 'Diagram');
    if (s.revealed) h += '<div class="prob-solution">' + solutionHtml({ q, route: 0 }, { full: true }) + '</div>';
    h += '</section>';
  });
  if (!s.revealed) h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  else h += problemMarkPanel(s);
  return h + '</article>';
}
function problemSpotHtml(s) {
  const p = s.p, q = p.q;
  const t = TOPIC_BY_ID[q.topicId];
  let h = '<article class="qcard prob-card area-' + (q.area || 'pure') + '" id="probCard" data-glyph="?">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Spot the mistake</span>' +
    '<span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span>' + (t ? pillYear(t.year) : '') + pillArea(q.area) +
    '<span class="qstat-chip marks-chip">3 marks</span><span class="qstat-chip time-chip">3 minutes</span>' +
    (q.needsCalc ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">One line of this worked solution has been changed so that it is wrong. Pick the wrong line, then reveal the answer.</p>';
  h += '<p class="qprompt">' + inline(q.prompt) + '</p>' + (q.tex ? '<div class="qplate">' + K(q.tex, true) + '</div>' : '');
  h += '<ol class="steps spot-steps">';
  p.steps.forEach((st, i) => {
    const chosen = s.choice === i;
    const isWrong = s.revealed && i === p.wrongIndex;
    h += '<li class="step spot-step' + (chosen ? ' chosen' : '') + (isWrong ? ' wrong-line' : '') + '"><button type="button" class="spot-pick" data-act="spotpick" data-idx="' + i + '"' + (s.revealed ? ' disabled' : '') + ' aria-pressed="' + chosen + '"><span class="step-num">' + (i + 1) + '</span><span class="step-body">' + (st.lead ? '<span class="step-lead">' + esc(st.lead) + '</span>' : '') + '<span class="steptex">' + K(st.tex, true) + '</span></span></button></li>';
  });
  h += '</ol>';
  if (s.revealed) {
    h += '<div class="answer-panel"><div class="ans-label">The wrong line was line ' + (p.wrongIndex + 1) + '</div><div class="answer">' + K(p.correctTex, true) + '</div><div class="prob-correct-note">Correct version: ' + K(p.correctTex, false) + '</div></div>';
        h += '<div class="prob-solution">' + solutionHtml({ q, route: 0 }, { full: true }) + '</div>';
    h += problemMarkPanel(s);
  } else {
    h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  }
  return h + '</article>';
}
function problemOddHtml(s) {
  const p = s.p;
  let h = '<article class="qcard prob-card area-pure" id="probCard" data-glyph="?">';
  h += '<div class="qcard-head"><div class="qmeta"><span class="pill prob-format-pill">Which answer is wrong?</span>' + probMarkPills(p) + '<span class="qstat-chip marks-chip">4 marks</span><span class="qstat-chip time-chip">4 minutes</span>' + (problemNeedsCalc(p) ? probCalcChip() : '<span class="qstat-chip nocalc-chip">No calculator</span>') + '</div><div class="qhead-tools">' + reportBtnHtml() + '</div></div>';
  h += '<p class="prob-lead">Four short questions from different topics. Exactly one claimed answer is wrong. Pick the wrong one, then reveal the answer.</p>';
  h += '<div class="odd-grid">';
  p.options.forEach((o, i) => {
    const q = o.q;
    const letter = 'ABCD'[i];
    const chosen = s.choice === i;
    const showWrong = s.revealed && o.wrong;
    h += '<div class="odd-option' + (chosen ? ' chosen' : '') + (showWrong ? ' wrong-line' : '') + '">' +
      '<button type="button" class="odd-pick" data-act="oddpick" data-idx="' + i + '"' + (s.revealed ? ' disabled' : '') + ' aria-pressed="' + chosen + '"><span class="odd-top"><span class="odd-letter">' + letter + '</span><span class="pill pill-topic"><i class="rag-dot rag-' + ragFor(q.topicId) + '"></i>' + esc(q.topicName) + '</span></span>' +
      '<span class="odd-q">' + inline(q.prompt) + (q.tex ? '<span class="odd-tex">' + K(q.tex, false) + '</span>' : '') + '</span>' +
      '<span class="odd-answer"><span class="odd-answer-label">Claimed answer</span>' + K(o.claimed || '?', false) + '</span>' +
      (s.revealed && o.wrong ? '<span class="odd-true"><span class="odd-answer-label">Correct answer</span>' + K(q.answerTex, false) + '</span>' : '') +
      '</button></div>';
  });
  h += '</div>';
  if (s.revealed) h += problemMarkPanel(s);
  else h += '<div class="qactions prob-actions"><button type="button" class="btn primary lg" data-act="probreveal">Reveal answer ' + svgIcon('arrow') + '</button><button type="button" class="btn ghost" data-act="probnext">New problem</button></div>';
  return h + '</article>';
}

// problem reports
const REPORT_TYPES = [
  { id: 'incorrect-question', label: 'Incorrect question', hint: 'The question itself is wrong or missing information.' },
  { id: 'incorrect-answer', label: 'Incorrect answer', hint: 'The answer shown is not the correct answer.' },
  { id: 'typo', label: 'Typo or wording', hint: 'A spelling, wording or maths formatting mistake.' },
  { id: 'makes-no-sense', label: 'Question does not make sense', hint: 'It is confusing or impossible to follow.' },
  { id: 'wrong-solution', label: 'Wrong worked solution', hint: 'One of the steps in the solution is wrong.' },
  { id: 'other', label: 'Something else', hint: 'Another problem with this question.' },
];
const REPORT_GITHUB_NEW = 'https://github.com/friendcodes/sigmamath/issues/new/choose';
let reportState = null;
let reportReturnFocus = null;
function reportBtnHtml() {
  return '<button type="button" class="report-open-btn" data-act="report" aria-label="Report a problem with this question" title="Report a problem with this question">' + svgIcon('flag') + '<span>Report</span></button>';
}
function reportConfig() {
  const cfg = window.SIGMAMATH_CONFIG || {};
  return {
    capEndpoint: typeof cfg.capEndpoint === 'string' && cfg.capEndpoint ? cfg.capEndpoint : '/cap/',
    reportEndpoint: typeof cfg.reportEndpoint === 'string' && cfg.reportEndpoint ? cfg.reportEndpoint : '/api/report',
  };
}
function reportContextFor(trigger) {
  if (trigger && trigger.getAttribute('data-report') === 'general') return { code: '', topic: '', difficulty: '', kind: 'general' };
  if (state.view === 'problem' && state.problem && state.problem.p) {
    const p = state.problem.p;
    if (p.format === 'multipart') {
      const parts = p.parts || [];
      return {
        code: parts.map(q => q.code).filter(Boolean).join(' + ').slice(0, 300),
        topic: (p.topics || []).map(t => t.name).filter(Boolean).join(', ').slice(0, 120),
        difficulty: parts[0] ? parts[0].difficulty : '', kind: 'problem',
      };
    }
    if (p.format === 'spot' && p.q) {
      return { code: String(p.q.code || ''), topic: String(p.q.topicName || ''), difficulty: p.q.difficulty || '', kind: 'problem' };
    }
    if (p.options) {
      return {
        code: p.options.map(o => o.q && o.q.code).filter(Boolean).join(' + ').slice(0, 300),
        topic: Array.from(new Set(p.options.map(o => o.q && o.q.topicName).filter(Boolean))).join(', ').slice(0, 120),
        difficulty: '', kind: 'problem',
      };
    }
  }
  const q = state.current && state.current.q;
  if (!q) return { code: '', topic: '', difficulty: '', kind: 'general' };
  return { code: String(q.code || ''), topic: String(q.topicName || ''), difficulty: q.difficulty || '', kind: 'question' };
}
function reportTypeCardsHtml(selected) {
  return REPORT_TYPES.map(t => {
    const on = selected === t.id;
    return '<label class="report-type' + (on ? ' on' : '') + '"><input type="radio" name="reportType" value="' + t.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="report-type-copy"><strong>' + esc(t.label) + '</strong><span>' + esc(t.hint) + '</span></span></label>';
  }).join('');
}
function reportContextHtml(ctx) {
  if (!ctx || !ctx.code) return '';
  return '<div class="report-context"><span class="report-context-label">Question</span><code class="report-code">' + esc(ctx.code) + '</code>' +
    (ctx.topic ? '<span class="report-context-topic">' + esc(ctx.topic) + '</span>' : '') + '</div>';
}
function reportFormHtml(rs) {
  const cfg = reportConfig();
  const ctx = rs.ctx || {};
  return '<form class="report-form" id="reportForm" novalidate>' +
    reportContextHtml(ctx) +
    '<div class="report-alert-slot" id="reportAlertSlot"></div>' +
    '<fieldset class="report-fieldset" id="reportTypeFieldset" aria-describedby="reportTypeHint">' +
      '<legend class="report-legend">What is wrong? <span class="report-req">Required</span></legend>' +
      '<p class="report-hint" id="reportTypeHint">Pick the one that fits best.</p>' +
      '<div class="report-types">' + reportTypeCardsHtml(rs.type) + '</div>' +
    '</fieldset>' +
    '<div class="report-field" id="reportDetailsField">' +
      '<label class="report-label" for="reportDetails">More details <span class="report-optional">(optional)</span></label>' +
      '<textarea id="reportDetails" class="report-textarea" name="details" rows="3" maxlength="1500" placeholder="Example: The answer says x = 5, but I worked out x = 7." aria-describedby="reportDetailsHint">' + esc(rs.details) + '</textarea>' +
      '<p class="report-hint" id="reportDetailsHint">Do not include personal information. ' + (ctx.code ? 'The question code is added automatically.' : 'The page address is added automatically.') + '</p>' +
    '</div>' +
    '<div class="report-cap">' +
      '<div class="report-cap-label">Human check <span class="report-req">Required</span></div>' +
      '<cap-widget data-cap-api-endpoint="' + esc(cfg.capEndpoint) + '" data-cap-i18n-initial-state="I am human" data-cap-i18n-solved-label="Verified"></cap-widget>' +
      '<p class="report-hint" id="reportCapHint">This stops spam. The check runs in your browser.</p>' +
    '</div>' +
    '<div class="report-actions"><button type="button" class="btn ghost" data-act="closereport">Cancel</button><button type="submit" class="btn primary" id="reportSubmit">Send report</button></div>' +
  '</form>';
}
function openReport(trigger) {
  const modal = $('#reportModal');
  if (!modal) return;
  if (document.body.classList.contains('calc-open')) closeCalc();
  reportReturnFocus = trigger || document.activeElement;
  reportState = { ctx: reportContextFor(trigger), type: '', details: '', submitting: false, error: '', fieldError: '', sent: null };
  const desc = $('#reportDesc');
  if (desc) desc.textContent = reportState.ctx.code
    ? (reportState.ctx.code.length > 80 ? 'This problem is attached automatically. Your report goes to the developer.' : 'Question ' + reportState.ctx.code + ' is attached automatically. Your report goes to the developer.')
    : 'Tell us what is wrong with the page. Your report goes to the developer.';
  modal.hidden = false;
  document.body.classList.add('report-open');
  const body = $('#reportBody');
  if (body) body.innerHTML = reportFormHtml(reportState);
  startReportCap();
  const dialog = $('#reportDialog');
  if (dialog) dialog.focus({ preventScroll: true });
}
function closeReport() {
  const modal = $('#reportModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('report-open');
  reportState = null;
  if (reportReturnFocus && document.body.contains(reportReturnFocus) && typeof reportReturnFocus.focus === 'function') {
    reportReturnFocus.focus({ preventScroll: true });
  }
  reportReturnFocus = null;
}
function reportAlertHtml(kind, text) {
  const ok = kind === 'ok';
  const action = ok || /github/i.test(text) ? '' : ' <a class="report-alert-link" href="' + REPORT_GITHUB_NEW + '" target="_blank" rel="noopener">Report it on GitHub instead</a>';
  return '<div class="report-alert ' + (ok ? 'ok' : 'err') + '" role="' + (ok ? 'status' : 'alert') + '"><span class="report-alert-ico" aria-hidden="true">' + (ok ? '✓' : '!') + '</span><div class="report-alert-copy"><span>' + esc(text) + '</span>' + action + '</div></div>';
}
function setReportError(text) {
  const slot = $('#reportAlertSlot');
  if (slot) slot.innerHTML = text ? reportAlertHtml('err', text) : '';
}
function clearReportFieldError() {
  if (!reportState || !reportState.fieldError) return;
  const which = reportState.fieldError;
  reportState.fieldError = '';
  if (which === 'type') {
    const fs = $('#reportTypeFieldset');
    if (fs) {
      fs.classList.remove('has-error');
      fs.removeAttribute('aria-invalid');
      fs.setAttribute('aria-describedby', 'reportTypeHint');
      const err = $('#reportTypeError');
      if (err) err.remove();
    }
  } else if (which === 'details') {
    const dfield = $('#reportDetailsField'), ta = $('#reportDetails');
    if (dfield) dfield.classList.remove('has-error');
    if (ta) { ta.removeAttribute('aria-invalid'); ta.setAttribute('aria-describedby', 'reportDetailsHint'); }
    const err = $('#reportDetailsError');
    if (err) err.remove();
  }
}
function clearReportError() {
  if (!reportState) return;
  if (reportState.error) { reportState.error = ''; setReportError(''); }
  clearReportFieldError();
}
function showReportFieldError(which) {
  const rs = reportState;
  if (!rs) return;
  rs.fieldError = which;
  rs.error = '';
  setReportError('');
  if (which === 'type') {
    const fs = $('#reportTypeFieldset');
    if (!fs) return;
    fs.classList.add('has-error');
    fs.setAttribute('aria-invalid', 'true');
    fs.setAttribute('aria-describedby', 'reportTypeHint reportTypeError');
    let err = $('#reportTypeError');
    if (!err) {
      err = document.createElement('p');
      err.className = 'report-field-error';
      err.id = 'reportTypeError';
      err.innerHTML = '<span aria-hidden="true">!</span>Choose what is wrong before sending.';
      fs.appendChild(err);
    }
  } else if (which === 'details') {
    const dfield = $('#reportDetailsField'), ta = $('#reportDetails');
    if (!dfield) return;
    dfield.classList.add('has-error');
    if (ta) { ta.setAttribute('aria-invalid', 'true'); ta.setAttribute('aria-describedby', 'reportDetailsHint reportDetailsError'); }
    let err = $('#reportDetailsError');
    if (!err) {
      err = document.createElement('p');
      err.className = 'report-field-error';
      err.id = 'reportDetailsError';
      err.innerHTML = '<span aria-hidden="true">!</span>Tell us a little about the problem before sending.';
      dfield.appendChild(err);
    }
  }
}
function setReportSubmitting(on) {
  const form = $('#reportForm');
  const btn = $('#reportSubmit');
  if (form) form.setAttribute('aria-busy', on ? 'true' : 'false');
  if (!btn) return;
  btn.disabled = !!on;
  btn.innerHTML = on ? '<span class="report-spinner" aria-hidden="true"></span>Sending…' : 'Send report';
}
function startReportCap() {
  const tryStart = () => {
    const w = document.querySelector('#reportForm cap-widget');
    if (!w) return true;
    if (typeof w.solve !== 'function') return false;
    try { Promise.resolve(w.solve()).catch(() => {}); } catch (e) { /* widget reports its own error */ }
    return true;
  };
  if (tryStart()) return;
  let tries = 0;
  const timer = setInterval(() => {
    if (tryStart() || ++tries > 40 || !reportState || reportState.submitting || reportState.sent) clearInterval(timer);
  }, 250);
}
function resetReportCap() {
  const wrap = document.querySelector('#reportForm .report-cap');
  const old = wrap && wrap.querySelector('cap-widget');
  if (!wrap || !old) return;
  const fresh = document.createElement('cap-widget');
  fresh.setAttribute('data-cap-api-endpoint', old.getAttribute('data-cap-api-endpoint') || reportConfig().capEndpoint);
  fresh.setAttribute('data-cap-i18n-initial-state', 'I am human');
  fresh.setAttribute('data-cap-i18n-solved-label', 'Verified');
  old.replaceWith(fresh);
  startReportCap();
}
function submitReport() {
  const rs = reportState;
  const form = $('#reportForm');
  if (!rs || !form || rs.submitting) return;
  const checked = form.querySelector('input[name="reportType"]:checked');
  const ta = $('#reportDetails');
  rs.type = checked ? checked.value : '';
  rs.details = ta ? ta.value : '';
  clearReportError();
  if (!rs.type) {
    showReportFieldError('type');
    if (!checked) { const first = form.querySelector('input[name="reportType"]'); if (first) first.focus({ preventScroll: true }); }
    return;
  }
  if (rs.type === 'other' && !rs.details.trim()) {
    showReportFieldError('details');
    if (ta) ta.focus({ preventScroll: true });
    return;
  }
  const widget = form.querySelector('cap-widget');
  const token = (widget && (widget.token || (widget.querySelector('input[name="cap-token"]') || {}).value)) || '';
  if (!token) {
    const capReady = !!(window.customElements && window.customElements.get('cap-widget'));
    setReportError(capReady ? 'Complete the human check before sending your report.' : 'The human check could not load. Check your connection, then try again.');
    if (widget && typeof widget.focus === 'function') widget.focus({ preventScroll: true });
    return;
  }
  rs.submitting = true;
  setReportSubmitting(true);
  fetch(reportConfig().reportEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: rs.type, details: rs.details.trim(), code: rs.ctx.code || '', topic: rs.ctx.topic || '',
      difficulty: rs.ctx.difficulty || '', page: location.href, 'cap-token': token,
    }),
  }).then(async res => {
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || !data || data.ok !== true) {
      const err = new Error((data && data.error) || 'The report could not be sent. Try again in a moment.');
      err.status = res.status;
      throw err;
    }
    return data;
  }).then(data => {
    if (reportState !== rs) return;
    rs.submitting = false;
    rs.sent = { id: data && data.id };
    const body = $('#reportBody');
    if (!body) return;
    const ref = rs.ctx.code ? (rs.ctx.code.length > 60 ? ' The question details were included.' : ' Question ' + rs.ctx.code + ' was included.') : '';
    body.innerHTML = '<div class="report-done">' + reportAlertHtml('ok', 'Thanks. Your report was sent to the developer.' + ref) +
      '<div class="report-actions"><button type="button" class="btn primary" data-act="closereport">Close</button></div></div>';
    const btn = body.querySelector('[data-act="closereport"]');
    if (btn) btn.focus({ preventScroll: true });
  }).catch(err => {
    if (reportState !== rs) return;
    rs.submitting = false;
    setReportSubmitting(false);
    let msg;
    if (err && err.status === 403) { msg = 'The human check was not accepted. Complete it again, then send your report.'; resetReportCap(); }
    else if (err && err.status === 429) msg = 'Too many reports were sent from this connection. Wait a few minutes and try again.';
    else if (err && err.status === 400) msg = err.message || 'Check the form and try again.';
    else if (err && err.status === 503) msg = 'Reporting is not available on this server yet.';
    else if (err && (err.status === 404 || err.status === 405)) msg = 'Reporting is not connected on this copy of the site.';
    else if (!err || !err.status) msg = 'Could not reach the server. Check your connection, then try again.';
    else msg = 'The report could not be sent. Try again in a moment.';
    rs.error = msg;
    setReportError(msg);
  });
}


// theme and mobile sidebar
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const btn = $('#themeBtn');
  if (btn) { const label = state.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; btn.setAttribute('aria-label', label); btn.title = label; }
}
function toggleTheme() { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); }
function isMobileNav() { return window.innerWidth <= 1024; }
function applySidebar() {
  document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px');
  const mobile = isMobileNav();
  const open = mobile ? document.body.classList.contains('nav-open') : state.sidebarOpen;
  document.body.classList.toggle('side-collapsed', !open && !mobile);
  $('#menuBtn').setAttribute('aria-expanded', String(open));
}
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
  if (focusMenu && wasOpen) $('#menuBtn').focus({ preventScroll: true });
  if (!isMobileNav()) closeOverlay(); else $('#menuBtn').setAttribute('aria-expanded', 'false');
}
function toggleSidebar() {
  if (isMobileNav()) {
    if (document.body.classList.contains('nav-open')) { closeOverlay(); $('#menuBtn').focus({ preventScroll: true }); }
    else openSidebar();
  } else {
    state.sidebarOpen = !state.sidebarOpen;
    save(); applySidebar();
  }
}
function initSidebarResize() {
  const handle = $('#sideResize');
  if (!handle) return;
  let dragging = false, startX = 0, startW = 0;
  const down = e => {
    if (isMobileNav()) return;
    dragging = true; startX = e.clientX; startW = state.sidebarWidth;
    document.body.classList.add('resizing');
    try { handle.setPointerCapture(e.pointerId); } catch (err) { /* some browsers dont support this */ }
    e.preventDefault();
  };
  const move = e => {
    if (!dragging) return;
    state.sidebarWidth = Math.max(210, Math.min(440, startW + e.clientX - startX));
    document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px');
  };
  const up = () => {
    if (!dragging) return;
    dragging = false; document.body.classList.remove('resizing'); save();
  };
  handle.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  handle.addEventListener('keydown', e => {
    if (isMobileNav()) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      state.sidebarWidth = Math.max(210, Math.min(440, state.sidebarWidth + (e.key === 'ArrowRight' ? 16 : -16)));
      document.documentElement.style.setProperty('--side-w', state.sidebarWidth + 'px'); save();
    }
  });
}

// event listeners
document.addEventListener('click', e => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  if (t.closest('#menuBtn')) { toggleSidebar(); return; }
  if (t.closest('#sidebarClose')) { closeSidebar(true); return; }
  if (t.closest('#scrim')) { closeOverlay(); return; }
  if (t.closest('#themeBtn')) { toggleTheme(); return; }
  if (t.closest('#brandLink')) { e.preventDefault(); selectView('home'); return; }
  const scrollBtn = t.closest('[data-scroll]');
  if (scrollBtn) {
    const el = document.getElementById(scrollBtn.getAttribute('data-scroll'));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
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
  const probFmtBtn = t.closest('[data-probformat]');
  if (probFmtBtn) { state.problemFormat = probFmtBtn.getAttribute('data-probformat'); state.problem = null; probToken++; renderProblem(); return; }
  const routeBtn = t.closest('[data-route]');
  if (routeBtn && state.current) { state.current.route = Number(routeBtn.getAttribute('data-route')) || 0; state.current.stage = 0; renderCurrentQuestion(); return; }
  const insertBtn = t.closest('[data-insert]');
  if (insertBtn) {
    const box = insertBtn.closest('.answer-box');
    let input = lastAnswerInput;
    if (!input || !document.body.contains(input) || (box && !box.contains(input))) input = box ? box.querySelector('.answer-input') : null;
    if (input) insertAnswerText(insertBtn.getAttribute('data-insert'), input);
    return;
  }
  const actBtn = t.closest('[data-act]');
  if (!actBtn) return;
  const act = actBtn.getAttribute('data-act');
  switch (act) {
    case 'hint': showHint(); break;
    case 'example': toggleExample(); break;
    case 'nextstep': showNextStep(); break;
    case 'allsteps': showAllSteps(); break;
    case 'calc': openCalc(); break;
    case 'closecalc': closeCalc(); break;
    case 'reveal': revealCurrent(); break;
    case 'checkanswer': checkAnswer(); break;
    case 'skip': case 'next': nextQuestion(true); break;
    case 'right': mark('right'); break;
    case 'wrong': mark('wrong'); break;
    case 'backlist': backToList(); break;
    case 'retry': retryReview(actBtn.getAttribute('data-id')); break;
    case 'remove': removeReview(actBtn.getAttribute('data-id')); break;
    case 'clear': clearReview(); break;
    case 'adaptive': state.filters.adaptive = !state.filters.adaptive; state.sessionStreak = 0; if (state.filters.adaptive) state.adaptiveLevel = recommendedLevel(state.view); saveAdaptiveForView(); save(); renderControls(); break;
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
    case 'probnext': newProblem(); break;
    case 'probreveal': problemReveal(); break;
    case 'probmark': problemMark(actBtn.getAttribute('data-result')); break;
    case 'spotpick': case 'oddpick': problemPick(Number(actBtn.getAttribute('data-idx'))); break;
    case 'report': openReport(actBtn); break;
    case 'closereport': closeReport(); break;
  }
});
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('answer-input')) lastAnswerInput = t;
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t && t.id === 'reportDetails' && reportState) {
    reportState.details = t.value;
    if (reportState.fieldError === 'details') clearReportFieldError();
    if (reportState.error) { reportState.error = ''; setReportError(''); }
  }
  if (!t || !t.classList || !t.classList.contains('answer-input') || !state.current) return;
  const key = t.getAttribute('data-field') || 'f0';
  const ans = getAnswers(state.current);
  ans[key] = t.value;
  if (key === 'f0') state.current.typed = t.value;
  updateAnswerPreview(t);
  clearAnswerResultUI(t);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t && t.name === 'reportType' && t.closest && t.closest('#reportForm') && reportState) {
    reportState.type = t.value;
    if (t.form) t.form.querySelectorAll('.report-type').forEach(l => l.classList.toggle('on', l.contains(t)));
    clearReportError();
    return;
  }
  if (t && t.id === 'sortSelect') {
    state.filters.sort = t.value; save(); renderSidebar(); renderControls();
  }
});
document.addEventListener('submit', e => {
  const form = e.target;
  if (form && form.id === 'reportForm') { e.preventDefault(); submitReport(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (reportState) { e.preventDefault(); closeReport(); return; }
    if (document.body.classList.contains('calc-open')) { e.preventDefault(); closeCalc(); return; }
    if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeSidebar(true); }
    return;
  }
  const target = e.target;
  if (reportState && e.key === 'Tab') {
    const dialog = $('#reportDialog');
    const items = dialog ? Array.from(dialog.querySelectorAll('button, input, textarea, select, a[href], cap-widget')).filter(el => !el.disabled && !el.hidden && el.getClientRects().length) : [];
    if (items.length) {
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) { e.preventDefault(); last.focus(); return; }
      if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); return; }
    }
    return;
  }
  if (reportState) return;
  if (document.body.classList.contains('calc-open') && e.key === 'Tab') {
    // keep keyboard focus inside the calculator modal
    const modal = $('#calcModal');
    const items = modal ? Array.from(modal.querySelectorAll('button, a[href], iframe, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled) : [];
    if (items.length) {
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); return; }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); return; }
    }
  }
  if (target && target.classList && target.classList.contains('answer-input') && e.key === 'Enter') { e.preventDefault(); checkAnswer(); return; }
  const tag = (target && target.tagName || '').toLowerCase();
  const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';
  if (isInput) return;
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
  if (!c.revealed && !isInput && e.key.toLowerCase() === 'e') { e.preventDefault(); toggleExample(); return; }
  if (!c.revealed) return;
  const k = e.key.toLowerCase();
  if (!solutionDone(c)) {
    if (k === 's' || k === 'arrowright') { e.preventDefault(); showNextStep(); return; }
    if (k === 'a') { e.preventDefault(); showAllSteps(); return; }
    return;
  }
  if (k === '1' && c.marked === null) { e.preventDefault(); mark('right'); }
  else if ((k === '2' || k === 'x') && c.marked === null) { e.preventDefault(); mark('wrong'); }
  else if (k === 'n' && c.marked !== null) {
    e.preventDefault();
    if (state.view === 'test') { if (state.test && state.test.index >= state.test.items.length - 1) endTest(); else testNext(); }
    else if (c.fromRevisit) backToList();
    else nextQuestion(true);
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1024 && document.body.classList.contains('nav-open')) closeOverlay();
  applySidebar();
});

// kick everything off
applyTheme();
applySidebar();
initSidebarResize();
loadAdaptiveForView(state.view);
renderView();
})();
