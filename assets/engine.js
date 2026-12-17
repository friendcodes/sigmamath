/* A-Level Maths Practice: engine assembly and legacy differentiation adapters */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic;
const D = root.DiffEngine, I = root.ImplicitEngine, V = root.InverseTrigEngine;

function legacyGen(pool, generator, mode, promptText) {
  return function (seed) {
    const r = U.rng((seed ^ 0x9e3779b9) >>> 0);
    const type = pool[r.int(0, pool.length - 1)];
    let item = null, lastErr = null;
    for (let j = 0; j < 5 && !item; j++) {
      try { item = generator(type, (seed + j * 104729) >>> 0); } catch (e) { lastErr = e; }
    }
    if (!item) throw lastErr || new Error('legacy generation failed');
    const sol = mode === 'implicit' ? I.explain(item) : mode === 'inverse' ? V.explain(item) : D.explain(item);
    return {
      legacy: true, source: mode === 'implicit' ? 'implicit' : mode === 'inverse' ? 'inverse' : 'diff', mode,
      item, sol, prompt: promptText, tex: mode === 'implicit' ? item.tex : 'y = ' + item.tex,
      answerTex: '', steps: [], difficulty: mode === 'inverse' || mode === 'implicit' ? 3 : 2,
    };
  };
}

if (D && I && V) {
  const essPool = Object.keys(D.MODES.essential.types);
  const singlePool = Object.keys(D.MODES.single.types);
  const comboPool = Object.keys(D.MODES.combined.types);
  topic({
    id: 'diff-essentials', area: 'pure', group: 'Differentiation', order: 60, legacy: true,
    name: 'Essential derivatives', blurb: 'Quickfire practice on standard derivatives: powers, exponentials, logs and trig.',
    gen: legacyGen(essPool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'essential', 'Differentiate with respect to $x$.'),
  });
  topic({
    id: 'diff-single-rule', area: 'pure', group: 'Differentiation', order: 70, legacy: true,
    name: 'Chain, product & quotient', blurb: 'Apply one differentiation rule at a time, with highlighted working.',
    gen: legacyGen(singlePool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'single', 'Differentiate with respect to $x$.'),
  });
  topic({
    id: 'diff-combined-rules', area: 'pure', group: 'Differentiation', order: 80, legacy: true,
    name: 'Combined rules', blurb: 'Chain, product and quotient rules together in one question.',
    gen: legacyGen(comboPool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'combined', 'Differentiate with respect to $x$.'),
  });
  topic({
    id: 'diff-implicit', area: 'pure', group: 'Differentiation', order: 90, legacy: true,
    name: 'Implicit differentiation', blurb: 'Differentiate terms in x and y, then make dy/dx the subject.',
    gen: legacyGen(Object.keys(I.TYPES), (t, s) => I.generateItem(t, s, I.FULL), 'implicit', 'Find $\\frac{dy}{dx}$ in terms of $x$ and $y$.'),
  });
  topic({
    id: 'diff-inverse-trig', area: 'pure', group: 'Differentiation', order: 100, legacy: true,
    name: 'Inverse trig derivatives', blurb: 'Differentiate arcsin, arccos and arctan with full reasoning.',
    gen: legacyGen(Object.keys(V.TYPES), (t, s) => V.generateItem(t, s, V.FULL), 'inverse', 'Differentiate with respect to $x$.'),
  });
}

MC.AREAS = [
  { id: 'pure', name: 'Pure Maths', blurb: 'Algebra, geometry, sequences, trig, calculus, vectors and numerical methods.' },
  { id: 'stats', name: 'Statistics', blurb: 'Data, probability, distributions and hypothesis testing.' },
  { id: 'mechanics', name: 'Mechanics', blurb: 'Kinematics, forces, moments, projectiles and energy.' },
];
// Year group for each topic (Year 1 = first year of A Level, Year 2 = second year)
const TOPIC_YEAR = {
  'indices-surds': 1, quadratics: 1, simultaneous: 1, inequalities: 1, 'factor-theorem': 1, binomial: 1,
  'partial-fractions': 2, functions: 2, transformations: 1, proof: 1,
  'straight-lines': 1, circles: 1, parametric: 2, arithmetic: 2, geometric: 2,
  'trig-equations': 1, 'trig-identities': 2, 'r-form': 2, 'radians-sectors': 2,
  logarithms: 2, 'exp-modelling': 2,
  'tangents-normals': 1, 'stationary-points': 1, optimisation: 1, 'rates-of-change': 1, 'parametric-calculus': 2,
  'indefinite-integrals': 1, 'definite-area': 1, 'integration-substitution': 2, 'integration-parts': 2,
  'integration-partial-fractions': 2, 'differential-equations': 2, trapezium: 2, 'volumes-revolution': 2,
  vectors: 2, 'vectors-3d': 2, 'numerical-methods': 2,
  'diff-essentials': 2, 'diff-single-rule': 2, 'diff-combined-rules': 2, 'diff-implicit': 2, 'diff-inverse-trig': 2,
  'data-summary': 1, histograms: 1, 'boxplots-outliers': 1, 'regression-correlation': 1,
  'probability-rules': 1, 'conditional-probability': 2, 'discrete-random-variables': 1,
  'binomial-distribution': 1, 'normal-distribution': 2, 'hypothesis-testing': 1, 'correlation-hypothesis': 2,
  'sampling-methods': 2,
  suvat: 1, 'vertical-motion': 1, 'kinematics-calculus': 2, projectiles: 2, 'newton-laws': 1,
  'connected-particles': 1, friction: 1, 'inclined-planes': 2, moments: 2, 'work-energy-power': 1, 'momentum-impulse': 2,
};
MC.TOPICS.forEach(t => {
  t.year = TOPIC_YEAR[t.id] || 1;
  t.avgDifficulty = 0;
});
MC.YEAR_LABEL = { 1: 'Year 1', 2: 'Year 2' };
// Topics designed to be done without a calculator. Every other topic shows a calculator hint.
const NO_CALC_TOPICS = {
  'indices-surds': 1, quadratics: 1, simultaneous: 1, inequalities: 1, 'factor-theorem': 1, binomial: 1,
  'partial-fractions': 1, functions: 1, transformations: 1, proof: 1, 'straight-lines': 1, circles: 1, parametric: 1,
  arithmetic: 1, geometric: 1, 'trig-equations': 1, 'trig-identities': 1, vectors: 1,
  'diff-essentials': 1, 'diff-single-rule': 1, 'diff-combined-rules': 1, 'diff-implicit': 1, 'diff-inverse-trig': 1,
};
MC.needsCalculator = function (topicId) { return !NO_CALC_TOPICS[topicId]; };
const AREA_ORDER = { pure: 1, stats: 2, mechanics: 3 };
const GROUP_ORDER = ['Algebra & functions', 'Coordinate geometry', 'Sequences & series', 'Trigonometry', 'Exponentials & logarithms', 'Differentiation', 'Integration', 'Vectors & numerical methods', 'Data & sampling', 'Probability', 'Distributions', 'Hypothesis testing', 'Kinematics', 'Dynamics & forces', 'Statics & energy'];
MC.sortedTopics = function () {
  return MC.TOPICS.slice().sort((a, b) => (AREA_ORDER[a.area] - AREA_ORDER[b.area]) || (GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)) || ((a.order || 0) - (b.order || 0)));
};
MC.topicById = function (id) { return MC.TOPICS.find(t => t.id === id); };
MC.generate = function (topicId, seed) {
  const t = MC.topicById(topicId);
  if (!t) throw new Error('Unknown topic: ' + topicId);
  const out = t.gen(seed >>> 0);
  out.topicId = topicId; out.seed = seed >>> 0;
  out.code = topicId + '-' + (seed >>> 0);
  out.group = t.group; out.area = t.area; out.topicName = t.name;
  return out;
};
if (typeof module !== 'undefined' && module.exports) module.exports = MC;
})(typeof window !== 'undefined' ? window : globalThis);
