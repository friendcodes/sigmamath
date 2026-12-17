/* Pure Maths: algebra, coordinate geometry, sequences, trigonometry, exponentials */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, monoRat, ratSum, polyTex, linear, linFactor, linearFactor, paren, txt, cubicFromRoots, nCr, int, nz, pick, wpick } = U;

// ---------- small local formatting helpers ----------
function surdSum(a, b, c) {
  let s = '';
  if (a !== 0) s += String(a);
  if (b !== 0) {
    const abs = Math.abs(b), term = (abs === 1 ? '' : abs) + '\\sqrt{' + c + '}';
    if (!s) s += (b < 0 ? '-' : '') + term; else s += (b < 0 ? ' - ' : ' + ') + term;
  }
  return s || '0';
}
function linDen(r) { return r === 0 ? 'x' : r > 0 ? 'x - ' + r : 'x + ' + (-r); }
function linBracket(r) { return r === 0 ? 'x' : '(' + linDen(r) + ')'; }
function ordinal(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')); }
function piRat(k) {
  if (k.n === 0) return '0';
  const sign = k.n < 0 ? '-' : '', a = Math.abs(k.n);
  if (k.d === 1) return sign + a + '\\pi';
  return sign + '\\frac{' + (a === 1 ? '' : a) + '\\pi}{' + k.d + '}';
}
function degree(v) { return fmt(v, 1) + '^\\circ'; }
function polyCircleTex(D, E, F) {
  let s = 'x^{2} + y^{2}';
  if (D) s += (D > 0 ? ' + ' : ' - ') + (Math.abs(D) === 1 ? '' : Math.abs(D)) + 'x';
  if (E) s += (E > 0 ? ' + ' : ' - ') + (Math.abs(E) === 1 ? '' : Math.abs(E)) + 'y';
  if (F) s += (F > 0 ? ' + ' : ' - ') + Math.abs(F);
  return s;
}

// =====================================================================
// 1. Indices and surds
// =====================================================================
topic({
  id: 'indices-surds', area: 'pure', group: 'Algebra & functions', order: 10,
  name: 'Indices & surds', blurb: 'Simplify surds, expand brackets and rationalise denominators.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['add', 2], ['rat', 3], ['expand', 2]]);
    if (kind === 'add') {
      const c = pick(r, [2, 3, 5, 6, 7]); let a = int(r, 2, 6), b = int(r, 2, 7); while (b === a) b = int(r, 2, 7);
      const m = a * a * c, n = b * b * c, ans = surdSum(0, a + b, c);
      return mk({
        prompt: 'Simplify the expression.', tex: '\\sqrt{' + m + '} + \\sqrt{' + n + '}',
        answerTex: ans, difficulty: 1,
        steps: [
          step('Write each surd in its simplest form', '\\sqrt{' + m + '} = \\sqrt{' + a + '^{2} \\times ' + c + '} = ' + a + '\\sqrt{' + c + '}'),
          step('', '\\sqrt{' + n + '} = \\sqrt{' + b + '^{2} \\times ' + c + '} = ' + b + '\\sqrt{' + c + '}'),
          step('Add the like surds', a + '\\sqrt{' + c + '} + ' + b + '\\sqrt{' + c + '} = ' + ans),
        ],
      });
    }
    if (kind === 'rat') {
      const a = int(r, 2, 7), b = wpick(r, [[1, 3], [2, 1]]), c = pick(r, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
      const p = int(r, 1, 6), den = a * a - b * b * c;
      if (den === 0) return this.gen(seed + 101);
      const surd = (b === 1 ? '' : b) + '\\sqrt{' + c + '}';
      const g = (function gcd(x, y) { x = Math.abs(x); y = Math.abs(y); while (y) { const t = x % y; x = y; y = t; } return x; })(p, den);
      const p2 = p / g, d2 = Math.abs(den) / g;
      const num = p2 === 1 ? (den < 0 ? surd + ' - ' + a : a + ' - ' + surd) : p2 + (den < 0 ? '(' + surd + ' - ' + a + ')' : '(' + a + ' - ' + surd + ')');
      const ans = d2 === 1 ? num : '\\frac{' + num + '}{' + d2 + '}';
      const raw = '\\frac{' + p + '(' + a + ' - ' + surd + ')}{' + den + '}';
      return mk({
        prompt: 'Rationalise the denominator.',
        tex: '\\frac{' + p + '}{' + a + ' + ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}',
        answerTex: ans, difficulty: 2,
        steps: [
          step('Multiply numerator and denominator by the conjugate', '\\frac{' + p + '}{' + a + ' + ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}} \\times \\frac{' + a + ' - ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}{' + a + ' - ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}'),
          step('Expand the denominator using the difference of two squares', '(' + a + ')^{2} - (' + surd + ')^{2} = ' + a * a + ' - ' + b * b * c + ' = ' + den),
          step('Write the answer', raw === ans ? raw : raw + ' = ' + ans),
        ],
      });
    }
    const b = pick(r, [2, 3, 5, 6, 7, 10, 11]), a = int(r, 2, 5), c = int(r, 2, 6); let d = int(r, 1, 6); while (d === c) d = int(r, 1, 6);
    const A = a * d - b, B = c - a, ans = surdSum(A, B, b);
    return mk({
      prompt: 'Expand and simplify.', tex: '(' + a + ' + \\sqrt{' + b + '})(' + d + ' - \\sqrt{' + b + '})',
      answerTex: ans, difficulty: 1,
      steps: [
        step('Expand each pair of terms', a + '\\times ' + d + ' - ' + a + '\\sqrt{' + b + '} + ' + d + '\\sqrt{' + b + '} - ' + b),
        step('Collect the rational terms and the surd terms', '(' + (a * d - b) + ') + (' + (d - a) + ')\\sqrt{' + b + '}'),
        step('Simplify', ans),
      ],
    });
  },
});

// =====================================================================
// 2. Quadratics
// =====================================================================
topic({
  id: 'quadratics', area: 'pure', group: 'Algebra & functions', order: 20,
  name: 'Quadratics', blurb: 'Solve quadratic equations, complete the square and use the discriminant.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['solve', 3], ['square', 3], ['disc', 2]]);
    if (kind === 'solve') {
      let p = int(r, -6, 6), q = int(r, -6, 6); while (q === p) q = int(r, -6, 6);
      if (p > q) { const t = p; p = q; q = t; }
      const b = -(p + q), c = p * q;
      return mk({
        prompt: 'Solve the quadratic equation.', tex: polyTex([[1, 2], [b, 1], [c, 0]]) + ' = 0', answerTex: 'x = ' + p + ' \\text{ or } x = ' + q, difficulty: 1,
        steps: [
          step('Look for two numbers that multiply to ' + c + ' and add to ' + b, '(' + (p + q) + ') \\text{ and } ' + (p * q) + ' \\Rightarrow (' + (-p) + ') \\text{ and } (' + (-q) + ')'),
          step('Factorise', linFactor(p) + linFactor(q) + ' = 0'),
          step('Solve each factor', 'x = ' + p + ' \\quad \\text{or} \\quad x = ' + q),
        ],
      });
    }
    if (kind === 'square') {
      const k = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), c = int(r, -9, 9), b = 2 * k, d = c - k * k;
      const ans = linFactor(-k) + '^{2}' + (d === 0 ? '' : d > 0 ? ' + ' + d : ' - ' + (-d));
      return mk({
        prompt: 'Write the expression in the form $(x + a)^{2} + d$, and state the coordinates of the minimum point of the graph.',
        tex: polyTex([[1, 2], [b, 1], [c, 0]]), answerTex: ans + '; \\quad \\text{minimum at } (' + (-k) + ', ' + d + ')', difficulty: 1,
        steps: [
          step('Halve the coefficient of x', '\\frac{' + b + '}{2} = ' + k + ' \\quad \\Rightarrow \\quad (x ' + (k > 0 ? '+ ' + k : '- ' + (-k)) + ')^{2}'),
          step('Expand and compensate', '(x ' + (k > 0 ? '+ ' + k : '- ' + (-k)) + ')^{2} = ' + polyTex([[1, 2], [b, 1], [k * k, 0]])),
          step('So the original expression becomes', '(x ' + (k > 0 ? '+ ' + k : '- ' + (-k)) + ')^{2} - ' + (k * k) + (c === 0 ? '' : c > 0 ? ' + ' + c : ' - ' + (-c)) + ' = ' + ans),
          step('The minimum occurs when the bracket is zero', 'x = ' + (-k) + ', \\qquad y = ' + d + ' \\quad \\Rightarrow \\quad (' + (-k) + ', ' + d + ')'),
        ],
      });
    }
    const n = int(r, 2, 6), d = int(r, 1, 5), k1 = 2 * n - d, k2 = -2 * n - d;
    return mk({
      prompt: 'The quadratic equation has equal roots. Find the possible values of $k$.',
      tex: 'x^{2} + (k + ' + d + ')x + ' + (n * n) + ' = 0', answerTex: 'k = ' + k1 + ' \\text{ or } k = ' + k2, difficulty: 2,
      steps: [
        step('Equal roots means the discriminant is zero', 'b^{2} - 4ac = 0'),
        step('Substitute a = 1, b = k + ' + d + ', c = ' + n * n, '(k + ' + d + ')^{2} - 4(1)(' + (n * n) + ') = 0'),
        step('', '(k + ' + d + ')^{2} = ' + (4 * n * n) + ' = (' + (2 * n) + ')^{2}'),
        step('Take square roots', 'k + ' + d + ' = \\pm ' + (2 * n)),
        step('Solve for k', 'k = ' + k1 + ' \\quad \\text{or} \\quad k = ' + k2),
      ],
    });
  },
});

// =====================================================================
// 3. Simultaneous equations
// =====================================================================
topic({
  id: 'simultaneous', area: 'pure', group: 'Algebra & functions', order: 30,
  name: 'Simultaneous equations', blurb: 'Solve one linear and one quadratic equation together.',
  gen(seed) {
    const r = rng(seed);
    let p = int(r, -4, 4), qv = int(r, -4, 4); while (qv === p) qv = int(r, -4, 4);
    if (p > qv) { const t = p; p = qv; qv = t; }
    const m = pick(r, [1, 2, 3, -1, -2]), c = int(r, -6, 6);
    const a = m - (p + qv), b = c + p * qv, yp = m * p + c, yq = m * qv + c;
    const line = polyTex([[m, 1], [c, 0]]), para = polyTex([[1, 2], [a, 1], [b, 0]]);
    const xlo = Math.min(p, qv) - 3, xhi = Math.max(p, qv) + 3;
    const yminV = Math.min(yp, yq) - 8, ymaxV = Math.max(yp, yq) + 8;
    return mk({
      prompt: 'Solve the simultaneous equations.', tex: 'y = ' + para + ' \\qquad y = ' + line,
      answerTex: '(' + p + ', ' + yp + ') \\text{ and } (' + qv + ', ' + yq + ')', difficulty: 2,
      steps: [
        step('Substitute the linear equation into the quadratic', para + ' = ' + line),
        step('Rearrange to equal zero', polyTex([[1, 2], [a - m, 1], [b - c, 0]]) + ' = 0'),
        step('Factorise', linFactor(p) + linFactor(qv) + ' = 0'),
        step('Find x', 'x = ' + p + ' \\quad \\text{or} \\quad x = ' + qv),
        step('Substitute back into y = ' + line, 'x = ' + p + ': y = ' + yp + '; \\qquad x = ' + qv + ': y = ' + yq),
      ],
      solutionGraph: {
        type: 'plot', xmin: xlo, xmax: xhi, ymin: yminV, ymax: ymaxV, aria: 'Parabola and line with intersection points',
        curves: [{ fn: x => x * x + a * x + b, cls: 1, label: 'y = ' + para }, { fn: x => m * x + c, cls: 2, label: 'y = ' + line }],
        points: [{ x: p, y: yp, cls: 2, label: '(' + p + ', ' + yp + ')' }, { x: qv, y: yq, cls: 2, label: '(' + qv + ', ' + yq + ')' }],
      },
    });
  },
});

// =====================================================================
// 4. Quadratic inequalities
// =====================================================================
topic({
  id: 'inequalities', area: 'pure', group: 'Algebra & functions', order: 40,
  name: 'Quadratic inequalities', blurb: 'Solve inequalities using factorisation and a sketch.',
  gen(seed) {
    const r = rng(seed), p = int(r, -4, 1), qv = p + int(r, 2, 6), gt = r() < 0.5;
    const b = -(p + qv), c = p * qv;
    const ans = gt ? 'x < ' + p + ' \\text{ or } x > ' + qv : p + ' < x < ' + qv;
    return mk({
      prompt: 'Solve the inequality.', tex: polyTex([[1, 2], [b, 1], [c, 0]]) + (gt ? ' > 0' : ' < 0'), answerTex: ans, difficulty: 2,
      steps: [
        step('Find the roots of the quadratic', linFactor(p) + linFactor(qv) + ' = 0 \\;\\Rightarrow\\; x = ' + p + ', \\; x = ' + qv),
        step('The coefficient of x² is positive, so the parabola opens upwards', 'y = ' + linFactor(p) + linFactor(qv)),
        step('Sketch the parabola and read off the sign', gt ? '\\text{The curve is above the x-axis outside the roots}' : '\\text{The curve is below the x-axis between the roots}'),
        step('Write the solution', ans),
      ],
      solutionGraph: {
        type: 'plot', xmin: p - 2.5, xmax: qv + 2.5, ymin: -((qv - p) * (qv - p) / 4 + 3), ymax: (qv - p) * (qv - p) / 4 * 1.4 + 4, aria: 'Quadratic curve crossing the x-axis',
        curves: [{ fn: x => (x - p) * (x - qv), cls: 1, label: 'y = ' + polyTex([[1, 2], [b, 1], [c, 0]]) }],
        points: [{ x: p, y: 0, cls: 2, label: 'x = ' + p }, { x: qv, y: 0, cls: 2, label: 'x = ' + qv }],
      },
    });
  },
});

// =====================================================================
// 5. Factor theorem
// =====================================================================
topic({
  id: 'factor-theorem', area: 'pure', group: 'Algebra & functions', order: 50,
  name: 'Factor theorem', blurb: 'Factorise cubics using a given linear factor.',
  gen(seed) {
    const r = rng(seed);
    const p = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
    let q1 = int(r, -4, 4), s1 = int(r, -4, 4); while (q1 === s1 || q1 === p || s1 === p) { q1 = int(r, -4, 4); s1 = int(r, -4, 4); }
    const co = cubicFromRoots(1, p, q1, s1), A = co[1], B = co[2], C = co[3];
    const u = -(q1 + s1), v = q1 * s1;
    const facs = [p, q1, s1].map(linFactor), fullFac = facs.filter(f => f === 'x').concat(facs.filter(f => f !== 'x')).join('');
    return mk({
      prompt: 'Given that ' + linFactor(p) + ' is a factor, factorise $f(x)$ completely.',
      tex: 'f(x) = ' + polyTex([[1, 3], [A, 2], [B, 1], [C, 0]]), answerTex: fullFac, difficulty: 2,
      steps: [
        step('Check the factor using the factor theorem', 'f(' + p + ') = 0 \\quad \\Rightarrow \\quad ' + linFactor(p) + ' \\text{ is a factor}'),
        step('Write f(x) = ' + linFactor(p) + '(x^{2} + ux + v) and compare coefficients', 'u ' + (p > 0 ? '-' : '+') + ' ' + Math.abs(p) + ' = ' + A + ' \\quad \\Rightarrow \\quad u = ' + u),
        step('Compare the x coefficients', 'v ' + (p > 0 ? '-' : '+') + (Math.abs(p) === 1 ? '' : ' ' + Math.abs(p)) + 'u = ' + B + ' \\quad \\Rightarrow \\quad v = ' + v),
        step('Check the constant term', (-p) + ' \\times ' + v + ' = ' + C + ' \\;\\checkmark'),
        step('Factorise the quadratic', polyTex([[1, 2], [u, 1], [v, 0]]) + ' = ' + linFactor(q1) + linFactor(s1)),
        step('Write the full factorisation', fullFac),
      ],
    });
  },
});

// =====================================================================
// 6. Binomial expansion
// =====================================================================
topic({
  id: 'binomial', area: 'pure', group: 'Algebra & functions', order: 60,
  name: 'Binomial expansion', blurb: 'Find coefficients in (a + bx)^n using nCr.',
  gen(seed) {
    const r = rng(seed);
    let n, k, a, b, C, coef;
    for (let t = 0; t < 40; t++) {
      n = int(r, 4, 7); k = int(r, 1, n - 1); a = pick(r, [1, 2, 2, 3]); b = pick(r, [1, -1, 2, -2, 3, -3]);
      C = nCr(n, k); coef = C * Math.pow(a, n - k) * Math.pow(b, k);
      if (Math.abs(coef) >= 6) break;
    }
    const bx = (b < 0 ? '- ' : '+ ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    const bCoef = (b === 1 ? '' : b === -1 ? '-' : b) + 'x';
    const bP = k === 1 ? String(b) : '(' + b + ')^{' + k + '}';
    const aP = n - k === 1 ? String(a) : a + '^{' + (n - k) + '}';
    return mk({
      prompt: 'Find the coefficient of $' + (k === 1 ? 'x' : 'x^{' + k + '}') + '$ in the expansion.',
      tex: '\\left(' + a + ' ' + bx + '\\right)^{' + n + '}', answerTex: String(coef), difficulty: 2,
      steps: [
        step('Use the general term of the binomial expansion', '\\binom{' + n + '}{' + k + '} \\times ' + (n - k === 1 ? String(a) : '(' + a + ')^{' + (n - k) + '}') + ' \\times ' + (k === 1 ? '(' + bCoef + ')' : '(' + bCoef + ')^{' + k + '}')),
        step('Take the coefficients and powers of x', '\\binom{' + n + '}{' + k + '} \\times ' + aP + ' \\times ' + bP),
        step('Evaluate', C + ' \\times ' + Math.pow(a, n - k) + ' \\times ' + Math.pow(b, k) + ' = ' + coef),
      ],
    });
  },
});

// =====================================================================
// 7. Partial fractions
// =====================================================================
topic({
  id: 'partial-fractions', area: 'pure', group: 'Algebra & functions', order: 70,
  name: 'Partial fractions', blurb: 'Split a fraction with two distinct linear factors.',
  gen(seed) {
    const r = rng(seed);
    let A, B, a, b;
    do {
      A = pick(r, [-3, -2, -1, 1, 2, 3, 4]); B = pick(r, [-3, -2, -1, 1, 2, 3, 4]);
      a = int(r, -4, 4); b = int(r, -4, 4);
    } while (a === b || A + B === 0 || A * B === 0);
    const p = A + B, qv = -(A * b + B * a);
    const num = polyTex([[p, 1], [qv, 0]]);
    const term = (c, root) => {
      const sign = c < 0 ? '-' : '';
      return sign + '\\frac{' + Math.abs(c) + '}{' + linDen(root) + '}';
    };
    const ans = term(A, a) + (B < 0 ? ' - ' + term(-B, b).replace(/^-/, '') : ' + ' + term(B, b));
    const numAt = x => p * x + qv;
    return mk({
      prompt: 'Express in partial fractions.',
      tex: '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}', answerTex: ans, difficulty: 2,
      steps: [
        step('Write the identity', '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}'),
        step('Multiply by the denominator', num + ' \\equiv P' + linBracket(b) + ' + Q' + linBracket(a)),
        step('Substitute x = ' + a, numAt(a) + ' = P(' + (a - b) + ') \\quad \\Rightarrow \\quad P = ' + A),
        step('Substitute x = ' + b, numAt(b) + ' = Q(' + (b - a) + ') \\quad \\Rightarrow \\quad Q = ' + B),
        step('Write the answer', ans),
      ],
    });
  },
});

// =====================================================================
// 8. Functions
// =====================================================================
topic({
  id: 'functions', area: 'pure', group: 'Algebra & functions', order: 80,
  name: 'Functions', blurb: 'Find inverse functions and evaluate composite functions.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['inverse', 3], ['composite', 2], ['range', 2]]);
    if (kind === 'range') {
      const a = int(r, -4, 4), b = int(r, -5, 5);
      const sq = a === 0 ? 'x^{2}' : a > 0 ? '(x - ' + a + ')^{2}' : '(x + ' + (-a) + ')^{2}';
      const expr = sq + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + (-b) : '');
      const fx = 'f(x) = ' + expr, f = x => (x - a) * (x - a) + b;
      return mk({
        prompt: 'The function $f$ is defined by $' + fx + '$ for all real $x$. State the range of $f$.',
        tex: fx, answerTex: 'f(x) \\ge ' + b + ' \\quad (\\text{or } [' + b + ', \\infty))', difficulty: 1,
        steps: [
          step('The expression is a square plus a constant', expr),
          step('A square is never negative', sq + ' \\ge 0 \\quad \\text{for every real } x'),
          step('So the minimum value of f(x) is ' + b + ', and it occurs at x = ' + a, 'f(x) \\ge ' + b),
          step('Write the range in interval notation', '[' + b + ', \\infty)'),
        ],
        solutionGraph: {
          type: 'plot', xmin: a - 4, xmax: a + 4, ymin: b - 2, ymax: b + 18, aria: 'Quadratic graph showing its minimum point', xlabel: 'x', ylabel: 'y',
          curves: [{ fn: f, cls: 1, label: 'y = ' + expr }],
          points: [{ x: a, y: b, cls: 2, label: 'minimum (' + a + ', ' + b + ')' }],
        },
      });
    }
    if (kind === 'inverse') {
      let a, b, c;
      do { a = int(r, 1, 4); b = int(r, -5, 5); c = nz(r, -3, 3); } while (b === a * c);
      const top = polyTex([[-c, 1], [b, 0]]), bot = linear(1, -a);
      return mk({
        prompt: 'Find the inverse function $f^{-1}(x)$, stating its domain.',
        tex: 'f(x) = \\frac{' + polyTex([[a, 1], [b, 0]]) + '}{' + linDen(-c) + '}', answerTex: 'f^{-1}(x) = \\frac{' + top + '}{' + bot + '}, \\quad x \\ne ' + a, difficulty: 2,
        steps: [
          step('Write y = f(x) and swap x and y', 'x = \\frac{' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y') + '}{' + linDen(-c).replace(/x/g, 'y') + '}'),
          step('Multiply through by the denominator', 'x(' + linDen(-c).replace(/x/g, 'y') + ') = ' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y')),
          step('Expand the bracket and collect the y terms', 'xy + ' + (c < 0 ? '-' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x = ' + (a === 1 ? '' : a) + 'y' + (b === 0 ? '' : (b < 0 ? ' - ' + (-b) : ' + ' + b)) + ' \\;\\Rightarrow\\; y(x - ' + a + ') = ' + top),
          step('Factorise y on the left', 'y(x - ' + a + ') = ' + top),
          step('Divide and replace y with f⁻¹(x)', 'f^{-1}(x) = \\frac{' + top + '}{' + bot + '}'),
        ],
      });
    }
    const a = pick(r, [-3, -2, 2, 3, 4]), b = int(r, -5, 5), c = int(r, -4, 4), k = int(r, -3, 4);
    const gk = k * k + c, fgk = a * gk + b;
    return mk({
      prompt: 'The functions $f$ and $g$ are defined for all real $x$. Find the value of $fg(' + k + ')$.',
      tex: 'f(x) = ' + linear(a, b) + ' \\qquad g(x) = ' + polyTex([[1, 2], [c, 0]]), answerTex: String(fgk), difficulty: 1,
      steps: [
        step('Work from the inside out: find g(' + k + ')', 'g(' + k + ') = (' + k + ')^{2} ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + ' = ' + gk),
        step('Substitute this value into f', 'f(' + gk + ') = ' + a + '(' + gk + ')' + (b < 0 ? ' - ' + (-b) : ' + ' + b)),
        step('Evaluate', String(fgk)),
      ],
    });
  },
});

// =====================================================================
// 8b. Graph transformations
// =====================================================================
topic({
  id: 'transformations', area: 'pure', group: 'Algebra & functions', order: 85,
  name: 'Graph transformations', blurb: 'Describe and apply translations, stretches and reflections of y = f(x).',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['translate', 3], ['stretch', 3], ['reflect', 2]]);
    const p = int(r, -4, 4), qv = int(r, -4, 4);
    if (kind === 'translate') {
      let a = 0, b = 0;
      while (a === 0) a = int(r, -4, 4);
      while (b === 0) b = int(r, -4, 4);
      const inside = a > 0 ? 'x - ' + a : 'x + ' + (-a);
      const outside = b > 0 ? ' + ' + b : ' - ' + (-b);
      const px = p + a, py = qv + b;
      const ans = '\\text{translation } \\begin{pmatrix} ' + a + ' \\\\ ' + b + ' \\end{pmatrix}; \\quad (' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')';
      return mk({
        prompt: 'The graph of $y = f(x)$ is transformed to the graph of $y = f(' + inside + ')' + outside + '$. Describe the two translations, and find the image of the point $(' + p + ', ' + qv + ')$ that lies on the graph of $y = f(x)$.',
        tex: 'y = f(' + inside + ')' + outside, answerTex: ans, difficulty: 2,
        steps: [
          step('A change inside the bracket affects the x-coordinates; a change outside affects the y-coordinates', 'y = f(' + inside + ')' + outside),
          step('Inside the bracket: f(x − a) is a horizontal translation', txt(a > 0 ? a + ' units to the right' : (-a) + ' units to the left')),
          step('Outside the function: adding b is a vertical translation', txt(b > 0 ? b + ' units up' : (-b) + ' units down')),
          step('Apply the translations to the coordinates', '(' + p + ', ' + qv + ') \\mapsto (' + p + (a > 0 ? ' + ' + a : ' - ' + (-a)) + ', ' + qv + (b > 0 ? ' + ' + b : ' - ' + (-b)) + ') = (' + px + ', ' + py + ')'),
        ],
      });
    }
    if (kind === 'stretch') {
      const a = pick(r, [2, 3, 4]), b = pick(r, [2, 3]);
      let k = 0; while (k === 0) k = int(r, -3, 3);
      const p0 = b * k, px = p0 / b, py = a * qv;
      const eq = 'y = ' + a + 'f(' + (b === 1 ? '' : b) + 'x)';
      const ans = '\\text{horizontal stretch, factor } \\frac{1}{' + b + '}, \\text{ parallel to the } x\\text{-axis}; \\quad \\text{vertical stretch, factor } ' + a + ', \\text{ parallel to the } y\\text{-axis}; \\quad (' + p0 + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')';
      return mk({
        prompt: 'The graph of $y = f(x)$ is transformed to the graph of $' + eq + '$. Describe fully the two stretches, and find the image of the point $(' + p0 + ', ' + qv + ')$ that lies on the graph of $y = f(x)$.',
        tex: eq, answerTex: ans, difficulty: 2,
        steps: [
          step('A multiplier of x inside the bracket is a horizontal stretch', 'y = f(bx) \\;\\Rightarrow\\; x \\mapsto \\frac{x}{b} \\quad \\Rightarrow \\quad \\text{factor } \\frac{1}{' + b + '}'),
          step('A multiplier outside the function is a vertical stretch', 'y = af(x) \\;\\Rightarrow\\; y \\mapsto ay \\quad \\Rightarrow \\quad \\text{factor } ' + a),
          step('Apply both stretches to the coordinates of the point', '(' + p0 + ', ' + qv + ') \\mapsto \\left(\\frac{' + p0 + '}{' + b + '}, ' + a + ' \\times ' + qv + '\\right) = (' + px + ', ' + py + ')'),
          step('State the full description', '\\text{Horizontal stretch factor } \\frac{1}{' + b + '}; \\quad \\text{vertical stretch factor } ' + a + '; \\quad (' + p0 + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')'),
        ],
      });
    }
    const inY = r() < 0.5, b = int(r, -5, 5);
    const outside = b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + (-b));
    const eq = 'y = ' + (inY ? 'f(-x)' : '-f(x)') + outside;
    const px = inY ? -p : p, py = (inY ? qv : -qv) + b;
    const refl = inY ? '\\text{reflection in the } y\\text{-axis}' : '\\text{reflection in the } x\\text{-axis}';
    const trans = b === 0 ? '' : ' \\text{ followed by a translation of } ' + Math.abs(b) + ' \\text{ unit' + (Math.abs(b) === 1 ? '' : 's') + ' ' + (b > 0 ? 'up' : 'down') + '}';
    const ans = refl + trans + '; \\quad (' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')';
    return mk({
      prompt: 'The graph of $y = f(x)$ is transformed to the graph of $' + eq + '$. Describe fully the transformation(s), and find the image of the point $(' + p + ', ' + qv + ')$ that lies on the graph of $y = f(x)$.',
      tex: eq, answerTex: ans, difficulty: 2,
      steps: [
        inY ? step('The x has changed sign inside the function, so reflect in the y-axis', 'y = f(-x): \\quad (' + p + ', ' + qv + ') \\mapsto (' + (-p) + ', ' + qv + ')') : step('The whole function has changed sign, so reflect in the x-axis', 'y = -f(x): \\quad (' + p + ', ' + qv + ') \\mapsto (' + p + ', ' + (-qv) + ')'),
        ...(b === 0 ? [] : [step('The constant outside the function translates the graph vertically', 'y \\mapsto y ' + (b > 0 ? '+ ' + b : '- ' + (-b)) + ' \\quad \\Rightarrow \\quad \\text{' + Math.abs(b) + ' unit' + (Math.abs(b) === 1 ? '' : 's') + ' ' + (b > 0 ? 'up' : 'down') + '}')]),
        step('Apply the transformations to the coordinates', '(' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')'),
      ],
    });
  },
});

// =====================================================================
// 9. Proof
// =====================================================================
topic({
  id: 'proof', area: 'pure', group: 'Algebra & functions', order: 90,
  name: 'Proof', blurb: 'Algebraic proof, proof by exhaustion and disproof by counterexample.',
  gen(seed) {
    const r = rng(seed);
    const pool = [
      {
        prompt: 'Prove that the sum of any two odd numbers is even.', difficulty: 2,
        answerTex: '2(m + n + 1) \\text{ is even}',
        steps: [step('Let the two odd numbers be', '2m + 1 \\quad \\text{and} \\quad 2n + 1, \\qquad m, n \\in \\mathbb{Z}'),
          step('Add them', '(2m + 1) + (2n + 1) = 2m + 2n + 2 = 2(m + n + 1)'),
          step('This is 2 times an integer, so it is even', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Prove that the sum of any three consecutive integers is divisible by 3.', difficulty: 2,
        answerTex: '3(n + 1) \\text{ is a multiple of } 3',
        steps: [step('Let the integers be', 'n, \\quad n + 1, \\quad n + 2'),
          step('Add them', 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)'),
          step('This is a multiple of 3', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Prove that for every integer n, the expression n² + n is even.', difficulty: 2,
        answerTex: 'n(n + 1) \\text{ is even}',
        steps: [step('Factorise', 'n^{2} + n = n(n + 1)'),
          step('n and n + 1 are consecutive integers, so one of them is even', '\\text{even} \\times \\text{integer} = \\text{even}'),
          step('Therefore n² + n is always even', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Disprove the statement: "If x² > 9 then x > 3".', difficulty: 1,
        answerTex: 'x = -4 \\text{ is a counterexample}',
        steps: [step('A single counterexample is enough', '\\text{Try a negative value of } x.'),
          step('Take x = -4', 'x^{2} = (-4)^{2} = 16 > 9'),
          step('But x is not greater than 3', '-4 < 3 \\quad \\Rightarrow \\quad \\text{the statement is false.}')],
      },
      {
        prompt: 'Prove that for all real values of x, (x + 1)² ≥ 2x.', difficulty: 2,
        answerTex: 'x^{2} + 1 > 0 \\text{ for all real } x',
        steps: [step('Consider the difference between the two sides', '(x + 1)^{2} - 2x = x^{2} + 2x + 1 - 2x = x^{2} + 1'),
          step('A square is never negative, so x² ≥ 0', 'x^{2} + 1 \\ge 1 > 0'),
          step('The difference is positive, so (x + 1)² > 2x', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Prove that the product of any two odd numbers is odd.', difficulty: 2,
        answerTex: '2(2mn + m + n) + 1 \\text{ is odd}',
        steps: [step('Let the odd numbers be', '2m + 1 \\quad \\text{and} \\quad 2n + 1'),
          step('Multiply', '(2m + 1)(2n + 1) = 4mn + 2m + 2n + 1 = 2(2mn + m + n) + 1'),
          step('This has the form 2k + 1 with k an integer, so it is odd', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Prove by contradiction that √2 is irrational.', difficulty: 3,
        answerTex: '\\text{Contradiction: } p \\text{ and } q \\text{ cannot both be even}',
        steps: [step('Assume √2 is rational', '\\sqrt{2} = \\frac{p}{q}, \\quad p, q \\in \\mathbb{Z}, \\; q \\ne 0, \\; \\gcd(p, q) = 1'),
          step('Square both sides and rearrange', '2q^{2} = p^{2}'),
          step('p² is even, so p is even. Write p = 2k', '2q^{2} = 4k^{2} \\;\\Rightarrow\\; q^{2} = 2k^{2}'),
          step('q² is even, so q is even, but p and q share a factor of 2', '\\text{This contradicts } \\gcd(p, q) = 1.'),
          step('Therefore √2 is irrational', '\\text{Q.E.D.}')],
      },
      {
        prompt: 'Prove by exhaustion that every even number from 10 to 20 can be written as the sum of two prime numbers.', difficulty: 2,
        answerTex: '\\text{All six even numbers have been checked}',
        steps: [step('List and check each even number', '10 = 3 + 7, \\quad 12 = 5 + 7, \\quad 14 = 3 + 11'),
          step('', '16 = 3 + 13, \\quad 18 = 5 + 13, \\quad 20 = 3 + 17'),
          step('Each is a sum of two primes, so the statement is proved', '\\text{Q.E.D.}')],
      },
    ];
    const it = pick(r, pool);
    return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps, difficulty: it.difficulty });
  },
});

// =====================================================================
// 10. Straight lines
// =====================================================================
topic({
  id: 'straight-lines', area: 'pure', group: 'Coordinate geometry', order: 10,
  name: 'Straight lines', blurb: 'Find equations of lines, gradients and points of intersection.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['through', 3], ['intersect', 2]]);
    if (kind === 'through') {
      const m = pick(r, [-3, -2, -1, 1, 2, 3, 4]), c = int(r, -6, 6), x1 = int(r, -4, 1), d = int(r, 2, 4);
      const x2 = x1 + d, y1 = m * x1 + c, y2 = m * x2 + c;
      const eq = 'y = ' + polyTex([[m, 1], [c, 0]]);
      return mk({
        prompt: 'Find the equation of the straight line through the two points, in the form $y = mx + c$.',
        tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: eq, difficulty: 1,
        steps: [
          step('Find the gradient', 'm = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{' + y2 + (y1 < 0 ? ' + ' + (-y1) : ' - ' + y1) + '}{' + x2 + (x1 < 0 ? ' + ' + (-x1) : ' - ' + x1) + '} = \\frac{' + (y2 - y1) + '}{' + d + '} = ' + m),
          step('Use y − y₁ = m(x − x₁)', 'y' + (y1 === 0 ? '' : (y1 < 0 ? ' + ' + (-y1) : ' - ' + y1)) + ' = ' + (m === 1 ? '' : m === -1 ? '-' : m) + (x1 === 0 ? 'x' : '(x ' + (x1 < 0 ? '+ ' + (-x1) : '- ' + x1) + ')')),
          step('Expand and rearrange', eq),
        ],
        solutionGraph: {
          type: 'plot', xmin: Math.min(x1, x2) - 2, xmax: Math.max(x1, x2) + 2, ymin: Math.min(y1, y2) - Math.abs(m) * 2 - 3, ymax: Math.max(y1, y2) + Math.abs(m) * 2 + 3, aria: 'Straight line through two points',
          curves: [{ fn: x => m * x + c, cls: 1, label: eq }],
          points: [{ x: x1, y: y1, cls: 2, label: 'P(' + x1 + ', ' + y1 + ')' }, { x: x2, y: y2, cls: 2, label: 'Q(' + x2 + ', ' + y2 + ')' }],
        },
      });
    }
    const m1 = pick(r, [-3, -2, -1, 1, 2, 3]), m2 = pick(r, [-3, -2, -1, 0, 1, 2, 3]); if (m1 === m2) return this.gen(seed + 17);
    const p = int(r, -4, 4), qv = int(r, -4, 4), c1 = qv - m1 * p, c2 = qv - m2 * p;
    const l1 = polyTex([[m1, 1], [c1, 0]]), l2 = polyTex([[m2, 1], [c2, 0]]);
    return mk({
      prompt: 'Find the coordinates of the point where the two lines intersect.',
      tex: 'y = ' + l1 + ' \\qquad y = ' + l2, answerTex: '(' + p + ', ' + qv + ')', difficulty: 1,
      steps: [
        step('Set the two expressions for y equal', l1 + ' = ' + l2),
        step('Collect the x terms and the numbers', ((m1 - m2) === 1 ? '' : (m1 - m2) === -1 ? '-' : (m1 - m2)) + 'x = ' + (c2 - c1)),
        step('Solve for x', 'x = \\frac{' + (c2 - c1) + '}{' + (m1 - m2) + '} = ' + p),
        step('Substitute back to find y', 'y = ' + l1 + ' = ' + qv),
      ],
      solutionGraph: {
        type: 'plot', xmin: p - 5, xmax: p + 5, ymin: qv - 7, ymax: qv + 7, aria: 'Two intersecting lines',
        curves: [{ fn: x => m1 * x + c1, cls: 1, label: 'y = ' + l1 }, { fn: x => m2 * x + c2, cls: 2, label: 'y = ' + l2 }],
        points: [{ x: p, y: qv, cls: 3, label: '(' + p + ', ' + qv + ')' }],
      },
    });
  },
});

// =====================================================================
// 11. Circles
// =====================================================================
topic({
  id: 'circles', area: 'pure', group: 'Coordinate geometry', order: 20,
  name: 'Circles', blurb: 'Complete the square for circle equations and use diameters.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['centre', 3], ['diameter', 2]]);
    const a = int(r, -4, 4), b = int(r, -4, 4);
    if (kind === 'centre') {
      const rad = int(r, 2, 6), D = -2 * a, E = -2 * b, F = a * a + b * b - rad * rad;
      return mk({
        prompt: 'Find the centre and the radius of the circle.',
        tex: polyCircleTex(D, E, F) + ' = 0', answerTex: '\\text{centre } (' + a + ', ' + b + '), \\quad \\text{radius } ' + rad, difficulty: 2,
        steps: [
          step('Group the x terms and the y terms', '(x^{2}' + (D === 0 ? '' : (D > 0 ? ' + ' : ' - ') + (Math.abs(D) === 1 ? '' : Math.abs(D)) + 'x') + ') + (y^{2}' + (E === 0 ? '' : (E > 0 ? ' + ' : ' - ') + (Math.abs(E) === 1 ? '' : Math.abs(E)) + 'y') + ') = ' + (-F)),
          step('Complete the square in each bracket', linFactor(a) + '^{2}' + (a === 0 ? '' : ' - ' + (a * a)) + ' + ' + linFactor(b, 'y') + '^{2}' + (b === 0 ? '' : ' - ' + (b * b)) + ' = ' + (-F)),
          step('Rearrange', linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + (rad * rad)),
          step('Compare with (x − h)² + (y − k)² = r²', '\\text{centre } (' + a + ', ' + b + '), \\quad r = \\sqrt{' + (rad * rad) + '} = ' + rad),
        ],
        solutionGraph: {
          type: 'plot', xmin: a - rad - 1.5, xmax: a + rad + 1.5, ymin: b - rad - 1.5, ymax: b + rad + 1.5, aria: 'Circle with its centre marked', xlabel: 'x', ylabel: 'y',
          circles: [{ x: a, y: b, r: rad, cls: 1 }], points: [{ x: a, y: b, cls: 2, label: 'centre (' + a + ', ' + b + ')' }], curves: [],
          shaded: [],
        },
      });
    }
    const u = pick(r, [1, 2, 3]), v = pick(r, [1, 2, 3, 4]);
    const x1 = a - u, y1 = b - v, x2 = a + u, y2 = b + v, r2 = u * u + v * v;
    const eq = linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + r2;
    return mk({
      prompt: 'The points P and Q are the ends of a diameter of a circle. Find the equation of the circle in the form $(x - a)^{2} + (y - b)^{2} = r^{2}$.',
      tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: eq, difficulty: 2,
      steps: [
        step('The centre is the midpoint of PQ', '\\left(\\frac{' + x1 + (x2 < 0 ? ' - ' + (-x2) : ' + ' + x2) + '}{2}, \\frac{' + y1 + (y2 < 0 ? ' - ' + (-y2) : ' + ' + y2) + '}{2}\\right) = (' + a + ', ' + b + ')'),
        step('Find the diameter squared using the distance formula', 'PQ^{2} = (' + x2 + (x1 < 0 ? ' + ' + (-x1) : ' - ' + x1) + ')^{2} + (' + y2 + (y1 < 0 ? ' + ' + (-y1) : ' - ' + y1) + ')^{2} = ' + (4 * r2)),
        step('The radius is half the diameter, so r² = PQ² ÷ 4', 'r^{2} = \\frac{' + (4 * r2) + '}{4} = ' + r2),
        step('Write the equation', eq),
      ],
      solutionGraph: {
        type: 'plot', xmin: a - Math.sqrt(r2) - 1.5, xmax: a + Math.sqrt(r2) + 1.5, ymin: b - Math.sqrt(r2) - 1.5, ymax: b + Math.sqrt(r2) + 1.5, aria: 'Circle with diameter PQ', curves: [],
        circles: [{ x: a, y: b, r: Math.sqrt(r2), cls: 1 }], segments: [{ x1, y1, x2, y2, cls: 2, dash: true }],
        points: [{ x: a, y: b, cls: 3, label: 'centre' }, { x: x1, y: y1, cls: 2, label: 'P' }, { x: x2, y: y2, cls: 2, label: 'Q' }],
      },
    });
  },
});

// =====================================================================
// 12. Parametric equations
// =====================================================================
topic({
  id: 'parametric', area: 'pure', group: 'Coordinate geometry', order: 30,
  name: 'Parametric equations', blurb: 'Convert parametric curves into Cartesian equations.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['poly', 3], ['trig', 2]]);
    if (kind === 'poly') {
      const p = pick(r, [2, 3, 4]), qv = pick(r, [1, 2, 3, 4, 5]), k = rat(qv, p * p);
      const ans = 'y = ' + monoRat(k, 2);
      return mk({
        prompt: 'Find the Cartesian equation of the curve in the form $y = f(x)$.',
        tex: 'x = ' + p + 't, \\qquad y = ' + qv + 't^{2}', answerTex: ans, difficulty: 1,
        steps: [
          step('Make t the subject of the first equation', 't = \\frac{x}{' + p + '}'),
          step('Substitute into the second equation', 'y = ' + qv + '\\left(\\frac{x}{' + p + '}\\right)^{2}'),
          step('Simplify', ans),
        ],
        solutionGraph: { type: 'plot', xmin: -4, xmax: 4, ymin: -1, ymax: Math.max(4, ratVal(k) * 16 * 1.1), aria: 'Quadratic curve', curves: [{ fn: x => ratVal(k) * x * x, cls: 1, label: ans }] },
      });
    }
    const a = int(r, 2, 5), b = int(r, 2, 5);
    const eq = '\\frac{x^{2}}{' + (a * a) + '} + \\frac{y^{2}}{' + (b * b) + '} = 1';
    return mk({
      prompt: 'Find the Cartesian equation of the curve.',
      tex: 'x = ' + a + '\\cos t, \\qquad y = ' + b + '\\sin t', answerTex: eq, difficulty: 1,
      steps: [
        step('Rearrange each equation', '\\cos t = \\frac{x}{' + a + '}, \\qquad \\sin t = \\frac{y}{' + b + '}'),
        step('Use the identity cos²t + sin²t = 1', '\\left(\\frac{x}{' + a + '}\\right)^{2} + \\left(\\frac{y}{' + b + '}\\right)^{2} = 1'),
        step('Clear the denominators', eq),
      ],
      solutionGraph: { type: 'plot', xmin: -a - 1, xmax: a + 1, ymin: -b - 1, ymax: b + 1, aria: 'Ellipse', curves: [], ellipses: [{ x: 0, y: 0, rx: a, ry: b }] },
    });
  },
});

// =====================================================================
// 13. Arithmetic sequences
// =====================================================================
topic({
  id: 'arithmetic', area: 'pure', group: 'Sequences & series', order: 10,
  name: 'Arithmetic sequences', blurb: 'Use the nth term and sum formulas for arithmetic sequences.',
  gen(seed) {
    const r = rng(seed), n1 = int(r, 4, 6), gap = int(r, 6, 8), n2 = n1 + gap, N = 20;
    const a = int(r, -6, 10), d = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5]);
    const U = a + (n1 - 1) * d, V = a + (n2 - 1) * d, S = N / 2 * (2 * a + (N - 1) * d);
    return mk({
      prompt: 'In an arithmetic sequence, the ' + ordinal(n1) + ' term is ' + U + ' and the ' + ordinal(n2) + ' term is ' + V + '. Find the sum of the first ' + N + ' terms.',
      tex: '', answerTex: 'S_{' + N + '} = ' + S, difficulty: 2,
      steps: [
        step('Use the nth term formula uₙ = a + (n − 1)d', 'a + ' + (n1 - 1) + 'd = ' + U + ' \\qquad (1)'),
        step('', 'a + ' + (n2 - 1) + 'd = ' + V + ' \\qquad (2)'),
        step('Subtract (1) from (2)', (gap) + 'd = ' + (V - U) + ' \\;\\Rightarrow\\; d = ' + d),
        step('Substitute d into (1) to find a', 'a + ' + (n1 - 1) + '(' + d + ') = ' + U + ' \\;\\Rightarrow\\; a = ' + a),
        step('Use the sum formula Sₙ = n/2 [2a + (n − 1)d]', 'S_{' + N + '} = \\frac{' + N + '}{2}\\left[2(' + a + ') + ' + (N - 1) + '(' + d + ')\\right] = ' + S),
      ],
    });
  },
});

// =====================================================================
// 14. Geometric sequences
// =====================================================================
topic({
  id: 'geometric', area: 'pure', group: 'Sequences & series', order: 20,
  name: 'Geometric sequences', blurb: 'Find common ratios, terms and sums to infinity.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['infinity', 3], ['terms', 2]]);
    if (kind === 'infinity') {
      const a = int(r, 2, 12), rr = pick(r, [[1, 2], [2, 3], [1, 3], [3, 4], [-1, 2], [-2, 3], [1, 4], [-1, 4]]);
      const ratio = rat(rr[0], rr[1]), S = rat(a * ratio.d, ratio.d - ratio.n);
      return mk({
        prompt: 'A geometric series has first term $a$ and common ratio $r$. Find the sum to infinity.',
        tex: 'a = ' + a + ', \\qquad r = ' + ratTex(ratio), answerTex: 'S_{\\infty} = ' + ratTex(S), difficulty: 1,
        steps: [
          step('The sum to infinity exists because |r| < 1', 'S_{\\infty} = \\frac{a}{1 - r}'),
          step('Substitute a and r', 'S_{\\infty} = \\frac{' + a + '}{' + (ratio.n < 0 ? '1 + ' + ratTex(rat(-ratio.n, ratio.d)) : '1 - ' + ratTex(ratio).replace(/^(-?)1$/, '$1')) + '}'),
          step('Simplify the denominator', (ratio.n < 0 ? '1 + ' + ratTex(rat(-ratio.n, ratio.d)) : '1 - ' + ratTex(ratio)) + ' = \\frac{' + (ratio.d - ratio.n) + '}{' + ratio.d + '}'),
          step('', 'S_{\\infty} = ' + a + ' \\times \\frac{' + ratio.d + '}{' + (ratio.d - ratio.n) + '} = ' + ratTex(S) + ' \\approx ' + fmt(ratVal(S), 3)),
        ],
      });
    }
    const ratio = pick(r, [2, 3]), a = int(r, 2, 6), u2 = a * ratio, u5 = a * Math.pow(ratio, 4);
    return mk({
      prompt: 'The second term of a geometric sequence is ' + u2 + ' and the fifth term is ' + u5 + '. Find the first term and the common ratio.',
      tex: '', answerTex: 'a = ' + a + ', \\quad r = ' + ratio, difficulty: 2,
      steps: [
        step('Write both terms using uₙ = arⁿ⁻¹', 'ar = ' + u2 + ' \\qquad ar^{4} = ' + u5),
        step('Divide the second equation by the first', 'r^{3} = \\frac{' + u5 + '}{' + u2 + '} = ' + Math.pow(ratio, 3)),
        step('Take cube roots', 'r = ' + ratio),
        step('Substitute back into ar = ' + u2, 'a = \\frac{' + u2 + '}{' + ratio + '} = ' + a),
      ],
    });
  },
});

// =====================================================================
// 15. Trigonometric equations
// =====================================================================
topic({
  id: 'trig-equations', area: 'pure', group: 'Trigonometry', order: 10,
  name: 'Trig equations', blurb: 'Solve sin, cos and tan equations over a full turn.',
  gen(seed) {
    const r = rng(seed);
    const opts = [
      { fn: 'sin', v: '\\frac{1}{2}', bases: [30, 150], period: 360 }, { fn: 'sin', v: '-\\frac{1}{2}', bases: [210, 330], period: 360 },
      { fn: 'sin', v: '\\frac{\\sqrt{2}}{2}', bases: [45, 135], period: 360 }, { fn: 'sin', v: '-\\frac{\\sqrt{2}}{2}', bases: [225, 315], period: 360 },
      { fn: 'sin', v: '\\frac{\\sqrt{3}}{2}', bases: [60, 120], period: 360 }, { fn: 'sin', v: '-\\frac{\\sqrt{3}}{2}', bases: [240, 300], period: 360 },
      { fn: 'cos', v: '\\frac{1}{2}', bases: [60, 300], period: 360 }, { fn: 'cos', v: '-\\frac{1}{2}', bases: [120, 240], period: 360 },
      { fn: 'cos', v: '\\frac{\\sqrt{2}}{2}', bases: [45, 315], period: 360 }, { fn: 'cos', v: '-\\frac{\\sqrt{2}}{2}', bases: [135, 225], period: 360 },
      { fn: 'cos', v: '\\frac{\\sqrt{3}}{2}', bases: [30, 330], period: 360 }, { fn: 'cos', v: '-\\frac{\\sqrt{3}}{2}', bases: [150, 210], period: 360 },
      { fn: 'tan', v: '1', bases: [45], period: 180 }, { fn: 'tan', v: '-1', bases: [135], period: 180 },
      { fn: 'tan', v: '\\sqrt{3}', bases: [60], period: 180 }, { fn: 'tan', v: '-\\sqrt{3}', bases: [120], period: 180 },
      { fn: 'tan', v: '\\frac{1}{\\sqrt{3}}', bases: [30], period: 180 }, { fn: 'tan', v: '-\\frac{1}{\\sqrt{3}}', bases: [150], period: 180 },
    ];
    const o = pick(r, opts), k = pick(r, [1, 2]), maxTheta = 360 * k;
    const thetas = [];
    o.bases.forEach(b => { for (let th = b; th <= maxTheta; th += o.period) thetas.push(th); });
    const uniqTheta = [...new Set(thetas)].sort((a, b) => a - b);
    const xs = [...new Set(uniqTheta.map(th => th / k))].sort((a, b) => a - b);
    const arg = k === 1 ? 'x' : k + 'x', thetaArg = k === 1 ? 'x' : k + 'x';
    const solList = xs.map(v => degree(v)).join(', ');
    const thetaList = uniqTheta.map(v => v + '^\\circ').join(', ');
    return mk({
      prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$.',
      tex: '\\' + o.fn + ' ' + arg + ' = ' + o.v, answerTex: 'x = ' + solList, difficulty: 2,
      steps: [
        step('Let θ = ' + thetaArg, '\\' + o.fn + ' \\theta = ' + o.v + ', \\qquad 0^\\circ \\le \\theta \\le ' + maxTheta + '^\\circ'),
        step('Write down the first solutions for θ', o.bases.map(b => '\\theta = ' + b + '^\\circ').join(' \\quad \\text{or} \\quad ')),
        step('Add multiples of ' + o.period + '^\\circ to find every θ in range', '\\theta = ' + thetaList),
        k === 1 ? step('The argument is already x', 'x = ' + solList) : step('Divide by ' + k + ' to find x', 'x = ' + solList),
      ],
    });
  },
});

// =====================================================================
// 16. Trigonometric identities
// =====================================================================
topic({
  id: 'trig-identities', area: 'pure', group: 'Trigonometry', order: 20,
  name: 'Trig identities', blurb: 'Use sin²θ + cos²θ = 1 and double-angle formulas.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['double', 3], ['simplify', 2]]);
    if (kind === 'double') {
      const tr = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [9, 40, 41]]);
      const opp = tr[0], adj = tr[1], hyp = tr[2], askSin = r() < 0.55;
      if (askSin) {
        const ans = rat(2 * opp * adj, hyp * hyp);
        return mk({
          prompt: 'Given that $\\theta$ is acute and $\\sin\\theta = ' + ratTex(rat(opp, hyp)) + '$, find the exact value of $\\sin 2\\theta$.',
          tex: '', answerTex: ratTex(ans), difficulty: 2,
          steps: [
            step('Find cos θ using a right-angled triangle or sin²θ + cos²θ = 1', '\\cos\\theta = \\sqrt{1 - \\left(\\frac{' + opp + '}{' + hyp + '}\\right)^{2}} = \\frac{' + adj + '}{' + hyp + '} \\quad (\\text{positive since } \\theta \\text{ is acute})'),
            step('Use the double-angle formula', '\\sin 2\\theta = 2\\sin\\theta\\cos\\theta'),
            step('Substitute', '\\sin 2\\theta = 2 \\times \\frac{' + opp + '}{' + hyp + '} \\times \\frac{' + adj + '}{' + hyp + '} = \\frac{' + (2 * opp * adj) + '}{' + (hyp * hyp) + '} = ' + ratTex(ans)),
          ],
        });
      }
      const ans = rat(adj * adj - opp * opp, hyp * hyp);
      return mk({
        prompt: 'Given that $\\theta$ is acute and $\\sin\\theta = ' + ratTex(rat(opp, hyp)) + '$, find the exact value of $\\cos 2\\theta$.',
        tex: '', answerTex: ratTex(ans), difficulty: 2,
        steps: [
          step('Find cos θ from a right-angled triangle', '\\cos\\theta = \\frac{' + adj + '}{' + hyp + '}'),
          step('Use cos 2θ = cos²θ − sin²θ', '\\cos 2\\theta = \\left(\\frac{' + adj + '}{' + hyp + '}\\right)^{2} - \\left(\\frac{' + opp + '}{' + hyp + '}\\right)^{2}'),
          step('Simplify', '\\frac{' + (adj * adj) + ' - ' + (opp * opp) + '}{' + (hyp * hyp) + '} = ' + ratTex(ans)),
        ],
      });
    }
    const pool = [
      { lead: 'Expand the square', tex: '(\\sin\\theta + \\cos\\theta)^{2}', ans: '1 + \\sin 2\\theta', steps: ['\\sin^{2}\\theta + 2\\sin\\theta\\cos\\theta + \\cos^{2}\\theta', '= (\\sin^{2}\\theta + \\cos^{2}\\theta) + 2\\sin\\theta\\cos\\theta', '= 1 + \\sin 2\\theta'] },
      { lead: 'Use sin²θ + cos²θ = 1', tex: '\\frac{1 - \\cos^{2}\\theta}{\\sin\\theta}', ans: '\\sin\\theta', steps: ['1 - \\cos^{2}\\theta = \\sin^{2}\\theta', '\\frac{\\sin^{2}\\theta}{\\sin\\theta} = \\sin\\theta'] },
      { lead: 'Use cos 2θ = cos²θ − sin²θ', tex: '\\frac{\\cos 2\\theta}{\\cos\\theta - \\sin\\theta}', ans: '\\cos\\theta + \\sin\\theta', steps: ['\\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta', '= (\\cos\\theta - \\sin\\theta)(\\cos\\theta + \\sin\\theta)', '\\text{Cancel } (\\cos\\theta - \\sin\\theta): \\quad \\cos\\theta + \\sin\\theta'] },
      { lead: 'Difference of two squares', tex: '(1 - \\cos\\theta)(1 + \\cos\\theta)', ans: '\\sin^{2}\\theta', steps: ['\\text{Difference of two squares: } 1 - \\cos^{2}\\theta', '= \\sin^{2}\\theta'] },
    ];
    const it = pick(r, pool);
    return mk({
      prompt: 'Simplify the expression.', tex: it.tex, answerTex: it.ans, difficulty: 1,
      steps: it.steps.map((s, i) => step(i === 0 ? it.lead : '', s)),
    });
  },
});

// =====================================================================
// 17. R-form (harmonic form)
// =====================================================================
topic({
  id: 'r-form', area: 'pure', group: 'Trigonometry', order: 30,
  name: 'R-form', blurb: 'Write a sin x + b cos x in the form R sin(x + α).',
  gen(seed) {
    const r = rng(seed), tr = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [9, 40, 41]]);
    const a = tr[0], b = tr[1], R = tr[2], alpha = Math.atan(b / a) * 180 / Math.PI, alphaS = fixed(alpha, 1);
    const ans = R + '\\sin(x + ' + alphaS + '^\\circ)';
    return mk({
      prompt: 'Express $' + a + '\\sin x + ' + b + '\\cos x$ in the form $R\\sin(x + \\alpha)$, where $R > 0$ and $0^\\circ < \\alpha < 90^\\circ$. Give $\\alpha$ to 1 decimal place.',
      tex: '', answerTex: ans, difficulty: 2,
      steps: [
        step('Expand R sin(x + α) using the addition formula', 'R\\sin(x + \\alpha) = R\\cos\\alpha\\,\\sin x + R\\sin\\alpha\\,\\cos x'),
        step('Compare coefficients', 'R\\cos\\alpha = ' + a + ' \\qquad R\\sin\\alpha = ' + b),
        step('Square and add to find R', 'R^{2} = ' + a + '^{2} + ' + b + '^{2} = ' + (a * a + b * b) + ' \\;\\Rightarrow\\; R = ' + R),
        step('Divide the two equations to find tan α', '\\tan\\alpha = \\frac{' + b + '}{' + a + '} \\;\\Rightarrow\\; \\alpha = \\arctan\\left(\\frac{' + b + '}{' + a + '}\\right) = ' + alphaS + '^\\circ'),
        step('Write the expression', a + '\\sin x + ' + b + '\\cos x = ' + ans),
      ],
    });
  },
});

// =====================================================================
// 18. Radians, arcs and sectors
// =====================================================================
topic({
  id: 'radians-sectors', area: 'pure', group: 'Trigonometry', order: 40,
  name: 'Arcs & sectors', blurb: 'Use radian measure for arc length, sector and segment area.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['sector', 3], ['segment', 2]]);
    const rad = int(r, 3, 12);
    if (kind === 'sector') {
      const ang = pick(r, [[1, 3], [2, 3], [1, 4], [3, 4], [5, 6], [5, 4], [7, 6], [1, 6]]);
      const theta = rat(ang[0], ang[1]), arc = rat(rad * ang[0], ang[1]), area = rat(rad * rad * ang[0], 2 * ang[1]);
      return mk({
        prompt: 'A sector of a circle of radius ' + rad + ' cm has angle $\\theta$ radians. Find the arc length and the area of the sector. Give exact answers in terms of $\\pi$.',
        tex: '\\theta = ' + piRat(theta), answerTex: '\\text{arc} = ' + piRat(arc) + '\\text{ cm}, \\quad \\text{area} = ' + piRat(area) + '\\text{ cm}^{2}', difficulty: 1,
        steps: [
          step('Arc length: s = rθ', 's = ' + rad + ' \\times ' + piRat(theta) + ' = ' + piRat(arc) + '\\text{ cm}'),
          step('Sector area: A = ½r²θ', 'A = \\frac{1}{2} \\times ' + rad + '^{2} \\times ' + piRat(theta)),
          step('Simplify', 'A = ' + piRat(area) + '\\text{ cm}^{2}'),
        ],
      });
    }
    const ang = pick(r, [[1, 3], [1, 2], [2, 3]]), theta = rat(ang[0], ang[1]);
    const sector = rat(rad * rad * ang[0], 2 * ang[1]);
    const isRoot3 = !(ang[0] === 1 && ang[1] === 2);
    const tri = isRoot3 ? rat(rad * rad, 4) : rat(rad * rad, 2);
    const triFinal = isRoot3 ? ((tri.n === 1 && tri.d === 1 ? '' : ratTex(tri)) + '\\sqrt{3}') : ratTex(tri);
    const ans = piRat(sector) + ' - ' + triFinal;
    return mk({
      prompt: 'The minor sector of a circle of radius ' + rad + ' cm has angle $\\theta$ radians. Find the exact area of the minor segment cut off by the chord.',
      tex: '\\theta = ' + piRat(theta), answerTex: ans + '\\text{ cm}^{2}', difficulty: 2,
      steps: [
        step('Area of the sector: ½r²θ', '\\frac{1}{2} \\times ' + rad + '^{2} \\times ' + piRat(theta) + ' = ' + piRat(sector)),
        step('Area of the triangle: ½r² sin θ', isRoot3 ? '\\frac{1}{2} \\times ' + rad + '^{2} \\times \\frac{\\sqrt{3}}{2} = ' + triFinal : '\\frac{1}{2} \\times ' + rad + '^{2} \\times 1 = ' + triFinal),
        step('Subtract the triangle from the sector', '\\text{segment} = ' + ans + '\\text{ cm}^{2}'),
      ],
    });
  },
});

// =====================================================================
// 19. Logarithms
// =====================================================================
topic({
  id: 'logarithms', area: 'pure', group: 'Exponentials & logarithms', order: 10,
  name: 'Logarithms', blurb: 'Solve log equations and apply the laws of logarithms.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['equation', 3], ['laws', 1]]);
    if (kind === 'equation') {
      const cases = [{ b: 2, q: 2, s: 4, t: -1 }, { b: 2, q: 3, s: 4, t: -2 }, { b: 2, q: 4, s: 8, t: -2 }, { b: 3, q: 2, s: 9, t: -1 }, { b: 3, q: 3, s: 9, t: -3 }, { b: 2, q: 3, s: 8, t: -1 }];
      const c = pick(r, cases), k = c.s + c.t, M = c.s * -c.t;
      return mk({
        prompt: 'Solve the equation.', tex: '\\log_{' + c.b + '} x + \\log_{' + c.b + '}(x - ' + k + ') = ' + c.q,
        answerTex: 'x = ' + c.s, difficulty: 2,
        steps: [
          step('Combine the logs using the product law', '\\log_{' + c.b + '}\\left[x(x - ' + k + ')\\right] = ' + c.q),
          step('Write as a power', 'x(x - ' + k + ') = ' + c.b + '^{' + c.q + '} = ' + M),
          step('Expand and rearrange', polyTex([[1, 2], [-k, 1], [-M, 0]]) + ' = 0'),
          step('Factorise', linFactor(c.s) + linFactor(c.t) + ' = 0'),
          step('Solve and check the domain', 'x = ' + c.s + ' \\text{ or } x = ' + c.t + '; \\quad x = ' + c.t + ' \\text{ is rejected since } x > ' + k),
          step('Answer', 'x = ' + c.s),
        ],
      });
    }
    const p = int(r, 1, 4), qv = int(r, 1, 4), plus = r() < 0.6, val = 2 * p + (plus ? qv : qv);
    const expr = plus ? '\\log_{a}(x^{2}y)' : '\\log_{a}\\left(\\frac{x^{2}}{y}\\right)', ans = plus ? 2 * p + qv : 2 * p - qv;
    return mk({
      prompt: 'Given that $\\log_{a} x = ' + p + '$ and $\\log_{a} y = ' + qv + '$, find the value of $' + expr + '$.',
      tex: '', answerTex: String(ans), difficulty: 1,
      steps: [
        step('Use the laws of logarithms', plus ? '\\log_{a}(x^{2}y) = \\log_{a}(x^{2}) + \\log_{a} y' : '\\log_{a}\\left(\\frac{x^{2}}{y}\\right) = \\log_{a}(x^{2}) - \\log_{a} y'),
        step('Use the power law', '= 2\\log_{a} x ' + (plus ? '+ ' : '- ') + '\\log_{a} y'),
        step('Substitute the given values', '= 2(' + p + ') ' + (plus ? '+ ' : '- ') + qv + ' = ' + ans),
      ],
    });
  },
});

// =====================================================================
// 20. Exponential modelling
// =====================================================================
topic({
  id: 'exp-modelling', area: 'pure', group: 'Exponentials & logarithms', order: 20,
  name: 'Exponential modelling', blurb: 'Find growth and decay constants from an exponential model.',
  gen(seed) {
    const r = rng(seed), decay = r() < 0.45, tUnit = decay ? 'years' : 'hours';
    let A, t1, mult, N1;
    do {
      A = pick(r, [100, 200, 500, 1000, 2000, 5000]); t1 = int(r, 2, 6);
      mult = decay ? pick(r, [0.5, 0.25, 0.4, 0.75, 0.2, 0.8, 0.6]) : pick(r, [2, 3, 4, 1.5, 2.5]);
      N1 = A * mult;
    } while (!Number.isInteger(N1));
    const k = Math.log(mult) / t1, kS = sig(k, 3), fn = t => A * Math.exp(k * t);
    const ymax = Math.max(A, fn(2 * t1)) * 1.1;
    const model = decay ? 'M = A e^{kt}' : 'N = A e^{kt}';
    const prompt = decay
      ? 'The mass $M$ grams of a radioactive substance after $t$ years is modelled by $M = A e^{kt}$. Initially the mass is ' + A + ' grams, and after ' + t1 + ' years the mass is ' + N1 + ' grams. Find the value of $k$ to 3 significant figures.'
      : 'The number of bacteria $N$ after $t$ hours is modelled by $N = A e^{kt}$. Initially there are ' + A + ' bacteria, and after ' + t1 + ' hours there are ' + N1 + ' bacteria. Find the value of $k$ to 3 significant figures.';
    return mk({
      prompt: prompt, tex: '', answerTex: 'k = ' + kS, difficulty: 2,
      steps: [
        step('Use the initial value at t = 0 to find A', 't = 0: \\quad ' + A + ' = A e^{0} \\;\\Rightarrow\\; A = ' + A),
        step('Substitute the second data point', N1 + ' = ' + A + 'e^{' + t1 + 'k}'),
        step('Divide by ' + A, 'e^{' + t1 + 'k} = ' + fmt(mult, 3)),
        step('Take natural logs of both sides', t1 + 'k = \\ln ' + fmt(mult, 3)),
        step('Solve for k', 'k = \\frac{\\ln ' + fmt(mult, 3) + '}{' + t1 + '} = ' + kS + ' \\quad (3 \\text{ s.f.})'),
      ],
      solutionGraph: {
        type: 'plot', xmin: 0, xmax: 2 * t1, ymin: 0, ymax: ymax, aria: 'Exponential model with the two data points', xlabel: 't (' + tUnit + ')', ylabel: decay ? 'M' : 'N',
        curves: [{ fn, cls: 1, label: (decay ? 'M = ' : 'N = ') + A + 'e^{' + kS + 't}', from: 0, to: 2 * t1 }],
        points: [{ x: 0, y: A, cls: 2, label: '(0, ' + A + ')' }, { x: t1, y: N1, cls: 2, label: '(' + t1 + ', ' + N1 + ')' }],
      },
    });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
