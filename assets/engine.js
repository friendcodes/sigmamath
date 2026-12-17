/* A-Level Maths Practice: engine assembly and legacy differentiation adapters */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic;
const D = root.DiffEngine, I = root.ImplicitEngine, V = root.InverseTrigEngine;

function legacyGen(pool, generator, mode, promptText, levelPools) {
  return function (seed, level) {
    const lvl = (level === 1 || level === 2 || level === 3) ? level : 2;
    const usePool = (levelPools && levelPools[lvl] && levelPools[lvl].length) ? levelPools[lvl] : pool;
    const r = U.rng((seed ^ 0x9e3779b9) >>> 0);
    const type = usePool[r.int(0, usePool.length - 1)];
    let item = null, lastErr = null;
    for (let j = 0; j < 8 && !item; j++) {
      try { item = generator(type, (seed + j * 104729) >>> 0); } catch (e) { lastErr = e; }
    }
    if (!item) throw lastErr || new Error('legacy generation failed');
    const sol = mode === 'implicit' ? I.explain(item) : mode === 'inverse' ? V.explain(item) : D.explain(item);
    return {
      legacy: true, source: mode === 'implicit' ? 'implicit' : mode === 'inverse' ? 'inverse' : 'diff', mode,
      item, sol, prompt: promptText, tex: mode === 'implicit' ? item.tex : 'y = ' + item.tex,
      answerTex: '', steps: [], difficulty: lvl,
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
    gen: legacyGen(essPool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'essential', 'Differentiate with respect to $x$.', {
      1: ['ess_power', 'ess_exp_e', 'ess_trig'],
      2: essPool,
      3: ['ess_rtrig', 'ess_log_a', 'ess_ln', 'ess_exp_a', 'ess_linear'],
    }),
  });
  topic({
    id: 'diff-single-rule', area: 'pure', group: 'Differentiation', order: 70, legacy: true,
    name: 'Chain, product & quotient', blurb: 'Apply one differentiation rule at a time, with highlighted working.',
    gen: legacyGen(singlePool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'single', 'Differentiate with respect to $x$.', {
      1: ['single_chain'],
      2: ['single_product', 'single_chain'],
      3: ['single_quotient', 'single_product'],
    }),
  });
  topic({
    id: 'diff-combined-rules', area: 'pure', group: 'Differentiation', order: 80, legacy: true,
    name: 'Combined rules', blurb: 'Chain, product and quotient rules together in one question.',
    gen: legacyGen(comboPool, (t, s) => D.generateItem(t, s, D.FULL_MASK), 'combined', 'Differentiate with respect to $x$.', {
      1: ['product_chain'],
      2: ['product_chain', 'quotient_chain', 'chain_chain'],
      3: comboPool,
    }),
  });
  topic({
    id: 'diff-implicit', area: 'pure', group: 'Differentiation', order: 90, legacy: true,
    name: 'Implicit differentiation', blurb: 'Differentiate terms in x and y, then make dy/dx the subject.',
    gen: legacyGen(Object.keys(I.TYPES), (t, s) => I.generateItem(t, s, I.FULL), 'implicit', 'Find $\\frac{dy}{dx}$ in terms of $x$ and $y$.', {
      1: ['imp_poly'],
      2: ['imp_poly', 'imp_exp', 'imp_poly_prod'],
      3: ['imp_exp_prod', 'imp_poly_prod'],
    }),
  });
  topic({
    id: 'diff-inverse-trig', area: 'pure', group: 'Differentiation', order: 100, legacy: true,
    name: 'Inverse trig derivatives', blurb: 'Differentiate arcsin, arccos and arctan with full reasoning.',
    gen: legacyGen(Object.keys(V.TYPES), (t, s) => V.generateItem(t, s, V.FULL), 'inverse', 'Differentiate with respect to $x$.', {
      1: ['inv_x'],
      2: ['inv_lin'],
      3: ['inv_quad', 'inv_lin'],
    }),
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
const AREA_ORDER = { pure: 1, stats: 2, mechanics: 3 };
const GROUP_ORDER = ['Algebra & functions', 'Coordinate geometry', 'Sequences & series', 'Trigonometry', 'Exponentials & logarithms', 'Differentiation', 'Integration', 'Vectors & numerical methods', 'Data & sampling', 'Probability', 'Distributions', 'Hypothesis testing', 'Kinematics', 'Dynamics & forces', 'Statics & energy'];
MC.sortedTopics = function () {
  return MC.TOPICS.slice().sort((a, b) => (AREA_ORDER[a.area] - AREA_ORDER[b.area]) || (GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)) || ((a.order || 0) - (b.order || 0)));
};
MC.topicById = function (id) { return MC.TOPICS.find(t => t.id === id); };
// Short hints, one per topic. Shown only when the learner presses the Hint button.
const TOPIC_HINTS = {
  'indices-surds': 'Write each surd in the form $a\\sqrt{b}$ and look for like terms or a conjugate.',
  quadratics: 'Try factorising first. For completing the square, halve the coefficient of $x$.',
  simultaneous: 'Substitute the linear equation into the quadratic, then solve for $x$.',
  inequalities: 'Find the critical values first, then sketch the quadratic to read off the sign.',
  'factor-theorem': 'A factor $(x - p)$ means $f(p) = 0$. Try small integer values of $p$.',
  binomial: 'Use $\\binom{n}{r}a^{n-r}b^r$ and count carefully which power of $x$ you need.',
  'partial-fractions': 'Write the fraction as $\\frac{A}{\\text{first factor}} + \\frac{B}{\\text{second factor}}$, then compare coefficients or substitute values.',
  functions: 'Swap $x$ and $y$, then make $y$ the subject. Check the domain for restricted functions.',
  transformations: 'Match each change inside the bracket to a horizontal effect, and each change outside to a vertical effect. Signs inside the bracket are reversed.',
  proof: 'Start from the definition of the statement, write the algebra clearly, and finish with the required conclusion.',
  'straight-lines': 'Use $m = \\frac{y_2 - y_1}{x_2 - x_1}$, then $y - y_1 = m(x - x_1)$.',
  circles: 'The circle $(x-a)^2+(y-b)^2=r^2$ has centre $(a,b)$ and radius $r$. Complete the square to get this form.',
  parametric: 'Eliminate $t$ by making $t$ the subject of one equation and substituting it into the other.',
  arithmetic: 'Use $u_n = a + (n-1)d$ and $S_n = \\frac{n}{2}(2a + (n-1)d)$.',
  geometric: 'Use $u_n = ar^{n-1}$ and $S_\\infty = \\frac{a}{1-r}$ for $|r|<1$.',
  'trig-equations': 'Find the principal value, then use the symmetry or period of the trig function to find all solutions in the range.',
  'trig-identities': 'Recall $\\sin^2\\theta + \\cos^2\\theta = 1$, the double-angle formulas and exact values for special angles.',
  'r-form': 'Write $R = \\sqrt{a^2 + b^2}$ and match coefficients with $R\\sin(x + \\alpha) = R\\sin x\\cos\\alpha + R\\cos x\\sin\\alpha$.',
  'radians-sectors': 'Use $s = r\\theta$ and $A = \\frac{1}{2}r^2\\theta$, with $\\theta$ in radians.',
  logarithms: 'Use the log laws: $\\log a + \\log b = \\log(ab)$ and $\\log a^k = k\\log a$. Check for rejected solutions.',
  'exp-modelling': 'Substitute the given value into the model, or take logs of both sides to find the unknown constant or time.',
  'tangents-normals': 'Differentiate to find the gradient at the point. The normal gradient is $-1/m$.',
  'stationary-points': 'Set $dy/dx = 0$, then use the second derivative (or a sign check) to classify each point.',
  optimisation: 'Write the quantity to optimise in terms of one variable, then set its derivative to zero.',
  'rates-of-change': 'Use the chain rule to connect the rates, for example $\\frac{dV}{dt} = \\frac{dV}{dr}\\frac{dr}{dt}$.',
  'parametric-calculus': 'Use $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$.',
  'indefinite-integrals': 'Rewrite each term as a power of $x$, add 1 to the power, then divide by the new power. Remember $+ c$.',
  'definite-area': 'Integrate, then substitute the upper limit minus the lower limit.',
  'integration-substitution': 'Choose $u$ to be the inner function, find $du$, and change the limits if the integral is definite.',
  'integration-parts': 'Use $\\int u\\,\\frac{dv}{dx}\\,dx = uv - \\int v\\,\\frac{du}{dx}\\,dx$ and choose $u$ as the term that simplifies when differentiated.',
  'integration-partial-fractions': 'Split into partial fractions first, then integrate each term as a logarithm.',
  'differential-equations': 'Separate the variables so all $y$ terms are on one side and all $x$ terms are on the other, then integrate.',
  trapezium: 'Use $\\frac{h}{2}[y_0 + y_n + 2(y_1 + \\dots + y_{n-1})]$ with $h = \\frac{b-a}{n}$.',
  'volumes-revolution': 'Use $V = \\pi\\int y^2\\,dx$ between the correct limits.',
  vectors: 'Use the magnitude formula, and the dot product $a\\cdot b = 0$ for perpendicular vectors.',
  'vectors-3d': 'Use the 3D magnitude formula and the vector equation of a line $r = a + tb$.',
  'numerical-methods': 'Substitute carefully and round at each step. For Newton-Raphson use $x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}$.',
  'diff-essentials': 'Learn the standard derivatives of powers, exponentials, logs and trig functions.',
  'diff-single-rule': 'Identify the rule you need: chain, product or quotient. Write $u$ and $v$ clearly first.',
  'diff-combined-rules': 'Split the expression into parts, apply the chain rule to each inner function, and combine with the product or quotient rule.',
  'diff-implicit': 'Differentiate each term with respect to $x$. For every $y$ term, multiply by $\\frac{dy}{dx}$, then collect the $\\frac{dy}{dx}$ terms.',
  'diff-inverse-trig': 'Use the standard inverse trig results, then apply the chain rule to the inner function.',
  'data-summary': 'Order the data, find the median and quartiles carefully, then use the formulas for mean, IQR and standard deviation.',
  histograms: 'Frequency density $= \\text{frequency} \\div \\text{class width}$.',
  'boxplots-outliers': 'Outliers lie beyond $Q_1 - 1.5\\,\\text{IQR}$ or $Q_3 + 1.5\\,\\text{IQR}$.',
  'regression-correlation': 'Use $b = \\frac{S_{xy}}{S_{xx}}$ and the regression line $y - \\bar{y} = b(x - \\bar{x})$.',
  'probability-rules': 'Use the addition rule and check whether events are independent with $P(A\\cap B) = P(A)P(B)$.',
  'conditional-probability': 'Use $P(A|B) = \\frac{P(A\\cap B)}{P(B)}$, or draw a tree diagram and remember to multiply along branches.',
  'discrete-random-variables': 'Probabilities add to 1. Use $E(X) = \\sum xP(X=x)$ and $Var(X) = E(X^2) - [E(X)]^2$.',
  'binomial-distribution': 'Use $X \\sim B(n,p)$ with $P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}$. For cumulative probabilities add the terms or use the complement.',
  'normal-distribution': 'Standardise with $z = \\frac{x-\\mu}{\\sigma}$, sketch the curve and use the symmetry of the normal distribution.',
  'hypothesis-testing': 'State the null and alternative hypotheses, find the critical region or p-value, then compare and write the conclusion in context.',
  'correlation-hypothesis': 'Use the product moment correlation coefficient formula and compare with the critical value from the table.',
  'sampling-methods': 'Name each method by its defining feature, and explain why the sample is or is not representative.',
  suvat: 'Write down the SUVAT values you know, choose the equation that uses only those and the unknown, and check the sign convention.',
  'vertical-motion': 'Take one direction as positive (usually upwards), then use $a = -g$ and $s = ut + \\frac{1}{2}at^2$.',
  'kinematics-calculus': 'Differentiate displacement to get velocity and again for acceleration. Integrate to go back the other way.',
  projectiles: 'Resolve velocity into horizontal and vertical components, then treat the two motions separately with time $t$ shared.',
  'newton-laws': 'Draw a force diagram, resolve in the direction of motion, then apply $F = ma$.',
  'connected-particles': 'Write an equation of motion for each particle, with the same acceleration and tension linked by the string.',
  friction: 'Find the normal reaction $R$ first, then use $F \\le \\mu R$ or $F = \\mu R$ at limiting equilibrium.',
  'inclined-planes': 'Resolve weight into components parallel and perpendicular to the plane: $W\\sin\\theta$ down the plane and $W\\cos\\theta$ into it.',
  moments: 'Take moments about a point to eliminate an unknown force. For equilibrium, clockwise moments equal anticlockwise moments.',
  'work-energy-power': 'Use work $=$ force $\\times$ distance, $KE = \\frac{1}{2}mv^2$, $PE = mgh$ and power $=$ work $\\div$ time.',
  'momentum-impulse': 'Use conservation of momentum $m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$ and impulse $= Ft = mv - mu$.',
};
MC.TOPIC_HINTS = TOPIC_HINTS;
MC.TOPICS.forEach(t => { if (!t.hint) t.hint = TOPIC_HINTS[t.id] || ''; });

// Topics where questions are, by default, non-calculator. A question can override
// this with its own `calc` field (true = calculator allowed, false = no calculator).
const NO_CALC_TOPICS = new Set([
  'indices-surds', 'quadratics', 'simultaneous', 'inequalities', 'factor-theorem', 'binomial',
  'partial-fractions', 'functions', 'transformations', 'proof', 'straight-lines', 'circles',
  'parametric', 'arithmetic', 'geometric', 'trig-identities', 'r-form', 'radians-sectors',
  'vectors', 'vectors-3d', 'tangents-normals', 'stationary-points', 'optimisation',
  'rates-of-change', 'parametric-calculus', 'indefinite-integrals', 'definite-area',
  'integration-substitution', 'integration-parts', 'integration-partial-fractions',
  'differential-equations', 'volumes-revolution',
  'diff-essentials', 'diff-single-rule', 'diff-combined-rules', 'diff-implicit', 'diff-inverse-trig',
]);
MC.NO_CALC_TOPICS = NO_CALC_TOPICS;
function needsCalculator(out) {
  if (out.calc === true) return true;
  if (out.calc === false) return false;
  return !NO_CALC_TOPICS.has(out.topicId);
}

MC.generate = function (topicId, seed, level) {
  const t = MC.topicById(topicId);
  if (!t) throw new Error('Unknown topic: ' + topicId);
  const lvl = (level === 1 || level === 2 || level === 3) ? level : null;
  const out = t.gen(seed >>> 0, lvl || undefined);
  out.topicId = topicId; out.seed = seed >>> 0;
  out.code = topicId + '-' + (seed >>> 0);
  out.group = t.group; out.area = t.area; out.topicName = t.name;
  if (lvl) out.difficulty = lvl;
  out.difficulty = Math.max(1, Math.min(3, Number(out.difficulty) || 2));
  out.diffLevel = out.difficulty;
  out.hint = out.hint || t.hint || TOPIC_HINTS[topicId] || '';
  out.needsCalc = needsCalculator(out);
  return out;
};
if (typeof module !== 'undefined' && module.exports) module.exports = MC;
})(typeof window !== 'undefined' ? window : globalThis);
