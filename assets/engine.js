/* wires the topics together and adds the legacy differentiation topics */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic;
const D = root.DiffEngine, I = root.ImplicitEngine, V = root.InverseTrigEngine;

function legacyGen(pool, generator, mode, promptText, levelPools) {
  return function (seed, level) {
    const lvl = (level === 1 || level === 2 || level === 3) ? level : 2;
    const usePool = (levelPools && levelPools[lvl] && levelPools[lvl].length) ? levelPools[lvl] : pool;
    const r = U.rng((seed ^ 0x9e3779b9) >>> 0);
    let item = null, sol = null, lastErr = null;
    for (let j = 0; j < 8 && !item; j++) {
      const type = usePool[r.int(0, usePool.length - 1)];
      try {
        const it = generator(type, (seed + j * 104729) >>> 0);
        const s = mode === 'implicit' ? I.explain(it) : mode === 'inverse' ? V.explain(it) : D.explain(it);
        if (it && s) { item = it; sol = s; }
      } catch (e) { lastErr = e; }
    }
    if (!item) throw lastErr || new Error('legacy generation failed');
    return {
      legacy: true, source: mode === 'implicit' ? 'implicit' : mode === 'inverse' ? 'inverse' : 'diff', mode,
      item, sol, hint: item.hint || '', hintStrong: item.hintStrong || '', prompt: promptText, tex: mode === 'implicit' ? item.tex : 'y = ' + item.tex,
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
// which year each topic belongs to
const TOPIC_YEAR = {
  // Year 1 (AS) Pure
  proof: 1, 'indices-surds': 1, quadratics: 1, simultaneous: 1, inequalities: 1, 'factor-theorem': 1,
  functions: 1, transformations: 1, 'straight-lines': 1, circles: 1, binomial: 1,
  'radians-sectors': 1, 'trig-equations': 1, 'trig-identities': 1, logarithms: 1, 'exp-modelling': 1,
  'diff-essentials': 1, 'tangents-normals': 1, 'stationary-points': 1,
  'indefinite-integrals': 1, 'definite-area': 1, trapezium: 1, vectors: 1,
  // Year 2 (A Level) Pure
  'partial-fractions': 2, parametric: 2, arithmetic: 2, geometric: 2, 'r-form': 2,
  optimisation: 2, 'rates-of-change': 2, 'diff-single-rule': 2, 'diff-combined-rules': 2,
  'diff-inverse-trig': 2, 'parametric-calculus': 2, 'diff-implicit': 2, 'volumes-revolution': 2,
  'integration-substitution': 2, 'integration-parts': 2, 'integration-partial-fractions': 2,
  'differential-equations': 2, 'numerical-methods': 2, 'vectors-3d': 2,
  // Year 1 Statistics
  'sampling-methods': 1, histograms: 1, 'large-data-set': 1, 'boxplots-outliers': 1,
  'regression-correlation': 1, 'data-summary': 1, 'conditional-probability': 1,
  'binomial-distribution': 1, 'hypothesis-testing': 1,
  // Year 2 Statistics
  'probability-rules': 2, 'discrete-random-variables': 2, 'normal-distribution': 2,
  'correlation-hypothesis': 2,
  // Year 1 Mechanics
  'distance-time-graphs': 1, suvat: 1, 'kinematics-calculus': 1, 'vertical-motion': 1,
  'newton-laws': 1, 'connected-particles': 1, moments: 1,
  // Year 2 Mechanics
  projectiles: 2, 'inclined-planes': 2, 'work-energy-power': 2, 'momentum-impulse': 2, friction: 2,
};
const TOPIC_SPEC = {
  'proof': { code: '1.1', title: 'Proof' },
  'indices-surds': { code: '2.1-2.2', title: 'Indices and surds' },
  'quadratics': { code: '2.3', title: 'Quadratic functions' },
  'simultaneous': { code: '2.4', title: 'Simultaneous equations' },
  'inequalities': { code: '2.5', title: 'Inequalities' },
  'factor-theorem': { code: '2.6', title: 'Polynomials' },
  'binomial': { code: '4.1', title: 'Binomial expansion' },
  'partial-fractions': { code: '2.10', title: 'Partial fractions' },
  'functions': { code: '2.8', title: 'Composite and inverse functions' },
  'transformations': { code: '2.9', title: 'Transformations' },
  'straight-lines': { code: '3.1', title: 'Straight lines' },
  'circles': { code: '3.2', title: 'Circles' },
  'parametric': { code: '3.3', title: 'Parametric curves' },
  'arithmetic': { code: '4.4', title: 'Arithmetic sequences' },
  'geometric': { code: '4.5', title: 'Geometric sequences' },
  'trig-equations': { code: '5.1-5.7', title: 'Trigonometry' },
  'trig-identities': { code: '5.5', title: 'Trigonometric identities' },
  'r-form': { code: '5.6', title: 'a cos x + b sin x' },
  'radians-sectors': { code: '5.1', title: 'Radian measure' },
  'logarithms': { code: '6.3-6.4', title: 'Logarithms' },
  'exp-modelling': { code: '6.7', title: 'Exponential modelling' },
  'tangents-normals': { code: '7.3', title: 'Tangents and normals' },
  'stationary-points': { code: '7.3', title: 'Stationary points' },
  'optimisation': { code: '7.3', title: 'Optimisation' },
  'rates-of-change': { code: '7.4', title: 'Connected rates of change' },
  'parametric-calculus': { code: '7.5', title: 'Parametric differentiation' },
  'indefinite-integrals': { code: '8.2', title: 'Indefinite integration' },
  'definite-area': { code: '8.3', title: 'Definite integrals' },
  'integration-substitution': { code: '8.5', title: 'Integration by substitution' },
  'integration-parts': { code: '8.5', title: 'Integration by parts' },
  'integration-partial-fractions': { code: '8.6', title: 'Partial fractions integration' },
  'differential-equations': { code: '8.7', title: 'Differential equations' },
  'trapezium': { code: '9.4', title: 'Numerical integration' },
  'volumes-revolution': { code: '8.3', title: 'Volumes of revolution' },
  'vectors': { code: '10.1-10.5', title: 'Vectors' },
  'vectors-3d': { code: '10.1-10.4', title: 'Vectors in 3D' },
  'numerical-methods': { code: '9.1-9.3', title: 'Numerical methods' },
  'diff-essentials': { code: '7.2', title: 'Differentiation' },
  'diff-single-rule': { code: '7.4', title: 'Differentiation rules' },
  'diff-combined-rules': { code: '7.4', title: 'Combined differentiation' },
  'diff-implicit': { code: '7.5', title: 'Implicit differentiation' },
  'diff-inverse-trig': { code: '7.4', title: 'Inverse trig derivatives' },
  'data-summary': { code: '2.3', title: 'Measures of central tendency' },
  'histograms': { code: '2.1', title: 'Data presentation' },
  'boxplots-outliers': { code: '2.1-2.4', title: 'Box plots and outliers' },
  'regression-correlation': { code: '2.2', title: 'Regression and correlation' },
  'probability-rules': { code: '3.1', title: 'Probability' },
  'conditional-probability': { code: '3.2', title: 'Conditional probability' },
  'discrete-random-variables': { code: '4.1', title: 'Discrete distributions' },
  'binomial-distribution': { code: '4.1', title: 'Binomial distribution' },
  'normal-distribution': { code: '4.2', title: 'Normal distribution' },
  'hypothesis-testing': { code: '5.2', title: 'Hypothesis testing' },
  'correlation-hypothesis': { code: '5.1', title: 'Hypothesis testing for correlation' },
  'sampling-methods': { code: '1.1', title: 'Statistical sampling' },
  'large-data-set': { code: '2.1', title: 'Large data set' },
  'distance-time-graphs': { code: '7.2', title: 'Displacement-time graphs' },
  'suvat': { code: '7.3', title: 'Constant acceleration' },
  'vertical-motion': { code: '7.5', title: 'Motion under gravity' },
  'kinematics-calculus': { code: '7.4', title: 'Calculus in kinematics' },
  'projectiles': { code: '7.5', title: 'Projectiles' },
  'newton-laws': { code: '8.2', title: "Newton's laws" },
  'connected-particles': { code: '8.4', title: 'Connected particles' },
  'friction': { code: '8.6', title: 'Friction' },
  'inclined-planes': { code: '8.2-8.4', title: 'Inclined planes' },
  'moments': { code: '9.1', title: 'Moments' },
  'work-energy-power': { code: '8.2-8.5', title: 'Forces and motion' },
  'momentum-impulse': { code: '8.4-8.5', title: 'Momentum and impulse' },
};

MC.TOPICS.forEach(t => {
  t.year = TOPIC_YEAR[t.id] || 1;
  const specInfo = TOPIC_SPEC[t.id] || { code: '-', title: 'Other' };
  t.specCode = specInfo.code;
  t.specTitle = specInfo.title;
  t.group = specInfo.code + ' ' + specInfo.title;
  t.avgDifficulty = 0;
});
MC.YEAR_LABEL = { 1: 'Year 1', 2: 'Year 2' };
const AREA_ORDER = { pure: 1, stats: 2, mechanics: 3 };
MC.sortedTopics = function () {
  return MC.TOPICS.slice().sort((a, b) => (AREA_ORDER[a.area] - AREA_ORDER[b.area]) || String(a.specCode || '').localeCompare(String(b.specCode || ''), undefined, { numeric: true }) || ((a.order || 0) - (b.order || 0)) || String(a.name).localeCompare(String(b.name)));
};
MC.topicById = function (id) { return MC.TOPICS.find(t => t.id === id); };
// one short hint per topic, only shown when the hint button is pressed
const TOPIC_HINTS = {
  'indices-surds': 'Write each surd in the form $a\\sqrt{b}$ and look for like terms or a conjugate.',
  quadratics: 'Try factorising first. For completing the square, halve the coefficient of $x$.',
  simultaneous: 'Substitute the linear equation into the quadratic, then solve for $x$.',
  inequalities: 'Find the critical values first, then sketch the quadratic to read off the sign.',
  'factor-theorem': 'A factor $(x - p)$ gives a root. Try small integer values of $p$.',
  binomial: 'Expand using the binomial theorem and count carefully which power of $x$ you need.',
  'partial-fractions': 'Write the fraction as a sum of fractions with unknown constants, then compare coefficients or substitute values.',
  functions: 'Swap $x$ and $y$, then make $y$ the subject. Check the domain for restricted functions.',
  transformations: 'Match each change inside the bracket to a horizontal effect, and each change outside to a vertical effect. Signs inside the bracket are reversed.',
  proof: 'Start from the definition of the statement, write the algebra clearly, and finish with the required conclusion.',
  'straight-lines': 'Find the gradient first, then use the point and gradient to write the line equation.',
  circles: 'Complete the square to write the circle in standard form, then read off the centre and radius.',
  parametric: 'Eliminate $t$ by making $t$ the subject of one equation and substituting it into the other.',
  arithmetic: 'Find the first term and common difference, then use the nth term and sum formulas.',
  geometric: 'Find the first term and common ratio, then use the nth term and sum formulas.',
  'trig-equations': 'Find the principal value, then use the symmetry or period of the trig function to find all solutions in the range.',
  'trig-identities': 'Recall the Pythagorean identity and the double-angle formulas, then substitute exact values for special angles.',
  'r-form': 'Write the expression as $R\\sin(x + \\alpha)$, match coefficients, then use the addition formula to find $R$ and $\\alpha$.',
  'radians-sectors': 'Use the arc length and sector area formulas, with $\\theta$ in radians.',
  logarithms: 'Use the log laws to combine or split terms. Check for rejected solutions.',
  'exp-modelling': 'Substitute the given value into the model, or take logs of both sides to find the unknown constant or time.',
  'tangents-normals': 'Differentiate to find the gradient at the point. The normal gradient is the negative reciprocal of the tangent gradient.',
  'stationary-points': 'Set $dy/dx = 0$, then use the second derivative (or a sign check) to classify each point.',
  optimisation: 'Write the quantity to optimise in terms of one variable, then set its derivative to zero.',
  'rates-of-change': 'Use the chain rule to connect the rates through a shared variable.',
  'parametric-calculus': 'Differentiate $x$ and $y$ with respect to $t$, then divide to find $dy/dx$.',
  'indefinite-integrals': 'Rewrite each term as a power of $x$, add 1 to the power, then divide by the new power. Remember $+ c$.',
  'definite-area': 'Integrate first, then substitute the upper limit minus the lower limit.',
  'integration-substitution': 'Choose $u$ to be the inner function, find $du$, and change the limits if the integral is definite.',
  'integration-parts': 'Choose $u$ as the term that simplifies when differentiated, then apply integration by parts.',
  'integration-partial-fractions': 'Split into partial fractions first, then integrate each term as a logarithm.',
  'differential-equations': 'Separate the variables so all $y$ terms are on one side and all $x$ terms are on the other, then integrate.',
  trapezium: 'Find $h$, list the y-values, then apply the trapezium rule.',
  'volumes-revolution': 'Square $y$, integrate between the correct limits, then multiply by $\\pi$.',
  vectors: 'Use the magnitude formula for length and the dot product for the angle or perpendicular condition.',
  'vectors-3d': 'Use the 3D magnitude formula and the vector equation of a line.',
  'numerical-methods': 'Substitute carefully and round at each step. For Newton-Raphson, use the iteration formula.',
  'diff-essentials': 'Learn the standard derivatives of powers, exponentials, logs and trig functions.',
  'diff-single-rule': 'Identify the rule you need: chain, product or quotient. Write $u$ and $v$ clearly first.',
  'diff-combined-rules': 'Split the expression into parts, apply the chain rule to each inner function, and combine with the product or quotient rule.',
  'diff-implicit': 'Differentiate each term with respect to $x$. For every $y$ term, multiply by $\\frac{dy}{dx}$, then collect the $\\frac{dy}{dx}$ terms.',
  'diff-inverse-trig': 'Use the standard inverse trig results, then apply the chain rule to the inner function.',
  'data-summary': 'Order the data, find the median and quartiles carefully, then use the formulas for mean, IQR and standard deviation.',
  histograms: 'Frequency density equals frequency divided by class width.',
  'boxplots-outliers': 'Find the quartiles and IQR, then check the outlier boundaries.',
  'regression-correlation': 'Use the summary statistics to find the gradient, then write the regression line.',
  'probability-rules': 'Use the addition rule and check whether events are independent.',
  'conditional-probability': 'Use the conditional probability formula, or draw a tree diagram and multiply along branches.',
  'discrete-random-variables': 'Probabilities add to 1. Use the expectation and variance formulas.',
  'binomial-distribution': 'Use the binomial probability formula. For cumulative probabilities add the terms or use the complement.',
  'normal-distribution': 'Standardise, sketch the curve and use the symmetry of the normal distribution.',
  'hypothesis-testing': 'State the null and alternative hypotheses, find the critical region or p-value, then compare and write the conclusion in context.',
  'correlation-hypothesis': 'Use the product moment correlation coefficient formula and compare with the critical value from the table.',
  'sampling-methods': 'Name each method by its defining feature, and explain why the sample is or is not representative.',
  'large-data-set': 'Recall the large data set facts (May to October, 8 locations). Clean the data first, then use the usual formulae for mean, standard deviation, coding, quartiles and outliers.',
  suvat: 'Write down the SUVAT values you know, choose the equation that uses only those and the unknown, and check the sign convention.',
  'vertical-motion': 'Take one direction as positive (usually upwards), then use $a = -g$ and choose the SUVAT equation that fits.',
  'kinematics-calculus': 'Differentiate displacement to get velocity and again for acceleration. Integrate to go back the other way.',
  projectiles: 'Resolve velocity into horizontal and vertical components, then treat the two motions separately with time $t$ shared.',
  'newton-laws': 'Draw a force diagram, resolve in the direction of motion, then apply Newton\'s second law.',
  'connected-particles': 'Write an equation of motion for each particle, with the same acceleration and tension linked by the string.',
  friction: 'Find the normal reaction first, then use the friction limit at limiting equilibrium.',
  'inclined-planes': 'Resolve weight into components parallel and perpendicular to the plane.',
  moments: 'Take moments about a point to eliminate an unknown force. For equilibrium, clockwise moments equal anticlockwise moments.',
  'work-energy-power': 'Use the work, kinetic energy, potential energy and power formulas.',
  'momentum-impulse': 'Use conservation of momentum and the impulse formulas.',
};

// likely misunderstandings shown after a wrong answer
const TOPIC_MISCONCEPTIONS = {
  'proof': 'A common slip is testing a few values and calling that a proof. Use algebra that works for every case, and state the conclusion clearly.',
  'indices-surds': 'A common slip is adding surds that are not like terms, such as writing $\\sqrt{2}+\\sqrt{3}=\\sqrt{5}$. Only add roots with the same number inside.',
  'quadratics': 'A common slip is dropping the sign of $b$, using $a$ instead of $b$ in $b^2-4ac$, or losing a negative root when factorising. Include the sign, and check both roots.',
  'simultaneous': 'A common slip is substituting only part of the linear equation, or keeping only one solution. A quadratic and a line can meet twice.',
  'inequalities': 'A common slip is treating the inequality like an equation. Find the critical values and test the sign on each side before you write the answer.',
  'factor-theorem': 'A common slip is a sign error when substituting a negative root. If $(x-p)$ is a factor, substitute $x=p$ and check that $f(p)=0$.',
  'binomial': 'A common slip is mixing up the powers of the two terms, or forgetting the binomial coefficient. Check that the powers in each term add up to $n$.',
  'partial-fractions': 'A common slip is an error when finding the constants. Substitute convenient values of $x$ to make each constant easy to find, then check one value.',
  'functions': 'A common slip is swapping $x$ and $y$ but then forgetting to make $y$ the subject again, or ignoring a restricted domain.',
  'transformations': 'A common slip is applying a change inside the bracket in the same direction as the sign. Changes inside the bracket act on $x$ in the opposite way.',
  'straight-lines': 'A common slip is using the wrong sign for the gradient or dropping the minus sign in $y-y_1=m(x-x_1)$. Subtract the coordinates in the same order on top and bottom.',
  'circles': 'A common slip is reading the centre as $(g,f)$ instead of $(-g,-f)$ after completing the square. Watch the signs.',
  'parametric': 'A common slip is eliminating $t$ in a way that loses a restriction, or forgetting to substitute back correctly. Make $t$ the subject of the simpler equation.',
  'arithmetic': 'A common slip is using $n$ instead of $n-1$ in the nth term, or forgetting the first term. Write down $a$ and $d$ first.',
  'geometric': 'A common slip is dividing by $1-r$ when $r$ is negative, or forgetting that the sum to infinity needs $|r|<1$. Check the sign of $r$.',
  'trig-equations': 'A common slip is giving only the principal solution. Use the symmetry and period of the trig function to find every solution in the range.',
  'trig-identities': 'A common slip is a sign error with the double-angle identity, or cancelling a factor that could be zero. Write the identity first, then substitute.',
  'r-form': 'A common slip is swapping $a$ and $b$ when finding $\\alpha$, or forgetting to check the quadrant. Expand $R\\sin(x+\\alpha)$ and match both coefficients.',
  'radians-sectors': 'A common slip is using degrees in the formulas. Convert the angle to radians first, and remember $\\theta$ must be in radians.',
  'logarithms': 'A common slip is writing $\\log(x+y)=\\log x+\\log y$. The log law is for a product, not a sum. Also check for rejected solutions.',
  'exp-modelling': 'A common slip is taking logs incorrectly or ignoring the domain. Take logs of both sides carefully, and check that the model still makes sense.',
  'tangents-normals': 'A common slip is using the tangent gradient for the normal. The normal gradient is the negative reciprocal, $-1/m$.',
  'stationary-points': 'A common slip is finding $dy/dx=0$ but not checking which point is which. Use the second derivative or a sign check to classify.',
  'optimisation': 'A common slip is differentiating before writing the quantity in terms of one variable. Use the constraint first, then differentiate.',
  'rates-of-change': 'A common slip is leaving out a term in the chain rule, or using the wrong sign for a rate that is decreasing. Write the chain rule with all the rates shown.',
  'parametric-calculus': 'A common slip is dividing $dx/dt$ by $dy/dt$ instead of $dy/dt$ by $dx/dt$. Check that you used $\\frac{dy/dt}{dx/dt}$.',
  'indefinite-integrals': 'A common slip is forgetting $+c$, or dividing by the new power before adding 1. Check by differentiating your answer.',
  'definite-area': 'A common slip is substituting the limits in the wrong order, or forgetting that an area below the axis counts as negative. Use upper limit minus lower limit.',
  'integration-substitution': 'A common slip is forgetting to change $dx$ or the limits. Replace every $x$ and the limits when you switch to $u$.',
  'integration-parts': 'A common slip is choosing the wrong $u$, or losing the minus sign in the formula. Choose $u$ so it gets simpler when differentiated.',
  'integration-partial-fractions': 'A common slip is forgetting the modulus in the log, or missing a constant. Integrate each fraction separately and add $+c$.',
  'differential-equations': 'A common slip is separating the variables incorrectly, or forgetting the constant of integration. Keep all $y$ terms on one side and all $x$ terms on the other.',
  'trapezium': 'A common slip is forgetting the two end y-values are not doubled. Only the middle y-values are multiplied by 2.',
  'volumes-revolution': 'A common slip is forgetting to square $y$ or forgetting the factor $\\pi$. Square the function before you integrate.',
  'vectors': 'A common slip is a sign error in the components, or using the wrong direction in a dot product. Write each component in the same order.',
  'vectors-3d': 'A common slip is dropping one of the three components. Use all three components in the magnitude, dot product and line equation.',
  'numerical-methods': 'A common slip is rounding too early. Keep full accuracy in each iteration and round only the final answer.',
  'diff-essentials': 'A common slip is forgetting the inner derivative or a minus sign. Check each standard derivative, then apply the chain rule.',
  'diff-single-rule': 'A common slip is a sign error in the quotient rule, or swapping $u$ and $v$. Write $u$ and $v$ first, then substitute carefully.',
  'diff-combined-rules': 'A common slip is dropping one part of a combined rule. Split the expression into clear parts and differentiate each part separately.',
  'diff-implicit': 'A common slip is forgetting to multiply the derivative of a $y$ term by $dy/dx$. Differentiate every $y$ term as a function of $x$.',
  'diff-inverse-trig': 'A common slip is forgetting the chain rule for the inner function, or missing a minus sign. Differentiate the inner function as well.',
  'data-summary': 'A common slip is using the wrong quartile position or dividing by $n-1$. For grouped or listed data, follow the method the question expects.',
  'histograms': 'A common slip is using frequency instead of frequency density on the vertical axis. Frequency density is frequency divided by class width.',
  'boxplots-outliers': 'A common slip is using the wrong quartiles or forgetting the 1.5 in the fences. Find $Q_1$, $Q_3$ and IQR first.',
  'regression-correlation': 'A common slip is swapping the gradient and intercept, or using the regression line backwards. The line always predicts $y$ from $x$.',
  'probability-rules': 'A common slip is adding probabilities without subtracting the overlap, or assuming independence without a reason. Check whether the events can happen together.',
  'conditional-probability': 'A common slip is dividing by the wrong total. Conditional probability restricts the sample space to the condition, so divide by $P(B)$.',
  'discrete-random-variables': 'A common slip is forgetting to subtract $[E(X)]^2$ in the variance, or using $E(X)^2$ instead of $E(X^2)$. Check that the probabilities sum to 1.',
  'binomial-distribution': 'A common slip is using the wrong number of trials or forgetting the complement for at least or at most questions. Write down $n$, $p$ and what $X$ counts.',
  'normal-distribution': 'A common slip is forgetting to standardise, or misreading the inequality direction. Sketch the normal curve and shade the area you need.',
  'hypothesis-testing': 'A common slip is comparing with the significance level instead of the critical value or p-value, or not writing the conclusion in context. State $H_0$ and $H_1$ first.',
  'correlation-hypothesis': 'A common slip is using the wrong degrees of freedom or the wrong tail. Check $n$ and the critical value for the correct significance level.',
  'sampling-methods': 'A common slip is naming a method without its defining feature, or giving a reason that could apply to any sample. Link the reason to the method.',
  'large-data-set': 'A common slip is using the wrong units or including cleaned values such as tr or n/a. Clean the data before you calculate.',
  'distance-time-graphs': 'A common slip is reading a gradient as distance instead of speed, or confusing displacement with distance travelled. Gradient gives velocity.',
  'suvat': 'A common slip is a sign error, or choosing an equation with two unknowns. List $s,u,v,a,t$, take one direction as positive and choose the equation with one unknown.',
  'vertical-motion': 'A common slip is using $a=+g$ when taking upwards as positive, or ignoring the highest point. Fix the positive direction at the start and keep it.',
  'kinematics-calculus': 'A common slip is differentiating when you should integrate, or forgetting the constant when integrating. Differentiate to go from displacement to velocity to acceleration.',
  'projectiles': 'A common slip is using the same sign for both components, or treating horizontal velocity as changing. Resolve $u$ into parts and treat the two directions separately.',
  'newton-laws': 'A common slip is leaving out a force, or using the wrong direction as positive. Draw a force diagram and resolve in the direction of motion.',
  'connected-particles': 'A common slip is using different accelerations for particles joined by an inextensible string, or losing the tension. Write an equation for each particle.',
  'friction': 'A common slip is forgetting the normal reaction, or using $F=\\mu R$ when the object is not at limiting equilibrium. Find $R$ first and check whether friction is limiting.',
  'inclined-planes': 'A common slip is swapping sin and cos when resolving weight. The component along the plane uses $\\sin\\theta$; the perpendicular component uses $\\cos\\theta$.',
  'moments': 'A common slip is using the wrong perpendicular distance, or forgetting a force acts at the pivot. Multiply each force by its perpendicular distance from the pivot.',
  'work-energy-power': 'A common slip is mixing up work, kinetic energy and potential energy, or using the wrong distance. Identify the energy change first.',
  'momentum-impulse': 'A common slip is a sign error for objects moving in opposite directions. Choose one direction as positive and keep it for every velocity.',
};
MC.TOPIC_MISCONCEPTIONS = TOPIC_MISCONCEPTIONS;

// formulas shown under the hint, skip topics that dont need one
const TOPIC_FORMULAS = {
  'indices-surds': ['\\sqrt{ab}=\\sqrt{a}\\sqrt{b}', '(a+\\sqrt{b})(a-\\sqrt{b})=a^{2}-b'],
  quadratics: ['(x+a)^{2}=x^{2}+2ax+a^{2}', 'x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}', 'b^{2}-4ac'],
  'factor-theorem': ['f(p)=0 \\iff (x-p)\\text{ is a factor of }f(x)'],
  binomial: ['(a+b)^{n}=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^{r}', '\\binom{n}{r}=\\frac{n!}{r!(n-r)!}'],
  'partial-fractions': ['\\frac{f(x)}{(x-a)(x-b)}=\\frac{A}{x-a}+\\frac{B}{x-b}'],
  'straight-lines': ['m=\\frac{y_2-y_1}{x_2-x_1}', 'y-y_1=m(x-x_1)', 'y=mx+c'],
  circles: ['(x-a)^{2}+(y-b)^{2}=r^{2}', 'x^{2}+y^{2}+2gx+2fy+c=0 \\Rightarrow \\text{centre }(-g,-f),\\ r=\\sqrt{g^{2}+f^{2}-c}'],
  arithmetic: ['u_n=a+(n-1)d', 'S_n=\\frac{n}{2}\\left[2a+(n-1)d\\right]=\\frac{n}{2}(a+l)'],
  geometric: ['u_n=ar^{n-1}', 'S_n=\\frac{a(1-r^{n})}{1-r}', 'S_{\\infty}=\\frac{a}{1-r}\\quad (|r|<1)'],
  'trig-equations': ['\\sin(180^{\\circ}-\\theta)=\\sin\\theta', '\\cos(360^{\\circ}-\\theta)=\\cos\\theta', '\\tan(180^{\\circ}+\\theta)=\\tan\\theta'],
  'trig-identities': ['\\sin^{2}\\theta+\\cos^{2}\\theta=1', '\\sin 2\\theta=2\\sin\\theta\\cos\\theta', '\\cos 2\\theta=\\cos^{2}\\theta-\\sin^{2}\\theta=2\\cos^{2}\\theta-1=1-2\\sin^{2}\\theta'],
  'r-form': ['R=\\sqrt{a^{2}+b^{2}}', 'a\\sin x+b\\cos x=R\\sin(x+\\alpha)', '\\tan\\alpha=\\frac{b}{a}'],
  'radians-sectors': ['s=r\\theta', 'A=\\frac{1}{2}r^{2}\\theta=\\frac{1}{2}rs'],
  logarithms: ['\\log_a x+\\log_a y=\\log_a(xy)', '\\log_a x-\\log_a y=\\log_a\\left(\\frac{x}{y}\\right)', '\\log_a(x^{k})=k\\log_a x', 'a^{x}=b \\iff x=\\frac{\\log b}{\\log a}'],
  'exp-modelling': ['y=Ae^{kx}', 'k=\\frac{1}{x}\\ln\\left(\\frac{y}{A}\\right)'],
  'tangents-normals': ['m=\\frac{dy}{dx}', 'm_{\\text{normal}}=-\\frac{1}{m}', 'y-y_1=m(x-x_1)'],
  'stationary-points': ['\\frac{dy}{dx}=0', '\\frac{d^{2}y}{dx^{2}}>0 \\Rightarrow \\text{minimum}', '\\frac{d^{2}y}{dx^{2}}<0 \\Rightarrow \\text{maximum}'],
  optimisation: ['\\frac{dy}{dx}=0 \\text{ at a turning point}'],
  'rates-of-change': ['\\frac{dV}{dt}=\\frac{dV}{dx}\\frac{dx}{dt}'],
  'parametric-calculus': ['\\frac{dy}{dx}=\\frac{dy/dt}{dx/dt}'],
  'indefinite-integrals': ['\\int x^{n}\\,dx=\\frac{x^{n+1}}{n+1}+c\\quad (n\\ne -1)', '\\int (ax+b)^{n}\\,dx=\\frac{(ax+b)^{n+1}}{a(n+1)}+c'],
  'definite-area': ['\\int_a^b f(x)\\,dx=\\left[F(x)\\right]_a^b=F(b)-F(a)'],
  'integration-substitution': ['\\int f(g(x))g\'(x)\\,dx=\\int f(u)\\,du\\quad (u=g(x))'],
  'integration-parts': ['\\int u\\frac{dv}{dx}\\,dx=uv-\\int v\\frac{du}{dx}\\,dx'],
  'integration-partial-fractions': ['\\frac{f(x)}{(x-a)(x-b)}=\\frac{A}{x-a}+\\frac{B}{x-b}', '\\int \\frac{1}{x+a}\\,dx=\\ln|x+a|+c'],
  'differential-equations': ['\\frac{dy}{dx}=f(x)g(y) \\Rightarrow \\int \\frac{1}{g(y)}\\,dy=\\int f(x)\\,dx'],
  trapezium: ['\\frac{h}{2}\\left[y_0+y_n+2(y_1+\\dots+y_{n-1})\\right]', 'h=\\frac{b-a}{n}'],
  'volumes-revolution': ['V=\\pi\\int_a^b y^{2}\\,dx'],
  vectors: ['|\\mathbf{a}|=\\sqrt{a_1^{2}+a_2^{2}+a_3^{2}}', '\\mathbf{a}\\cdot\\mathbf{b}=a_1b_1+a_2b_2+a_3b_3', '\\mathbf{a}\\perp\\mathbf{b}\\iff \\mathbf{a}\\cdot\\mathbf{b}=0'],
  'vectors-3d': ['|\\mathbf{a}|=\\sqrt{a_1^{2}+a_2^{2}+a_3^{2}}', '\\mathbf{r}=\\mathbf{a}+t\\mathbf{d}', '\\cos\\theta=\\frac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{a}||\\mathbf{b}|}'],
  'numerical-methods': ['x_{n+1}=x_n-\\frac{f(x_n)}{f\'(x_n)}'],
  'diff-essentials': ['\\frac{d}{dx}(x^{n})=nx^{n-1}', '\\frac{d}{dx}(e^{x})=e^{x}', '\\frac{d}{dx}(\\ln x)=\\frac{1}{x}', '\\frac{d}{dx}(\\sin x)=\\cos x,\\quad \\frac{d}{dx}(\\cos x)=-\\sin x'],
  'diff-single-rule': ['\\frac{d}{dx}\\left(f(g(x))\\right)=f\'(g(x))g\'(x)', '\\frac{d}{dx}(uv)=u\\frac{dv}{dx}+v\\frac{du}{dx}', '\\frac{d}{dx}\\left(\\frac{u}{v}\\right)=\\frac{v\\frac{du}{dx}-u\\frac{dv}{dx}}{v^{2}}'],
  'diff-combined-rules': ['\\frac{d}{dx}\\left(f(g(x))\\right)=f\'(g(x))g\'(x)', '\\frac{d}{dx}(uv)=u\\frac{dv}{dx}+v\\frac{du}{dx}', '\\frac{d}{dx}\\left(\\frac{u}{v}\\right)=\\frac{v\\frac{du}{dx}-u\\frac{dv}{dx}}{v^{2}}'],
  'diff-implicit': ['\\frac{d}{dx}\\left(y^{n}\\right)=ny^{n-1}\\frac{dy}{dx}'],
  'diff-inverse-trig': ['\\frac{d}{dx}(\\sin^{-1}x)=\\frac{1}{\\sqrt{1-x^{2}}}', '\\frac{d}{dx}(\\cos^{-1}x)=-\\frac{1}{\\sqrt{1-x^{2}}}', '\\frac{d}{dx}(\\tan^{-1}x)=\\frac{1}{1+x^{2}}'],
  'data-summary': ['\\bar{x}=\\frac{\\sum x}{n}', '\\text{IQR}=Q_3-Q_1', '\\sigma=\\sqrt{\\frac{\\sum x^{2}}{n}-\\bar{x}^{2}}'],
  histograms: ['\\text{frequency density}=\\frac{\\text{frequency}}{\\text{class width}}'],
  'boxplots-outliers': ['\\text{outlier if }x<Q_1-1.5\\,\\text{IQR}\\text{ or }x>Q_3+1.5\\,\\text{IQR}'],
  'large-data-set': ['\\bar x=\\frac{\\sum x}{n}', '\\sigma=\\sqrt{\\frac{\\sum x^{2}}{n}-\\bar x^{2}}', '\\text{outlier if }x>Q_3+1.5\\,\\text{IQR}'],
  'regression-correlation': ['b=\\frac{S_{xy}}{S_{xx}}', 'y-\\bar{y}=b(x-\\bar{x})', 'r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}'],
  'probability-rules': ['P(A\\cup B)=P(A)+P(B)-P(A\\cap B)', 'P(A\\cap B)=P(A)P(B)\\quad\\text{(independent events)}', "P(A')=1-P(A)"],
  'conditional-probability': ['P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}', 'P(A\\cap B)=P(A\\mid B)P(B)'],
  'discrete-random-variables': ['E(X)=\\sum xP(X=x)', 'E(X^{2})=\\sum x^{2}P(X=x)', '\\operatorname{Var}(X)=E(X^{2})-[E(X)]^{2}'],
  'binomial-distribution': ['X\\sim B(n,p)', 'P(X=r)=\\binom{n}{r}p^{r}(1-p)^{n-r}', 'E(X)=np,\\quad \\operatorname{Var}(X)=np(1-p)'],
  'normal-distribution': ['X\\sim N(\\mu,\\sigma^{2})', 'z=\\frac{x-\\mu}{\\sigma}'],
  'correlation-hypothesis': ['r=\\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}'],
  suvat: ['v=u+at', 's=ut+\\frac{1}{2}at^{2}', 'v^{2}=u^{2}+2as', 's=\\frac{1}{2}(u+v)t', 's=vt-\\frac{1}{2}at^{2}'],
  'vertical-motion': ['v=u+at', 's=ut+\\frac{1}{2}at^{2}', 'v^{2}=u^{2}+2as', 'a=-g=-9.8\\text{ m s}^{-2}\\text{ (taking upwards as positive)}'],
  'kinematics-calculus': ['v=\\frac{ds}{dt}', 'a=\\frac{dv}{dt}=\\frac{d^{2}s}{dt^{2}}', 's=\\int v\\,dt,\\quad v=\\int a\\,dt'],
  projectiles: ['u_x=u\\cos\\theta,\\quad u_y=u\\sin\\theta', 'x=u_x t', 'y=u_y t-\\frac{1}{2}gt^{2}'],
  'newton-laws': ['F=ma', 'W=mg'],
  'connected-particles': ['F_{\\text{net}}=ma\\text{ for each particle}', 'T\\text{ is the same throughout an inextensible string}', 'a=\\frac{m_1g-m_2g}{m_1+m_2}\\text{ for two particles over a smooth pulley}'],
  friction: ['F\\le \\mu R', 'F=\\mu R\\text{ at limiting equilibrium}', 'R=mg\\text{ on a horizontal surface}'],
  'inclined-planes': ['W_{\\parallel}=W\\sin\\theta', 'W_{\\perp}=W\\cos\\theta', 'R=W\\cos\\theta'],
  moments: ['\\text{Moment}=F\\times d', '\\text{clockwise moments}=\\text{anticlockwise moments at equilibrium}'],
  'work-energy-power': ['W=Fs', 'KE=\\frac{1}{2}mv^{2}', 'PE=mgh', 'P=\\frac{W}{t}=Fv'],
  'momentum-impulse': ['m_1u_1+m_2u_2=m_1v_1+m_2v_2', 'I=Ft=mv-mu', 'p=mv'],
};
MC.TOPIC_HINTS = TOPIC_HINTS;
MC.TOPIC_FORMULAS = TOPIC_FORMULAS;
MC.TOPICS.forEach(t => { if (!t.hint) t.hint = TOPIC_HINTS[t.id] || ''; t.formula = TOPIC_FORMULAS[t.id] || []; t.misconception = TOPIC_MISCONCEPTIONS[t.id] || ''; });

// topics that default to no calculator, a single question can override this with its calc field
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

MC.baseGenerate = function (topicId, seed, level) {
  const t = MC.topicById(topicId);
  if (!t) throw new Error('Unknown topic: ' + topicId);
  const lvl = (level === 1 || level === 2 || level === 3) ? level : null;
  const out = t.gen(seed >>> 0, lvl || undefined);
  out.topicId = topicId; out.seed = seed >>> 0;
  out.code = topicId + '-' + (seed >>> 0);
  out.group = t.group; out.area = t.area; out.topicName = t.name;
  out.specCode = t.specCode || ''; out.specTitle = t.specTitle || '';
  if (lvl) out.difficulty = lvl;
  out.difficulty = Math.max(1, Math.min(3, Number(out.difficulty) || 2));
  out.diffLevel = out.difficulty;
  const partHint = Array.isArray(out.parts) && out.parts.length ? (out.parts.map(p => p && p.hint).find(Boolean) || '') : '';
  out.hint = out.hint || partHint || t.hint || TOPIC_HINTS[topicId] || '';
  out.misconception = out.misconception || t.misconception || TOPIC_MISCONCEPTIONS[topicId] || '';
  out.formula = out.formula || t.formula || TOPIC_FORMULAS[topicId] || [];
  out.needsCalc = needsCalculator(out);
  if (!out.marking && MC.MistakeDetector && typeof MC.MistakeDetector.describeQuestion === 'function') {
    try { out.marking = MC.MistakeDetector.describeQuestion(out); } catch (e) { /* optional metadata */ }
  }
  if (out.area === 'mechanics' && out.tex) {
    out.prompt = out.prompt + ' Given: $' + out.tex + '$.';
    out.tex = '';
  }
  return out;
};


MC.generate = function (topicId, seed, level) {
  return MC.baseGenerate(topicId, seed, level);
};
if (typeof module !== 'undefined' && module.exports) module.exports = MC;
})(typeof window !== 'undefined' ? window : globalThis);
