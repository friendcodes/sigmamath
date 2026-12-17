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
  if (k.d === 1) return sign + (a === 1 ? '' : a) + '\\pi';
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
function signedSum(vals) {
  return vals.map((v, i) => i === 0 ? String(v) : (v < 0 ? ' - ' + (-v) : ' + ' + v)).join('');
}
function addFracTerms(terms) {
  return terms.map((t, i) => {
    const body = '\\frac{' + Math.abs(t.c) + '}{' + t.den + '}';
    if (i === 0) return (t.c < 0 ? '-' : '') + body;
    return (t.c < 0 ? ' - ' : ' + ') + body;
  }).join('');
}
function lineTex(mp, c) {
  let s;
  if (mp.d === 1) s = mp.n === 1 ? 'x' : mp.n === -1 ? '-x' : mp.n + 'x';
  else s = (mp.n < 0 ? '-' : '') + '\\frac{' + Math.abs(mp.n) + '}{' + mp.d + '}x';
  if (c > 0) s += ' + ' + c; else if (c < 0) s += ' - ' + (-c);
  return 'y = ' + s;
}
function signedX(b, pow) {
  const xp = pow && pow !== 1 ? 'x^{' + pow + '}' : 'x';
  return (b < 0 ? '-' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + xp;
}

// =====================================================================
// 1. Indices and surds
// =====================================================================
topic({
  id: 'indices-surds', area: 'pure', group: 'Algebra & functions', order: 10,
  name: 'Indices & surds', blurb: 'Simplify surds, expand brackets and rationalise denominators.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const c = pick(r, [2, 3, 5, 6, 7]), a = int(r, 2, 6), m = a * a * c;
      const ans = (a === 1 ? '' : a) + '\\sqrt{' + c + '}';
      return mk({
        prompt: 'Simplify the surd.', tex: '\\sqrt{' + m + '}', answerTex: ans, difficulty: level,
        steps: [
          step('Write the number as a square times a small factor', m + ' = ' + a + '^{2} \\times ' + c),
          step('Take the square root of each factor', '\\sqrt{' + m + '} = \\sqrt{' + a + '^{2}} \\times \\sqrt{' + c + '} = ' + ans),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const c = pick(r, [2, 3, 5, 6, 7]); let a = int(r, 2, 6), b = int(r, 2, 7); while (b === a) b = int(r, 2, 7);
        const m = a * a * c, n = b * b * c, ans = surdSum(0, a + b, c);
        return mk({
          prompt: 'Simplify the expression.', tex: '\\sqrt{' + m + '} + \\sqrt{' + n + '}',
          answerTex: ans, difficulty: level,
          steps: [
            step('Write each surd in its simplest form', '\\sqrt{' + m + '} = \\sqrt{' + a + '^{2} \\times ' + c + '} = ' + a + '\\sqrt{' + c + '}'),
            step('', '\\sqrt{' + n + '} = \\sqrt{' + b + '^{2} \\times ' + c + '} = ' + b + '\\sqrt{' + c + '}'),
            step('Add the like surds', a + '\\sqrt{' + c + '} + ' + b + '\\sqrt{' + c + '} = ' + ans),
          ],
        });
      }
      const b = pick(r, [2, 3, 5, 6, 7, 10, 11]), a = int(r, 2, 5), c = int(r, 2, 6); let d = int(r, 1, 6); while (d === c) d = int(r, 1, 6);
      const A = a * d - b, B = d - a, ans = surdSum(A, B, b);
      return mk({
        prompt: 'Expand and simplify.', tex: '(' + a + ' + \\sqrt{' + b + '})(' + d + ' - \\sqrt{' + b + '})',
        answerTex: ans, difficulty: level,
        steps: [
          step('Expand each pair of terms', a + '\\times ' + d + ' - ' + a + '\\sqrt{' + b + '} + ' + d + '\\sqrt{' + b + '} - ' + b),
          step('Collect the rational terms and the surd terms', '(' + (a * d - b) + ') + (' + (d - a) + ')\\sqrt{' + b + '}'),
          step('Simplify', ans),
        ],
      });
    }
    let a, b, c, p, den, surd;
    do {
      a = int(r, 2, 7); b = wpick(r, [[1, 3], [2, 1]]); c = pick(r, [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
      p = int(r, 1, 6); den = a * a - b * b * c;
    } while (den === 0);
    surd = (b === 1 ? '' : b) + '\\sqrt{' + c + '}';
    const g = (function gcd(x, y) { x = Math.abs(x); y = Math.abs(y); while (y) { const t = x % y; x = y; y = t; } return x; })(p, den);
    const p2 = p / g, d2 = Math.abs(den) / g;
    const num = p2 === 1 ? (den < 0 ? surd + ' - ' + a : a + ' - ' + surd) : p2 + (den < 0 ? '(' + surd + ' - ' + a + ')' : '(' + a + ' - ' + surd + ')');
    const ans = d2 === 1 ? num : '\\frac{' + num + '}{' + d2 + '}';
    const raw = '\\frac{' + p + '(' + a + ' - ' + surd + ')}{' + den + '}';
    return mk({
      prompt: 'Rationalise the denominator.',
      tex: '\\frac{' + p + '}{' + a + ' + ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}',
      answerTex: ans, altAnswers: raw === ans ? undefined : [raw], difficulty: level,
      steps: [
        step('Multiply numerator and denominator by the conjugate', '\\frac{' + p + '}{' + a + ' + ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}} \\times \\frac{' + a + ' - ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}{' + a + ' - ' + (b === 1 ? '' : b) + '\\sqrt{' + c + '}}'),
        step('Expand the denominator using the difference of two squares', '(' + a + ')^{2} - (' + surd + ')^{2} = ' + a * a + ' - ' + b * b * c + ' = ' + den),
        step('Write the answer', raw === ans ? raw : raw + ' = ' + ans),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      let p = int(r, -6, 6), q = int(r, -6, 6); while (q === p) q = int(r, -6, 6);
      if (p > q) { const t = p; p = q; q = t; }
      const b = -(p + q), c = p * q;
      return mk({
        prompt: 'Solve the quadratic equation.', tex: polyTex([[1, 2], [b, 1], [c, 0]]) + ' = 0', answerTex: 'x = ' + p + ' \\text{ or } x = ' + q, difficulty: level,
        steps: [
          step('Look for two numbers that multiply to ' + c + ' and add to ' + b, '(' + (-p) + ') \\text{ and } (' + (-q) + ')'),
          step('Factorise', linFactor(p) + linFactor(q) + ' = 0'),
          step('Solve each factor', 'x = ' + p + ' \\quad \\text{or} \\quad x = ' + q),
        ],
      });
    }
    if (level === 2) {
      const k = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), c = int(r, -9, 9), b = 2 * k, d = c - k * k;
      const ans = linFactor(-k) + '^{2}' + (d === 0 ? '' : d > 0 ? ' + ' + d : ' - ' + (-d));
      return mk({
        prompt: 'Write the expression in the form $(x + a)^{2} + d$, and state the coordinates of the minimum point of the graph.',
        tex: polyTex([[1, 2], [b, 1], [c, 0]]), answerTex: ans + '; \\quad \\text{minimum at } (' + (-k) + ', ' + d + ')', difficulty: level,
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
      tex: 'x^{2} + (k + ' + d + ')x + ' + (n * n) + ' = 0', answerTex: 'k = ' + k1 + ' \\text{ or } k = ' + k2, difficulty: level,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const x0 = int(r, -5, 5), y0 = int(r, -5, 5), s = x0 + y0, eq2c = 2 * x0 - y0;
      return mk({
        prompt: 'Solve the pair of linear simultaneous equations.', tex: 'x + y = ' + s + ' \\qquad 2x - y = ' + eq2c,
        answerTex: '(' + x0 + ', ' + y0 + ')', difficulty: level,
        steps: [
          step('Add the two equations to eliminate y', '(x + y) + (2x - y) = ' + s + ' + (' + eq2c + ') \\;\\Rightarrow\\; 3x = ' + (3 * x0)),
          step('Solve for x', 'x = ' + x0),
          step('Substitute into x + y = ' + s, 'y = ' + s + (x0 < 0 ? ' + ' + (-x0) : ' - ' + x0) + ' = ' + y0),
          step('Write the solution', '(' + x0 + ', ' + y0 + ')'),
        ],
      });
    }
    if (level === 2) {
      let p = int(r, -4, 4), qv = int(r, -4, 4); while (qv === p) qv = int(r, -4, 4);
      if (p > qv) { const t = p; p = qv; qv = t; }
      const m = pick(r, [1, 2, 3, -1, -2]), c = int(r, -6, 6);
      const a = m - (p + qv), b = c + p * qv, yp = m * p + c, yq = m * qv + c;
      const line = polyTex([[m, 1], [c, 0]]), para = polyTex([[1, 2], [a, 1], [b, 0]]);
      const xlo = Math.min(p, qv) - 3, xhi = Math.max(p, qv) + 3;
      const yminV = Math.min(yp, yq) - 8, ymaxV = Math.max(yp, yq) + 8;
      return mk({
        prompt: 'Solve the simultaneous equations.', tex: 'y = ' + para + ' \\qquad y = ' + line,
        answerTex: '(' + p + ', ' + yp + ') \\text{ and } (' + qv + ', ' + yq + ')', difficulty: level,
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
    }
    const t = nz(r, -3, 3), d = int(r, -6, 8), b = 2 * t + 2, k = d - t * t;
    const curve = polyTex([[1, 2], [b, 1], [d, 0]]);
    return mk({
      prompt: 'The line $y = 2x + k$ is a tangent to the curve $y = ' + curve + '$. Find the value of $k$.',
      tex: 'y = ' + curve + ' \\qquad y = 2x + k', answerTex: 'k = ' + k, difficulty: level,
      steps: [
        step('A tangent meets the curve at exactly one point, so the discriminant is zero', curve + ' = 2x + k'),
        step('Rearrange to equal zero', polyTex([[1, 2], [b - 2, 1], [d, 0]]) + ' - k = 0'),
        step('Set b² − 4ac = 0', '(' + (b - 2) + ')^{2} - 4(' + d + ' - k) = 0'),
        step('Solve for k', d + ' - k = \\frac{' + ((b - 2) * (b - 2)) + '}{4} = ' + (t * t) + ' \\;\\Rightarrow\\; k = ' + d + ' - ' + (t * t) + ' = ' + k),
        step('Write the answer', 'k = ' + k),
      ],
    });
  },
});

// =====================================================================
// 4. Quadratic inequalities
// =====================================================================
topic({
  id: 'inequalities', area: 'pure', group: 'Algebra & functions', order: 40,
  name: 'Quadratic inequalities', blurb: 'Solve inequalities using factorisation and a sketch.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [2, 3, 4, 5]), b = int(r, -6, 6), x0 = int(r, -4, 4), gt = r() < 0.5;
      const c = a * x0 + b;
      const ans = 'x ' + (gt ? '> ' : '< ') + x0;
      return mk({
        prompt: 'Solve the linear inequality.', tex: polyTex([[a, 1], [b, 0]]) + (gt ? ' > ' : ' < ') + c, answerTex: ans, difficulty: level,
        steps: [
          step('Subtract ' + b + ' from both sides', a + 'x ' + (gt ? '> ' : '< ') + (c - b)),
          step('Divide by ' + a + ' (positive, so the sign does not change)', ans),
        ],
      });
    }
    let p, qv;
    if (level === 2) {
      p = int(r, -4, 1); qv = p + int(r, 2, 6);
      const gt = r() < 0.5, b = -(p + qv), c = p * qv;
      const ans = gt ? 'x < ' + p + ' \\text{ or } x > ' + qv : p + ' < x < ' + qv;
      return mk({
        prompt: 'Solve the quadratic inequality.', tex: polyTex([[1, 2], [b, 1], [c, 0]]) + (gt ? ' > 0' : ' < 0'), answerTex: ans, difficulty: level,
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
    }
    p = int(r, -4, -1);
    do { qv = p + int(r, 2, 6); } while (qv === p || qv === 0);
    const s = p + qv, prod = p * qv;
    const ans = p + ' < x < ' + qv;
    const rhs = s === 0 ? '0' : s === 1 ? 'x' : s === -1 ? '-x' : s + 'x';
    return mk({
      prompt: 'Solve the quadratic inequality by first rearranging it into the form $ax^{2} + bx + c < 0$.',
      tex: polyTex([[1, 2], [0, 1], [prod, 0]]) + ' < ' + rhs,
      answerTex: ans, difficulty: level,
      steps: [
        step('Collect all terms on one side', polyTex([[1, 2], [-s, 1], [prod, 0]]) + ' < 0'),
        step('Factorise', linFactor(p) + linFactor(qv) + ' < 0'),
        step('The parabola opens upwards, so it is below the x-axis between the roots', 'y = ' + linFactor(p) + linFactor(qv)),
        step('Write the solution', ans),
      ],
      solutionGraph: {
        type: 'plot', xmin: p - 2.5, xmax: qv + 2.5, ymin: -((qv - p) * (qv - p) / 4 + 3), ymax: (qv - p) * (qv - p) / 4 * 1.4 + 4, aria: 'Quadratic curve crossing the x-axis',
        curves: [{ fn: x => (x - p) * (x - qv), cls: 1, label: 'y = ' + polyTex([[1, 2], [-s, 1], [prod, 0]]) }],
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const p = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
    let q1 = int(r, -4, 4), s1 = int(r, -4, 4); while (q1 === s1 || q1 === p || s1 === p) { q1 = int(r, -4, 4); s1 = int(r, -4, 4); }
    if (level === 1) {
      const co = cubicFromRoots(1, p, q1, s1), A = co[1], B = co[2], C = co[3];
      const fx = 'f(x) = ' + polyTex([[1, 3], [A, 2], [B, 1], [C, 0]]);
      return mk({
        prompt: 'Use the factor theorem to show that $' + linFactor(p) + '$ is a factor of $f(x)$.',
        tex: fx, answerTex: 'f(' + p + ') = 0', difficulty: level,
        steps: [
          step('By the factor theorem, ' + linFactor(p) + ' is a factor when f(' + p + ') = 0', fx),
          step('Substitute x = ' + p, 'f(' + p + ') = ' + signedSum([p * p * p, A * p * p, B * p, C]) + ' = 0'),
          step('Since f(' + p + ') = 0, the factor theorem shows that ' + linFactor(p) + ' is a factor', '\\text{Q.E.D.}'),
        ],
      });
    }
    if (level === 2) {
      const co = cubicFromRoots(1, p, q1, s1), A = co[1], B = co[2], C = co[3];
      const u = -(q1 + s1), v = q1 * s1;
      const facs = [p, q1, s1].map(rr => linFactor(rr)), fullFac = facs.filter(f => f === 'x').concat(facs.filter(f => f !== 'x')).join('');
      return mk({
        prompt: 'Given that ' + linFactor(p) + ' is a factor, factorise $f(x)$ completely.',
        tex: 'f(x) = ' + polyTex([[1, 3], [A, 2], [B, 1], [C, 0]]), answerTex: fullFac, difficulty: level,
        steps: [
          step('Check the factor using the factor theorem', 'f(' + p + ') = 0 \\quad \\Rightarrow \\quad ' + linFactor(p) + ' \\text{ is a factor}'),
          step('Write f(x) = ' + linFactor(p) + '(x^{2} + ux + v) and compare coefficients', 'u ' + (p > 0 ? '-' : '+') + ' ' + Math.abs(p) + ' = ' + A + ' \\quad \\Rightarrow \\quad u = ' + u),
          step('Compare the x coefficients', 'v ' + (p > 0 ? '-' : '+') + (Math.abs(p) === 1 ? '' : ' ' + Math.abs(p)) + 'u = ' + B + ' \\quad \\Rightarrow \\quad v = ' + v),
          step('Check the constant term', (-p) + ' \\times ' + v + ' = ' + C + ' \\;\\checkmark'),
          step('Factorise the quadratic', polyTex([[1, 2], [u, 1], [v, 0]]) + ' = ' + linFactor(q1) + linFactor(s1)),
          step('Write the full factorisation', fullFac),
        ],
      });
    }
    const a = int(r, -5, 5), b = int(r, -5, 5), k = -(p * p * p + a * p * p + b * p);
    const fx = 'f(x) = ' + polyTex([[1, 3], [a, 2], [b, 1], [k, 0]]);
    return mk({
      prompt: 'Given that $' + linFactor(p) + '$ is a factor of $f(x)$, find the value of $k$.',
      tex: fx, answerTex: 'k = ' + k, difficulty: level,
      steps: [
        step('By the factor theorem, f(' + p + ') = 0', fx),
        step('Substitute x = ' + p, '(' + signedSum([p * p * p, a * p * p, b * p]) + ') + k = 0'),
        step('Solve for k', 'k = -(' + signedSum([p * p * p, a * p * p, b * p]) + ') = ' + k),
        step('Write the answer', 'k = ' + k),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [1, 2, 3]), b = pick(r, [1, -1, 2, -2, 3, -3]);
      const bx = signedX(b, 1);
      const c3 = b * b * b, c2 = 3 * a * b * b, c1 = 3 * a * a * b, c0 = a * a * a;
      const ans = polyTex([[c3, 3], [c2, 2], [c1, 1], [c0, 0]]);
      return mk({
        prompt: 'Expand and simplify.', tex: '(' + a + (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x)^{3}', answerTex: ans, difficulty: level,
        steps: [
          step('Use the binomial expansion with coefficients 1, 3, 3, 1', '(' + a + ')^{3} + 3(' + a + ')^{2}(' + bx + ') + 3(' + a + ')(' + bx + ')^{2} + (' + bx + ')^{3}'),
          step('Evaluate each term', '= ' + polyTex([[c3, 3], [c2, 2], [c1, 1], [c0, 0]])),
        ],
      });
    }
    if (level === 2) {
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
        tex: '\\left(' + a + ' ' + bx + '\\right)^{' + n + '}', answerTex: String(coef), difficulty: level,
        steps: [
          step('Use the general term of the binomial expansion', '\\binom{' + n + '}{' + k + '} \\times ' + (n - k === 1 ? String(a) : '(' + a + ')^{' + (n - k) + '}') + ' \\times ' + (k === 1 ? '(' + bCoef + ')' : '(' + bCoef + ')^{' + k + '}')),
          step('Take the coefficients and powers of x', '\\binom{' + n + '}{' + k + '} \\times ' + aP + ' \\times ' + bP),
          step('Evaluate', C + ' \\times ' + Math.pow(a, n - k) + ' \\times ' + Math.pow(b, k) + ' = ' + coef),
        ],
      });
    }
    const n = int(r, 4, 6), k = int(r, 1, n - 1), a = pick(r, [1, 2, 3]), b = pick(r, [1, -1, 2, -2, 3]);
    const C = nCr(n, k), coef = C * Math.pow(a, n - k) * Math.pow(b, k);
    const bx2 = signedX(b, 2);
    return mk({
      prompt: 'Find the coefficient of $x^{' + (2 * k) + '}$ in the expansion.',
      tex: '(' + a + (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x^{2})^{' + n + '}', answerTex: String(coef), difficulty: level,
      steps: [
        step('The general term chooses k copies of the x² term', '\\binom{' + n + '}{' + k + '} \\times ' + a + '^{' + (n - k) + '} \\times (' + bx2 + ')^{' + k + '}'),
        step('Take k = ' + k + ' to get x^{' + (2 * k) + '}', '\\binom{' + n + '}{' + k + '} \\times ' + a + '^{' + (n - k) + '} \\times ' + b + '^{' + k + '}'),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      let A, B, a, b;
      do {
        A = pick(r, [-3, -2, -1, 1, 2, 3]); B = pick(r, [-3, -2, -1, 1, 2, 3]);
        a = int(r, -4, 4); b = int(r, -4, 4);
      } while (a === b || A + B === 0);
      const num = polyTex([[A + B, 1], [-(A * b + B * a), 0]]);
      const expr = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: linDen(b) }]);
      const ans = '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}';
      const numer = (A < 0 ? '-' : '') + (Math.abs(A) === 1 ? '' : Math.abs(A)) + linBracket(b) + (B < 0 ? ' - ' : ' + ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + linBracket(a);
      return mk({
        prompt: 'Express as a single fraction in its simplest form.', tex: expr, answerTex: ans, difficulty: level,
        steps: [
          step('Use the common denominator ' + linBracket(a) + linBracket(b), expr + ' = \\frac{' + numer + '}{' + linBracket(a) + linBracket(b) + '}'),
          step('Expand the numerator', '\\frac{' + numer + '}{' + linBracket(a) + linBracket(b) + '} = \\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}'),
          step('This cannot be simplified further, so this is the answer', ans),
        ],
      });
    }
    if (level === 2) {
      let A, B, a, b;
      do {
        A = pick(r, [-3, -2, -1, 1, 2, 3, 4]); B = pick(r, [-3, -2, -1, 1, 2, 3, 4]);
        a = int(r, -4, 4); b = int(r, -4, 4);
      } while (a === b || A + B === 0 || A * B === 0);
      const p = A + B, qv = -(A * b + B * a);
      const num = polyTex([[p, 1], [qv, 0]]);
      const ans = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: linDen(b) }]);
      const numAt = x => p * x + qv;
      return mk({
        prompt: 'Express in partial fractions.',
        tex: '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}', answerTex: ans, difficulty: level,
        steps: [
          step('Write the identity', '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}'),
          step('Multiply by the denominator', num + ' \\equiv P' + linBracket(b) + ' + Q' + linBracket(a)),
          step('Substitute x = ' + a, numAt(a) + ' = P(' + (a - b) + ') \\quad \\Rightarrow \\quad P = ' + A),
          step('Substitute x = ' + b, numAt(b) + ' = Q(' + (b - a) + ') \\quad \\Rightarrow \\quad Q = ' + B),
          step('Write the answer', ans),
        ],
      });
    }
    let A, B, R, a, b;
    do {
      A = pick(r, [-3, -2, -1, 1, 2, 3]); R = pick(r, [-3, -2, -1, 1, 2, 3]); B = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
      a = int(r, -3, 3); b = int(r, -3, 3);
    } while (a === b || A + R === 0);
    const c2 = A + R, c1 = -A * (a + b) + B - 2 * a * R, c0 = A * a * b - B * b + R * a * a;
    const num = polyTex([[c2, 2], [c1, 1], [c0, 0]]);
    const numAt = x => c2 * x * x + c1 * x + c0;
    const den = linBracket(a) + '^{2}' + linBracket(b);
    const ans = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: '(' + linDen(a) + ')^{2}' }, { c: R, den: linDen(b) }]);
    return mk({
      prompt: 'Express in partial fractions. The denominator has a repeated linear factor.',
      tex: '\\frac{' + num + '}{' + den + '}', answerTex: ans, difficulty: level,
      steps: [
        step('Write the identity with a repeated linear factor', '\\frac{' + num + '}{' + den + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{(' + linDen(a) + ')^{2}} + \\frac{R}{' + linDen(b) + '}'),
        step('Multiply by the denominator', num + ' \\equiv P' + linBracket(a) + linBracket(b) + ' + Q' + linBracket(b) + ' + R' + linBracket(a) + '^{2}'),
        step('Substitute x = ' + a, 'x = ' + a + ': \\quad ' + numAt(a) + ' = Q(' + (a - b) + ') \\;\\Rightarrow\\; Q = ' + B),
        step('Substitute x = ' + b, 'x = ' + b + ': \\quad ' + numAt(b) + ' = R(' + (b - a) + ')^{2} \\;\\Rightarrow\\; R = ' + R),
        step('Compare the coefficients of x²', 'P + R = ' + c2 + ' \\;\\Rightarrow\\; P = ' + A),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = pick(r, [-3, -2, 2, 3, 4]), b = int(r, -5, 5), c = int(r, -4, 4), k = int(r, -3, 4);
      const gk = k * k + c, fgk = a * gk + b;
      return mk({
        prompt: 'The functions $f$ and $g$ are defined for all real $x$. Find the value of $fg(' + k + ')$.',
        tex: 'f(x) = ' + linear(a, b) + ' \\qquad g(x) = ' + polyTex([[1, 2], [c, 0]]), answerTex: String(fgk), difficulty: level,
        steps: [
          step('Work from the inside out: find g(' + k + ')', 'g(' + k + ') = (' + k + ')^{2} ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + ' = ' + gk),
          step('Substitute this value into f', 'f(' + gk + ') = ' + a + '(' + gk + ')' + (b < 0 ? ' - ' + (-b) : ' + ' + b)),
          step('Evaluate', String(fgk)),
        ],
      });
    }
    if (level === 2) {
      let a, b, c;
      do { a = int(r, 1, 4); b = int(r, -5, 5); c = nz(r, -3, 3); } while (b === a * c);
      const top = polyTex([[-c, 1], [b, 0]]), bot = linear(1, -a);
      return mk({
        prompt: 'Find the inverse function $f^{-1}(x)$, stating its domain.',
        tex: 'f(x) = \\frac{' + polyTex([[a, 1], [b, 0]]) + '}{' + linDen(-c) + '}', answerTex: 'f^{-1}(x) = \\frac{' + top + '}{' + bot + '}, \\quad x \\ne ' + a, difficulty: level,
        steps: [
          step('Write y = f(x) and swap x and y', 'x = \\frac{' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y') + '}{' + linDen(-c).replace(/x/g, 'y') + '}'),
          step('Multiply through by the denominator', 'x(' + linDen(-c).replace(/x/g, 'y') + ') = ' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y')),
          step('Expand the bracket', 'xy ' + (c > 0 ? '+ ' : '- ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x = ' + (a === 1 ? '' : a) + 'y' + (b === 0 ? '' : (b < 0 ? ' - ' + (-b) : ' + ' + b))),
          step('Collect the y terms on one side and factorise', 'y(x - ' + a + ') = ' + top),
          step('Divide and replace y with f⁻¹(x)', 'f^{-1}(x) = \\frac{' + top + '}{' + bot + '}'),
        ],
      });
    }
    const k = nz(r, -3, 3), b = int(r, -5, 5);
    const sq = linFactor(k) + '^{2}';
    const outer = sq + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + (-b) : '');
    const sqrtArg = b === 0 ? 'x' : b > 0 ? 'x - ' + b : 'x + ' + (-b);
    const shift = k > 0 ? k + ' + ' : k < 0 ? '-' + (-k) + ' + ' : '';
    const inv = 'f^{-1}(x) = ' + shift + '\\sqrt{' + sqrtArg + '}, \\quad x \\ge ' + b;
    return mk({
      prompt: 'The function $f$ is defined by $f(x) = ' + outer + '$ for $x \\ge ' + k + '$. Find $f^{-1}(x)$ and state its domain.',
      tex: 'f(x) = ' + outer + ', \\qquad x \\ge ' + k, answerTex: inv, difficulty: level,
      steps: [
        step('Write y = f(x)', 'y = ' + outer),
        step('Make the square the subject', sq + ' = y ' + (b > 0 ? '- ' + b : b < 0 ? '+ ' + (-b) : '')),
        step('Take the positive square root, because x ≥ ' + k + ' means x ' + (k >= 0 ? '- ' + k : '+ ' + (-k)) + ' ≥ 0', 'x ' + (k > 0 ? '- ' + k : k < 0 ? '+ ' + (-k) : '') + ' = \\sqrt{' + sqrtArg + '}'),
        step('Rearrange for x, then swap x and y', 'f^{-1}(x) = ' + shift + '\\sqrt{' + sqrtArg + '}'),
        step('State the domain (the range of f is y ≥ ' + b + ')', 'x \\ge ' + b),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const p = int(r, -4, 4), qv = int(r, -4, 4);
    if (level === 1) {
      const horiz = r() < 0.5, t = nz(r, -4, 4);
      const inside = t > 0 ? 'x - ' + t : 'x + ' + (-t);
      const eq = horiz ? 'y = f(' + inside + ')' : 'y = f(x)' + (t > 0 ? ' + ' + t : ' - ' + (-t));
      const px = horiz ? p + t : p, py = horiz ? qv : qv + t;
      const ans = '\\text{translation } \\begin{pmatrix} ' + (horiz ? t : 0) + ' \\\\ ' + (horiz ? 0 : t) + ' \\end{pmatrix}; \\quad (' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')';
      return mk({
        prompt: 'Describe the single translation that maps the graph of $y = f(x)$ onto the graph of $' + eq + '$, and find the image of the point $(' + p + ', ' + qv + ')$.',
        tex: eq, answerTex: ans, difficulty: level,
        steps: [
          horiz ? step('A change inside the bracket shifts the graph horizontally', 'y = f(' + inside + ') \\;\\Rightarrow\\; ' + txt(t > 0 ? t + ' units to the right' : (-t) + ' units to the left')) : step('A constant added outside the function shifts the graph vertically', 'y = f(x)' + (t > 0 ? ' + ' + t : ' - ' + (-t)) + ' \\;\\Rightarrow\\; ' + txt(t > 0 ? t + ' units up' : (-t) + ' units down')),
          step('Write the translation vector', '\\begin{pmatrix} ' + (horiz ? t : 0) + ' \\\\ ' + (horiz ? 0 : t) + ' \\end{pmatrix}'),
          step('Apply the translation to the point', '(' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')'),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = pick(r, [2, 3, 4]), b = pick(r, [2, 3]);
        let k = 0; while (k === 0) k = int(r, -3, 3);
        const p0 = b * k, px = p0 / b, py = a * qv;
        const eq = 'y = ' + a + 'f(' + b + 'x)';
        const ans = '\\text{horizontal stretch, factor } \\frac{1}{' + b + '}, \\text{ parallel to the } x\\text{-axis}; \\quad \\text{vertical stretch, factor } ' + a + ', \\text{ parallel to the } y\\text{-axis}; \\quad (' + p0 + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')';
        return mk({
          prompt: 'The graph of $y = f(x)$ is transformed to the graph of $' + eq + '$. Describe fully the two stretches, and find the image of the point $(' + p0 + ', ' + qv + ')$ that lies on the graph of $y = f(x)$.',
          tex: eq, answerTex: ans, difficulty: level,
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
        tex: eq, answerTex: ans, difficulty: level,
        steps: [
          inY ? step('The x has changed sign inside the function, so reflect in the y-axis', 'y = f(-x): \\quad (' + p + ', ' + qv + ') \\mapsto (' + (-p) + ', ' + qv + ')') : step('The whole function has changed sign, so reflect in the x-axis', 'y = -f(x): \\quad (' + p + ', ' + qv + ') \\mapsto (' + p + ', ' + (-qv) + ')'),
          ...(b === 0 ? [] : [step('The constant outside the function translates the graph vertically', 'y \\mapsto y ' + (b > 0 ? '+ ' + b : '- ' + (-b)) + ' \\quad \\Rightarrow \\quad \\text{' + Math.abs(b) + ' unit' + (Math.abs(b) === 1 ? '' : 's') + ' ' + (b > 0 ? 'up' : 'down') + '}')]),
          step('Apply the transformations to the coordinates', '(' + p + ', ' + qv + ') \\mapsto (' + px + ', ' + py + ')'),
        ],
      });
    }
    const b = pick(r, [2, 3]), a = pick(r, [2, -2, 3, -3]), c = nz(r, -4, 4);
    const k = nz(r, -3, 3), p0 = b * k, q0 = int(r, -4, 4), q1 = a * q0 + c;
    const eq = 'y = ' + (a < 0 ? '-' : '') + Math.abs(a) + 'f(' + b + 'x)' + (c > 0 ? ' + ' + c : ' - ' + (-c));
    const ans = '\\text{horizontal stretch, factor } \\frac{1}{' + b + '}, \\text{ parallel to the } x\\text{-axis}; \\quad ' + (a < 0 ? '\\text{reflection in the } x\\text{-axis}; \\quad ' : '') + '\\text{vertical stretch, factor } ' + Math.abs(a) + ', \\text{ parallel to the } y\\text{-axis}; \\quad \\text{translation } \\begin{pmatrix} 0 \\\\ ' + c + ' \\end{pmatrix}; \\quad (' + p0 + ', ' + q0 + ') \\mapsto (' + k + ', ' + q1 + ')';
    return mk({
      prompt: 'The graph of $y = f(x)$ is mapped onto the graph of $' + eq + '$ by a sequence of transformations. Describe fully the transformations in a correct order, and find the image of the point $(' + p0 + ', ' + q0 + ')$ that lies on the graph of $y = f(x)$.',
      tex: eq, answerTex: ans, difficulty: level,
      steps: [
        step('A multiplier of x inside the bracket is a horizontal stretch', 'y = f(' + b + 'x) \\;\\Rightarrow\\; x \\mapsto \\frac{x}{' + b + '} \\quad \\Rightarrow \\quad \\text{factor } \\frac{1}{' + b + '}'),
        step(a < 0 ? 'A negative multiplier outside the function reflects the graph in the x-axis and stretches it vertically' : 'A multiplier outside the function stretches the graph vertically', 'y \\mapsto ' + (a < 0 ? '-' : '') + Math.abs(a) + 'y \\quad \\Rightarrow \\quad ' + (a < 0 ? '\\text{reflection in the } x\\text{-axis and } ' : '') + '\\text{vertical stretch, factor } ' + Math.abs(a)),
        step('The constant outside the function translates the graph vertically', 'y \\mapsto y ' + (c > 0 ? '+ ' + c : '- ' + (-c)) + ' \\quad \\Rightarrow \\quad ' + Math.abs(c) + ' \\text{ unit' + (Math.abs(c) === 1 ? '' : 's') + ' ' + (c > 0 ? 'up' : 'down') + '}'),
        step('Apply the transformations to the point', '(' + p0 + ', ' + q0 + ') \\mapsto \\left(\\frac{' + p0 + '}{' + b + '}, ' + a + ' \\times ' + q0 + (c > 0 ? ' + ' + c : ' - ' + (-c)) + '\\right) = (' + k + ', ' + q1 + ')'),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const pool = [
      {
        prompt: 'Disprove the statement: "If n is a prime number then n is odd".', difficulty: 1,
        answerTex: 'n = 2 \\text{ is a counterexample}',
        steps: [step('A single counterexample is enough', '\\text{Look for an even prime number.}'),
          step('Take n = 2', '2 \\text{ is prime}'),
          step('But 2 is not odd', '2 \\text{ is even} \\quad \\Rightarrow \\quad \\text{the statement is false.}')],
      },
      {
        prompt: 'Disprove the statement: "If $x^{2} = y^{2}$ then $x = y$".', difficulty: 1,
        answerTex: 'x = 1, \\; y = -1 \\text{ is a counterexample}',
        steps: [step('A single counterexample is enough', '\\text{Try a positive and a negative value.}'),
          step('Take x = 1 and y = −1', 'x^{2} = 1 = (-1)^{2} = y^{2}'),
          step('But x is not equal to y', '1 \\ne -1 \\quad \\Rightarrow \\quad \\text{the statement is false.}')],
      },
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
      {
        prompt: 'Prove that the sum of the squares of any two consecutive integers is always odd.', difficulty: 3,
        answerTex: 'n^{2} + (n + 1)^{2} = 2(n^{2} + n) + 1 \\text{ is odd}',
        steps: [step('Let the two consecutive integers be', 'n \\quad \\text{and} \\quad n + 1, \\qquad n \\in \\mathbb{Z}'),
          step('Square and add', 'n^{2} + (n + 1)^{2} = n^{2} + n^{2} + 2n + 1 = 2n^{2} + 2n + 1'),
          step('Factor out 2 from the first two terms', '= 2(n^{2} + n) + 1'),
          step('This has the form 2k + 1 with k an integer, so it is odd', '\\text{Q.E.D.}')],
      },
    ];
    const list = pool.filter(it => it.difficulty === level);
    const it = pick(r, list);
    return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps, difficulty: level });
  },
});

// =====================================================================
// 10. Straight lines
// =====================================================================
topic({
  id: 'straight-lines', area: 'pure', group: 'Coordinate geometry', order: 10,
  name: 'Straight lines', blurb: 'Find equations of lines, gradients and points of intersection.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const x1 = int(r, -4, 4), y1 = int(r, -4, 4), d = int(r, 2, 5);
      const m = pick(r, [-3, -2, -1, 1, 2, 3, 4]);
      const x2 = x1 + d, y2 = y1 + m * d;
      return mk({
        prompt: 'Find the gradient of the straight line that passes through the two points.',
        tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: String(m), difficulty: level,
        steps: [
          step('Use m = (y₂ − y₁) ÷ (x₂ − x₁)', 'm = \\frac{y_2 - y_1}{x_2 - x_1}'),
          step('Substitute the coordinates', 'm = \\frac{' + signedSum([y2, -y1]) + '}{' + signedSum([x2, -x1]) + '} = \\frac{' + (y2 - y1) + '}{' + d + '}'),
          step('Evaluate', 'm = ' + m),
        ],
      });
    }
    if (level === 2) {
      const m = pick(r, [-3, -2, -1, 1, 2, 3, 4]), c = int(r, -6, 6), x1 = int(r, -4, 1), d = int(r, 2, 4);
      const x2 = x1 + d, y1 = m * x1 + c, y2 = m * x2 + c;
      const eq = 'y = ' + polyTex([[m, 1], [c, 0]]);
      return mk({
        prompt: 'Find the equation of the straight line through the two points, in the form $y = mx + c$.',
        tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: eq, difficulty: level,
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
    const m = pick(r, [2, -2, 3, -3]), k = nz(r, -3, 3), x1 = Math.abs(m) * k;
    const y1 = int(r, -5, 5), c0 = int(r, -5, 5);
    const mp = rat(-1, m), c2 = y1 - (mp.n / mp.d) * x1;
    const given = 'y = ' + polyTex([[m, 1], [c0, 0]]);
    const eq = lineTex(mp, c2);
    return mk({
      prompt: 'Find the equation of the line that is perpendicular to the line $' + given + '$ and passes through the point $(' + x1 + ', ' + y1 + ')$. Give your answer in the form $y = mx + c$.',
      tex: given + ' \\qquad P(' + x1 + ', ' + y1 + ')', answerTex: eq, difficulty: level,
      steps: [
        step('The gradient of the given line is ' + m + ', so the perpendicular gradient is the negative reciprocal', 'm_{\\perp} = -\\frac{1}{' + m + '} = ' + ratTex(mp)),
        step('Use y − y₁ = m(x − x₁)', 'y ' + (y1 === 0 ? '' : y1 > 0 ? '- ' + y1 : '+ ' + (-y1)) + ' = ' + ratTex(mp) + '\\left(x ' + (x1 > 0 ? '- ' + x1 : '+ ' + (-x1)) + '\\right)'),
        step('Expand and rearrange to make y the subject', eq),
      ],
    });
  },
});

// =====================================================================
// 11. Circles
// =====================================================================
topic({
  id: 'circles', area: 'pure', group: 'Coordinate geometry', order: 20,
  name: 'Circles', blurb: 'Complete the square for circle equations and use diameters.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const a = int(r, -4, 4), b = int(r, -4, 4);
    if (level === 1) {
      const rad = int(r, 2, 8);
      const eq = linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + (rad * rad);
      return mk({
        prompt: 'Write down the centre and the radius of the circle.',
        tex: eq, answerTex: '\\text{centre } (' + a + ', ' + b + '), \\quad \\text{radius } ' + rad, difficulty: level,
        steps: [
          step('Compare with the standard form (x − h)² + (y − k)² = r²', eq),
          step('Read off the centre (h, k) and take the positive square root for the radius', '\\text{centre } (' + a + ', ' + b + '), \\quad r = \\sqrt{' + (rad * rad) + '} = ' + rad),
        ],
      });
    }
    if (level === 2) {
      const rad = int(r, 2, 6), D = -2 * a, E = -2 * b, F = a * a + b * b - rad * rad;
      return mk({
        prompt: 'Find the centre and the radius of the circle.',
        tex: polyCircleTex(D, E, F) + ' = 0', answerTex: '\\text{centre } (' + a + ', ' + b + '), \\quad \\text{radius } ' + rad, difficulty: level,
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
      tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: eq, difficulty: level,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, -4, 4), b = pick(r, [-3, -2, -1, 1, 2, 3]), c = int(r, -5, 5);
      const xt = a === 0 ? 'x = t' : 'x = t ' + (a > 0 ? '+ ' + a : '- ' + (-a));
      const yt = 'y = ' + polyTex([[b, 1], [c, 0]], 't');
      const tExpr = a === 0 ? 'x' : '(x ' + (a > 0 ? '- ' + a : '+ ' + (-a)) + ')';
      const c0 = c - b * a;
      const ans = 'y = ' + polyTex([[b, 1], [c0, 0]]);
      return mk({
        prompt: 'Find the Cartesian equation of the curve in the form $y = f(x)$.',
        tex: xt + ', \\qquad ' + yt, answerTex: ans, difficulty: level,
        steps: [
          step('Make t the subject of the first equation', 't = ' + tExpr),
          step('Substitute into the second equation', 'y = ' + (b === 1 ? '' : b === -1 ? '-' : b) + tExpr + (c > 0 ? ' + ' + c : c < 0 ? ' - ' + (-c) : '')),
          step('Expand and simplify', ans),
        ],
        solutionGraph: { type: 'plot', xmin: -5, xmax: 5, ymin: b * -5 + c0 - 4, ymax: b * 5 + c0 + 4, aria: 'Straight line', curves: [{ fn: x => b * x + c0, cls: 1, label: ans }] },
      });
    }
    if (level === 2) {
      const p = pick(r, [2, 3, 4]), qv = pick(r, [1, 2, 3, 4, 5]), k = rat(qv, p * p);
      const ans = 'y = ' + monoRat(k, 2);
      return mk({
        prompt: 'Eliminate the parameter $t$ to find the Cartesian equation of the curve in the form $y = f(x)$.',
        tex: 'x = ' + p + 't, \\qquad y = ' + qv + 't^{2}', answerTex: ans, difficulty: level,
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
      tex: 'x = ' + a + '\\cos t, \\qquad y = ' + b + '\\sin t', answerTex: eq, difficulty: level,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, -5, 10), d = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5]), n = int(r, 8, 20);
      const u = a + (n - 1) * d;
      return mk({
        prompt: 'The first term of an arithmetic sequence is ' + a + ' and the common difference is ' + d + '. Find the ' + ordinal(n) + ' term.',
        tex: 'a = ' + a + ', \\qquad d = ' + d, answerTex: String(u), difficulty: level,
        steps: [
          step('Use the nth term formula uₙ = a + (n − 1)d', 'u_{' + n + '} = ' + a + ' + ' + (n - 1) + '(' + d + ')'),
          step('Evaluate', 'u_{' + n + '} = ' + u),
        ],
      });
    }
    if (level === 2) {
      const n1 = int(r, 4, 6), gap = int(r, 6, 8), n2 = n1 + gap, N = 20;
      const a = int(r, -6, 10), d = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5]);
      const U = a + (n1 - 1) * d, V = a + (n2 - 1) * d, S = N / 2 * (2 * a + (N - 1) * d);
      return mk({
        prompt: 'In an arithmetic sequence, the ' + ordinal(n1) + ' term is ' + U + ' and the ' + ordinal(n2) + ' term is ' + V + '. Find the sum of the first ' + N + ' terms.',
        tex: '', answerTex: 'S_{' + N + '} = ' + S, difficulty: level,
        steps: [
          step('Use the nth term formula uₙ = a + (n − 1)d', 'a + ' + (n1 - 1) + 'd = ' + U + ' \\qquad (1)'),
          step('', 'a + ' + (n2 - 1) + 'd = ' + V + ' \\qquad (2)'),
          step('Subtract (1) from (2)', (gap) + 'd = ' + (V - U) + ' \\;\\Rightarrow\\; d = ' + d),
          step('Substitute d into (1) to find a', 'a + ' + (n1 - 1) + '(' + d + ') = ' + U + ' \\;\\Rightarrow\\; a = ' + a),
          step('Use the sum formula Sₙ = n/2 [2a + (n − 1)d]', 'S_{' + N + '} = \\frac{' + N + '}{2}\\left[2(' + a + ') + ' + (N - 1) + '(' + d + ')\\right] = ' + S),
        ],
      });
    }
    const a = int(r, 1, 8), d = int(r, 2, 5), N = int(r, 10, 20);
    const S = n => n / 2 * (2 * a + (n - 1) * d);
    const T = Math.floor(S(N) * 0.75);
    let nmin = 1; while (S(nmin) <= T) nmin++;
    const root = (-(2 * a - d) + Math.sqrt((2 * a - d) * (2 * a - d) + 8 * d * T)) / (2 * d);
    return mk({
      prompt: 'An arithmetic sequence has first term ' + a + ' and common difference ' + d + '. Find the least number of terms needed for the sum of the first $n$ terms to exceed ' + T + '.',
      tex: 'a = ' + a + ', \\qquad d = ' + d, answerTex: 'n = ' + nmin, difficulty: level, calc: true,
      steps: [
        step('Write the sum of the first n terms', 'S_n = \\frac{n}{2}\\left[2a + (n - 1)d\\right]'),
        step('Substitute a = ' + a + ' and d = ' + d + ' and set Sₙ > ' + T, '\\frac{n}{2}\\left[' + (2 * a) + ' + ' + d + '(n - 1)\\right] > ' + T),
        step('Multiply by 2 and rearrange', polyTex([[d, 2], [2 * a - d, 1], [-2 * T, 0]], 'n') + ' > 0'),
        step('Solve the quadratic inequality for positive n and take the smallest whole number', 'n > ' + fmt(root, 3) + ' \\quad \\Rightarrow \\quad n = ' + nmin),
        step('Check both sides of the answer', 'S_{' + nmin + '} = ' + fmt(S(nmin), 2) + ' > ' + T + ', \\qquad S_{' + (nmin - 1) + '} = ' + fmt(S(nmin - 1), 2) + ' \\le ' + T),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const a = int(r, 2, 5), ratio = pick(r, [2, 3, -2]), n = int(r, 5, 8);
      const u = a * Math.pow(ratio, n - 1);
      return mk({
        prompt: 'The first term of a geometric sequence is ' + a + ' and the common ratio is ' + ratio + '. Find the ' + ordinal(n) + ' term.',
        tex: 'a = ' + a + ', \\qquad r = ' + ratio, answerTex: String(u), difficulty: level,
        steps: [
          step('Use the nth term formula uₙ = arⁿ⁻¹', 'u_{' + n + '} = ' + a + ' \\times (' + ratio + ')^{' + (n - 1) + '}'),
          step('Evaluate', 'u_{' + n + '} = ' + u),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = int(r, 2, 12), rr = pick(r, [[1, 2], [2, 3], [1, 3], [3, 4], [-1, 2], [-2, 3], [1, 4], [-1, 4]]);
        const ratio = rat(rr[0], rr[1]), S = rat(a * ratio.d, ratio.d - ratio.n);
        const denTex = ratio.n < 0 ? '1 + ' + ratTex(rat(-ratio.n, ratio.d)) : '1 - ' + ratTex(ratio);
        return mk({
          prompt: 'A geometric series has first term $a$ and common ratio $r$. Find the sum to infinity.',
          tex: 'a = ' + a + ', \\qquad r = ' + ratTex(ratio), answerTex: 'S_{\\infty} = ' + ratTex(S),
          altAnswers: ['S_{\\infty} = \\frac{' + a + '}{' + denTex + '}'], difficulty: level,
          steps: [
            step('The sum to infinity exists because |r| < 1', 'S_{\\infty} = \\frac{a}{1 - r}'),
            step('Substitute a and r', 'S_{\\infty} = \\frac{' + a + '}{' + denTex + '}'),
            step('Simplify the denominator', denTex + ' = \\frac{' + (ratio.d - ratio.n) + '}{' + ratio.d + '}'),
            step('', 'S_{\\infty} = ' + a + ' \\times \\frac{' + ratio.d + '}{' + (ratio.d - ratio.n) + '} = ' + ratTex(S) + (S.d === 1 ? '' : ' \\approx ' + fmt(ratVal(S), 3))),
          ],
        });
      }
      const ratio = pick(r, [2, 3]), a = int(r, 2, 6), u2 = a * ratio, u5 = a * Math.pow(ratio, 4);
      return mk({
        prompt: 'The second term of a geometric sequence is ' + u2 + ' and the fifth term is ' + u5 + '. Find the first term and the common ratio.',
        tex: '', answerTex: 'a = ' + a + ', \\quad r = ' + ratio, difficulty: level,
        steps: [
          step('Write both terms using uₙ = arⁿ⁻¹', 'ar = ' + u2 + ' \\qquad ar^{4} = ' + u5),
          step('Divide the second equation by the first', 'r^{3} = \\frac{' + u5 + '}{' + u2 + '} = ' + Math.pow(ratio, 3)),
          step('Take cube roots', 'r = ' + ratio),
          step('Substitute back into ar = ' + u2, 'a = \\frac{' + u2 + '}{' + ratio + '} = ' + a),
        ],
      });
    }
    const cases = [
      { r: [1, 2], a: 2 }, { r: [2, 3], a: 3 }, { r: [1, 3], a: 6 }, { r: [1, 4], a: 12 },
    ];
    const c = pick(r, cases), kk = int(r, 1, 3);
    const ratio = rat(c.r[0], c.r[1]), a = c.a * kk;
    const S = rat(a * ratio.d, ratio.d - ratio.n), T = a * (ratio.d + ratio.n) / ratio.d;
    const Tfrac = rat(T, S.n), rSq = rat(S.n - T, S.n);
    const ans = 'r = ' + ratTex(ratio);
    return mk({
      prompt: 'A geometric series has first term ' + a + ', positive common ratio $r$, and sum to infinity ' + S.n + '. The sum of the first two terms is ' + T + '. Find the value of $r$.',
      tex: 'a = ' + a + ', \\qquad S_{\\infty} = ' + S.n + ', \\qquad u_1 + u_2 = ' + T, answerTex: ans, difficulty: level,
      steps: [
        step('Write the sum to infinity and the sum of the first two terms', 'S_{\\infty} = \\frac{a}{1 - r} \\qquad a(1 + r) = ' + T),
        step('Divide the second equation by the first', '\\frac{' + T + '}{' + S.n + '} = (1 + r)(1 - r) = 1 - r^{2}'),
        step('Substitute the numbers and solve for r²', '1 - r^{2} = ' + ratTex(Tfrac) + ' \\quad \\Rightarrow \\quad r^{2} = ' + ratTex(rSq)),
        step('Take the positive square root, since r > 0', ans),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 3) {
      const cases = [
        {
          tex: '2\\sin^{2} x + \\sin x - 1 = 0', answerTex: 'x = 30^\\circ, 150^\\circ, 270^\\circ',
          steps: [
            step('Treat this as a quadratic in sin x', '2s^{2} + s - 1 = 0, \\quad s = \\sin x'),
            step('Factorise', '(2s - 1)(s + 1) = 0 \\quad \\Rightarrow \\quad \\sin x = \\frac{1}{2} \\; \\text{or} \\; \\sin x = -1'),
            step('Solve sin x = ½ for 0° ≤ x ≤ 360°', 'x = 30^\\circ, 150^\\circ'),
            step('Solve sin x = −1 for 0° ≤ x ≤ 360°', 'x = 270^\\circ'),
            step('Combine all solutions', 'x = 30^\\circ, 150^\\circ, 270^\\circ'),
          ],
        },
        {
          tex: '2\\cos^{2} x - \\cos x - 1 = 0', answerTex: 'x = 0^\\circ, 120^\\circ, 240^\\circ, 360^\\circ',
          steps: [
            step('Treat this as a quadratic in cos x', '2c^{2} - c - 1 = 0, \\quad c = \\cos x'),
            step('Factorise', '(2c + 1)(c - 1) = 0 \\quad \\Rightarrow \\quad \\cos x = -\\frac{1}{2} \\; \\text{or} \\; \\cos x = 1'),
            step('Solve cos x = −½ for 0° ≤ x ≤ 360°', 'x = 120^\\circ, 240^\\circ'),
            step('Solve cos x = 1 for 0° ≤ x ≤ 360°', 'x = 0^\\circ, 360^\\circ'),
            step('Combine all solutions', 'x = 0^\\circ, 120^\\circ, 240^\\circ, 360^\\circ'),
          ],
        },
        {
          tex: '2\\sin^{2} x - 3\\sin x + 1 = 0', answerTex: 'x = 30^\\circ, 90^\\circ, 150^\\circ',
          steps: [
            step('Treat this as a quadratic in sin x', '2s^{2} - 3s + 1 = 0, \\quad s = \\sin x'),
            step('Factorise', '(2s - 1)(s - 1) = 0 \\quad \\Rightarrow \\quad \\sin x = \\frac{1}{2} \\; \\text{or} \\; \\sin x = 1'),
            step('Solve sin x = ½ for 0° ≤ x ≤ 360°', 'x = 30^\\circ, 150^\\circ'),
            step('Solve sin x = 1 for 0° ≤ x ≤ 360°', 'x = 90^\\circ'),
            step('Combine all solutions', 'x = 30^\\circ, 90^\\circ, 150^\\circ'),
          ],
        },
        {
          tex: '\\tan^{2} x = 3', answerTex: 'x = 60^\\circ, 120^\\circ, 240^\\circ, 300^\\circ',
          steps: [
            step('Take square roots', '\\tan x = \\sqrt{3} \\quad \\text{or} \\quad \\tan x = -\\sqrt{3}'),
            step('Solve tan x = √3 for 0° ≤ x ≤ 360°', 'x = 60^\\circ, 240^\\circ'),
            step('Solve tan x = −√3 for 0° ≤ x ≤ 360°', 'x = 120^\\circ, 300^\\circ'),
            step('Combine all solutions', 'x = 60^\\circ, 120^\\circ, 240^\\circ, 300^\\circ'),
          ],
        },
      ];
      const cs = pick(r, cases);
      return mk({ prompt: 'Solve the trigonometric equation for $0^\\circ \\le x \\le 360^\\circ$ by first writing it as a quadratic in $\\sin x$, $\\cos x$ or $\\tan x$.', tex: cs.tex, answerTex: cs.answerTex, steps: cs.steps, difficulty: level });
    }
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
    const o = pick(r, opts), k = level === 2 ? 2 : 1, maxTheta = 360 * k;
    const thetas = [];
    o.bases.forEach(b => { for (let th = b; th <= maxTheta; th += o.period) thetas.push(th); });
    const uniqTheta = [...new Set(thetas)].sort((a, b) => a - b);
    const xs = [...new Set(uniqTheta.map(th => th / k))].sort((a, b) => a - b);
    const arg = k === 1 ? 'x' : k + 'x';
    const solList = xs.map(v => degree(v)).join(', ');
    const thetaList = uniqTheta.map(v => v + '^\\circ').join(', ');
    return mk({
      prompt: (level === 1 ? 'Solve the basic trigonometric equation for $0^\\circ \\le x \\le 360^\\circ$.' : 'Solve the trigonometric equation with a multiple angle for $0^\\circ \\le x \\le 360^\\circ$.') ,
      tex: '\\' + o.fn + ' ' + arg + ' = ' + o.v, answerTex: 'x = ' + solList, difficulty: level,
      steps: [
        step('Let θ = ' + arg, '\\' + o.fn + ' \\theta = ' + o.v + ', \\qquad 0^\\circ \\le \\theta \\le ' + maxTheta + '^\\circ'),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [9, 40, 41]];
    if (level === 2) {
      const tr = pick(r, triples);
      const opp = tr[0], adj = tr[1], hyp = tr[2], askSin = r() < 0.55;
      if (askSin) {
        const ans = rat(2 * opp * adj, hyp * hyp);
        return mk({
          prompt: 'Given that $\\theta$ is acute and $\\sin\\theta = ' + ratTex(rat(opp, hyp)) + '$, find the exact value of $\\sin 2\\theta$.',
          tex: '', answerTex: ratTex(ans), difficulty: level,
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
        tex: '', answerTex: ratTex(ans), difficulty: level,
        steps: [
          step('Find cos θ from a right-angled triangle', '\\cos\\theta = \\frac{' + adj + '}{' + hyp + '}'),
          step('Use cos 2θ = cos²θ − sin²θ', '\\cos 2\\theta = \\left(\\frac{' + adj + '}{' + hyp + '}\\right)^{2} - \\left(\\frac{' + opp + '}{' + hyp + '}\\right)^{2}'),
          step('Simplify', '\\frac{' + (adj * adj) + ' - ' + (opp * opp) + '}{' + (hyp * hyp) + '} = ' + ratTex(ans)),
        ],
      });
    }
    if (level === 3) {
      const tr = pick(r, triples), opp = tr[0], adj = tr[1], hyp = tr[2];
      const sin2 = rat(2 * opp * adj, hyp * hyp), cos2 = rat(adj * adj - opp * opp, hyp * hyp);
      const tan2 = rat(sin2.n * cos2.d, sin2.d * cos2.n);
      return mk({
        prompt: 'Given that $\\theta$ is acute and $\\sin\\theta = ' + ratTex(rat(opp, hyp)) + '$, find the exact value of $\\tan 2\\theta$.',
        tex: '', answerTex: ratTex(tan2), difficulty: level,
        steps: [
          step('Find cos θ using a right-angled triangle', '\\cos\\theta = \\frac{' + adj + '}{' + hyp + '}'),
          step('Use sin 2θ = 2 sin θ cos θ', '\\sin 2\\theta = 2 \\times \\frac{' + opp + '}{' + hyp + '} \\times \\frac{' + adj + '}{' + hyp + '} = ' + ratTex(sin2)),
          step('Use cos 2θ = cos²θ − sin²θ', '\\cos 2\\theta = \\frac{' + (adj * adj) + '}{' + (hyp * hyp) + '} - \\frac{' + (opp * opp) + '}{' + (hyp * hyp) + '} = ' + ratTex(cos2)),
          step('Use tan 2θ = sin 2θ ÷ cos 2θ', '\\tan 2\\theta = ' + ratTex(sin2) + ' \\div ' + ratTex(cos2) + ' = ' + ratTex(tan2)),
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
      prompt: 'Simplify the expression.', tex: it.tex, answerTex: it.ans, difficulty: level,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [9, 40, 41]];
    if (level === 1) {
      const tr = pick(r, triples), a = tr[0], b = tr[1], R = tr[2], c = int(r, -3, 5);
      const expr = a + '\\sin x + ' + b + '\\cos x' + (c === 0 ? '' : c > 0 ? ' + ' + c : ' - ' + (-c));
      const max = R + c;
      return mk({
        prompt: 'Find the maximum value of $' + expr + '$.', tex: '', answerTex: String(max), difficulty: level,
        steps: [
          step('Write the trigonometric part in the form R sin(x + α)', a + '\\sin x + ' + b + '\\cos x = R\\sin(x + \\alpha) \\text{ where } R = \\sqrt{' + a + '^{2} + ' + b + '^{2}} = ' + R),
          step('The maximum value of R sin(x + α) is R', '\\text{maximum of } ' + a + '\\sin x + ' + b + '\\cos x = ' + R),
          step('Add the constant', '\\text{maximum} = ' + R + (c === 0 ? '' : c > 0 ? ' + ' + c : ' - ' + (-c)) + ' = ' + max),
        ],
      });
    }
    if (level === 2) {
      const tr = pick(r, triples);
      const a = tr[0], b = tr[1], R = tr[2], alpha = Math.atan(b / a) * 180 / Math.PI, alphaS = fixed(alpha, 1);
      const ans = R + '\\sin(x + ' + alphaS + '^\\circ)';
      return mk({
        prompt: 'Express $' + a + '\\sin x + ' + b + '\\cos x$ in the form $R\\sin(x + \\alpha)$, where $R > 0$ and $0^\\circ < \\alpha < 90^\\circ$. Give $\\alpha$ to 1 decimal place.',
        tex: '', answerTex: ans, difficulty: level, calc: true,
        steps: [
          step('Expand R sin(x + α) using the addition formula', 'R\\sin(x + \\alpha) = R\\cos\\alpha\\,\\sin x + R\\sin\\alpha\\,\\cos x'),
          step('Compare coefficients', 'R\\cos\\alpha = ' + a + ' \\qquad R\\sin\\alpha = ' + b),
          step('Square and add to find R', 'R^{2} = ' + a + '^{2} + ' + b + '^{2} = ' + (a * a + b * b) + ' \\;\\Rightarrow\\; R = ' + R),
          step('Divide the two equations to find tan α', '\\tan\\alpha = \\frac{' + b + '}{' + a + '} \\;\\Rightarrow\\; \\alpha = \\arctan\\left(\\frac{' + b + '}{' + a + '}\\right) = ' + alphaS + '^\\circ'),
          step('Write the expression', a + '\\sin x + ' + b + '\\cos x = ' + ans),
        ],
      });
    }
    const cases = [
      {
        tex: '\\sin x + \\sqrt{3}\\cos x = 2', answerTex: 'x = 30^\\circ',
        steps: [
          step('Write the left-hand side in the form R sin(x + α)', '\\sin x + \\sqrt{3}\\cos x = 2\\sin(x + 60^\\circ)'),
          step('Substitute and divide by 2', '2\\sin(x + 60^\\circ) = 2 \\;\\Rightarrow\\; \\sin(x + 60^\\circ) = 1'),
          step('Solve for 0° ≤ x + 60° ≤ 420°', 'x + 60^\\circ = 90^\\circ'),
          step('Subtract 60°', 'x = 30^\\circ'),
        ],
      },
      {
        tex: '\\sin x + \\sqrt{3}\\cos x = 1', answerTex: 'x = 90^\\circ, 330^\\circ',
        steps: [
          step('Write the left-hand side in the form R sin(x + α)', '\\sin x + \\sqrt{3}\\cos x = 2\\sin(x + 60^\\circ)'),
          step('Substitute and divide by 2', '2\\sin(x + 60^\\circ) = 1 \\;\\Rightarrow\\; \\sin(x + 60^\\circ) = \\frac{1}{2}'),
          step('Solve for 0° ≤ x + 60° ≤ 420°', 'x + 60^\\circ = 150^\\circ \\quad \\text{or} \\quad 390^\\circ'),
          step('Subtract 60°', 'x = 90^\\circ \\quad \\text{or} \\quad x = 330^\\circ'),
        ],
      },
      {
        tex: '\\sqrt{3}\\sin x + \\cos x = \\sqrt{3}', answerTex: 'x = 30^\\circ, 90^\\circ',
        steps: [
          step('Write the left-hand side in the form R sin(x + α)', '\\sqrt{3}\\sin x + \\cos x = 2\\sin(x + 30^\\circ)'),
          step('Substitute and divide by 2', '2\\sin(x + 30^\\circ) = \\sqrt{3} \\;\\Rightarrow\\; \\sin(x + 30^\\circ) = \\frac{\\sqrt{3}}{2}'),
          step('Solve for 0° ≤ x + 30° ≤ 390°', 'x + 30^\\circ = 60^\\circ \\quad \\text{or} \\quad 120^\\circ'),
          step('Subtract 30°', 'x = 30^\\circ \\quad \\text{or} \\quad x = 90^\\circ'),
        ],
      },
      {
        tex: '\\sqrt{3}\\sin x + \\cos x = 0', answerTex: 'x = 150^\\circ, 330^\\circ',
        steps: [
          step('Write the left-hand side in the form R sin(x + α)', '\\sqrt{3}\\sin x + \\cos x = 2\\sin(x + 30^\\circ)'),
          step('Set the equation equal to 0 and divide by 2', '2\\sin(x + 30^\\circ) = 0 \\;\\Rightarrow\\; \\sin(x + 30^\\circ) = 0'),
          step('Solve for 0° ≤ x + 30° ≤ 390°', 'x + 30^\\circ = 180^\\circ \\quad \\text{or} \\quad 360^\\circ'),
          step('Subtract 30°', 'x = 150^\\circ \\quad \\text{or} \\quad x = 330^\\circ'),
        ],
      },
    ];
    const cs = pick(r, cases);
    return mk({ prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$ by first writing the left-hand side in the form $R\\sin(x + \\alpha)$.', tex: cs.tex, answerTex: cs.answerTex, steps: cs.steps, difficulty: level });
  },
});

// =====================================================================
// 18. Radians, arcs and sectors
// =====================================================================
topic({
  id: 'radians-sectors', area: 'pure', group: 'Trigonometry', order: 40,
  name: 'Arcs & sectors', blurb: 'Use radian measure for arc length, sector and segment area.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const rad = int(r, 3, 12);
    const angPool = [[1, 3], [2, 3], [1, 4], [3, 4], [5, 6], [5, 4], [7, 6], [1, 6]];
    if (level === 1) {
      const ang = pick(r, angPool), theta = rat(ang[0], ang[1]), arc = rat(rad * ang[0], ang[1]);
      return mk({
        prompt: 'A sector of a circle of radius ' + rad + ' cm has angle $\\theta$ radians. Find the arc length in terms of $\\pi$.',
        tex: '\\theta = ' + piRat(theta), answerTex: piRat(arc) + '\\text{ cm}', difficulty: level,
        steps: [
          step('Use arc length s = rθ', 's = ' + rad + ' \\times ' + piRat(theta)),
          step('Simplify', 's = ' + piRat(arc) + '\\text{ cm}'),
        ],
      });
    }
    if (level === 2) {
      const ang = pick(r, angPool), theta = rat(ang[0], ang[1]), area = rat(rad * rad * ang[0], 2 * ang[1]);
      return mk({
        prompt: 'A sector of a circle of radius ' + rad + ' cm has angle $\\theta$ radians. Find the area of the sector in terms of $\\pi$.',
        tex: '\\theta = ' + piRat(theta), answerTex: piRat(area) + '\\text{ cm}^{2}', difficulty: level,
        steps: [
          step('Use sector area A = ½r²θ', 'A = \\frac{1}{2} \\times ' + rad + '^{2} \\times ' + piRat(theta)),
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
      tex: '\\theta = ' + piRat(theta), answerTex: ans + '\\text{ cm}^{2}', difficulty: level,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const p = int(r, 1, 4), qv = int(r, 1, 4), ans = p + qv;
      return mk({
        prompt: 'Given that $\\log_{a} x = ' + p + '$ and $\\log_{a} y = ' + qv + '$, find the value of $\\log_{a}(xy)$.',
        tex: '', answerTex: String(ans), difficulty: level,
        steps: [
          step('Use the product law for logarithms', '\\log_{a}(xy) = \\log_{a} x + \\log_{a} y'),
          step('Substitute the given values', '= ' + p + ' + ' + qv + ' = ' + ans),
        ],
      });
    }
    if (level === 2) {
      const cases = [{ b: 2, q: 2, s: 4, t: -1 }, { b: 2, q: 3, s: 4, t: -2 }, { b: 2, q: 4, s: 8, t: -2 }, { b: 3, q: 2, s: 9, t: -1 }, { b: 3, q: 3, s: 9, t: -3 }, { b: 2, q: 3, s: 8, t: -1 }];
      const c = pick(r, cases), k = c.s + c.t, M = c.s * -c.t;
      return mk({
        prompt: 'Solve the equation.', tex: '\\log_{' + c.b + '} x + \\log_{' + c.b + '}(x - ' + k + ') = ' + c.q,
        answerTex: 'x = ' + c.s, difficulty: level,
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
    const a = pick(r, [2, 3, 5]), c = int(r, -2, 3), b = pick(r, [7, 10, 12, 20, 50, 75]);
    const x = Math.log(b) / Math.log(a) - c, ans = sig(x, 3);
    const cTex = c > 0 ? ' + ' + c : c < 0 ? ' - ' + (-c) : '';
    const shift = c > 0 ? ' - ' + c : c < 0 ? ' + ' + (-c) : '';
    return mk({
      prompt: 'Solve the equation, giving your answer to 3 significant figures.',
      tex: a + '^{x' + cTex + '} = ' + b, answerTex: 'x = ' + ans, difficulty: level, calc: true,
      steps: [
        step('Take natural logarithms of both sides', '\\ln(' + a + '^{x' + cTex + '}) = \\ln ' + b),
        step('Use the power law', '(x' + cTex + ')\\ln ' + a + ' = \\ln ' + b),
        step('Make x the subject', 'x = \\frac{\\ln ' + b + '}{\\ln ' + a + '}' + shift),
        step('Evaluate to 3 significant figures', 'x = ' + ans),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const decay = r() < 0.45, tUnit = decay ? 'years' : 'hours', vName = decay ? 'M' : 'N';
    if (level === 1) {
      const A = pick(r, [100, 200, 500, 1000, 2000, 5000]);
      const k = decay ? -pick(r, [0.05, 0.1, 0.2, 0.25]) : pick(r, [0.05, 0.1, 0.2, 0.25, 0.3]);
      const t = int(r, 2, 6), val = sig(A * Math.exp(k * t), 3);
      const kStr = (k < 0 ? '-' : '') + fmt(Math.abs(k), 2);
      const model = vName + ' = ' + A + 'e^{' + kStr + 't}';
      const prompt = decay
        ? 'The mass $M$ grams of a radioactive substance after $t$ years is modelled by $' + model + '$. Find the mass after ' + t + ' years, giving your answer to 3 significant figures.'
        : 'The number of bacteria $N$ after $t$ hours is modelled by $' + model + '$. Find the number of bacteria after ' + t + ' hours, giving your answer to 3 significant figures.';
      return mk({
        prompt: prompt, tex: model, answerTex: vName + ' = ' + val, difficulty: level, calc: true,
        steps: [
          step('Substitute t = ' + t, vName + ' = ' + A + 'e^{' + kStr + ' \\times ' + t + '}'),
          step('Evaluate the exponential', vName + ' = ' + A + ' \\times ' + fmt(Math.exp(k * t), 6)),
          step('Multiply and round to 3 significant figures', vName + ' = ' + val),
        ],
      });
    }
    let A, t1, mult, N1;
    do {
      A = pick(r, [100, 200, 500, 1000, 2000, 5000]); t1 = int(r, 2, 6);
      mult = decay ? pick(r, [0.5, 0.25, 0.4, 0.75, 0.2, 0.8, 0.6]) : pick(r, [2, 3, 4, 1.5, 2.5]);
      N1 = A * mult;
    } while (!Number.isInteger(N1));
    const k = Math.log(mult) / t1, kS = sig(k, 3), fn = t => A * Math.exp(k * t);
    const ymax = Math.max(A, fn(2 * t1)) * 1.1;
    if (level === 2) {
      const model = vName + ' = A e^{kt}';
      const prompt = decay
        ? 'The mass $M$ grams of a radioactive substance after $t$ years is modelled by $M = A e^{kt}$. Initially the mass is ' + A + ' grams, and after ' + t1 + ' years the mass is ' + N1 + ' grams. Find the value of $k$ to 3 significant figures.'
        : 'The number of bacteria $N$ after $t$ hours is modelled by $N = A e^{kt}$. Initially there are ' + A + ' bacteria, and after ' + t1 + ' hours there are ' + N1 + ' bacteria. Find the value of $k$ to 3 significant figures.';
      return mk({
        prompt: prompt, tex: '', answerTex: 'k = ' + kS, difficulty: level, calc: true,
        steps: [
          step('Use the initial value at t = 0 to find A', 't = 0: \\quad ' + A + ' = A e^{0} \\;\\Rightarrow\\; A = ' + A),
          step('Substitute the second data point', N1 + ' = ' + A + 'e^{' + t1 + 'k}'),
          step('Divide by ' + A, 'e^{' + t1 + 'k} = ' + fmt(mult, 3)),
          step('Take natural logs of both sides', t1 + 'k = \\ln ' + fmt(mult, 3)),
          step('Solve for k', 'k = \\frac{\\ln ' + fmt(mult, 3) + '}{' + t1 + '} = ' + kS + ' \\quad (3 \\text{ s.f.})'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: 2 * t1, ymin: 0, ymax: ymax, aria: 'Exponential model with the two data points', xlabel: 't (' + tUnit + ')', ylabel: vName,
          curves: [{ fn, cls: 1, label: model.replace('A e^{kt}', A + 'e^{' + kS + 't}'), from: 0, to: 2 * t1 }],
          points: [{ x: 0, y: A, cls: 2, label: '(0, ' + A + ')' }, { x: t1, y: N1, cls: 2, label: '(' + t1 + ', ' + N1 + ')' }],
        },
      });
    }
    const ratio = decay ? pick(r, [0.1, 0.2, 0.05]) : pick(r, [4, 5, 8, 10, 20]);
    const target = A * ratio, ratioStr = String(Number(ratio.toFixed(6)));
    const t = Math.log(ratio) / k, ans = sig(t, 3);
    const model = vName + ' = ' + A + 'e^{' + kS + 't}';
    const prompt = decay
      ? 'The mass $M$ grams of a radioactive substance after $t$ years is modelled by $M = A e^{kt}$. Initially the mass is ' + A + ' grams, and after ' + t1 + ' years the mass is ' + N1 + ' grams. Find the time when the mass reaches ' + target + ' grams, giving your answer to 3 significant figures.'
      : 'The number of bacteria $N$ after $t$ hours is modelled by $N = A e^{kt}$. Initially there are ' + A + ' bacteria, and after ' + t1 + ' hours there are ' + N1 + ' bacteria. Find the time when the number of bacteria reaches ' + target + ', giving your answer to 3 significant figures.';
    return mk({
      prompt: prompt, tex: '', answerTex: 't = ' + ans + ' ' + tUnit, difficulty: level, calc: true,
      steps: [
        step('Use the two data points to find k', N1 + ' = ' + A + 'e^{' + t1 + 'k} \\;\\Rightarrow\\; e^{' + t1 + 'k} = ' + fmt(mult, 3) + ' \\;\\Rightarrow\\; k = \\frac{\\ln ' + fmt(mult, 3) + '}{' + t1 + '} = ' + kS),
        step('Set the model equal to the target value', vName + ' = ' + A + 'e^{kt} = ' + target),
        step('Divide by ' + A + ' and take natural logs', 'e^{kt} = ' + ratioStr + ' \\;\\Rightarrow\\; kt = \\ln ' + ratioStr + ' \\;\\Rightarrow\\; t = \\frac{\\ln ' + ratioStr + '}{k}'),
        step('Substitute k and evaluate to 3 significant figures', 't = ' + t1 + ' \\times \\frac{\\ln ' + ratioStr + '}{\\ln ' + fmt(mult, 3) + '} = ' + ans + ' \\text{ ' + tUnit + '}'),
      ],
    });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
