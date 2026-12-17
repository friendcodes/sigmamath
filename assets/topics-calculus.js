/* Pure Maths: differentiation applications, integration, vectors, numerical methods */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, ratAdd, ratMul, monoRat, ratSum, polyTex, linear, linFactor, paren, txt, int, nz, pick, wpick } = U;

function normLevel(level) { return level === 1 || level === 3 ? level : 2; }

// exact-ratio combo of terms with a body each: [{k, body}]
function ratCombo(items) {
  const list = items.map(it => ({ k: it.k ? it.k : rat(it.n, it.d || 1), body: it.body || '' })).filter(it => it.k.n !== 0);
  if (!list.length) return '0';
  return list.map((it, i) => {
    const sgn = it.k.n < 0 ? (i === 0 ? '-' : ' - ') : (i === 0 ? '' : ' + ');
    const a = Math.abs(it.k.n);
    let coef = (it.k.d === 1 && a === 1) ? '' : (it.k.d === 1 ? String(a) : '\\frac{' + a + '}{' + it.k.d + '}');
    return sgn + ((coef + it.body) || '1');
  }).join('');
}
function colVec(v) { return '\\begin{pmatrix}' + v.join(' \\\\ ') + '\\end{pmatrix}'; }
function degree(v) { return fixed(v, 1) + '^\\circ'; }

// =====================================================================
// Tangents and normals
// =====================================================================
topic({
  id: 'tangents-normals', area: 'pure', group: 'Differentiation', order: 10,
  name: 'Tangents & normals', blurb: 'Find gradients and equations of tangents and normals.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed), a = pick(r, [1, 2, 3]), b = int(r, -5, 5), c = int(r, -5, 5);
    let x0 = int(r, -3, 3), m = 2 * a * x0 + b;
    while (m === 0) { x0 = int(r, -3, 3); m = 2 * a * x0 + b; }
    const f = x => a * x * x + b * x + c, y0 = f(x0);
    const fx = polyTex([[a, 2], [b, 1], [c, 0]]);
    const gradLine = 'm = ' + (2 * a) + '(' + x0 + ')' + (b === 0 ? '' : b > 0 ? ' + ' + b : ' - ' + (-b)) + ' = ' + m;
    if (level === 1) {
      return mk({
        prompt: 'Find the gradient of the curve at the point where $x = ' + x0 + '$.',
        tex: 'y = ' + fx, answerTex: 'm = ' + m, difficulty: 1,
        steps: [
          step('Differentiate to find the gradient function', '\\frac{dy}{dx} = ' + polyTex([[2 * a, 1], [b, 0]])),
          step('Evaluate the gradient at x = ' + x0, gradLine),
        ],
      });
    }
    const normal = level === 3;
    const cxT = y0 - m * x0, eqT = 'y = ' + polyTex([[m, 1], [cxT, 0]]);
    const mn = rat(-1, m), cN = rat(y0 * m + x0, m), eqN = 'y = ' + ratCombo([{ k: mn, body: 'x' }, { k: cN, body: '' }]);
    const eq = normal ? eqN : eqT, slope = normal ? mn : rat(m, 1);
    const lineFn = x => ratVal(slope) * x + (normal ? ratVal(cN) : cxT);
    const xs = [x0 - 2.5, x0 + 2.5, f(x0 + 4), f(x0 - 4), y0];
    const ymin = Math.min.apply(null, xs) - 2, ymax = Math.max.apply(null, xs) + 2;
    return mk({
      prompt: 'Find the equation of the ' + (normal ? 'normal' : 'tangent') + ' to the curve at the point where $x = ' + x0 + '$. Give your answer in the form $y = mx + c$.',
      tex: 'y = ' + fx, answerTex: eq, difficulty: level,
      steps: [
        step('Differentiate to find the gradient function', '\\frac{dy}{dx} = ' + polyTex([[2 * a, 1], [b, 0]])),
        step('Evaluate the gradient at x = ' + x0, gradLine),
        step('Find the y-coordinate of the point', 'y = ' + fx + ' = ' + y0 + ' \\quad \\Rightarrow \\quad (' + x0 + ', ' + y0 + ')'),
        ...(normal ? [step('The normal is perpendicular to the tangent', 'm_{\\text{normal}} = -\\frac{1}{m} = ' + ratTex(mn))] : []),
        step('Use y − y₁ = m(x − x₁)', (y0 === 0 ? 'y' : 'y ' + (y0 < 0 ? '+ ' + (-y0) : '- ' + y0)) + ' = ' + ((slope.n === 1 && slope.d === 1) ? '' : (slope.n === -1 && slope.d === 1) ? '-' : ratTex(slope)) + (x0 === 0 ? 'x' : '(x ' + (x0 < 0 ? '+ ' + (-x0) : '- ' + x0) + ')')),
        step('Expand and rearrange', eq),
      ],
      solutionGraph: {
        type: 'plot', xmin: x0 - 4, xmax: x0 + 4, ymin, ymax, aria: 'Curve with its ' + (normal ? 'normal' : 'tangent'), curves: [{ fn: f, cls: 1, label: 'y = ' + fx }, { fn: lineFn, cls: 2, dash: true, label: normal ? 'normal' : 'tangent' }],
        points: [{ x: x0, y: y0, cls: 2, label: '(' + x0 + ', ' + y0 + ')' }],
      },
    });
  },
});

// =====================================================================
// Stationary points
// =====================================================================
topic({
  id: 'stationary-points', area: 'pure', group: 'Differentiation', order: 20,
  name: 'Stationary points', blurb: 'Find stationary points and classify them with the second derivative.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [1, 2]), k = int(r, -4, 4), d = int(r, -6, 6);
      const b = -2 * a * k, c = a * k * k + d;
      return mk({
        prompt: 'Find the coordinates of the stationary point of the curve.',
        tex: 'y = ' + polyTex([[a, 2], [b, 1], [c, 0]]), answerTex: '(' + k + ', ' + d + ')', difficulty: 1,
        steps: [
          step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[2 * a, 1], [b, 0]])),
          step('Set dy/dx = 0', (2 * a) + 'x' + (b > 0 ? ' + ' + b : ' - ' + (-b)) + ' = 0 \\;\\Rightarrow\\; x = ' + k),
          step('Substitute back to find y', 'y = ' + d + ' \\quad \\Rightarrow \\quad (' + k + ', ' + d + ')'),
        ],
      });
    }
    let p, q;
    do { p = int(r, -4, 4); q = int(r, -4, 4); } while (q === p || (p + q) % 2 !== 0);
    const p1 = Math.min(p, q), p2 = Math.max(p, q), d = int(r, -5, 5);
    if (level === 3) {
      const P = p1, Q = p2;
      const B = -3 * (P + Q) / 2, C = 3 * P * Q;
      const f = x => x * x * x + B * x * x + C * x + d;
      const y2 = f(Q), sd2 = 6 * Q + 2 * B, n2 = sd2 > 0 ? 'minimum' : 'maximum';
      const fx = polyTex([[1, 3], [B, 2], [C, 1], [d, 0]]);
      const xs = [Q - 3, Q - 1, Q, Q + 1, Q + 3, P].map(f);
      const ymin = Math.min.apply(null, xs) - 3, ymax = Math.max.apply(null, xs) + 3;
      return mk({
        prompt: 'The curve has a stationary point at $x = ' + P + '$. Find the coordinates of the other stationary point and determine its nature.',
        tex: 'y = ' + fx, answerTex: '(' + Q + ', ' + y2 + ') \\text{ is a local ' + n2 + '}', difficulty: 3,
        steps: [
          step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[3, 2], [2 * B, 1], [C, 0]])),
          step('Factorise the derivative, knowing that x = ' + P + ' is a root', '\\frac{dy}{dx} = 3' + linFactor(P) + linFactor(Q)),
          step('Set dy/dx = 0 to find both stationary x-values', 'x = ' + P + ' \\quad \\text{or} \\quad x = ' + Q),
          step('Find the y-coordinate of the other stationary point x = ' + Q, 'y = ' + y2 + ' \\quad \\Rightarrow \\quad (' + Q + ', ' + y2 + ')'),
          step('Find the second derivative', '\\frac{d^{2}y}{dx^{2}} = ' + polyTex([[6, 1], [2 * B, 0]])),
          step('Substitute x = ' + Q, '\\frac{d^{2}y}{dx^{2}} = ' + sd2 + (sd2 > 0 ? ' > 0' : ' < 0') + ' \\;\\Rightarrow\\; \\text{local ' + n2 + '}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: Math.min(P, Q) - 4, xmax: Math.max(P, Q) + 4, ymin, ymax, aria: 'Cubic curve with stationary points marked',
          curves: [{ fn: f, cls: 1, label: 'y = ' + fx }],
          points: [{ x: P, y: f(P), cls: 2, label: 'given (' + P + ', ' + f(P) + ')' }, { x: Q, y: y2, cls: 3, label: n2 + ' (' + Q + ', ' + y2 + ')' }],
        },
      });
    }
    const a = pick(r, [1, 2]), b = -3 * a * (p1 + p2) / 2, c = 3 * a * p1 * p2;
    const f = x => a * x * x * x + b * x * x + c * x + d;
    const y1 = f(p1), y2 = f(p2);
    const n1 = a > 0 ? 'maximum' : 'minimum';
    const n2 = a > 0 ? 'minimum' : 'maximum';
    const fx = polyTex([[a, 3], [b, 2], [c, 1], [d, 0]]);
    const xs = [p1 - 3, p1 - 1, p1, p2, p2 + 1, p2 + 3, p2 + 4, p1 - 4].map(f);
    const ymin = Math.min.apply(null, xs) - 3, ymax = Math.max.apply(null, xs) + 3;
    return mk({
      prompt: 'Find the coordinates of the stationary points of the curve and determine their nature.',
      tex: 'y = ' + fx, answerTex: '(' + p1 + ', ' + y1 + ') \\text{ is a local ' + n1 + '}; \\quad (' + p2 + ', ' + y2 + ') \\text{ is a local ' + n2 + '}', difficulty: 2,
      steps: [
        step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[3 * a, 2], [2 * b, 1], [c, 0]]) + ' = ' + (3 * a === 1 ? '' : 3 * a) + linFactor(p1) + linFactor(p2)),
        step('Set the derivative equal to zero', 'x = ' + p1 + ' \\quad \\text{or} \\quad x = ' + p2),
        step('Find the y-coordinates', 'x = ' + p1 + ': y = ' + y1 + '; \\qquad x = ' + p2 + ': y = ' + y2),
        step('Find the second derivative', '\\frac{d^{2}y}{dx^{2}} = ' + polyTex([[6 * a, 1], [2 * b, 0]])),
        step('Substitute each x value', 'x = ' + p1 + ': \\frac{d^{2}y}{dx^{2}} = ' + (6 * a * p1 + 2 * b) + ' \\;\\Rightarrow\\; \\text{' + n1 + '}'),
        step('', 'x = ' + p2 + ': \\frac{d^{2}y}{dx^{2}} = ' + (6 * a * p2 + 2 * b) + ' \\;\\Rightarrow\\; \\text{' + n2 + '}'),
      ],
      solutionGraph: {
        type: 'plot', xmin: p1 - 4, xmax: p2 + 4, ymin, ymax, aria: 'Cubic curve with stationary points marked',
        curves: [{ fn: f, cls: 1, label: 'y = ' + fx }],
        points: [{ x: p1, y: y1, cls: 2, label: n1 + ' (' + p1 + ', ' + y1 + ')' }, { x: p2, y: y2, cls: 3, label: n2 + ' (' + p2 + ', ' + y2 + ')' }],
      },
    });
  },
});

// =====================================================================
// Optimisation
// =====================================================================
topic({
  id: 'optimisation', area: 'pure', group: 'Differentiation', order: 30,
  name: 'Optimisation', blurb: 'Use differentiation to find a minimum or maximum in context.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const L = pick(r, [8, 10, 12, 16, 20]), x0 = L / 2, Amax = L * L / 4;
      return mk({
        prompt: 'The area of a rectangle with width $x$ is $A = x(' + L + ' - x)$. Find the value of $x$ that maximises $A$, and state the maximum area.',
        tex: 'A = x(' + L + ' - x)', answerTex: 'x = ' + x0 + ', \\qquad A_{\\max} = ' + Amax, difficulty: 1,
        steps: [
          step('Expand the expression', 'A = ' + L + 'x - x^{2}'),
          step('Differentiate and set dA/dx = 0', '\\frac{dA}{dx} = ' + L + ' - 2x = 0 \\;\\Rightarrow\\; x = ' + x0),
          step('Check it is a maximum', '\\frac{d^{2}A}{dx^{2}} = -2 < 0 \\;\\Rightarrow\\; \\text{maximum}'),
          step('Find the maximum area', 'A = ' + x0 + ' \\times ' + (L - x0) + ' = ' + Amax),
        ],
      });
    }
    if (level === 3) {
      const L = pick(r, [20, 24, 28, 32, 36, 40, 48]), x0 = L / 4, y0 = L / 2, Amax = L * L / 8;
      const A = x => x * (L - 2 * x), xmin = 1, xmax = L / 2 - 1;
      return mk({
        prompt: 'A rectangular enclosure is to be built against a straight wall. The wall forms one side, and $L$ metres of fencing form the other three sides. The side perpendicular to the wall has length $x$ metres. Find the value of $x$ that gives the maximum area, and state the maximum area.',
        tex: 'L = ' + L + '\\text{ m}', answerTex: 'x = ' + x0 + '\\text{ m}, \\qquad \\text{maximum area} = ' + Amax + '\\text{ m}^{2}', difficulty: 3,
        steps: [
          step('Let the side parallel to the wall have length y. The fencing gives', '2x + y = ' + L + ' \\;\\Rightarrow\\; y = ' + L + ' - 2x'),
          step('Write the area in terms of x', 'A = xy = x(' + L + ' - 2x) = ' + L + 'x - 2x^{2}'),
          step('Differentiate with respect to x', '\\frac{dA}{dx} = ' + L + ' - 4x'),
          step('Set dA/dx = 0 for a stationary point', L + ' - 4x = 0 \\;\\Rightarrow\\; x = ' + x0 + '\\text{ m}'),
          step('Check it is a maximum', '\\frac{d^{2}A}{dx^{2}} = -4 < 0 \\;\\Rightarrow\\; \\text{maximum}'),
          step('Find y and the maximum area', 'y = ' + L + ' - 2(' + x0 + ') = ' + y0 + '\\text{ m}; \\qquad A_{\\max} = ' + x0 + ' \\times ' + y0 + ' = ' + Amax + '\\text{ m}^{2}'),
        ],
        solutionGraph: {
          type: 'plot', xmin, xmax, ymin: 0, ymax: Amax * 1.35, aria: 'Area against x, showing the maximum', xlabel: 'x (m)', ylabel: 'A (m²)',
          curves: [{ fn: A, cls: 1, label: 'A = x(' + L + ' - 2x)', from: xmin, to: xmax }],
          points: [{ x: x0, y: Amax, cls: 2, label: 'maximum (' + x0 + ', ' + Amax + ')' }],
        },
      });
    }
    const x0 = pick(r, [2, 4, 6, 8]), V = x0 * x0 * x0 / 2, Smin = 3 * x0 * x0;
    const S = x => x * x + 4 * V / x, xmin = 1, xmax = x0 * 2 + 3;
    return mk({
      prompt: 'An open-topped box has a square base of side $x$ cm and volume ' + V + ' cm³. The base and four sides are made from thin card. Find the value of $x$ that minimises the total area of card used.',
      tex: 'V = ' + V + '\\text{ cm}^{3}', answerTex: 'x = ' + x0 + ' \\text{ cm}', difficulty: 2,
      steps: [
        step('Let the height be h. The volume gives h in terms of x', 'x^{2}h = ' + V + ' \\;\\Rightarrow\\; h = \\frac{' + V + '}{x^{2}}'),
        step('Write the surface area S (one base and four sides)', 'S = x^{2} + 4xh = x^{2} + 4x\\left(\\frac{' + V + '}{x^{2}}\\right) = x^{2} + \\frac{' + (4 * V) + '}{x}'),
        step('Differentiate with respect to x', '\\frac{dS}{dx} = 2x - \\frac{' + (4 * V) + '}{x^{2}}'),
        step('Set dS/dx = 0 for a stationary point', '2x = \\frac{' + (4 * V) + '}{x^{2}} \\;\\Rightarrow\\; x^{3} = ' + (2 * V) + ' \\;\\Rightarrow\\; x = ' + x0),
        step('Check it is a minimum using the second derivative', '\\frac{d^{2}S}{dx^{2}} = 2 + \\frac{' + (8 * V) + '}{x^{3}} > 0 \\quad \\text{for } x > 0 \\;\\Rightarrow\\; \\text{minimum}'),
        step('State the answer in context', 'x = ' + x0 + '\\text{ cm} \\qquad (S_{\\min} = ' + Smin + '\\text{ cm}^{2})'),
      ],
      solutionGraph: {
        type: 'plot', xmin, xmax, ymin: 0, ymax: Smin * 1.9, aria: 'Surface area against x, showing the minimum', xlabel: 'x (cm)', ylabel: 'S (cm²)',
        curves: [{ fn: S, cls: 1, label: 'S = x² + ' + (4 * V) + '/x', from: xmin, to: xmax }],
        points: [{ x: x0, y: Smin, cls: 2, label: 'minimum (' + x0 + ', ' + Smin + ')' }],
      },
    });
  },
});

// =====================================================================
// Rates of change
// =====================================================================
topic({
  id: 'rates-of-change', area: 'pure', group: 'Differentiation', order: 40,
  name: 'Rates of change', blurb: 'Connect rates using the chain rule.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed), k = int(r, 1, 5);
    if (level === 1) {
      const x0 = int(r, 2, 9);
      return mk({
        prompt: 'The volume of a cube of side $x$ cm is $V = x^{3}$ cm³. Find the rate of change of the volume with respect to $x$ when $x = ' + x0 + '$ cm.',
        tex: 'V = x^{3}', answerTex: '\\frac{dV}{dx} = ' + (3 * x0 * x0) + ' \\text{ cm}^{2}', difficulty: 1,
        steps: [
          step('Differentiate the volume with respect to x', '\\frac{dV}{dx} = 3x^{2}'),
          step('Evaluate at x = ' + x0, '\\frac{dV}{dx} = 3(' + x0 + ')^{2} = ' + (3 * x0 * x0) + ' \\text{ cm}^{2}'),
        ],
      });
    }
    if (level === 3) {
      const r0 = int(r, 3, 12), den = 2 * r0, red = rat(k, den);
      const ansDen = red.d === 1 ? '\\pi' : red.d + '\\pi';
      const simp = '\\frac{' + red.n + '}{' + ansDen + '}';
      const rawAns = '\\frac{' + k + '}{' + den + '\\pi}';
      return mk({
        prompt: 'The area of a circle is increasing at a constant rate of ' + k + ' cm²/s. Find the rate of increase of the radius when the radius is ' + r0 + ' cm. Give your answer in terms of $\\pi$.',
        tex: 'A = \\pi r^{2}', answerTex: '\\frac{dr}{dt} = ' + simp + ' \\text{ cm/s}', difficulty: 3,
        ...(rawAns === simp ? {} : { altAnswers: ['\\frac{dr}{dt} = ' + rawAns + ' \\text{ cm/s}'] }),
        steps: [
          step('Differentiate the area with respect to the radius', '\\frac{dA}{dr} = 2\\pi r'),
          step('Evaluate at r = ' + r0, '\\frac{dA}{dr} = 2\\pi(' + r0 + ') = ' + den + '\\pi'),
          step('Apply the chain rule', '\\frac{dA}{dt} = \\frac{dA}{dr} \\times \\frac{dr}{dt}'),
          step('Substitute dA/dt = ' + k + ' and solve for dr/dt', k + ' = ' + den + '\\pi \\times \\frac{dr}{dt} \\;\\Rightarrow\\; \\frac{dr}{dt} = ' + rawAns),
          step('Simplify the fraction', '\\frac{dr}{dt} = ' + simp + ' \\text{ cm/s}'),
        ],
      });
    }
    const r0 = int(r, 3, 10), coef = 4 * r0 * r0 * k;
    return mk({
      prompt: 'The radius of a sphere is increasing at a constant rate of ' + k + ' cm/s. Find the rate of increase of the volume when the radius is ' + r0 + ' cm. Give your answer in terms of $\\pi$.',
      tex: 'V = \\frac{4}{3}\\pi r^{3}', answerTex: '\\frac{dV}{dt} = ' + coef + '\\pi \\text{ cm}^{3}\\text{s}^{-1}', difficulty: 2,
      steps: [
        step('Differentiate the volume with respect to the radius', '\\frac{dV}{dr} = 4\\pi r^{2}'),
        step('Evaluate at r = ' + r0, '\\frac{dV}{dr} = 4\\pi(' + r0 + ')^{2} = ' + (4 * r0 * r0) + '\\pi'),
        step('Apply the chain rule', '\\frac{dV}{dt} = \\frac{dV}{dr} \\times \\frac{dr}{dt}'),
        step('Substitute dr/dt = ' + k, '\\frac{dV}{dt} = ' + (4 * r0 * r0) + '\\pi \\times ' + k + ' = ' + coef + '\\pi \\text{ cm}^{3}\\text{s}^{-1}'),
      ],
    });
  },
});

// =====================================================================
// Parametric differentiation
// =====================================================================
topic({
  id: 'parametric-calculus', area: 'pure', group: 'Differentiation', order: 50,
  name: 'Parametric differentiation', blurb: 'Find dy/dx for a curve given by parametric equations.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed), p = pick(r, [1, 2, 3, 4]), q = pick(r, [1, 2, 3, 5]), k = rat(3 * q, 2 * p);
    const t0 = int(r, 1, 4);
    const ans = '\\frac{dy}{dx} = ' + monoRat(k, 1, 't');
    const curveTex = 'x = ' + (p === 1 ? '' : p) + 't^{2}, \\qquad y = ' + (q === 1 ? '' : q) + 't^{3}';
    const baseSteps = [
      step('Differentiate x with respect to t', '\\frac{dx}{dt} = ' + (2 * p) + 't'),
      step('Differentiate y with respect to t', '\\frac{dy}{dt} = ' + (3 * q) + 't^{2}'),
      step('Use the chain rule', '\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt} = \\frac{' + (3 * q) + 't^{2}}{' + (2 * p) + 't}'),
    ];
    if (level === 1) {
      return mk({
        prompt: 'A curve has parametric equations. Find $\\frac{dy}{dx}$ in terms of $t$.',
        tex: curveTex, answerTex: ans, difficulty: 1,
        steps: baseSteps.concat([step('Simplify', ans)]),
      });
    }
    if (level === 2) {
      const grad = rat(3 * q * t0, 2 * p);
      return mk({
        prompt: 'A curve has parametric equations. Find the gradient $\\frac{dy}{dx}$ at the point where $t = ' + t0 + '$.',
        tex: curveTex, answerTex: '\\frac{dy}{dx} = ' + ratTex(grad), difficulty: 2,
        steps: baseSteps.concat([
          step('Simplify the expression for dy/dx', ans),
          step('Substitute t = ' + t0 + ' into the simplified expression', ans + ' \\;\\Rightarrow\\; \\frac{dy}{dx} = ' + ratTex(grad)),
        ]),
      });
    }
    const grad = rat(3 * q * t0, 2 * p), x0 = p * t0 * t0, y0 = q * t0 * t0 * t0;
    const cInt = rat(-q * t0 * t0 * t0, 2);
    const eq = 'y = ' + ratCombo([{ k: grad, body: 'x' }, { k: cInt, body: '' }]);
    return mk({
      prompt: 'A curve has parametric equations. Find the equation of the tangent to the curve at the point where $t = ' + t0 + '$. Give your answer in the form $y = mx + c$.',
      tex: curveTex, answerTex: eq, difficulty: 3,
      steps: baseSteps.concat([
        step('Simplify the expression for dy/dx', ans),
        step('Substitute t = ' + t0 + ' to find the gradient', 'm = ' + ratTex(grad)),
        step('Find the coordinates of the point', 'x = ' + (p === 1 ? '' : p) + '(' + t0 + ')^{2} = ' + x0 + ', \\qquad y = ' + (q === 1 ? '' : q) + '(' + t0 + ')^{3} = ' + y0),
        step('Use y − y₁ = m(x − x₁)', (y0 === 0 ? 'y' : 'y ' + (y0 < 0 ? '+ ' + (-y0) : '- ' + y0)) + ' = ' + ratTex(grad) + '(x ' + (x0 < 0 ? '+ ' + (-x0) : '- ' + x0) + ')'),
        step('Expand and rearrange', eq),
      ]),
    });
  },
});

// =====================================================================
// Indefinite integration
// =====================================================================
topic({
  id: 'indefinite-integrals', area: 'pure', group: 'Integration', order: 10,
  name: 'Indefinite integrals', blurb: 'Integrate powers, exponentials and trigonometric functions.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const c = nz(r, -6, 6), p = pick(r, [2, 3, 4, 5, -2, -3]);
      const k1 = rat(c, p + 1), ans = monoRat(k1, p + 1) + ' + C';
      const coefTex = c === 1 ? '' : c === -1 ? '-' : String(c);
      return mk({
        prompt: 'Find the indefinite integral.', tex: '\\int ' + coefTex + 'x^{' + p + '}\\,dx', answerTex: ans, difficulty: 1,
        steps: [
          step('Integrate using ∫xⁿ dx = xⁿ⁺¹/(n + 1)', '\\int ' + coefTex + 'x^{' + p + '}\\,dx = ' + monoRat(k1, p + 1)),
          step('Add the constant of integration', ans),
        ],
      });
    }
    if (level === 3) {
      const k = pick(r, [2, 3]), A = nz(r, -4, 4), B = nz(r, -3, 3), C = nz(r, -3, 3), arg = k + 'x';
      const integrand = ratCombo([{ k: rat(k * A, 1), body: 'e^{' + arg + '}' }, { k: rat(k * B, 1), body: '\\sin ' + arg }, { k: rat(k * C, 1), body: '\\cos ' + arg }]);
      const ans = ratCombo([{ k: rat(A, 1), body: 'e^{' + arg + '}' }, { k: rat(-B, 1), body: '\\cos ' + arg }, { k: rat(C, 1), body: '\\sin ' + arg }]) + ' + C';
      const ct = (n, body) => (n === 1 ? '' : n === -1 ? '-' : n) + body;
      return mk({
        prompt: 'Find the indefinite integral.', tex: '\\int \\left(' + integrand + '\\right) dx', answerTex: ans, difficulty: 3,
        steps: [
          step('Integrate the exponential term', '\\int ' + ct(k * A, 'e^{' + arg + '}') + '\\,dx = ' + ct(A, 'e^{' + arg + '}')),
          step('Integrate the sine term', '\\int ' + ct(k * B, '\\sin ' + arg) + '\\,dx = ' + ct(-B, '\\cos ' + arg)),
          step('Integrate the cosine term', '\\int ' + ct(k * C, '\\cos ' + arg) + '\\,dx = ' + ct(C, '\\sin ' + arg)),
          step('Combine and add C', ans),
        ],
      });
    }
    const powers = r.shuffle([-3, -2, 2, 3, 4, 5]).sort((a, b) => b - a), p = powers[0], q = powers[1];
    let c1 = nz(r, -5, 5), c2 = nz(r, -5, 5);
    const f = polyTex([[c1, p], [c2, q]]);
    const k1 = rat(c1, p + 1), k2 = rat(c2, q + 1);
    const ans = ratSum([{ k: k1, p: p + 1 }, { k: k2, p: q + 1 }]) + ' + C';
    return mk({
      prompt: 'Find the indefinite integral.', tex: '\\int \\left(' + f + '\\right) dx', answerTex: ans, difficulty: 2,
      steps: [
        step('Integrate each term using ∫xⁿ dx = xⁿ⁺¹/(n + 1)', '\\int ' + (c1 === 1 ? '' : c1 === -1 ? '-' : c1) + 'x^{' + p + '}\\,dx = ' + monoRat(k1, p + 1)),
        step('', '\\int ' + (c2 === 1 ? '' : c2 === -1 ? '-' : c2) + 'x^{' + q + '}\\,dx = ' + monoRat(k2, q + 1)),
        step('Add the constant of integration', ans),
      ],
    });
  },
});

// =====================================================================
// Definite integrals and area
// =====================================================================
topic({
  id: 'definite-area', area: 'pure', group: 'Integration', order: 20,
  name: 'Definite integrals & area', blurb: 'Evaluate definite integrals and find areas under curves.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = nz(r, -4, 4), b = int(r, -5, 5), lo = int(r, -3, 1), hi = lo + int(r, 1, 4);
      const f = polyTex([[a, 1], [b, 0]]);
      const F = x => ratAdd(rat(a * x * x, 2), rat(b * x, 1));
      const Fh = F(hi), Fl = F(lo), val = ratAdd(Fh, rat(-Fl.n, Fl.d));
      const prim = ratSum([{ n: a, d: 2, p: 2 }, { n: b, d: 1, p: 1 }]);
      return mk({
        prompt: 'Evaluate the definite integral.', tex: '\\int_{' + lo + '}^{' + hi + '} \\left(' + f + '\\right) dx', answerTex: ratTex(val), difficulty: 1,
        steps: [
          step('Integrate term by term', '\\int \\left(' + f + '\\right) dx = ' + prim),
          step('Evaluate at the upper limit x = ' + hi, 'F(' + hi + ') = ' + ratTex(Fh)),
          step('Evaluate at the lower limit x = ' + lo, 'F(' + lo + ') = ' + ratTex(Fl)),
          step('Subtract: F(' + hi + ') − F(' + lo + ')', ratTex(Fh) + ' - \\left(' + ratTex(Fl) + '\\right) = ' + ratTex(val)),
        ],
      });
    }
    if (level === 3) {
      const h = int(r, -2, 2), k = int(r, 1, 4), lo = int(r, 0, 3), hi = lo + int(r, 2, 4);
      const f = x => (x - h) * (x - h) + k, fx = polyTex([[1, 2], [-2 * h, 1], [h * h + k, 0]]);
      const area = ratAdd(rat((hi - h) ** 3 - (lo - h) ** 3, 3), rat(k * (hi - lo), 1));
      const ymax = Math.max(f(lo), f(hi), f(hi - 1), f(lo + 1)) * 1.25 + 1;
      const graph = {
        type: 'plot', xmin: lo - 1.2, xmax: hi + 1.2, ymin: 0, ymax, aria: 'Shaded area under a curve', xlabel: 'x', ylabel: 'y',
        curves: [{ fn: f, cls: 1, label: 'y = ' + fx }],
        shaded: [{ fn: f, a: lo, b: hi, cls: 's1', label: 'Area', labelDy: 0.8 }],
        points: [{ x: lo, y: 0, cls: 2, label: 'x = ' + lo }, { x: hi, y: 0, cls: 2, label: 'x = ' + hi }],
      };
      return mk({
        prompt: 'The shaded region is bounded by the curve, the $x$-axis and the vertical lines $x = ' + lo + '$ and $x = ' + hi + '$. Find the exact area of the shaded region.',
        tex: 'y = ' + fx, answerTex: '\\text{Area} = ' + ratTex(area) + ' \\text{ square units}', difficulty: 3,
        steps: [
          step('Set up the definite integral', 'A = \\int_{' + lo + '}^{' + hi + '} \\left(' + fx + '\\right) dx'),
          step('Integrate', 'A = \\left[\\frac{(' + (h === 0 ? 'x' : h > 0 ? 'x - ' + h : 'x + ' + (-h)) + ')^{3}}{3} + ' + (k === 1 ? '' : k) + 'x\\right]_{' + lo + '}^{' + hi + '}'),
          step('Substitute the limits', 'A = \\left(\\frac{' + (hi - h) + '^{3}}{3} + ' + (k * hi) + '\\right) - \\left(\\frac{' + (lo - h) + '^{3}}{3} + ' + (k * lo) + '\\right)'),
          step('Simplify', 'A = ' + ratTex(area) + (Number.isInteger(ratVal(area)) ? '' : ' \\approx ' + fmt(ratVal(area), 2)) + ' \\text{ square units}'),
        ],
        questionGraph: graph, solutionGraph: graph,
      });
    }
    const a = int(r, 1, 4), b = int(r, -5, 5), c = int(r, -5, 5), lo = int(r, -3, 1), hi = lo + int(r, 1, 4);
    const f = polyTex([[a, 2], [b, 1], [c, 0]]);
    const F = x => ratAdd(ratAdd(rat(a * x * x * x, 3), rat(b * x * x, 2)), rat(c * x, 1));
    const Fh = F(hi), Fl = F(lo), val = ratAdd(Fh, rat(-Fl.n, Fl.d));
    const prim = ratSum([{ n: a, d: 3, p: 3 }, { n: b, d: 2, p: 2 }, { n: c, d: 1, p: 1 }]);
    return mk({
      prompt: 'Evaluate the definite integral.', tex: '\\int_{' + lo + '}^{' + hi + '} \\left(' + f + '\\right) dx', answerTex: ratTex(val), difficulty: 2,
      steps: [
        step('Integrate term by term', '\\int \\left(' + f + '\\right) dx = ' + prim),
        step('Evaluate at the upper limit x = ' + hi, 'F(' + hi + ') = ' + ratTex(Fh)),
        step('Evaluate at the lower limit x = ' + lo, 'F(' + lo + ') = ' + ratTex(Fl)),
        step('Subtract: F(' + hi + ') − F(' + lo + ')', ratTex(Fh) + ' - \\left(' + ratTex(Fl) + '\\right) = ' + ratTex(val)),
      ],
    });
  },
});

// =====================================================================
// Integration by substitution
// =====================================================================
topic({
  id: 'integration-substitution', area: 'pure', group: 'Integration', order: 30,
  name: 'Integration by substitution', blurb: 'Use a given substitution to evaluate a definite integral.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, 2, 5), n = int(r, 2, 4);
      const sub = 'x^{2} + ' + a;
      const ans = '\\frac{1}{' + (n + 1) + '}(' + sub + ')^{' + (n + 1) + '} + C';
      return mk({
        prompt: 'Use the substitution $u = ' + sub + '$ to find the indefinite integral.',
        tex: '\\int 2x(' + sub + ')^{' + n + '}\\,dx', answerTex: ans, difficulty: 1,
        steps: [
          step('Differentiate the substitution', 'u = ' + sub + ' \\;\\Rightarrow\\; \\frac{du}{dx} = 2x \\;\\Rightarrow\\; du = 2x\\,dx'),
          step('Rewrite the integral in terms of u and integrate', '\\int u^{' + n + '}\\,du = \\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '} + C'),
          step('Substitute back u = ' + sub, ans),
        ],
      });
    }
    if (level === 3) {
      const a = int(r, 0, 2), b = a + int(r, 1, Math.min(2, 3 - a)), n = int(r, 2, 4);
      const lo = a * a + 1, hi = b * b + 1, val = rat(Math.pow(hi, n + 1) - Math.pow(lo, n + 1), n + 1);
      return mk({
        prompt: 'Use the substitution $u = x^{2} + 1$ to evaluate the definite integral.',
        tex: '\\int_{' + a + '}^{' + b + '} 2x(x^{2} + 1)^{' + n + '}\\,dx', answerTex: ratTex(val), difficulty: 3,
        steps: [
          step('Differentiate the substitution', 'u = x^{2} + 1 \\;\\Rightarrow\\; \\frac{du}{dx} = 2x \\;\\Rightarrow\\; du = 2x\\,dx'),
          step('Change the limits', 'x = ' + a + ' \\Rightarrow u = ' + lo + '; \\qquad x = ' + b + ' \\Rightarrow u = ' + hi),
          step('Rewrite the integral in terms of u', '\\int_{' + lo + '}^{' + hi + '} u^{' + n + '}\\,du'),
          step('Integrate', '= \\left[\\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '}\\right]_{' + lo + '}^{' + hi + '} = \\frac{' + Math.pow(hi, n + 1) + ' - ' + Math.pow(lo, n + 1) + '}{' + (n + 1) + '}'),
          step('Evaluate', '= ' + ratTex(val)),
        ],
      });
    }
    const a = int(r, 2, 5);
    let b = 0; while (b === 0) b = int(r, -4, 4);
    const arg = a + 'x' + (b > 0 ? ' + ' + b : ' - ' + (-b));
    const bracket = '(' + arg + ')';
    if (r() < 0.6) {
      const n = int(r, 2, 4), den = a * (n + 1);
      const ans = '\\frac{1}{' + den + '}' + bracket + '^{' + (n + 1) + '} + C';
      return mk({
        prompt: 'Use the substitution $u = ' + arg + '$ to find the indefinite integral.',
        tex: '\\int ' + bracket + '^{' + n + '}\\,dx', answerTex: ans, difficulty: 2,
        steps: [
          step('Differentiate the substitution', 'u = ' + arg + ' \\;\\Rightarrow\\; \\frac{du}{dx} = ' + a + ' \\;\\Rightarrow\\; dx = \\frac{du}{' + a + '}'),
          step('Rewrite the integral in terms of u', '\\int u^{' + n + '}\\frac{du}{' + a + '} = \\frac{1}{' + a + '}\\int u^{' + n + '}\\,du'),
          step('Integrate', '= \\frac{1}{' + a + '} \\times \\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '} + C = \\frac{u^{' + (n + 1) + '}}{' + den + '} + C'),
          step('Substitute back u = ' + arg, ans),
        ],
      });
    }
    const ans = '\\frac{1}{' + a + '}\\ln\\left|' + arg + '\\right| + C';
    return mk({
      prompt: 'Use the substitution $u = ' + arg + '$ to find the indefinite integral.',
      tex: '\\int \\frac{1}{' + arg + '}\\,dx', answerTex: ans, difficulty: 2,
      steps: [
        step('Differentiate the substitution', 'u = ' + arg + ' \\;\\Rightarrow\\; \\frac{du}{dx} = ' + a + ' \\;\\Rightarrow\\; dx = \\frac{du}{' + a + '}'),
        step('Rewrite the integral in terms of u', '\\int \\frac{1}{u} \\times \\frac{du}{' + a + '} = \\frac{1}{' + a + '}\\int \\frac{1}{u}\\,du'),
        step('Integrate to a natural logarithm', '= \\frac{1}{' + a + '}\\ln|u| + C'),
        step('Substitute back u = ' + arg, ans),
      ],
    });
  },
});

// =====================================================================
// Integration by parts
// =====================================================================
topic({
  id: 'integration-parts', area: 'pure', group: 'Integration', order: 40,
  name: 'Integration by parts', blurb: 'Integrate products using ∫u dv = uv − ∫v du.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed), k = pick(r, [2, 3]);
    if (level === 1) {
      const a = 1, arg = k + 'x';
      const ans = ratCombo([{ k: rat(a, k), body: 'x e^{' + arg + '}' }, { k: rat(-a, k * k), body: 'e^{' + arg + '}' }]) + ' + C';
      return mk({
        prompt: 'Use integration by parts to find the indefinite integral.', tex: '\\int x e^{' + arg + '}\\,dx', answerTex: ans, difficulty: 1,
        steps: [
          step('Choose u and dv/dx', 'u = x, \\qquad \\frac{dv}{dx} = e^{' + arg + '}'),
          step('Differentiate u and integrate dv/dx', '\\frac{du}{dx} = 1, \\qquad v = ' + ratCombo([{ k: rat(1, k), body: 'e^{' + arg + '}' }])),
          step('Apply ∫u dv = uv − ∫v du', '\\int x e^{' + arg + '}\\,dx = ' + ratCombo([{ k: rat(1, k), body: 'x e^{' + arg + '}' }]) + ' - \\int ' + ratCombo([{ k: rat(1, k), body: 'e^{' + arg + '}' }]) + '\\,dx'),
          step('Integrate the remaining term and add C', ans),
        ],
      });
    }
    if (level === 2) {
      const c = pick(r, [1, 2, 3, 4]), arg = c === 1 ? 'x' : c + 'x';
      const ans = 'x\\ln(' + arg + ') - x + C';
      return mk({
        prompt: 'Find the indefinite integral.', tex: '\\int \\ln(' + arg + ')\\,dx', answerTex: ans, difficulty: 2,
        steps: [
          step('Choose u and dv/dx', 'u = \\ln(' + arg + '), \\qquad \\frac{dv}{dx} = 1'),
          step('Differentiate u and integrate dv/dx', '\\frac{du}{dx} = \\frac{1}{x}, \\qquad v = x'),
          step('Apply ∫u dv = uv − ∫v du', '\\int \\ln(' + arg + ')\\,dx = x\\ln(' + arg + ') - \\int x \\times \\frac{1}{x}\\,dx'),
          step('Simplify and integrate', '= x\\ln(' + arg + ') - \\int 1\\,dx = ' + ans),
        ],
      });
    }
    const a = int(r, 2, 4), arg = k + 'x';
    const ans = ratCombo([{ k: rat(-a, k), body: 'x\\cos ' + arg }, { k: rat(a, k * k), body: '\\sin ' + arg }]) + ' + C';
    return mk({
      prompt: 'Find the indefinite integral.', tex: '\\int ' + a + 'x\\sin ' + arg + '\\,dx', answerTex: ans, difficulty: 3,
      steps: [
        step('Choose u and dv/dx', 'u = ' + a + 'x, \\qquad \\frac{dv}{dx} = \\sin ' + arg),
        step('Differentiate u and integrate dv/dx', '\\frac{du}{dx} = ' + a + ', \\qquad v = ' + ratCombo([{ k: rat(-1, k), body: '\\cos ' + arg }])),
        step('Apply ∫u dv = uv − ∫v du', '\\int ' + a + 'x\\sin ' + arg + '\\,dx = ' + ratCombo([{ k: rat(-a, k), body: 'x\\cos ' + arg }]) + ' + \\int ' + ratCombo([{ k: rat(a, k), body: '\\cos ' + arg }]) + '\\,dx'),
        step('Integrate the remaining term', '= ' + ratCombo([{ k: rat(-a, k), body: 'x\\cos ' + arg }]) + ' + ' + ratCombo([{ k: rat(a, k * k), body: '\\sin ' + arg }]) + ' + C'),
        step('State the answer', ans),
      ],
    });
  },
});

// =====================================================================
// Integration using partial fractions
// =====================================================================
topic({
  id: 'integration-partial-fractions', area: 'pure', group: 'Integration', order: 45,
  name: 'Integrating partial fractions', blurb: 'Split an algebraic fraction into partial fractions before integrating to get logarithms.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    const a = int(r, -4, 1), b = a + int(r, 2, 5);
    let A = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), B = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
    while (A + B === 0) B = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const p = A + B, qv = -(A * b + B * a);
    const num = polyTex([[p, 1], [qv, 0]]);
    const den = root => root === 0 ? 'x' : root > 0 ? 'x - ' + root : 'x + ' + (-root);
    const br = root => root === 0 ? 'x' : '(' + den(root) + ')';
    const logTerm = (c, root) => (Math.abs(c) === 1 ? '' : Math.abs(c)) + '\\ln\\left|' + den(root) + '\\right|';
    const joinLogs = terms => terms.map((t, i) => {
      const s = logTerm(t.c, t.root);
      return i === 0 ? (t.c < 0 ? '-' : '') + s : (t.c < 0 ? ' - ' : ' + ') + s;
    }).join('');
    const fracLog = (c, n, d) => (Math.abs(c) === 1 ? '' : Math.abs(c)) + '\\ln\\left(' + (d === 1 ? String(n) : '\\frac{' + n + '}{' + d + '}') + '\\right)';
    const joinFracLogs = terms => terms.map((t, i) => {
      const s = fracLog(t.c, t.n, t.d);
      return i === 0 ? (t.c < 0 ? '-' : '') + s : (t.c < 0 ? ' - ' : ' + ') + s;
    }).join('');
    const frac = '\\frac{' + num + '}{' + br(a) + br(b) + '}';
    const decompSteps = [
      step('Write the fraction as partial fractions with unknown constants', frac + ' \\equiv \\frac{P}{' + den(a) + '} + \\frac{Q}{' + den(b) + '}'),
      step('Multiply both sides by the denominator', num + ' \\equiv P' + br(b) + ' + Q' + br(a)),
      step('Substitute x = ' + a + ' to find P', (p * a + qv) + ' = P(' + (a - b) + ') \\;\\Rightarrow\\; P = ' + A),
      step('Substitute x = ' + b + ' to find Q', (p * b + qv) + ' = Q(' + (b - a) + ') \\;\\Rightarrow\\; Q = ' + B),
    ];
    const pfTerm = (c, root) => (c < 0 ? '-' : '') + '\\frac{' + Math.abs(c) + '}{' + den(root) + '}';
    const pfAns = pfTerm(A, a) + (B < 0 ? ' - ' : ' + ') + '\\frac{' + Math.abs(B) + '}{' + den(b) + '}';
    if (level === 1) {
      return mk({
        prompt: 'Express the fraction in partial fractions in the form $\\frac{P}{' + den(a) + '} + \\frac{Q}{' + den(b) + '}$.',
        tex: frac, answerTex: pfAns, difficulty: 1,
        steps: decompSteps.concat([step('Write the partial fractions using the values of P and Q', pfAns)]),
      });
    }
    const integrated = joinLogs([{ c: A, root: a }, { c: B, root: b }]);
    if (level === 2) {
      const ans = integrated + ' + C';
      return mk({
        prompt: 'Use partial fractions to find the indefinite integral.',
        tex: '\\int ' + frac + '\\,dx', answerTex: ans, difficulty: 2,
        steps: decompSteps.concat([
          step('Integrate each term: ∫ 1/(x − a) dx = ln|x − a|', '\\int \\left(' + pfAns + '\\right) dx = ' + integrated + ' + C'),
          step('State the answer with the constant of integration', ans),
        ]),
      });
    }
    const lo = Math.max(a, b) + int(r, 1, 3), hi = lo + int(r, 1, 4);
    const val = A * Math.log((hi - a) / (lo - a)) + B * Math.log((hi - b) / (lo - b));
    const rawExact = joinFracLogs([{ c: A, n: hi - a, d: lo - a }, { c: B, n: hi - b, d: lo - b }]);
    const ratTerm = t => { const rr = rat(t.n, t.d); return { c: t.c, n: rr.n, d: rr.d }; };
    const exact = joinFracLogs([ratTerm({ c: A, n: hi - a, d: lo - a }), ratTerm({ c: B, n: hi - b, d: lo - b })]);
    const approx = sig(val, 3);
    return mk({
      prompt: 'Use partial fractions to evaluate the definite integral. Give your answer to 3 significant figures.',
      tex: '\\int_{' + lo + '}^{' + hi + '} ' + frac + '\\,dx', answerTex: exact + ' \\approx ' + approx, difficulty: 3, calc: true,
      ...(rawExact === exact ? {} : { altAnswers: [rawExact + ' \\approx ' + approx] }),
      steps: decompSteps.concat([
        step('Integrate each term', '\\int_{' + lo + '}^{' + hi + '} ' + frac + '\\,dx = \\left[' + integrated + '\\right]_{' + lo + '}^{' + hi + '}'),
        step('Substitute the limits and subtract', exact),
        step('Evaluate to 3 significant figures', approx),
      ]),
    });
  },
});

// =====================================================================
// Differential equations
// =====================================================================
topic({
  id: 'differential-equations', area: 'pure', group: 'Integration', order: 50,
  name: 'Differential equations', blurb: 'Solve separable first-order differential equations.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [-3, -2, -1, 1, 2, 3]);
      const at = a === 1 ? '' : a === -1 ? '-' : String(a);
      return mk({
        prompt: 'Find the general solution of the differential equation.',
        tex: '\\frac{dy}{dx} = ' + at + 'y', answerTex: 'y = A e^{' + at + 'x}', difficulty: 1,
        steps: [
          step('Separate the variables', '\\frac{1}{y}\\,dy = ' + at + '\\,dx'),
          step('Integrate both sides', '\\ln|y| = ' + at + 'x + c'),
          step('Take exponentials to write the general solution', 'y = A e^{' + at + 'x}'),
        ],
      });
    }
    const y0 = pick(r, [2, 3, 4, 5, 8, 10]);
    if (level === 2) {
      const a = pick(r, [-3, -2, -1, 1, 2, 3]), at = a === 1 ? '' : a === -1 ? '-' : String(a);
      const ans = 'y = ' + (y0 === 1 ? '' : y0) + 'e^{' + at + 'x}';
      const fn = x => y0 * Math.exp(a * x), xmax = a > 0 ? 2.5 : 4, ymax = Math.max(y0, fn(a > 0 ? xmax : -xmax)) * 1.25;
      return mk({
        prompt: 'Solve the differential equation, given that $y = ' + y0 + '$ when $x = 0$. Give your answer in the form $y = f(x)$.',
        tex: '\\frac{dy}{dx} = ' + at + 'y', answerTex: ans, difficulty: 2,
        steps: [
          step('Separate the variables', '\\frac{1}{y}\\,dy = ' + at + '\\,dx'),
          step('Integrate both sides', '\\ln|y| = ' + at + 'x + c'),
          step('Take exponentials of both sides', 'y = A e^{' + at + 'x}'),
          step('Use y = ' + y0 + ' when x = 0', y0 + ' = A e^{0} \\;\\Rightarrow\\; A = ' + y0),
          step('Write the particular solution', ans),
        ],
        solutionGraph: { type: 'plot', xmin: -1, xmax, ymin: 0, ymax, aria: 'Solution curve', xlabel: 'x', ylabel: 'y', curves: [{ fn, cls: 1, label: ans }], points: [{ x: 0, y: y0, cls: 2, label: '(0, ' + y0 + ')' }] },
      });
    }
    const c = pick(r, [1, 2]), k = 2 * c, ans = 'y = ' + y0 + 'e^{' + (c === 1 ? '' : c) + 'x^{2}}';
    const fn = x => y0 * Math.exp(c * x * x), xmax = 1.6;
    return mk({
      prompt: 'Solve the differential equation, given that $y = ' + y0 + '$ when $x = 0$. Give your answer in the form $y = f(x)$.',
      tex: '\\frac{dy}{dx} = ' + k + 'xy', answerTex: ans, difficulty: 3,
      steps: [
        step('Separate the variables', '\\frac{1}{y}\\,dy = ' + k + 'x\\,dx'),
        step('Integrate both sides', '\\ln|y| = ' + (c === 1 ? '' : c) + 'x^{2} + C'),
        step('Take exponentials of both sides', 'y = A e^{' + (c === 1 ? '' : c) + 'x^{2}}'),
        step('Use y = ' + y0 + ' when x = 0', y0 + ' = A e^{0} \\;\\Rightarrow\\; A = ' + y0),
        step('Write the particular solution', ans),
      ],
      solutionGraph: { type: 'plot', xmin: -xmax, xmax, ymin: 0, ymax: fn(xmax) * 1.15, aria: 'Solution curve', xlabel: 'x', ylabel: 'y', curves: [{ fn, cls: 1, label: ans }], points: [{ x: 0, y: y0, cls: 2, label: '(0, ' + y0 + ')' }] },
    });
  },
});

// =====================================================================
// Trapezium rule
// =====================================================================
topic({
  id: 'trapezium', area: 'pure', group: 'Integration', order: 60,
  name: 'Trapezium rule', blurb: 'Estimate a definite integral with trapezium strips.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    const warm = [
      { f: x => 2 * x + 1, tex: '\\int_{1}^{5} (2x + 1)\\,dx', a: 1, b: 5, n: 2, label: '2x + 1' },
      { f: x => x * x, tex: '\\int_{0}^{4} x^{2}\\,dx', a: 0, b: 4, n: 2, label: 'x^{2}' },
      { f: x => x * x, tex: '\\int_{1}^{3} x^{2}\\,dx', a: 1, b: 3, n: 2, label: 'x^{2}' },
    ];
    const standard = [
      { f: x => Math.sqrt(x), tex: '\\int_{1}^{9} \\sqrt{x}\\,dx', a: 1, b: 9, n: 4, label: '\\sqrt{x}', concave: true },
      { f: x => Math.sqrt(x), tex: '\\int_{0}^{4} \\sqrt{x}\\,dx', a: 0, b: 4, n: 4, label: '\\sqrt{x}', concave: true },
      { f: x => 1 / x, tex: '\\int_{1}^{3} \\frac{1}{x}\\,dx', a: 1, b: 3, n: 4, label: '\\frac{1}{x}', concave: false },
    ];
    const challenge = [
      { f: x => Math.sqrt(x), tex: '\\int_{1}^{9} \\sqrt{x}\\,dx', a: 1, b: 9, n: 8, label: '\\sqrt{x}', concave: true },
      { f: x => 1 / x, tex: '\\int_{1}^{2} \\frac{1}{x}\\,dx', a: 1, b: 2, n: 8, label: '\\frac{1}{x}', concave: false },
      { f: x => 1 / x, tex: '\\int_{1}^{3} \\frac{1}{x}\\,dx', a: 1, b: 3, n: 8, label: '\\frac{1}{x}', concave: false },
    ];
    const v = level === 1 ? pick(r, warm) : level === 3 ? pick(r, challenge) : pick(r, standard);
    const f = v.f, a = v.a, b = v.b, n = v.n, h = (b - a) / n, xs = [], ys = [];
    for (let i = 0; i <= n; i++) { const x = a + i * h; xs.push(x); ys.push(Number(f(x).toFixed(4))); }
    const T = h / 2 * (ys[0] + ys[n] + 2 * ys.slice(1, n).reduce((s, val) => s + val, 0));
    const ansS = fixed(T, 3);
    const calcFlag = level !== 1;
    const table = xs.map((x, i) => '(x_{' + i + '}, y_{' + i + '}) = (' + fmt(x, 3) + ', ' + fixed(ys[i], 4) + ')').join(', \\; ');
    const inner = n === 2 ? 'y_1' : (n === 4 ? 'y_1 + y_2 + y_3' : 'y_1 + y_2 + \\cdots + y_{' + (n - 1) + '}');
    const steps = [
      step('Find the width of each strip', 'h = \\frac{b - a}{n} = \\frac{' + b + ' - ' + a + '}{' + n + '} = ' + fmt(h, 3)),
      step('Make a table of values (4 d.p.)', table),
      step('Apply the trapezium rule', 'T = \\frac{h}{2}\\left[y_0 + y_' + n + ' + 2(' + inner + ')\\right]'),
      step('Substitute the values', 'T = \\frac{' + fmt(h, 3) + '}{2}\\left[' + fixed(ys[0], 4) + ' + ' + fixed(ys[n], 4) + ' + 2(' + ys.slice(1, n).map(val => fixed(val, 4)).join(' + ') + ')\\right]'),
      step('Evaluate', 'T \\approx ' + ansS),
    ];
    if (level === 3) {
      steps.push(step(
        'Compare with the true value using the shape of the curve',
        v.concave
          ? '\\text{The curve is concave on this interval, so the trapezium rule underestimates the integral}'
          : '\\text{The curve is convex on this interval, so the trapezium rule overestimates the integral}'
      ));
    }
    return mk({
      prompt: 'Use the trapezium rule with ' + n + ' strips to estimate the integral. Give your answer to 3 decimal places.',
      tex: v.tex, answerTex: '\\approx ' + ansS, difficulty: level, calc: calcFlag, steps,
      solutionGraph: {
        type: 'plot', xmin: a - 0.1 * (b - a), xmax: b + 0.1 * (b - a), ymin: 0, ymax: Math.max.apply(null, ys) * 1.3, aria: 'Curve with trapezium strips under it', xlabel: 'x', ylabel: 'y',
        curves: [{ fn: f, cls: 1, label: 'y = ' + v.label, from: a, to: b }], trapeziums: [{ fn: f, a, b, n }],
      },
    });
  },
});

// =====================================================================
// Volumes of revolution
// =====================================================================
topic({
  id: 'volumes-revolution', area: 'pure', group: 'Integration', order: 70,
  name: 'Volumes of revolution', blurb: 'Find volumes of solids formed by rotating a region about the x-axis.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    let k, b, q, f, tex, label, kind;
    if (level === 1) {
      kind = 'line';
      k = pick(r, [1, 2, 3]); b = pick(r, [2, 3, 4]); q = 3; f = x => k * x;
      tex = 'y = ' + (k === 1 ? '' : k) + 'x, \\qquad 0 \\le x \\le ' + b; label = 'y = ' + (k === 1 ? '' : k) + 'x';
    } else if (level === 3) {
      kind = wpick(r, [['cube', 2], ['x2', 1], ['sqrt', 1]]);
      if (kind === 'cube') {
        k = 1; b = 2; q = 7; f = x => x * x * x;
        tex = 'y = x^{3}, \\qquad 0 \\le x \\le ' + b; label = 'y = x³';
      } else if (kind === 'x2') {
        k = 3; b = pick(r, [3, 4]); q = 5; f = x => k * x * x;
        tex = 'y = 3x^{2}, \\qquad 0 \\le x \\le ' + b; label = 'y = 3x²';
      } else {
        k = pick(r, [2, 3]); b = pick(r, [4, 5, 6]); q = 2; f = x => k * Math.sqrt(Math.max(0, x));
        tex = 'y = ' + k + '\\sqrt{x}, \\qquad 0 \\le x \\le ' + b; label = 'y = ' + k + '√x';
      }
    } else {
      kind = wpick(r, [['x2', 3], ['sqrt', 3]]);
      if (kind === 'x2') {
        k = pick(r, [1, 1, 2]); b = pick(r, [2, 3, 4]); q = 5; f = x => k * x * x;
        tex = 'y = ' + (k === 1 ? '' : k) + 'x^{2}, \\qquad 0 \\le x \\le ' + b; label = 'y = ' + (k === 1 ? '' : k) + 'x²';
      } else {
        k = pick(r, [1, 1, 2]); b = pick(r, [2, 3, 4]); q = 2; f = x => k * Math.sqrt(Math.max(0, x));
        tex = 'y = ' + (k === 1 ? '' : k) + '\\sqrt{x}, \\qquad 0 \\le x \\le ' + b; label = 'y = ' + (k === 1 ? '' : k) + '√x';
      }
    }
    const k2 = k * k, V = rat(k2 * Math.pow(b, q), q);
    const power = q - 1;
    const steps = [
      step('Use V = π∫y² dx between the limits', 'V = \\pi \\int_{0}^{' + b + '} ' + (k2 === 1 ? '' : k2) + (power === 1 ? 'x' : 'x^{' + power + '}') + '\\,dx'),
      step('Integrate', 'V = \\pi \\left[\\frac{' + (k2 === 1 ? '' : k2) + 'x^{' + q + '}}{' + q + '}\\right]_{0}^{' + b + '}'),
      step('Substitute the limits', 'V = \\pi \\left(\\frac{' + (k2 === 1 ? '' : k2 + ' \\times ') + b + '^{' + q + '}}{' + q + '} - 0\\right) = ' + ratTex(V) + '\\pi'),
    ];
    const ymax = Math.max(f(b) * 1.25, 1);
    const graph = {
      type: 'plot', xmin: -0.3, xmax: b + 0.5, ymin: 0, ymax, aria: 'Region under the curve, shaded for rotation about the x-axis', xlabel: 'x', ylabel: 'y',
      curves: [{ fn: f, cls: 1, label: label, from: 0, to: b }],
      shaded: [{ fn: f, a: 0, b, cls: 's3', label: 'rotated about x-axis', labelDy: 0.6 }],
    };
    return mk({
      prompt: 'The region bounded by the curve, the $x$-axis and the line $x = ' + b + '$ is rotated through $360^\\circ$ about the $x$-axis. Find the exact volume of the solid generated.',
      tex: tex, answerTex: 'V = ' + ratTex(V) + '\\pi \\text{ cubic units}', difficulty: level, steps,
      solutionGraph: graph,
    });
  },
});

// =====================================================================
// Vectors
// =====================================================================
topic({
  id: 'vectors', area: 'pure', group: 'Vectors & numerical methods', order: 10,
  name: 'Vectors', blurb: 'Find magnitudes, unit vectors and angles using the scalar product.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const two = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]);
      const three = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [3, 4, 12, 13], [4, 4, 7, 9]]);
      const use3 = r() < 0.55;
      const raw = use3 ? three.slice(0, 3) : two.slice(0, 2), L = use3 ? three[3] : two[2];
      const v = raw.map(c => (c !== 0 && r() < 0.5 ? -c : c));
      const sq = v.map(c => c * c);
      const rawUnit = '\\frac{1}{' + L + '}' + colVec(v);
      const hasReduction = v.some(c => U.gcd(Math.abs(c), L) > 1);
      const unitAns = hasReduction ? colVec(v.map(c => ratTex(rat(c, L)))) : rawUnit;
      return mk({
        prompt: 'Find the magnitude of the vector, and a unit vector in the same direction.',
        tex: '\\mathbf{a} = ' + colVec(v), answerTex: '|\\mathbf{a}| = ' + L + ', \\qquad \\hat{\\mathbf{a}} = ' + unitAns, difficulty: 1,
        ...(unitAns === rawUnit ? {} : { altAnswers: ['\\hat{\\mathbf{a}} = ' + rawUnit] }),
        steps: [
          step('Use the magnitude formula', '|\\mathbf{a}| = \\sqrt{' + v.map(c => '(' + c + ')^{2}').join(' + ') + '}'),
          step('', '= \\sqrt{' + sq.join(' + ') + '} = \\sqrt{' + L * L + '} = ' + L),
          step('Divide the vector by its magnitude', '\\hat{\\mathbf{a}} = \\frac{\\mathbf{a}}{|\\mathbf{a}|} = ' + rawUnit),
          ...(unitAns === rawUnit ? [] : [step('Simplify each component', '\\hat{\\mathbf{a}} = ' + unitAns)]),
        ],
      });
    }
    if (level === 2) {
      let u, v, dot, m1, m2, ang;
      do {
        u = [nz(r, -4, 4), nz(r, -4, 4)]; v = [nz(r, -4, 4), nz(r, -4, 4)];
        dot = u[0] * v[0] + u[1] * v[1]; m1 = Math.hypot(u[0], u[1]); m2 = Math.hypot(v[0], v[1]);
        ang = Math.acos(Math.max(-1, Math.min(1, dot / (m1 * m2)))) * 180 / Math.PI;
      } while (ang < 8 || ang > 172);
      const angS = fixed(ang, 1), cosS = fixed(dot / (m1 * m2), 6);
      return mk({
        prompt: 'Find the angle between the two vectors. Give your answer in degrees to 1 decimal place.',
        tex: '\\mathbf{a} = ' + colVec(u) + ', \\qquad \\mathbf{b} = ' + colVec(v), answerTex: '\\theta = ' + angS + '^\\circ', difficulty: 2, calc: true,
        steps: [
          step('Find the scalar product', '\\mathbf{a}\\cdot\\mathbf{b} = (' + u[0] + ')(' + v[0] + ') + (' + u[1] + ')(' + v[1] + ') = ' + dot),
          step('Find both magnitudes', '|\\mathbf{a}| = \\sqrt{' + (u[0] * u[0] + u[1] * u[1]) + '}, \\qquad |\\mathbf{b}| = \\sqrt{' + (v[0] * v[0] + v[1] * v[1]) + '}'),
          step('Use cos θ = (a · b) / (|a||b|)', '\\cos\\theta = \\frac{' + dot + '}{\\sqrt{' + (u[0] * u[0] + u[1] * u[1]) + '}\\sqrt{' + (v[0] * v[0] + v[1] * v[1]) + '}} \\approx ' + cosS),
          step('Take the inverse cosine', '\\theta = \\arccos\\left(\\frac{' + dot + '}{\\sqrt{' + (u[0] * u[0] + u[1] * u[1]) + '}\\sqrt{' + (v[0] * v[0] + v[1] * v[1]) + '}}\\right) \\approx ' + angS + '^\\circ'),
        ],
      });
    }
    let a1, a2, b1, prod;
    do {
      a1 = nz(r, -4, 4); a2 = pick(r, [1, 2, 3, -1, -2, -3]); b1 = nz(r, -4, 4);
      prod = a1 * b1;
    } while (prod === 0 || prod % a2 !== 0);
    const k = -prod / a2;
    const kTerm = a2 === 1 ? 'k' : a2 === -1 ? '-k' : a2 + 'k';
    const kAbs = Math.abs(a2) === 1 ? 'k' : Math.abs(a2) + 'k';
    return mk({
      prompt: 'The vectors $\\mathbf{a}$ and $\\mathbf{b}$ are perpendicular. Find the value of $k$.',
      tex: '\\mathbf{a} = ' + colVec([a1, a2]) + ', \\qquad \\mathbf{b} = ' + colVec([b1, 'k']), answerTex: 'k = ' + k, difficulty: 3,
      steps: [
        step('Perpendicular vectors have scalar product zero', '\\mathbf{a}\\cdot\\mathbf{b} = 0'),
        step('Expand the scalar product', '(' + a1 + ')(' + b1 + ') + (' + a2 + ')k = ' + prod + (a2 > 0 ? ' + ' : ' - ') + kAbs + ' = 0'),
        step('Solve for k', (a2 < 0 ? '-' : '') + kAbs + ' = ' + (-prod) + ' \\;\\Rightarrow\\; k = ' + k),
      ],
    });
  },
});

// =====================================================================
// 3D vectors
// =====================================================================
topic({
  id: 'vectors-3d', area: 'pure', group: 'Vectors & numerical methods', order: 15,
  name: '3D vectors', blurb: 'Find lengths, angles, perpendicularity and lines using three-dimensional vectors.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const quad = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [3, 4, 12, 13], [2, 10, 11, 15]]);
      const L = quad[3], v = quad.slice(0, 3).map(c => r() < 0.5 ? -c : c);
      const sq = v.map(c => c * c);
      const rawUnit = '\\frac{1}{' + L + '}' + colVec(v);
      const hasReduction = v.some(c => U.gcd(Math.abs(c), L) > 1);
      const unitAns = hasReduction ? colVec(v.map(c => ratTex(rat(c, L)))) : rawUnit;
      return mk({
        prompt: 'Find the magnitude of the vector $\\mathbf{a}$, and a unit vector $\\hat{\\mathbf{a}}$ in the same direction.',
        tex: '\\mathbf{a} = ' + colVec(v), answerTex: '|\\mathbf{a}| = ' + L + ', \\qquad \\hat{\\mathbf{a}} = ' + unitAns, difficulty: 1,
        ...(unitAns === rawUnit ? {} : { altAnswers: ['\\hat{\\mathbf{a}} = ' + rawUnit] }),
        steps: [
          step('Use the magnitude formula for a 3D vector', '|\\mathbf{a}| = \\sqrt{' + v.map(c => '(' + c + ')^{2}').join(' + ') + '}'),
          step('Evaluate the square root', '= \\sqrt{' + sq.join(' + ') + '} = \\sqrt{' + (L * L) + '} = ' + L),
          step('Divide the vector by its magnitude', '\\hat{\\mathbf{a}} = \\frac{\\mathbf{a}}{|\\mathbf{a}|} = ' + rawUnit),
          ...(unitAns === rawUnit ? [] : [step('Simplify each component', '\\hat{\\mathbf{a}} = ' + unitAns)]),
        ],
      });
    }
    if (level === 2) {
      const kind2 = wpick(r, [['line', 1], ['perp', 1]]);
      if (kind2 === 'line') {
        const A = [int(r, -4, 4), int(r, -4, 4), int(r, -4, 4)];
        let d = [0, 0, 0]; while (d.every(x => x === 0)) d = [int(r, -3, 3), int(r, -3, 3), int(r, -3, 3)];
        const B = A.map((x, i) => x + d[i]);
        const ans = '\\overrightarrow{AB} = ' + colVec(d) + ', \\qquad \\mathbf{r} = ' + colVec(A) + ' + t' + colVec(d);
        return mk({
          prompt: 'The points $A$ and $B$ have position vectors shown. Find the vector $\\overrightarrow{AB}$ and the vector equation of the line through $A$ and $B$, in the form $\\mathbf{r} = \\mathbf{a} + t\\mathbf{d}$.',
          tex: '\\mathbf{a} = ' + colVec(A) + ', \\qquad \\mathbf{b} = ' + colVec(B), answerTex: ans, difficulty: 2,
          steps: [
            step('Subtract the position vectors to find the direction vector', '\\overrightarrow{AB} = \\mathbf{b} - \\mathbf{a} = ' + colVec(B) + ' - ' + colVec(A) + ' = ' + colVec(d)),
            step('Use r = a + t d, where a is the position vector of a point on the line and d is the direction', '\\mathbf{r} = \\mathbf{a} + t\\,\\overrightarrow{AB}'),
            step('Write the equation of the line', ans),
          ],
        });
      }
      let a1, a2, a3, b1, b2, num;
      do {
        a3 = pick(r, [1, 2, 3]); a1 = nz(r, -4, 4); a2 = nz(r, -4, 4); b1 = nz(r, -4, 4); b2 = nz(r, -4, 4);
        num = a1 * b1 + a2 * b2;
      } while (num === 0 || Math.abs(num) < Math.abs(a3) || num % a3 !== 0);
      const k = -num / a3;
      return mk({
        prompt: 'The vectors $\\mathbf{a}$ and $\\mathbf{b}$ are perpendicular. Find the value of $k$.',
        tex: '\\mathbf{a} = ' + colVec([a1, a2, a3]) + ', \\qquad \\mathbf{b} = ' + colVec([b1, b2, 'k']), answerTex: 'k = ' + k, difficulty: 2,
        steps: [
          step('Perpendicular vectors have scalar product zero', '\\mathbf{a}\\cdot\\mathbf{b} = 0'),
          step('Expand the scalar product', '(' + a1 + ')(' + b1 + ') + (' + a2 + ')(' + b2 + ') + (' + a3 + ')k = ' + num + ' + ' + a3 + 'k = 0'),
          step('Solve for k', a3 + 'k = ' + (-num) + ' \\;\\Rightarrow\\; k = ' + k),
        ],
      });
    }
    let u, v, dot, m1, m2, ang;
    do {
      u = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -3, 3)]; v = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -3, 3)];
      dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      m1 = Math.hypot(u[0], u[1], u[2]); m2 = Math.hypot(v[0], v[1], v[2]);
      ang = Math.acos(Math.max(-1, Math.min(1, dot / (m1 * m2)))) * 180 / Math.PI;
    } while (ang < 10 || ang > 170);
        const angS = fixed(ang, 1), cosS = fixed(dot / (m1 * m2), 6);
    return mk({
      prompt: 'Find the angle between the two vectors. Give your answer in degrees to 1 decimal place.',
      tex: '\\mathbf{a} = ' + colVec(u) + ', \\qquad \\mathbf{b} = ' + colVec(v), answerTex: '\\theta = ' + angS + '^\\circ', difficulty: 3, calc: true,
      steps: [
        step('Find the scalar product', '\\mathbf{a}\\cdot\\mathbf{b} = (' + u[0] + ')(' + v[0] + ') + (' + u[1] + ')(' + v[1] + ') + (' + u[2] + ')(' + v[2] + ') = ' + dot),
        step('Find the magnitude of each vector', '|\\mathbf{a}| = \\sqrt{' + (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]) + '} \\approx ' + sig(m1, 3) + ', \\qquad |\\mathbf{b}| = \\sqrt{' + (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + '} \\approx ' + sig(m2, 3)),
        step('Use cos θ = (a · b) / (|a||b|)', '\\cos\\theta = \\frac{' + dot + '}{\\sqrt{' + (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]) + '}\\sqrt{' + (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + '}} \\approx ' + cosS),
        step('Take the inverse cosine', '\\theta = \\arccos\\left(\\frac{' + dot + '}{\\sqrt{' + (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]) + '}\\sqrt{' + (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + '}}\\right) \\approx ' + angS + '^\\circ'),
      ],
    });
  },
});

// =====================================================================
// Numerical methods
// =====================================================================
topic({
  id: 'numerical-methods', area: 'pure', group: 'Vectors & numerical methods', order: 20,
  name: 'Numerical methods', blurb: 'Use Newton-Raphson and fixed-point iteration.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, 1, 3), b = int(r, 1, 6), x0 = int(r, 1, 3);
      const x1 = Math.sqrt(a * x0 + b), x1d = Number(fixed(x1, 5)), x2 = Math.sqrt(a * x1d + b);
      return mk({
        prompt: 'Using the iteration with $x_0 = ' + x0 + '$, find $x_2$. Give your answer to 4 decimal places.',
        tex: 'x_{n+1} = \\sqrt{' + a + 'x_n + ' + b + '}', answerTex: 'x_2 = ' + fixed(x2, 4), difficulty: 1, calc: true,
        steps: [
          step('Substitute n = 0 to find x₁', 'x_1 = \\sqrt{' + a + '(' + x0 + ') + ' + b + '} = \\sqrt{' + (a * x0 + b) + '} = ' + fixed(x1, 5)),
          step('Substitute n = 1 to find x₂', 'x_2 = \\sqrt{' + a + '(' + fixed(x1d, 5) + ') + ' + b + '} = ' + fixed(x2, 5)),
          step('Round to 4 decimal places', 'x_2 \\approx ' + fixed(x2, 4)),
        ],
      });
    }
    let N, x0;
    do { N = int(r, 10, 80); x0 = int(r, 2, 5); } while (x0 * x0 * x0 === N);
    const f = x => x * x * x - N, fp = x => 3 * x * x;
    const x1 = x0 - f(x0) / fp(x0);
    if (level === 2) {
      const fx0 = f(x0), fpx0 = fp(x0);
      return mk({
        prompt: 'Using the Newton-Raphson formula with $x_0 = ' + x0 + '$, find $x_1$, the first approximation to the root of $f(x) = 0$. Give your answer to 4 decimal places.',
        tex: 'f(x) = x^{3} - ' + N, answerTex: 'x_1 = ' + fixed(x1, 4), difficulty: 2, calc: true,
        steps: [
          step('Differentiate f(x)', "f'(x) = 3x^{2}"),
          step('Write the Newton-Raphson formula', "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}"),
          step('Evaluate f and f′ at x₀ = ' + x0, "f(" + x0 + ") = " + fx0 + ", \\qquad f'(" + x0 + ") = " + fpx0),
          step('Substitute', 'x_1 = ' + x0 + ' - \\frac{' + fx0 + '}{' + fpx0 + '} = ' + fixed(x1, 4) + ' \\quad (4 \\text{ d.p.})'),
        ],
      });
    }
    const x1d = Number(fixed(x1, 5)), fx1 = Number(fmt(f(x1d), 5)), fpx1 = Number(fmt(fp(x1d), 5));
    const x2 = x1d - fx1 / fpx1;
    return mk({
      prompt: 'Use two iterations of the Newton-Raphson method, starting with $x_0 = ' + x0 + '$, to find an approximation to the root of the equation. Give your answer to 4 decimal places.',
      tex: 'x^{3} - ' + N + ' = 0', answerTex: 'x_2 = ' + fixed(x2, 4), difficulty: 3, calc: true,
      steps: [
        step('Differentiate f(x)', "f'(x) = 3x^{2}"),
        step('Write the Newton-Raphson formula', "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}"),
        step('First iteration from x₀ = ' + x0, 'x_1 = ' + x0 + ' - \\frac{' + f(x0) + '}{' + fp(x0) + '} = ' + fixed(x1d, 5)),
        step('Evaluate f and f′ at x₁ = ' + fixed(x1d, 5), "f(x_1) \\approx " + fmt(fx1, 5) + ", \\qquad f'(x_1) \\approx " + fmt(fpx1, 5)),
        step('Second iteration', 'x_2 = ' + fixed(x1d, 5) + ' - \\frac{' + fmt(fx1, 5) + '}{' + fmt(fpx1, 5) + '} = ' + fixed(x2, 5) + ' \\approx ' + fixed(x2, 4)),
      ],
    });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
