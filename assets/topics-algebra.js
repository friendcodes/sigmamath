/* pure maths topics: algebra, coordinate geometry, sequences, trig and exponentials */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, polyTex, linear, linFactor, cubicFromRoots, nCr, int, nz, pick, gcd } = U;

function surdSum(a, b, c) {
  let s = '';
  if (a !== 0) s += String(a);
  if (b !== 0) {
    const abs = Math.abs(b), term = (abs === 1 ? '' : abs) + '\\sqrt{' + c + '}';
    if (!s) s += (b < 0 ? '-' : '') + term; else s += (b < 0 ? ' - ' : ' + ') + term;
  }
  return s || '0';
}
function surdFracTex(A, B, c, D) {
  if (D < 0) { A = -A; B = -B; D = -D; }
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), D);
  A /= g; B /= g; D /= g;
  const num = surdSum(A, B, c);
  return D === 1 ? num : '\\frac{' + num + '}{' + D + '}';
}
function linDen(r) { return r === 0 ? 'x' : r > 0 ? 'x - ' + r : 'x + ' + (-r); }
function linBracket(r) { return r === 0 ? 'x' : '(' + linDen(r) + ')'; }
function linAX(a, b, v) {
  v = v || 'x';
  if (b === 0) return a === 1 ? v : a + v;
  if (a === 1) return linFactor(b, v);
  return '(' + a + v + (b > 0 ? ' + ' + b : ' - ' + (-b)) + ')';
}
function ordinal(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')); }
function piRat(k) {
  if (k.n === 0) return '0';
  const sign = k.n < 0 ? '-' : '', a = Math.abs(k.n);
  if (k.d === 1) return sign + (a === 1 ? '' : a) + '\\pi';
  return sign + '\\frac{' + (a === 1 ? '' : a) + '\\pi}{' + k.d + '}';
}
function degTex(v) { return fmt(v, 2) + '^\\circ'; }
function polyCircleTex(D, E, F) {
  let s = 'x^{2} + y^{2}';
  if (D) s += (D > 0 ? ' + ' : ' - ') + (Math.abs(D) === 1 ? '' : Math.abs(D)) + 'x';
  if (E) s += (E > 0 ? ' + ' : ' - ') + (Math.abs(E) === 1 ? '' : Math.abs(E)) + 'y';
  if (F) s += (F > 0 ? ' + ' : ' - ') + Math.abs(F);
  return s;
}
function signedSum(vals) { return vals.map((v, i) => i === 0 ? String(v) : (v < 0 ? ' - ' + (-v) : ' + ' + v)).join(''); }
function addFracTerms(terms) {
  return terms.map((t, i) => {
    const body = '\\frac{' + Math.abs(t.c) + '}{' + t.den + '}';
    if (i === 0) return (t.c < 0 ? '-' : '') + body;
    return (t.c < 0 ? ' - ' : ' + ') + body;
  }).join('');
}
function addFracTermsAfterOne(terms) {
  return terms.map(t => {
    const body = '\\frac{' + Math.abs(t.c) + '}{' + t.den + '}';
    return t.c < 0 ? ' - ' + body : ' + ' + body;
  }).join('');
}
function lineTex(mp, c) {
  const cRat = (c && c.n !== undefined && c.d !== undefined) ? c : rat(c, 1);
  let s;
  if (mp.d === 1) s = mp.n === 1 ? 'x' : mp.n === -1 ? '-x' : mp.n + 'x';
  else s = (mp.n < 0 ? '-' : '') + '\\frac{' + Math.abs(mp.n) + '}{' + mp.d + '}x';
  if (cRat.n > 0) s += ' + ' + ratTex(cRat); else if (cRat.n < 0) s += ' - ' + ratTex(rat(-cRat.n, cRat.d));
  return 'y = ' + s;
}
function rootTex(k) { return k.d === 1 ? String(k.n) : ratTex(k); }
function genBinom(alpha, k) {
  let t = rat(1, 1);
  for (let i = 0; i < k; i++) t = U.ratMul(t, rat(alpha.n - i * alpha.d, alpha.d));
  for (let i = 2; i <= k; i++) t = U.ratMul(t, rat(1, i));
  return t;
}
function trigValue(fn, key) {
  const T = {
    sin: {
      '0': ['0', [0, 180]], '1/2': ['\\frac{1}{2}', [30, 150]], '-1/2': ['-\\frac{1}{2}', [210, 330]],
      'sqrt2/2': ['\\frac{\\sqrt{2}}{2}', [45, 135]], '-sqrt2/2': ['-\\frac{\\sqrt{2}}{2}', [225, 315]],
      'sqrt3/2': ['\\frac{\\sqrt{3}}{2}', [60, 120]], '-sqrt3/2': ['-\\frac{\\sqrt{3}}{2}', [240, 300]],
      '1': ['1', [90]], '-1': ['-1', [270]],
    },
    cos: {
      '0': ['0', [90, 270]], '1/2': ['\\frac{1}{2}', [60, 300]], '-1/2': ['-\\frac{1}{2}', [120, 240]],
      'sqrt2/2': ['\\frac{\\sqrt{2}}{2}', [45, 315]], '-sqrt2/2': ['-\\frac{\\sqrt{2}}{2}', [135, 225]],
      'sqrt3/2': ['\\frac{\\sqrt{3}}{2}', [30, 330]], '-sqrt3/2': ['-\\frac{\\sqrt{3}}{2}', [150, 210]],
      '1': ['1', [0]], '-1': ['-1', [180]],
    },
    tan: {
      '0': ['0', [0]], '1': ['1', [45]], '-1': ['-1', [135]], 'sqrt3': ['\\sqrt{3}', [60]], '-sqrt3': ['-\\sqrt{3}', [120]],
      '1/sqrt3': ['\\frac{1}{\\sqrt{3}}', [30]], '-1/sqrt3': ['-\\frac{1}{\\sqrt{3}}', [150]],
    },
  };
  return T[fn][key];
}
function solveTrigDeg(fn, key, A, B, lo, hi) {
  const v = trigValue(fn, key), period = fn === 'tan' ? 180 : 360;
  const tLo = A * lo + B, tHi = A * hi + B, out = [];
  v[1].forEach(base => {
    for (let k = -8; k <= 8; k++) {
      const th = base + k * period;
      if (th < tLo - 1e-9 || th > tHi + 1e-9) continue;
      const x = (th - B) / A;
      if (x >= lo - 1e-9 && x <= hi + 1e-9) out.push(Math.round(x * 100) / 100);
    }
  });
  return [...new Set(out)].sort((a, b) => a - b);
}
function sumAP(a, d, n) { return n / 2 * (2 * a + (n - 1) * d); }
// little helpers for signs and brackets like (x - h)
function signed(v) { return v < 0 ? '- ' + (-v) : v > 0 ? '+ ' + v : ''; }
function shiftInner(v, name) { name = name || 'x'; if (v === 0) return name; return v > 0 ? name + ' - ' + v : name + ' + ' + (-v); }
function minusRat(k) { return k.n > 0 ? '- ' + ratTex(k) : k.n < 0 ? '+ ' + ratTex(rat(-k.n, k.d)) : '0'; }
function plusRat(k) { return k.n > 0 ? ' + ' + ratTex(k) : k.n < 0 ? ' - ' + ratTex(rat(-k.n, k.d)) : ''; }
function wrap(v) { return v < 0 ? '(' + v + ')' : String(v); }

// indices and surds. quick warm ups on powers and roots
topic({
  id: 'indices-surds', area: 'pure', group: 'Algebra & functions', order: 10,
  name: 'Indices & surds', blurb: 'Use rational indices, simplify surds and solve linked equations.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const b1 = pick(r, [2, 3, 5]), q1 = pick(r, [2, 3]), m1 = int(r, 1, q1 - 1);
        const b2 = pick(r, [2, 3]), q2 = pick(r, [2, 3]), m2 = int(r, 1, q2 - 1);
        const N1 = Math.pow(b1, q1), N2 = Math.pow(b2, q2), v1 = Math.pow(b1, m1), v2 = Math.pow(b2, m2), ans = v1 + v2;
        return mk({
          hint: 'Rewrite each power as a root: $' + N1 + '^{' + m1 + '/' + q1 + '} = ' + b1 + '^{' + m1 + '}$. Do the same for the second power, then add.',
          prompt: 'Evaluate the expression without a calculator. Give your answer as an integer.', tex: N1 + '^{\\frac{' + m1 + '}{' + q1 + '}} + ' + N2 + '^{\\frac{' + m2 + '}{' + q2 + '}}', answerTex: String(ans), difficulty: 1, calc: false,
          steps: [step('Rewrite each power using roots', N1 + '^{\\frac{' + m1 + '}{' + q1 + '}} = (\\sqrt[' + q1 + ']{' + N1 + '})^{' + m1 + '} = ' + b1 + '^{' + m1 + '} = ' + v1), step('Do the same for the second power', N2 + '^{\\frac{' + m2 + '}{' + q2 + '}} = ' + b2 + '^{' + m2 + '} = ' + v2), step('Add', v1 + ' + ' + v2 + ' = ' + ans)],
        });
      }
      if (kind === 2) {
        const c = pick(r, [2, 3, 5, 6, 7]), a = int(r, 3, 7), b = int(r, 1, a - 1);
        const m = a * a * c, n = b * b * c, ans = surdSum(0, a - b, c);
        return mk({
          hint: 'Write each surd as a multiple of $\\sqrt{' + c + '}$ by taking out the largest square factor of ' + m + ' and ' + n + ', then subtract the coefficients.',
          prompt: 'Simplify the expression, giving your answer in the form $k\\sqrt{c}$.', tex: '\\sqrt{' + m + '} - \\sqrt{' + n + '}', answerTex: ans, difficulty: 1, calc: false,
          steps: [step('Take out the largest square factor', '\\sqrt{' + m + '} = ' + a + '\\sqrt{' + c + '}'), step('', '\\sqrt{' + n + '} = ' + b + '\\sqrt{' + c + '}'), step('Subtract like surds', a + '\\sqrt{' + c + '} - ' + b + '\\sqrt{' + c + '} = ' + ans)],
        });
      }
      const pair = pick(r, [[4, 8, 2], [9, 27, 3]]), A = pair[0], B = pair[1], base = pair[2];
      const c = int(r, -3, 3), d = int(r, -3, 3), x = 2 * c - 3 * d;
      return mk({
        hint: 'Write both sides as powers of ' + base + ': ' + A + ' = ' + base + '^{2} and ' + B + ' = ' + base + '^{3}. Then equate the indices.',
        prompt: 'Solve the equation for $x$. Write every power with the same prime base first.', tex: A + '^{' + polyTex([[1, 1], [c, 0]]) + '} = ' + B + '^{' + polyTex([[1, 1], [d, 0]]) + '}', answerTex: 'x = ' + x, difficulty: 1, calc: false,
        steps: [step('Write both sides as powers of ' + base, base + '^{2(' + polyTex([[1, 1], [c, 0]]) + ')} = ' + base + '^{3(' + polyTex([[1, 1], [d, 0]]) + ')}'), step('Equate the indices', '2(x ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + ') = 3(x ' + (d < 0 ? '- ' + (-d) : '+ ' + d) + ')'), step('Expand and solve', '2x ' + (2 * c < 0 ? '- ' + (-2 * c) : '+ ' + 2 * c) + ' = 3x ' + (3 * d < 0 ? '- ' + (-3 * d) : '+ ' + 3 * d) + ' \\;\\Rightarrow\\; x = ' + x)],
      });
    }
    if (level === 2) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const c = pick(r, [2, 3, 5, 6, 7]), a = int(r, 1, 5), b = int(r, 1, 4), d = int(r, 1, 5), e = pick(r, [-3, -2, -1, 1, 2, 3]);
        const P = a * d + b * e * c, Q = a * e + b * d, ans = surdSum(P, Q, c);
        const ex1 = '(' + surdSum(a, b, c) + ')(' + surdSum(d, e, c) + ')';
        return mk({
          hint: 'Expand using FOIL, replace each $\\sqrt{' + c + '}^{2}$ with ' + c + ', then collect the rational part and the surd part separately.',
          prompt: 'Expand and simplify the expression. Give your answer in the form $p + q\\sqrt{c}$, where $p$ and $q$ are integers.', tex: ex1, answerTex: ans, difficulty: 2, calc: false,
          steps: [step('Expand every pair of terms', a + '\\times ' + d + ' + ' + a + '\\times ' + (e < 0 ? '(' + e + ')' : e) + '\\sqrt{' + c + '} + ' + b + '\\times ' + d + '\\sqrt{' + c + '} + ' + b + '\\times ' + (e < 0 ? '(' + e + ')' : e) + '\\times ' + c), step('Collect rational and surd terms', '(' + (a * d + b * e * c) + ') + (' + (a * e + b * d) + ')\\sqrt{' + c + '}'), step('Simplify', ans)],
        });
      }
      if (kind === 2) {
        const c = pick(r, [2, 3, 5, 6, 7]), a = int(r, 2, 5), b = pick(r, [1, 2, 3]), p = int(r, 1, 5), q = pick(r, [-3, -2, -1, 1, 2, 3]);
        const D = a * a - b * b * c, A = p * a - q * b * c, B = q * a - p * b, ans = surdFracTex(A, B, c, D);
        return mk({
          hint: 'Multiply numerator and denominator by the conjugate $' + surdSum(a, -b, c) + '$. The denominator becomes $a^{2} - b^{2}c$.',
          prompt: 'Rationalise the denominator and simplify fully.', tex: '\\frac{' + surdSum(p, q, c) + '}{' + surdSum(a, b, c) + '}', answerTex: ans, altAnswers: ['\\frac{' + surdSum(A, B, c) + '}{' + D + '}'], difficulty: 2, calc: false,
          steps: [step('Multiply numerator and denominator by the conjugate', '\\frac{' + surdSum(p, q, c) + '}{' + surdSum(a, b, c) + '} \\times \\frac{' + surdSum(a, -b, c) + '}{' + surdSum(a, -b, c) + '}'), step('Expand the denominator using a difference of two squares', '(' + a + ')^{2} - (' + b + '\\sqrt{' + c + '})^{2} = ' + a * a + ' - ' + b * b * c + ' = ' + D), step('Expand the numerator and simplify', '\\frac{' + surdSum(A, B, c) + '}{' + D + '} = ' + ans)],
        });
      }
      const p = int(r, 1, 3), q = int(r, p + 1, 5);
      return mk({
        hint: 'Let $y = x^{1/3}$, so $x^{2/3} = y^{2}$. Factorise the quadratic in $y$, then cube each positive root.',
        prompt: 'Solve the equation for $x > 0$. Give your answers exactly.', tex: 'x^{\\frac{2}{3}} - ' + (p + q) + 'x^{\\frac{1}{3}} + ' + p * q + ' = 0', answerTex: 'x = ' + Math.pow(p, 3) + ' \\text{ or } x = ' + Math.pow(q, 3), difficulty: 2, calc: false,
        steps: [step('Let $y = x^{1/3}$, so $x^{2/3} = y^{2}$', 'y^{2} - ' + (p + q) + 'y + ' + p * q + ' = 0'), step('Factorise', '(y - ' + p + ')(y - ' + q + ') = 0 \\;\\Rightarrow\\; y = ' + p + ' \\text{ or } y = ' + q), step('Cube both values, since x = y³ and x > 0', 'x = ' + Math.pow(p, 3) + ' \\text{ or } x = ' + Math.pow(q, 3))],
      });
    }
    const kind = r.int(1, 3);
    if (kind === 1) {
      const c = pick(r, [2, 3, 5]), a = int(r, 2, 4), b = pick(r, [1, 2]), p = int(r, 1, 4), q = int(r, 1, 4);
      const D = a * a - b * b * c, A = a * (p + q), B = b * (q - p), ans = surdFracTex(A, B, c, D);
      const expr = '\\frac{' + p + '}{' + surdSum(a, b, c) + '} + \\frac{' + q + '}{' + surdSum(a, -b, c) + '}';
      return mk({
        hint: 'Rewrite each fraction with the conjugate denominator so both have the common denominator $(a + b\\sqrt{c})(a - b\\sqrt{c})$, then add the numerators.',
        prompt: 'Show that the expression can be written as a single fraction with a rational denominator. Give the simplified result.', tex: expr, answerTex: ans, difficulty: 3, calc: false,
        steps: [step('Write both fractions over the common denominator (a + b√c)(a − b√c)', '\\frac{' + p + '(' + surdSum(a, -b, c) + ') + ' + q + '(' + surdSum(a, b, c) + ')}{' + a + '^{2} - (' + b + '\\sqrt{' + c + '})^{2}}'), step('Simplify the denominator', a * a + ' - ' + b * b * c + ' = ' + D), step('Expand and collect the numerator', surdSum(A, B, c)), step('Write the simplified fraction', ans)],
      });
    }
    if (kind === 2) {
      const base = pick(r, [2, 3]), u = int(r, 1, 2), v = int(r, u + 1, 3), y1 = Math.pow(base, u), y2 = Math.pow(base, v), K = y1 + y2, M = y1 * y2;
      return mk({
        hint: 'Let $y = ' + base + '^{x}$ so the equation becomes $y^{2} - ' + K + 'y + ' + M + ' = 0$. Factorise in $y$, then rewrite $' + base + '^{x} = ' + base + '^{' + u + '}$ as $x = ' + u + '$.',
        prompt: 'Solve the equation for $x$. The equation is quadratic in $' + base + '^{x}$.', tex: base + '^{2x} - ' + K + '\\times ' + base + '^{x} + ' + M + ' = 0', answerTex: 'x = ' + u + ' \\text{ or } x = ' + v, difficulty: 3, calc: false,
        steps: [step('Let $y = ' + base + '^{x}$', 'y^{2} - ' + K + 'y + ' + M + ' = 0'), step('Factorise', '(y - ' + y1 + ')(y - ' + y2 + ') = 0 \\;\\Rightarrow\\; y = ' + y1 + ' \\text{ or } y = ' + y2), step('Replace y and solve for x', base + '^{x} = ' + base + '^{' + u + '} \\text{ or } ' + base + '^{x} = ' + base + '^{' + v + '} \\;\\Rightarrow\\; x = ' + u + ' \\text{ or } x = ' + v)],
      });
    }
    const d = pick(r, [1, 2]), v0 = int(r, 2, 6), u0 = v0 + d, B = int(r, -4, 6), A = B + u0 * u0 - v0 * v0, x = v0 * v0 - B;
    const xA = 'x' + signed(A), xB = 'x' + signed(B);
    return mk({
      hint: 'Let $u = \\sqrt{' + xA + '}$ and $v = \\sqrt{' + xB + '}$. Use $u^{2} - v^{2} = ' + (A - B) + '$ with $u - v = ' + d + '$ to find $u + v$, then solve for $u$, $v$ and finally $x$.',
      prompt: 'Solve the equation for $x$. Check that your answer satisfies the original equation.', tex: '\\sqrt{' + xA + '} - \\sqrt{' + xB + '} = ' + d, answerTex: 'x = ' + x, difficulty: 3, calc: false,
      steps: [step('Let u = √(x + A) and v = √(x + B), so u − v = ' + d, 'u - v = ' + d), step('Use u² − v² = (x + A) − (x + B) = ' + (A - B), 'u + v = \\frac{' + (A - B) + '}{' + d + '} = ' + (u0 + v0)), step('Add and subtract the two equations', 'u = ' + u0 + ', \\quad v = ' + v0), step('Solve v² = x + B for x', xB + ' = ' + (v0 * v0) + ' \\;\\Rightarrow\\; x = ' + x), step('Check in the original equation', '\\sqrt{' + (x + A) + '} - \\sqrt{' + (x + B) + '} = ' + u0 + ' - ' + v0 + ' = ' + d)],
    });
  },
});

// quadratics. solving, completing the square and discriminants
topic({
  id: 'quadratics', area: 'pure', group: 'Algebra & functions', order: 20,
  name: 'Quadratics', blurb: 'Solve, complete the square and use the discriminant in harder problems.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const p = int(r, 2, 3), q = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), s = int(r, 2, 3), t = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]);
        const A = p * s, B = p * t + s * q, C = q * t, r1 = rat(-q, p), r2 = rat(-t, s);
        if (r1.n * r2.d === r2.n * r1.d) return mk({ hint: 'Factorise the quadratic into two linear brackets and set each factor equal to zero.',  prompt: 'Solve the equation.', tex: polyTex([[A, 2], [B, 1], [C, 0]]) + ' = 0', answerTex: 'x = ' + rootTex(r1), difficulty: 1, calc: false, steps: [step('Factorise', '(' + p + 'x ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ')(' + s + 'x ' + (t < 0 ? '- ' + (-t) : '+ ' + t) + ') = 0'), step('Solve each factor', 'x = ' + rootTex(r1)), step('State the answer', 'x = ' + rootTex(r1))] });
        return mk({
          hint: 'Factorise into $( ' + p + 'x ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ')( ' + s + 'x ' + (t < 0 ? '- ' + (-t) : '+ ' + t) + ') = 0$, then solve each linear factor for $x$.',
          prompt: 'Solve the quadratic equation. Give your answers as exact fractions.', tex: polyTex([[A, 2], [B, 1], [C, 0]]) + ' = 0', answerTex: 'x = ' + rootTex(r1) + ' \\text{ or } x = ' + rootTex(r2), difficulty: 1, calc: false,
          steps: [step('Factorise into two linear factors', '(' + p + 'x ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ')(' + s + 'x ' + (t < 0 ? '- ' + (-t) : '+ ' + t) + ') = 0'), step('Set each factor equal to zero', p + 'x ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ' = 0 \\;\\Rightarrow\\; x = ' + rootTex(r1) + ', \\qquad ' + s + 'x ' + (t < 0 ? '- ' + (-t) : '+ ' + t) + ' = 0 \\;\\Rightarrow\\; x = ' + rootTex(r2)), step('Write both solutions', 'x = ' + rootTex(r1) + ' \\text{ or } x = ' + rootTex(r2))],
        });
      }
      if (kind === 2) {
        const a = pick(r, [2, 3]), k = nz(r, -4, 4), d = nz(r, -7, 7), b = 2 * a * k, c = a * k * k + d;
        const ans = a + linFactor(-k) + '^{2} ' + (d > 0 ? '+ ' + d : '- ' + (-d)) + '; \\quad \\text{minimum } (' + (-k) + ', ' + d + ')';
        return mk({
          hint: 'Factor out ' + a + ' from the $x$-terms, complete the square inside the bracket, then read the minimum point from the completed square form.',
          prompt: 'Write the expression in the form $a(x + b)^{2} + c$, and state the coordinates of the minimum point on its graph.', tex: polyTex([[a, 2], [b, 1], [c, 0]]), answerTex: ans, difficulty: 1, calc: false,
          steps: [step('Factor out the coefficient of x² from the first two terms', a + '\\left(x^{2} ' + signed(b / a) + 'x\\right) ' + signed(c)), step('Complete the square inside the bracket: halve the coefficient of x', a + '\\left[' + linFactor(-k) + '^{2} - ' + k * k + '\\right] ' + signed(c)), step('Expand the outer bracket', a + linFactor(-k) + '^{2} - ' + a * k * k + ' ' + signed(c) + ' = ' + a + linFactor(-k) + '^{2} ' + (d > 0 ? '+ ' + d : '- ' + (-d))), step('Read off the minimum point from the completed square form', '\\text{minimum at } (' + (-k) + ', ' + d + ')')],
          solutionGraph: { type: 'plot', xmin: -k - 4, xmax: -k + 4, ymin: d - 6, ymax: d + 12, aria: 'Graph of the quadratic', xlabel: 'x', ylabel: 'y', curves: [{ fn: x => a * x * x + b * x + c, cls: 1, label: 'y = ' + polyTex([[a, 2], [b, 1], [c, 0]]) }], points: [{ x: -k, y: d, cls: 2, label: '(' + (-k) + ', ' + d + ')' }] },
        });
      }
      const n = int(r, 2, 6), d = int(r, 1, 5), k1 = -d + 2 * n, k2 = -d - 2 * n;
      return mk({
        hint: 'Two equal roots means the discriminant is zero. Set $(k + ' + d + ')^{2} - 4(' + n * n + ') = 0$ and solve for $k$.',
        prompt: 'The quadratic equation has two equal real roots. Find the possible values of the constant $k$.', tex: 'x^{2} + (k + ' + d + ')x + ' + n * n + ' = 0', answerTex: 'k = ' + k1 + ' \\text{ or } k = ' + k2, difficulty: 1, calc: false,
        steps: [step('Two equal roots means the discriminant is zero', 'b^{2} - 4ac = 0'), step('Substitute a = 1, b = k + ' + d + ', c = ' + n * n, '(k + ' + d + ')^{2} - 4(1)(' + n * n + ') = 0'), step('Solve the resulting equation', '(k + ' + d + ')^{2} = ' + 4 * n * n + ' \\;\\Rightarrow\\; k + ' + d + ' = \\pm ' + 2 * n), step('State both values', 'k = ' + k1 + ' \\text{ or } k = ' + k2)],
      });
    }
    if (level === 2) {
      const kind = r.int(1, 4);
      if (kind === 1) {
        const p = int(r, 1, 3), q = int(r, p + 1, 5);
        return mk({
          hint: 'Let $y = x^{2}$ to get a quadratic in $y$. Solve for $y = ' + p * p + '$ and $y = ' + q * q + '$, then take the positive and negative square roots.',
          prompt: 'Solve the equation. Give all four real solutions.', tex: 'x^{4} - ' + (p * p + q * q) + 'x^{2} + ' + p * p * q * q + ' = 0', answerTex: 'x = \\pm ' + p + ', \\; x = \\pm ' + q, difficulty: 2, calc: false,
          steps: [step('Let y = x²', 'y^{2} - ' + (p * p + q * q) + 'y + ' + p * p * q * q + ' = 0'), step('Factorise in y', '(y - ' + p * p + ')(y - ' + q * q + ') = 0 \\;\\Rightarrow\\; y = ' + p * p + ' \\text{ or } y = ' + q * q), step('Solve x² = ' + p * p + ' and x² = ' + q * q, 'x = \\pm ' + p + ' \\text{ or } x = \\pm ' + q)],
        });
      }
      if (kind === 2) {
        const m = pick(r, [2, 3, 4]), h = nz(r, -4, 4), A = int(r, 1, 8), b = 2 * m * h, c = A - m * h * h;
        return mk({
          hint: 'Factor out $- ' + m + '$ from the $x$-terms, complete the square inside the bracket, then read off the maximum value from the completed square form.',
          prompt: 'Write the expression in the form $A - m(x - h)^{2}$ and hence state the maximum value and the range of the function $y = ' + polyTex([[-m, 2], [b, 1], [c, 0]]) + '$.', tex: polyTex([[-m, 2], [b, 1], [c, 0]]), answerTex: A + ' - ' + m + '(x ' + (h > 0 ? '- ' + h : '+ ' + (-h)) + ')^{2}; \\quad \\max = ' + A + ', \\; y \\le ' + A, difficulty: 2, calc: false,
          steps: [step('Factor out −' + m + ' from the x-terms', '-' + m + '\\left(x^{2} ' + signed(-2 * h) + 'x\\right) ' + signed(c)), step('Complete the square inside the bracket', '-' + m + '\\left[' + linFactor(h) + '^{2} - ' + h * h + '\\right] ' + signed(c)), step('Expand and simplify', A + ' - ' + m + linFactor(h) + '^{2}'), step('The squared term is never negative, so the maximum is ' + A + ' and y ≤ ' + A, '\\text{maximum } = ' + A + ', \\qquad y \\le ' + A)],
        });
      }
      if (kind === 3) {
        const m = pick(r, [-3, -2, -1, 1, 2, 3]), t = nz(r, -3, 3), b = m + 2 * t, d = int(r, -5, 5), k = d - t * t;
        const curve = polyTex([[1, 2], [b, 1], [d, 0]]);
        return mk({
          hint: 'Substitute the line into the curve, write the resulting quadratic in $x$, and set its discriminant $b^{2} - 4ac = 0$ to solve for $k$.',
          prompt: 'The line $y = ' + polyTex([[m, 1]]) + ' + k$ is a tangent to the curve $y = ' + curve + '$. Find the value of $k$.', tex: 'y = ' + curve + ' \\qquad y = ' + polyTex([[m, 1]]) + ' + k', answerTex: 'k = ' + k, difficulty: 2, calc: false,
          steps: [step('A tangent meets the curve at exactly one point, so substitute and set the discriminant to zero', curve + ' = ' + m + 'x + k'), step('Rearrange to form a quadratic in x', 'x^{2} ' + signed(b - m) + 'x + (' + d + ' - k) = 0'), step('Set b² − 4ac = 0', '(' + (b - m) + ')^{2} - 4(' + d + ' - k) = 0'), step('Solve for k', d + ' - k = ' + t * t + ' \\;\\Rightarrow\\; k = ' + k)],
        });
      }
      const p = int(r, 1, 5), q = pick(r, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); if (p === q) return mk({ hint: 'Write the equation as a perfect square and solve the repeated root for $x$.',  prompt: 'The equation has roots α and β. Find α² + β².', tex: 'x^{2} - ' + 2 * p + 'x + ' + p * p + ' = 0', answerTex: String(2 * p * p), difficulty: 2, calc: false, steps: [step('The equation is (x − ' + p + ')² = 0', '(x - ' + p + ')^{2} = 0'), step('The roots are equal: α = β = ' + p, '\\alpha = \\beta = ' + p), step('α² + β² = ' + p + '² + ' + p + '²', String(2 * p * p))] });
      const S = p + q, P = p * q, ans = S * S - 2 * P;
      return mk({
        hint: 'Use Vieta: $\\alpha + \\beta = ' + S + '$ and $\\alpha\\beta = ' + P + '$. Then $\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta$.',
        prompt: 'The roots of the equation are $\\alpha$ and $\\beta$. Find the exact value of $\\alpha^{2} + \\beta^{2}$.', tex: polyTex([[1, 2], [-S, 1], [P, 0]]), answerTex: String(ans), difficulty: 2, calc: false,
        steps: [step('Use Vieta’s formulas', '\\alpha + \\beta = ' + S + ', \\qquad \\alpha\\beta = ' + P), step('Write α² + β² in terms of the sum and product', '\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta'), step('Substitute and evaluate', '(' + S + ')^{2} - 2(' + P + ') = ' + ans)],
      });
    }
    const kind = r.int(1, 4);
    if (kind === 1) {
      let p = pick(r, [-4, -3, -2, -1, 1, 2, 3]), q = int(r, p + 2, 5);
      while (q === 0) q = int(r, p + 2, 5);
      const S = p + q, P = p * q, k = nz(r, -3, 3);
      const bk = k < 0 ? ' - ' + (-k) : ' + ' + k;
      const choice = r.int(1, 3);
      if (choice === 1) {
        const S2 = S + 2 * k, P2 = P + k * S + k * k;
        return mk({
          hint: 'Find the new sum $(' + S + ') + 2(' + k + ')$ and the new product $(' + P + ') + (' + k + ')(' + S + ') + (' + k + ')^{2}$, then write $x^{2} - (\\text{sum})x + (\\text{product}) = 0$.',
          prompt: 'The roots of the quadratic equation are $\\alpha$ and $\\beta$. Find a quadratic equation, with integer coefficients, whose roots are $\\alpha' + bk + '$ and $\\beta' + bk + '$.', tex: polyTex([[1, 2], [-S, 1], [P, 0]]), answerTex: polyTex([[1, 2], [-S2, 1], [P2, 0]]) + ' = 0', difficulty: 3, calc: false,
          steps: [step('Use Vieta’s formulas on the given equation', '\\alpha + \\beta = ' + S + ', \\qquad \\alpha\\beta = ' + P), step('Find the sum of the new roots', '(\\alpha' + bk + ') + (\\beta' + bk + ') = ' + S + (2 * k === 0 ? '' : ' ' + signed(2 * k)) + ' = ' + S2), step('Find the product of the new roots', '(\\alpha' + bk + ')(\\beta' + bk + ') = \\alpha\\beta ' + signed(k) + '(\\alpha + \\beta) + ' + k * k + ' = ' + P2), step('Write x² − (sum)x + product = 0', polyTex([[1, 2], [-S2, 1], [P2, 0]]) + ' = 0')],
        });
      }
      if (choice === 2) {
        return mk({
          hint: 'The new sum is $\\frac{\\alpha + \\beta}{\\alpha\\beta}$ and the new product is $\\frac{1}{\\alpha\\beta}$. Write $x^{2} - (\\text{sum})x + (\\text{product}) = 0$ and clear fractions.',
          prompt: 'The roots of the quadratic equation are $\\alpha$ and $\\beta$. Find a quadratic equation with integer coefficients whose roots are $\\frac{1}{\\alpha}$ and $\\frac{1}{\\beta}$.', tex: polyTex([[1, 2], [-S, 1], [P, 0]]), answerTex: polyTex([[P, 2], [-S, 1], [1, 0]]) + ' = 0', difficulty: 3, calc: false,
          steps: [step('Use Vieta’s formulas', '\\alpha + \\beta = ' + S + ', \\qquad \\alpha\\beta = ' + P), step('New sum = 1/α + 1/β = (α + β)/(αβ)', ratTex(rat(S, P))), step('New product = 1/(αβ)', ratTex(rat(1, P))), step('Write x² − (sum)x + product = 0 and multiply by ' + P, 'x^{2} ' + minusRat(rat(S, P)) + 'x' + plusRat(rat(1, P)) + ' = 0 \\;\\Rightarrow\\; ' + polyTex([[P, 2], [-S, 1], [1, 0]]) + ' = 0')],
        });
      }
      const S2 = S * S - 2 * P, P2 = P * P;
      return mk({
        hint: 'The new sum is $\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta$ and the new product is $(\\alpha\\beta)^{2}$. Then form the quadratic.',
        prompt: 'The roots of the quadratic equation are $\\alpha$ and $\\beta$. Find a quadratic equation with integer coefficients whose roots are $\\alpha^{2}$ and $\\beta^{2}$.', tex: polyTex([[1, 2], [-S, 1], [P, 0]]), answerTex: polyTex([[1, 2], [-S2, 1], [P2, 0]]) + ' = 0', difficulty: 3, calc: false,
        steps: [step('Use Vieta’s formulas', '\\alpha + \\beta = ' + S + ', \\qquad \\alpha\\beta = ' + P), step('New sum = α² + β² = (α + β)² − 2αβ', '(' + S + ')^{2} - 2(' + P + ') = ' + S2), step('New product = (αβ)²', P + '^{2} = ' + P2), step('Write the new equation', polyTex([[1, 2], [-S2, 1], [P2, 0]]) + ' = 0')],
      });
    }
    if (kind === 2) {
      const p = int(r, 1, 4), q = int(r, p + 1, 7);
      return mk({
        hint: 'Let $y = \\sqrt{x}$ (so $y \\ge 0$ and $x = y^{2}$). Factorise $y^{2} - ' + (p + q) + 'y + ' + p * q + ' = 0$, then square each root.',
        prompt: 'Solve the equation for $x$. Your answers should be integers.', tex: 'x - ' + (p + q) + '\\sqrt{x} + ' + p * q + ' = 0', answerTex: 'x = ' + p * p + ' \\text{ or } x = ' + q * q, difficulty: 3, calc: false,
        steps: [step('Let y = √x, where y ≥ 0, so x = y²', 'y^{2} - ' + (p + q) + 'y + ' + p * q + ' = 0'), step('Factorise', '(y - ' + p + ')(y - ' + q + ') = 0 \\;\\Rightarrow\\; y = ' + p + ' \\text{ or } y = ' + q), step('Both values are positive, so square them', 'x = ' + p * p + ' \\text{ or } x = ' + q * q)],
      });
    }
    if (kind === 3) {
      const n = int(r, 2, 6), d = int(r, 1, 5), lo = d - 2 * n, hi = d + 2 * n;
      return mk({
        hint: 'The coefficient of $x^{2}$ is positive, so the expression is positive everywhere when $b^{2} - 4ac < 0$. Solve $(k - ' + d + ')^{2} < ' + 4 * n * n + '$.',
        prompt: 'Find the set of values of $k$ for which the quadratic expression is positive for all real values of $x$.', tex: 'x^{2} + (k - ' + d + ')x + ' + n * n + ' > 0', answerTex: lo + ' < k < ' + hi, difficulty: 3, calc: false,
        steps: [step('For a positive quadratic to be always positive, its discriminant must be negative', 'b^{2} - 4ac < 0'), step('Substitute a = 1, b = k − ' + d + ', c = ' + n * n, '(k - ' + d + ')^{2} - 4(' + n * n + ') < 0'), step('Solve the inequality', '(k - ' + d + ')^{2} < ' + 4 * n * n + ' \\;\\Rightarrow\\; -' + 2 * n + ' < k - ' + d + ' < ' + 2 * n), step('Add ' + d, lo + ' < k < ' + hi)],
      });
    }
    const p = int(r, 2, 5), q = int(r, 2, 6);
    const eq = polyTex([[2, 2], [p - 2 * q, 1], [-p * q, 0]]) + ' = 0';
    const diffAns = rat(2 * q + p, 2);
    return mk({
      hint: 'Factorise the quadratic, then take $\\alpha$ as the larger root and $\\beta$ as the smaller root before subtracting.',
      prompt: 'The quadratic equation has roots $\\alpha$ and $\\beta$ with $\\alpha > \\beta$. Find the value of $\\alpha - \\beta$ exactly.', tex: eq, answerTex: '\\alpha - \\beta = ' + ratTex(diffAns), difficulty: 3, calc: false,
      steps: [step('Factorise the quadratic', '(x - ' + q + ')(2x + ' + p + ') = 0'), step('Solve for the roots, taking α as the larger root', '\\alpha = ' + q + ', \\quad \\beta = -\\frac{' + p + '}{2}'), step('Subtract and simplify', '\\alpha - \\beta = ' + q + ' + \\frac{' + p + '}{2} = ' + ratTex(diffAns))],
    });
  },
});

// simultaneous equations. lines meeting curves and so on
topic({
  id: 'simultaneous', area: 'pure', group: 'Algebra & functions', order: 30,
  name: 'Simultaneous equations', blurb: 'Solve linear-quadratic systems, tangents and worded systems.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const p = int(r, -3, 3), q = int(r, -4, 4); if (p === q) return mk({ hint: 'Substitute $y = x$ into $y = x^{2}$, factorise $x(1 - x) = 0$, then find the matching $y$-values.',  prompt: 'Solve the simultaneous equations.', tex: 'y = x \\qquad y = x^{2}', answerTex: '(0, 0) \\text{ and } (1, 1)', difficulty: 1, calc: false, steps: [step('Substitute', 'x = x^{2}'), step('Factorise', 'x(1 - x) = 0 \\;\\Rightarrow\\; x = 0, 1'), step('Find y', '(0, 0) \\text{ and } (1, 1)')] });
        const m = pick(r, [-2, -1, 1, 2]), c = int(r, -4, 4), a = m - (p + q), b = c + p * q, yp = m * p + c, yq = m * q + c;
        const line = polyTex([[m, 1], [c, 0]]), para = polyTex([[1, 2], [a, 1], [b, 0]]);
        return mk({
          hint: 'Set the quadratic equal to the linear expression, bring every term to one side, factorise, then substitute each $x$-value back into the line.',
          prompt: 'Solve the simultaneous equations. Give your answers as coordinate pairs.', tex: 'y = ' + para + ' \\qquad y = ' + line, answerTex: '(' + p + ', ' + yp + ') \\text{ and } (' + q + ', ' + yq + ')', difficulty: 1, calc: false,
          steps: [step('Set the two expressions for y equal', para + ' = ' + line), step('Rearrange to a quadratic equal to zero', polyTex([[1, 2], [a - m, 1], [b - c, 0]]) + ' = 0'), step('Factorise', linFactor(p) + linFactor(q) + ' = 0 \\;\\Rightarrow\\; x = ' + p + ' \\text{ or } x = ' + q), step('Substitute each x back into the line', 'x = ' + p + ': y = ' + yp + '; \\quad x = ' + q + ': y = ' + yq)],
        });
      }
      if (kind === 2) {
        const p = int(r, 1, 7), q = int(r, p + 1, 12), S = p + q, P = p * q;
        return mk({
          hint: 'The two numbers are the roots of $x^{2} - ' + S + 'x + ' + P + ' = 0$. Factorise to find the pair.',
          prompt: 'The sum of two positive numbers is ' + S + ' and their product is ' + P + '. Find the two numbers.', tex: '', answerTex: p + ' \\text{ and } ' + q, difficulty: 1, calc: false,
          steps: [step('Let the numbers be x and y, so x + y = ' + S + ' and xy = ' + P, 'x + y = ' + S + ', \\quad xy = ' + P), step('Substitute y = ' + S + ' − x into the product', 'x(' + S + ' - x) = ' + P), step('Rearrange and factorise', 'x^{2} - ' + S + 'x + ' + P + ' = 0 \\;\\Rightarrow\\; ' + linFactor(p) + linFactor(q) + ' = 0'), step('The two numbers are', p + ' \\text{ and } ' + q)],
        });
      }
      const d = pick(r, [2, 3, 4, 5]), q = int(r, 2, 7), p = q + d, K = p * p - q * q, S = p + q;
      return mk({
        hint: 'Factorise $x^{2} - y^{2} = (x - y)(x + y)$, divide by $x - y = ' + d + '$ to get $x + y$, then solve the resulting linear pair.',
        prompt: 'Solve the simultaneous equations for $x$ and $y$. Use the difference of two squares.', tex: 'x - y = ' + d + ' \\qquad x^{2} - y^{2} = ' + K, answerTex: 'x = ' + p + ', \\; y = ' + q, difficulty: 1, calc: false,
        steps: [step('Factorise the difference of two squares', '(x - y)(x + y) = ' + K), step('Substitute x − y = ' + d, d + '(x + y) = ' + K + ' \\;\\Rightarrow\\; x + y = ' + S), step('Solve the linear pair x − y = ' + d + ', x + y = ' + S, '2x = ' + (S + d) + ' \\;\\Rightarrow\\; x = ' + p + ', \\; y = ' + q)],
      });
    }
    if (level === 2) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const p = int(r, -4, 4), q = int(r, -4, 4); if (p === q || p === 0 || q === 0 || Math.abs(p) === Math.abs(q)) return mk({ hint: 'Substitute $y = x - 7$ into the circle, simplify to a quadratic in $x$, factorise, then find each $y$ from the line.',  prompt: 'Find where the line meets the circle.', tex: 'x^{2} + y^{2} = 25 \\qquad y = x - 7', answerTex: '(3, -4) \\text{ and } (4, -3)', difficulty: 2, calc: false, steps: [step('Substitute y = x − 7', 'x^{2} + (x - 7)^{2} = 25'), step('Expand and factorise', '2x^{2} - 14x + 24 = 0 \\;\\Rightarrow\\; (x - 3)(x - 4) = 0'), step('Find the y-values', '(3, -4) \\text{ and } (4, -3)')] });
        const sgn = r() < 0.5 ? 1 : -1, r2 = p * p + q * q;
        const m = sgn, c = -sgn * (p + q);
        const yp = m * p + c, yq = m * q + c;
        const line = polyTex([[m, 1], [c, 0]]);
        return mk({
          hint: 'Substitute the line into the circle, simplify to a quadratic in $x$, factorise it, then use the line to find each $y$-value.',
          prompt: 'The line meets the circle at two points. Find the coordinates of both points.', tex: 'x^{2} + y^{2} = ' + r2 + ' \\qquad y = ' + line, answerTex: '(' + p + ', ' + yp + ') \\text{ and } (' + q + ', ' + yq + ')', difficulty: 2, calc: false,
          steps: [step('Substitute the line into the circle', 'x^{2} + (' + line.replace('y = ', '') + ')^{2} = ' + r2), step('Expand and collect terms', polyTex([[2, 2], [-2 * (p + q), 1], [2 * p * q, 0]]) + ' = 0'), step('Divide by 2 and factorise', polyTex([[1, 2], [-(p + q), 1], [p * q, 0]]) + ' = 0 \\;\\Rightarrow\\; ' + linFactor(p) + linFactor(q) + ' = 0'), step('Substitute each x into the line', '(' + p + ', ' + yp + ') \\text{ and } (' + q + ', ' + yq + ')')],
        });
      }
      if (kind === 2) {
        const rad = int(r, 2, 10);
        return mk({
          hint: 'The distance from $(0, 0)$ to $3x - 4y + k = 0$ equals the radius. Use $\\frac{|k|}{\\sqrt{3^{2} + (-4)^{2}}} = ' + rad + '$, so $|k| = ' + 5 * rad + '$.',
          prompt: 'The line $3x - 4y + k = 0$ is a tangent to the circle $x^{2} + y^{2} = ' + rad * rad + '$. Find the possible values of $k$.', tex: '3x - 4y + k = 0 \\qquad x^{2} + y^{2} = ' + rad * rad, answerTex: 'k = ' + 5 * rad + ' \\text{ or } k = -' + 5 * rad, difficulty: 2, calc: false,
          steps: [step('The distance from the origin to a tangent equals the radius', '\\frac{|k|}{\\sqrt{3^{2} + (-4)^{2}}} = ' + rad), step('Simplify the denominator', '\\frac{|k|}{5} = ' + rad), step('Solve the modulus equation', '|k| = ' + 5 * rad + ' \\;\\Rightarrow\\; k = \\pm ' + 5 * rad)],
        });
      }
      const u = int(r, 2, 7), v = int(r, 1, u - 1), P = 2 * (u + v), A = u * v;
      return mk({
        hint: 'Use $x + y = ' + (u + v) + '$ and $xy = ' + A + '$: substitute $y = ' + (u + v) + ' - x$ to get a quadratic in $x$, then solve for the two side lengths.',
        prompt: 'A rectangle has perimeter ' + P + ' cm and area ' + A + ' cm². Find the lengths of its two sides.', tex: '', answerTex: u + '\\text{ cm and } ' + v + '\\text{ cm}', difficulty: 2, calc: false,
        steps: [step('Let the sides be x and y. Write the perimeter and area equations', 'x + y = ' + (u + v) + ', \\qquad xy = ' + A), step('Substitute y = ' + (u + v) + ' − x into xy = ' + A, 'x(' + (u + v) + ' - x) = ' + A), step('Rearrange and solve', 'x^{2} - ' + (u + v) + 'x + ' + A + ' = 0 \\;\\Rightarrow\\; (x - ' + u + ')(x - ' + v + ') = 0'), step('State the two side lengths', u + '\\text{ cm and } ' + v + '\\text{ cm}')],
      });
    }
    const kind = r.int(1, 4);
    if (kind === 1) {
      const a = int(r, -3, 3), b = int(r, -3, 3), rad = int(r, 2, 8);
      const base = 3 * a + 4 * b;
      return mk({
        hint: 'The distance from the centre $(' + a + ', ' + b + ')$ to $3x + 4y + k = 0$ is $\\frac{|' + base + ' + k|}{5}$. Set this equal to the radius $' + rad + '$ and solve the modulus equation.',
        prompt: 'The line $3x + 4y + k = 0$ is a tangent to the circle $' + linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + rad * rad + '$. Find the possible values of $k$.', tex: '3x + 4y + k = 0', answerTex: 'k = ' + (-base + 5 * rad) + ' \\text{ or } k = ' + (-base - 5 * rad), difficulty: 3, calc: false,
        steps: [step('The distance from the centre (' + a + ', ' + b + ') to the tangent equals the radius', '\\frac{|3(' + a + ') + 4(' + b + ') + k|}{\\sqrt{3^{2} + 4^{2}}} = ' + rad), step('Simplify', '\\frac{|' + base + ' + k|}{5} = ' + rad), step('Remove the modulus', base + ' + k = \\pm ' + 5 * rad), step('Solve for k', 'k = ' + (-base + 5 * rad) + ' \\text{ or } k = ' + (-base - 5 * rad))],
      });
    }
    if (kind === 2) {
      const p = int(r, 1, 5), q = int(r, p + 1, 7), S = p + q, N = p * p + p * q + q * q;
      return mk({
        hint: 'Square $x + y = ' + S + '$ to get $x^{2} + 2xy + y^{2} = ' + S * S + '$, subtract $x^{2} + xy + y^{2} = ' + N + '$ to find $xy$, then solve the resulting quadratic for $x$ and $y$.',
        prompt: 'Solve the simultaneous equations. Give all solutions as coordinate pairs.', tex: 'x + y = ' + S + ' \\qquad x^{2} + xy + y^{2} = ' + N, answerTex: '(' + p + ', ' + q + ') \\text{ and } (' + q + ', ' + p + ')', difficulty: 3, calc: false,
        steps: [step('Square x + y', '(x + y)^{2} = x^{2} + 2xy + y^{2} = ' + S * S), step('Subtract the second equation from (x + y)^2 to find xy', 'xy = ' + S * S + ' - ' + N + ' = ' + p * q), step('x and y are roots of t² − (sum)t + product = 0', 't^{2} - ' + S + 't + ' + p * q + ' = 0 \\;\\Rightarrow\\; (t - ' + p + ')(t - ' + q + ') = 0'), step('Write both ordered pairs', '(' + p + ', ' + q + ') \\text{ and } (' + q + ', ' + p + ')')],
      });
    }
    if (kind === 3) {
      const b = int(r, -4, 4), c = int(r, -5, 5), p = pick(r, [2, 3, 5, 6, 7]);
      const d = c - p;
      const curve = polyTex([[1, 2], [b, 1], [c, 0]]), line = 'kx' + signed(d);
      return mk({
        hint: 'Substitute $y = ' + line + '$ into the curve, collect the quadratic in $x$, and set its discriminant to zero to solve for $k$.',
        prompt: 'The line $y = ' + line + '$ is a tangent to the curve $y = ' + curve + '$. Find the possible exact values of $k$.', tex: 'y = ' + curve + ' \\qquad y = ' + line, answerTex: 'k = ' + b + ' \\pm 2\\sqrt{' + p + '}', difficulty: 3, calc: false,
        steps: [step('Substitute the line into the curve', curve + ' = ' + line), step('Rearrange into a quadratic in x', 'x^{2} + (' + b + ' - k)x + ' + (c - d) + ' = 0'), step('A tangent has discriminant zero', '(' + b + ' - k)^{2} - 4(' + (c - d) + ') = 0'), step('Solve for k', '(' + b + ' - k)^{2} = ' + 4 * p + ' \\;\\Rightarrow\\; k = ' + b + ' \\pm 2\\sqrt{' + p + '}')],
      });
    }
    const rr = r() < 0.5 ? 5 : 13, pts = rr === 5 ? [[3, 4], [3, -4], [4, 3], [4, -3], [-3, 4], [-4, 3]] : [[5, 12], [5, -12], [12, 5], [12, -5], [-5, 12], [-12, 5]];
    let pair; do { pair = r.shuffle(pts.slice()).slice(0, 2); } while (pair[0][0] === pair[1][0] || pair[0][1] === pair[1][1]);
    const P1 = pair[0], P2 = pair[1];
    const m = rat(P2[1] - P1[1], P2[0] - P1[0]), cline = rat(P1[1] * m.d - m.n * P1[0], m.d), line = lineTex(m, cline);
    const D = U.lcm(m.d, cline.d), mn = m.n * (D / m.d), cn = cline.n * (D / cline.d);
    const QA = D * D + mn * mn, QB = 2 * mn * cn, QC = cn * cn - rr * rr * D * D;
    const qTex = polyTex([[QA, 2], [QB, 1], [QC, 0]]), fTex = QA + linFactor(P1[0]) + linFactor(P2[0]);
    return mk({ hint: 'Substitute the line into $x^{2} + y^{2} = ' + rr * rr + '$, simplify to a quadratic in $x$, factorise to find the two $x$-values, then find each $y$ from the line.',  prompt: 'The line meets the circle at two points. Find the coordinates of both points.', tex: 'x^{2} + y^{2} = ' + rr * rr + ' \\qquad y = ' + line.replace('y = ', ''), answerTex: '(' + P1[0] + ', ' + P1[1] + ') \\text{ and } (' + P2[0] + ', ' + P2[1] + ')', difficulty: 3, calc: false,
      steps: [step('Substitute the line into the circle', 'x^{2} + (' + line.replace('y = ', '') + ')^{2} = ' + rr * rr), step('Expand and collect terms', qTex + ' = 0'), step('Factorise and solve for x', fTex + ' = 0 \\;\\Rightarrow\\; x = ' + P1[0] + ' \\text{ or } x = ' + P2[0]), step('Substitute both x-values back into the line', '(' + P1[0] + ', ' + P1[1] + ') \\text{ and } (' + P2[0] + ', ' + P2[1] + ')')] });
  },
});

// quadratic inequalities. sketch first then write the region
topic({
  id: 'inequalities', area: 'pure', group: 'Algebra & functions', order: 40,
  name: 'Quadratic inequalities', blurb: 'Solve quadratic, rational and modulus inequalities with sign sketches.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const a = pick(r, [2, 3, 4]), p = int(r, -4, 0), q = p + int(r, 2, 6), gt = r() < 0.5;
        const b = -(p + q), c = p * q, ans = gt ? 'x < ' + p + ' \\text{ or } x > ' + q : p + ' < x < ' + q;
        return mk({
          hint: 'Factorise the quadratic expression to find the critical values $x = ' + p + '$ and $x = ' + q + '$. The parabola opens upwards, so decide whether the solution is between or outside the roots.',
          prompt: 'Solve the quadratic inequality. Sketching the parabola will help you decide whether to use ‘between’ or ‘outside’ the roots.', tex: polyTex([[a, 2], [a * b, 1], [a * c, 0]]) + (gt ? ' > 0' : ' < 0'), answerTex: ans, difficulty: 1, calc: false,
          steps: [step('Divide both sides by ' + a + ' (positive, so the sign is unchanged)', polyTex([[1, 2], [b, 1], [c, 0]]) + (gt ? ' > 0' : ' < 0')), step('Factorise and find the roots', linFactor(p) + linFactor(q) + ' = 0 \\;\\Rightarrow\\; x = ' + p + ', \\; x = ' + q), step('The parabola opens upwards. Read off the required region', gt ? '\\text{Above the x-axis: outside the roots}' : '\\text{Below the x-axis: between the roots}'), step('Write the solution', ans)],
          solutionGraph: { type: 'plot', xmin: p - 2, xmax: q + 2, ymin: -((q - p) * (q - p) / 4 + 3), ymax: (q - p) * (q - p) / 4 * 1.3 + 3, aria: 'Quadratic curve for the inequality', curves: [{ fn: x => a * (x - p) * (x - q), cls: 1, label: 'y = ' + a + linFactor(p) + linFactor(q) }], points: [{ x: p, y: 0, cls: 2, label: 'x = ' + p }, { x: q, y: 0, cls: 2, label: 'x = ' + q }] },
        });
      }
      if (kind === 2) {
        const a = pick(r, [2, 3, 4]), c = pick(r, [1, 2, 3]), b = int(r, -4, 4), d = int(r, -4, 4);
        const coef = 2 * a - c; if (coef === 0) return mk({ hint: 'Expand both brackets, collect $x$-terms on one side and numbers on the other, then divide by the positive coefficient of $x$.',  prompt: 'Solve the inequality.', tex: '2(2x - 1) > 2(x + 3)', answerTex: 'x > 2', difficulty: 1, calc: false, steps: [step('Expand both sides', '4x - 2 > 2x + 6'), step('Collect x terms', '2x > 8'), step('Divide by 2', 'x > 2')] });
        const rhs = c * d + a * b, R = rat(rhs, coef), flip = coef < 0;
        const ans = 'x ' + (flip ? '< ' : '> ') + rootTex(R), sym = flip ? '<' : '>';
        return mk({
          hint: 'Expand both sides, collect $x$-terms on the left and constants on the right, then divide by ' + coef + (coef < 0 ? ' and reverse the inequality sign because it is negative.' : ' keeping the sign the same.'),
          prompt: 'Solve the linear inequality. Be careful to reverse the inequality sign if you divide by a negative number.', tex: a + '(' + (b === 0 ? '2x' : b > 0 ? '2x - ' + b : '2x + ' + (-b)) + ') > ' + c + '(' + (d === 0 ? 'x' : d > 0 ? 'x + ' + d : 'x - ' + (-d)) + ')', answerTex: ans, difficulty: 1, calc: false,
          steps: [step('Expand both brackets', (2 * a) + 'x ' + signed(-a * b) + ' > ' + c + 'x ' + signed(c * d)), step('Collect x terms on the left and constants on the right', coef + 'x ' + sym + ' ' + rhs), step(flip ? 'Divide by ' + coef + '; it is negative, so reverse the sign' : 'Divide by ' + coef + '; it is positive, so keep the sign', ans)],
        });
      }
      const n = int(r, 2, 7), a = int(r, -n + 1, n - 1);
      const ans = a + ' \\le x < ' + n;
      return mk({
        hint: 'Solve $x^{2} < ' + n * n + '$ as $-' + n + ' < x < ' + n + '$ and solve $2x ' + signed(-2 * a) + ' \\ge 0$ separately. Then find the intersection of the two sets.',
        prompt: 'Find the set of values of $x$ that satisfy both inequalities.', tex: 'x^{2} < ' + n * n + ' \\qquad 2x ' + signed(-2 * a) + ' \\ge 0', answerTex: ans, difficulty: 1, calc: false,
        steps: [step('Solve the quadratic inequality', '-' + n + ' < x < ' + n), step('Solve the linear inequality', '2x \\ge ' + 2 * a + ' \\;\\Rightarrow\\; x \\ge ' + a), step('Find the intersection of the two sets', ans)],
        solutionGraph: { type: 'plot', xmin: -n - 1, xmax: n + 1, ymin: -3, ymax: n * n * 1.15, aria: 'x squared graph and vertical line', curves: [{ fn: x => x * x, cls: 1, label: 'y = x²' }], hlines: [{ y: n * n, cls: 4 }], points: [{ x: -n, y: n * n, cls: 2, label: '−' + n }, { x: n, y: n * n, cls: 2, label: String(n) }] },
      });
    }
    if (level === 2) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const p = int(r, -4, 1), q = p + int(r, 2, 6), m = pick(r, [-2, -1, 1, 2]), k = int(r, -5, 5);
        const A = m - (p + q), B = k + p * q;
        return mk({
          hint: 'Move the line to the left-hand side, collect terms, factorise the quadratic, then read off the interval between its roots.',
          prompt: 'Solve the inequality by rearranging it so that one side is zero.', tex: polyTex([[1, 2], [A, 1], [B, 0]]) + ' < ' + polyTex([[m, 1], [k, 0]]), answerTex: p + ' < x < ' + q, difficulty: 2, calc: false,
          steps: [step('Subtract the right-hand side and collect terms', polyTex([[1, 2], [-(p + q), 1], [p * q, 0]]) + ' < 0'), step('Factorise', linFactor(p) + linFactor(q) + ' < 0'), step('The parabola opens upwards; it is below the x-axis between its roots', p + ' < x < ' + q)],
        });
      }
      if (kind === 2) {
        const a = int(r, -3, 3), b = int(r, -4, 4); if (a === b) return mk({ hint: 'The critical values are $x = 1$ (numerator) and $x = 2$ (denominator). Test the sign in each interval and exclude $x = 2$.',  prompt: 'Solve the inequality.', tex: '\\frac{x - 1}{x - 2} > 0', answerTex: 'x < 1 \\text{ or } x > 2', difficulty: 2, calc: false, steps: [step('Critical values are where numerator and denominator are zero', 'x = 1, \\; x = 2'), step('Test the sign in each interval', 'x < 1: (-)/(-) = +; \\quad 1 < x < 2: (+)/(-) = -; \\quad x > 2: (+)/(+) = +'), step('Required: positive, and x ≠ 2', 'x < 1 \\text{ or } x > 2')] });
        const pos = r() < 0.5, aa = Math.min(a, b), bb = Math.max(a, b), ans = pos ? 'x < ' + aa + ' \\text{ or } x > ' + bb : aa + ' < x < ' + bb;
        return mk({
          hint: 'The critical values are $x = ' + a + '$ and $x = ' + b + '$. Make a sign chart for the fraction, exclude $x = ' + b + '$, and pick the intervals with the required sign.',
          prompt: 'Solve the inequality. Use a sign chart, remembering that the denominator cannot be zero.', tex: '\\frac{x ' + signed(-a) + '}{x ' + signed(-b) + '} ' + (pos ? '>' : '<') + ' 0', answerTex: ans, difficulty: 2, calc: false,
          steps: [step('The critical values are the zeros of the numerator and denominator', 'x = ' + a + ', \\quad x = ' + b), step('Test the sign of the fraction in each interval', 'x < ' + aa + ': ( - )/( - ) = +; \\quad ' + aa + ' < x < ' + bb + ': ( ± )/( ∓ ) = -; \\quad x > ' + bb + ': ( + )/( + ) = +'), step('Required: ' + (pos ? 'positive outside the critical values' : 'negative between the critical values') + ', and x = ' + b + ' is excluded', ans)],
        });
      }
      const a = pick(r, [2, 4]); let b = pick(r, [2, 4]); if (b === a) b = a === 2 ? 4 : 2; const r1 = 2 * a, r2 = 2 * b;
      const m = (a + b) / 2, n = -a * b, lo = Math.min(r1, r2), hi = Math.max(r1, r2);
      return mk({
        hint: 'Two distinct real roots means $b^{2} - 4ac > 0$. Substitute and factorise to get $(k - ' + lo + ')(k - ' + hi + ') > 0$, then take the outside region.',
        prompt: 'The quadratic equation in $x$ has two distinct real roots. Find the set of values of $k$.', tex: 'x^{2} + kx + ' + (m === 1 ? '' : m) + 'k ' + (n < 0 ? '- ' + (-n) : '+ ' + n) + ' = 0', answerTex: 'k < ' + lo + ' \\text{ or } k > ' + hi, difficulty: 2, calc: false,
        steps: [step('Two distinct real roots means the discriminant is positive', 'b^{2} - 4ac > 0'), step('Substitute a = 1, b = k, c = ' + (m === 1 ? 'k' : m + 'k') + ' ' + (n < 0 ? '- ' + (-n) : '+ ' + n), 'k^{2} - 4(' + (m === 1 ? 'k' : m + 'k') + ' ' + (n < 0 ? '- ' + (-n) : '+ ' + n) + ') > 0'), step('Simplify and factorise', 'k^{2} - ' + (4 * m) + 'k + ' + (-4 * n) + ' > 0 \\;\\Rightarrow\\; (k - ' + lo + ')(k - ' + hi + ') > 0'), step('Read off the outside region', 'k < ' + lo + ' \\text{ or } k > ' + hi)],
      });
    }
    const kind = r.int(1, 3);
    if (kind === 1) {
      const nums = [int(r, -3, 0), int(r, 1, 3), int(r, 4, 6)]; const arr = [...new Set(nums)]; while (arr.length < 3) arr.push(int(r, -4, 7)); arr.sort((a, b) => a - b);
      const a = arr[0], b = arr[1], c = arr[2], ge = r() < 0.5, ans = ge ? a + ' \\le x < ' + b + ' \\text{ or } x > ' + c : 'x \\le ' + a + ' \\text{ or } ' + b + ' < x < ' + c;
      return mk({
                  hint: 'Order the critical values and make a sign chart for the fraction. Include $x = ' + a + '$ because the numerator can be zero, but exclude $x = ' + b + '$ and $x = ' + c + '$ where the denominator is zero.',
                  prompt: 'Solve the rational inequality. Use a sign chart and take care with endpoints where the denominator is zero.', tex: '\\frac{x ' + signed(-a) + '}{(' + shiftInner(b) + ')(' + shiftInner(c) + ')} ' + (ge ? '\\ge' : '\\le') + ' 0', answerTex: ans, difficulty: 3, calc: false,
        steps: [step('Critical values, in order, are', 'x = ' + a + ', \\; x = ' + b + ', \\; x = ' + c), step('The numerator changes sign at x = ' + a + '. The two denominator factors each change sign, so the overall sign alternates between critical values', '\\text{sign pattern from left to right: } - , + , - , +'), step('Pick the required sign and include x = ' + a + ' (numerator zero allowed), but exclude x = ' + b + ', ' + c, ans)],
      });
    }
    if (kind === 2) {
      // choose d and e with the same parity so that k and c are integers
      const pairs = [[1, 3], [1, 5], [2, 4], [3, 5]], pr = pick(r, pairs), d = pr[0], e = pr[1];
      const k = (e * e + d * d) / 2, c = (e * e - d * d) / 2, h = int(r, -3, 3);
      const ans = (h - e) + ' < x < ' + (h - d) + ' \\text{ or } ' + (h + d) + ' < x < ' + (h + e);
      return mk({
        hint: 'Write $-' + c + ' < (' + shiftInner(h) + ')^{2} - ' + k + ' < ' + c + '$, add ' + k + ' throughout to get $' + (k - c) + ' < (' + shiftInner(h) + ')^{2} < ' + (k + c) + '$, then solve the two square-root inequalities.',
        prompt: 'Solve the modulus inequality. The diagram shows $y = |(' + shiftInner(h) + ')^{2} - ' + k + '|$ and the horizontal line $y = ' + c + '$; the required set is where the curve is below the line.', tex: '|(' + shiftInner(h) + ')^{2} - ' + k + '| < ' + c, answerTex: ans, difficulty: 3, calc: false,
        steps: [step('Write the modulus inequality as a double inequality', '-' + c + ' < (' + shiftInner(h) + ')^{2} - ' + k + ' < ' + c), step('Add ' + k + ' throughout', (k - c) + ' < (' + shiftInner(h) + ')^{2} < ' + (k + c)), step('Both bounds are perfect squares: ' + (k - c) + ' = ' + d + '² and ' + (k + c) + ' = ' + e + '². So ' + d + ' < |' + shiftInner(h) + '| < ' + e, '\\text{so } ' + d + ' < |' + shiftInner(h) + '| < ' + e), step('Solve the two cases for x', ans)],
        solutionGraph: { type: 'plot', xmin: h - e - 2, xmax: h + e + 2, ymin: -2, ymax: c + 6, aria: 'Modulus quadratic and horizontal line', curves: [{ fn: x => Math.abs((x - h) * (x - h) - k), cls: 1, label: 'y = |(' + shiftInner(h) + ')² - ' + k + '|' }], hlines: [{ y: c, cls: 4 }], points: [{ x: h - e, y: c, cls: 2, label: 'x = ' + (h - e) }, { x: h - d, y: c, cls: 2, label: 'x = ' + (h - d) }, { x: h + d, y: c, cls: 2, label: 'x = ' + (h + d) }, { x: h + e, y: c, cls: 2, label: 'x = ' + (h + e) }] },
      });
    }
    const n = int(r, 2, 6), d = int(r, 1, 5), lo = d - 2 * n, hi = d + 2 * n;
    return mk({
      hint: 'The coefficient of $x^{2}$ is positive. The expression is always positive when the discriminant is negative: solve $(k - ' + d + ')^{2} - 4(' + n * n + ') < 0$.',
      prompt: 'Find the values of $k$ for which the quadratic expression is always positive. You need two conditions: a positive coefficient of $x^{2}$ and a negative discriminant.', tex: 'x^{2} + (k - ' + d + ')x + ' + n * n + ' > 0', answerTex: lo + ' < k < ' + hi, difficulty: 3, calc: false,
      steps: [step('The coefficient of x² is positive, so the parabola opens upwards. It is always positive when it has no real roots', 'b^{2} - 4ac < 0'), step('Substitute', '(k - ' + d + ')^{2} - 4(' + n * n + ') < 0'), step('Solve the quadratic inequality', '(k - ' + d + ')^{2} < ' + 4 * n * n + ' \\;\\Rightarrow\\; -' + 2 * n + ' < k - ' + d + ' < ' + 2 * n), step('Add ' + d + ' throughout', lo + ' < k < ' + hi)],
    });
  },
});

// factor theorem. cubics and frends
topic({
  id: 'factor-theorem', area: 'pure', group: 'Algebra & functions', order: 50,
  name: 'Factor theorem', blurb: 'Factorise cubics, find unknown coefficients and simplify rational expressions.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const p = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), A = int(r, -5, 5), B = int(r, -5, 5), k = -(p * p * p + A * p * p + B * p);
      let ev = '(' + p + ')^{3}';
      if (A !== 0) ev += ' ' + (A < 0 ? '- ' + (-A) : '+ ' + A) + '\\times (' + p + ')^{2}';
      if (B !== 0) ev += ' ' + (B < 0 ? '- ' + (-B) : '+ ' + B) + '\\times (' + p + ')';
      ev += ' + k = 0';
      return mk({
        hint: 'By the factor theorem, $f(' + p + ') = 0$. Substitute $x = ' + p + '$ into $f(x)$ and solve the linear equation for $k$.',
        prompt: 'Given that $(x ' + (p < 0 ? '+ ' + (-p) : '- ' + p) + ')$ is a factor of $f(x)$, find the value of $k$.', tex: 'f(x) = ' + polyTex([[1, 3], [A, 2], [B, 1]]) + ' + k', answerTex: 'k = ' + k, difficulty: 1, calc: false,
        steps: [step('By the factor theorem, f(' + p + ') = 0', 'f(' + p + ') = ' + ev), step('Evaluate the terms', signedSum([p * p * p, A * p * p, B * p]) + ' + k = 0'), step('Solve for k', 'k = ' + k)],
      });
    }
    if (level === 2) {
      const kind = r.int(1, 2);
      if (kind === 1) {
        const p = pick(r, [1, 2]), q = pick(r, [3, 5]), r1 = int(r, -3, 3), r2 = int(r, -3, 3); if (r1 === r2 || r1 === 0 || r2 === 0) return mk({ hint: 'Test small integers to find a root (for example $x = 1$), divide $f(x)$ by the matching factor, then factorise the quadratic.',  prompt: 'Factorise completely.', tex: 'f(x) = x^{3} - 2x^{2} - 5x + 6', answerTex: '(x - 1)(x - 3)(x + 2)', difficulty: 2, calc: false, steps: [step('Test x = 1: f(1) = 1 − 2 − 5 + 6 = 0', 'x - 1 \\text{ is a factor}'), step('Divide by (x − 1)', 'x^{3} - 2x^{2} - 5x + 6 = (x - 1)(x^{2} - x - 6)'), step('Factorise the quadratic', '(x - 1)(x - 3)(x + 2)')] });
        const A = -(q * (r1 + r2) + p), B = q * r1 * r2 + p * (r1 + r2), C = -p * r1 * r2;
        const fac = '(x ' + (r1 > 0 ? '- ' + r1 : '+ ' + (-r1)) + ')(x ' + (r2 > 0 ? '- ' + r2 : '+ ' + (-r2)) + ')';
        return mk({
          hint: 'Substitute $x = ' + p + '/' + q + '$ to show $f(' + p + '/' + q + ') = 0$, so $(' + q + 'x - ' + p + ')$ is a factor. Then divide out and factorise the quadratic.',
          prompt: 'Use the factor theorem to show that $(' + q + 'x - ' + p + ')$ is a factor of $f(x)$, then factorise $f(x)$ completely.', tex: 'f(x) = ' + polyTex([[q, 3], [A, 2], [B, 1], [C, 0]]), answerTex: '(' + q + 'x - ' + p + ')' + fac, difficulty: 2, calc: false,
          steps: [step('Evaluate f at x = ' + p + '/' + q, 'f\\left(\\frac{' + p + '}{' + q + '}\\right) = 0'), step('So (' + q + 'x − ' + p + ') is a factor. Compare coefficients to find the quadratic factor', 'f(x) = (' + q + 'x - ' + p + ')(' + polyTex([[1, 2], [-(r1 + r2), 1], [r1 * r2, 0]]) + ')'), step('Factorise the quadratic', '= (' + q + 'x - ' + p + ')' + fac)],
        });
      }
      const p = pick(r, [-4, -3, -2, -1, 1, 2, 3]), q = int(r, p + 2, 5);
      let s = int(r, -3, 4); while (s === p || s === q) s = int(r, -3, 4);
      const co = cubicFromRoots(1, p, q, s);
      const facs = [p, q, s].map(v => linFactor(v)).join('');
      return mk({
        hint: 'Use the factor theorem to find an integer root, divide the cubic by that linear factor to leave a quadratic, then factorise the quadratic.',
        prompt: 'Solve the cubic equation. Use the factor theorem to find one root first, then factorise completely.', tex: polyTex([[1, 3], [co[1], 2], [co[2], 1], [co[3], 0]]) + ' = 0', answerTex: 'x = ' + p + ', \\; x = ' + q + ', \\; x = ' + s, difficulty: 2, calc: false,
        steps: [step('Try integer values to find a root', 'f(' + p + ') = 0 \\;\\Rightarrow\\; ' + linFactor(p) + ' \\text{ is a factor}'), step('Divide the cubic by the factor to get a quadratic', polyTex([[1, 2], [-(q + s), 1], [q * s, 0]])), step('Factorise the quadratic', linFactor(q) + linFactor(s)), step('Read off all three roots', 'x = ' + p + ', \\; x = ' + q + ', \\; x = ' + s)],
      });
    }
    const kind = r.int(1, 3);
    if (kind === 1) {
      const p = nz(r, -3, 3); let q = int(r, p + 2, 5); while (q === 0) q = int(r, p + 2, 5); const r0 = int(r, -3, 4);
      const co = cubicFromRoots(1, p, q, r0), C = co[3];
      const b = -(p + q + r0), A = p * q + p * r0 + q * r0;
      const facs = [p, q, r0].map(v => linFactor(v)).join('');
      return mk({
        hint: 'Use $f(' + p + ') = 0$ and $f(' + q + ') = 0$ to get two simultaneous equations in $a$ and $b$. Then the remaining root follows from the constant term.',
        prompt: 'The cubic $f(x)$ has factors $' + (p === 0 ? 'x' : '(' + shiftInner(p) + ')') + '$ and $' + (q === 0 ? 'x' : '(' + shiftInner(q) + ')') + '$. Find the constants $a$ and $b$, then factorise $f(x)$ completely.', tex: 'f(x) = x^{3} + ax^{2} + bx ' + signed(C), answerTex: 'a = ' + b + ', \\; b = ' + A + '; \\quad ' + facs, difficulty: 3, calc: false,
        steps: [step('Apply the factor theorem at each given root', 'f(' + p + ') = 0 \\;\\Rightarrow\\; ' + p + '^{3} + a(' + p + ')^{2} + b(' + p + ') ' + (C < 0 ? '- ' + (-C) : '+ ' + C) + ' = 0'), step('', 'f(' + q + ') = 0 \\;\\Rightarrow\\; ' + q + '^{3} + a(' + q + ')^{2} + b(' + q + ') ' + (C < 0 ? '- ' + (-C) : '+ ' + C) + ' = 0'), step('Solve the two simultaneous equations', 'a = ' + b + ', \\quad b = ' + A), step('The third factor comes from the constant term, giving the remaining root', 'x = ' + r0), step('Write the full factorisation', facs)],
      });
    }
    if (kind === 2) {
      const c = int(r, 1, 4), p = int(r, -3, 2), q = int(r, p + 2, 5), d = int(r, -4, 4); if (d === p || d === q || d === c) return mk({ hint: 'Factorise the numerator and the denominator completely, cancel the common factors, and state that the cancelled factor is not zero.',  prompt: 'Simplify fully.', tex: '\\frac{x^{3} - 2x^{2} - 5x + 6}{x^{2} - x - 2}', answerTex: 'x - 3', difficulty: 3, calc: false, steps: [step('Factorise the numerator', '(x - 1)(x - 3)(x + 2)'), step('Factorise the denominator', '(x - 1)(x + 2)'), step('Cancel the common factors', 'x - 3')] });
      const numPoly = polyTex([[1, 3], [-(c + p + q), 2], [c * p + c * q + p * q, 1], [-c * p * q, 0]]);
      const denPoly = polyTex([[1, 2], [-(c + d), 1], [c * d, 0]]);
      const ans = '\\frac{' + linFactor(p) + linFactor(q) + '}{' + linFactor(d) + '}';
      return mk({
        hint: 'Factorise the numerator (the factor theorem with $x = ' + c + '$ works) and the denominator, cancel the common factor, and state $x \\ne ' + c + ', ' + d + '$.',
        prompt: 'Simplify the algebraic fraction fully. State any value of $x$ that must be excluded.', tex: '\\frac{' + numPoly + '}{' + denPoly + '}', answerTex: ans + ', \\quad x \\ne ' + c + ', ' + d, difficulty: 3, calc: false,
        steps: [step('Factorise the numerator using the factor theorem', linFactor(c) + linFactor(p) + linFactor(q)), step('Factorise the denominator', linFactor(c) + linFactor(d)), step('Cancel the common factor and state the excluded values', ans + ', \\quad x \\ne ' + c + ', ' + d)],
      });
    }
    const p = pick(r, [-3, -2, -1, 1, 2, 3]), q = int(r, p + 2, 5), r0 = int(r, -2, 4); if (r0 === p || r0 === q) return mk({ hint: 'Test small integers to find one root, divide the cubic by the matching factor, then factorise the quadratic.',  prompt: 'Factorise completely.', tex: 'f(x) = x^{3} - 6x^{2} + 11x - 6', answerTex: '(x - 1)(x - 2)(x - 3)', difficulty: 3, calc: false, steps: [step('f(1) = 0, so (x − 1) is a factor', 'x - 1'), step('Divide to get x² − 5x + 6', 'x^{2} - 5x + 6'), step('Factorise the quadratic', '(x - 1)(x - 2)(x - 3)')] });
    const co = cubicFromRoots(1, p, q, r0), A = co[1], B = co[2], k = co[3];
    const facs = [p, q, r0].map(v => linFactor(v)).join('');
    return mk({
      hint: 'Substitute $x = ' + p + '$ into $f(x)$ and set $f(' + p + ') = 0$ to find $k$. Then factorise the cubic completely and read off all three roots.',
      prompt: 'Given that $' + (p === 0 ? 'x' : '(' + shiftInner(p) + ')') + '$ is a factor of $f(x)$, find $k$, solve $f(x) = 0$ and factorise $f(x)$ completely.', tex: 'f(x) = ' + polyTex([[1, 3], [A, 2], [B, 1]]) + ' + k', answerTex: 'k = ' + k + '; \\quad ' + facs + '; \\quad x = ' + p + ', ' + q + ', ' + r0, difficulty: 3, calc: false,
      steps: [step('Use f(' + p + ') = 0 to find k', 'f(' + p + ') = ' + p + '^{3} ' + (A < 0 ? '- ' + (-A) : '+ ' + A) + '(' + p + ')^{2} ' + (B < 0 ? '- ' + (-B) : '+ ' + B) + '(' + p + ') + k = 0 \\;\\Rightarrow\\; k = ' + k), step('Now factorise the cubic', facs), step('Solve f(x) = 0', 'x = ' + p + ', \\; x = ' + q + ', \\; x = ' + r0)],
    });
  },
});

// binomial expansion. small powers plus rational ones too
topic({
  id: 'binomial', area: 'pure', group: 'Algebra & functions', order: 60,
  name: 'Binomial expansion', blurb: 'Expand binomials, find coefficients and use rational indices.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [1, 2]), b = pick(r, [-2, -1, 1, 2]), n = 4, terms = [];
        for (let k = 0; k <= n; k++) terms.push([nCr(n, k) * Math.pow(a, n - k) * Math.pow(b, k), k]);
        const ans = polyTex(terms);
        return mk({ hint: 'Use the binomial coefficients 1, 4, 6, 4, 1 and take powers of ' + a + ' and the $x$-term in descending order, matching the sign of ' + b + '.',  prompt: 'Expand and simplify fully.', tex: '(' + a + (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x)^{4}', answerTex: ans, difficulty: 1, calc: false, steps: [step('Write the binomial coefficients 1, 4, 6, 4, 1', '\\binom{4}{k}'), step('Multiply each term by the correct powers of ' + a + ' and ' + b + 'x', polyTex(terms)), step('Write in descending powers of x', ans)] });
      }
      const a = pick(r, [2, 3]), b = pick(r, [-2, -1, 1, 2]), n = pick(r, [5, 6]), k = 3, c = nCr(n, k) * Math.pow(a, n - k) * Math.pow(b, k);
      return mk({ hint: 'The $x^{3}$ term is $\\binom{' + n + '}{3}(' + a + ')^{' + (n - 3) + '}(' + b + ')^{3}$. Evaluate each factor carefully, keeping the sign of ' + b + '.',  prompt: 'Find the coefficient of $x^{3}$ in the expansion.', tex: '(' + a + (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x)^{' + n + '}', answerTex: String(c), difficulty: 1, calc: false, steps: [step('Use the general term choosing 3 copies of the x-term', '\\binom{' + n + '}{3}' + a + '^{' + (n - 3) + '}(' + b + ')^{3}'), step('Evaluate each factor', nCr(n, 3) + ' \\times ' + Math.pow(a, n - 3) + ' \\times ' + Math.pow(b, 3)), step('Multiply', String(c))] });
    }
    if (level === 2) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const a = pick(r, [2, 3]), b = pick(r, [2, 3]), n = pick(r, [4, 6, 8]), k = n / 2, c = nCr(n, k) * Math.pow(a, k) * Math.pow(b, k);
        return mk({ hint: 'Use the general term $\\binom{' + n + '}{k}(' + a + 'x)^{' + n + ' - k}\\left(\\frac{' + b + '}{x}\\right)^{k}$. The power of $x$ is zero when $k = ' + k + '$, so evaluate that coefficient.',  prompt: 'The expansion has a term that does not contain $x$. Find its coefficient.', tex: '\\left(' + a + 'x + \\frac{' + b + '}{x}\\right)^{' + n + '}', answerTex: String(c), difficulty: 2, calc: false, steps: [step('General term using k copies of b/x', '\\binom{' + n + '}{k}(' + a + 'x)^{' + n + ' - k}\\left(\\frac{' + b + '}{x}\\right)^{k}'), step('The power of x is zero when k = ' + k, n + ' - 2k = 0 \\;\\Rightarrow\\; k = ' + k), step('Evaluate the coefficient', '\\binom{' + n + '}{' + k + '}' + a + '^{' + k + '}' + b + '^{' + k + '} = ' + c)] });
      }
      if (kind === 2) {
        const n = pick(r, [4, 5, 6]), a = int(r, 2, 4), b = pick(r, [1, 2]), c = pick(r, [1, 2]);
        const C2 = nCr(n, 2) * Math.pow(b, n - 2) * c * c + a * nCr(n, 1) * Math.pow(b, n - 1) * c;
        return mk({ hint: 'Collect the two ways to make $x^{2}$: the constant 1 times the $x^{2}$ term of the expansion, plus $' + a + 'x$ times the $x$-term of the expansion.',  prompt: 'Find the coefficient of $x^{2}$ in the expansion.', tex: '(1 + ' + a + 'x)(' + b + ' + ' + c + 'x)^{' + n + '}', answerTex: String(C2), difficulty: 2, calc: false, steps: [step('The x² term comes from 1 × (x² term) and ' + a + 'x × (x term)', '\\binom{' + n + '}{2}' + b + '^{' + (n - 2) + '}' + c + '^{2} + ' + a + '\\binom{' + n + '}{1}' + b + '^{' + (n - 1) + '}' + c), step('Evaluate each part', nCr(n, 2) * Math.pow(b, n - 2) * c * c + ' + ' + a * nCr(n, 1) * Math.pow(b, n - 1) * c), step('Add', String(C2))] });
      }
      const n = pick(r, [5, 6, 7]), a = int(r, 2, 5), K = nCr(n, 2) * a * a;
      return mk({ hint: 'Set $\\binom{' + n + '}{2}a^{2} = ' + K + '$, divide by $' + nCr(n, 2) + '$ to get $a^{2}$, then take the positive square root.',  prompt: 'The coefficient of $x^{2}$ in the expansion is ' + K + '. Find the positive value of $a$.', tex: '(1 + ax)^{' + n + '}', answerTex: 'a = ' + a, difficulty: 2, calc: false, steps: [step('Coefficient of x² is nCr(n, 2) times a²', '\\binom{' + n + '}{2}a^{2} = ' + K), step('Divide by ' + nCr(n, 2), 'a^{2} = ' + (a * a)), step('Take the positive square root', 'a = ' + a)] });
    }
    const kind = r.int(1, 3);
    if (kind === 1) {
      const n = pick(r, [[1, 2], [-1, 2], [-1, 1]]), a = pick(r, [1, 2]), alpha = rat(n[0], n[1]);
      let s = '1', terms = [];
      for (let k = 1; k <= 3; k++) {
        const ck = U.ratMul(genBinom(alpha, k), rat(Math.pow(a, k), 1)), body = ratTex({ n: Math.abs(ck.n), d: ck.d }) + (k === 1 ? 'x' : 'x^{' + k + '}');
        if (ck.n < 0) s += ' - ' + body; else s += ' + ' + body;
        terms.push(ck);
      }
      return mk({ hint: 'Use the binomial expansion for a general index: $1 + nu + \\frac{n(n-1)}{2!}u^{2} + \\frac{n(n-1)(n-2)}{3!}u^{3}$ with $n = ' + ratTex(alpha) + '$ and $u = ' + (a === 1 ? '' : a) + 'x$. The expansion is valid when $|u| < 1$.',  prompt: 'Expand the expression in ascending powers of $x$ up to and including the $x^{3}$ term, and state the range of values of $x$ for which the expansion is valid.', tex: '(1 + ' + (a === 1 ? '' : a) + 'x)^{' + ratTex(alpha) + '}', answerTex: s + '; \\quad |x| < ' + ratTex(rat(1, a)), difficulty: 3, calc: false, steps: [step('Use the binomial expansion for a rational index', '(1 + u)^{n} = 1 + nu + \\frac{n(n-1)}{2!}u^{2} + \\frac{n(n-1)(n-2)}{3!}u^{3} + \\cdots'), step('Substitute $n = ' + ratTex(alpha) + '$ and $u = ' + (a === 1 ? '' : a) + 'x$', s), step('The expansion is valid when |u| < 1', '|' + (a === 1 ? '' : a) + 'x| < 1 \\;\\Rightarrow\\; |x| < ' + ratTex(rat(1, a)))] });
    }
    if (kind === 2) {
      const n = pick(r, [1, -1]), xv = pick(r, [10, 20, 100]), x = 1 / xv, alpha = n / 2;
      const v = 1 + alpha * x + alpha * (alpha - 1) / 2 * x * x + alpha * (alpha - 1) * (alpha - 2) / 6 * x * x * x;
      return mk({ hint: 'Substitute $n = ' + ratTex(rat(n, 2)) + '$ and $u = \\frac{1}{' + xv + '}$ into the first four terms of the binomial expansion, then round to 6 decimal places.',  prompt: 'Use the binomial expansion up to and including the $x^{3}$ term to estimate the value, giving your answer to 6 decimal places.', tex: '\\left(1 + \\frac{1}{' + xv + '}\\right)^{' + ratTex(rat(n, 2)) + '}', answerTex: fixed(v, 6), difficulty: 3, calc: false, steps: [step('Expand with $u = 1/' + xv + '$ and $n = ' + ratTex(rat(n, 2)) + '$', '1 + \\frac{' + n + '}{2}u + \\frac{\\frac{' + n + '}{2}(\\frac{' + n + '}{2}-1)}{2}u^{2} + \\frac{\\frac{' + n + '}{2}(\\frac{' + n + '}{2}-1)(\\frac{' + n + '}{2}-2)}{6}u^{3}'), step('Substitute u = 1/' + xv + ' and evaluate each term', 'u = \\frac{1}{' + xv + '} \\;\\Rightarrow\\; \\text{sum of the four terms} = ' + fixed(v, 6)), step('Round to 6 decimal places', fixed(v, 6))] });
    }
    const n = int(r, 5, 9), a = rat(3, n - 2);
    return mk({ hint: 'Set $\\binom{n}{2}a^{2} = \\binom{n}{3}a^{3}$. Cancel $a^{2}$ (since $a > 0$) to solve for $a$ in terms of $n$, then substitute $n = ' + n + '$.',  prompt: 'In the expansion of $(1 + ax)^{n}$, the coefficient of $x^{2}$ equals the coefficient of $x^{3}$, where $a > 0$. Find $a$ in terms of $n$, then evaluate it when $n = ' + n + '$.', tex: '(1 + ax)^{n}', answerTex: 'a = \\frac{3}{n - 2} = ' + ratTex(a) + ' \\text{ when } n = ' + n, difficulty: 3, calc: false, steps: [step('Write both coefficients', '\\binom{n}{2}a^{2} = \\binom{n}{3}a^{3}'), step('Divide by a² and expand the binomial coefficients', '\\frac{n(n-1)}{2} = \\frac{n(n-1)(n-2)}{6}a'), step('Cancel n(n − 1), which is non-zero for n > 3, then substitute n = ' + n, 'a = \\frac{3}{n - 2} = ' + ratTex(a))] });
  },
});

// partial fractions. split it up
topic({
  id: 'partial-fractions', area: 'pure', group: 'Algebra & functions', order: 70,
  name: 'Partial fractions', blurb: 'Split rational functions into partial fractions, including repeated factors and improper fractions.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    let a, b, A, B, C, p, q;
    do { a = int(r, -4, 4); b = int(r, -4, 4); } while (a === b);
    if (level === 1) {
      do { A = pick(r, [-3, -2, -1, 1, 2, 3]); B = pick(r, [-3, -2, -1, 1, 2, 3]); } while (A + B === 0);
      if (r() < 0.5) {
        p = A + B; q = -(A * b + B * a); const num = polyTex([[p, 1], [q, 0]]), ans = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: linDen(b) }]);
        return mk({ hint: 'Write $\\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}$, multiply by the denominator, then substitute $x = ' + a + '$ to find $P$ and $x = ' + b + '$ to find $Q$.',  prompt: 'Express in partial fractions.', tex: '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}', answerTex: ans, difficulty: 1, calc: false, steps: [step('Write the identity with unknown constants', '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}'), step('Multiply by the denominator', num + ' \\equiv P' + linBracket(b) + ' + Q' + linBracket(a)), step('Substitute x = ' + a + ' and x = ' + b, 'P = ' + A + ', \\quad Q = ' + B), step('Write the answer', ans)] });
      }
      A = pick(r, [1, 2, 3]); const cst = A * (a - b), ans = addFracTerms([{ c: A, den: linDen(a) }, { c: -A, den: linDen(b) }]);
      return mk({ hint: 'Write $\\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}$, substitute $x = ' + a + '$ to find $P$ and $x = ' + b + '$ to find $Q$.',  prompt: 'Express in partial fractions.', tex: '\\frac{' + cst + '}{' + linBracket(a) + linBracket(b) + '}', answerTex: ans, difficulty: 1, calc: false, steps: [step('Write the identity', '\\frac{' + cst + '}{' + linBracket(a) + linBracket(b) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '}'), step('Substitute x = ' + a, cst + ' = P(' + (a - b) + ') \\;\\Rightarrow\\; P = ' + A), step('Substitute x = ' + b, cst + ' = Q(' + (b - a) + ') \\;\\Rightarrow\\; Q = ' + (-A)), step('Write the answer', ans)] });
    }
    let c, d; do { c = int(r, -3, 3); } while (c === a || c === b);
    if (level === 2) {
      if (r() < 0.5) {
        do { A = pick(r, [-2, -1, 1, 2, 3]); B = pick(r, [-2, -1, 1, 2, 3]); C = -(A + B); } while (C === 0);
        const coef1 = -(A * (b + c) + B * (a + c) + C * (a + b)), coef0 = A * b * c + B * a * c + C * a * b, num = polyTex([[coef1, 1], [coef0, 0]]);
        const ans = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: linDen(b) }, { c: C, den: linDen(c) }]);
        return mk({ hint: 'Write three fractions over the distinct linear factors, multiply by the denominator, and substitute $x = ' + a + '$, $' + b + '$, $' + c + '$ in turn to find the constants.',  prompt: 'Express in partial fractions.', tex: '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + linBracket(c) + '}', answerTex: ans, difficulty: 2, calc: false, steps: [step('Write the identity with three unknown constants', '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + linBracket(c) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{' + linDen(b) + '} + \\frac{R}{' + linDen(c) + '}'), step('Multiply by the denominator and substitute each root', 'x = ' + a + ': P = ' + A + '; \\quad x = ' + b + ': Q = ' + B + '; \\quad x = ' + c + ': R = ' + C), step('Check the x² coefficient', 'P + Q + R = 0'), step('Write the answer', ans)] });
      }
      do { A = pick(r, [-2, -1, 1, 2]); B = pick(r, [-3, -2, -1, 1, 2, 3]); C = -A; } while (B === 0);
      const c1 = A * (a - b) + B, c0 = A * a * (b - a) - B * b, num = polyTex([[c1, 1], [c0, 0]]);
      const ans = addFracTerms([{ c: A, den: linDen(a) }, { c: B, den: '(' + linDen(a) + ')^{2}' }, { c: C, den: linDen(b) }]);
      return mk({ hint: 'Write $\\frac{P}{' + linDen(a) + '} + \\frac{Q}{(' + linDen(a) + ')^{2}} + \\frac{R}{' + linDen(b) + '}$. Substitute $x = ' + b + '$ for $R$ and compare $x^{2}$ coefficients to find $P$, then $Q$.',  prompt: 'Express in partial fractions. The denominator has a repeated linear factor.', tex: '\\frac{' + num + '}{' + linBracket(a) + '^{2}' + linBracket(b) + '}', answerTex: ans, difficulty: 2, calc: false, steps: [step('Write the identity with a repeated factor', '\\frac{' + num + '}{' + linBracket(a) + '^{2}' + linBracket(b) + '} \\equiv \\frac{P}{' + linDen(a) + '} + \\frac{Q}{(' + linDen(a) + ')^{2}} + \\frac{R}{' + linDen(b) + '}'), step('Substitute x = ' + a + ' and x = ' + b, 'Q = ' + B + ', \\quad R = ' + C), step('Compare the x² coefficients to find P', 'P + R = 0 \\;\\Rightarrow\\; P = ' + A), step('Write the answer', ans)] });
    }
    if (r() < 0.5) {
      do { A = pick(r, [-2, -1, 1, 2]); B = pick(r, [-3, -2, -1, 1, 2, 3]); } while (A + B === 0);
      const rem = polyTex([[A + B, 1], [-(A * b + B * a), 0]]);
      const num = polyTex([[1, 2], [-(a + b) + A + B, 1], [a * b - A * b - B * a, 0]]);
      const ans = '1' + addFracTermsAfterOne([{ c: A, den: linDen(a) }, { c: B, den: linDen(b) }]);
      return mk({ hint: 'The degrees are equal, so divide first: the quotient is 1 and the remainder is $' + rem + '$. Then decompose the remainder into partial fractions.',  prompt: 'Express as a quotient plus partial fractions.', tex: '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '}', answerTex: ans, difficulty: 3, calc: false, steps: [step('The numerator and denominator have the same degree, so divide first', '\\frac{' + num + '}{' + linBracket(a) + linBracket(b) + '} = 1 + \\frac{' + rem + '}{' + linBracket(a) + linBracket(b) + '}'), step('Decompose the remainder', '\\frac{' + rem + '}{' + linBracket(a) + linBracket(b) + '} = \\frac{' + A + '}{' + linDen(a) + '} + \\frac{' + B + '}{' + linDen(b) + '}'), step('Write the full answer', ans)] });
    }
    A = pick(r, [-2, -1, 1, 2]); B = pick(r, [-3, -2, -1, 1, 2, 3]);
    const num = polyTex([[1, 2], [A - 2 * a, 1], [a * a - A * a + B, 0]]);
    const ans = '1' + addFracTermsAfterOne([{ c: A, den: linDen(a) }, { c: B, den: '(' + linDen(a) + ')^{2}' }]);
    return mk({ hint: 'Divide the numerator by $(' + linBracket(a) + ')^{2}$ to get a quotient of 1 plus a remainder, then split the remainder as $\\frac{A}{' + linDen(a) + '} + \\frac{B}{(' + linDen(a) + ')^{2}}$.',  prompt: 'Express in the form $1 + \\frac{A}{' + linDen(a) + '} + \\frac{B}{(' + linDen(a) + ')^{2}}$.', tex: '\\frac{' + num + '}{' + linBracket(a) + '^{2}}', answerTex: ans, difficulty: 3, calc: false, steps: [step('Divide the numerator by the squared denominator', '\\frac{' + num + '}{' + linBracket(a) + '^{2}} = 1 + \\frac{' + A + '(' + linDen(a) + ') ' + signed(B) + '}{' + linBracket(a) + '^{2}}'), step('Split the remainder', '\\frac{' + A + '(' + linDen(a) + ')}{' + linBracket(a) + '^{2}} + \\frac{' + B + '}{' + linBracket(a) + '^{2}} = \\frac{' + A + '}{' + linDen(a) + '} + \\frac{' + B + '}{(' + linDen(a) + ')^{2}}'), step('Write the answer', ans)] });
  },
});

// functions. composites, inverses and domains
topic({
  id: 'functions', area: 'pure', group: 'Algebra & functions', order: 80,
  name: 'Functions', blurb: 'Work with composite, inverse and restricted-domain functions.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [-3, -2, 2, 3]), b = int(r, -4, 4), c = int(r, -4, 4);
        const ans = polyTex([[a * a, 2], [2 * a * b, 1], [b * b + c, 0]]);
        return mk({ hint: 'Substitute $f(x)$ into $g$: $gf(x) = (f(x))^{2} ' + signed(c) + '$. Expand the bracket carefully and collect like terms.',  prompt: 'Given $f(x) = ' + linear(a, b) + '$ and $g(x) = x^{2} ' + signed(c) + '$, find $gf(x)$ in the form $Ax^{2} + Bx + C$.', tex: '', answerTex: ans, difficulty: 1, calc: false, steps: [step('Substitute f(x) into g: gf(x) = (f(x))² ' + signed(c), 'gf(x) = (' + linear(a, b) + ')^{2} ' + signed(c)), step('Expand the square', '(' + polyTex([[a * a, 2], [2 * a * b, 1], [b * b, 0]]) + ')' + signed(c)), step('Collect constants', ans)] });
      }
      const k = nz(r, -3, 3), b = int(r, -4, 4), shift = b > 0 ? ' + ' + b : b < 0 ? ' - ' + (-b) : '';
      const inv = 'f^{-1}(x) = ' + k + ' + \\sqrt{x ' + (b > 0 ? '- ' + b : b < 0 ? '+ ' + (-b) : '') + '} \\quad (x \\ge ' + b + ')';
      return mk({ hint: 'Write $y = (' + shiftInner(k) + ')^{2} ' + (b > 0 ? '+ ' + b : b < 0 ? '- ' + (-b) : '') + '$, make the square the subject, take the positive square root because $x \\ge ' + k + '$, then swap $x$ and $y$.',  prompt: 'The function is defined for $x \\ge ' + k + '$. Find $f^{-1}(x)$ and state its domain.', tex: 'f(x) = (' + shiftInner(k) + ')^{2}' + shift + ', \\qquad x \\ge ' + k, answerTex: inv, difficulty: 1, calc: false, steps: [step('Write y = f(x)', 'y = (' + shiftInner(k) + ')^{2}' + shift), step('Make the square the subject', '(' + shiftInner(k) + ')^{2} = y ' + (b > 0 ? '- ' + b : b < 0 ? '+ ' + (-b) : '')), step('Take the positive square root because x ≥ ' + k, 'x = ' + k + ' + \\sqrt{y ' + (b > 0 ? '- ' + b : b < 0 ? '+ ' + (-b) : '') + '}'), step('Swap x and y and state the domain (the range of f)', inv)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        let a, b, c; do { a = int(r, 1, 4); b = int(r, -4, 4); c = nz(r, -3, 3); } while (b === a * c);
        const top = polyTex([[-c, 1], [b, 0]]), ans = 'f^{-1}(x) = \\frac{' + top + '}{x - ' + a + '}, \\quad x \\ne ' + a;
        return mk({ hint: 'Swap $x$ and $y$, multiply by the denominator, collect the $y$-terms on one side, factorise and divide to make $y$ the subject. State $x \\ne ' + a + '$.',  prompt: 'Find the inverse function and state its domain.', tex: 'f(x) = \\frac{' + polyTex([[a, 1], [b, 0]]) + '}{' + linDen(-c) + '}', answerTex: ans, difficulty: 2, calc: false, steps: [step('Swap x and y', 'x = \\frac{' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y') + '}{' + linDen(-c).replace(/x/g, 'y') + '}'), step('Multiply by the denominator', 'x(' + linDen(-c).replace(/x/g, 'y') + ') = ' + polyTex([[a, 1], [b, 0]]).replace(/x/g, 'y')), step('Collect y terms and factorise', 'y(x - ' + a + ') = ' + top), step('Divide and write f⁻¹; the denominator cannot be zero', ans)] });
      }
      const c = 3, d = int(r, 4, 7), m = int(r, 1, 4);
      return mk({ hint: 'Substitute $g(x)$ into $f$, combine the fractions under the root, then solve $\\frac{' + (m + c * d) + ' - x}{x - ' + d + '} \\ge 0$ with $x \\ne ' + d + '$.',  prompt: 'The functions are $f(x) = \\sqrt{x - ' + c + '}$ and $g(x) = \\frac{2x + ' + m + '}{x - ' + d + '}$. Find $fg(x)$ and state its domain.', tex: '', answerTex: 'fg(x) = \\sqrt{\\frac{' + (m + c * d) + ' - x}{x - ' + d + '}}, \\quad ' + d + ' < x \\le ' + (m + c * d), difficulty: 2, calc: false, steps: [step('Substitute g into f', 'fg(x) = \\sqrt{\\frac{2x + ' + m + '}{x - ' + d + '} - ' + c + '}'), step('Combine the fractions', '\\frac{2x + ' + m + ' - 3(x - ' + d + ')}{x - ' + d + '} = \\frac{' + (m + 3 * d) + ' - x}{x - ' + d + '}'), step('Require the expression under the square root to be non-negative', '\\frac{' + (m + 3 * d) + ' - x}{x - ' + d + '} \\ge 0'), step('Solve the rational inequality together with x ≠ ' + d, d + ' < x \\le ' + (m + c * d))] });
    }
    if (r() < 0.5) {
      const a = pick(r, [2, 3]), h = nz(r, -3, 3), k = int(r, -4, 4);
      const ans = 'f^{-1}(x) = ' + h + ' + \\sqrt{\\frac{x ' + signed(-k) + '}{' + a + '}}, \\quad x \\ge ' + k;
      return mk({ hint: 'Solve $y = ' + a + '(' + shiftInner(h) + ')^{2} ' + signed(k) + '$ for $x$, taking the positive square root because $x \\ge ' + h + '$. Then swap $x$ and $y$ and state $x \\ge ' + k + '$.',  prompt: 'The function is defined for $x \\ge ' + h + '$. Find $f^{-1}(x)$ and state its domain.', tex: 'f(x) = ' + a + '(' + shiftInner(h) + ')^{2} ' + signed(k) + ', \\qquad x \\ge ' + h, answerTex: ans, difficulty: 3, calc: false, steps: [step('Write y = f(x) and make the square the subject', 'y ' + signed(-k) + ' = ' + a + '(' + shiftInner(h) + ')^{2} \\;\\Rightarrow\\; (' + shiftInner(h) + ')^{2} = \\frac{y ' + signed(-k) + '}{' + a + '}'), step('Take the positive square root because x ≥ ' + h, 'x = ' + h + ' + \\sqrt{\\frac{y ' + signed(-k) + '}{' + a + '}}'), step('Swap x and y; the domain is the range of f, x ≥ ' + k, ans)] });
    }
    const a = pick(r, [2, 3]);
    const second = ratTex(rat(-2, a - 1));
    const ans = 'x = 0 \\text{ or } x = ' + second;
    return mk({ hint: 'Write both composites, move every term to one side and factorise $' + (a * a - a) + 'x^{2} + ' + (2 * a) + 'x = 0$ to find both solutions.',  prompt: 'Given $f(x) = ' + a + 'x + 1$ and $g(x) = x^{2}$, solve $fg(x) = gf(x)$ for all real $x$.', tex: '', answerTex: ans, difficulty: 3, calc: false, steps: [step('Write both composites', 'fg(x) = ' + a + 'x^{2} + 1, \\qquad gf(x) = (' + a + 'x + 1)^{2}'), step('Expand and move every term to one side', '(' + (a * a - a) + ')x^{2} + ' + (2 * a) + 'x = 0'), step('Factorise', 'x[(' + (a * a - a) + ')x + ' + (2 * a) + '] = 0'), step('Solve', 'x = 0 \\text{ or } x = ' + second)] });
  },
});

// graph transformations. stretches, shifts and flips (watch the order tho)
topic({
  id: 'transformations', area: 'pure', group: 'Algebra & functions', order: 85,
  name: 'Graph transformations', blurb: 'Describe and apply combinations of translations, stretches and reflections.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), p = int(r, -4, 4), q = int(r, -4, 4);
    if (level === 1) {
      const a = pick(r, [2, 3]), c = int(r, -4, 4); let b = int(r, -3, 3); if (b === 0) b = 2;
      if (r() < 0.5) {
        const px = p + b, py = a * q + c, eq = 'y = ' + a + 'f(' + shiftInner(b) + ')' + (c > 0 ? ' + ' + c : c < 0 ? ' - ' + (-c) : '');
        return mk({ hint: 'Inside the bracket, the shift acts on $x$ with the opposite sign; outside, the multiplier ' + a + ' stretches the $y$-values and the constant shifts them. Apply both to $(' + p + ', ' + q + ')$.',  prompt: 'The point $(' + p + ', ' + q + ')$ lies on $y = f(x)$. Find its image under the transformation $' + eq + '$.', tex: eq, answerTex: '(' + px + ', ' + py + ')', difficulty: 1, calc: false, steps: [step('The bracket ' + shiftInner(b) + ' shifts the graph ' + Math.abs(b) + ' units ' + (b > 0 ? 'right' : 'left'), 'x \\mapsto x ' + signed(b)), step('The multiplier ' + a + ' stretches vertically with factor ' + a + (c > 0 ? ', and a shift up of ' + c : c < 0 ? ', and a shift down of ' + (-c) : ''), 'y \\mapsto ' + a + 'y ' + signed(c)), step('Apply both maps to (' + p + ', ' + q + ')', '(' + p + ', ' + q + ') \\mapsto (' + px + ', ' + py + ')')] });
      }
      const t = nz(r, -4, 4), eq = 'y = f(x)' + (t > 0 ? ' + ' + t : ' - ' + (-t)), px = p, py = q + t;
      return mk({ hint: 'A constant added outside $f$ translates the graph vertically by that amount. Add $' + t + '$ to the $y$-coordinate only.',  prompt: 'Describe the transformation that maps $y = f(x)$ onto $' + eq + '$. The point $(' + p + ', ' + q + ')$ is on $y = f(x)$; find its image.', tex: eq, answerTex: '\\text{translation } \\begin{pmatrix} 0 \\ ' + t + ' \\end{pmatrix}; \\quad (' + px + ', ' + py + ')', difficulty: 1, calc: false, steps: [step('A constant added outside the function changes y-coordinates only', 'y \\mapsto y ' + (t > 0 ? '+ ' + t : '- ' + (-t))), step('Write the translation vector', '\\begin{pmatrix} 0 \\ ' + t + ' \\end{pmatrix}'), step(t > 0 ? 'Add ' + t + ' to the y-coordinate' : 'Subtract ' + (-t) + ' from the y-coordinate', '(' + px + ', ' + py + ')')] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = pick(r, [2, 3]), b = pick(r, [2, 3]), h = nz(r, -3, 3), k = nz(r, -4, 4), px = ratTex(rat(p + b * h, b)), py = a * q + k;
        const eq = 'y = ' + a + 'f(' + b + '(' + shiftInner(h) + '))' + (k > 0 ? ' + ' + k : ' - ' + (-k));
        return mk({ hint: 'Rewrite the inside as $' + b + '(' + shiftInner(h) + ')$: stretch horizontally by $1/' + b + '$ then translate by $' + h + '$; outside, stretch vertically by $' + a + '$ then translate by $' + k + '$.',  prompt: 'Describe fully the transformations mapping $y = f(x)$ onto $' + eq + '$ in a correct order. Find the image of $(' + p + ', ' + q + ')$.', tex: eq, answerTex: '\\text{horizontal stretch factor } \\tfrac{1}{' + b + '}, \\text{ then translation } \\begin{pmatrix} ' + h + ' \\ 0 \\end{pmatrix}; \\quad \\text{vertical stretch factor } ' + a + ', \\text{ then translation } \\begin{pmatrix} 0 \\ ' + k + ' \\end{pmatrix}; \\quad (' + px + ', ' + py + ')', difficulty: 2, calc: false, steps: [step('Rewrite the bracket as ' + b + '(' + shiftInner(h) + ')', 'f(' + b + 'x ' + signed(-b * h) + ') = f(' + b + '(' + shiftInner(h) + '))'), step('Inside the bracket: stretch horizontally by factor 1/' + b + ', then shift ' + (h > 0 ? 'right' : 'left') + ' by ' + Math.abs(h), 'x \\mapsto \\frac{x}{' + b + '} ' + signed(h)), step('Outside the function: stretch vertically by factor ' + a + ', then shift ' + (k > 0 ? 'up' : 'down') + ' by ' + Math.abs(k), 'y \\mapsto ' + a + 'y ' + signed(k)), step('Apply to (' + p + ', ' + q + ')', '(' + px + ', ' + py + ')')] });
      }
      const h = nz(r, -3, 3), k = nz(r, -4, 4), a = pick(r, [2, 3]);
      const fn = x => a * Math.pow(x - h, 2) + k;
      return mk({ hint: 'Translate $y = x^{2}$ horizontally by $' + h + '$ to get $(' + shiftInner(h) + ')^{2}$, then stretch vertically by ' + a + ', add ' + k + ', and expand.',  prompt: 'The graph of $y = x^{2}$ is translated by $\\begin{pmatrix}' + h + ' \\ 0 \\end{pmatrix}$, stretched vertically by factor ' + a + ', then translated by $\\begin{pmatrix}0 \\ ' + k + '\\end{pmatrix}$. Find the equation of the resulting graph in the form $y = Ax^{2} + Bx + C$.', tex: '', answerTex: 'y = ' + polyTex([[a, 2], [-2 * a * h, 1], [a * h * h + k, 0]]), difficulty: 2, calc: false,           steps: [step('After the horizontal translation, y = (' + shiftInner(h) + ')²', 'y = (' + shiftInner(h) + ')^{2}'), step('Apply the vertical stretch by factor ' + a, 'y = ' + a + '(' + shiftInner(h) + ')^{2}'), step('Apply the vertical translation of ' + k, 'y = ' + a + '(' + shiftInner(h) + ')^{2} ' + signed(k)), step('Expand', 'y = ' + polyTex([[a, 2], [-2 * a * h, 1], [a * h * h + k, 0]]))], solutionGraph: { type: 'plot', xmin: h - 4, xmax: h + 4, ymin: Math.min(0, k) - 3, ymax: fn(h + 4) + 3, aria: 'Original graph y = x squared and the transformed parabola', curves: [{ fn: x => x * x, cls: 1, label: 'y = x²', dash: true }, { fn, cls: 2, label: 'transformed graph' }], points: [{ x: h, y: k, cls: 2, label: 'vertex (' + h + ', ' + k + ')' }] } });
    }
    const a = pick(r, [-3, -2, 2, 3]), b = pick(r, [2, 3]), h = nz(r, -3, 3), k = nz(r, -4, 4), px = ratTex(rat(p + b * h, b)), py = a * q + k;
    const eq = 'y = ' + (a < 0 ? '-' : '') + Math.abs(a) + 'f(' + b + 'x ' + signed(-b * h) + ')' + (k > 0 ? ' + ' + k : ' - ' + (-k));
    if (r() < 0.5) return mk({ hint: 'Factorise the bracket to read the horizontal stretch by $1/' + b + '$ and translation by $' + h + '$; outside, apply the reflection/stretch and the vertical translation by $' + k + '$.',  prompt: 'Describe fully, in a correct order, the transformations mapping $y = f(x)$ onto $' + eq + '$. Find the image of $(' + p + ', ' + q + ')$.', tex: eq, answerTex: '\\text{stretch horizontally factor } \\tfrac{1}{' + b + '}, \\text{ then translate } \\begin{pmatrix} ' + h + ' \\ 0 \\end{pmatrix}; \\quad ' + (a < 0 ? '\\text{reflect in the x-axis, } ' : '') + '\\text{stretch vertically factor } ' + Math.abs(a) + ', \\text{ then translate } \\begin{pmatrix} 0 \\ ' + k + ' \\end{pmatrix}; \\quad (' + px + ', ' + py + ')', difficulty: 3, calc: false, steps: [step('Factorise the bracket', 'f(' + b + 'x ' + signed(-b * h) + ') = f(' + b + '(' + shiftInner(h) + '))'), step('Read the horizontal transformations from the bracket', 'x \\mapsto \\frac{x}{' + b + '} ' + signed(h)), step('Read the vertical transformations from outside', 'y \\mapsto ' + a + 'y ' + signed(k)), step('Apply to (' + p + ', ' + q + ')', '(' + p + ', ' + q + ') \\mapsto (' + px + ', ' + py + ')')] });
    const eq2 = 'y = f(' + polyTex([[b, 1], [-b * h, 0]]) + ')', pyPre = q;
    return mk({ hint: 'Reverse the horizontal transformation: an $x$-value of ' + px + ' on the transformed graph came from $' + b + ' \\times ' + px + ' ' + signed(-b * h) + ' = ' + p + '$ on $y = f(x)$. The $y$-coordinate is unchanged.',  prompt: 'The point $(' + px + ', ' + pyPre + ')$ lies on $' + eq2 + '$. Find its pre-image on $y = f(x)$.', tex: eq2, answerTex: '(' + p + ', ' + pyPre + ')', difficulty: 3, calc: false, steps: [step('The point $(' + px + ', ' + pyPre + ')$ is on the transformed graph; set the inside of f equal to the pre-image x-value', b + '(' + px + ' ' + signed(-h) + ') = ' + p + ' \\;\\Rightarrow\\; f(' + p + ') = ' + pyPre), step('So the pre-image has x-coordinate', 'x = ' + p), step('The y-coordinate is unchanged', '(' + p + ', ' + pyPre + ')')] });
  },
});

// proof. deduction, exhaustion and a bit of contradiction
topic({
  id: 'proof', area: 'pure', group: 'Algebra & functions', order: 90,
  name: 'Proof', blurb: 'Deduction, exhaustion, contradiction and counterexamples.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const L1 = [
      { p: 'Disprove the statement: “If n² > 9 then n > 3”.', a: 'n = -4 \\text{ is a counterexample}', hint: 'Look for a negative value whose square is greater than 9, then check that it is not greater than 3.', s: [step('A single counterexample disproves a “for all” statement', '\\text{Try a negative value of } n'), step('Take n = −4', '(-4)^{2} = 16 > 9'), step('But −4 is not greater than 3', '-4 < 3 \\quad \\Rightarrow \\quad \\text{the statement is false}')] },
      { p: 'Disprove the statement: “n² − n + 1 is prime for every positive integer n”.', a: 'n = 5 \\text{ gives } 21 = 3 \\times 7', hint: 'Test small positive integers until the expression factorises; at $n = 5$ it equals 21.', s: [step('Test positive integers until the expression factorises', 'n = 2: 3, \\; n = 3: 7, \\; n = 4: 13'), step('Try n = 5', '5^{2} - 5 + 1 = 21 = 3 \\times 7'), step('21 is not prime, so n = 5 is a counterexample', '\\text{the statement is false}')] },
      { p: 'Prove by exhaustion that every even integer from 10 to 16 is the sum of two primes.', a: '10=3+7, \\; 12=5+7, \\; 14=3+11, \\; 16=3+13', hint: 'Check each even number (10, 12, 14, 16) separately and write it as a sum of two primes.', s: [step('List the cases and write each as a sum of two primes', '10 = 3 + 7, \\quad 12 = 5 + 7'), step('', '14 = 3 + 11, \\quad 16 = 3 + 13'), step('All cases have been checked', '\\text{Q.E.D.}')] },
      { p: 'Prove that the sum of any three consecutive odd integers is divisible by 3.', a: '6n + 9 = 3(2n + 3)', hint: 'Write the three odd integers as $2n + 1$, $2n + 3$ and $2n + 5$, add them, then factor out 3.', s: [step('Let the integers be 2n + 1, 2n + 3 and 2n + 5', '\\text{for } n \\in \\mathbb{Z}'), step('Add them', '(2n + 1) + (2n + 3) + (2n + 5) = 6n + 9 = 3(2n + 3)'), step('This is a multiple of 3', '\\text{Q.E.D.}')] },
      { p: 'Disprove the statement: “If x² is a multiple of 4 then x is a multiple of 4”.', a: 'x = 2 \\text{ is a counterexample}', hint: 'Try an even number that is not a multiple of 4 and check its square.', s: [step('Try an even number that is not a multiple of 4', 'x = 2'), step('x² = 4, which is a multiple of 4', '4 = 4 \\times 1'), step('But 2 is not a multiple of 4', '\\text{the statement is false}')] },
    ];
    const L2 = [
      { p: 'Prove that $(3n + 1)^{2} - (3n - 1)^{2}$ is a multiple of 12 for every integer $n$.', a: '12n', hint: 'Expand both squares and subtract; the $n^{2}$ and constant terms cancel, leaving a multiple of 12.', s: [step('Expand both squares', '(9n^{2} + 6n + 1) - (9n^{2} - 6n + 1)'), step('Collect terms', '= 12n'), step('12n is a multiple of 12 for every integer n', '\\text{Q.E.D.}')] },
      { p: 'Prove that the product of any three consecutive integers is divisible by 3.', a: '3 \\mid n(n+1)(n-1)', hint: 'Write the integers as $n - 1$, $n$ and $n + 1$, then note that one of the three must be divisible by 3.', s: [step('Let the integers be n − 1, n, n + 1', 'n(n^{2} - 1)'), step('Every integer is 0, 1 or 2 more than a multiple of 3; the three consecutive integers cover all three remainders', '\\text{one of them is a multiple of 3}'), step('So the product is divisible by 3', '\\text{Q.E.D.}')] },
      { p: 'Prove by contradiction that $\\sqrt{3}$ is irrational.', a: '\\text{Contradiction: } a \\text{ and } b \\text{ share a factor } 3', hint: 'Assume $\\sqrt{3} = a/b$ in lowest terms. Square to get $a^{2} = 3b^{2}$, then show 3 divides both $a$ and $b$.', s: [step('Assume √3 = a/b in lowest terms', 'a, b \\in \\mathbb{Z}, \\; b \\ne 0, \\; \\gcd(a,b) = 1'), step('Square and rearrange', 'a^{2} = 3b^{2}'), step('3 divides a², so 3 divides a. Write a = 3k', '9k^{2} = 3b^{2} \\;\\Rightarrow\\; b^{2} = 3k^{2}'), step('So 3 divides b, contradicting gcd(a, b) = 1', '\\text{Therefore } \\sqrt{3} \\text{ is irrational}')] },
      { p: 'Prove that for all real $x$, $(x + 2)^{2} \\ge 4x + 4$.', a: '(x + 2)^{2} - (4x + 4) = x^{2} \\ge 0', hint: 'Subtract the right-hand side from the left and simplify; the result should be $x^{2}$, which is at least 0.', s: [step('Consider the difference', '(x + 2)^{2} - (4x + 4) = x^{2} + 4x + 4 - 4x - 4 = x^{2}'), step('A square is never negative', 'x^{2} \\ge 0'), step('So the first expression is at least the second', '\\text{Q.E.D.}')] },
      { p: 'Prove that the sum of the squares of two consecutive integers is always odd.', a: 'n^{2} + (n+1)^{2} = 2(n^{2} + n) + 1', hint: 'Write the integers as $n$ and $n + 1$, expand $n^{2} + (n + 1)^{2}$ and write it as $2(\\ldots) + 1$.', s: [step('Let the integers be n and n + 1', 'n^{2} + (n + 1)^{2}'), step('Expand', '2n^{2} + 2n + 1 = 2(n^{2} + n) + 1'), step('This is one more than an even number, so it is odd', '\\text{Q.E.D.}')] },
      { p: 'Disprove the statement: “If $x$ is irrational then $x^{2}$ is irrational”.', a: 'x = \\sqrt{2} \\text{ is a counterexample}', hint: 'Pick an irrational $x$ whose square is rational, such as $x = \\sqrt{2}$.', s: [step('Choose a surd whose square is rational', 'x = \\sqrt{2}'), step('x is irrational, but x² = 2', '2 \\in \\mathbb{Q}'), step('So the statement is false', '\\text{the statement is false}')] },
    ];
    const L3 = [
      { p: 'Prove by contradiction that $\\sqrt{2} + \\sqrt{3}$ is irrational.', a: '\\text{This forces } \\sqrt{6} \\text{ to be rational, a contradiction.}', hint: 'Assume $\\sqrt{2} + \\sqrt{3} = r$ is rational, square it, and rearrange to show $\\sqrt{6}$ would be rational.', s: [step('Assume √2 + √3 = r is rational', 'r \\in \\mathbb{Q}'), step('Square both sides', '5 + 2\\sqrt{6} = r^{2} \\;\\Rightarrow\\; \\sqrt{6} = \\frac{r^{2} - 5}{2}'), step('The right-hand side is rational, so √6 would be rational', '\\text{contradiction}'), step('Therefore √2 + √3 is irrational', '\\text{Q.E.D.}')] },
      { p: 'Prove that $n^{3} - n$ is divisible by 6 for every integer $n$.', a: '6 \\mid (n-1)n(n+1)', hint: 'Factorise to $n^{3} - n = (n-1)n(n+1)$, then argue separately that 2 and 3 divide this product.', s: [step('Factorise', 'n^{3} - n = (n - 1)n(n + 1)'), step('The product is three consecutive integers, so it contains an even number and a multiple of 3', '2 \\mid (n-1)n(n+1), \\quad 3 \\mid (n-1)n(n+1)'), step('2 and 3 are coprime, so 6 divides the product', '\\text{Q.E.D.}')] },
      { p: 'Prove that for positive real $x$ and $y$, $\\frac{x}{y} + \\frac{y}{x} \\ge 2$.', a: '\\frac{(x-y)^{2}}{xy} \\ge 0', hint: 'Subtract 2 from the left side and put it over the common denominator; the numerator becomes $(x - y)^{2}$.', s: [step('Subtract 2 from the left-hand side', '\\frac{x}{y} + \\frac{y}{x} - 2 = \\frac{x^{2} + y^{2} - 2xy}{xy}'), step('Write the numerator as a square', '= \\frac{(x - y)^{2}}{xy}'), step('The numerator is non-negative and xy > 0, so the fraction is at least 0', '\\frac{x}{y} + \\frac{y}{x} \\ge 2'), step('Equality holds when x = y', '\\text{Q.E.D.}')] },
      { p: 'Prove by exhaustion that $n^{2} + 1$ is not divisible by 3 for any integer $n$.', a: 'n^{2} \\equiv 0 \\text{ or } 1 \\pmod 3 \\Rightarrow n^{2}+1 \\equiv 1 \\text{ or } 2 \\pmod 3', hint: 'Consider the three cases $n \\equiv 0, 1, -1 \\pmod 3$ for $n^{2} + 1$.', s: [step('Every integer n is congruent to 0, 1 or −1 mod 3', 'n \\equiv 0, 1, -1 \\pmod 3'), step('Square each case', 'n^{2} \\equiv 0, 1, 1 \\pmod 3'), step('Add 1', 'n^{2} + 1 \\equiv 1, 2, 2 \\pmod 3'), step('None is 0 mod 3, so 3 never divides n² + 1', '\\text{Q.E.D.}')] },
      { p: 'Prove that the sum of the first $n$ odd numbers is $n^{2}$.', a: '\\sum_{r=1}^{n}(2r-1) = n(n+1) - n = n^{2}', hint: 'Write the sum as $\\sum_{r=1}^{n}(2r - 1)$ and use $\\sum_{r=1}^{n} r = \\frac{n(n+1)}{2}$.', s: [step('Write the sum using sigma notation', 'S = \\sum_{r=1}^{n}(2r - 1) = 2\\sum_{r=1}^{n}r - \\sum_{r=1}^{n}1'), step('Use ∑r = n(n + 1)/2', 'S = 2\\cdot\\frac{n(n+1)}{2} - n'), step('Simplify', 'S = n(n + 1) - n = n^{2}'), step('So the sum of the first n odd numbers is n²', '\\text{Q.E.D.}')] },
    ];
    const pool = level === 1 ? L1 : level === 2 ? L2 : L3, it = pick(r, pool);
    return mk({ hint: it.hint,  prompt: it.p, tex: '', answerTex: it.a, steps: it.s, difficulty: level, calc: false });
  },
});

// straight lines. gradients and equations
topic({
  id: 'straight-lines', area: 'pure', group: 'Coordinate geometry', order: 10,
  name: 'Straight lines', blurb: 'Line equations, perpendiculars, bisectors and straight-line models.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = pick(r, [2, 3, 4, 5]), b = pick(r, [-4, -3, -2, -1, 1, 2, 3, 4]), c = int(r, -8, 8), m = rat(-a, b), y0 = rat(-c, b);
        return mk({ hint: 'Rearrange into $y = mx + c$ by dividing every term by ' + b + ', then read off the gradient and the $y$-intercept.',  prompt: 'A straight line has equation $' + a + 'x ' + (b > 0 ? '+ ' + b : '- ' + (-b)) + 'y ' + (c > 0 ? '+ ' + c : c < 0 ? '- ' + (-c) : '') + ' = 0$. Find its gradient and the coordinates where it crosses the y-axis.', tex: '', answerTex: 'm = ' + rootTex(m) + ', \\quad \\left(0, ' + rootTex(y0) + '\\right)', difficulty: 1, calc: false, steps: [step('Rearrange into y = mx + c', b + 'y = -' + a + 'x ' + (c > 0 ? '- ' + c : c < 0 ? '+ ' + (-c) : '') + ' \\;\\Rightarrow\\; y = ' + lineTex(m, y0)), step('Read the gradient and y-intercept', 'm = ' + rootTex(m) + ', \\quad c = ' + rootTex(y0)), step('The y-intercept is the point', '(0, ' + rootTex(y0) + ')')] });
      }
      const x1 = int(r, -4, 3), y1 = int(r, -4, 4); let dx = pick(r, [2, 3, 4]), dy = int(r, -5, 5); if (dy === 0 || gcd(Math.abs(dx), Math.abs(dy)) !== 1) { dx = 2; dy = pick(r, [1, 3, 5]); }
      const x2 = x1 + dx, y2 = y1 + dy, A = dy, B = -dx, C = dx * y1 - dy * x1;
      const axTerm = (A === 1 ? 'x' : A === -1 ? '-x' : A + 'x') + ' ' + (B < 0 ? '- ' + (-B) : '+ ' + B) + 'y' + (C < 0 ? ' - ' + (-C) : C > 0 ? ' + ' + C : '');
      return mk({ hint: 'Find the gradient $m = \\frac{' + dy + '}{' + dx + '}$, use $y - y_1 = m(x - x_1)$, then multiply by ' + dx + ' and rearrange to $ax + by + c = 0$.',  prompt: 'Find the equation of the line through the two points in the form $ax + by + c = 0$, with integer coefficients in simplest form.', tex: 'P(' + x1 + ', ' + y1 + '), \\qquad Q(' + x2 + ', ' + y2 + ')', answerTex: axTerm + ' = 0', difficulty: 1, calc: false, steps: [step('Find the gradient', 'm = \\frac{' + wrap(y2) + ' - ' + wrap(y1) + '}{' + wrap(x2) + ' - ' + wrap(x1) + '} = \\frac{' + dy + '}{' + dx + '}'), step('Use y − y₁ = m(x − x₁)', 'y ' + signed(-y1) + ' = \\frac{' + dy + '}{' + dx + '}(x ' + signed(-x1) + ')'), step('Multiply by ' + dx + ' and rearrange', dx + 'y ' + signed(-dx * y1) + ' = ' + dy + 'x ' + signed(-dy * x1) + ' \\;\\Rightarrow\\; ' + axTerm + ' = 0')] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const x1 = int(r, -4, 3) * 2, y1 = int(r, -3, 3) * 2, dx = pick(r, [2, 4, 6]), dy = pick(r, [2, 4, 6]);
        const x2 = x1 + dx, y2 = y1 + dy, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, m = rat(-dx, dy);
        const cRat = rat(my * m.d - m.n * mx, m.d);
        const eq = lineTex(m, cRat);
        return mk({ hint: 'Find the midpoint of $AB$, then use the negative reciprocal of the gradient of $AB$ in $y - y_1 = m(x - x_1)$.',  prompt: 'Find the equation of the perpendicular bisector of $AB$, giving your answer in the form $y = mx + c$.', tex: 'A(' + x1 + ', ' + y1 + '), \\qquad B(' + x2 + ', ' + y2 + ')', answerTex: eq, difficulty: 2, calc: false, steps: [step('Find the midpoint of AB', 'M = \\left(\\frac{' + wrap(x1) + ' + ' + wrap(x2) + '}{2}, \\frac{' + wrap(y1) + ' + ' + wrap(y2) + '}{2}\\right) = (' + mx + ', ' + my + ')'), step('Gradient of AB is ' + dy + '/' + dx + ', so the perpendicular gradient is the negative reciprocal', 'm_{\\perp} = -\\frac{' + dx + '}{' + dy + '} = ' + rootTex(m)), step('Use y − y₁ = m(x − x₁) at M', 'y ' + signed(-my) + ' = ' + rootTex(m) + '(x ' + signed(-mx) + ')'), step('Rearrange', eq)] });
      }
      const fixed = pick(r, [3, 4, 5]), rate = pick(r, [2, 3, 4]), d = int(r, 5, 15), fare = fixed + rate * d, d2 = d + int(r, 2, 6);
      const dArt = (d === 8 || d === 11 || d === 18) ? 'An' : 'A';
      const d2Art = (d2 === 8 || d2 === 11 || d2 === 18) ? 'An' : 'A';
      return mk({ hint: 'Use the fixed fee as the intercept $c$. The gradient is the amount per km: use the fare for ' + d + ' km to find $m$, then substitute $d = ' + d2 + '$.',  prompt: 'A taxi charges a fixed hire fee plus a constant amount for each kilometre travelled. ' + dArt + ' ' + d + ' km journey costs £' + fare + ', and the hire fee is £' + fixed + '. (a) Find the cost model $C = md + c$ where $d$ is the distance in km. (b) Predict the cost of ' + (d2Art === 'An' ? 'an ' : 'a ') + d2 + ' km journey.', tex: '', answerTex: 'C = ' + rate + 'd + ' + fixed + '; \\quad £' + (fixed + rate * d2), difficulty: 2, calc: false,
        parts: [
          { hint: 'The fixed fee is the value of C when d = 0. The charge per kilometre is the gradient m. Use the fare for the ' + d + ' km journey to find m.', answerTex: 'C = ' + rate + 'd + ' + fixed },
          { hint: 'Substitute d = ' + d2 + ' into your cost model C = md + c and evaluate.', answerTex: '£' + (fixed + rate * d2) },
        ],
        steps: [step('The fixed fee is the intercept c', 'c = ' + fixed), step('Use the ' + d + ' km journey to find the gradient', rate + ' = \\frac{' + fare + ' - ' + fixed + '}{' + d + '} \\;\\Rightarrow\\; m = ' + rate), step('Write the model and substitute d = ' + d2, 'C = ' + rate + '(' + d2 + ') + ' + fixed + ' = £' + (fixed + rate * d2))] });
    }
    if (r() < 0.5) {
      const xA = int(r, -3, 0), yA = int(r, 1, 4), xB = int(r, 2, 4), yB = int(r, 0, 4), xC = int(r, xB + 1, 7);
      let yC = int(r, 2, 6); if (yC === yB) yC = yB + 1;
      let area = Math.abs((xB - xA) * (yC - yA) - (xC - xA) * (yB - yA)) / 2;
      for (let guard = 0; guard < 12 && area === 0; guard++) { yC = yB + 1 + guard; area = Math.abs((xB - xA) * (yC - yA) - (xC - xA) * (yB - yA)) / 2; }
      const mBC = rat(yC - yB, xC - xB), mAlt = rat(-(xC - xB), yC - yB);
      return mk({ hint: 'Find the gradient of $BC$ and take its negative reciprocal for the altitude; use point $A$ in $y - y_1 = m(x - x_1)$. For the area use $\\frac{1}{2}|(x_B - x_A)(y_C - y_A) - (x_C - x_A)(y_B - y_A)|$.',  prompt: 'In triangle $ABC$, find the equation of the altitude from $A$ to $BC$, and find the area of the triangle.', tex: 'A(' + xA + ', ' + yA + '), \\; B(' + xB + ', ' + yB + '), \\; C(' + xC + ', ' + yC + ')', answerTex: 'y = ' + rootTex(mAlt) + '(' + shiftInner(xA) + ') + ' + yA + '; \\quad \\text{area} = ' + fmt(area, 2), difficulty: 3, calc: false, steps: [step('Find the gradient of BC', 'm_{BC} = \\frac{' + wrap(yC) + ' - ' + wrap(yB) + '}{' + wrap(xC) + ' - ' + wrap(xB) + '} = ' + rootTex(mBC)), step('The altitude is perpendicular to BC', 'm_{\\perp} = -\\frac{1}{m_{BC}} = ' + rootTex(mAlt)), step('Use point A(' + xA + ', ' + yA + ')', 'y ' + signed(-yA) + ' = ' + rootTex(mAlt) + '(' + shiftInner(xA) + ')'), step('Area = ½ |(xB − xA)(yC − yA) − (xC − xA)(yB − yA)|', '= ' + fmt(area, 2))] });
    }
    const x1 = int(r, -3, 2), y1 = int(r, -3, 3), dx = int(r, 2, 4), m = pick(r, [-2, -1, 1, 2]), dy = m * dx, kx = x1 + dx + dx;
    return mk({ hint: 'Collinear points have equal gradients. Set the gradient of $AC$ equal to the gradient of $AB$ and solve for $k$.',  prompt: 'The points $A$, $B$ and $C$ are collinear. Find the value of the constant $k$.', tex: 'A(' + x1 + ', ' + y1 + '), \\; B(' + (x1 + dx) + ', ' + (y1 + dy) + '), \\; C(k, ' + (y1 + m * (kx - x1)) + ')', answerTex: 'k = ' + kx, difficulty: 3, calc: false, steps: [step('Find the gradient of AB', 'm_{AB} = ' + m), step('For collinearity, the gradient of AC must equal the gradient of AB', '\\frac{' + (m * (kx - x1)) + '}{k ' + signed(-x1) + '} = ' + m), step('Solve for k', 'k ' + signed(-x1) + ' = ' + (kx - x1) + ' \\;\\Rightarrow\\; k = ' + kx)] });
  },
});

// circles. completing the square and tangents
topic({
  id: 'circles', area: 'pure', group: 'Coordinate geometry', order: 20,
  name: 'Circles', blurb: 'Circle equations, tangents, chords and circumcircles.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), a = int(r, -4, 4), b = int(r, -4, 4), rad = int(r, 2, 7);
    if (level === 1) {
      if (r() < 0.5) {
        const D = -2 * a, E = -2 * b, F = a * a + b * b - rad * rad;
        const where = pick(r, ['inside', 'on', 'outside']);
        const px = where === 'on' ? a + rad : where === 'inside' ? a + 1 : a + rad + 1, py = b;
        const d2 = (px - a) * (px - a) + (py - b) * (py - b);
        const status = d2 < rad * rad ? 'inside' : d2 === rad * rad ? 'on' : 'outside';
        return mk({ hint: 'Complete the square in $x$ and $y$ to write the circle as $(x - ' + a + ')^{2} + (y - ' + b + ')^{2} = ' + rad * rad + '$, then compare the squared distance from the centre with $r^{2}$.',  prompt: 'Find the centre and radius of the circle, and determine whether the point $(' + px + ', ' + py + ')$ lies inside, on or outside the circle.', tex: polyCircleTex(D, E, F) + ' = 0', answerTex: '\\text{centre } (' + a + ', ' + b + '), \\; r = ' + rad + '; \\quad (' + px + ', ' + py + ') \\text{ is ' + status + '}', difficulty: 1, calc: false, steps: [step('Complete the square in x and y', linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + rad * rad), step('Read off the centre and radius', '\\text{centre } (' + a + ', ' + b + '), \\quad r = ' + rad), step('Compare the distance squared from the centre with the radius squared', '\\text{distance}^{2} = ' + d2 + ' \\;' + (status === 'inside' ? '<' : status === 'on' ? '=' : '>') + '\\; ' + rad * rad), step('Hence the point is ' + status, '\\text{' + status + '}')] });
      }
      const u = pick(r, [3, 4]), v = pick(r, [1, 2, 3]);
      const x1 = a - u, y1 = b - v, x2 = a + u, y2 = b + v, r2 = u * u + v * v;
      return mk({ hint: 'The centre is the midpoint of $PQ$. The radius is half of $PQ$, so find $PQ^{2}$ and divide by 4.',  prompt: 'The points $P$ and $Q$ are the ends of a diameter. Find the equation of the circle in the form $(x - a)^{2} + (y - b)^{2} = r^{2}$.', tex: 'P(' + x1 + ', ' + y1 + '), \\; Q(' + x2 + ', ' + y2 + ')', answerTex: linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + r2, difficulty: 1, calc: false, steps: [step('The centre is the midpoint of PQ', '\\left(\\frac{' + wrap(x1) + ' + ' + wrap(x2) + '}{2}, \\frac{' + wrap(y1) + ' + ' + wrap(y2) + '}{2}\\right) = (' + a + ', ' + b + ')'), step('The radius squared is a quarter of PQ²', 'PQ^{2} = (' + (2 * u) + ')^{2} + (' + (2 * v) + ')^{2} = ' + (4 * r2) + ' \\;\\Rightarrow\\; r^{2} = ' + r2), step('Write the equation', linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + r2)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const tr = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 15, 17]]), dx = tr[0], dy = tr[1], rr = tr[2];
        const px = a + dx, py = b + dy, grad = rat(-dx, dy);
        const cConst = -(dx * px + dy * py);
        const ans = dx + 'x + ' + dy + 'y ' + signed(cConst) + ' = 0';
        return mk({ hint: 'The tangent is perpendicular to the radius $CP$. Use the radius vector $(' + dx + ', ' + dy + ')$ in $' + dx + '(x - x_1) + ' + dy + '(y - y_1) = 0$.',  prompt: 'Find the equation of the tangent to the circle at the point $P$. Give your answer in the form $ax + by + c = 0$.', tex: linFactor(a) + '^{2} + ' + linFactor(b, 'y') + '^{2} = ' + rr * rr + ' \\qquad P(' + px + ', ' + py + ')', answerTex: ans, difficulty: 2, calc: false, steps: [step('The radius is perpendicular to the tangent at P', '\\text{gradient of radius } CP = \\frac{' + dy + '}{' + dx + '}'), step('So the tangent gradient is the negative reciprocal', 'm_{\\text{tangent}} = ' + rootTex(grad)), step('Use y − y₁ = m(x − x₁), or the radius-normal form', dx + '(x ' + signed(-px) + ') + ' + dy + '(y ' + signed(-py) + ') = 0'), step('Expand and rearrange to ax + by + c = 0', ans)] });
      }
      const p = int(r, 1, 4), q = int(r, p + 1, 6), rr2 = p * p + q * q, m = r() < 0.5 ? 1 : -1, c = -m * (p + q);
      const yp = m * p + c, yq = m * q + c, line = polyTex([[m, 1], [c, 0]]);
      const ans = '\\text{length} = ' + (q - p) + '\\sqrt{2}';
      return mk({ hint: 'Substitute the line into the circle, solve the resulting quadratic for the two $x$-values, find each $y$ from the line, then use the distance formula.',  prompt: 'The line cuts the circle at two points. Find the exact length of the chord.', tex: 'x^{2} + y^{2} = ' + rr2 + ' \\qquad y = ' + line, answerTex: ans, difficulty: 2, calc: false, steps: [step('Substitute the line into the circle, simplify and factorise', 'x^{2} + (' + line.replace('y = ', '') + ')^{2} = ' + rr2 + ' \\;\\Rightarrow\\; ' + polyTex([[2, 2], [-2 * (p + q), 1], [2 * p * q, 0]]) + ' = 0 \\;\\Rightarrow\\; ' + linFactor(p) + linFactor(q) + ' = 0'), step('The intersection points are', '(' + p + ', ' + yp + '), \\; (' + q + ', ' + yq + ')'), step('Use the distance formula', 'd^{2} = (' + (q - p) + ')^{2} + (' + (yp - yq) + ')^{2} = ' + 2 * (q - p) * (q - p) + ' \\;\\Rightarrow\\; d = ' + (q - p) + '\\sqrt{2}')] });
    }
    if (r() < 0.5) {
      const pts = [[5, 0], [3, 4], [0, 5], [-3, 4], [-5, 0], [-4, 3], [0, -5], [4, -3]];
      const idx = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3).map(i => pts[i]);
      const P = idx.map(v => '(' + (a + v[0]) + ', ' + (b + v[1]) + ')');
      const D = -2 * a, E = -2 * b, F = a * a + b * b - 25;
      return mk({ hint: 'Write $x^{2} + y^{2} + Dx + Ey + F = 0$ and substitute each of the three points. Subtract pairs of equations to eliminate $F$ and solve for $D$, $E$ and $F$.',  prompt: 'Find the equation of the circle passing through the three points, in the form $x^{2} + y^{2} + Dx + Ey + F = 0$.', tex: P.join(', \\quad '), answerTex: polyCircleTex(D, E, F) + ' = 0', difficulty: 3, calc: false, steps: [step('Write the general equation x² + y² + Dx + Ey + F = 0', '\\text{substitute each point}'), step('Subtracting pairs of equations eliminates x² + y² and gives two linear equations for D, E, F', 'D = ' + D + ', \\quad E = ' + E + ', \\quad F = ' + F), step('Check with one point', P[0] + ' \\text{ satisfies the equation}'), step('Write the circle equation', polyCircleTex(D, E, F) + ' = 0')] });
    }
    const aa = int(r, -3, 3), bb = int(r, -3, 3), rr = int(r, 2, 8), base = 3 * aa - 4 * bb;
    return mk({ hint: 'The distance from the centre $(' + aa + ', ' + bb + ')$ to $3x - 4y + k = 0$ is $\\frac{|' + base + ' + k|}{5}$. Set this equal to the radius $' + rr + '$ and solve the modulus equation.',  prompt: 'The line $3x - 4y + k = 0$ is a tangent to the circle $' + linFactor(aa) + '^{2} + ' + linFactor(bb, 'y') + '^{2} = ' + rr * rr + '$. Find the possible values of $k$.', tex: '', answerTex: 'k = ' + (-base + 5 * rr) + ' \\text{ or } k = ' + (-base - 5 * rr), difficulty: 3, calc: false, steps: [step('Distance from the centre to the line equals the radius', '\\frac{|3(' + aa + ') - 4(' + bb + ') + k|}{5} = ' + rr), step('Simplify the modulus equation', '|' + base + ' + k| = ' + 5 * rr), step('Solve both cases', base + ' + k = \\pm ' + 5 * rr + ' \\;\\Rightarrow\\; k = ' + (-base + 5 * rr) + ' \\text{ or } ' + (-base - 5 * rr))] });
  },
});

// parametric equations. turn t into cartesian
topic({
  id: 'parametric', area: 'pure', group: 'Coordinate geometry', order: 30,
  name: 'Parametric equations', blurb: 'Convert parametric curves to Cartesian form and use parametric models.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = nz(r, -4, 4), b = int(r, -4, 4), c = int(r, -4, 4), B = b - 2 * a, C = a * a - b * a + c;
        const yTex = polyTex([[1, 2], [b, 1], [c, 0]]), xInner = shiftInner(a);
        let subTex = '(' + xInner + ')^{2}';
        if (b !== 0) subTex += ' ' + signed(b) + '(' + xInner + ')';
        if (c !== 0) subTex += ' ' + signed(c);
        return mk({ hint: 'Make $t$ the subject of $x = t ' + signed(a) + '$, substitute into $y$, then expand the bracket.',  prompt: 'Find the Cartesian equation of the curve in the form $y = f(x)$.', tex: 'x = t ' + signed(a) + ', \\qquad y = ' + yTex, answerTex: 'y = ' + polyTex([[1, 2], [B, 1], [C, 0]]), difficulty: 1, calc: false, steps: [step('Make t the subject of x = t ' + signed(a), 't = x ' + signed(-a)), step('Substitute into $y = ' + yTex + '$', 'y = ' + subTex), step('Expand and simplify', 'y = ' + polyTex([[1, 2], [B, 1], [C, 0]]))] });
      }
      const h = int(r, -3, 3), k = int(r, -3, 3), a = int(r, 2, 6), xi = shiftInner(h), yi = shiftInner(k, 'y');
              return mk({ hint: 'Rearrange to get $\\cos t$ and $\\sin t$ in terms of $x$ and $y$, then use $\\cos^{2}t + \\sin^{2}t = 1$.',  prompt: 'Find the Cartesian equation of the curve and state its centre and radius.', tex: 'x = ' + h + ' + ' + a + '\\cos t, \\qquad y = ' + k + ' + ' + a + '\\sin t', answerTex: linFactor(h) + '^{2} + ' + linFactor(k, 'y') + '^{2} = ' + a * a + '; \\quad \\text{centre } (' + h + ', ' + k + '), \\; r = ' + a, difficulty: 1, calc: false, steps: [step('Isolate cos t and sin t', '\\cos t = \\frac{' + xi + '}{' + a + '}, \\quad \\sin t = \\frac{' + yi + '}{' + a + '}'), step('Use cos²t + sin²t = 1', '\\left(\\frac{' + xi + '}{' + a + '}\\right)^{2} + \\left(\\frac{' + yi + '}{' + a + '}\\right)^{2} = 1'), step('Multiply by ' + a * a + ', then read off the centre and radius', linFactor(h) + '^{2} + ' + linFactor(k, 'y') + '^{2} = ' + a * a + ' \\;\\Rightarrow\\; \\text{centre } (' + h + ', ' + k + '), \\; r = ' + a)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        return mk({ hint: 'Square both equations and subtract. The $t^{2}$ and $1/t^{2}$ terms cancel. Use $|t + 1/t| \\ge 2$ for the restriction.',  prompt: 'Eliminate the parameter to find the Cartesian equation. State the restriction on $x$.', tex: 'x = t + \\frac{1}{t}, \\qquad y = t - \\frac{1}{t}, \\qquad t \\ne 0', answerTex: 'x^{2} - y^{2} = 4, \\quad |x| \\ge 2', difficulty: 2, calc: false, steps: [step('Square both equations', 'x^{2} = t^{2} + 2 + \\frac{1}{t^{2}}, \\qquad y^{2} = t^{2} - 2 + \\frac{1}{t^{2}}'), step('Subtract', 'x^{2} - y^{2} = 4'), step('Since t and 1/t have the same sign, |t + 1/t| ≥ 2, so |x| ≥ 2', '|x| \\ge 2')] });
      }
      const x1 = int(r, -3, 2), y1 = int(r, -2, 3), vx = pick(r, [2, 3, 4]), vy = pick(r, [-3, -2, 2, 3]), t0 = int(r, 2, 5);
      return mk({ hint: 'The constant velocity components are the changes in position divided by ' + t0 + ': $v_x = ' + vx + '$ and $v_y = ' + vy + '$. Then write $x = x_0 + v_x t$ and $y = y_0 + v_y t$.',  prompt: 'A particle moves with constant velocity. At $t = 0$ it is at $(' + x1 + ', ' + y1 + ')$ and at $t = ' + t0 + '$ it is at $(' + (x1 + vx * t0) + ', ' + (y1 + vy * t0) + ')$. Find parametric equations for its position and its position at $t = ' + (t0 + 1) + '$.', tex: '', answerTex: 'x = ' + x1 + ' + ' + vx + 't, \\; y = ' + y1 + (vy > 0 ? ' + ' + vy : ' - ' + (-vy)) + 't; \\quad (' + (x1 + vx * (t0 + 1)) + ', ' + (y1 + vy * (t0 + 1)) + ')', difficulty: 2, calc: false, steps: [step('Find the constant velocity components', 'v_{x} = \\frac{' + wrap(x1 + vx * t0) + ' - ' + wrap(x1) + '}{' + t0 + '} = ' + vx + ', \\quad v_{y} = ' + vy), step('Use r = r₀ + vt', 'x = ' + x1 + ' + ' + vx + 't, \\quad y = ' + y1 + (vy > 0 ? ' + ' + vy : ' - ' + (-vy)) + 't'), step('Substitute t = ' + (t0 + 1), '(' + (x1 + vx * (t0 + 1)) + ', ' + (y1 + vy * (t0 + 1)) + ')')] });
    }
    if (r() < 0.5) {
      return mk({ hint: 'Square $x = t + 1/t$ to get $t^{2} + 2 + 1/t^{2}$, then subtract 2 to match $y = t^{2} + 1/t^{2}$. Again $|t + 1/t| \\ge 2$.',  prompt: 'Find the Cartesian equation of the curve and state the restriction on $x$.', tex: 'x = t + \\frac{1}{t}, \\qquad y = t^{2} + \\frac{1}{t^{2}}, \\qquad t \\ne 0', answerTex: 'y = x^{2} - 2, \\quad |x| \\ge 2', difficulty: 3, calc: false, steps: [step('Square x', 'x^{2} = t^{2} + 2 + \\frac{1}{t^{2}}'), step('So y = t² + 1/t² = x² − 2', 'y = x^{2} - 2'), step('As before, |t + 1/t| ≥ 2, so |x| ≥ 2', '|x| \\ge 2')] });
    }
    return mk({ hint: 'Make $t$ the subject of $y = t + 2$, substitute into $x = t^{2}$, then solve $x = (x - 2)^{2}$ to find where the curve meets $y = x$.',  prompt: 'The curve has parametric equations $x = t^{2}$, $y = t + 2$. Find its Cartesian equation and the coordinates of the two points where it meets the line $y = x$.', tex: '', answerTex: 'x = (y - 2)^{2}; \\quad (1, 1) \\text{ and } (4, 4)', difficulty: 3, calc: false, steps: [step('Make t the subject of y = t + 2', 't = y - 2'), step('Substitute into x = t²', 'x = (y - 2)^{2}'), step('At y = x: x = (x - 2)²', 'x^{2} - 5x + 4 = 0 \\;\\Rightarrow\\; (x - 1)(x - 4) = 0'), step('The points are (1, 1) and (4, 4)', '(1, 1) \\text{ and } (4, 4)')] });
  },
});

// arithmetic sequences. pretty chill once u know the formulas
topic({
  id: 'arithmetic', area: 'pure', group: 'Sequences & series', order: 10,
  name: 'Arithmetic sequences', blurb: 'Find terms and sums of arithmetic sequences, and prove the sum formula.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const a = int(r, -5, 8), d = pick(r, [-3, -2, -1, 1, 2, 3, 4]), p = int(r, 3, 5), q = p + int(r, 3, 5), N = int(r, 8, 15);
        const Up = a + (p - 1) * d, Vq = a + (q - 1) * d, SN = sumAP(a, d, N);
        return mk({ hint: 'Write both terms with $u_n = a + (n - 1)d$, subtract the equations to find $d$, substitute back for $a$, then use $S_n = \\frac{n}{2}[2a + (n - 1)d]$.',  prompt: 'In an arithmetic sequence, the ' + ordinal(p) + ' term is ' + Up + ' and the ' + ordinal(q) + ' term is ' + Vq + '. Find the common difference, the first term, and the sum of the first ' + N + ' terms.', tex: '', answerTex: 'd = ' + d + ', \\; a = ' + a + ', \\; S_{' + N + '} = ' + SN, difficulty: 1, calc: false, steps: [step('Write both terms using uₙ = a + (n − 1)d', 'a + ' + (p - 1) + 'd = ' + Up + ' \\quad (1)'), step('', 'a + ' + (q - 1) + 'd = ' + Vq + ' \\quad (2)'), step('Subtract to find d', (q - p) + 'd = ' + (Vq - Up) + ' \\;\\Rightarrow\\; d = ' + d), step('Substitute back to find a', 'a = ' + a), step('Use Sₙ = n/2[2a + (n − 1)d]', 'S_{' + N + '} = ' + SN)] });
      }
      const A = pick(r, [2, 3, 4]), B = int(r, -4, 6), a = B + A, d = 2 * A;
      const sTex = A + 'n^{2}' + (B === 0 ? '' : ' ' + signed(B) + 'n');
      return mk({ hint: 'Compare with $S_n = \\frac{d}{2}n^{2} + (a - \\frac{d}{2})n$: the coefficient of $n^{2}$ gives $d$ and the coefficient of $n$ gives $a - \\frac{d}{2}$.',  prompt: 'The sum of the first $n$ terms of an arithmetic series is $S_{n} = ' + sTex + '$. Find the first term, the common difference and the 10th term.', tex: '', answerTex: 'a = ' + a + ', \\; d = ' + d + ', \\; u_{10} = ' + (a + 9 * d), difficulty: 1, calc: false, steps: [step('Compare with Sₙ = (d/2)n² + (a − d/2)n', 'd/2 = ' + A + ' \\;\\Rightarrow\\; d = ' + d), step('a − d/2 = ' + B + ', so a = ' + a, 'u_{n} = ' + a + ' + ' + d + '(n - 1)'), step('Substitute n = 10', 'u_{10} = ' + (a + 9 * d))] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const a = int(r, 1, 8), d = int(r, 2, 5), N = int(r, 10, 18), S = n => sumAP(a, d, n), T = Math.floor(S(N) * 0.75); let n = 1; while (S(n) <= T) n++;
        return mk({ hint: 'Form $S_n = \\frac{n}{2}[2(' + a + ') + (n - 1)(' + d + ')] > ' + T + '$, rearrange to a quadratic inequality in $n$, and find the smallest positive integer solution.',  prompt: 'An arithmetic sequence has first term ' + a + ' and common difference ' + d + '. Find the least number of terms needed for the sum to exceed ' + T + '.', tex: '', answerTex: 'n = ' + n, difficulty: 2, calc: true, steps: [step('Write Sₙ and form the inequality', '\\frac{n}{2}[2(' + a + ') + (n - 1)(' + d + ')] > ' + T), step('Rearrange to a quadratic inequality in n', polyTex([[d, 2], [2 * a - d, 1], [-2 * T, 0]], 'n') + ' > 0'), step('Solve for positive n and take the smallest integer', 'n = ' + n), step('Check', 'S_{' + (n - 1) + '} = ' + S(n - 1) + ' \\le ' + T + ' < ' + S(n) + ' = S_{' + n + '}')] });
      }
      const p = int(r, 2, 5), q = int(r, -4, 5), N = int(r, 10, 20), sum = N * (p * (N + 1) / 2 + q);
      return mk({ hint: 'Split the sum into $' + p + '\\sum r$ plus $' + q + '$ for each of the ' + N + ' terms. Use $\\sum_{r=1}^{' + N + '} r = \\frac{' + N + '(' + (N + 1) + ')}{2}$.',  prompt: 'Evaluate the sum $\\displaystyle\\sum_{r=1}^{' + N + '}(' + p + 'r ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ')$.', tex: '\\sum_{r=1}^{' + N + '}(' + p + 'r ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + ')', answerTex: String(sum), difficulty: 2, calc: false, steps: [step('Split the sum', p + '\\sum_{r=1}^{' + N + '}r ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + '\\sum_{r=1}^{' + N + '}1'), step('Use ∑r = N(N + 1)/2', p + '\\cdot\\frac{' + N + '(' + (N + 1) + ')}{2} ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + '(' + N + ')'), step('Evaluate', String(sum))] });
    }
    if (r() < 0.5) {
      const a = int(r, 20, 40), d = pick(r, [2, 3, 4]), nmax = Math.ceil(a / d), Smax = sumAP(a, -d, nmax);
      return mk({ hint: 'Positive terms satisfy $' + a + ' - ' + d + '(n - 1) > 0$. Find the last positive term, then use $S_n = \\frac{n}{2}[2a + (n - 1)d]$ with $d = -' + d + '$.',  prompt: 'An arithmetic sequence has first term ' + a + ' and common difference −' + d + '. Find the number of positive terms and the maximum possible sum of a number of consecutive terms starting from the first.', tex: '', answerTex: 'n = ' + nmax + ', \\quad S_{\\max} = ' + Smax, difficulty: 3, calc: false, steps: [step('Positive terms satisfy uₙ > 0', a + ' - ' + d + '(n - 1) > 0 \\;\\Rightarrow\\; n < ' + ratTex(rat(a + d, d))), step('So the number of positive terms is', 'n = ' + nmax), step('The sum increases while terms are positive, so the maximum is Sₙ for n = ' + nmax, 'S_{' + nmax + '} = \\frac{' + nmax + '}{2}[2(' + a + ') - ' + d + '(' + (nmax - 1) + ')] = ' + Smax)] });
    }
    const a = int(r, 5, 12), d = int(r, 1, 4), S = 3 * a, P = a * (a * a - d * d);
    return mk({ hint: 'Let the three terms be $a - d$, $a$, $a + d$. The sum gives $a = ' + a + '$, then use $a(a^{2} - d^{2}) = ' + P + '$ to find $d$.',  prompt: 'Three consecutive terms of an arithmetic sequence have sum ' + S + ' and product ' + P + '. Find the three terms.', tex: '', answerTex: (a - d) + ', ' + a + ', ' + (a + d), difficulty: 3, calc: false, steps: [step('Let the terms be a − d, a and a + d', '(a - d) + a + (a + d) = ' + S + ' \\;\\Rightarrow\\; a = ' + a), step('Use the product', 'a(a^{2} - d^{2}) = ' + P + ' \\;\\Rightarrow\\; ' + a + '(' + a * a + ' - d^{2}) = ' + P), step('Solve for d > 0', 'd = ' + d), step('The three terms are', (a - d) + ', ' + a + ', ' + (a + d))] });
  },
});

// geometric sequences
topic({
  id: 'geometric', area: 'pure', group: 'Sequences & series', order: 20,
  name: 'Geometric sequences', blurb: 'Terms, sums, sum to infinity and geometric models.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const ratio = pick(r, [2, 3, -2]), p = 2, q = 5, a = int(r, 2, 6), Up = a * Math.pow(ratio, p - 1), Vq = a * Math.pow(ratio, q - 1), N = 6, SN = a * (Math.pow(ratio, N) - 1) / (ratio - 1);
        return mk({ hint: 'Write $ar = ' + Up + '$ and $ar^{4} = ' + Vq + '$; divide to get $r^{3} = ' + Math.pow(ratio, 3) + '$, then find $a$ from $ar = ' + Up + '$.',  prompt: 'In a geometric sequence, the second term is ' + Up + ' and the fifth term is ' + Vq + '. Find the first term, the common ratio and the sum of the first ' + N + ' terms.', tex: '', answerTex: 'a = ' + a + ', \\; r = ' + ratio + ', \\; S_{' + N + '} = ' + SN, difficulty: 1, calc: false, steps: [step('Write both terms using uₙ = arⁿ⁻¹', 'ar = ' + Up + ', \\qquad ar^{4} = ' + Vq), step('Divide the equations', 'r^{3} = \\frac{' + Vq + '}{' + Up + '} = ' + Math.pow(ratio, 3) + ' \\;\\Rightarrow\\; r = ' + ratio), step('Substitute back to find a', 'a = ' + a), step('Use Sₙ = a(rⁿ − 1)/(r − 1)', 'S_{' + N + '} = ' + SN)] });
      }
      const rr = pick(r, [[1, 2], [2, 3], [1, 3], [3, 4], [-1, 2], [-2, 3]]), ratio = rat(rr[0], rr[1]), a = int(r, 2, 12), S = rat(a * ratio.d, ratio.d - ratio.n);
      return mk({ hint: 'Use $S_{\\infty} = \\frac{a}{1 - r}$ with $a = ' + a + '$ and $r = ' + ratTex(ratio) + '$. The third term is $u_3 = ar^{2}$.',  prompt: 'A geometric series has first term ' + a + ' and common ratio $' + ratTex(ratio) + '$. Find the sum to infinity and the third term.', tex: '', answerTex: 'S_{\\infty} = ' + ratTex(S) + ', \\quad u_{3} = ' + ratTex(U.ratMul(rat(a, 1), U.ratMul(ratio, ratio))), difficulty: 1, calc: false, steps: [step('The series converges because |r| < 1', 'S_{\\infty} = \\frac{a}{1 - r} = \\frac{' + a + '}{1 - (' + ratTex(ratio) + ')}'), step('Simplify the denominator', '1 - (' + ratTex(ratio) + ') = ' + ratTex(rat(ratio.d - ratio.n, ratio.d))), step('So $S_{\\infty} = ' + ratTex(S) + '$', 'u_{3} = ar^{2} = ' + ratTex(U.ratMul(rat(a, 1), U.ratMul(ratio, ratio))))] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const rr = pick(r, [[1, 2], [2, 3], [1, 3]]), ratio = rat(rr[0], rr[1]), a = pick(r, [4, 6, 8, 9, 12]);
        const S = rat(a * ratio.d, ratio.d - ratio.n), T = rat(a * (ratio.d + ratio.n), ratio.d);
        const Tfrac = rat(T.n * S.d, T.d * S.n), rSq = rat(Tfrac.d - Tfrac.n, Tfrac.d);
        return mk({ hint: 'Use $S_{\\infty} = \\frac{a}{1 - r}$ and $a(1 + r) = ' + ratTex(T) + '$. Divide to get $1 - r^{2} = ' + ratTex(Tfrac) + '$, then take the positive square root.',  prompt: 'A geometric series has first term ' + a + ', positive common ratio $r$, sum to infinity $' + ratTex(S) + '$, and the sum of the first two terms is $' + ratTex(T) + '$. Find $r$.', tex: '', answerTex: 'r = ' + ratTex(ratio), difficulty: 2, calc: false, steps: [step('Write S∞ and the sum of the first two terms', '\\frac{a}{1 - r} = ' + ratTex(S) + ', \\qquad a(1 + r) = ' + ratTex(T)), step('Divide the sum of the first two terms by the sum to infinity', '\\frac{a(1 + r)}{a/(1 - r)} = 1 - r^{2} = ' + ratTex(Tfrac)), step('Solve for r²', 'r^{2} = ' + ratTex(rSq)), step('Take the positive square root', 'r = ' + ratTex(ratio))] });
      }
      const H = pick(r, [8, 12, 16, 24]), f = pick(r, [[1, 2], [2, 3], [3, 4]]), fr = rat(f[0], f[1]), total = H + 2 * H * fr.n / (fr.d - fr.n);
              const h1 = rat(H * fr.n, fr.d), h2 = rat(H * fr.n * fr.n, fr.d * fr.d);
        return mk({ hint: 'Total distance = the initial drop of ' + H + ' m plus twice the sum of the rebound heights. That sum is a geometric series with first term $' + ratTex(h1) + '$ and ratio $' + ratTex(fr) + '$.',  prompt: 'A ball is dropped from a height of ' + H + ' m. After each bounce it rises to $' + ratTex(fr) + '$ of its previous height. Find the total vertical distance travelled before it comes to rest.', tex: '', answerTex: fmt(total, 2) + '\\text{ m}', difficulty: 2, calc: false, steps: [step('After the first drop, the ball rises and falls through each height twice', 'D = ' + H + ' + 2\\left(' + ratTex(h1) + ' + ' + ratTex(h2) + ' + \\cdots\\right)'), step('The bracketed series is geometric with first term ' + H + 'r and ratio r', 'S_{\\infty} = \\frac{' + ratTex(h1) + '}{1 - ' + ratTex(fr) + '} = ' + fmt(H * fr.n / (fr.d - fr.n), 2)), step('Total distance', 'D = ' + H + ' + 2(' + fmt(H * fr.n / (fr.d - fr.n), 2) + ') = ' + fmt(total, 2) + '\\text{ m}')] });
    }
    if (r() < 0.5) {
      const ratio = pick(r, [2, 3]), a = int(r, 2, 6), S3 = a * (Math.pow(ratio, 3) - 1) / (ratio - 1), S6 = a * (Math.pow(ratio, 6) - 1) / (ratio - 1);
      return mk({ hint: 'Use $S_6 = S_3(1 + r^{3})$: solve for $r^{3}$ and then $r$. Then use $S_3 = a(1 + r + r^{2})$ to find $a$.',  prompt: 'A geometric series has first term $a$ and common ratio $r > 1$. The sum of the first three terms is ' + S3 + ' and the sum of the first six terms is ' + S6 + '. Find $a$ and $r$.', tex: '', answerTex: 'a = ' + a + ', \\quad r = ' + ratio, difficulty: 3, calc: false, steps: [step('S₆ = S₃ + r³S₃ = S₃(1 + r³)', S6 + ' = ' + S3 + '(1 + r^{3})'), step('Solve for r³ and then r', '1 + r^{3} = ' + (S6 / S3) + ' \\;\\Rightarrow\\; r^{3} = ' + (S6 / S3 - 1) + ' \\;\\Rightarrow\\; r = ' + ratio), step('Use S₃ = a(1 + r + r²)', S3 + ' = a(1 + ' + ratio + ' + ' + ratio * ratio + ') \\;\\Rightarrow\\; a = ' + a)] });
    }
    let a, b, x; do { a = int(r, 1, 5); b = int(r, 2, 7); } while (a === b || (a * b) % (b - a) !== 0 || a * b / (b - a) <= a); x = a * b / (b - a); const ratio = rat(x, x - a);
    return mk({ hint: 'For a geometric sequence $x^{2} = (x - ' + a + ')(x + ' + b + ')$. Expand and solve for $x$, then find $r = \\frac{x}{x - ' + a + '}$.',  prompt: 'The expressions $x - ' + a + '$, $x$ and $x + ' + b + '$ are three consecutive terms of a geometric sequence with positive terms. Find $x$ and the common ratio.', tex: '', answerTex: 'x = ' + x + ', \\quad r = ' + ratTex(ratio), difficulty: 3, calc: false, steps: [step('For a geometric sequence, the middle term squared equals the product of the other two', 'x^{2} = (x - ' + a + ')(x + ' + b + ')'), step('Expand and solve for x', 'x^{2} = x^{2} + ' + (b - a) + 'x - ' + a * b + ' \\;\\Rightarrow\\; x = ' + x), step('The common ratio is x/(x − ' + a + ')', 'r = ' + ratTex(ratio))] });
  },
});

// trig equations. degrees first then radians
topic({
  id: 'trig-equations', area: 'pure', group: 'Trigonometry', order: 10,
  name: 'Trig equations', blurb: 'Solve trig equations with multiple angles, shifts and quadratic forms.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const fn = pick(r, ['sin', 'cos', 'tan']), key = pick(r, fn === 'sin' ? ['1/2', '-1/2', 'sqrt3/2', '-sqrt3/2'] : fn === 'cos' ? ['1/2', '-1/2', 'sqrt3/2', '-sqrt3/2'] : ['1', '-1', 'sqrt3', '-sqrt3']), v = trigValue(fn, key), xs = solveTrigDeg(fn, key, 2, 0, 0, 360);
        const ans = xs.map(degTex).join(', ');
        return mk({ hint: 'Let $\\theta = 2x$, so $0^\\circ \\le \\theta \\le 720^\\circ$. Find all values of $\\theta$ satisfying $\\' + fn + '\\theta = ' + v[0] + '$, then halve each one.',  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$. Give all solutions in ascending order.', tex: '\\' + fn + ' 2x = ' + v[0], answerTex: 'x = ' + ans, difficulty: 1, calc: false, steps: [step('Let θ = 2x', '\\theta = 2x, \\qquad 0^\\circ \\le \\theta \\le 720^\\circ'), step('Find all values of θ in the doubled range', '\\theta = ' + xs.map(x => degTex(2 * x)).join(', ')), step('Divide each value by 2', 'x = ' + ans)] });
      }
      const fn = pick(r, ['sin', 'cos']), B = pick(r, [30, 45, 60]), key = pick(r, ['1/2', '-1/2', 'sqrt3/2', '-sqrt3/2']), v = trigValue(fn, key), xs = solveTrigDeg(fn, key, 1, -B, 0, 360); let chosen = xs; let bUse = -B;
      if (!chosen.length) { bUse = B; chosen = solveTrigDeg(fn, key, 1, B, 0, 360); }
      const ans = chosen.map(degTex).join(', ');
      return mk({ hint: 'Let $\\theta = x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '^\\circ$ and find all values of $\\theta$ for $\\' + fn + '\\theta = ' + v[0] + '$. Then undo the shift.',  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$. Give all solutions in ascending order.', tex: '\\' + fn + '(x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '^\\circ) = ' + v[0], answerTex: 'x = ' + ans, difficulty: 1, calc: false, steps: [step('Let θ = x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '°', '\\' + fn + '\\theta = ' + v[0]), step('Find all θ in the shifted range', '\\theta = ' + chosen.map(x => degTex(x + bUse)).join(', ')), step('Undo the shift', 'x = ' + ans)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const pool = [
          { tex: '2\\sin^{2}x + \\sin x - 1 = 0', ans: '30^\\circ, 150^\\circ, 270^\\circ', hint: 'Treat it as a quadratic in $\\sin x$: factorise to $(2\\sin x - 1)(\\sin x + 1) = 0$.', s: ['(2s - 1)(s + 1) = 0', '\\sin x = 1/2 \\text{ or } -1'] },
          { tex: '2\\cos^{2}x + \\sin x - 1 = 0', ans: '90^\\circ, 210^\\circ, 330^\\circ', hint: 'Replace $\\cos^{2}x$ with $1 - \\sin^{2}x$ to get a quadratic in $\\sin x$, then factorise.', s: ['2(1 - s^{2}) + s - 1 = 0 \\;\\Rightarrow\\; (2s + 1)(s - 1) = 0', '\\sin x = -1/2 \\text{ or } 1'] },
          { tex: '\\tan^{2}x = 3', ans: '60^\\circ, 120^\\circ, 240^\\circ, 300^\\circ', hint: 'Take square roots to get $\\tan x = \\pm\\sqrt{3}$, then find every angle in the full turn for each sign.', s: ['\\tan x = \\pm\\sqrt{3}', '\\text{solve each tangent equation over } 0^\\circ \\le x \\le 360^\\circ'] },
          { tex: '2\\cos^{2}x - \\cos x - 1 = 0', ans: '0^\\circ, 120^\\circ, 240^\\circ, 360^\\circ', hint: 'Factorise the quadratic in $\\cos x$ to $(2\\cos x + 1)(\\cos x - 1) = 0$, then solve each equation in $0^\\circ \\le x \\le 360^\\circ$.', s: ['(2c + 1)(c - 1) = 0', '\\cos x = -1/2 \\text{ or } 1'] },
        ], it = pick(r, pool);
        return mk({ hint: it.hint,  prompt: 'Solve the trigonometric equation for $0^\\circ \\le x \\le 360^\\circ$.', tex: it.tex, answerTex: 'x = ' + it.ans, difficulty: 2, calc: false, steps: [step('Write the equation as a quadratic in sin x, cos x or tan x', it.s[0]), step('Solve the quadratic', it.s[1]), step('List every solution in the interval', 'x = ' + it.ans)] });
      }
      const fn = pick(r, ['sin', 'cos']), B = pick(r, [30, 45, 60]), key = pick(r, ['1/2', '-1/2', 'sqrt3/2', '-sqrt3/2']), v = trigValue(fn, key);
      let xs = [], bUse = B, fnUse = fn, keyUse = key;
      for (let j = 0; j < 8 && xs.length < 2; j++) { bUse = pick(r, [30, 45, 60, -30, -45, -60]); xs = solveTrigDeg(fnUse, keyUse, 2, bUse, 0, 360); }
      if (xs.length < 2) { fnUse = 'sin'; keyUse = '1/2'; bUse = 30; xs = solveTrigDeg(fnUse, keyUse, 2, bUse, 0, 360); }
      const vUse = trigValue(fnUse, keyUse), ans = xs.map(degTex).join(', ');
      return mk({ hint: 'Let $\\theta = 2x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '^\\circ$, so the range is $' + bUse + '^\\circ \\le \\theta \\le ' + (720 + bUse) + '^\\circ$. Solve $\\' + fnUse + '\\theta = ' + vUse[0] + '$, undo the shift, then halve.',  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$. Give all solutions in ascending order.', tex: '\\' + fnUse + '(2x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '^\\circ) = ' + vUse[0], answerTex: 'x = ' + ans, difficulty: 2, calc: false, steps: [step('Let θ = 2x ' + (bUse < 0 ? '- ' + (-bUse) : '+ ' + bUse) + '°', bUse < 0 ? '- ' + (-bUse) + '^\\circ \\le \\theta \\le ' + (720 + bUse) + '^\\circ' : bUse + '^\\circ \\le \\theta \\le ' + (720 + bUse) + '^\\circ'), step('Solve for θ and subtract the shift', '\\theta = ' + xs.map(x => degTex(2 * x + bUse)).join(', ')), step('Divide by 2', 'x = ' + ans)] });
    }
    if (r() < 0.5) {
      const cases = [
        { q: '\\sin\\left(2x - \\frac{\\pi}{3}\\right) = \\frac{\\sqrt{3}}{2}', a: 'x = \\frac{\\pi}{3}, \\frac{\\pi}{2}, \\frac{4\\pi}{3}, \\frac{3\\pi}{2}', hint: 'Let $\\theta = 2x - \\frac{\\pi}{3}$ with $-\\frac{\\pi}{3} \\le \\theta \\le \\frac{11\\pi}{3}$. Solve $\\sin\\theta = \\frac{\\sqrt{3}}{2}$, then solve $2x - \\frac{\\pi}{3} = \\theta$ for $x$.', s: '\\theta = \\frac{\\pi}{3}, \\frac{2\\pi}{3}, \\frac{7\\pi}{3}, \\frac{8\\pi}{3}', rng: '-\\frac{\\pi}{3} \\le \\theta \\le \\frac{11\\pi}{3}' },
        { q: '\\cos\\left(2x + \\frac{\\pi}{6}\\right) = -\\frac{1}{2}', a: 'x = \\frac{\\pi}{4}, \\frac{7\\pi}{12}, \\frac{5\\pi}{4}, \\frac{19\\pi}{12}', hint: 'Let $\\theta = 2x + \\frac{\\pi}{6}$ with $\\frac{\\pi}{6} \\le \\theta \\le \\frac{25\\pi}{6}$. Solve $\\cos\\theta = -\\frac{1}{2}$, then solve $2x + \\frac{\\pi}{6} = \\theta$ for $x$.', s: '\\theta = \\frac{2\\pi}{3}, \\frac{4\\pi}{3}, \\frac{8\\pi}{3}, \\frac{10\\pi}{3}', rng: '\\frac{\\pi}{6} \\le \\theta \\le \\frac{25\\pi}{6}' },
      ], it = pick(r, cases);
      return mk({ hint: it.hint,  prompt: 'Solve the equation for $0 \\le x \\le 2\\pi$, giving exact answers in terms of $\\pi$.', tex: it.q, answerTex: it.a, difficulty: 3, calc: false, steps: [step('Let θ be the expression inside the bracket and state its range', it.rng), step('Write all θ values in that interval', it.s), step('Undo the linear transformation to find x', it.a)] });
    }
    if (r() < 0.5) {
      const fn = pick(r, ['sin', 'cos']), A = pick(r, [3, 4]), key = pick(r, ['1/2', '-1/2', 'sqrt3/2']), v = trigValue(fn, key), xs = solveTrigDeg(fn, key, A, 0, 0, 360), sum = xs.reduce((a, b) => a + b, 0);
      return mk({ hint: 'Let $\\theta = ' + A + 'x$ with $0^\\circ \\le \\theta \\le ' + (360 * A) + '^\\circ$. Find all $\\theta$ values, divide by ' + A + ' to get the $x$-values, then add them.',  prompt: 'Find the sum of all the solutions of the equation for $0^\\circ \\le x \\le 360^\\circ$.', tex: '\\' + fn + ' ' + A + 'x = ' + v[0], answerTex: degTex(sum), difficulty: 3, calc: false, steps: [step('Let θ = ' + A + 'x and find the θ range', '0^\\circ \\le \\theta \\le ' + (360 * A) + '^\\circ'), step('List all θ values and divide by ' + A, 'x = ' + xs.map(degTex).join(', ')), step('Add the solutions', degTex(sum))] });
    }
    const pool = [
      { q: '\\sin 2x = \\cos x', a: '30^\\circ, 90^\\circ, 150^\\circ, 270^\\circ', hint: 'Use $\\sin 2x = 2\\sin x\\cos x$, move $\\cos x$ to the left and factorise $\\cos x(2\\sin x - 1) = 0$.', s: '2\\sin x\\cos x - \\cos x = 0 \\;\\Rightarrow\\; \\cos x(2\\sin x - 1) = 0' },
      { q: '\\sin 2x + \\sin x = 0', a: '0^\\circ, 120^\\circ, 180^\\circ, 240^\\circ, 360^\\circ', hint: 'Use $\\sin 2x = 2\\sin x\\cos x$, factorise $\\sin x(2\\cos x + 1) = 0$, then solve each factor over the full turn.', s: '\\sin x(2\\cos x + 1) = 0' },
      { q: '\\cos 2x = \\cos x', a: '0^\\circ, 120^\\circ, 240^\\circ, 360^\\circ', hint: 'Use $\\cos 2x = 2\\cos^{2}x - 1$, rearrange to $2\\cos^{2}x - \\cos x - 1 = 0$ and factorise.', s: '2\\cos^{2}x - \\cos x - 1 = 0 \\;\\Rightarrow\\; (2\\cos x + 1)(\\cos x - 1) = 0' },
    ], it = pick(r, pool);
    return mk({ hint: it.hint,  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$ by using a double-angle identity and factorising.', tex: it.q, answerTex: 'x = ' + it.a, difficulty: 3, calc: false, steps: [step('Use the double-angle identity', it.s), step('Solve each factor over the full turn', 'x = ' + it.a)] });
  },
});

// trig identities. simplify and prove
topic({
  id: 'trig-identities', area: 'pure', group: 'Trigonometry', order: 20,
  name: 'Trig identities', blurb: 'Simplify, evaluate and prove identities using Pythagorean and double-angle formulas.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
    if (level === 1) {
      if (r() < 0.5) {
        const tr = pick(r, triples), o = tr[0], a = tr[1], h = tr[2], sin2 = rat(2 * o * a, h * h), cos2 = rat(a * a - o * o, h * h);
        return mk({ hint: 'Use the right-angled triangle for $\\sin\\theta = ' + ratTex(rat(o, h)) + '$ to get $\\cos\\theta = ' + ratTex(rat(a, h)) + '$. Then use $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$ and $\\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta$.',  prompt: 'Given that $\\theta$ is acute and $\\sin\\theta = ' + ratTex(rat(o, h)) + '$, find the exact values of $\\sin 2\\theta$ and $\\cos 2\\theta$.', tex: '', answerTex: '\\sin 2\\theta = ' + ratTex(sin2) + ', \\quad \\cos 2\\theta = ' + ratTex(cos2), difficulty: 1, calc: false, steps: [step('Use a right-angled triangle to find cos θ', '\\cos\\theta = ' + ratTex(rat(a, h))), step('Substitute into sin 2θ = 2 sin θ cos θ', '\\sin 2\\theta = 2 \\times ' + ratTex(rat(o, h)) + ' \\times ' + ratTex(rat(a, h)) + ' = ' + ratTex(sin2)), step('Substitute into cos 2θ = cos²θ − sin²θ', '\\cos 2\\theta = ' + ratTex(cos2))] });
      }
      const pool = [
        { q: '(\\sin\\theta + \\cos\\theta)^{2}', a: '1 + \\sin 2\\theta', hint: 'Expand the square and use $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$ and $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$.', s: '\\sin^{2}\\theta + 2\\sin\\theta\\cos\\theta + \\cos^{2}\\theta' },
        { q: '\\frac{\\cos 2\\theta}{\\cos\\theta - \\sin\\theta}', a: '\\cos\\theta + \\sin\\theta', hint: 'Write $\\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta$ and factorise as a difference of two squares.', s: '\\frac{\\cos^{2}\\theta - \\sin^{2}\\theta}{\\cos\\theta - \\sin\\theta}' },
        { q: '\\cos^{4}\\theta - \\sin^{4}\\theta', a: '\\cos 2\\theta', hint: 'Factorise as $(\\cos^{2}\\theta - \\sin^{2}\\theta)(\\cos^{2}\\theta + \\sin^{2}\\theta)$.', s: '(\\cos^{2}\\theta - \\sin^{2}\\theta)(\\cos^{2}\\theta + \\sin^{2}\\theta)' },
        { q: '\\sin\\theta\\cos\\theta(\\tan\\theta + \\cot\\theta)', a: '1', hint: 'Write $\\tan\\theta + \\cot\\theta = \\frac{\\sin^{2}\\theta + \\cos^{2}\\theta}{\\sin\\theta\\cos\\theta}$ before multiplying.', s: '\\sin^{2}\\theta + \\cos^{2}\\theta' },
      ], it = pick(r, pool);
      return mk({ hint: it.hint,  prompt: 'Simplify the expression to a single trigonometric term or constant.', tex: it.q, answerTex: it.a, difficulty: 1, calc: false, steps: [step('Use the Pythagorean and double-angle identities', it.s), step('Simplify', it.a)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const tr = pick(r, triples), o = tr[0], a = tr[1], h = tr[2], sin2 = rat(-2 * o * a, h * h), cos2 = rat(a * a - o * o, h * h), tan2 = rat(sin2.n * cos2.d, sin2.d * cos2.n);
        return mk({ hint: 'For an obtuse angle, $\\cos\\theta = -' + ratTex(rat(a, h)) + '$. Use $\\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta$ and $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$, then divide to find $\\tan 2\\theta$.',  prompt: 'Given that $\\theta$ is obtuse and $\\sin\\theta = ' + ratTex(rat(o, h)) + '$, find the exact values of $\\cos 2\\theta$ and $\\tan 2\\theta$.', tex: '', answerTex: '\\cos 2\\theta = ' + ratTex(cos2) + ', \\quad \\tan 2\\theta = ' + ratTex(tan2), difficulty: 2, calc: false, steps: [step('θ is obtuse, so cos θ is negative', '\\cos\\theta = -' + ratTex(rat(a, h))), step('Use cos 2θ = cos²θ − sin²θ', ratTex(cos2)), step('Use sin 2θ = 2 sin θ cos θ (negative for obtuse θ)', ratTex(sin2)), step('Divide to find tan 2θ', '\\tan 2\\theta = ' + ratTex(tan2))] });
      }
      const pool = [
        { q: '\\frac{1 - \\cos 2\\theta}{\\sin 2\\theta}', a: '\\tan\\theta', hint: 'Use $1 - \\cos 2\\theta = 2\\sin^{2}\\theta$ and $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$, then cancel $2\\sin\\theta$.', s: '1 - \\cos 2\\theta = 2\\sin^{2}\\theta, \\quad \\sin 2\\theta = 2\\sin\\theta\\cos\\theta' },
        { q: '\\frac{1 + \\cos 2\\theta}{\\sin 2\\theta}', a: '\\cot\\theta', hint: 'Use $1 + \\cos 2\\theta = 2\\cos^{2}\\theta$ and $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$, then cancel $2\\cos\\theta$.', s: '1 + \\cos 2\\theta = 2\\cos^{2}\\theta, \\quad \\sin 2\\theta = 2\\sin\\theta\\cos\\theta' },
        { q: '\\frac{\\cos\\theta}{1 - \\sin\\theta}', a: '\\frac{1 + \\sin\\theta}{\\cos\\theta}', hint: 'Multiply numerator and denominator by $1 + \\sin\\theta$ and use $\\cos^{2}\\theta = 1 - \\sin^{2}\\theta$.', s: '\\cos^{2}\\theta = 1 - \\sin^{2}\\theta = (1 - \\sin\\theta)(1 + \\sin\\theta)' },
      ], it = pick(r, pool);
      return mk({ hint: it.hint,  prompt: 'Prove the identity.', tex: it.q + ' \\equiv ' + it.a, answerTex: it.a, difficulty: 2, calc: false, steps: [step('Start with the more complicated side and use the identities', it.s), step('Cancel common factors to reach the other side', it.a), step('Write Q.E.D.', '\\text{Q.E.D.}')] });
    }
    if (r() < 0.5) {
      const tr = pick(r, triples), o = tr[0], a = tr[1], h = tr[2], sin2 = rat(-2 * o * a, h * h), cos2 = rat(a * a - o * o, h * h);
      return mk({ hint: 'In the second quadrant $\\sin\\theta = ' + ratTex(rat(o, h)) + '$ and $\\cos\\theta = -' + ratTex(rat(a, h)) + '$. Substitute into the double-angle formulas.',  prompt: 'Given that $\\theta$ is in the second quadrant and $\\tan\\theta = -' + ratTex(rat(o, a)) + '$, find the exact values of $\\sin 2\\theta$ and $\\cos 2\\theta$.', tex: '', answerTex: '\\sin 2\\theta = ' + ratTex(sin2) + ', \\quad \\cos 2\\theta = ' + ratTex(cos2), difficulty: 3, calc: false, steps: [step('In the second quadrant sin θ > 0 and cos θ < 0', '\\sin\\theta = ' + ratTex(rat(o, h)) + ', \\quad \\cos\\theta = -' + ratTex(rat(a, h))), step('Use the double-angle formulas', '\\sin 2\\theta = 2\\sin\\theta\\cos\\theta = ' + ratTex(sin2) + ', \\quad \\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta = ' + ratTex(cos2))] });
    }
    const pool = [
      { q: '\\frac{1 - \\tan^{2}\\theta}{1 + \\tan^{2}\\theta}', a: '\\cos 2\\theta', hint: 'Write the denominator as $\\sec^{2}\\theta$ and convert to $\\cos^{2}\\theta(1 - \\tan^{2}\\theta)$.', s: '\\frac{1 - \\tan^{2}\\theta}{\\sec^{2}\\theta} = \\cos^{2}\\theta(1 - \\tan^{2}\\theta) = \\cos^{2}\\theta - \\sin^{2}\\theta' },
      { q: '\\tan\\theta + \\cot\\theta', a: '2\\operatorname{cosec}2\\theta', hint: 'Write $\\tan\\theta + \\cot\\theta$ over the common denominator $\\sin\\theta\\cos\\theta$, then use $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.', s: '\\frac{\\sin\\theta}{\\cos\\theta} + \\frac{\\cos\\theta}{\\sin\\theta} = \\frac{1}{\\sin\\theta\\cos\\theta} = \\frac{2}{\\sin 2\\theta}' },
      { q: '\\sin(A + B)\\sin(A - B)', a: '\\sin^{2}A - \\sin^{2}B', hint: 'Use the addition formulas for $\\sin(A \\pm B)$, multiply out, then use $\\cos^{2}B = 1 - \\sin^{2}B$.', s: '(\\sin A\\cos B + \\cos A\\sin B)(\\sin A\\cos B - \\cos A\\sin B) = \\sin^{2}A\\cos^{2}B - \\cos^{2}A\\sin^{2}B' },
    ], it = pick(r, pool);
    return mk({ hint: it.hint,  prompt: 'Prove the identity.', tex: it.q + ' \\equiv ' + it.a, answerTex: it.a, difficulty: 3, calc: false, steps: [step('Begin with the left-hand side and apply the relevant identities', it.s), step('Use sin² + cos² = 1 to finish', it.a), step('Write Q.E.D.', '\\text{Q.E.D.}')] });
  },
});

// r form. writing a sin x plus b cos x as one sine or cosine
topic({
  id: 'r-form', area: 'pure', group: 'Trigonometry', order: 30,
  name: 'R-form', blurb: 'Write a sin x + b cos x as R sin(x ± α) or R cos(x ± α), then solve equations.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]];
    if (level === 1) {
      const tr = pick(r, triples), a = tr[0], b = tr[1], R = tr[2], c = int(r, -4, 5);
      return mk({ hint: 'Expand $R\\sin(x + \\alpha) = R\\cos\\alpha\\sin x + R\\sin\\alpha\\cos x$. Then $R = \\sqrt{' + a + '^{2} + ' + b + '^{2}}$ and $\\tan\\alpha = ' + b + '/' + a + '$. The maximum is $R ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + '$.',  prompt: 'Write $' + a + '\\sin x + ' + b + '\\cos x$ in the form $R\\sin(x + \\alpha)$, where $R > 0$ and $0 < \\alpha < 90^\\circ$. Find $R$, $\\tan\\alpha$, and the maximum value of $' + a + '\\sin x + ' + b + '\\cos x ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + '$.', tex: '', answerTex: 'R = ' + R + ', \\quad \\tan\\alpha = ' + ratTex(rat(b, a)) + ', \\quad \\max = ' + (R + c), difficulty: 1, calc: false, steps: [step('Expand R sin(x + α) and compare coefficients', 'R\\cos\\alpha = ' + a + ', \\quad R\\sin\\alpha = ' + b), step('Square and add', 'R = \\sqrt{' + a + '^{2} + ' + b + '^{2}} = ' + R), step('Divide to find tan α', '\\tan\\alpha = \\frac{' + b + '}{' + a + '} = ' + ratTex(rat(b, a))), step('Maximum of R sin(x + α) is R', '\\max = ' + R + ' ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + ' = ' + (R + c))] });
    }
    if (level === 2) {
      const tr = pick(r, triples), a = tr[0], b = tr[1], R = tr[2], alpha = Math.atan2(b, a) * 180 / Math.PI, c = pick(r, [-3, -2, 2, 3]);
      if (r() < 0.55) {
        const u = Math.asin(c / R) * 180 / Math.PI, xs = [];
        for (let k = -2; k <= 3; k++) { const t1 = u + 360 * k - alpha, t2 = 180 - u + 360 * k - alpha; if (t1 >= -1e-9 && t1 <= 360 + 1e-9) xs.push(t1); if (t2 >= -1e-9 && t2 <= 360 + 1e-9) xs.push(t2); }
        const uniq = [...new Set(xs.map(v => Math.round(v * 10) / 10))].sort((x, y) => x - y), ans = uniq.map(v => v + '^\\circ').join(', ');
        return mk({ hint: 'Write $' + a + '\\sin x + ' + b + '\\cos x$ as $' + R + '\\sin(x + \\alpha)$ with $\\tan\\alpha = ' + b + '/' + a + '$. Then solve $\\sin(x + \\alpha) = ' + fmt(c / R, 4) + '$.',  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$, giving your answers to 1 decimal place.', tex: a + '\\sin x + ' + b + '\\cos x = ' + c, answerTex: 'x = ' + ans, difficulty: 2, calc: true, steps: [step('Write the left-hand side in R sin(x + α)', 'R = ' + R + ', \\quad \\alpha = ' + fmt(alpha, 1) + '^\\circ'), step('Solve R sin(x + α) = ' + c, '\\sin(x + ' + fmt(alpha, 1) + '^\\circ) = ' + fmt(c / R, 4)), step('Use sin θ = sin(180° − θ) and the period 360°', 'x + ' + fmt(alpha, 1) + '^\\circ = ' + fmt(u, 1) + '^\\circ \\text{ or } ' + fmt(180 - u, 1) + '^\\circ + 360^\\circ n'), step('Subtract α and keep answers in range', 'x = ' + ans)] });
      }
      return mk({ hint: 'Write the expression as $R\\cos(x - \\alpha)$ with $R = ' + R + '$ and $\\tan\\alpha = ' + b + '/' + a + '$. Since $\\cos$ lies between $-1$ and $1$, the max is $R + (' + c + ')$ and the min is $-R + (' + c + ')$.',  prompt: 'Write the expression in the form $R\\cos(x - \\alpha)$, $R > 0$ and $0 < \\alpha < 90^\\circ$. Hence find the greatest and least values of $' + a + '\\cos x + ' + b + '\\sin x ' + (c < 0 ? '- ' + (-c) : '+ ' + c) + '$.', tex: '', answerTex: 'R = ' + R + ', \\; \\alpha = ' + fmt(Math.atan2(b, a) * 180 / Math.PI, 1) + '^\\circ; \\quad \\max = ' + (R + c) + ', \\; \\min = ' + (c - R), difficulty: 2, calc: true, steps: [step('Expand R cos(x − α) and compare coefficients', 'R\\cos\\alpha = ' + a + ', \\quad R\\sin\\alpha = ' + b), step('Find R and α', 'R = ' + R + ', \\quad \\alpha = ' + fmt(Math.atan2(b, a) * 180 / Math.PI, 1) + '^\\circ'), step('R cos(x − α) lies between −R and R', '\\max = ' + (R + c) + ', \\quad \\min = ' + (c - R))] });
    }
    if (r() < 0.5) {
      const tr = pick(r, triples), a = tr[0], b = tr[1], R = tr[2], alpha = Math.atan2(b, a) * 180 / Math.PI, c = pick(r, [1, 2, 3]);
      const u = Math.asin(c / R) * 180 / Math.PI, xs = [], thetas = [];
      for (let k = -2; k <= 2; k++) { [u + 360 * k, 180 - u + 360 * k].forEach(t => { const x = (t + alpha) / 2; if (x >= -1e-9 && x <= 360 + 1e-9) { xs.push(Math.round(x * 10) / 10); thetas.push(Math.round(t * 10) / 10); } }); }
      const uniq = [...new Set(xs)].sort((x, y) => x - y), ans = uniq.map(v => v + '^\\circ').join(', ');
      const thetaAns = [...new Set(thetas)].sort((x, y) => x - y).map(v => v + '^\\circ').join(', ');
      return mk({ hint: 'Write $' + a + '\\sin 2x - ' + b + '\\cos 2x$ as $' + R + '\\sin(2x - \\alpha)$ with $\\tan\\alpha = ' + b + '/' + a + '$. Then solve $\\sin(2x - \\alpha) = ' + fmt(c / R, 4) + '$.',  prompt: 'Solve the equation for $0^\\circ \\le x \\le 360^\\circ$, giving answers to 1 decimal place.', tex: a + '\\sin 2x - ' + b + '\\cos 2x = ' + c, answerTex: 'x = ' + ans, difficulty: 3, calc: true, steps: [step('Write the left-hand side as R sin(2x − α)', 'R = ' + R + ', \\quad \\alpha = ' + fmt(alpha, 1) + '^\\circ'), step('Solve R sin(2x − α) = ' + c, '\\sin(2x - ' + fmt(alpha, 1) + '^\\circ) = ' + fmt(c / R, 4)), step('List all values of 2x − α in the range', '2x - ' + fmt(alpha, 1) + '^\\circ = ' + thetaAns), step('Add α and divide by 2 to find x', 'x = ' + ans)] });
    }
    const tr = pick(r, triples), a = tr[0], b = tr[1], R = tr[2];
    return mk({ hint: 'Write the left side as $' + R + '\\sin(x + \\alpha)$. Two distinct solutions in a full turn require $-1 < \\frac{k}{' + R + '} < 1$.',  prompt: 'Find the values of $k$ for which $' + a + '\\sin x + ' + b + '\\cos x = k$ has two distinct solutions in $0^\\circ \\le x < 360^\\circ$.', tex: '', answerTex: '-' + R + ' < k < ' + R, difficulty: 3, calc: false, steps: [step('Write the left-hand side as R sin(x + α)', 'R = \\sqrt{' + a + '^{2} + ' + b + '^{2}} = ' + R), step('As x runs through a full turn, sin(x + α) takes every value from −1 to 1', '\\text{two solutions occur when } -1 < \\frac{k}{' + R + '} < 1'), step('Solve for k', '-' + R + ' < k < ' + R)] });
  },
});

// radians, arcs and sectors
topic({
  id: 'radians-sectors', area: 'pure', group: 'Trigonometry', order: 40,
  name: 'Arcs & sectors', blurb: 'Arc length, sector area, segment area and composite radian problems.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const deg = pick(r, [30, 45, 60, 90, 120, 135, 150, 210, 225, 300]), rad = int(r, 4, 14), th = rat(deg, 180), arc = rat(rad * deg, 180), area = rat(rad * rad * deg, 360);
        return mk({ hint: 'Convert $' + deg + '^\\circ$ to radians by multiplying by $\\frac{\\pi}{180}$, then use $s = r\\theta$ and $A = \\frac{1}{2}r^{2}\\theta$ with $r = ' + rad + '$.',  prompt: 'A sector of a circle of radius ' + rad + ' cm has angle ' + deg + '°. Convert the angle to radians exactly, then find the arc length and sector area in terms of $\\pi$.', tex: '', answerTex: '\\theta = ' + piRat(th) + '; \\quad s = ' + piRat(arc) + '\\text{ cm}; \\quad A = ' + piRat(area) + '\\text{ cm}^{2}', difficulty: 1, calc: false, steps: [step('Convert degrees to radians: multiply by π/180', deg + '^\\circ = ' + deg + '\\times\\frac{\\pi}{180} = ' + piRat(th)), step('Use s = rθ', 's = ' + rad + '\\times ' + piRat(th) + ' = ' + piRat(arc) + '\\text{ cm}'), step('Use A = ½r²θ', 'A = \\frac{1}{2}\\times ' + rad + '^{2}\\times ' + piRat(th) + ' = ' + piRat(area) + '\\text{ cm}^{2}')] });
      }
      const rad = pick(r, [5, 6, 8, 10, 12]), s = pick(r, [4, 5, 6, 7, 8]); const th = rat(s, rad), deg = fmt(ratVal(th) * 180 / Math.PI, 1);
      return mk({ hint: 'Use $\\theta = \\frac{s}{r} = \\frac{' + s + '}{' + rad + '}$ for radians, convert to degrees with $\\frac{180}{\\pi}$, then use $A = \\frac{1}{2}rs$.',  prompt: 'A sector of a circle of radius ' + rad + ' cm has arc length ' + s + ' cm. Find the angle in radians and in degrees (1 decimal place), then find the sector area.', tex: '', answerTex: '\\theta = ' + rootTex(th) + ' \\text{ rad} = ' + deg + '^\\circ, \\quad A = ' + fmt(0.5 * rad * s, 2) + '\\text{ cm}^{2}', difficulty: 1, calc: true, steps: [step('Use s = rθ', '\\theta = \\frac{s}{r} = \\frac{' + s + '}{' + rad + '} = ' + rootTex(th)), step('Convert to degrees', '\\theta = ' + rootTex(th) + '\\times\\frac{180}{\\pi} = ' + deg + '^\\circ'), step('Use A = ½rs', 'A = \\frac{1}{2}\\times ' + rad + '\\times ' + s + ' = ' + fmt(0.5 * rad * s, 2) + '\\text{ cm}^{2}')] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const cases = [[4, 1], [6, 1], [8, 1], [5, 2], [10, 2]]; const c = pick(r, cases), rad = c[0], th = c[1], s = rad * th, A = 0.5 * rad * s;
        return mk({ hint: 'Use $A = \\frac{1}{2}rs$ with $s = ' + s + '$ to find $r = ' + rad + '$. Then $s = r\\theta$ gives $\\theta = ' + th + '$ rad.',  prompt: 'A sector of a circle has radius $r$ cm, arc length ' + s + ' cm and area ' + A + ' cm². Find $r$ and the angle $\\theta$ in radians.', tex: '', answerTex: 'r = ' + rad + '\\text{ cm}, \\quad \\theta = ' + th + '\\text{ rad}', difficulty: 2, calc: false, steps: [step('Use A = ½rs', A + ' = \\frac{1}{2}r(' + s + ') \\;\\Rightarrow\\; r = ' + rad), step('Use s = rθ', s + ' = ' + rad + '\\theta \\;\\Rightarrow\\; \\theta = ' + th)] });
      }
      const cs = [{ q: '\\pi/3', seg: '\\frac{r^{2}}{12}(2\\pi - 3\\sqrt{3})', chord: 'r', sinHalf: '\\frac{1}{2}', sec: '\\frac{\\pi}{6}' }, { q: '\\pi/2', seg: '\\frac{r^{2}}{4}(\\pi - 2)', chord: 'r\\sqrt{2}', sinHalf: '\\frac{\\sqrt{2}}{2}', sec: '\\frac{\\pi}{4}' }, { q: '2\\pi/3', seg: '\\frac{r^{2}}{12}(4\\pi - 3\\sqrt{3})', chord: 'r\\sqrt{3}', sinHalf: '\\frac{\\sqrt{3}}{2}', sec: '\\frac{\\pi}{3}' }], c = pick(r, cs), rad = int(r, 4, 12);
      const den0 = c.q === '\\pi/2' ? 4 : 12, g0 = gcd(rad * rad, den0), num0 = rad * rad / g0, den1 = den0 / g0;
      const coefTex = den1 === 1 ? String(num0) : '\\frac{' + num0 + '}{' + den1 + '}';
      const segBracket = c.q === '\\pi/3' ? '2\\pi - 3\\sqrt{3}' : c.q === '\\pi/2' ? '\\pi - 2' : '4\\pi - 3\\sqrt{3}';
      const segTex = coefTex + '(' + segBracket + ')';
      const ans = 'A = ' + segTex + '\\text{ cm}^{2}, \\quad \\text{chord} = ' + (c.chord === 'r' ? rad : c.chord === 'r\\sqrt{2}' ? rad + '\\sqrt{2}' : rad + '\\sqrt{3}') + '\\text{ cm}';
      const sectorTex = piRat(U.ratMul(rat(rad * rad, 2), c.q === '\\pi/3' ? rat(1, 3) : c.q === '\\pi/2' ? rat(1, 2) : rat(2, 3)));
      const triTex = c.q === '\\pi/2' ? '\\frac{' + rad * rad + '}{2}' : '\\frac{' + rad * rad + '}{4}\\sqrt{3}';
      return mk({ hint: 'Segment area = sector area $\\frac{1}{2}r^{2}\\theta$ minus triangle area $\\frac{1}{2}r^{2}\\sin\\theta$ with $\\theta = ' + c.q + '$. The chord is $2r\\sin(\\theta/2)$.',  prompt: 'A minor segment of a circle of radius ' + rad + ' cm subtends angle $\\theta = ' + c.q + '$ at the centre. Find the exact area of the segment and the exact length of its chord.', tex: '', answerTex: ans, difficulty: 2, calc: false, steps: [step('Sector area = ½r²θ', '\\frac{1}{2}(' + rad + ')^{2}(' + c.q + ') = ' + sectorTex), step('Triangle area = ½r² sin θ', '\\frac{1}{2}(' + rad + ')^{2}\\sin\\left(' + c.q + '\\right) = ' + triTex), step('Segment area = sector area − triangle area', 'A = ' + sectorTex + ' - ' + triTex + ' = ' + segTex), step('Chord = 2r sin(θ/2)', '2(' + rad + ')(' + c.sinHalf + ') = ' + (c.chord === 'r' ? rad : c.chord === 'r\\sqrt{2}' ? rad + '\\sqrt{2}' : rad + '\\sqrt{3}') + '\\text{ cm}')] });
    }
    if (r() < 0.5) {
      const cases = [[4, 1], [6, 1], [8, 1], [6, 3], [4, 3], [8, 3]], c = pick(r, cases), rad = c[0], th = c[1], P = rad * (2 + th), A = 0.5 * rad * rad * th, r2 = rad * th / 2, th2 = rat(4, th);
      return mk({ hint: 'Use $r\\theta = P - 2r$ and $A = \\frac{1}{2}r(r\\theta)$ to get a quadratic in $r$. Solve for the two radii, then find $\\theta$ for each.',  prompt: 'A sector has perimeter ' + P + ' cm and area ' + A + ' cm². Find the two possible pairs of values of radius $r$ and angle $\\theta$ (in radians).', tex: '', answerTex: '(r = ' + rad + ', \\; \\theta = ' + th + ') \\text{ or } (r = ' + r2 + ', \\; \\theta = ' + ratTex(th2) + ')', difficulty: 3, calc: false, steps: [step('Use P = 2r + rθ to write rθ = P − 2r', 'r\\theta = ' + P + ' - 2r'), step('Substitute into A = ½r²θ = ½r(rθ)', A + ' = \\frac{1}{2}r(' + P + ' - 2r) \\;\\Rightarrow\\; r^{2} - ' + (P / 2) + 'r + ' + A + ' = 0'), step('Solve the quadratic for r', 'r = ' + rad + ' \\text{ or } ' + r2), step('Use θ = (P − 2r)/r for each radius', '\\theta = ' + th + ' \\text{ or } ' + ratTex(th2))] });
    }
    const rad = pick(r, [6, 9, 10, 12, 15]), mins = pick(r, [10, 15, 20, 25, 40]), th = rat(mins, 30), arc = rat(rad * mins, 30), area = rat(rad * rad * mins, 60);
    return mk({ hint: 'The minute hand turns through $\\frac{' + mins + '}{60} \\times 2\\pi$ radians. Use $s = r\\theta$ with $r = ' + rad + '$ and $A = \\frac{1}{2}r^{2}\\theta$.',  prompt: 'The minute hand of a clock is ' + rad + ' cm long. It moves through ' + mins + ' minutes. Find the exact distance travelled by its tip and the exact area swept out.', tex: '', answerTex: 's = ' + piRat(arc) + '\\text{ cm}, \\quad A = ' + piRat(area) + '\\text{ cm}^{2}', difficulty: 3, calc: false, steps: [step('In 60 minutes the hand turns through 2π radians, so in ' + mins + ' minutes it turns through', '\\theta = \\frac{' + mins + '}{60}\\times 2\\pi = ' + piRat(th)), step('Use s = rθ', 's = ' + rad + '\\times ' + piRat(th) + ' = ' + piRat(arc) + '\\text{ cm}'), step('Use A = ½r²θ', 'A = \\frac{1}{2}(' + rad + ')^{2}\\times ' + piRat(th) + ' = ' + piRat(area) + '\\text{ cm}^{2}')] });
  },
});

// logarithms. laws, hidden quadratics and inequalities
topic({
  id: 'logarithms', area: 'pure', group: 'Exponentials & logarithms', order: 10,
  name: 'Logarithms', blurb: 'Log laws, hidden quadratics, inequalities and change of base.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const b = pick(r, [2, 3]), q = pick(r, [2, 3]), M = Math.pow(b, q), pairs = [];
        for (let f = 1; f <= M; f++) if (M % f === 0) { const ss = Math.max(f, M / f), nn = M / ss; if (ss - nn > 0) pairs.push([ss, nn]); }
        const pr = pick(r, pairs), s = pr[0], n = pr[1], k = s - n;
        return mk({ hint: 'Combine to $\\log_{' + b + '}[x(x - ' + k + ')] = ' + q + '$, so $x(x - ' + k + ') = ' + M + '$. Solve the quadratic, then reject any value that makes a log argument non-positive.',  prompt: 'Solve the equation, remembering to reject any value that makes a logarithm not defined.', tex: '\\log_{' + b + '} x + \\log_{' + b + '}(x - ' + k + ') = ' + q, answerTex: 'x = ' + s, difficulty: 1, calc: false, steps: [step('Combine the logarithms', '\\log_{' + b + '}[x(x - ' + k + ')] = ' + q), step('Write as a power', 'x(x - ' + k + ') = ' + b + '^{' + q + '} = ' + M), step('Solve the quadratic and check domains', '(x - ' + s + ')(x + ' + n + ') = 0 \\;\\Rightarrow\\; x = ' + s + ' \\text{ or } -' + n), step('Reject x = −' + n + ' because x > ' + k, 'x = ' + s)] });
      }
      const a = pick(r, [2, 3, 5]), p = int(r, -3, 4), q = int(r, -3, 4), c = pick(r, [2, 3]);
      const ans = c * p - 2 * q;
      return mk({ hint: 'Use $\\log_{' + a + '}\\left(\\frac{x^{' + c + '}}{y^{2}}\\right) = ' + c + '\\log_{' + a + '}x - 2\\log_{' + a + '}y$, then substitute the given values.',  prompt: 'Given that $\\log_{' + a + '} x = ' + p + '$ and $\\log_{' + a + '} y = ' + q + '$, find the value of $\\log_{' + a + '}\\left(\\frac{x^{' + c + '}}{y^{2}}\\right)$.', tex: '', answerTex: String(ans), difficulty: 1, calc: false, steps: [step('Use the power law', '\\log_{' + a + '}(x^{' + c + '}/y^{2}) = ' + c + '\\log_{' + a + '}x - 2\\log_{' + a + '}y'), step('Substitute the given values', c + '(' + p + ') - 2(' + q + ') = ' + ans)] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const b = pick(r, [2, 3]), q = pick(r, [2, 3]), M = Math.pow(b, q), A = int(r, 1, 5), B = int(r, 1, 5), x = rat(A + M * B, M - 1);
        return mk({ hint: 'Combine to $\\log_{' + b + '}\\left(\\frac{x + ' + A + '}{x - ' + B + '}\\right) = ' + q + '$, so $\\frac{x + ' + A + '}{x - ' + B + '} = ' + M + '$. Solve for $x$ and check $x > ' + B + '$.',  prompt: 'Solve the equation, giving your answer as an exact fraction. Check that both logarithms are defined.', tex: '\\log_{' + b + '}(x + ' + A + ') - \\log_{' + b + '}(x - ' + B + ') = ' + q, answerTex: 'x = ' + ratTex(x), difficulty: 2, calc: false, steps: [step('Combine using the quotient law', '\\log_{' + b + '}\\left(\\frac{x + ' + A + '}{x - ' + B + '}\\right) = ' + q), step('Write as a power', '\\frac{x + ' + A + '}{x - ' + B + '} = ' + M), step('Solve the linear equation', 'x + ' + A + ' = ' + M + '(x - ' + B + ') \\;\\Rightarrow\\; x = ' + ratTex(x)), step('Check: the argument x − ' + B + ' is positive', 'x = ' + ratTex(x) + ' \\text{ is valid}')] });
      }
      const a = pick(r, [2, 3]), u = int(r, 1, 2), v = int(r, u + 1, 3), y1 = Math.pow(a, u), y2 = Math.pow(a, v), K = y1 + y2, M = y1 * y2;
      return mk({ hint: 'Let $y = ' + a + '^{x}$ to get $y^{2} - ' + K + 'y + ' + M + ' = 0$. Factorise for $y$, then write each value as a power of $' + a + '$ to find $x$.',  prompt: 'Solve the equation for $x$. It is quadratic in $' + a + '^{x}$.', tex: a + '^{2x} - ' + K + '\\times ' + a + '^{x} + ' + M + ' = 0', answerTex: 'x = ' + u + ' \\text{ or } x = ' + v, difficulty: 2, calc: false, steps: [step('Let $y = ' + a + '^{x}$', 'y^{2} - ' + K + 'y + ' + M + ' = 0'), step('Factorise', '(y - ' + y1 + ')(y - ' + y2 + ') = 0 \\;\\Rightarrow\\; y = ' + y1 + ' \\text{ or } ' + y2), step('Replace y and equate powers', a + '^{x} = ' + a + '^{' + u + '} \\text{ or } ' + a + '^{' + v + '} \\;\\Rightarrow\\; x = ' + u + ' \\text{ or } ' + v)] });
    }
    if (r() < 0.5) {
      const gt = r() < 0.5, ans = gt ? 'x > 5' : '3 < x < 5';
      return mk({ hint: 'State the domain $x > 3$. Combine to $\\log_2[(x - 1)(x - 3)] ' + (gt ? '>' : '<') + ' 3$, solve $(x - 1)(x - 3) ' + (gt ? '>' : '<') + ' 8$, then intersect with $x > 3$.',  prompt: 'Solve the inequality. Remember that both logarithms must be defined, so $x > 3$.', tex: gt ? '\\log_{2}(x - 1) + \\log_{2}(x - 3) > 3' : '\\log_{2}(x - 1) + \\log_{2}(x - 3) < 3', answerTex: ans, difficulty: 3, calc: false, steps: [step('State the domain', 'x - 1 > 0 \\text{ and } x - 3 > 0 \\;\\Rightarrow\\; x > 3'), step('Combine the logarithms and write as a power', '\\log_{2}[(x - 1)(x - 3)] ' + (gt ? '>' : '<') + ' 3 \\;\\Rightarrow\\; (x - 1)(x - 3) ' + (gt ? '>' : '<') + ' 8'), step('Rearrange and factorise', 'x^{2} - 4x - 5 ' + (gt ? '>' : '<') + ' 0 \\;\\Rightarrow\\; (x - 5)(x + 1) ' + (gt ? '>' : '<') + ' 0'), step('Solve and intersect with x > 3', ans)] });
    }
    const a = pick(r, [2, 3, 5]);
    return mk({ hint: 'Change base: $\\log_{' + a * a + '}x = \\frac{1}{2}\\log_{' + a + '}x$. So $\\frac{3}{2}\\log_{' + a + '}x = 3$. Solve for $\\log_{' + a + '}x$, then for $x$.',  prompt: 'Solve the equation for $x > 0$, giving your answer as an integer.', tex: '\\log_{' + a + '} x + \\log_{' + a * a + '} x = 3', answerTex: 'x = ' + a * a, difficulty: 3, calc: false, steps: [step('Change the second log to base ' + a, '\\log_{' + a * a + '}x = \\frac{\\log_{' + a + '}x}{\\log_{' + a + '}(' + a + '^{2})} = \\frac{1}{2}\\log_{' + a + '}x'), step('Combine the terms', '\\frac{3}{2}\\log_{' + a + '}x = 3 \\;\\Rightarrow\\; \\log_{' + a + '}x = 2'), step('Write as a power', 'x = ' + a + '^{2} = ' + a * a)] });
  },
});

// exponential modelling. growth, decay and a quick sanity check
topic({
  id: 'exp-modelling', area: 'pure', group: 'Exponentials & logarithms', order: 20,
  name: 'Exponential modelling', blurb: 'Fit exponential models, solve for times and critique long-term predictions.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const A = pick(r, [100, 200, 500, 1000]), mult = pick(r, [0.5, 0.25, 2, 4]), t1 = pick(r, [2, 3, 4]), N1 = A * mult;
        return mk({ hint: 'At $t = 0$, $V = A$. Use $' + N1 + ' = ' + A + 'e^{' + t1 + 'k}$ to find $k = \\frac{\\ln ' + fmt(mult, 3) + '}{' + t1 + '}$, then substitute $t = ' + (2 * t1) + '$.',  prompt: 'The value $V$ of a machine after $t$ years is modelled by $V = A e^{kt}$. Initially $V = ' + A + '$. After ' + t1 + ' years, $V = ' + N1 + '$. Find $A$, $k$ (3 significant figures) and the value after ' + (2 * t1) + ' years.', tex: '', answerTex: 'A = ' + A + ', \\quad k = ' + fmt(Math.log(mult) / t1, 3) + ', \\quad V(' + (2 * t1) + ') = ' + sig(A * Math.exp(Math.log(mult) / t1 * 2 * t1), 3), difficulty: 1, calc: true, steps: [step('At t = 0, V = A', 'A = ' + A), step('Substitute the second data point', N1 + ' = ' + A + 'e^{' + t1 + 'k} \\;\\Rightarrow\\; e^{' + t1 + 'k} = ' + fmt(mult, 3)), step('Take natural logs', 'k = \\frac{\\ln ' + fmt(mult, 3) + '}{' + t1 + '} = ' + fmt(Math.log(mult) / t1, 3)), step('Substitute t = ' + (2 * t1) + ' into the model', 'V = ' + sig(A * Math.exp(Math.log(mult) / t1 * 2 * t1), 3))] });
      }
      const P = pick(r, [1000, 2000, 5000]), rate = pick(r, [0.03, 0.04, 0.05, 0.06]), Y = pick(r, [5, 8, 10]);
      return mk({ hint: 'Substitute $t = ' + Y + '$ into $V = ' + P + 'e^{' + rate + 't}$ for the value. For doubling solve $e^{' + rate + 't} = 2$, so $t = \\frac{\\ln 2}{' + rate + '}$.',  prompt: '£' + P + ' is invested at a continuous compound interest rate of ' + (rate * 100) + '% per year, so its value after $t$ years is $V = ' + P + 'e^{' + rate + 't}$. Find the value after ' + Y + ' years and the time to double, both to 3 significant figures.', tex: '', answerTex: 'V = £' + sig(P * Math.exp(rate * Y), 3) + ', \\quad t_{\\text{double}} = ' + sig(Math.LN2 / rate, 3) + '\\text{ years}', difficulty: 1, calc: true, steps: [step('Substitute t = ' + Y, 'V = ' + P + 'e^{' + fmt(rate * Y, 2) + '} = £' + sig(P * Math.exp(rate * Y), 3)), step('For doubling, set V = 2P', '2P = Pe^{rt} \\;\\Rightarrow\\; e^{rt} = 2'), step('Take natural logs', 't = \\frac{\\ln 2}{' + rate + '} = ' + sig(Math.LN2 / rate, 3) + '\\text{ years}')] });
    }
    if (level === 2) {
      if (r() < 0.5) {
        const A = pick(r, [100, 200, 500]), t1 = int(r, 1, 3), t2 = t1 + int(r, 2, 4), Y1 = A * Math.pow(2, t1), Y2 = A * Math.pow(2, t2), k = Math.LN2;
        return mk({ hint: 'Divide the two equations to eliminate $A$: $e^{' + (t2 - t1) + 'k} = ' + Math.round(Y2 / Y1) + '$. Then use $N = A(2)^{t}$ at $t = ' + t1 + '$ to find $A$.',  prompt: 'The number of bacteria $N$ after $t$ hours is modelled by $N = A e^{kt}$. There are ' + Y1 + ' bacteria after ' + t1 + ' hours and ' + Y2 + ' after ' + t2 + ' hours. Find $A$, the exact value of $k$, and the doubling time.', tex: '', answerTex: 'A = ' + A + ', \\quad k = \\ln 2, \\quad t_{\\text{double}} = 1\\text{ hour}', difficulty: 2, calc: false, steps: [step('Divide the two data equations to eliminate A', '\\frac{' + Y2 + '}{' + Y1 + '} = e^{' + (t2 - t1) + 'k} \\;\\Rightarrow\\; ' + Math.round(Y2 / Y1) + ' = e^{' + (t2 - t1) + 'k}'), step('Take natural logs', 'k = \\frac{\\ln ' + Math.round(Y2 / Y1) + '}{' + (t2 - t1) + '} = \\ln 2'), step('Use N = A(2)^t at t = ' + t1 + ' to find A', 'A = ' + Y1 + ' \\div 2^{' + t1 + '} = ' + A), step('Doubling time solves $e^{kt} = 2$', 't = \\frac{\\ln 2}{k} = 1\\text{ hour}')] });
      }
      const A = pick(r, [200, 500, 1000]), t1 = pick(r, [3, 4, 5]), mult = pick(r, [2, 3, 4]), N1 = A * mult, k = Math.log(mult) / t1;
      const word = mult === 2 ? 'doubles' : mult === 3 ? 'triples' : 'quadruples';
      return mk({ hint: 'From $P(' + t1 + ') = ' + A * mult + '$, solve $e^{' + t1 + 'k} = ' + mult + '$ to get $k$. The doubling time is $\\frac{\\ln 2}{k}$.',  prompt: 'A population $P$ is modelled by $P = ' + A + 'e^{kt}$, where $t$ is in years. The population ' + word + ' in ' + t1 + ' years. Find $k$ to 3 significant figures, the doubling time to 3 significant figures, and $P$ after 10 years.', tex: '', answerTex: 'k = ' + sig(k, 3) + ', \\quad t_{\\text{double}} = ' + sig(Math.LN2 / k, 3) + '\\text{ years}, \\quad P(10) = ' + sig(A * Math.exp(k * 10), 3), difficulty: 2, calc: true, steps: [step('Use P(' + t1 + ') = ' + A * mult, A * mult + ' = ' + A + 'e^{' + t1 + 'k} \\;\\Rightarrow\\; k = \\frac{\\ln ' + mult + '}{' + t1 + '} = ' + sig(k, 3)), step('Doubling time: $e^{kt} = 2$', 't = \\frac{\\ln 2}{k} = ' + sig(Math.LN2 / k, 3) + '\\text{ years}'), step('Substitute t = 10', 'P(10) = ' + sig(A * Math.exp(k * 10), 3))] });
    }
    if (r() < 0.5) {
      const L = pick(r, [20, 30, 40, 50]), D = pick(r, [15, 20, 25, 30]), k = pick(r, [0.1, 0.2, 0.25]);
      return mk({ hint: 'For (a) put $t = 0$; for (b) let $e^{-' + k + 't} \\to 0$; for (c) solve $' + L + ' - ' + D + 'e^{-' + k + 't} = ' + (L - 1) + '$ and take natural logs.',  prompt: 'A refined model for the temperature $T$ (°C) of a cooling object is $T = ' + L + ' - ' + D + 'e^{-' + k + 't}$, where $t$ is in minutes. (a) Find the initial temperature. (b) State the limiting temperature as $t \\to \\infty$. (c) Find the time when $T$ is within 1 °C of its limiting value, to 3 significant figures.', tex: '', answerTex: 'T(0) = ' + (L - D) + '^\\circ\\text{C}; \\quad T \\to ' + L + '^\\circ\\text{C}; \\quad t = ' + sig(Math.log(D) / k, 3) + '\\text{ min}', difficulty: 3, calc: true,
      parts: [
        { hint: 'Put t = 0 in the model. Remember that $e^{0} = 1$.', answerTex: 'T(0) = ' + (L - D) + '^\\circ\\text{C}' },
        { hint: 'As t gets very large, the term $e^{-' + k + 't}$ gets close to zero.', answerTex: '\\text{limit } T = ' + L + '^\\circ\\text{C}' },
        { hint: 'Set T equal to the limit minus 1, then take natural logs of both sides.', answerTex: 't = ' + sig(Math.log(D) / k, 3) + '\\text{ min}' },
      ],
      steps: [step('Substitute t = 0', 'T(0) = ' + L + ' - ' + D + ' = ' + (L - D) + '^\\circ\\text{C}'), step('As $t \\to \\infty$, $e^{-kt} \\to 0$, so $T \\to ' + L + '^{\\circ}\\text{C}$', 'T_{\\text{limit}} = ' + L), step('Solve T = ' + (L - 1) + ' for t', L + ' - ' + D + 'e^{-' + k + 't} = ' + (L - 1) + ' \\;\\Rightarrow\\; e^{-' + k + 't} = \\frac{1}{' + D + '}'), step('Take natural logs and solve', 't = \\frac{\\ln ' + D + '}{' + k + '} = ' + sig(Math.log(D) / k, 3) + '\\text{ min}')] });
    }
    const P1 = pick(r, [1000, 1500, 2000]), r1 = pick(r, [0.05, 0.06, 0.07]), P2 = pick(r, [2500, 3000, 4000]), r2 = pick(r, [0.03, 0.04]);
    const t = Math.log(P2 / P1) / (r1 - r2);
    return mk({ hint: 'Set $' + P1 + 'e^{' + r1 + 't} = ' + P2 + 'e^{' + r2 + 't}$, divide, take natural logs to get $t = \\frac{\\ln(' + P2 + '/' + P1 + ')}{' + fmt(r1 - r2, 2) + '}$. Compare the rates for the long run.',  prompt: 'Two investments are modelled by $V_1 = ' + P1 + 'e^{' + r1 + 't}$ and $V_2 = ' + P2 + 'e^{' + r2 + 't}$, where $t$ is in years. Find the time when the two values are equal, to 3 significant figures, and state which investment is worth more in the long run.', tex: '', answerTex: 't = ' + sig(t, 3) + '\\text{ years}; \\quad V_1 \\text{ is larger in the long run}', difficulty: 3, calc: true, steps: [step('Set V₁ = V₂', P1 + 'e^{' + r1 + 't} = ' + P2 + 'e^{' + r2 + 't}'), step('Divide and take natural logs', 'e^{(' + r1 + ' - ' + r2 + ')t} = \\frac{' + P2 + '}{' + P1 + '} \\;\\Rightarrow\\; t = \\frac{\\ln(' + P2 + '/' + P1 + ')}{' + fmt(r1 - r2, 2) + '}'), step('Evaluate', 't = ' + sig(t, 3) + '\\text{ years}'), step('Compare the growth rates', r1 + ' > ' + r2 + ' \\text{, so } V_1 \\text{ grows faster and is larger in the long run}')] });
  },
});
})(typeof window !== 'undefined' ? window : globalThis);
