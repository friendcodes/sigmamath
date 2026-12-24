/* pure maths: differentiation apps, integration, vectors and numerical methods */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, monoRat, ratSum, polyTex, linear, linFactor, int, nz, pick, wpick } = U;

function normLevel(level) { return level === 1 || level === 3 ? level : 2; }

// exact ratio combo of terms, each with a body, like [{k, body}]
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
function colVec(v) { return '\\begin{pmatrix}' + v.join(' \\ ') + '\\end{pmatrix}'; }
function absTex(x) { return x < 0 ? '(' + x + ')' : String(x); }
function lineFromPoint(mRat, x0, y0) { return 'y = ' + ratCombo([{ k: mRat, body: 'x' }, { k: rat(y0 * mRat.d - mRat.n * x0, mRat.d), body: '' }]); }
function signedTex(v) { return v < 0 ? '- ' + (-v) : '+ ' + v; }
// write a rational number over pi as a single fraction, e.g. 3/4 becomes 3/(4 pi)
function overPi(k) {
  const sign = k.n < 0 ? '-' : '';
  const den = (k.d === 1 ? '' : k.d) + '\\pi';
  return sign + '\\frac{' + Math.abs(k.n) + '}{' + den + '}';
}

// tangents and normals
topic({
  id: 'tangents-normals', area: 'pure', group: 'Differentiation', order: 10,
  name: 'Tangents & normals', blurb: 'Find gradients and equations of tangents and normals, including reverse problems.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = int(r, 1, 3), b = nz(r, -4, 4), c = nz(r, -4, 4), d = int(r, -5, 5);
        const x0 = int(r, -2, 2), m = 3 * a * x0 * x0 + 2 * b * x0 + c;
        const fx = polyTex([[a, 3], [b, 2], [c, 1], [d, 0]]);
        const dfx = polyTex([[3 * a, 2], [2 * b, 1], [c, 0]]);
        const f = x => a * x * x * x + b * x * x + c * x + d;
        const y0 = f(x0);
        return mk({
          hint: 'Differentiate the cubic term by term, then substitute $x = ' + x0 + '$ into the derivative to find the gradient.',
          hintStrong: 'The gradient function is $dy/dx = ' + dfx + '$. Evaluate it at $x = ' + x0 + '$.',
          prompt: 'Find the gradient of the curve $y = ' + fx + '$ at the point $(' + x0 + ', ' + y0 + ')$. Give your answer as an exact integer.',
          tex: '', answerTex: 'm = ' + m, difficulty: 1,
          steps: [
            step('Differentiate the cubic term by term', '\\frac{dy}{dx} = ' + dfx),
            step('Substitute x = ' + x0 + ' into the gradient function', 'm = ' + dfx.replace(/x/g, '(' + x0 + ')') + ' = ' + m),
          ],
        });
      }
      const a = pick(r, [1, 2]), b = nz(r, -5, 5), c = int(r, -5, 5), x0 = int(r, -3, 3);
      const m = 2 * a * x0 + b, k = int(r, -4, 4), line = 'y = ' + polyTex([[m, 1], [k, 0]]);
      const fx = polyTex([[a, 2], [b, 1], [c, 0]]);
      return mk({
        hint: 'Parallel lines have the same gradient. Differentiate the curve and set its gradient equal to the gradient of the given line.',
        hintStrong: 'The line has gradient ' + m + ', so solve $' + polyTex([[2 * a, 1], [b, 0]]) + ' = ' + m + '$ for $p$.',
        prompt: 'The tangent to the curve $y = ' + fx + '$ at the point where $x = p$ is parallel to the line $' + line + '$. Find the value of $p$.',
        tex: '', answerTex: 'p = ' + x0, difficulty: 1,
        steps: [
          step('Differentiate the curve', '\\frac{dy}{dx} = ' + polyTex([[2 * a, 1], [b, 0]])),
          step('Parallel lines have equal gradients', polyTex([[2 * a, 1], [b, 0]]) + ' = ' + m),
          step('Solve for p', (2 * a) + 'p = ' + (m - b) + ' \\;\\Rightarrow\\; p = ' + x0),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = 1, b = nz(r, -3, 3), c = nz(r, -4, 4), d = int(r, -4, 4), x0 = int(r, -2, 2);
        const f = x => a * x * x * x + b * x * x + c * x + d;
        const fx = polyTex([[a, 3], [b, 2], [c, 1], [d, 0]]);
        const m = 3 * a * x0 * x0 + 2 * b * x0 + c, y0 = f(x0);
        const eq = lineFromPoint(rat(m, 1), x0, y0);
        return mk({
          hint: 'Differentiate to find the gradient function, evaluate it at $x = ' + x0 + '$, then find the matching $y$-coordinate on the curve.',
          hintStrong: 'The gradient at $x = ' + x0 + '$ is $' + m + '$ and the point is $(' + x0 + ', ' + y0 + ')$. Use $y - y_1 = m(x - x_1)$.',
          prompt: 'Find the equation of the tangent to the curve $y = ' + fx + '$ at the point where $x = ' + x0 + '$. Give your answer in the form $y = mx + c$.',
          tex: '', answerTex: eq, difficulty: 2,
          steps: [
            step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[3 * a, 2], [2 * b, 1], [c, 0]])),
            step('Find the gradient at x = ' + x0, 'm = ' + m),
            step('Find the y-coordinate', 'y = ' + fx.replace(/x/g, '(' + x0 + ')') + ' = ' + y0),
            step('Use y − y₁ = m(x − x₁)', (y0 === 0 ? 'y' : 'y ' + signedTex(-y0)) + ' = ' + (x0 === 0 ? (m === 1 ? 'x' : m === -1 ? '-x' : m + 'x') : (m === 1 ? '' : m === -1 ? '-' : m) + '(x ' + signedTex(-x0) + ')')),
            step('Expand and simplify', eq),
          ],
        });
      }
      const a = pick(r, [1, 2]), b = nz(r, -5, 5), c = int(r, -5, 5);
      let x0 = int(r, -3, 3), m = 2 * a * x0 + b;
      while (m === 0) { x0 = int(r, -3, 3); m = 2 * a * x0 + b; }
      const f = x => a * x * x + b * x + c, y0 = f(x0), fx = polyTex([[a, 2], [b, 1], [c, 0]]);
      const mn = rat(-1, m), eq = lineFromPoint(mn, x0, y0);
      return mk({
        hint: 'Find the tangent gradient at $x = ' + x0 + '$ first. The normal gradient is the negative reciprocal of the tangent gradient.',
        hintStrong: 'The tangent gradient is ' + m + ', so the normal gradient is ' + ratTex(mn) + '. Use the point $(' + x0 + ', ' + y0 + ')$.',
        prompt: 'Find the equation of the normal to the curve $y = ' + fx + '$ at the point where $x = ' + x0 + '$. Give your answer in the form $y = mx + c$, with fractions in simplest form.',
        tex: '', answerTex: eq, difficulty: 2,
        steps: [
          step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[2 * a, 1], [b, 0]])),
          step('Find the tangent gradient at x = ' + x0, 'm_T = ' + m),
          step('The normal gradient is the negative reciprocal', 'm_N = -\\frac{1}{' + m + '} = ' + ratTex(mn)),
          step('Find the point on the curve', 'y = ' + y0 + ' \\;\\Rightarrow\\; (' + x0 + ', ' + y0 + ')'),
          step('Use y − y₁ = m(x − x₁) and simplify', eq),
        ],
      });
    }
    // harder cases
    if (r() < 0.5) {
      let a = int(r, 1, 3), b = nz(r, -4, 4), c = nz(r, -5, 5), d = int(r, -4, 4);
      let x0 = int(r, 1, 3), m = 3 * a * x0 * x0 + 2 * b * x0 + c;
      while (m === 0) { x0++; m = 3 * a * x0 * x0 + 2 * b * x0 + c; }
      const f = x => a * x * x * x + b * x * x + c * x + d, y0 = f(x0);
      const fx = polyTex([[a, 3], [b, 2], [c, 1], [d, 0]]);
      const mn = rat(-1, m), eqN = lineFromPoint(mn, x0, y0), eqT = lineFromPoint(rat(m, 1), x0, y0);
      return mk({
        hint: 'Find the tangent gradient at $P$, then use it to find where the tangent meets the $y$-axis. The normal is perpendicular to the tangent at $P$.',
        hintStrong: 'The tangent gradient is ' + m + ', so the normal gradient is $-1/' + m + '$. The tangent is ' + eqT + ', which gives $Q$.',
        prompt: 'The tangent to the curve $y = ' + fx + '$ at the point $P$ where $x = ' + x0 + '$ meets the $y$-axis at $Q$. Find the equation of the normal at $P$, and the $y$-coordinate of $Q$.',
        tex: '', answerTex: '\\text{Normal: } ' + eqN + '; \\qquad Q = (0, ' + (y0 - m * x0) + ')', difficulty: 3,
        steps: [
          step('Differentiate and evaluate the tangent gradient at x = ' + x0, 'm_T = ' + m),
          step('Find the coordinates of P', 'y = ' + y0 + ' \\;\\Rightarrow\\; P(' + x0 + ', ' + y0 + ')'),
          step('Find the tangent equation to locate Q', eqT + ' \\text{, so } Q = (0, ' + (y0 - m * x0) + ')'),
          step('Normal gradient: m_N = −1/m_T', 'm_N = ' + ratTex(mn)),
          step('Use the point P to find the normal', eqN),
        ],
        solutionGraph: {
          type: 'plot', xmin: x0 - 3, xmax: x0 + 3, ymin: Math.min(y0, f(x0 - 2), f(x0 + 2)) - 6, ymax: Math.max(y0, f(x0 - 2), f(x0 + 2)) + 6,
          aria: 'Cubic curve with tangent and normal at P', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }, { fn: x => ratVal(mn) * (x - x0) + y0, cls: 2, dash: true, label: 'normal' }],
          points: [{ x: x0, y: y0, cls: 2, label: 'P' }, { x: 0, y: y0 - m * x0, cls: 3, label: 'Q' }],
        },
      });
    }
    const a = pick(r, [2, 4]), k = -a / 2;
    let b = nz(r, -3, 3);
    while (3 * k * k + 2 * a * k + b === 0) b = nz(r, -3, 3);
    const y0 = k * k * k + a * k * k, fx = polyTex([[1, 3], [a, 2], [b, 1], [0, 0]]);
    const f = x => x * x * x + a * x * x + b * x;
    const m0 = 3 * k * k + 2 * a * k + b;
    const tanLine = m0 === 1 ? 'y = x' : m0 === -1 ? 'y = -x' : 'y = ' + m0 + 'x';
    return mk({
      hint: "A tangent at $x = k$ passes through the origin when $y(k) = k f'(k)$. Form that equation and cancel the common factor $k$.",
      hintStrong: 'With $k$ not zero, the equation simplifies to $2k^2(k + ' + (a / 2) + ') = 0$, so $k = ' + k + '$. Then evaluate the gradient at $k$.',
      prompt: 'The tangent to the curve $y = ' + fx + '$ at the point where $x = k$ ($k \\ne 0$) passes through the origin. Find the value of $k$, and the equation of this tangent.',
      tex: '', answerTex: 'k = ' + k + ', \\qquad ' + tanLine, difficulty: 3,
      steps: [
        step('Write the condition for the tangent at x = k to pass through (0, 0)', "y(k) = k\\,f'(k)"),
        step('Differentiate and substitute the curve', 'k^{3} + ' + a + 'k^{2}' + (b === 0 ? '' : (b > 0 ? ' + ' + (b === 1 ? '' : b) + 'k' : ' - ' + (b === -1 ? '' : (-b)) + 'k')) + ' = k\\left(3k^{2} + ' + (2 * a) + 'k' + (b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + (-b))) + '\\right)'),
        step('Expand and cancel the bk terms from both sides', 'k^{3} + ' + a + 'k^{2} = 3k^{3} + ' + (2 * a) + 'k^{2} \\;\\Rightarrow\\; 2k^{2}(k + ' + (a / 2) + ') = 0'),
        step('Since k ≠ 0, solve for k', 'k = ' + k),
        step('Substitute k into the gradient', 'm = 3(' + k + ')^{2} + ' + (2 * a) + '(' + k + ')' + (b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + (-b))) + ' = ' + m0),
        step('The tangent through the origin has equation y = mx', tanLine),
      ],
      solutionGraph: { type: 'plot', xmin: k - 3, xmax: k + 3, ymin: Math.min(y0, f(k + 2), f(k - 2), 0) - 4, ymax: Math.max(y0, f(k + 2), f(k - 2), 0) + 4, aria: 'Curve with tangent through the origin', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }, { fn: x => m0 * x, cls: 2, dash: true, label: 'tangent' }], points: [{ x: k, y: y0, cls: 2, label: 'P' }, { x: 0, y: 0, cls: 3, label: 'O' }] },
    });
  },
});

// stationary points
topic({
  id: 'stationary-points', area: 'pure', group: 'Differentiation', order: 20,
  name: 'Stationary points', blurb: 'Find and classify stationary points, including quartic and reciprocal curves.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [1, 2]), d = int(r, -5, 5);
        const f = x => x * x * x - 3 * a * x * x + d, fx = polyTex([[1, 3], [-3 * a, 2], [0, 1], [d, 0]]);
        const y0 = d, y1 = f(2 * a);
        return mk({
          hint: 'Differentiate and set $dy/dx = 0$ to find both $x$-values, then substitute each into the curve for the $y$-coordinates.',
          hintStrong: 'The derivative is $dy/dx = $' + polyTex([[3, 2], [-6 * a, 1], [0, 0]]) + ' = 3x(x - ' + (2 * a) + ')$, giving $x = 0$ and $x = ' + (2 * a) + '$. Use the second derivative to classify them.',
          prompt: 'Find the coordinates of both stationary points of the curve $y = ' + fx + '$, and classify each one.',
          tex: '', answerTex: '(0, ' + y0 + ') \\text{ is a local maximum}; \\quad (' + (2 * a) + ', ' + y1 + ') \\text{ is a local minimum}', difficulty: 1,
          steps: [
            step('Differentiate', '\\frac{dy}{dx} = 3x^{2} - ' + (6 * a) + 'x = 3x(x - ' + (2 * a) + ')'),
            step('Set dy/dx = 0', 'x = 0 \\quad \\text{or} \\quad x = ' + (2 * a)),
            step('Substitute to find y', 'x = 0: y = ' + y0 + '; \\qquad x = ' + (2 * a) + ': y = ' + y1),
            step('Use the second derivative', '\\frac{d^{2}y}{dx^{2}} = 6x - ' + (6 * a) + '; \\quad x = 0 \\Rightarrow -' + (6 * a) + ' < 0, \\quad x = ' + (2 * a) + ' \\Rightarrow ' + (6 * a) + ' > 0'),
            step('State the conclusion', '\\text{local maximum at } (0, ' + y0 + ')\\text{, local minimum at } (' + (2 * a) + ', ' + y1 + ')'),
          ],
          solutionGraph: { type: 'plot', xmin: -1, xmax: 2 * a + 1, ymin: y1 - 5, ymax: y0 + 5, aria: 'Cubic with stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], points: [{ x: 0, y: y0, cls: 2, label: 'max' }, { x: 2 * a, y: y1, cls: 3, label: 'min' }] },
        });
      }
      const k = pick(r, [1, 2, 3]), c = int(r, -4, 4);
      const f = x => x ** 4 - 2 * k * k * x * x + c, fx = polyTex([[1, 4], [-2 * k * k, 2], [0, 1], [c, 0]]);
      const yMin = c - k ** 4;
      return mk({
        hint: 'Differentiate and set $dy/dx = 0$. The derivative factors with $x$ and a difference of two squares, giving three roots.',
        hintStrong: '$dy/dx = 4x(x^2 - ' + (k * k) + ')$, so $x = 0$ or $x = ' + k + '$ or $x = -' + k + '$. Check the sign of the second derivative at each.',
        prompt: 'The curve $y = ' + fx + '$ has three stationary points. Find their coordinates and determine the nature of each one.',
        tex: '', answerTex: '(0, ' + c + ') \\text{ is a maximum}; \\quad (\\pm ' + k + ', ' + yMin + ') \\text{ are minima}', difficulty: 1,
        steps: [
          step('Differentiate', '\\frac{dy}{dx} = 4x^{3} - ' + (4 * k * k) + 'x = 4x(x^{2} - ' + (k * k) + ')'),
          step('Set dy/dx = 0', 'x = 0 \\quad \\text{or} \\quad x = \\pm ' + k),
          step('Find the y-coordinates', 'x = 0 \\Rightarrow y = ' + c + '; \\qquad x = \\pm ' + k + ' \\Rightarrow y = ' + yMin),
          step('Use the second derivative', '\\frac{d^{2}y}{dx^{2}} = 12x^{2} - ' + (4 * k * k) + '; \\quad x = 0 \\Rightarrow -' + (4 * k * k) + ' < 0; \\quad x = \\pm ' + k + ' \\Rightarrow ' + (8 * k * k) + ' > 0'),
          step('State the conclusion', '(0, ' + c + ') \\text{ is a maximum; } (' + k + ', ' + yMin + ') \\text{ and } (-' + k + ', ' + yMin + ') \\text{ are minima}'),
        ],
        solutionGraph: { type: 'plot', xmin: -k - 1.5, xmax: k + 1.5, ymin: yMin - 4, ymax: c + 4, aria: 'Quartic with stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], points: [{ x: 0, y: c, cls: 2, label: 'max' }, { x: k, y: yMin, cls: 3, label: 'min' }, { x: -k, y: yMin, cls: 3 }] },
      });
    }
    if (level === 2) {
      if (r() < 0.55) {
        let p, q;
        do { p = int(r, -3, 3); q = int(r, -3, 3); } while (q === p || (p + q) % 2 !== 0);
        const p1 = Math.min(p, q), p2 = Math.max(p, q), a = pick(r, [1, 2]), d = int(r, -4, 4);
        const b = -3 * a * (p1 + p2) / 2, c = 3 * a * p1 * p2;
        const f = x => a * x * x * x + b * x * x + c * x + d, y1 = f(p1), y2 = f(p2);
        const fx = polyTex([[a, 3], [b, 2], [c, 1], [d, 0]]);
        const n1 = a > 0 ? 'maximum' : 'minimum', n2 = a > 0 ? 'minimum' : 'maximum';
        const xs = [p1 - 2, p1, p2, p2 + 2].map(f);
        return mk({
          hint: 'Differentiate and factorise $dy/dx$. The roots are integers with the same parity, so try integer factor pairs.',
          hintStrong: 'The derivative is $' + polyTex([[3 * a, 2], [2 * b, 1], [c, 0]]) + '$ with roots $x = ' + p1 + '$ and $x = ' + p2 + '$. Find the $y$-values from the curve and test the second derivative.',
          prompt: 'Find the coordinates of both stationary points of the curve $y = ' + fx + '$ and determine their nature. Give each $x$-coordinate as an integer.',
          tex: '', answerTex: '(' + p1 + ', ' + y1 + ') \\text{ is a local ' + n1 + '}; \\quad (' + p2 + ', ' + y2 + ') \\text{ is a local ' + n2 + '}', difficulty: 2,
          steps: [
            step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[3 * a, 2], [2 * b, 1], [c, 0]]) + ' = ' + (3 * a === 1 ? '' : 3 * a) + linFactor(p1) + linFactor(p2)),
            step('Set dy/dx = 0', 'x = ' + p1 + ' \\quad \\text{or} \\quad x = ' + p2),
            step('Substitute to find y', 'y(' + p1 + ') = ' + y1 + '; \\qquad y(' + p2 + ') = ' + y2),
            step('Find the second derivative', '\\frac{d^{2}y}{dx^{2}} = ' + polyTex([[6 * a, 1], [2 * b, 0]])),
            step('Classify each point', 'x = ' + p1 + ': ' + (6 * a * p1 + 2 * b) + ' \\Rightarrow \\text{' + n1 + '}; \\qquad x = ' + p2 + ': ' + (6 * a * p2 + 2 * b) + ' \\Rightarrow \\text{' + n2 + '}'),
          ],
          solutionGraph: { type: 'plot', xmin: p1 - 3, xmax: p2 + 3, ymin: Math.min.apply(null, xs) - 3, ymax: Math.max.apply(null, xs) + 3, aria: 'Cubic with stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], points: [{ x: p1, y: y1, cls: 2, label: n1 }, { x: p2, y: y2, cls: 3, label: n2 }] },
        });
      }
      const a = pick(r, [1, 2, 3, 4]), f = x => x + a * a / x, fx = 'x + \\frac{' + (a * a) + '}{x}';
      const a2c = a * a === 1 ? '' : String(a * a);
      return mk({
        hint: 'Rewrite the fraction as a power, differentiate, and set $dy/dx = 0$ to solve for $x$. Remember to check both signs of $x$.',
        hintStrong: '$y = x + ' + a2c + 'x^{-1}$, so $dy/dx = 1 - ' + (a * a) + '/x^2$. This is zero when $x^2 = ' + (a * a) + '$, i.e. $x = ' + a + '$ or $x = -' + a + '$. Use the second derivative.',
        prompt: 'The curve $y = ' + fx + '$ is defined for $x \\ne 0$. Find the coordinates of its two stationary points and determine their nature.',
        tex: '', answerTex: '(' + a + ', ' + (2 * a) + ') \\text{ is a local minimum}; \\quad (-' + a + ', -' + (2 * a) + ') \\text{ is a local maximum}', difficulty: 2,
        steps: [
          step('Rewrite and differentiate', 'y = x + ' + a2c + 'x^{-1} \\;\\Rightarrow\\; \\frac{dy}{dx} = 1 - \\frac{' + (a * a) + '}{x^{2}}'),
          step('Set dy/dx = 0', 'x^{2} = ' + (a * a) + ' \\;\\Rightarrow\\; x = \\pm ' + a),
          step('Find the y-coordinates', 'x = ' + a + ': y = ' + (2 * a) + '; \\qquad x = -' + a + ': y = -' + (2 * a)),
          step('Use the second derivative', '\\frac{d^{2}y}{dx^{2}} = \\frac{' + (2 * a * a) + '}{x^{3}}; \\quad x = ' + a + ' \\Rightarrow > 0 \\text{ (minimum)}; \\quad x = -' + a + ' \\Rightarrow < 0 \\text{ (maximum)}'),
        ],
        solutionGraph: { type: 'plot', xmin: -3 * a, xmax: 3 * a, ymin: -3 * 2 * a, ymax: 3 * 2 * a, aria: 'Reciprocal curve with stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx, from: -3 * a, to: -0.2 }, { fn: f, cls: 1, from: 0.2, to: 3 * a }], points: [{ x: a, y: 2 * a, cls: 3, label: 'min' }, { x: -a, y: -2 * a, cls: 2, label: 'max' }] },
      });
    }
    // harder cases
    if (r() < 0.5) {
      let p, q;
      do { p = int(r, -3, 3); q = int(r, -3, 3); } while (q === p || (p + q) % 2 !== 0);
      const P = Math.min(p, q), Q = Math.max(p, q), d = int(r, -4, 4);
      const B = -3 * (P + Q) / 2, C = 3 * P * Q;
      const f = x => x * x * x + B * x * x + C * x + d, fx = polyTex([[1, 3], [B, 2], [C, 1], [d, 0]]);
      const y2 = f(Q), sd2 = 6 * Q + 2 * B, n2 = sd2 > 0 ? 'minimum' : 'maximum';
      const xs = [P - 2, P, Q, Q + 2].map(f);
      return mk({
        hint: 'Differentiate and use the given stationary point $x = ' + P + '$ as one root of $dy/dx = 0$. The other root gives the second stationary point.',
        hintStrong: '$dy/dx = 3' + linFactor(P) + linFactor(Q) + '$, so the other stationary point is at $x = ' + Q + '$. Substitute into the curve and check the second derivative.',
        prompt: 'The curve $y = ' + fx + '$ has a stationary point where $x = ' + P + '$. Find the coordinates of the other stationary point and determine its nature.',
        tex: '', answerTex: '(' + Q + ', ' + y2 + ') \\text{ is a local ' + n2 + '}', difficulty: 3,
        steps: [
          step('Differentiate', '\\frac{dy}{dx} = ' + polyTex([[3, 2], [2 * B, 1], [C, 0]])),
          step('Since x = ' + P + ' is a stationary point, (x − ' + P + ') is a factor', '\\frac{dy}{dx} = 3' + linFactor(P) + linFactor(Q)),
          step('Solve dy/dx = 0', 'x = ' + P + ' \\quad \\text{or} \\quad x = ' + Q),
          step('Find the y-coordinate at x = ' + Q, 'y = ' + y2),
          step('Use the second derivative', '\\frac{d^{2}y}{dx^{2}} = ' + polyTex([[6, 1], [2 * B, 0]]) + '; \\quad x = ' + Q + ' \\Rightarrow ' + sd2 + ' \\;\\Rightarrow\\; \\text{' + n2 + '}'),
        ],
        solutionGraph: { type: 'plot', xmin: P - 3, xmax: Q + 3, ymin: Math.min.apply(null, xs) - 3, ymax: Math.max.apply(null, xs) + 3, aria: 'Cubic with both stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], points: [{ x: P, y: f(P), cls: 2, label: 'given' }, { x: Q, y: y2, cls: 3, label: n2 }] },
      });
    }
    let p = int(r, -3, 2), d = pick(r, [2, 4]), q = p + d;
    while (p + q > 4) { p--; q = p + d; }
    const sum = p + q, a = -3 * sum / 2, b = 3 * p * q, c = int(r, -4, 4);
    const f = x => x * x * x + a * x * x + b * x + c, fx = polyTex([[1, 3], [a, 2], [b, 1], [c, 0]]);
    const yP = f(p), yQ = f(q), nP = 6 * p + 2 * a > 0 ? 'minimum' : 'maximum', nQ = 6 * q + 2 * a > 0 ? 'minimum' : 'maximum';
    return mk({
      hint: 'Differentiate and write $dy/dx$ as a constant times $' + linFactor(p) + linFactor(q) + '$. Compare coefficients to find $a$ and $b$.',
      hintStrong: 'Expanding $3' + linFactor(p) + linFactor(q) + '$ gives the coefficients of $3x^2 + 2ax + b$. The constant $c$ is the $y$-intercept; use the second derivative for the nature of each point.',
      prompt: 'The curve $y = x^{3} + ax^{2} + bx + c$ has stationary points at $x = ' + p + '$ and $x = ' + q + '$, and passes through the point $(0, ' + c + ')$. Find the constants $a$, $b$ and $c$, and determine the nature of each stationary point.',
      tex: '', answerTex: 'a = ' + a + ', \\; b = ' + b + ', \\; c = ' + c + '; \\quad x = ' + p + ' \\text{ is a ' + nP + '}, \\; x = ' + q + ' \\text{ is a ' + nQ + '}', difficulty: 3,
      steps: [
        step('Differentiate', '\\frac{dy}{dx} = 3x^{2} + 2ax + b'),
        step('The stationary x-values are roots of the derivative', '3x^{2} + 2ax + b = 3' + linFactor(p) + linFactor(q)),
        step('Expand and compare coefficients', polyTex([[3, 2], [-3 * sum, 1], [3 * p * q, 0]]) + ' \\;\\Rightarrow\\; a = ' + a + ', \\; b = ' + b),
        step('The curve passes through (0, ' + c + ')', 'c = ' + c),
        step('Find the second derivative and classify', '\\frac{d^{2}y}{dx^{2}} = 6x + 2a; \\quad x = ' + p + ': ' + (6 * p + 2 * a) + ' \\Rightarrow \\text{' + nP + '}; \\quad x = ' + q + ': ' + (6 * q + 2 * a) + ' \\Rightarrow \\text{' + nQ + '}'),
      ],
      solutionGraph: { type: 'plot', xmin: p - 2, xmax: q + 2, ymin: Math.min(yP, yQ) - 5, ymax: Math.max(yP, yQ) + 5, aria: 'Cubic with the two stationary points', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], points: [{ x: p, y: yP, cls: 2, label: nP }, { x: q, y: yQ, cls: 3, label: nQ }] },
    });
  },
});

// optimisation
topic({
  id: 'optimisation', area: 'pure', group: 'Differentiation', order: 30,
  name: 'Optimisation', blurb: 'Form and optimise a function in context, then justify the minimum or maximum.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const S = pick(r, [12, 16, 20, 24, 30]), x0 = S / 2, P = S * S / 4;
        return mk({
          hint: 'Write the product as a quadratic in $x$, then differentiate and set $dP/dx = 0$.',
          hintStrong: '$P = ' + S + 'x - x^2$, so $dP/dx = ' + S + ' - 2x$. Set this to zero and use the second derivative to confirm a maximum.',
          prompt: 'Two positive numbers have sum ' + S + '. One number is $x$. The product of the two numbers is $P = x(' + S + ' - x)$. Find the value of $x$ that maximises $P$, and state that maximum product.',
          tex: '', answerTex: 'x = ' + x0 + ', \\qquad P_{\\max} = ' + P, difficulty: 1,
          steps: [
            step('Write the product in terms of x', 'P = x(' + S + ' - x) = ' + S + 'x - x^{2}'),
            step('Differentiate and set dP/dx = 0', '\\frac{dP}{dx} = ' + S + ' - 2x = 0 \\;\\Rightarrow\\; x = ' + x0),
            step('Justify the maximum', '\\frac{d^{2}P}{dx^{2}} = -2 < 0 \\;\\Rightarrow\\; \\text{maximum}'),
            step('Find the other number and the product', '\\text{other number} = ' + (S - x0) + ', \\quad P_{\\max} = ' + x0 + ' \\times ' + (S - x0) + ' = ' + P),
          ],
        });
      }
      const A = pick(r, [16, 36, 64, 100]), x0 = Math.sqrt(A), P = 4 * x0;
      return mk({
        hint: 'Write the height as area divided by $x$, form the perimeter in terms of $x$, and minimise it.',
        hintStrong: '$P = 2x + ' + (2 * A) + '/x$, so $dP/dx = 2 - ' + (2 * A) + '/x^2$. Set this to zero to get $x^2 = ' + A + '$, then check the second derivative is positive.',
        prompt: 'A rectangle has area ' + A + ' cm². Its width is $x$ cm. Find the value of $x$ that minimises the perimeter, and state the minimum perimeter.',
        tex: '', answerTex: 'x = ' + x0 + '\\text{ cm}, \\qquad P_{\\min} = ' + P + '\\text{ cm}', difficulty: 1,
        steps: [
          step('Let the height be h. The area gives h in terms of x', 'h = \\frac{' + A + '}{x}'),
          step('Write the perimeter', 'P = 2x + 2h = 2x + \\frac{' + (2 * A) + '}{x}'),
          step('Differentiate and set dP/dx = 0', '\\frac{dP}{dx} = 2 - \\frac{' + (2 * A) + '}{x^{2}} = 0 \\;\\Rightarrow\\; x^{2} = ' + A + ' \\;\\Rightarrow\\; x = ' + x0),
          step('Justify the minimum', '\\frac{d^{2}P}{dx^{2}} = \\frac{' + (4 * A) + '}{x^{3}} > 0 \\;\\Rightarrow\\; \\text{minimum}'),
          step('Find the minimum perimeter', 'h = ' + x0 + ', \\quad P_{\\min} = 4(' + x0 + ') = ' + P + '\\text{ cm}'),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.55) {
        const x0 = pick(r, [2, 3, 4, 5]), V = x0 ** 3 / 2, Smin = 3 * x0 * x0;
        const S = x => x * x + 4 * V / x;
        return mk({
          hint: 'Use the volume to write the height $h$ in terms of $x$, substitute into the open-box surface area, then differentiate and set $dS/dx = 0$.',
          hintStrong: 'The surface area is $S = x^2 + ' + fmt(4 * V, 2) + '/x$, so $dS/dx = 2x - ' + fmt(4 * V, 2) + '/x^2$. Setting this to zero gives $x^3 = ' + fmt(2 * V, 2) + '$, and the second derivative is positive.',
          prompt: 'An open-topped box has a square base of side $x$ cm and volume ' + fmt(V, 2) + ' cm³. The base and four sides are made from thin card. Find the value of $x$ that minimises the card used, and state the minimum area.',
          tex: '', answerTex: 'x = ' + x0 + '\\text{ cm}, \\qquad S_{\\min} = ' + Smin + '\\text{ cm}^{2}', difficulty: 2,
          steps: [
            step('Let the height be h. Use the volume', 'x^{2}h = ' + fmt(V, 2) + ' \\;\\Rightarrow\\; h = \\frac{' + fmt(V, 2) + '}{x^{2}}'),
            step('Write the surface area', 'S = x^{2} + 4xh = x^{2} + \\frac{' + fmt(4 * V, 2) + '}{x}'),
            step('Differentiate and set dS/dx = 0', '\\frac{dS}{dx} = 2x - \\frac{' + fmt(4 * V, 2) + '}{x^{2}} = 0 \\;\\Rightarrow\\; x^{3} = ' + fmt(2 * V, 2) + ' \\;\\Rightarrow\\; x = ' + x0),
            step('Justify the minimum', '\\frac{d^{2}S}{dx^{2}} = 2 + \\frac{' + fmt(8 * V, 2) + '}{x^{3}} > 0 \\;\\Rightarrow\\; \\text{minimum}'),
            step('Evaluate the minimum area', 'S_{\\min} = ' + x0 + '^{2} + \\frac{' + fmt(4 * V, 2) + '}{' + x0 + '} = ' + Smin + '\\text{ cm}^{2}'),
          ],
          solutionGraph: { type: 'plot', xmin: 1, xmax: x0 * 2 + 3, ymin: 0, ymax: Smin * 2, aria: 'Surface area against x', xlabel: 'x (cm)', ylabel: 'S (cm²)', curves: [{ fn: S, cls: 1, label: 'S(x)', from: 1, to: x0 * 2 + 3 }], points: [{ x: x0, y: Smin, cls: 2, label: 'minimum' }] },
        });
      }
      const L = pick(r, [20, 24, 28, 32, 36, 40]), x0 = L / 4, y0 = L / 2, Amax = L * L / 8;
      const A = x => x * (L - 2 * x);
      return mk({
        hint: 'Express the side parallel to the wall using the fencing length, write the area as a quadratic in $x$, then maximise it.',
        hintStrong: 'With $y = ' + L + ' - 2x$, the area is $A = ' + L + 'x - 2x^2$. Set $dA/dx = ' + L + ' - 4x = 0$ and confirm the second derivative is negative.',
        prompt: 'A rectangular enclosure is built against a straight wall. The wall forms one side, and ' + L + ' metres of fencing form the other three sides. The two sides perpendicular to the wall each have length $x$ metres. Find the value of $x$ that maximises the enclosed area, and state that maximum area.',
        tex: '', answerTex: 'x = ' + x0 + '\\text{ m}, \\qquad A_{\\max} = ' + Amax + '\\text{ m}^{2}', difficulty: 2,
        steps: [
          step('Let the side parallel to the wall be y. The fencing gives', '2x + y = ' + L + ' \\;\\Rightarrow\\; y = ' + L + ' - 2x'),
          step('Write the area', 'A = x(' + L + ' - 2x) = ' + L + 'x - 2x^{2}'),
          step('Differentiate and set dA/dx = 0', '\\frac{dA}{dx} = ' + L + ' - 4x = 0 \\;\\Rightarrow\\; x = ' + x0),
          step('Justify the maximum', '\\frac{d^{2}A}{dx^{2}} = -4 < 0 \\;\\Rightarrow\\; \\text{maximum}'),
          step('Find y and the maximum area', 'y = ' + y0 + '\\text{ m}, \\quad A_{\\max} = ' + x0 + ' \\times ' + y0 + ' = ' + Amax + '\\text{ m}^{2}'),
        ],
        solutionGraph: { type: 'plot', xmin: 1, xmax: L / 2 - 1, ymin: 0, ymax: Amax * 1.4, aria: 'Area against x', xlabel: 'x (m)', ylabel: 'A (m²)', curves: [{ fn: A, cls: 1, label: 'A(x)', from: 1, to: L / 2 - 1 }], points: [{ x: x0, y: Amax, cls: 2, label: 'maximum' }] },
      });
    }
    // harder cases
    if (r() < 0.5) {
      const r0 = pick(r, [2, 3, 4, 5]), V = 2 * r0 ** 3, Smin = 6 * r0 * r0;
      const S = x => 2 * x * x + 2 * V / x;
      return mk({
        hint: 'Use the cylinder volume to write $h$ in terms of $r$, then substitute into the total surface area $2 π r^2 + 2 π r h$ and minimise.',
        hintStrong: '$S = π(2r^2 + ' + (2 * V) + '/r)$, so $dS/dr = π(4r - ' + (2 * V) + '/r^2)$. Setting this to zero gives $r^3 = ' + (r0 ** 3) + '$, and the second derivative is positive.',
        prompt: 'A closed cylinder has radius $r$ cm and volume ' + V + 'π cm³. Find the exact radius that minimises its total surface area, and state the minimum surface area in terms of π.',
        tex: '', answerTex: 'r = ' + r0 + '\\text{ cm}, \\qquad S_{\\min} = ' + Smin + '\\pi\\text{ cm}^{2}', difficulty: 3, calc: false,
        steps: [
          step('Use V = πr²h to write h in terms of r', 'h = \\frac{' + V + '}{r^{2}}'),
          step('Total surface area: two circular ends and the curved surface', 'S = 2\\pi r^{2} + 2\\pi rh = \\pi\\left(2r^{2} + \\frac{' + (2 * V) + '}{r}\\right)'),
          step('Differentiate and set dS/dr = 0', '\\frac{dS}{dr} = \\pi\\left(4r - \\frac{' + (2 * V) + '}{r^{2}}\\right) = 0 \\;\\Rightarrow\\; r^{3} = ' + r0 ** 3 + ' \\;\\Rightarrow\\; r = ' + r0),
          step('Justify the minimum', '\\frac{d^{2}S}{dr^{2}} = \\pi\\left(4 + \\frac{' + (4 * V) + '}{r^{3}}\\right) > 0 \\;\\Rightarrow\\; \\text{minimum}'),
          step('State the radius and minimum surface area', 'r = ' + r0 + '\\text{ cm}, \\quad h = ' + (2 * r0) + '\\text{ cm}, \\quad S_{\\min} = ' + Smin + '\\pi\\text{ cm}^{2}'),
        ],
        solutionGraph: { type: 'plot', xmin: 0.6, xmax: r0 * 2.2, ymin: 0, ymax: Smin * 1.8, aria: 'Surface area against radius', xlabel: 'r (cm)', ylabel: 'S/π (cm²)', curves: [{ fn: x => 2 * x * x + 2 * V / x, cls: 1, label: 'S/π', from: 0.6, to: r0 * 2.2 }], points: [{ x: r0, y: Smin, cls: 2, label: 'minimum' }] },
      });
    }
    const k = pick(r, [2, 4]), V = 5 * k ** 3 / 2, h = 5 * k / 2, Cmin = 15 * k * k;
    return mk({
      hint: 'Use the volume to write $h$ in terms of $x$, form the total cost in pence, then differentiate and set $dC/dx = 0$.',
      hintStrong: 'The cost is $C = 5x^2 + ' + (4 * V) + '/x$, so $dC/dx = 10x - ' + (4 * V) + '/x^2$. Setting this to zero gives $x^3 = ' + (k ** 3) + '$; the second derivative is positive.',
      prompt: 'A closed box has a square base of side $x$ cm and volume ' + V + ' cm³. The base costs 4 pence per cm² and the four sides and top together cost 1 penny per cm². Find the value of $x$ that minimises the total cost, and state the minimum cost.',
      tex: '', answerTex: 'x = ' + k + '\\text{ cm}, \\qquad C_{\\min} = ' + Cmin + '\\text{ pence}', difficulty: 3, calc: false,
      steps: [
        step('Let the height be h. Use the volume', 'x^{2}h = ' + V + ' \\;\\Rightarrow\\; h = \\frac{' + V + '}{x^{2}}'),
        step('Write the cost: 4x² pence for the base, and 4xh + x² pence at 1 penny per cm²', 'C = 4x^{2} + (4xh + x^{2}) = 5x^{2} + \\frac{' + (4 * V) + '}{x}'),
        step('Differentiate and set dC/dx = 0', '\\frac{dC}{dx} = 10x - \\frac{' + (4 * V) + '}{x^{2}} = 0 \\;\\Rightarrow\\; x^{3} = ' + (4 * V / 10) + ' = ' + k ** 3 + ' \\;\\Rightarrow\\; x = ' + k),
        step('Justify the minimum', '\\frac{d^{2}C}{dx^{2}} = 10 + \\frac{' + (8 * V) + '}{x^{3}} > 0 \\;\\Rightarrow\\; \\text{minimum}'),
        step('Evaluate h and the minimum cost', 'h = ' + h + '\\text{ cm}, \\quad C_{\\min} = 5(' + k + ')^{2} + \\frac{' + (4 * V) + '}{' + k + '} = ' + Cmin + '\\text{ pence}'),
      ],
    });
  },
});

// rates of change
topic({
  id: 'rates-of-change', area: 'pure', group: 'Differentiation', order: 40,
  name: 'Rates of change', blurb: 'Use the chain rule to connect related rates, including cones and spheres.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [1, 2, 3]), b = nz(r, -4, 4), x0 = int(r, 1, 4), k = pick(r, [2, 3, 4]);
        const grad = (3 * x0 * x0 + a) * k;
        const axTerm = a === 1 ? 'x' : a + 'x';
        return mk({
          hint: 'Write $dy/dx$, evaluate it at $x = ' + x0 + '$, then multiply by $dx/dt$ using the chain rule.',
          hintStrong: '$dy/dx = 3x^2 + ' + a + '$, which is ' + (3 * x0 * x0 + a) + ' at $x = ' + x0 + '$. Now multiply by $dx/dt = ' + k + '$.',
          prompt: 'A curve has equation $y = x^{3} + ' + axTerm + (b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + (-b))) + '$. Given that $x$ is increasing at ' + k + ' units per second, find the rate of increase of $y$ when $x = ' + x0 + '$.',
          tex: '', answerTex: '\\frac{dy}{dt} = ' + grad + ' \\text{ units s}^{-1}', difficulty: 1,
          steps: [
            step('Differentiate y with respect to x', '\\frac{dy}{dx} = 3x^{2} + ' + a),
            step('Evaluate at x = ' + x0, '\\frac{dy}{dx} = 3(' + x0 + ')^{2} + ' + a + ' = ' + (3 * x0 * x0 + a)),
            step('Apply the chain rule', '\\frac{dy}{dt} = \\frac{dy}{dx} \\times \\frac{dx}{dt} = ' + (3 * x0 * x0 + a) + ' \\times ' + k + ' = ' + grad),
          ],
        });
      }
      const r0 = int(r, 3, 9), k = pick(r, [2, 3, 4]);
      return mk({
        hint: 'Differentiate the area of a circle with respect to $r$, evaluate at $r = ' + r0 + '$, then use $dA/dt = (dA/dr)(dr/dt)$ with a negative $dr/dt$.',
        hintStrong: '$dA/dr = 2 π r = ' + (2 * r0) + ' π$ at $r = ' + r0 + '$, and $dr/dt = -' + k + '$. Multiply the two rates.',
        prompt: 'The radius of a circular stain is decreasing at a constant rate of ' + k + ' cm/s. Find the rate at which the area is decreasing when the radius is ' + r0 + ' cm. Give your answer in terms of $\\pi$.',
        tex: '', answerTex: '\\text{Area is decreasing at } ' + (2 * k * r0) + '\\pi\\text{ cm}^{2}\\text{s}^{-1}', difficulty: 1,
        steps: [
          step('Write the area in terms of the radius', 'A = \\pi r^{2} \\;\\Rightarrow\\; \\frac{dA}{dr} = 2\\pi r'),
          step('Evaluate dA/dr at r = ' + r0, '\\frac{dA}{dr} = ' + (2 * r0) + '\\pi'),
          step('Use the chain rule with dr/dt = −' + k, '\\frac{dA}{dt} = ' + (2 * r0) + '\\pi \\times (-' + k + ') = -' + (2 * k * r0) + '\\pi'),
          step('Interpret the sign', '\\text{the area is decreasing at } ' + (2 * k * r0) + '\\pi\\text{ cm}^{2}\\text{s}^{-1}'),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const r0 = int(r, 3, 9), k = pick(r, [1, 2, 3]);
        const q = (4 * r0 * r0 * k);
        return mk({
          hint: 'Differentiate the sphere volume formula with respect to $r$, evaluate at $r = ' + r0 + '$, then multiply by $dr/dt$.',
          hintStrong: '$V = (4/3) π r^3$, so $dV/dr = 4 π r^2 = ' + (4 * r0 * r0) + ' π$ at $r = ' + r0 + '$. Now multiply by $dr/dt = ' + k + '$.',
          prompt: 'The radius of a sphere is increasing at ' + k + ' cm/s. Find the rate of increase of the volume when the radius is ' + r0 + ' cm. Give your answer in terms of $\\pi$.',
          tex: '', answerTex: '\\frac{dV}{dt} = ' + q + '\\pi\\text{ cm}^{3}\\text{s}^{-1}', difficulty: 2,
          steps: [
            step('Differentiate the volume formula', 'V = \\frac{4}{3}\\pi r^{3} \\;\\Rightarrow\\; \\frac{dV}{dr} = 4\\pi r^{2}'),
            step('Evaluate at r = ' + r0, '\\frac{dV}{dr} = ' + (4 * r0 * r0) + '\\pi'),
            step('Apply the chain rule', '\\frac{dV}{dt} = \\frac{dV}{dr}\\frac{dr}{dt} = ' + (4 * r0 * r0) + '\\pi \\times ' + k + ' = ' + q + '\\pi'),
          ],
        });
      }
      const x0 = pick(r, [2, 3, 4, 5]), k = pick(r, [2, 4, 6, 9]);
      const ans = rat(-k, 3 * x0 * x0);
      return mk({
        hint: 'Differentiate $V = x^3$ with respect to the edge length, evaluate at $x = ' + x0 + '$, then solve $dV/dt = (dV/dx)(dx/dt)$ for $dx/dt$.',
        hintStrong: '$dV/dx = 3x^2 = ' + (3 * x0 * x0) + '$ at $x = ' + x0 + '$, and $dV/dt = -' + k + '$. So $dx/dt = -' + k + '/(' + (3 * x0 * x0) + ')$ before simplifying.',
        prompt: 'The volume of a cube is decreasing at ' + k + ' cm³/s. Find the rate at which the edge length is decreasing when the edge length is ' + x0 + ' cm. Give your answer as an exact fraction.',
        tex: '', answerTex: '\\frac{dx}{dt} = ' + ratTex(ans) + ' \\text{ cm/s}', difficulty: 2,
        steps: [
          step('Write the volume in terms of the edge length x', 'V = x^{3} \\;\\Rightarrow\\; \\frac{dV}{dx} = 3x^{2}'),
          step('Evaluate at x = ' + x0, '\\frac{dV}{dx} = 3(' + x0 + ')^{2} = ' + (3 * x0 * x0)),
          step('Apply the chain rule with dV/dt = −' + k, '\\frac{dV}{dt} = \\frac{dV}{dx}\\frac{dx}{dt} \\;\\Rightarrow\\; -' + k + ' = ' + (3 * x0 * x0) + '\\frac{dx}{dt}'),
          step('Solve and simplify', '\\frac{dx}{dt} = -' + ratTex(rat(k, 3 * x0 * x0)) + ' = ' + ratTex(ans) + ' \\text{ cm/s}'),
        ],
      });
    }
    // harder cases
    if (r() < 0.5) {
      const r0 = pick(r, [3, 4, 5, 6, 8, 10]), k = pick(r, [2, 3, 4, 5, 6]);
      const red = rat(k, 2 * r0), raw = '\\frac{' + k + '}{' + (2 * r0) + '\\pi}', fracTex = overPi(red);
      return mk({
        hint: 'Differentiate $A = π r^2$ with respect to $r$, evaluate at $r = ' + r0 + '$, then solve $dA/dt = (dA/dr)(dr/dt)$ for $dr/dt$.',
        hintStrong: '$dA/dr = 2 π r = ' + (2 * r0) + ' π$ at $r = ' + r0 + '$, so $' + k + ' = ' + (2 * r0) + ' π (dr/dt)$. Divide to get an exact fraction with π in the denominator.',
        prompt: 'The area of a circular oil slick is increasing at a constant rate of ' + k + ' cm²/s. Find the exact rate of increase of the radius when the radius is ' + r0 + ' cm. Give your answer in the form $\\dfrac{a}{b\\pi}$.',
        tex: '', answerTex: '\\frac{dr}{dt} = ' + fracTex + ' \\text{ cm/s}', difficulty: 3,
        altAnswers: [raw + ' \\text{ cm/s}'],
        steps: [
          step('Differentiate the area with respect to r', 'A = \\pi r^{2} \\;\\Rightarrow\\; \\frac{dA}{dr} = 2\\pi r'),
          step('Evaluate at r = ' + r0, '\\frac{dA}{dr} = ' + (2 * r0) + '\\pi'),
          step('Apply the chain rule', k + ' = ' + (2 * r0) + '\\pi \\frac{dr}{dt}'),
          step('Solve and simplify', '\\frac{dr}{dt} = ' + raw + ' = ' + fracTex + ' \\text{ cm/s}'),
        ],
      });
    }
    const h0 = pick(r, [4, 6, 8, 10]), k = pick(r, [2, 4, 6, 8, 12]);
    const ans = rat(4 * k, h0 * h0), fracTex = overPi(ans);
    return mk({
      hint: 'Differentiate the given volume formula $V = π h^3/12$ with respect to $h$, evaluate at $h = ' + h0 + '$, then solve for $dh/dt$.',
      hintStrong: '$dV/dh = π h^2/4 = ' + (h0 * h0) + ' π/4$ at $h = ' + h0 + '$, so $' + k + ' = (' + (h0 * h0) + ' π/4)(dh/dt)$. Divide and simplify to a single fraction.',
      prompt: 'Water flows into an inverted cone at ' + k + ' cm³/s. The cone has height equal to twice its radius, so at depth $h$ cm the volume is $V = \\frac{\\pi h^{3}}{12}$ cm³. Find the exact rate at which the water depth is rising when $h = ' + h0 + '$ cm.',
      tex: '', answerTex: '\\frac{dh}{dt} = ' + fracTex + ' \\text{ cm/s}', difficulty: 3,
      altAnswers: ['\\frac{' + (4 * k) + '}{' + (h0 * h0) + '\\pi} \\text{ cm/s}'],
      steps: [
        step('Differentiate V with respect to h', '\\frac{dV}{dh} = \\frac{\\pi h^{2}}{4}'),
        step('Evaluate at h = ' + h0, '\\frac{dV}{dh} = ' + (h0 * h0) + '\\frac{\\pi}{4}'),
        step('Apply the chain rule', '\\frac{dV}{dt} = \\frac{dV}{dh}\\frac{dh}{dt} \\;\\Rightarrow\\; ' + k + ' = ' + (h0 * h0) + '\\frac{\\pi}{4} \\frac{dh}{dt}'),
        step('Solve and simplify', '\\frac{dh}{dt} = \\frac{' + (4 * k) + '}{' + (h0 * h0) + '\\pi} = ' + fracTex + ' \\text{ cm/s}'),
      ],
    });
  },
});

// parametric differentiation
topic({
  id: 'parametric-calculus', area: 'pure', group: 'Differentiation', order: 50,
  name: 'Parametric differentiation', blurb: 'Differentiate parametric curves, including tangents, horizontal tangents and trig parameters.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [1, 2, 3]), b = nz(r, -4, 4), t0 = nz(r, -3, 3);
        const num = 3 * t0 * t0 + b, den = 2 * t0 + a;
        const ans = den === 0 ? null : rat(num, den);
        if (ans) {
          const bTerm = b > 0 ? ' + ' + b + 't' : ' - ' + (-b) + 't';
          const bDer = b > 0 ? ' + ' + b : ' - ' + (-b);
          return mk({
            hint: 'Differentiate $x$ and $y$ with respect to $t$, then divide $dy/dt$ by $dx/dt$ and substitute $t = ' + t0 + '$.',
            hintStrong: '$dx/dt = 2t + ' + a + '$ and $dy/dt = 3t^2 ' + (b > 0 ? '+ ' + b : '- ' + (-b)) + '$. At $t = ' + t0 + '$ these are ' + (2 * t0 + a) + ' and ' + (3 * t0 * t0 + b) + '; divide them.',
            prompt: 'A curve has parametric equations $x = t^{2} + ' + a + 't$ and $y = t^{3}' + bTerm + '$. Find the gradient $\\dfrac{dy}{dx}$ at the point where $t = ' + t0 + '$. Give your answer as an exact fraction.',
            tex: '', answerTex: '\\frac{dy}{dx} = ' + ratTex(ans), difficulty: 1,
            steps: [
              step('Differentiate x with respect to t', '\\frac{dx}{dt} = 2t + ' + a),
              step('Differentiate y with respect to t', '\\frac{dy}{dt} = 3t^{2}' + bDer),
              step('Use dy/dx = (dy/dt)/(dx/dt)', '\\frac{dy}{dx} = \\frac{3t^{2}' + bDer + '}{2t + ' + a + '}'),
              step('Substitute t = ' + t0, '\\frac{dy}{dx} = \\frac{' + (3 * t0 * t0 + b) + '}{' + (2 * t0 + a) + '} = ' + ratTex(ans)),
            ],
          });
        }
      }
      const t0 = pick(r, [2, 3, 4]), x = t0 + 1 / t0, y = t0 * t0;
      const grad = rat(2 * t0 ** 3, t0 * t0 - 1);
      return mk({
        hint: 'Differentiate both parametric equations with respect to $t$, simplify the quotient $dy/dx$, then substitute $t = ' + t0 + '$.',
        hintStrong: '$dx/dt = 1 - 1/t^2$ and $dy/dt = 2t$, so $dy/dx = 2t^3/(t^2 - 1)$. Substitute $t = ' + t0 + '$ and simplify the fraction.',
        prompt: 'A curve is defined by $x = t + \\dfrac{1}{t}$ and $y = t^{2}$, where $t \\ne 0$. Find $\\dfrac{dy}{dx}$ at the point where $t = ' + t0 + '$.',
        tex: '', answerTex: '\\frac{dy}{dx} = ' + ratTex(grad), difficulty: 1,
        steps: [
          step('Differentiate x with respect to t', '\\frac{dx}{dt} = 1 - \\frac{1}{t^{2}} = \\frac{t^{2} - 1}{t^{2}}'),
          step('Differentiate y with respect to t', '\\frac{dy}{dt} = 2t'),
          step('Divide and simplify', '\\frac{dy}{dx} = \\frac{2t}{t^{2} - 1} \\times t^{2} = \\frac{2t^{3}}{t^{2} - 1}'),
          step('Substitute t = ' + t0, '\\frac{dy}{dx} = \\frac{' + (2 * t0 ** 3) + '}{' + (t0 * t0 - 1) + '} = ' + ratTex(grad)),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = pick(r, [1, 2, 3]), t0 = pick(r, [2, 3, 4]);
        const x0 = t0 * t0 + a, y0 = t0 ** 3 - t0, m = rat(3 * t0 * t0 - 1, 2 * t0);
        const eq = lineFromPoint(m, x0, y0);
        return mk({
          hint: 'Find $dy/dx$ from the parametric equations, evaluate it at $t = ' + t0 + '$ for the gradient, find the point coordinates, then use $y - y_1 = m(x - x_1)$.',
          hintStrong: '$dy/dx = (3t^2 - 1)/(2t)$, which is ' + ratTex(m) + ' at $t = ' + t0 + '$. The point is $(' + x0 + ', ' + y0 + ')$.',
          prompt: 'The curve $x = t^{2} + ' + a + '$, $y = t^{3} - t$ passes through a point $P$ where $t = ' + t0 + '$. Find the equation of the tangent to the curve at $P$ in the form $y = mx + c$.',
          tex: '', answerTex: eq, difficulty: 2,
          steps: [
            step('Differentiate both parametric equations', '\\frac{dx}{dt} = 2t, \\qquad \\frac{dy}{dt} = 3t^{2} - 1'),
            step('Use dy/dx = (dy/dt)/(dx/dt)', '\\frac{dy}{dx} = \\frac{3t^{2} - 1}{2t}'),
            step('Find the gradient at t = ' + t0, 'm = ' + ratTex(m)),
            step('Find the coordinates of P', 'x = ' + x0 + ', \\quad y = ' + y0),
            step('Use y − y₁ = m(x − x₁) and simplify', eq),
          ],
        });
      }
      const k = pick(r, [1, 2, 3]), m = 3 * k, t0 = 2 * k, x0 = 4 * k * k, y0 = 8 * k ** 3;
      const c = int(r, -4, 4), line = 'y = ' + m + 'x' + (c === 0 ? '' : c > 0 ? ' + ' + c : ' - ' + (-c));
      return mk({
        hint: 'Find $dy/dx$ in terms of $t$, set it equal to the gradient of the given line, and solve for $t$ before finding the coordinates.',
        hintStrong: '$dy/dx = 3t/2$. Setting this equal to ' + m + ' gives $t = ' + t0 + '$, then substitute into $x = t^2$ and $y = t^3$.',
        prompt: 'The curve has parametric equations $x = t^{2}$, $y = t^{3}$. Find the exact point on the curve where the tangent is parallel to the line $' + line + '$.',
        tex: '', answerTex: 't = ' + t0 + ', \\qquad (' + x0 + ', ' + y0 + ')', difficulty: 2,
        steps: [
          step('Differentiate both equations', '\\frac{dx}{dt} = 2t, \\qquad \\frac{dy}{dt} = 3t^{2}'),
          step('Find dy/dx', '\\frac{dy}{dx} = \\frac{3t^{2}}{2t} = \\frac{3t}{2}'),
          step('Set the gradient equal to the line gradient', '\\frac{3t}{2} = ' + m + ' \\;\\Rightarrow\\; t = ' + t0),
          step('Substitute into the parametric equations', 'x = (' + t0 + ')^{2} = ' + x0 + ', \\quad y = (' + t0 + ')^{3} = ' + y0),
        ],
      });
    }
    if (r() < 0.5) {
      const k = pick(r, [1, 2, 3]), fx = 'x = t^{2}, \\quad y = t^{3} - ' + (3 * k * k) + 't';
      const y1 = -2 * k ** 3, y2 = 2 * k ** 3;
      return mk({
        hint: 'A tangent parallel to the $x$-axis is horizontal, so set $dy/dt = 0$ and check that $dx/dt$ is not zero at those values of $t$.',
        hintStrong: '$dy/dt = 3t^2 - ' + (3 * k * k) + ' = 0$ gives $t = ' + k + '$ or $t = -' + k + '$. Substitute each into $x = t^2$ and $y = t^3 - ' + (3 * k * k) + 't$.',
        prompt: 'A curve has parametric equations $' + fx + '$. Find the coordinates of the points on the curve where the tangent is parallel to the $x$-axis.',
        tex: '', answerTex: '(' + (k * k) + ', ' + y1 + ') \\text{ and } (' + (k * k) + ', ' + y2 + ')', difficulty: 3,
        steps: [
          step('Differentiate x and y with respect to t', '\\frac{dx}{dt} = 2t, \\qquad \\frac{dy}{dt} = 3t^{2} - ' + (3 * k * k)),
          step('A tangent parallel to the x-axis has dy/dt = 0 (and dx/dt ≠ 0)', '3t^{2} - ' + (3 * k * k) + ' = 0 \\;\\Rightarrow\\; t = \\pm ' + k),
          step('Find the coordinates for t = ' + k, 'x = ' + (k * k) + ', \\quad y = ' + (k ** 3) + ' - ' + (3 * k ** 3) + ' = ' + y1),
          step('Find the coordinates for t = −' + k, 'x = ' + (k * k) + ', \\quad y = -' + (k ** 3) + ' + ' + (3 * k ** 3) + ' = ' + y2),
        ],
      });
    }
    return mk({
      hint: 'Differentiate both parametric equations, divide to form $dy/dx$, then substitute $t = π/6$ and use exact trig values.',
      hintStrong: '$dx/dt = 2 cos t$ and $dy/dt = -6 sin 2t$, so $dy/dx = -6 sin 2t / (2 cos t)$. At $t = π/6$, use $sin(π/3) = sqrt(3)/2$ and $cos(π/6) = sqrt(3)/2$.',
      prompt: 'The curve $x = 2\\sin t$, $y = 3\\cos 2t$ is defined for $0 \\le t \\le \\pi$. Find the exact gradient $\\dfrac{dy}{dx}$ at the point where $t = \\dfrac{\\pi}{6}$.',
      tex: '', answerTex: '\\frac{dy}{dx} = -3', difficulty: 3,
      steps: [
        step('Differentiate both equations', '\\frac{dx}{dt} = 2\\cos t, \\qquad \\frac{dy}{dt} = -6\\sin 2t'),
        step('Form dy/dx', '\\frac{dy}{dx} = \\frac{-6\\sin 2t}{2\\cos t}'),
        step('Substitute t = π/6', '\\frac{dy}{dx} = \\frac{-6\\sin(\\pi/3)}{2\\cos(\\pi/6)} = \\frac{-6(\\sqrt{3}/2)}{2(\\sqrt{3}/2)} = -3'),
      ],
    });
  },
});

// indefinite integration
topic({
  id: 'indefinite-integrals', area: 'pure', group: 'Integration', order: 10,
  name: 'Indefinite integrals', blurb: 'Integrate powers, functions and trig expressions after rewriting them.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        let a = nz(r, -4, 4), b = nz(r, -4, 4), c = nz(r, -4, 4);
        const f = linear(a, b), g = linear(c, 2);
        // (ax+b)(cx+d) with d as 2 so the coefs come out nice
        const A = a * c, B = a * 2 + b * c, C = 2 * b;
        const ans = ratSum([{ n: A, d: 3, p: 3 }, { n: B, d: 2, p: 2 }, { n: C, d: 1, p: 1 }]) + ' + C';
        return mk({
          hint: 'Expand the two brackets into a cubic polynomial first, then integrate each power term and add the constant.',
          hintStrong: 'The expansion is $' + polyTex([[A, 2], [B, 1], [C, 0]]) + '$. Integrate term by term using the power rule.',
          prompt: 'Find $\\displaystyle\\int (' + f + ')(' + g + ')\\,dx$. Expand the brackets first.',
          tex: '', answerTex: ans, difficulty: 1,
          steps: [
            step('Expand the brackets', '(' + f + ')(' + g + ') = ' + polyTex([[A, 2], [B, 1], [C, 0]])),
            step('Integrate each power term', '\\int \\left(' + polyTex([[A, 2], [B, 1], [C, 0]]) + '\\right) dx = ' + ratSum([{ n: A, d: 3, p: 3 }, { n: B, d: 2, p: 2 }, { n: C, d: 1, p: 1 }])),
            step('Add the constant of integration', ans),
          ],
        });
      }
      let a = nz(r, -4, 4);
      const p = pick(r, [-2, 3, 4]);
      if (p === -2 && a === -2) a = 2;
      const coefTex = a === 1 ? '' : a === -1 ? '-' : String(a);
      if (p === -2) {
        const coef = -(a + 2);
        const ans = monoRat(rat(coef, 1), -1) + ' + C';
        const combineTex = (a + 2 === 1 ? '' : a + 2 === -1 ? '-' : String(a + 2)) + 'x^{-2}';
        return mk({
          hint: 'Write $1/x^2$ as $x^{-2}$, combine it with the other $x^{-2}$ term, then integrate using the power rule with $n = -2$.',
          hintStrong: 'Combining gives $' + combineTex + '$. Since the power is $-2$, its integral is of the form $x^{-1}$; remember to divide by the new power.',
          prompt: 'Find $\\displaystyle\\int \\left(' + coefTex + 'x^{' + p + '} + \\frac{2}{x^{2}}\\right) dx$. Give each term in simplest form.',
          tex: '', answerTex: ans, difficulty: 1,
          steps: [
            step('Write both terms as powers of x and combine like terms', coefTex + 'x^{-2} + 2x^{-2} = ' + combineTex),
            step('Integrate using ∫x⁻² dx = −x⁻¹', '\\int ' + combineTex + '\\,dx = ' + monoRat(rat(coef, 1), -1)),
            step('Add the constant of integration', ans),
          ],
        });
      }
      const k = rat(a, p + 1), ans = monoRat(k, p + 1) + ' - \\frac{2}{x} + C';
      return mk({
        hint: 'Write $1/x^2$ as $x^{-2}$, then integrate each power term separately and add the constant.',
        hintStrong: 'The powers are $' + p + '$ and $-2$. Increase each power by 1 and divide by the new power; note the integral of $2x^{-2}$ is $-2/x$.',
        prompt: 'Find $\\displaystyle\\int \\left(' + coefTex + 'x^{' + p + '} + \\frac{2}{x^{2}}\\right) dx$. Give each term in simplest form.',
        tex: '', answerTex: ans, difficulty: 1,
        steps: [
          step('Write 1/x² as x⁻² and integrate term by term', '\\int \\left(' + coefTex + 'x^{' + p + '} + 2x^{-2}\\right) dx = ' + monoRat(k, p + 1) + ' - \\frac{2}{x}'),
          step('Add the constant of integration', monoRat(k, p + 1) + ' - \\frac{2}{x} + C'),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const A = pick(r, [2, 3, 4]), B = pick(r, [2, 3, 4]), C = pick(r, [2, 3, 4]);
        const ans = ratCombo([{ n: A, d: 1, body: 'e^{2x}' }, { n: -B, d: 1, body: '\\cos 3x' }, { n: C, d: 1, body: '\\sin 4x' }]) + ' + C';
        return mk({
          hint: 'Integrate each term separately, adjusting the coefficient for the $2$, $3$ and $4$ inside the functions, then add the constant.',
          hintStrong: 'The integral of $e^{2x}$ is $e^{2x}/2$, the integral of $sin 3x$ is $-cos 3x/3$, and the integral of $cos 4x$ is $sin 4x/4$. Apply these before adding C.',
          prompt: 'Find $\\displaystyle\\int \\left(' + (2 * A) + 'e^{2x} + ' + (3 * B) + '\\sin 3x + ' + (4 * C) + '\\cos 4x\\right) dx$.',
          tex: '', answerTex: ans, difficulty: 2,
          steps: [
            step('Integrate the exponential term', '\\int ' + (2 * A) + 'e^{2x}\\,dx = ' + A + 'e^{2x}'),
            step('Integrate the sine term', '\\int ' + (3 * B) + '\\sin 3x\\,dx = -' + B + '\\cos 3x'),
            step('Integrate the cosine term', '\\int ' + (4 * C) + '\\cos 4x\\,dx = ' + C + '\\sin 4x'),
            step('Combine and add C', ans),
          ],
        });
      }
      return mk({
        hint: 'Substitute the identity for $sin^2 x$ first, combine the $cos 2x$ terms, then integrate the two remaining terms.',
        hintStrong: '$sin^2 x + cos 2x = 1/2 + (1/2)cos 2x$. Integrating gives $x/2$ plus $sin 2x/4$.',
        prompt: 'Use the identity $\\sin^{2}x = \\dfrac{1 - \\cos 2x}{2}$ to find $\\displaystyle\\int \\left(\\sin^{2}x + \\cos 2x\\right) dx$.',
        tex: '', answerTex: '\\frac{x}{2} + \\frac{\\sin 2x}{4} + C', difficulty: 2,
        steps: [
          step('Substitute the identity', '\\sin^{2}x + \\cos 2x = \\frac{1}{2} - \\frac{1}{2}\\cos 2x + \\cos 2x = \\frac{1}{2} + \\frac{1}{2}\\cos 2x'),
          step('Integrate each term', '\\int \\left(\\frac{1}{2} + \\frac{1}{2}\\cos 2x\\right) dx = \\frac{x}{2} + \\frac{\\sin 2x}{4}'),
          step('Add the constant of integration', '\\frac{x}{2} + \\frac{\\sin 2x}{4} + C'),
        ],
      });
    }
    const kind = pick(r, ['prod', 'tan', 'recognition']);
    if (kind === 'prod') {
      return mk({
        hint: 'Use the double-angle identity to rewrite $sin 4x cos 4x$ as a single sine term, then integrate.',
        hintStrong: '$sin 4x cos 4x = (1/2) sin 8x$. The integral of $sin 8x$ is $-cos 8x/8$, so apply the factor $1/2$.',
        prompt: 'Use the identity $\\sin 2x = 2\\sin x\\cos x$ to find $\\displaystyle\\int \\sin 4x\\cos 4x\\,dx$.',
        tex: '', answerTex: '-\\frac{\\cos 8x}{16} + C', difficulty: 3,
        steps: [
          step('Use sin 2A = 2 sin A cos A with A = 4x', '\\sin 4x\\cos 4x = \\frac{1}{2}\\sin 8x'),
          step('Integrate', '\\int \\frac{1}{2}\\sin 8x\\,dx = -\\frac{\\cos 8x}{16}'),
          step('Add the constant of integration', '-\\frac{\\cos 8x}{16} + C'),
        ],
      });
    }
    if (kind === 'tan') {
      return mk({
        hint: 'Replace $tan^2 3x$ with $sec^2 3x - 1$, then integrate each term separately.',
        hintStrong: 'The integral of $sec^2 3x$ is $(1/3)tan 3x$, and the integral of $1$ is $x$. Remember to divide by the inner factor $3$.',
        prompt: 'Use $\\tan^{2}3x = \\sec^{2}3x - 1$ to find $\\displaystyle\\int \\tan^{2}3x\\,dx$.',
        tex: '', answerTex: '\\frac{1}{3}\\tan 3x - x + C', difficulty: 3,
        steps: [
          step('Use the Pythagorean identity', '\\tan^{2}3x = \\sec^{2}3x - 1'),
          step('Integrate each term', '\\int \\sec^{2}3x\\,dx = \\frac{1}{3}\\tan 3x, \\qquad \\int 1\\,dx = x'),
          step('Combine and add C', '\\frac{1}{3}\\tan 3x - x + C'),
        ],
      });
    }
    return mk({
      hint: 'Differentiate the suggested expression using the chain rule, see what multiple of the integrand you get, then divide by that constant.',
      hintStrong: 'Differentiating $(x^2 + 1)^{3/2}$ gives $3x sqrt(x^2 + 1)$. So the integral is one third of the suggested expression.',
      prompt: 'By recognising the derivative of $(x^{2} + 1)^{3/2}$, find $\\displaystyle\\int x\\sqrt{x^{2} + 1}\\,dx$.',
      tex: '', answerTex: '\\frac{1}{3}(x^{2} + 1)^{3/2} + C', difficulty: 3,
      steps: [
        step('Differentiate (x² + 1)^(3/2) using the chain rule', '\\frac{d}{dx}\\left[(x^{2} + 1)^{3/2}\\right] = \\frac{3}{2}(x^{2} + 1)^{1/2} \\times 2x = 3x\\sqrt{x^{2} + 1}'),
        step('Divide by 3 to match the integrand', '\\int x\\sqrt{x^{2} + 1}\\,dx = \\frac{1}{3}(x^{2} + 1)^{3/2}'),
        step('Add the constant of integration', '\\frac{1}{3}(x^{2} + 1)^{3/2} + C'),
      ],
    });
  },
});

// definite integrals and area
topic({
  id: 'definite-area', area: 'pure', group: 'Integration', order: 20,
  name: 'Definite integrals & area', blurb: 'Evaluate definite integrals and find exact areas, including areas below the axis and between curves.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    const intPoly = (terms, x) => terms.reduce((s, t) => s + t[0] * Math.pow(x, t[1] + 1) / (t[1] + 1), 0);
    const primTex = terms => ratSum(terms.map(t => ({ n: t[0], d: t[1] + 1, p: t[1] + 1 })));
    if (level === 1) {
      if (r() < 0.5) {
        const a = int(r, 1, 4), b = nz(r, -5, 5), c = int(r, -5, 5), lo = int(r, -3, 1), hi = lo + int(r, 1, 4);
        const terms = [[a, 2], [b, 1], [c, 0]];
        const val = intPoly(terms, hi) - intPoly(terms, lo);
        const rv = rat(Math.round(val * 12), 12);
        return mk({
          hint: 'Integrate the quadratic polynomial term by term, then evaluate the antiderivative at the upper limit and subtract its value at the lower limit.',
          hintStrong: 'An antiderivative is $' + primTex(terms) + '$. Substitute $x = ' + hi + '$ and $x = ' + lo + '$ and subtract carefully.',
          prompt: 'Evaluate $\\displaystyle\\int_{' + lo + '}^{' + hi + '} \\left(' + polyTex(terms) + '\\right) dx$, giving your answer as an exact fraction or integer.',
          tex: '', answerTex: ratTex(rv), difficulty: 1,
          steps: [
            step('Integrate term by term', '\\int \\left(' + polyTex(terms) + '\\right) dx = ' + primTex(terms)),
            step('Substitute the upper and lower limits', 'F(' + hi + ') - F(' + lo + ') = ' + ratTex(rat(Math.round(intPoly(terms, hi) * 6), 6)) + ' - \\left(' + ratTex(rat(Math.round(intPoly(terms, lo) * 6), 6)) + '\\right)'),
            step('Simplify', ratTex(rv)),
          ],
        });
      }
      const a = pick(r, [1, 2, 3]), f = x => x * x - a * a, fx = polyTex([[1, 2], [0, 1], [-a * a, 0]]);
      const area = (a ** 3 - a ** 3 / 3) + ((a + 1) ** 3 / 3 - a * a * (a + 1) - (a ** 3 / 3 - a ** 3));
      const rv = rat(Math.round(area * 6), 6);
      const a2x = a * a === 1 ? 'x' : (a * a) + 'x';
      return mk({
        hint: 'The curve is below the axis between $0$ and $' + a + '$ and above it after $' + a + '$. Integrate each piece and take the positive area of each.',
        hintStrong: 'Split the area at $x = ' + a + '$: integrate $' + (a * a) + ' - x^2$ from $0$ to $' + a + '$, then $x^2 - ' + (a * a) + '$ from $' + a + '$ to $' + (a + 1) + '$.',
        prompt: 'The curve $y = ' + fx + '$ crosses the $x$-axis at $x = ' + a + '$. Find the total area enclosed by the curve, the $x$-axis, the $y$-axis and the line $x = ' + (a + 1) + '$.',
        tex: '', answerTex: '\\text{Area} = ' + ratTex(rv) + ' \\text{ square units}', difficulty: 1,
        steps: [
          step('The curve is below the x-axis on 0 ≤ x ≤ ' + a + ' and above it on ' + a + ' ≤ x ≤ ' + (a + 1), 'A = \\int_{0}^{' + a + '} (' + a * a + ' - x^{2})\\,dx + \\int_{' + a + '}^{' + (a + 1) + '} (x^{2} - ' + a * a + ')\\,dx'),
          step('Integrate each part', '\\left[' + a2x + ' - \\frac{x^{3}}{3}\\right]_{0}^{' + a + '} + \\left[\\frac{x^{3}}{3} - ' + a2x + '\\right]_{' + a + '}^{' + (a + 1) + '}'),
          step('Evaluate', ratTex(rv) + ' \\text{ square units}'),
        ],
                  solutionGraph: { type: 'plot', xmin: -0.2, xmax: a + 1.4, ymin: -a * a - 1, ymax: 2 * a + 2, aria: 'Area between the curve and the x-axis', xlabel: 'x', ylabel: 'y', curves: [{ fn: f, cls: 1, label: 'y = ' + fx }], shaded: [{ fn: f, a: 0, b: a, cls: 's1', label: 'below axis' }, { fn: f, a: a, b: a + 1, cls: 's2', label: 'above axis' }], points: [{ x: a, y: 0, cls: 2, label: 'x = ' + a }, { x: a + 1, y: 0, cls: 2, label: 'x = ' + (a + 1) }] },
      });
    }
    if (level === 2) {
      if (r() < 0.55) {
        const p = int(r, -3, 1), d = pick(r, [2, 3, 4]), q = p + d;
        const m = p + q, c = -p * q, area = rat(d ** 3, 6);
        const line = x => m * x + c, quad = x => x * x;
        const ymin = Math.min(quad(p), quad(q)) - 2, ymax = Math.max(quad(p), quad(q)) + 3;
        return mk({
          hint: 'Find where the line meets $y = x^2$ by solving the quadratic, then integrate (line minus parabola) between those two $x$-values.',
          hintStrong: 'The intersections are $x = ' + p + '$ and $x = ' + q + '$. Integrate $' + polyTex([[m, 1], [c, 0]]) + ' - x^2$ between them.',
          prompt: 'Find the exact area of the finite region enclosed by the curve $y = x^{2}$ and the line $y = ' + polyTex([[m, 1], [c, 0]]) + '$.',
          tex: '', answerTex: '\\text{Area} = ' + ratTex(area) + ' \\text{ square units}', difficulty: 2,
          steps: [
            step('Find the intersections by solving x² = the line', 'x^{2} = ' + polyTex([[m, 1], [c, 0]]) + ' \\;\\Rightarrow\\; ' + polyTex([[1, 2], [-m, 1], [-c, 0]]) + ' = 0 \\;\\Rightarrow\\; ' + linFactor(p) + linFactor(q) + ' = 0'),
            step('So the curves meet at x = ' + p + ' and x = ' + q, '\\text{area} = \\int_{' + p + '}^{' + q + '} \\left(' + polyTex([[m, 1], [c, 0]]) + ' - x^{2}\\right) dx'),
            step('Integrate', '\\left[' + ratSum([{ n: m, d: 2, p: 2 }, { n: c, d: 1, p: 1 }, { n: -1, d: 3, p: 3 }]) + '\\right]_{' + p + '}^{' + q + '}'),
            step('Substitute the limits and simplify', '\\text{Area} = ' + ratTex(area) + ' \\text{ square units}'),
          ],
          solutionGraph: { type: 'plot', xmin: p - 1, xmax: q + 1, ymin, ymax, aria: 'Region enclosed by the parabola and the line', xlabel: 'x', ylabel: 'y', curves: [{ fn: quad, cls: 1, label: 'y = x²' }, { fn: line, cls: 2, label: 'line' }], shaded: [{ fn: line, g: quad, a: p, b: q, cls: 's1', label: 'Area' }], points: [{ x: p, y: quad(p), cls: 2, label: '(' + p + ', ' + quad(p) + ')' }, { x: q, y: quad(q), cls: 3, label: '(' + q + ', ' + quad(q) + ')' }] },
        });
      }
      const a = pick(r, [2, 3, 4]), c = nz(r, -3, 3);
      const value = a * 15 / 2 - 2 * c;
      const rv = rat(Math.round(value * 2), 2);
      const cTerm = c > 0 ? '- \\frac{' + c + '}{\\sqrt{x}}' : '+ \\frac{' + (-c) + '}{\\sqrt{x}}';
      const primC = c > 0 ? '- ' + (2 * c) : '+ ' + (2 * (-c));
      const halfA = a === 2 ? '' : ratTex(rat(a, 2));
      return mk({
        hint: 'Rewrite the second term as a power of $x$, integrate both terms, then evaluate at $x = 4$ and $x = 1$ and subtract.',
        hintStrong: 'The antiderivative is $' + halfA + 'x^2 ' + primC + 'sqrt(x)$. Evaluate at $x = 4$, subtract the value at $x = 1$, then simplify.',
        prompt: 'Evaluate $\\displaystyle\\int_{1}^{4} \\left(' + a + 'x ' + cTerm + '\\right) dx$, giving your answer as an exact fraction or integer.',
        tex: '', answerTex: ratTex(rv), difficulty: 2,
        steps: [
          step('Rewrite the integrand using x^(−1/2)', a + 'x ' + (c > 0 ? '- ' : '+ ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x^{-1/2}'),
          step('Integrate term by term', '\\left[' + halfA + 'x^{2} ' + primC + 'x^{1/2}\\right]_{1}^{4}'),
          step('Substitute the limits', 'F(4) - F(1) = ' + ratTex(rat(8 * a - 4 * c, 1)) + ' - ' + (function () { const f1 = rat(a - 4 * c, 2); return (f1.n < 0 || f1.d !== 1) ? '\\left(' + ratTex(f1) + '\\right)' : ratTex(f1); })()),
          step('Simplify', ratTex(rv)),
        ],
      });
    }
    // harder cases
    if (r() < 0.5) {
      const a = pick(r, [2, 3]), area = rat(a ** 4, 2);
      const f = x => x ** 3, line = x => a * a * x;
      const ymax = Math.max(a ** 3, a * a * a) + 4;
      return mk({
        hint: 'Find all intersections of $y = x^3$ and the line, note the symmetry about the origin, then find the area of one part and double it.',
        hintStrong: 'The intersections are $x = -' + a + '$, $0$ and $' + a + '$. Integrate $' + (a * a) + 'x - x^3$ from $0$ to $' + a + '$ and double the result.',
        prompt: 'Find the total area of the region enclosed between the curve $y = x^{3}$ and the line $y = ' + (a * a) + 'x$.',
        tex: '', answerTex: '\\text{Area} = ' + ratTex(area) + ' \\text{ square units}', difficulty: 3,
        steps: [
          step('Find the intersections', 'x^{3} = ' + (a * a) + 'x \\;\\Rightarrow\\; x(x^{2} - ' + (a * a) + ') = 0 \\;\\Rightarrow\\; x = -' + a + ', 0, ' + a),
          step('The enclosed region has two congruent parts, so double the area from 0 to ' + a, 'A = 2\\int_{0}^{' + a + '} \\left(' + (a * a) + 'x - x^{3}\\right) dx'),
          step('Integrate', 'A = 2\\left[' + ratTex(rat(a * a, 2)) + 'x^{2} - \\frac{x^{4}}{4}\\right]_{0}^{' + a + '}'),
          step('Evaluate', 'A = 2\\left(' + ratTex(rat(a ** 4, 2)) + ' - ' + ratTex(rat(a ** 4, 4)) + '\\right) = ' + ratTex(area)),
        ],
        solutionGraph: { type: 'plot', xmin: -a - 1, xmax: a + 1, ymin: -ymax, ymax, aria: 'Two enclosed regions between a cubic and a line', xlabel: 'x', ylabel: 'y', curves: [{ fn: f, cls: 1, label: 'y = x³' }, { fn: line, cls: 2, label: 'y = ' + (a * a) + 'x' }], shaded: [{ fn: f, g: line, a: -a, b: 0, cls: 's1', label: 'Area' }, { fn: line, g: f, a: 0, b: a, cls: 's2' }], points: [{ x: -a, y: -(a ** 3), cls: 2, label: '(-' + a + ', -' + (a ** 3) + ')' }, { x: a, y: a ** 3, cls: 3, label: '(' + a + ', ' + (a ** 3) + ')' }] },
      });
    }
    const m = pick(r, [3, 4, 6]), x0 = m, area = ratTex(rat(m ** 3, 6));
    const f = x => x * x, line = x => m * x;
    return mk({
      hint: 'Find the non-zero intersection of $y = mx$ and $y = x^2$, write the area as a definite integral in terms of $m$, and equate it to the given area.',
      hintStrong: 'The intersection is at $x = m$, and the area is $m^3/6$. Set $m^3/6$ equal to the given area and solve for the positive $m$.',
      prompt: 'The line $y = mx$ intersects the curve $y = x^{2}$ at the origin $O$ and at a point $P$ with $x > 0$. The finite region between the line and the curve has area $' + area + '$. Find the value of $m$ and the coordinates of $P$.',
      tex: '', answerTex: 'm = ' + m + ', \\qquad P = (' + x0 + ', ' + (x0 * x0) + ')', difficulty: 3,
      steps: [
        step('Find the non-zero intersection', 'x^{2} = mx \\;\\Rightarrow\\; x = m'),
        step('Set up the area integral', '\\int_{0}^{m} (mx - x^{2})\\,dx = \\left[' + '\\frac{m}{2}x^{2} - \\frac{x^{3}}{3}\\right]_{0}^{m}'),
        step('Evaluate and equate to $' + area + '$', '\\frac{m^{3}}{2} - \\frac{m^{3}}{3} = \\frac{m^{3}}{6} = ' + area),
        step('Solve for m > 0', 'm^{3} = ' + (m ** 3) + ' \\;\\Rightarrow\\; m = ' + m),
        step('Find P', 'P = (' + x0 + ', ' + (x0 * x0) + ')'),
      ],
      solutionGraph: { type: 'plot', xmin: -0.5, xmax: x0 + 1, ymin: 0, ymax: x0 * x0 + 4, aria: 'Region between y = mx and y = x squared', xlabel: 'x', ylabel: 'y', curves: [{ fn: f, cls: 1, label: 'y = x²' }, { fn: line, cls: 2, label: 'y = ' + m + 'x' }], shaded: [{ fn: line, g: f, a: 0, b: x0, cls: 's1', label: 'Area = ' + area }], points: [{ x: x0, y: x0 * x0, cls: 3, label: 'P' }] },
    });
  },
});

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
        hint: 'Let $u = ' + sub + '$, so $du = 2x dx$. Replace the integrand, integrate $u^{' + n + '}$, then substitute back.',
        hintStrong: 'The integral becomes $∫ u^{' + n + '} du = u^{' + (n + 1) + '}/' + (n + 1) + ' + C$. Then replace $u$ with $' + sub + '$.',
        prompt: 'Use the substitution $u = ' + sub + '$ to find the indefinite integral.',
        tex: '\\int 2x(' + sub + ')^{' + n + '}\\,dx', answerTex: ans, difficulty: 1,
        steps: [
          step('Differentiate the substitution', 'u = ' + sub + ' \\;\\Rightarrow\\; \\frac{du}{dx} = 2x \\;\\Rightarrow\\; du = 2x\\,dx'),
          step('Rewrite the integral in terms of u and integrate', '\\int u^{' + n + '}\\,du = \\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '} + C'),
          step('Substitute back $u = ' + sub + '$', ans),
        ],
      });
    }
    if (level === 3) {
      const a = int(r, 0, 2), b = a + int(r, 1, Math.min(2, 3 - a)), n = int(r, 2, 4);
      const lo = a * a + 1, hi = b * b + 1, val = rat(Math.pow(hi, n + 1) - Math.pow(lo, n + 1), n + 1);
      return mk({
        hint: 'Let $u = x^2 + 1$, so $du = 2x dx$, then change the limits from $x$-values to $u$-values before integrating.',
        hintStrong: 'The new limits are $u = ' + lo + '$ at $x = ' + a + '$ and $u = ' + hi + '$ at $x = ' + b + '$. Integrate $u^{' + n + '}$ between them.',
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
        hint: 'Let $u = ' + arg + '$, so $dx = du/' + a + '$. Integrate $u^{' + n + '}$ with the factor $1/' + a + '$, then substitute back.',
        hintStrong: 'The integral becomes $(1/' + a + ') u^{' + (n + 1) + '}/' + (n + 1) + ' + C$, which is $u^{' + (n + 1) + '}/' + den + ' + C$. Replace $u$ with $' + arg + '$.',
        prompt: 'Use the substitution $u = ' + arg + '$ to find the indefinite integral.',
        tex: '\\int ' + bracket + '^{' + n + '}\\,dx', answerTex: ans, difficulty: 2,
        steps: [
          step('Differentiate the substitution', 'u = ' + arg + ' \\;\\Rightarrow\\; \\frac{du}{dx} = ' + a + ' \\;\\Rightarrow\\; dx = \\frac{du}{' + a + '}'),
          step('Rewrite the integral in terms of u', '\\int u^{' + n + '}\\frac{du}{' + a + '} = \\frac{1}{' + a + '}\\int u^{' + n + '}\\,du'),
          step('Integrate', '= \\frac{1}{' + a + '} \\times \\frac{u^{' + (n + 1) + '}}{' + (n + 1) + '} + C = \\frac{u^{' + (n + 1) + '}}{' + den + '} + C'),
          step('Substitute back $u = ' + arg + '$', ans),
        ],
      });
    }
    const ans = '\\frac{1}{' + a + '}\\ln\\left|' + arg + '\\right| + C';
    return mk({
      hint: 'Let $u = ' + arg + '$, so $dx = du/' + a + '$. The integral becomes $(1/' + a + ') times the integral of 1/u, which gives a natural logarithm.',
      hintStrong: 'Integrating gives $(1/' + a + ') ln|u| + C$. Replace $u$ with $' + arg + '$. The modulus bars are needed because the argument can be negative.',
      prompt: 'Use the substitution $u = ' + arg + '$ to find the indefinite integral.',
      tex: '\\int \\frac{1}{' + arg + '}\\,dx', answerTex: ans, difficulty: 2,
      steps: [
        step('Differentiate the substitution', 'u = ' + arg + ' \\;\\Rightarrow\\; \\frac{du}{dx} = ' + a + ' \\;\\Rightarrow\\; dx = \\frac{du}{' + a + '}'),
        step('Rewrite the integral in terms of u', '\\int \\frac{1}{u} \\times \\frac{du}{' + a + '} = \\frac{1}{' + a + '}\\int \\frac{1}{u}\\,du'),
        step('Integrate to a natural logarithm', '= \\frac{1}{' + a + '}\\ln|u| + C'),
        step('Substitute back $u = ' + arg + '$', ans),
      ],
    });
  },
});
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
        hint: 'Choose $u = x$ so that $du = dx$, and $dv/dx = e^{' + arg + '}$. Apply integration by parts, then integrate the remaining exponential.',
        hintStrong: '$v = e^{' + arg + '}/' + k + '$, so $uv - ∫ v du = x e^{' + arg + '}/' + k + ' - (1/' + k + ') ∫ e^{' + arg + '} dx$. Integrate the last term and add C.',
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
        hint: 'Use integration by parts with $u = ln(' + arg + ')$ and $dv/dx = 1$. Remember that the derivative of $ln(' + arg + ')$ simplifies to $1/x$.',
        hintStrong: '$v = x$ and $du/dx = 1/x$, so the integral becomes $x ln(' + arg + ') - ∫ 1 dx$. Finish by integrating $1$ and adding C.',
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
      hint: 'Choose $u = ' + a + 'x$ and $dv/dx = sin(' + arg + ')$ for integration by parts. Keep track of the signs and the factor $' + k + '$ from integrating the sine.',
      hintStrong: '$v = -cos(' + arg + ')/' + k + '$, so the integral is $-(' + a + '/' + k + ')x cos(' + arg + ') + (' + a + '/' + k + ') ∫ cos(' + arg + ') dx$. Integrate the remaining cosine and add C.',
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
        hint: 'Write the fraction as $P/(' + den(a) + ') + Q/(' + den(b) + ')$, multiply through by the denominator, then substitute $x = ' + a + '$ and $x = ' + b + '$ to find $P$ and $Q$.',
        hintStrong: 'For the denominator factor $(' + den(a) + ')$, cover it up and substitute $x = ' + a + '$ into the numerator to get $P$. Do the same at $x = ' + b + '$ to get $Q$.',
        prompt: 'Express the fraction in partial fractions in the form $\\frac{P}{' + den(a) + '} + \\frac{Q}{' + den(b) + '}$.',
        tex: frac, answerTex: pfAns, difficulty: 1,
        steps: decompSteps.concat([step('Write the partial fractions using the values of P and Q', pfAns)]),
      });
    }
    const integrated = joinLogs([{ c: A, root: a }, { c: B, root: b }]);
    if (level === 2) {
      const ans = integrated + ' + C';
      return mk({
        hint: 'Split the fraction into partial fractions first, then integrate each term as a natural logarithm.',
        hintStrong: 'After finding the partial fractions, each term integrates to a multiple of $ln|' + den(a) + '|$ or $ln|' + den(b) + '|$. Remember the constant C.',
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
      hint: 'Find the partial fractions, integrate each term to a logarithm, then substitute the limits. Both limits are greater than both roots, so the arguments stay positive.',
      hintStrong: 'The antiderivative is ' + integrated + '. Evaluate it at $x = ' + hi + '$ and $x = ' + lo + '$ and subtract, then round to 3 significant figures.',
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
topic({
  id: 'differential-equations', area: 'pure', group: 'Integration', order: 50,
  name: 'Differential equations', blurb: 'Solve separable first-order differential equations.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [-3, -2, -1, 1, 2, 3]);
      const at = a === 1 ? '' : a === -1 ? '-' : String(a);
      const dxTerm = a === 1 ? 'dx' : a === -1 ? '-dx' : a + ' dx';
      return mk({
        hint: 'Separate the variables so all $y$ terms are on one side and all $x$ terms on the other, then integrate both sides.',
        hintStrong: 'This gives $∫ (1/y) dy = ∫ ' + a + ' dx$, so $ln|y| = ' + at + 'x + c$. Take exponentials to get $y = A e^{' + at + 'x}$.',
        prompt: 'Find the general solution of the differential equation.',
        tex: '\\frac{dy}{dx} = ' + at + 'y', answerTex: 'y = A e^{' + at + 'x}', difficulty: 1,
        steps: [
          step('Separate the variables', '\\frac{1}{y}\\,dy = ' + dxTerm),
          step('Integrate both sides', '\\ln|y| = ' + at + 'x + c'),
          step('Take exponentials to write the general solution', 'y = A e^{' + at + 'x}'),
        ],
      });
    }
    const y0 = pick(r, [2, 3, 4, 5, 8, 10]);
    if (level === 2) {
      const a = pick(r, [-3, -2, -1, 1, 2, 3]), at = a === 1 ? '' : a === -1 ? '-' : String(a);
      const dxTerm = a === 1 ? 'dx' : a === -1 ? '-dx' : a + ' dx';
      const ans = 'y = ' + (y0 === 1 ? '' : y0) + 'e^{' + at + 'x}';
      const span = Math.min(3, 1.8 / Math.abs(a));
      const xminG = a > 0 ? -0.5 : -span, xmaxG = a > 0 ? span : 0.5;
      const fn = x => y0 * Math.exp(a * x), ymax = Math.max(y0, fn(xminG), fn(xmaxG)) * 1.15;
      return mk({
        hint: 'Separate the variables and integrate to get the general solution first, then use $y = ' + y0 + '$ when $x = 0$ to find the constant.',
        hintStrong: 'Integrating gives $ln|y| = ' + at + 'x + c$, so $y = A e^{' + at + 'x}$. Substituting $x = 0$ and $y = ' + y0 + '$ gives $A = ' + y0 + '$.',
        prompt: 'Solve the differential equation, given that $y = ' + y0 + '$ when $x = 0$. Give your answer in the form $y = f(x)$.',
        tex: '\\frac{dy}{dx} = ' + at + 'y', answerTex: ans, difficulty: 2,
        steps: [
          step('Separate the variables', '\\frac{1}{y}\\,dy = ' + dxTerm),
          step('Integrate both sides', '\\ln|y| = ' + at + 'x + c'),
          step('Take exponentials of both sides', 'y = A e^{' + at + 'x}'),
          step('Use y = ' + y0 + ' when x = 0', y0 + ' = A e^{0} \\;\\Rightarrow\\; A = ' + y0),
          step('Write the particular solution', ans),
        ],
        solutionGraph: { type: 'plot', xmin: xminG, xmax: xmaxG, ymin: 0, ymax, aria: 'Solution curve', xlabel: 'x', ylabel: 'y', curves: [{ fn, cls: 1, label: ans }], points: [{ x: 0, y: y0, cls: 2, label: '(0, ' + y0 + ')' }] },
      });
    }
    const c = pick(r, [1, 2]), k = 2 * c, ans = 'y = ' + y0 + 'e^{' + (c === 1 ? '' : c) + 'x^{2}}';
    const fn = x => y0 * Math.exp(c * x * x), xmax = 1.6;
    return mk({
      hint: 'Separate the variables so all $y$ terms are on one side and all $x$ terms on the other. The right side integrates to a multiple of $x^2$.',
      hintStrong: 'This gives $(1/y) dy = ' + k + 'x dx$, so $ln|y| = ' + (c === 1 ? '' : c) + 'x^2 + C$. Use $y = ' + y0 + '$ at $x = 0$ to find $A$, then write $y = A e^{' + (c === 1 ? '' : c) + 'x^2}$.',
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
      hint: 'Work out the strip width $h$, tabulate the $y$-values at each grid point, then apply the trapezium rule with the first and last values counted once and the middle values doubled.',
      hintStrong: 'Here $h = (' + b + ' - ' + a + ')/' + n + ' = ' + fmt(h, 3) + '$. The formula is $T = (h/2)[y_0 + y_' + n + ' + 2(' + inner + ')]$. Round the final answer to 3 decimal places.',
      prompt: 'Use the trapezium rule with ' + n + ' strips to estimate the integral. Give your answer to 3 decimal places.',
      tex: v.tex, answerTex: '\\approx ' + ansS, difficulty: level, calc: calcFlag, steps,
      solutionGraph: {
        type: 'plot', xmin: a - 0.1 * (b - a), xmax: b + 0.1 * (b - a), ymin: 0, ymax: Math.max.apply(null, ys) * 1.3, aria: 'Curve with trapezium strips under it', xlabel: 'x', ylabel: 'y',
        curves: [{ fn: f, cls: 1, label: 'y = ' + v.label, from: a, to: b }], trapeziums: [{ fn: f, a, b, n }],
      },
    });
  },
});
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
      hint: 'Use $V = π ∫ y^2 dx$, square the curve, integrate the power of $x$, then substitute the limits $0$ and $' + b + '$.',
      hintStrong: '$y^2 = ' + (k2 === 1 ? '' : k2) + (power === 1 ? 'x' : 'x^{' + power + '}') + '$, so the integral is $' + (k2 === 1 ? '' : k2) + 'x^{' + q + '}/' + q + '$. Multiply by $π$ and evaluate from $0$ to $' + b + '$.',
      prompt: 'The region bounded by the curve, the $x$-axis and the line $x = ' + b + '$ is rotated through $360^\\circ$ about the $x$-axis. Find the exact volume of the solid generated.',
      tex: tex, answerTex: 'V = ' + ratTex(V) + '\\pi \\text{ cubic units}', difficulty: level, steps,
      solutionGraph: graph,
    });
  },
});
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
        hint: 'Find the magnitude with Pythagoras on the components, then divide each component by the magnitude to get the unit vector.',
        hintStrong: 'The squared components add to ' + sq.join(' + ') + ', giving magnitude $' + L + '$. Divide every component by $' + L + '$ and simplify if a common factor cancels.',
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
        hint: 'Use $cos θ = (a · b)/(|a||b|)$: find the scalar product and both magnitudes, then take the inverse cosine.',
        hintStrong: 'The scalar product is $' + dot + '$. Each magnitude comes from the square root of the sum of squared components; substitute into the cosine formula and use $arccos$ in degree mode.',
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
    const kAbs = Math.abs(a2) === 1 ? 'k' : Math.abs(a2) + 'k';
    const kTerm = a2 > 0 ? (a2 === 1 ? 'k' : a2 + 'k') : '(' + a2 + ')k';
    return mk({
      hint: 'Perpendicular vectors have scalar product zero. Form the equation in $k$ from the dot product and solve it.',
      hintStrong: 'The dot product equation is $(' + a1 + ')(' + b1 + ') + ' + kTerm + ' = 0$, which gives $' + prod + (a2 > 0 ? ' + ' : ' - ') + kAbs + ' = 0$. Solve for $k$.',
      prompt: 'The vectors $\\mathbf{a}$ and $\\mathbf{b}$ are perpendicular. Find the value of $k$.',
      tex: '\\mathbf{a} = ' + colVec([a1, a2]) + ', \\qquad \\mathbf{b} = ' + colVec([b1, 'k']), answerTex: 'k = ' + k, difficulty: 3,
      steps: [
        step('Perpendicular vectors have scalar product zero', '\\mathbf{a}\\cdot\\mathbf{b} = 0'),
        step('Expand the scalar product', '(' + a1 + ')(' + b1 + ') + ' + kTerm + ' = ' + prod + (a2 > 0 ? ' + ' : ' - ') + kAbs + ' = 0'),
        step('Solve for k', a2 === 1 ? 'k = ' + k : (a2 < 0 ? '-' : '') + kAbs + ' = ' + (-prod) + ' \\;\\Rightarrow\\; k = ' + k),
      ],
    });
  },
});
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
        hint: 'Find the 3D magnitude with the square root of the sum of three squared components, then divide the vector by that magnitude.',
        hintStrong: 'The squared components add to $' + (L * L) + '$, so the magnitude is $' + L + '$. Divide each component by $' + L + '$ and simplify any common factors.',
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
          hint: 'The direction vector is $b - a$ (component by component). Then the line through $A$ has equation $r = a + t d$.',
          hintStrong: 'Subtracting gives $d = ' + colVec(d) + '$. Use the position vector of $A$ as the fixed point: $r = ' + colVec(A) + ' + t' + colVec(d) + '$.',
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
      const kTerm3 = a3 === 1 ? 'k' : a3 + 'k';
      return mk({
        hint: 'Set the scalar product of the two 3D vectors equal to zero, then solve the resulting linear equation for $k$.',
        hintStrong: 'The dot product is $(' + a1 + ')(' + b1 + ') + (' + a2 + ')(' + b2 + ') + (' + a3 + ')k = 0$, so $' + num + ' + ' + kTerm3 + ' = 0$. Solve for $k$.',
        prompt: 'The vectors $\\mathbf{a}$ and $\\mathbf{b}$ are perpendicular. Find the value of $k$.',
        tex: '\\mathbf{a} = ' + colVec([a1, a2, a3]) + ', \\qquad \\mathbf{b} = ' + colVec([b1, b2, 'k']), answerTex: 'k = ' + k, difficulty: 2,
        steps: [
          step('Perpendicular vectors have scalar product zero', '\\mathbf{a}\\cdot\\mathbf{b} = 0'),
          step('Expand the scalar product', '(' + a1 + ')(' + b1 + ') + (' + a2 + ')(' + b2 + ') + (' + a3 + ')k = ' + num + ' + ' + kTerm3 + ' = 0'),
          step('Solve for k', a3 === 1 ? 'k = ' + k : kTerm3 + ' = ' + (-num) + ' \\;\\Rightarrow\\; k = ' + k),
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
      hint: 'Use $cos θ = (a · b)/(|a||b|)$ in 3D: compute the scalar product, both magnitudes, divide, then take the inverse cosine.',
      hintStrong: 'The scalar product is $' + dot + '$. Compute each 3D magnitude from the square root of the sum of three squares, then use the inverse cosine.',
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
topic({
  id: 'numerical-methods', area: 'pure', group: 'Vectors & numerical methods', order: 20,
  name: 'Numerical methods', blurb: 'Use Newton-Raphson and fixed-point iteration.',
  gen(seed, level) {
    level = normLevel(level);
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, 1, 3), b = int(r, 1, 6), x0 = int(r, 1, 3);
      const x1 = Math.sqrt(a * x0 + b), x1d = Number(fixed(x1, 5)), x2 = Math.sqrt(a * x1d + b);
      const term0 = a === 1 ? String(x0) : a + '(' + x0 + ')';
      const term1 = a === 1 ? fixed(x1d, 5) : a + '(' + fixed(x1d, 5) + ')';
      return mk({
        hint: 'Substitute $x_0$ into the iteration to get $x_1$, then substitute $x_1$ into the iteration again to get $x_2$. Keep extra decimals during the working.',
        hintStrong: '$x_1 = sqrt(' + term0 + ' + ' + b + ') = ' + fixed(x1, 5) + '$. Use this value, rounded to 5 decimal places, in the formula a second time.',
        prompt: 'Using the iteration with $x_0 = ' + x0 + '$, find $x_2$. Give your answer to 4 decimal places.',
        tex: 'x_{n+1} = \\sqrt{' + (a === 1 ? '' : a) + 'x_n + ' + b + '}', answerTex: 'x_2 = ' + fixed(x2, 4), difficulty: 1, calc: true,
        steps: [
          step('Substitute n = 0 to find x₁', 'x_1 = \\sqrt{' + term0 + ' + ' + b + '} = \\sqrt{' + (a * x0 + b) + '} = ' + fixed(x1, 5)),
          step('Substitute n = 1 to find x₂', 'x_2 = \\sqrt{' + term1 + ' + ' + b + '} = ' + fixed(x2, 5)),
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
        hint: "Differentiate $f(x) = x^3 - " + N + "$ to get $f'(x) = 3x^2$, then apply Newton-Raphson once from $x_0 = " + x0 + "$.",
        hintStrong: "Newton-Raphson gives $x_1 = x_0 - f(x_0)/f'(x_0)$. Here $f(" + x0 + ") = " + f(x0) + "$ and $f'(" + x0 + ") = " + fp(x0) + "$; substitute and round to 4 decimal places.",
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
      hint: "Apply Newton-Raphson twice. First find $x_1$ from $x_0 = " + x0 + "$, then evaluate $f$ and $f'$ at $x_1$ for the second iteration.",
      hintStrong: "The formula is $x_{n+1} = x_n - f(x_n)/f'(x_n)$ with $f'(x) = 3x^2$. Keep at least 5 decimal places between the two iterations.",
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
