/* TMUA preparation: 320-question past-paper-style bank and fresh multiple-choice generator */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U;

function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function K(tex, display) {
  if (tex === undefined || tex === null || tex === '') return '';
  try { return root.katex ? root.katex.renderToString(String(tex), { displayMode: !!display, throwOnError: false, strict: 'ignore' }) : esc(tex); }
  catch (e) { return '<code class="tex-fallback">' + esc(tex) + '</code>'; }
}
function inline(text) {
  const parts = String(text === undefined || text === null ? '' : text).split('$');
  return parts.map((p, i) => (i % 2 ? K(p, false) : esc(p).replace(/\n/g, '<br>'))).join('');
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
function fracTex(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return String(n);
  return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
}
function piFrac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  if (n === 0) return '0';
  const sign = n < 0 ? '-' : '', a = Math.abs(n);
  if (d === 1) return sign + (a === 1 ? '\\pi' : a + '\\pi');
  return sign + '\\frac{' + (a === 1 ? '\\pi' : a + '\\pi') + '}{' + d + '}';
}
function term(coef, power, v) {
  v = v || 'x';
  if (!coef) return '';
  const sign = coef > 0 ? ' + ' : ' - ', a = Math.abs(coef);
  if (power === 0) return sign + a;
  return sign + (a === 1 ? '' : a) + (power === 1 ? v : v + '^{' + power + '}');
}
function factorTex(root) {
  if (root === 0) return 'x';
  return root > 0 ? '(x - ' + root + ')' : '(x + ' + (-root) + ')';
}
function sumVals(list) {
  let s = '';
  list.forEach((v, i) => { if (i === 0) s = String(v); else s += v >= 0 ? ' + ' + v : ' - ' + (-v); });
  return s;
}
function addVal(base, val) { return base + (val >= 0 ? ' + ' + val : ' - ' + (-val)); }
function quadTex(a, b, c) {
  const s = (a === 1 ? 'x^{2}' : a === -1 ? '-x^{2}' : a + 'x^{2}') + term(b, 1) + term(c, 0);
  return s;
}
function lineExpr(m, c) {
  return (m === 1 ? 'x' : m === -1 ? '-x' : m + 'x') + term(c, 0);
}
function substTerm(coef, k, power) {
  const t = term(coef, 1);
  if (!t) return '';
  return t.replace('x', power === 2 ? '(' + k + ')^{2}' : '(' + k + ')');
}
function numWrongs(correct, extras) {
  const seen = new Set([String(correct)]), out = [];
  const add = v => {
    if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return;
    const s = String(v); if (seen.has(s)) return; seen.add(s); out.push(s);
  };
  (extras || []).forEach(add);
  for (let d = 1; out.length < 6 && d < 40; d++) { add(correct + d); add(correct - d); }
  return out.slice(0, 4);
}
function build(topicId, def, r) {
  const correct = String(def.correct);
  const seen = new Set([correct]), wrongs = [];
  (def.wrongs || []).forEach(w => { const s = String(w); if (!seen.has(s)) { seen.add(s); wrongs.push(s); } });
  let d = 1;
  while (wrongs.length < 4) {
    const s = correct + ' ' + (d % 2 ? '+' : '-') + ' ' + Math.ceil(d / 2);
    if (!seen.has(s)) { seen.add(s); wrongs.push(s); }
    d++;
  }
  const opts = [{ tex: correct, ok: true }].concat(wrongs.slice(0, 4).map(tex => ({ tex, ok: false })));
  for (let i = opts.length - 1; i > 0; i--) { const j = r.int(0, i), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  return {
    topicId, prompt: def.prompt, tex: def.tex || '', options: opts.map(o => o.tex),
    answer: opts.findIndex(o => o.ok), steps: def.steps || [], difficulty: def.difficulty || 2,
  };
}
function isPrime(n) { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }

/* ---------- topic template libraries ---------- */

const polyTemplates = [
  function (r) {
    const a = r.int(-4, 4), b = r.int(-5, 5), c = r.int(-6, 6), k = r.nz(-3, 3);
    const rem = k * k * k + a * k * k + b * k + c;
    const poly = 'x^{3}' + term(a, 2) + term(b, 1) + term(c, 0);
    const div = factorTex(k);
    return {
      prompt: 'When $f(x) = ' + poly + '$ is divided by $' + div + '$, find the remainder.',
      tex: 'f(x) = ' + poly, correct: String(rem),
      wrongs: numWrongs(rem, [k * k * k + a * k * k + b * k, -rem, k * k * k + a * k + b]),
      steps: [
        { lead: 'Use the remainder theorem: the remainder is $f(k)$ for divisor $x - k$.', tex: div + ' \\Rightarrow \\text{remainder} = f(' + k + ')' },
        { lead: 'Substitute $x = ' + k + '$', tex: 'f(' + k + ') = (' + k + ')^{3}' + substTerm(a, k, 2) + substTerm(b, k, 1) + term(c, 0) + ' = ' + rem },
      ],
    };
  },
  function (r) {
    const a = r.int(-4, 4), k = r.int(-5, 5), rt = r.pick([1, 2, 3, -1, -2, -3]);
    const d = -(rt * rt * rt + a * rt * rt + k * rt);
    const poly = 'x^{3}' + term(a, 2) + term(k, 1) + ' + c';
    return {
      prompt: 'Given that $' + factorTex(rt) + '$ is a factor of $f(x) = ' + poly + '$, find the value of $c$.',
      tex: 'f(x) = ' + poly, correct: String(d),
      wrongs: numWrongs(d, [-d, rt * rt * rt + a * rt * rt + k * rt, d + rt]),
      steps: [
        { lead: 'The factor theorem says that $f(' + rt + ') = 0$.', tex: 'f(' + rt + ') = (' + rt + ')^{3}' + substTerm(a, rt, 2) + substTerm(k, rt, 1) + ' + c = 0' },
        { lead: 'Solve for $c$', tex: 'c = ' + d },
      ],
    };
  },
  function (r) {
    const n = r.int(4, 6), j = r.int(1, n - 1), p = r.int(1, 3), q = r.int(1, 3);
    const coeff = U.nCr(n, j) * Math.pow(p, n - j) * Math.pow(q, j);
    const prev = j > 0 ? U.nCr(n, j - 1) * Math.pow(p, n - j + 1) * Math.pow(q, j - 1) : null;
    const next = j < n ? U.nCr(n, j + 1) * Math.pow(p, n - j - 1) * Math.pow(q, j + 1) : null;
    return {
      prompt: 'Find the coefficient of $x^{' + j + '}$ in the expansion of $(' + p + ' + ' + q + 'x)^{' + n + '}$.',
      tex: '(' + p + ' + ' + q + 'x)^{' + n + '}', correct: String(coeff),
      wrongs: numWrongs(coeff, [prev, next, U.nCr(n, j) * p * q, -coeff]),
      steps: [
        { lead: 'The general term of $(a + bx)^{n}$ is $\\binom{n}{r}a^{n-r}(bx)^{r}$.', tex: '\\binom{' + n + '}{' + j + '} ' + p + '^{' + (n - j) + '} (' + q + 'x)^{' + j + '}' },
        { lead: 'Multiply out the coefficient', tex: U.nCr(n, j) + ' \\times ' + Math.pow(p, n - j) + ' \\times ' + Math.pow(q, j) + ' = ' + coeff },
      ],
    };
  },
  function (r) {
    const r1 = r.int(-3, 3), r2 = r.int(-3, 3), r3 = r.int(-4, 4);
    const s1 = r1 + r2 + r3, s2 = r1 * r2 + r1 * r3 + r2 * r3, s3 = r1 * r2 * r3;
    const poly = 'x^{3}' + term(-s1, 2) + term(s2, 1) + term(-s3, 0);
    return {
      prompt: 'The equation $' + poly + ' = 0$ has roots $\\alpha, \\beta, \\gamma$. Find $\\alpha + \\beta + \\gamma$.',
      tex: poly + ' = 0', correct: String(s1),
      wrongs: numWrongs(s1, [-s1, s3, s2, -s3]),
      steps: [
        { lead: 'For $ax^{3} + bx^{2} + cx + d = 0$, the sum of the roots is $-\\frac{b}{a}$.', tex: '\\alpha + \\beta + \\gamma = -\\frac{' + (-s1) + '}{1} = ' + s1 },
      ],
    };
  },
  function (r) {
    const a = r.int(1, 3), h = r.int(-3, 3), c = r.int(-5, 6);
    const poly = quadTex(a, -2 * a * h, c), m = c - a * h * h;
    return {
      prompt: 'Find the minimum value of $f(x) = ' + poly + '$.',
      tex: 'f(x) = ' + poly, correct: String(m),
      wrongs: numWrongs(m, [c, c + a * h * h, c - 2 * a * h * h, c - h * h]),
      steps: [
        { lead: 'Complete the square', tex: 'f(x) = ' + a + '(x ' + (h >= 0 ? '- ' + h : '+ ' + (-h)) + ')^{2} + ' + m },
        { lead: 'A square is never negative, so the minimum value is $' + m + '$ (at $x = ' + h + '$).', tex: 'f_{\\min} = ' + m },
      ],
    };
  },
];

const sequenceTemplates = [
  function (r) {
    const a = r.int(-6, 8), d = r.nz(-5, 5), n = r.int(7, 16), un = a + (n - 1) * d;
    return {
      prompt: 'An arithmetic sequence has first term $' + a + '$ and common difference $' + d + '$. Find the $' + n + '$th term.',
      tex: 'u_n = a + (n - 1)d', correct: String(un),
      wrongs: numWrongs(un, [a + n * d, un + d, un - d, -un]),
      steps: [
        { lead: 'Use $u_n = a + (n - 1)d$', tex: 'u_{' + n + '} = ' + a + ' + (' + n + ' - 1)(' + d + ') = ' + un },
      ],
    };
  },
  function (r) {
    const a = r.int(-5, 9), d = r.nz(-4, 4), n = r.pick([6, 8, 10, 12]);
    const S = (n / 2) * (2 * a + (n - 1) * d);
    return {
      prompt: 'An arithmetic sequence has first term $' + a + '$ and common difference $' + d + '$. Find the sum of the first $' + n + '$ terms.',
      tex: 'S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)', correct: String(S),
      wrongs: numWrongs(S, [n * a + (n - 1) * d, S - a, (n / 2) * a + (n - 1) * d, S + n]),
      steps: [
        { lead: 'Use $S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$', tex: 'S_{' + n + '} = \\frac{' + n + '}{2}\\left(2(' + a + ') + ' + (n - 1) + '(' + d + ')\\right) = ' + S },
      ],
    };
  },
  function (r) {
    const a = r.int(2, 5), ratio = r.pick([2, 3]), n = r.int(4, 5);
    const S = a * (Math.pow(ratio, n) - 1) / (ratio - 1);
    return {
      prompt: 'A geometric sequence has first term $' + a + '$ and common ratio $' + ratio + '$. Find the sum of the first $' + n + '$ terms.',
      tex: 'S_n = \\frac{a(r^{n} - 1)}{r - 1}', correct: String(S),
      wrongs: numWrongs(S, [a * Math.pow(ratio, n - 1), S - a, a * (Math.pow(ratio, n) - 1), a * Math.pow(ratio, n)]),
      steps: [
        { lead: 'Use $S_n = \\frac{a(r^{n} - 1)}{r - 1}$', tex: 'S_{' + n + '} = \\frac{' + a + '(' + ratio + '^{' + n + '} - 1)}{' + ratio + ' - 1} = ' + S },
      ],
    };
  },
  function (r) {
    const p = r.pick([2, 3]), q = r.int(-3, 3), a = r.int(-3, 3);
    const u2 = p * a + q, u3 = p * u2 + q, u4 = p * u3 + q;
    const line = (u, res) => p + '(' + u + ') ' + (q >= 0 ? '+ ' + q : '- ' + (-q)) + ' = ' + res;
    return {
      prompt: 'A sequence is defined by $u_{n+1} = ' + p + 'u_n ' + (q >= 0 ? '+ ' + q : '- ' + (-q)) + '$ with $u_1 = ' + a + '$. Find $u_4$.',
      tex: 'u_{n+1} = ' + p + 'u_n ' + (q >= 0 ? '+ ' + q : '- ' + (-q)) + ', \\quad u_1 = ' + a, correct: String(u4),
      wrongs: numWrongs(u4, [u3, p * a * 3 + q, p * p * p * a + q, u2]),
      steps: [
        { lead: 'Find $u_2$', tex: 'u_2 = ' + line(a, u2) },
        { lead: 'Find $u_3$', tex: 'u_3 = ' + line(u2, u3) },
        { lead: 'Find $u_4$', tex: 'u_4 = ' + line(u3, u4) },
      ],
    };
  },
  function (r) {
    const a = r.int(1, 10), d = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), m = r.int(3, 5), n = m + r.int(3, 5);
    const um = a + (m - 1) * d, un = a + (n - 1) * d;
    return {
      prompt: 'In an arithmetic sequence, $u_{' + m + '} = ' + um + '$ and $u_{' + n + '} = ' + un + '$. Find the common difference.',
      tex: 'u_{' + m + '} = ' + um + ', \\quad u_{' + n + '} = ' + un, correct: String(d),
      wrongs: numWrongs(d, [un - um, -d, d * (n - m), d + 1]),
      steps: [
        { lead: 'Subtract the two terms', tex: 'u_{' + n + '} - u_{' + m + '} = (' + n + ' - ' + m + ')d' },
        { lead: 'Solve for $d$', tex: 'd = \\frac{' + un + ' - (' + um + ')}{' + (n - m) + '} = ' + d },
      ],
    };
  },
];

const diffTemplates = [
  function (r) {
    const a = r.int(-4, 4), b = r.int(-5, 5), c = r.int(-5, 5), x0 = r.nz(-3, 3);
    const f = 'x^{3}' + term(a, 2) + term(b, 1) + term(c, 0);
    const g = 3 * x0 * x0 + 2 * a * x0 + b;
    return {
      prompt: 'The curve has equation $y = ' + f + '$. Find the gradient of the curve at the point where $x = ' + x0 + '$.',
      tex: 'y = ' + f, correct: String(g),
      wrongs: numWrongs(g, [x0 * x0 * x0 + a * x0 * x0 + b * x0 + c, 3 * x0 * x0 + a * x0 + b, 2 * x0 + a, -g]),
      steps: [
        { lead: 'Differentiate', tex: '\\frac{dy}{dx} = 3x^{2}' + term(2 * a, 1) + term(b, 0) },
        { lead: 'Substitute $x = ' + x0 + '$', tex: 'm = 3(' + x0 + ')^{2}' + substTerm(2 * a, x0, 1) + term(b, 0) + ' = ' + g },
      ],
    };
  },
  function (r) {
    const a = r.int(-4, 4), b = r.int(-4, 4);
    if (a === b) return null;
    const x0 = r.pick([-2, -1, 0, 1, 2, 3]);
    if (x0 + b === 0) return null;
    const num = b - a, den = (x0 + b) * (x0 + b);
    const f = '\\frac{x ' + (a >= 0 ? '+ ' + a : '- ' + (-a)) + '}{x ' + (b >= 0 ? '+ ' + b : '- ' + (-b)) + '}';
    return {
      prompt: 'Find the gradient of $y = ' + f + '$ at the point where $x = ' + x0 + '$.',
      tex: 'y = ' + f, correct: fracTex(num, den),
      wrongs: [fracTex(-num, den), fracTex(a - b, x0 + b), fracTex(num, x0 + b + 1), fracTex(2 * num, den), fracTex(a - b, x0 + b + 1)],
      steps: [
        { lead: 'Use the quotient rule with $u = x + ' + a + '$ and $v = x + ' + b + '$', tex: '\\frac{dy}{dx} = \\frac{v \\cdot 1 - u \\cdot 1}{v^{2}} = \\frac{' + num + '}{(x ' + (b >= 0 ? '+ ' + b : '- ' + (-b)) + ')^{2}}' },
        { lead: 'Substitute $x = ' + x0 + '$', tex: '\\frac{dy}{dx} = \\frac{' + num + '}{' + den + '} = ' + fracTex(num, den) },
      ],
    };
  },
  function (r) {
    const p = r.int(1, 4), f = 'x^{3} - ' + (3 * p * p) + 'x';
    return {
      prompt: 'The curve $y = ' + f + '$ has a local minimum. Find the $x$-coordinate of this minimum point.',
      tex: 'y = ' + f, correct: String(p),
      wrongs: numWrongs(p, [-p, 3 * p, 2 * p, p * p]),
      steps: [
        { lead: 'Set $\\frac{dy}{dx} = 0$', tex: '3x^{2} - ' + (3 * p * p) + ' = 0 \\Rightarrow x = \\pm ' + p },
        { lead: 'Use the second derivative $\\frac{d^{2}y}{dx^{2}} = 6x$. It is positive at $x = ' + p + '$, so this is the minimum.', tex: 'x = ' + p },
      ],
    };
  },
  function (r) {
    const a = r.int(1, 3), b = r.int(-4, 4), c = r.int(-4, 4), x0 = r.int(-2, 2);
    const f = (a === 1 ? '' : a) + 'x^{3}' + term(b, 2) + term(c, 1);
    const val = 6 * a * x0 + 2 * b;
    return {
      prompt: 'Find the value of the second derivative of $y = ' + f + '$ at $x = ' + x0 + '$.',
      tex: 'y = ' + f, correct: String(val),
      wrongs: numWrongs(val, [3 * a * x0 * x0 + 2 * b * x0 + c, 6 * a * x0, 2 * b, -val]),
      steps: [
        { lead: 'Differentiate twice', tex: '\\frac{dy}{dx} = ' + (3 * a) + 'x^{2}' + term(2 * b, 1) + term(c, 0) + ', \\quad \\frac{d^{2}y}{dx^{2}} = ' + (6 * a) + 'x' + term(2 * b, 0) },
        { lead: 'Substitute $x = ' + x0 + '$', tex: '\\frac{d^{2}y}{dx^{2}} = ' + (6 * a) + '(' + x0 + ')' + term(2 * b, 0) + ' = ' + val },
      ],
    };
  },
  function (r) {
    const p = r.int(1, 2), q = r.int(-3, 3), n = r.int(3, 4), x0 = r.int(-2, 2);
    const inner = p * x0 + q;
    if (inner === 0) return null;
    const g = n * p * Math.pow(inner, n - 1);
    const innerTex = p + 'x ' + (q >= 0 ? '+ ' + q : '- ' + (-q));
    return {
      prompt: 'Given $y = (' + innerTex + ')^{' + n + '}$, find $\\frac{dy}{dx}$ when $x = ' + x0 + '$.',
      tex: 'y = (' + innerTex + ')^{' + n + '}', correct: String(g),
      wrongs: numWrongs(g, [n * Math.pow(inner, n - 1), p * Math.pow(inner, n - 1), n * Math.pow(inner, n), -g]),
      steps: [
        { lead: 'Differentiate using the chain rule', tex: '\\frac{dy}{dx} = ' + n + '(' + innerTex + ')^{' + (n - 1) + '} \\times ' + p },
        { lead: 'Substitute $x = ' + x0 + '$', tex: '\\frac{dy}{dx} = ' + n + ' \\times ' + p + ' \\times (' + inner + ')^{' + (n - 1) + '} = ' + g },
      ],
    };
  },
];

const integrationTemplates = [
  function (r) {
    const a = r.pick([3, 6]), b = r.pick([-4, -2, 2, 4]), c = r.int(-4, 4), k = r.nz(-3, 3);
    const val = a * k * k * k / 3 + b * k * k / 2 + c * k;
    const f = a + 'x^{2}' + term(b, 1) + term(c, 0);
    return {
      prompt: 'Evaluate $\\int_{0}^{' + k + '} \\left(' + f + '\\right) dx$.',
      tex: '\\int_{0}^{' + k + '} \\left(' + f + '\\right) dx', correct: String(val),
      wrongs: numWrongs(val, [-val, a * k * k * k / 3 + b * k * k / 2, val + k, k * (a * k * k + b * k + c)]),
      steps: [
        { lead: 'Integrate term by term', tex: '\\left[\\frac{' + a + 'x^{3}}{3} + \\frac{' + b + 'x^{2}}{2} + ' + c + 'x\\right]_{0}^{' + k + '}' },
        { lead: 'Substitute the limits', tex: '= ' + sumVals([a * k * k * k / 3, b * k * k / 2, c * k]) + ' = ' + val },
      ],
    };
  },
  function (r) {
    const a = r.int(1, 4), k = r.pick([2, 3, 5]), b = r.int(1, 4), m = b * (k - 1);
    const ans = a + '\\ln ' + k + ' + ' + m;
    return {
      prompt: 'Evaluate $\\int_{1}^{' + k + '} \\left(\\frac{' + a + '}{x} + ' + b + '\\right) dx$.',
      tex: '\\int_{1}^{' + k + '} \\left(\\frac{' + a + '}{x} + ' + b + '\\right) dx', correct: ans,
      wrongs: [
        a + '\\ln ' + k + ' - ' + m, a + '\\ln ' + k + ' + ' + b,
        a + '\\ln ' + (k + 1) + ' + ' + m, (a * (k - 1)) + '\\ln ' + k + ' + ' + m,
        a + '\\ln ' + k + ' + ' + (b * k), '\\ln ' + k + ' + ' + m,
      ],
      steps: [
        { lead: 'Integrate each term', tex: '\\left[' + a + '\\ln x + ' + b + 'x\\right]_{1}^{' + k + '}' },
        { lead: 'Substitute the limits; $\\ln 1 = 0$', tex: '= ' + a + '\\ln ' + k + ' + ' + b + '(' + k + ' - 1) = ' + ans },
      ],
    };
  },
  function (r) {
    const k = r.int(2, 6), ans = fracTex(k * k * k, 3);
    return {
      prompt: 'Find the area of the region bounded by the curve $y = x^{2}$, the $x$-axis, and the lines $x = 0$ and $x = ' + k + '$.',
      tex: '\\int_{0}^{' + k + '} x^{2}\\,dx', correct: ans,
      wrongs: [fracTex(k * k, 2), fracTex(k * k * k * k, 4), String(k * k * k), fracTex(k * k, 3), String(k * k), fracTex(2 * k * k * k, 3)],
      steps: [
        { lead: 'Integrate', tex: '\\int_{0}^{' + k + '} x^{2}\\,dx = \\left[\\frac{x^{3}}{3}\\right]_{0}^{' + k + '}' },
        { lead: 'Substitute the limits', tex: '= \\frac{' + k + '^{3}}{3} = ' + ans },
      ],
    };
  },
  function (r) {
    const a = r.int(-3, 3), b = r.int(-4, 5);
    const f = x => x * x + a * x + b;
    const y0 = f(0), y1 = f(1), y2 = f(2), est = (1 / 2) * (y0 + 2 * y1 + y2);
    return {
      prompt: 'Use the trapezium rule with $h = 1$ to estimate $\\int_{0}^{2} f(x)\\,dx$ from the values in the table.',
      tex: '\\begin{array}{c|ccc} x & 0 & 1 & 2 \\\\ \\hline f(x) & ' + y0 + ' & ' + y1 + ' & ' + y2 + ' \\end{array}',
      correct: String(est),
      wrongs: numWrongs(est, [y0 + y1 + y2, (y0 + y1 + y2) / 2, 2 * (y0 + 2 * y1 + y2), est + 1]),
      steps: [
        { lead: 'Use $\\frac{h}{2}\\left[y_0 + y_n + 2(y_1 + \\dots)\\right]$ with $h = 1$', tex: '\\frac{1}{2}\\left[' + y0 + ' + ' + y2 + ' + 2(' + y1 + ')\\right]' },
        { lead: 'Calculate', tex: '= \\frac{1}{2}(' + (y0 + 2 * y1 + y2) + ') = ' + est },
      ],
    };
  },
  function (r) {
    const q = r.int(1, 2), num = Math.pow(q + 1, 3) - Math.pow(q, 3), ans = fracTex(num, 3);
    return {
      prompt: 'Evaluate $\\int_{0}^{1} (x + ' + q + ')^{2}\\,dx$.',
      tex: '\\int_{0}^{1} (x + ' + q + ')^{2}\\,dx', correct: ans,
      wrongs: [fracTex(Math.pow(q + 1, 3), 3), fracTex(num, 2), String(num), fracTex(2 * num, 3), fracTex(q + 1, 3)],
      steps: [
        { lead: 'Integrate using the chain rule in reverse', tex: '\\int (x + ' + q + ')^{2}\\,dx = \\frac{(x + ' + q + ')^{3}}{3}' },
        { lead: 'Substitute the limits', tex: '\\frac{' + (q + 1) + '^{3} - ' + q + '^{3}}{3} = ' + ans },
      ],
    };
  },
];

const TRIG_EXACT = [
  { expr: '\\sin 30^\\circ', ans: '\\frac{1}{2}', wrongs: ['\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{2}}{2}', '1', '\\frac{\\sqrt{3}}{3}'] },
  { expr: '\\cos 30^\\circ', ans: '\\frac{\\sqrt{3}}{2}', wrongs: ['\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{3}', '\\sqrt{3}'] },
  { expr: '\\sin 45^\\circ', ans: '\\frac{\\sqrt{2}}{2}', wrongs: ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\sqrt{2}', '1'] },
  { expr: '\\cos 45^\\circ', ans: '\\frac{\\sqrt{2}}{2}', wrongs: ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\sqrt{2}', '1'] },
  { expr: '\\tan 45^\\circ', ans: '1', wrongs: ['\\frac{1}{2}', '\\sqrt{3}', '\\frac{\\sqrt{3}}{3}', '0'] },
  { expr: '\\sin 60^\\circ', ans: '\\frac{\\sqrt{3}}{2}', wrongs: ['\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{3}', '\\sqrt{3}'] },
  { expr: '\\cos 60^\\circ', ans: '\\frac{1}{2}', wrongs: ['\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{2}}{2}', '1', '\\frac{1}{3}'] },
  { expr: '\\tan 30^\\circ', ans: '\\frac{\\sqrt{3}}{3}', wrongs: ['\\sqrt{3}', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '1'] },
  { expr: '\\cos 120^\\circ', ans: '-\\frac{1}{2}', wrongs: ['\\frac{1}{2}', '-\\frac{\\sqrt{3}}{2}', '-1', '-\\frac{\\sqrt{2}}{2}'] },
  { expr: '\\sin 150^\\circ', ans: '\\frac{1}{2}', wrongs: ['-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{3}}{2}', '1'] },
];
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];

const trigTemplates = [
  function (r) {
    const it = r.pick(TRIG_EXACT);
    return {
      prompt: 'What is the exact value of $' + it.expr + '$?',
      tex: it.expr, correct: it.ans, wrongs: it.wrongs.slice(),
      steps: [{ lead: 'Use the exact values for special angles', tex: it.expr + ' = ' + it.ans }],
    };
  },
  function (r) {
    const rad = r.int(2, 9), pair = r.pick([[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 6], [5, 6]]);
    const m = pair[0], d = pair[1], theta = piFrac(m, d), ans = piFrac(rad * m, d);
    return {
      prompt: 'A circle has radius $' + rad + '$ cm. A sector has angle $' + theta + '$ radians. Find the arc length of the sector, in cm.',
      tex: 'r = ' + rad + ', \\quad \\theta = ' + theta, correct: ans,
      wrongs: [piFrac(rad * m * 2, d), piFrac(rad * m, d * 2), piFrac(rad * rad * m, 2 * d), piFrac(rad * m * m, d), piFrac((rad + 1) * m, d)],
      steps: [{ lead: 'Use $s = r\\theta$', tex: 's = ' + rad + ' \\times ' + theta + ' = ' + ans }],
    };
  },
  function (r) {
    const tri = r.pick(TRIPLES), p = tri[0], o = tri[1], hyp = tri[2], askTan = r.int(0, 1) === 1;
    const correct = askTan ? fracTex(p, o) : fracTex(o, hyp);
    const wrongs = askTan
      ? [fracTex(o, p), fracTex(p, hyp), fracTex(hyp, p), fracTex(o, hyp), fracTex(p, o + 1)]
      : [fracTex(p, hyp), fracTex(hyp, o), fracTex(o, p), fracTex(p, o), fracTex(o, hyp + 1)];
    return {
      prompt: '$\\theta$ is an acute angle with $\\sin\\theta = ' + fracTex(p, hyp) + '$. Find $' + (askTan ? '\\tan\\theta' : '\\cos\\theta') + '$.',
      tex: '\\sin\\theta = ' + fracTex(p, hyp), correct, wrongs,
      steps: [
        { lead: 'Use $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$', tex: '\\cos\\theta = \\sqrt{1 - \\left(' + fracTex(p, hyp) + '\\right)^{2}} = ' + fracTex(o, hyp) },
        askTan
          ? { lead: 'Then $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$', tex: '\\tan\\theta = ' + fracTex(p, o) }
          : { lead: 'Take the positive root because $\\theta$ is acute', tex: '\\cos\\theta = ' + fracTex(o, hyp) },
      ],
    };
  },
  function (r) {
    const tri = r.pick(TRIPLES), p = tri[0], hyp = tri[2];
    const num = hyp * hyp - 2 * p * p, den = hyp * hyp, ans = fracTex(num, den);
    return {
      prompt: 'Given that $\\sin\\theta = ' + fracTex(p, hyp) + '$, find the exact value of $\\cos 2\\theta$.',
      tex: '\\cos 2\\theta = 1 - 2\\sin^{2}\\theta', correct: ans,
      wrongs: [fracTex(2 * p * p - hyp * hyp, den), fracTex(hyp * hyp - p * p, den), fracTex(num, hyp), fracTex(1 - 2 * p, hyp), fracTex(2 * p * p, den)],
      steps: [
        { lead: 'Use $\\cos 2\\theta = 1 - 2\\sin^{2}\\theta$', tex: '= 1 - 2 \\times ' + fracTex(p * p, den) },
        { lead: 'Combine over one denominator', tex: '\\cos 2\\theta = ' + ans },
      ],
    };
  },
  function (r) {
    const tri = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    const a = tri[0], b = tri[1], R = tri[2];
    return {
      prompt: 'Find the maximum value of $' + a + '\\sin x + ' + b + '\\cos x$ as $x$ varies.',
      tex: a + '\\sin x + ' + b + '\\cos x', correct: String(R),
      wrongs: numWrongs(R, [a + b, R * R, (a + b) / 2, R + 1, a * b]),
      steps: [
        { lead: 'Write the expression as $R\\sin(x + \\alpha)$ where $R = \\sqrt{a^{2} + b^{2}}$', tex: 'R = \\sqrt{' + a + '^{2} + ' + b + '^{2}} = ' + R },
        { lead: 'The maximum value is $R$', tex: '\\max = ' + R },
      ],
    };
  },
];

const inequalityTemplates = [
  function (r) {
    const a = r.int(1, 4), b = a + r.int(2, 5);
    return {
      prompt: 'Solve the inequality $' + factorTex(a) + factorTex(b) + ' < 0$.',
      tex: factorTex(a) + factorTex(b) + ' < 0', correct: a + ' < x < ' + b,
      wrongs: ['x < ' + a + ' \\text{ or } x > ' + b, a + ' \\le x \\le ' + b, 'x < ' + b, 'x > ' + a, '0 < x < ' + b],
      steps: [
        { lead: 'The critical values are the roots', tex: 'x = ' + a + ' \\quad \\text{and} \\quad x = ' + b },
        { lead: 'The parabola opens upwards, so it is below the $x$-axis between the roots', tex: a + ' < x < ' + b },
      ],
    };
  },
  function (r) {
    const a = r.int(-2, 4), b = r.int(1, 4), c = a - b, d = a + b;
    return {
      prompt: 'Solve the inequality $|x - ' + a + '| < ' + b + '$.',
      tex: '|x - ' + a + '| < ' + b, correct: c + ' < x < ' + d,
      wrongs: ['-' + b + ' < x < ' + b, a + ' < x < ' + b, 'x < ' + c + ' \\text{ or } x > ' + d, c + ' \\le x \\le ' + d, '0 < x < ' + b],
      steps: [
        { lead: 'Rewrite as a double inequality', tex: '-' + b + ' < x - ' + a + ' < ' + b },
        { lead: 'Add $' + a + '$ to every part', tex: c + ' < x < ' + d },
      ],
    };
  },
  function (r) {
    const a = r.int(-2, 3), b = a + r.int(2, 6), count = b - a + 1;
    return {
      prompt: 'How many integers $x$ satisfy the inequality $' + factorTex(a) + factorTex(b) + ' \\le 0$?',
      tex: factorTex(a) + factorTex(b) + ' \\le 0', correct: String(count),
      wrongs: numWrongs(count, [b - a, b - a + 2, count + 1, count - 2]),
      steps: [
        { lead: 'The product is at most zero between the roots, including the roots', tex: a + ' \\le x \\le ' + b },
        { lead: 'Count the integers from $' + a + '$ to $' + b + '$', tex: b + ' - ' + a + ' + 1 = ' + count },
      ],
    };
  },
  function (r) {
    const k = r.int(2, 6);
    return {
      prompt: 'Solve the inequality $x^{2} \\le ' + (k * k) + '$.',
      tex: 'x^{2} \\le ' + (k * k), correct: '-' + k + ' \\le x \\le ' + k,
      wrongs: ['-' + k + ' < x < ' + k, 'x \\le -' + k + ' \\text{ or } x \\ge ' + k, '0 \\le x \\le ' + k, '-' + k + ' \\le x \\le 0', 'x \\le ' + k],
      steps: [
        { lead: 'Take the square root of both sides', tex: '|x| \\le ' + k },
        { lead: 'Write as a double inequality', tex: '-' + k + ' \\le x \\le ' + k },
      ],
    };
  },
  function (r) {
    const a = r.int(1, 4), b = a + r.int(1, 4);
    return {
      prompt: 'Solve the inequality $\\frac{x - ' + a + '}{x - ' + b + '} \\ge 0$.',
      tex: '\\frac{x - ' + a + '}{x - ' + b + '} \\ge 0', correct: 'x \\le ' + a + ' \\text{ or } x > ' + b,
      wrongs: [a + ' \\le x < ' + b, 'x \\le ' + a + ' \\text{ or } x \\ge ' + b, a + ' \\le x \\le ' + b, 'x < ' + a + ' \\text{ or } x > ' + b, 'x \\le ' + a],
      steps: [
        { lead: 'The critical values are $x = ' + a + '$ and $x = ' + b + '$. The denominator cannot be zero.', tex: '(x - ' + a + ')(x - ' + b + ') \\ge 0, \\quad x \\ne ' + b },
        { lead: 'The quadratic is non-negative outside its roots; exclude $x = ' + b + '$', tex: 'x \\le ' + a + ' \\text{ or } x > ' + b },
      ],
    };
  },
];

const functionTemplates = [
  function (r) {
    const a = r.pick([2, 3]), b = r.int(-5, 5), t = r.int(-3, 4), k = a * t + b;
    const fx = a + 'x ' + (b >= 0 ? '+ ' + b : '- ' + (-b));
    return {
      prompt: 'The function is $f(x) = ' + fx + '$. Find $f^{-1}(' + k + ')$.',
      tex: 'f(x) = ' + fx, correct: String(t),
      wrongs: numWrongs(t, [a * k + b, -t, k - b, t + 1, k]),
      steps: [
        { lead: 'Let $y = f(x)$ and make $x$ the subject', tex: 'y = ' + fx + ' \\Rightarrow x = \\frac{y ' + (b >= 0 ? '- ' + b : '+ ' + (-b)) + '}{' + a + '}' },
        { lead: 'Substitute $y = ' + k + '$', tex: 'f^{-1}(' + k + ') = \\frac{' + k + ' ' + (b >= 0 ? '- ' + b : '+ ' + (-b)) + '}{' + a + '} = ' + t },
      ],
    };
  },
  function (r) {
    const h = r.int(-3, 3), c = r.int(-4, 8), poly = quadTex(1, -2 * h, c), m = c - h * h;
    return {
      prompt: 'The function is $f(x) = ' + poly + '$ for all real $x$. Find the minimum value of $f(x)$.',
      tex: 'f(x) = ' + poly, correct: String(m),
      wrongs: numWrongs(m, [c, c + h * h, m + 2, -m]),
      steps: [
        { lead: 'Complete the square', tex: 'f(x) = (x ' + (h >= 0 ? '- ' + h : '+ ' + (-h)) + ')^{2} + ' + m },
        { lead: 'The square is at least zero', tex: 'f(x) \\ge ' + m },
      ],
    };
  },
  function (r) {
    const s = r.int(1, 5), root = 2 * s, c = s * s;
    return {
      prompt: 'The equation $x^{2} + kx + ' + c + ' = 0$ has exactly one real root, where $k$ is a positive constant. Find $k$.',
      tex: 'x^{2} + kx + ' + c + ' = 0', correct: String(root),
      wrongs: numWrongs(root, [c, s, root * 2, -root, 2 * c]),
      steps: [
        { lead: 'A repeated root means the discriminant is zero', tex: 'k^{2} - 4(' + c + ') = 0 \\Rightarrow k^{2} = ' + (4 * c) },
        { lead: 'Take the positive root', tex: 'k = ' + root },
      ],
    };
  },
  function (r) {
    const x0 = r.int(-3, 4), y0 = r.int(-3, 4), a = r.nz(-3, 3), b = r.nz(-3, 3);
    const nx = x0 + a, ny = y0 + b;
    const inside = a >= 0 ? 'x - ' + a : 'x + ' + (-a), outside = b >= 0 ? '+ ' + b : '- ' + (-b);
    return {
      prompt: 'The graph $y = f(x)$ passes through the point $(' + x0 + ', ' + y0 + ')$. Find the image of this point on the graph $y = f(' + inside + ') ' + outside + '$.',
      tex: 'y = f(' + inside + ') ' + outside, correct: '(' + nx + ', ' + ny + ')',
      wrongs: ['(' + (x0 - a) + ', ' + ny + ')', '(' + nx + ', ' + (y0 - b) + ')', '(' + (x0 - a) + ', ' + (y0 - b) + ')', '(' + (x0 + b) + ', ' + (y0 + a) + ')', '(' + (x0 + 2 * a) + ', ' + ny + ')'],
      steps: [
        { lead: 'Inside the bracket, replace $x$ by $x - a$, so the graph shifts by $+a$ in $x$.', tex: 'x\\text{-coordinate}: ' + addVal(String(x0), a) + ' = ' + nx },
        { lead: 'Outside the bracket, add $b$ to the $y$-coordinate', tex: 'y\\text{-coordinate}: ' + addVal(String(y0), b) + ' = ' + ny },
      ],
    };
  },
  function (r) {
    const a = r.int(-3, 3), b = r.int(1, 5), k = r.int(-3, 3);
    const gk = k * k - b, val = 2 * gk + a;
    const at = a >= 0 ? '+ ' + a : '- ' + (-a);
    return {
      prompt: 'The functions are $f(x) = 2x ' + at + '$ and $g(x) = x^{2} - ' + b + '$. Find $f(g(' + k + '))$.',
      tex: 'f(x) = 2x ' + at + ', \\quad g(x) = x^{2} - ' + b, correct: String(val),
      wrongs: numWrongs(val, [gk, 2 * k + a, k * k + b, 2 * gk, val - 2 * a]),
      steps: [
        { lead: 'First find $g(' + k + ')$', tex: 'g(' + k + ') = (' + k + ')^{2} - ' + b + ' = ' + gk },
        { lead: 'Substitute into $f$', tex: 'f(' + gk + ') = 2(' + gk + ') ' + at + ' = ' + val },
      ],
    };
  },
];

const expLogTemplates = [
  function (r) {
    const base = r.pick([2, 3, 5]), k = r.int(2, 5), val = Math.pow(base, k);
    return {
      prompt: 'Solve $' + base + '^{x} = ' + val + '$.',
      tex: base + '^{x} = ' + val, correct: String(k),
      wrongs: numWrongs(k, [k + 1, k - 1, val / base, base * k, -k]),
      steps: [
        { lead: 'Write the right-hand side as a power of ' + base, tex: val + ' = ' + base + '^{' + k + '}' },
        { lead: 'Equate the powers', tex: 'x = ' + k },
      ],
    };
  },
  function (r) {
    const c = r.int(1, 6);
    return {
      prompt: 'Solve $\\log_2(x + ' + c + ') - \\log_2 x = 1$.',
      tex: '\\log_2(x + ' + c + ') - \\log_2 x = 1', correct: String(c),
      wrongs: numWrongs(c, [2 * c, c + 1, c - 1, -c, 2 * c + 1]),
      steps: [
        { lead: 'Combine the logarithms', tex: '\\log_2\\left(\\frac{x + ' + c + '}{x}\\right) = 1' },
        { lead: 'Rewrite in exponential form and solve', tex: '\\frac{x + ' + c + '}{x} = 2 \\Rightarrow x = ' + c },
      ],
    };
  },
  function (r) {
    const base = r.pick([2, 3]), e = r.int(1, 4), n = r.pick([2, 4, 5]), M = n * Math.pow(base, e);
    return {
      prompt: 'Evaluate $\\log_{' + base + '} ' + M + ' - \\log_{' + base + '} ' + n + '$.',
      tex: '\\log_{' + base + '} ' + M + ' - \\log_{' + base + '} ' + n, correct: String(e),
      wrongs: numWrongs(e, [M - n, e + 1, e - 1, Math.pow(base, e), -e]),
      steps: [
        { lead: 'Use $\\log a - \\log b = \\log\\frac{a}{b}$', tex: '\\log_{' + base + '}\\left(\\frac{' + M + '}{' + n + '}\\right) = \\log_{' + base + '} ' + Math.pow(base, e) },
        { lead: 'Evaluate the logarithm', tex: '= ' + e },
      ],
    };
  },
  function (r) {
    const A = r.pick([100, 200, 300, 500]), t = r.int(2, 4), val = A * Math.pow(2, t);
    return {
      prompt: 'The number of bacteria in a dish is modelled by $N = ' + A + ' \\times 2^{t}$, where $t$ is the time in hours. Find $N$ when $t = ' + t + '$.',
      tex: 'N = ' + A + ' \\times 2^{t}', correct: String(val),
      wrongs: numWrongs(val, [A * t, A * 2 * t, A * t * t, A * Math.pow(2, t - 1), A + 2 * t]),
      steps: [
        { lead: 'Substitute $t = ' + t + '$', tex: 'N = ' + A + ' \\times 2^{' + t + '} = ' + A + ' \\times ' + Math.pow(2, t) + ' = ' + val },
      ],
    };
  },
  function (r) {
    const n = r.int(3, 7), k = n * (n - 1);
    return {
      prompt: 'Solve $\\ln x + \\ln(x - 1) = \\ln ' + k + '$, given that $x > 1$.',
      tex: '\\ln x + \\ln(x - 1) = \\ln ' + k, correct: String(n),
      wrongs: numWrongs(n, [-n, n + 1, n - 1, k - n, 2 * n]),
      steps: [
        { lead: 'Combine the logarithms', tex: '\\ln\\left(x(x - 1)\\right) = \\ln ' + k + ' \\Rightarrow x^{2} - x - ' + k + ' = 0' },
        { lead: 'Factorise and use $x > 1$', tex: '(x - ' + n + ')(x + ' + (n - 1) + ') = 0 \\Rightarrow x = ' + n },
      ],
    };
  },
];

const coordTemplates = [
  function (r) {
    const tri = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    const dx0 = tri[0], dy0 = tri[1], hyp = tri[2];
    const sx = r.pick([-1, 1]), sy = r.pick([-1, 1]), x1 = r.int(-4, 4), y1 = r.int(-4, 4);
    const x2 = x1 + sx * dx0, y2 = y1 + sy * dy0;
    return {
      prompt: 'Find the distance between the points $(' + x1 + ', ' + y1 + ')$ and $(' + x2 + ', ' + y2 + ')$.',
      tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')', correct: String(hyp),
      wrongs: numWrongs(hyp, [dx0 + dy0, hyp + 1, hyp - 1, Math.abs(dx0 - dy0), dx0 * dy0]),
      steps: [
        { lead: 'Use $d = \\sqrt{(x_2 - x_1)^{2} + (y_2 - y_1)^{2}}$', tex: 'd = \\sqrt{(' + (x2 - x1) + ')^{2} + (' + (y2 - y1) + ')^{2}}' },
        { lead: 'Calculate', tex: 'd = \\sqrt{' + (dx0 * dx0) + ' + ' + (dy0 * dy0) + '} = ' + hyp },
      ],
    };
  },
  function (r) {
    const c0 = r.int(-4, 4), x1 = r.pick([-4, -2, 2, 4]), y1 = r.int(-4, 6), b = y1 + x1 / 2;
    return {
      prompt: 'The line $L$ has equation $y = 2x ' + (c0 >= 0 ? '+ ' + c0 : '- ' + (-c0)) + '$. A line perpendicular to $L$ passes through the point $(' + x1 + ', ' + y1 + ')$. Find the $y$-intercept of this perpendicular line.',
      tex: 'L: y = 2x ' + (c0 >= 0 ? '+ ' + c0 : '- ' + (-c0)), correct: String(b),
      wrongs: numWrongs(b, [y1 - 2 * x1, y1 + 2 * x1, y1 - x1 / 2, -b, c0]),
      steps: [
        { lead: 'The gradient of $L$ is 2, so the perpendicular gradient is $-\\frac{1}{2}$.', tex: 'm_{\\perp} = -\\frac{1}{2}' },
        { lead: 'Use $y - y_1 = m(x - x_1)$ and find the intercept', tex: 'y = -\\frac{1}{2}(x ' + (x1 >= 0 ? '- ' + x1 : '+ ' + (-x1)) + ') ' + (y1 >= 0 ? '+ ' + y1 : '- ' + (-y1)) + ' \\Rightarrow y = -\\frac{1}{2}x ' + (b >= 0 ? '+ ' + b : '- ' + (-b)) },
      ],
    };
  },
  function (r) {
    const x1 = r.int(-5, 5), y1 = r.int(-5, 5), x2 = x1 + 2 * r.int(1, 4), y2 = y1 + 2 * r.int(-4, 4);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return {
      prompt: 'Find the midpoint of the line segment joining $(' + x1 + ', ' + y1 + ')$ and $(' + x2 + ', ' + y2 + ')$.',
      tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')', correct: '(' + mx + ', ' + my + ')',
      wrongs: ['(' + (x1 + x2) + ', ' + (y1 + y2) + ')', '(' + my + ', ' + mx + ')', '(' + (mx + 1) + ', ' + my + ')', '(' + mx + ', ' + (my - 1) + ')', '(' + (-mx) + ', ' + my + ')'],
      steps: [
        { lead: 'The midpoint is the average of the coordinates', tex: '\\left(\\frac{' + x1 + ' + ' + x2 + '}{2}, \\frac{' + y1 + ' + ' + y2 + '}{2}\\right)' },
        { lead: 'Simplify', tex: '(' + mx + ', ' + my + ')' },
      ],
    };
  },
  function (r) {
    const p = r.int(-4, 4), q = r.int(-4, 4), rad = r.int(2, 6);
    const D = -2 * p, E = -2 * q, C = p * p + q * q - rad * rad;
    const eq = 'x^{2} + y^{2}' + term(D, 1, 'x') + term(E, 1, 'y') + term(C, 0) + ' = 0';
    return {
      prompt: 'Find the radius of the circle with equation $' + eq + '$.',
      tex: eq, correct: String(rad),
      wrongs: numWrongs(rad, [rad * rad, 2 * rad, p * p + q * q - C, Math.abs(C), rad + 1]),
      steps: [
        { lead: 'Complete the square in $x$ and $y$', tex: '(x ' + (p >= 0 ? '- ' + p : '+ ' + (-p)) + ')^{2} + (y ' + (q >= 0 ? '- ' + q : '+ ' + (-q)) + ')^{2} = ' + (rad * rad) },
        { lead: 'Read off the radius', tex: 'r = \\sqrt{' + (rad * rad) + '} = ' + rad },
      ],
    };
  },
  function (r) {
    const m1 = r.pick([-3, -2, -1, 1, 2, 3]);
    let m2 = r.pick([-3, -2, -1, 1, 2, 3]);
    if (m2 === m1) m2 = -m1;
    const x0 = r.int(-4, 4), c1 = r.int(-6, 6), c2 = (m1 - m2) * x0 + c1;
    return {
      prompt: 'The lines $y = ' + lineExpr(m1, c1) + '$ and $y = ' + lineExpr(m2, c2) + '$ intersect. Find the $x$-coordinate of the point of intersection.',
      tex: 'y = ' + lineExpr(m1, c1) + ', \\quad y = ' + lineExpr(m2, c2), correct: String(x0),
      wrongs: numWrongs(x0, [-x0, x0 + 1, x0 - 1, c2 - c1, c1 - c2]),
      steps: [
        { lead: 'Set the two expressions for $y$ equal', tex: lineExpr(m1, c1) + ' = ' + lineExpr(m2, c2) },
        { lead: 'Solve for $x$', tex: '(' + m1 + ' - ' + m2 + ')x = ' + c2 + ' - ' + c1 + ' \\Rightarrow x = ' + x0 },
      ],
    };
  },
];

const geometryTemplates = [
  function (r) {
    const b = r.int(4, 16), h = r.int(3, 12), area = b * h / 2;
    return {
      prompt: 'A triangle has base $' + b + '$ cm and perpendicular height $' + h + '$ cm. Find its area in cm$^{2}$.',
      tex: 'b = ' + b + ', \\quad h = ' + h, correct: String(area),
      wrongs: numWrongs(area, [b * h, b + h, area + b, 2 * (b + h)]),
      steps: [{ lead: 'Use area $= \\frac{1}{2} \\times \\text{base} \\times \\text{height}$', tex: '\\frac{1}{2} \\times ' + b + ' \\times ' + h + ' = ' + area }],
    };
  },
  function (r) {
    const rad = r.int(2, 10), ans = rad * rad + '\\pi';
    return {
      prompt: 'A circle has radius $' + rad + '$ cm. Find its area in terms of $\\pi$.',
      tex: 'r = ' + rad, correct: ans,
      wrongs: [2 * rad + '\\pi', rad + '\\pi', '\\frac{' + rad * rad + '\\pi}{2}', 2 * rad * rad + '\\pi', '\\frac{' + rad + '\\pi}{2}'],
      steps: [{ lead: 'Use $A = \\pi r^{2}$', tex: 'A = \\pi \\times ' + rad + '^{2} = ' + ans }],
    };
  },
  function (r) {
    const a = r.int(2, 6), s = r.int(2, 4), b = r.int(2, 6), big = b * s;
    return {
      prompt: 'Two triangles are similar. The first has sides $' + a + '$ cm and $' + b + '$ cm. The corresponding side to $' + a + '$ cm on the second triangle is $' + (a * s) + '$ cm. Find the corresponding side to $' + b + '$ cm.',
      tex: '\\text{scale factor} = ' + s, correct: String(big),
      wrongs: numWrongs(big, [b + s, b + (a * s - a), big - a, big + s]),
      steps: [
        { lead: 'The scale factor is $\\frac{' + (a * s) + '}{' + a + '} = ' + s + '$', tex: 'k = ' + s },
        { lead: 'Multiply the corresponding side by the scale factor', tex: b + ' \\times ' + s + ' = ' + big },
      ],
    };
  },
  function (r) {
    const ratio = r.pick([[1, 2, 3], [1, 3, 5], [2, 3, 4], [3, 4, 5], [1, 4, 4], [2, 2, 5]]);
    const p = ratio[0], q = ratio[1], t = ratio[2], sum = p + q + t;
    if (180 % sum !== 0) return null;
    const unit = 180 / sum, biggest = Math.max(p, q, t), largest = biggest * unit;
    return {
      prompt: 'The angles of a triangle are in the ratio $' + p + ' : ' + q + ' : ' + t + '$. Find the largest angle in degrees.',
      tex: p + ' : ' + q + ' : ' + t, correct: String(largest),
      wrongs: numWrongs(largest, [largest - unit, largest + unit, 180 - largest, unit]),
      steps: [
        { lead: 'The angles add to $180^\\circ$, and there are $' + sum + '$ parts', tex: '1 \\text{ part} = \\frac{180^\\circ}{' + sum + '} = ' + unit + '^\\circ' },
        { lead: 'Multiply the largest ratio part by one part', tex: biggest + ' \\times ' + unit + '^\\circ = ' + largest + '^\\circ' },
      ],
    };
  },
  function (r) {
    const rad = r.int(2, 10), deg = r.pick([90, 180, 270]), ans = piFrac(rad * rad * deg, 360);
    return {
      prompt: 'A sector of a circle has radius $' + rad + '$ cm and angle $' + deg + '^\\circ$. Find its area in terms of $\\pi$.',
      tex: 'r = ' + rad + ', \\quad \\theta = ' + deg + '^\\circ', correct: ans,
      wrongs: [piFrac(rad * rad * deg, 180), piFrac(rad * deg, 360), piFrac(rad * rad * deg, 720), piFrac(2 * rad * rad * deg, 360), piFrac(rad * rad * deg, 90)],
      steps: [{ lead: 'Use area $= \\frac{\\theta}{360} \\times \\pi r^{2}$', tex: '\\frac{' + deg + '}{360} \\times \\pi \\times ' + rad + '^{2} = ' + ans }],
    };
  },
];

const numberTemplates = [
  function (r) {
    const n = r.int(4, 12), a = r.int(-4, 4), b = r.int(-5, 5), d = r.pick([5, 6, 7, 9, 11]);
    const N = n * n * n + a * n + b, rem = ((N % d) + d) % d, q = (N - rem) / d;
    const f = n + '^{3}' + term(a, 1) + term(b, 0);
    return {
      prompt: 'Find the remainder when $' + f + '$ is divided by $' + d + '$.',
      tex: f + ' \\div ' + d, correct: String(rem),
      wrongs: [String((rem + 1) % d), String((rem + 2) % d), String((rem + 3) % d), String((rem + 4) % d)],
      steps: [
        { lead: 'Substitute $n = ' + n + '$', tex: f + ' = ' + N },
        { lead: 'Write as a multiple of $' + d + '$ plus a remainder', tex: N + ' = ' + d + ' \\times ' + q + ' + ' + rem + ' \\Rightarrow \\text{remainder} = ' + rem },
      ],
    };
  },
  function (r) {
    const p = r.int(2, 8), q = r.int(2, 8);
    if (p === q) return null;
    const g = gcd(p, q), l = p * q / g;
    return {
      prompt: 'Find the lowest common multiple of $' + p + '$ and $' + q + '$.',
      tex: '\\operatorname{lcm}(' + p + ', ' + q + ')', correct: String(l),
      wrongs: numWrongs(l, [p * q, g, p + q, l + g, p * g]),
      steps: [
        { lead: 'The highest common factor is $' + g + '$.', tex: '\\operatorname{hcf}(' + p + ', ' + q + ') = ' + g },
        { lead: 'Use $\\operatorname{lcm}(a,b) = \\frac{ab}{\\operatorname{hcf}(a,b)}$', tex: '\\frac{' + p + ' \\times ' + q + '}{' + g + '} = ' + l },
      ],
    };
  },
  function (r) {
    const p = r.pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
    const wrongs = [];
    for (let v = p - 5; v <= p + 8 && wrongs.length < 4; v++) if (v > 1 && v !== p && !isPrime(v)) wrongs.push(String(v));
    return {
      prompt: 'Which of the following is a prime number?',
      correct: String(p), wrongs,
      steps: [{ lead: 'A prime number has exactly two factors: 1 and itself.', tex: p + ' \\text{ is prime}' }],
    };
  },
  function (r) {
    const n = r.pick([12, 18, 24, 28, 36, 40, 42, 45, 48, 54, 56, 60, 63, 72, 75, 80, 84, 90, 96, 100]);
    let c = 0;
    for (let i = 1; i <= n; i++) if (n % i === 0) c++;
    return {
      prompt: 'How many positive factors (divisors) does $' + n + '$ have?',
      tex: n, correct: String(c),
      wrongs: numWrongs(c, [c + 1, c - 1, n / 2, 2, c + 2]),
      steps: [{ lead: 'List the factor pairs of $' + n + '$.', tex: '\\text{Number of factors} = ' + c }],
    };
  },
  function () {
    return {
      prompt: 'For any integer $n$, the product $n(n+1)(n+2)$ is always divisible by which number?',
      tex: 'n(n+1)(n+2)', correct: '6', wrongs: ['2', '3', '4', '5'],
      steps: [
        { lead: 'The product contains three consecutive integers, so one is a multiple of 3 and at least one is even.', tex: '3 \\text{ and } 2 \\mid n(n+1)(n+2)' },
        { lead: 'Since 2 and 3 are coprime, the product is divisible by 6. It is not always divisible by 4 (for example $n = 1$ gives 6).', tex: 'n(n+1)(n+2) \\equiv 0 \\pmod{6}' },
      ],
    };
  },
];

const logicTemplates = [
  function () {
    return {
      prompt: 'What is the negation of the statement "All students study maths"?',
      correct: '\\text{Some students do not study maths}',
      wrongs: ['\\text{No students study maths}', '\\text{All students do not study maths}', '\\text{Some students study maths}', '\\text{No student fails to study maths}'],
      steps: [{ lead: 'The negation of "all $A$ are $B$" is "some $A$ are not $B$".', tex: '\\neg(\\forall x)\\, \\Rightarrow (\\exists x)\\,\\neg' }],
    };
  },
  function () {
    return {
      prompt: 'Consider the statement "If $x > 3$, then $x > 1$." Which statement is its converse?',
      correct: '\\text{If } x > 1 \\text{ then } x > 3',
      wrongs: ['\\text{If } x \\le 3 \\text{ then } x \\le 1', '\\text{If } x \\le 1 \\text{ then } x \\le 3', '\\text{If } x < 3 \\text{ then } x < 1', '\\text{If } x > 1 \\text{ then } x \\ge 3'],
      steps: [{ lead: 'The converse swaps the hypothesis and the conclusion.', tex: 'P \\Rightarrow Q \\quad \\rightsquigarrow \\quad Q \\Rightarrow P' }],
    };
  },
  function () {
    return {
      prompt: 'The statement is "If $n$ is even, then $n^{2}$ is even." Which statement is its contrapositive?',
      correct: '\\text{If } n^{2} \\text{ is odd then } n \\text{ is odd}',
      wrongs: ['\\text{If } n^{2} \\text{ is even then } n \\text{ is even}', '\\text{If } n \\text{ is odd then } n^{2} \\text{ is odd}', '\\text{If } n \\text{ is even then } n^{2} \\text{ is odd}', '\\text{If } n^{2} \\text{ is odd then } n \\text{ is even}'],
      steps: [{ lead: 'The contrapositive is "if not $Q$, then not $P$". It has the same truth value as the original.', tex: 'P \\Rightarrow Q \\quad \\equiv \\quad \\neg Q \\Rightarrow \\neg P' }],
    };
  },
  function () {
    return {
      prompt: 'What is the negation of the statement "there exists a real number $x$ such that $f(x) = 0$"?',
      correct: '\\text{For all real } x,\\ f(x) \\ne 0',
      wrongs: ['\\text{For all real } x,\\ f(x) = 0', '\\text{There exists } x \\text{ with } f(x) \\ne 0', '\\text{There is no real } x \\text{ with } f(x) = 0', '\\text{For all real } x,\\ f(x) > 0'],
      steps: [{ lead: 'The negation of "there exists $x$ with $P(x)$" is "for all $x$, not $P(x)$".', tex: '\\neg(\\exists x)\\,P(x) \\equiv (\\forall x)\\,\\neg P(x)' }],
    };
  },
  function () {
    return {
      prompt: 'The statement "$x$ is even" is which condition for the statement "$x$ is divisible by 6"?',
      correct: '\\text{Necessary but not sufficient}',
      wrongs: ['\\text{Sufficient but not necessary}', '\\text{Necessary and sufficient}', '\\text{Neither necessary nor sufficient}', '\\text{Sufficient and sometimes necessary}'],
      steps: [
        { lead: 'Divisible by 6 implies even, so "even" is necessary.', tex: '6 \\mid x \\Rightarrow 2 \\mid x' },
        { lead: 'Even does not imply divisible by 6 (for example $x = 4$), so it is not sufficient.', tex: '2 \\mid x \\not\\Rightarrow 6 \\mid x' },
      ],
    };
  },
  function () {
    return {
      prompt: 'What is the negation of the statement "Every prime number is odd"?',
      correct: '\\text{There is a prime number that is not odd}',
      wrongs: ['\\text{Every prime number is even}', '\\text{No prime number is odd}', '\\text{There is an odd prime number}', '\\text{Every odd number is prime}'],
      steps: [{ lead: 'To disprove "every prime is odd", you only need one counterexample: an even prime. The number 2 is prime and even.', tex: '\\neg(\\forall p)\\,\\text{odd}(p) \\equiv (\\exists p)\\,\\neg\\text{odd}(p)' }],
    };
  },
  function () {
    return {
      prompt: 'If $n$ is a multiple of 12, which statement must be true?',
      correct: 'n \\text{ is divisible by 3 and by 4}',
      wrongs: ['n \\text{ is divisible by 8}', 'n \\text{ is a square number}', 'n \\text{ is divisible by 5}', 'n \\text{ is odd}'],
      steps: [{ lead: '$12 = 3 \\times 4$ and 3 and 4 are coprime, so any multiple of 12 is divisible by both 3 and 4.', tex: '12 \\mid n \\Rightarrow 3 \\mid n \\text{ and } 4 \\mid n' }],
    };
  },
  function () {
    return {
      prompt: 'All mathematicians like puzzles. Asha likes puzzles. Which conclusion follows?',
      correct: '\\text{Nothing certain about whether Asha is a mathematician}',
      wrongs: ['\\text{Asha is a mathematician}', '\\text{Asha is not a mathematician}', '\\text{All people who like puzzles are mathematicians}', '\\text{Asha dislikes logic}'],
      steps: [{ lead: '"All $M$ are $P$" does not allow you to conclude "$P$ therefore $M$". This is the fallacy of affirming the consequent.', tex: '(\\forall x)(M(x) \\Rightarrow P(x)),\\ P(\\text{Asha}) \\not\\Rightarrow M(\\text{Asha})' }],
    };
  },
];

const optTemplates = [
  function (r) {
    const m = r.int(5, 15), P = 4 * m;
    return {
      prompt: 'A rectangle has perimeter $' + P + '$ cm. Find the largest possible area of the rectangle in cm$^{2}$.',
      tex: '2(l + w) = ' + P, correct: String(m * m),
      wrongs: numWrongs(m * m, [4 * m * m, P, m, m * m + 2 * m]),
      steps: [
        { lead: 'For a fixed perimeter, the area is largest when the rectangle is a square.', tex: '\\text{side} = \\frac{' + P + '}{4} = ' + m },
        { lead: 'Square the side length', tex: 'A = ' + m + '^{2} = ' + (m * m) },
      ],
    };
  },
  function (r) {
    const s = r.int(2, 6), k = s * s, val = 2 * s;
    return {
      prompt: 'For $x > 0$, find the minimum value of $x + \\frac{' + k + '}{x}$.',
      tex: 'f(x) = x + \\frac{' + k + '}{x}', correct: String(val),
      wrongs: numWrongs(val, [s, k, 4 * s, val + 1, 3 * s]),
      steps: [
        { lead: 'Differentiate and set the derivative to zero', tex: 'f\'(x) = 1 - \\frac{' + k + '}{x^{2}} = 0 \\Rightarrow x = ' + s },
        { lead: 'Substitute back', tex: 'f(' + s + ') = ' + s + ' + \\frac{' + k + '}{' + s + '} = ' + val },
      ],
    };
  },
  function (r) {
    const c = r.int(2, 5), x0 = r.int(2, 4), val = 3 * x0 * x0 * c;
    return {
      prompt: 'Given that $y = x^{3}$ and $\\frac{dx}{dt} = ' + c + '$, find $\\frac{dy}{dt}$ when $x = ' + x0 + '$.',
      tex: 'y = x^{3}, \\quad \\frac{dx}{dt} = ' + c, correct: String(val),
      wrongs: numWrongs(val, [3 * x0 * c, x0 * x0 * x0 * c, 2 * x0 * c, 3 * x0 * x0]),
      steps: [
        { lead: 'Use the chain rule', tex: '\\frac{dy}{dt} = \\frac{dy}{dx} \\times \\frac{dx}{dt} = 3x^{2} \\times ' + c },
        { lead: 'Substitute $x = ' + x0 + '$', tex: '= 3(' + x0 + ')^{2} \\times ' + c + ' = ' + val },
      ],
    };
  },
  function (r) {
    const a = r.int(-3, 3), c = r.int(-4, 4), k = r.int(1, 4), val = k * k + a * k + c;
    const at = a >= 0 ? '+ ' + a : '- ' + (-a), ax = a >= 0 ? '+ ' + a + 'x' : '- ' + (-a) + 'x';
    return {
      prompt: 'A curve satisfies $\\frac{dy}{dx} = 2x ' + at + '$ and passes through $(0, ' + c + ')$. Find $y$ when $x = ' + k + '$.',
      tex: '\\frac{dy}{dx} = 2x ' + at + ', \\quad y(0) = ' + c, correct: String(val),
      wrongs: numWrongs(val, [2 * k + a, k * k + a + c, val + c, 2 * k * k + a * k + c]),
      steps: [
        { lead: 'Integrate', tex: 'y = x^{2} ' + ax + ' + ' + c },
        { lead: 'Substitute $x = ' + k + '$', tex: 'y = ' + (k * k) + ' ' + (a >= 0 ? '+ ' + a * k : '- ' + (-a * k)) + ' + ' + c + ' = ' + val },
      ],
    };
  },
  function (r) {
    const p = r.int(2, 4), val = 2 * p * p * p;
    return {
      prompt: 'Find the local maximum value of $f(x) = x^{3} - ' + (3 * p * p) + 'x$.',
      tex: 'f(x) = x^{3} - ' + (3 * p * p) + 'x', correct: String(val),
      wrongs: numWrongs(val, [-val, p * p * p, 3 * p * p * p, -p * p * p]),
      steps: [
        { lead: 'Set $f\'(x) = 0$', tex: '3x^{2} - ' + (3 * p * p) + ' = 0 \\Rightarrow x = \\pm ' + p },
        { lead: '$f\'\'(x) = 6x$ is negative at $x = -' + p + '$, so this is the local maximum', tex: 'f(-' + p + ') = -' + p + '^{3} + ' + (3 * p * p * p) + ' = ' + val },
      ],
    };
  },
];

const probTemplates = [
  function (r) {
    const k = r.pick([3, 4, 5]), ans = fracTex(k + 1, 2 * k);
    return {
      prompt: 'Events $A$ and $B$ are independent with $P(A) = \\frac{1}{2}$ and $P(B) = \\frac{1}{' + k + '}$. Find $P(A \\cup B)$.',
      tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)', correct: ans,
      wrongs: [fracTex(k + 2, 2 * k), fracTex(1, 2 * k), fracTex(k - 1, 2 * k), fracTex(1, 2), fracTex(k + 1, k)],
      steps: [
        { lead: 'For independent events, $P(A \\cap B) = P(A)P(B)$', tex: 'P(A \\cap B) = \\frac{1}{2} \\times \\frac{1}{' + k + '} = ' + fracTex(1, 2 * k) },
        { lead: 'Use the addition rule', tex: 'P(A \\cup B) = \\frac{1}{2} + \\frac{1}{' + k + '} - ' + fracTex(1, 2 * k) + ' = ' + ans },
      ],
    };
  },
  function (r) {
    const n = r.int(6, 9), j = r.int(2, 3);
    if (j >= n) return null;
    const val = U.nCr(n, j), perm = val * U.fact(j);
    return {
      prompt: 'A team of $' + j + '$ people is chosen from $' + n + '$ people. In how many ways can this be done?',
      tex: '\\binom{' + n + '}{' + j + '}', correct: String(val),
      wrongs: numWrongs(val, [perm, U.nCr(n, j - 1), U.nCr(n - 1, j), n * j]),
      steps: [{ lead: 'Order does not matter, so use $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$.', tex: '\\binom{' + n + '}{' + j + '} = \\frac{' + n + '!}{' + j + '!\\,' + (n - j) + '!} = ' + val }],
    };
  },
  function (r) {
    const n = r.int(5, 7), j = r.int(2, 3), perm = U.fact(n) / U.fact(n - j), comb = U.nCr(n, j);
    return {
      prompt: 'In how many ways can $' + j + '$ different prizes be given to $' + n + '$ students if each student can win at most one prize?',
      tex: '^{' + n + '}P_{' + j + '}', correct: String(perm),
      wrongs: numWrongs(perm, [comb, Math.pow(n, j), perm + comb, U.fact(j)]),
      steps: [{ lead: 'Order matters, so use $^{n}P_{r} = \\frac{n!}{(n-r)!}$.', tex: '\\frac{' + n + '!}{(' + n + ' - ' + j + ')!} = ' + perm }],
    };
  },
  function (r) {
    const arr = [];
    for (let i = 0; i < 5; i++) arr.push(r.int(1, 20));
    const sorted = arr.slice().sort((a, b) => a - b), med = sorted[2];
    return {
      prompt: 'Find the median of these numbers: $' + arr.join(', ') + '$.',
      tex: arr.join(', \\quad '), correct: String(med),
      wrongs: numWrongs(med, [sorted[1], sorted[3], sorted[0], sorted[4], sorted[1] + 1]),
      steps: [
        { lead: 'Put the numbers in order', tex: sorted.join(', \\quad ') },
        { lead: 'The median is the middle value', tex: String(med) },
      ],
    };
  },
  function (r) {
    const n = r.int(4, 5), k = r.int(1, n - 1), num = U.nCr(n, k), den = Math.pow(2, n), ans = fracTex(num, den);
    return {
      prompt: '$X \\sim B\\left(' + n + ', \\frac{1}{2}\\right)$. Find $P(X = ' + k + ')$.',
      tex: 'X \\sim B\\left(' + n + ', \\frac{1}{2}\\right)', correct: ans,
      wrongs: [fracTex(num, Math.pow(2, n - 1)), fracTex(k, n), fracTex(1, den), fracTex(num, den * 2), fracTex(n - k, den)],
      steps: [
        { lead: 'Use $P(X = r) = \\binom{n}{r}p^{r}(1 - p)^{n - r}$.', tex: '\\binom{' + n + '}{' + k + '}\\left(\\frac{1}{2}\\right)^{' + n + '}' },
        { lead: 'Calculate', tex: '= \\frac{' + num + '}{' + den + '} = ' + ans },
      ],
    };
  },
];

/* ---------- topics, sorted alphabetically by name ---------- */
const TOPICS = [
  { id: 'coord', name: 'Coordinate Geometry', count: 18, templates: coordTemplates },
  { id: 'diff', name: 'Differentiation', count: 28, templates: diffTemplates },
  { id: 'explog', name: 'Exponentials & Logarithms', count: 22, templates: expLogTemplates },
  { id: 'functions', name: 'Functions & Graphs', count: 20, templates: functionTemplates },
  { id: 'geometry', name: 'Geometry', count: 18, templates: geometryTemplates },
  { id: 'inequalities', name: 'Inequalities', count: 22, templates: inequalityTemplates },
  { id: 'integration', name: 'Integration', count: 36, templates: integrationTemplates },
  { id: 'logic', name: 'Logic & Proof', count: 8, templates: logicTemplates },
  { id: 'number', name: 'Number Theory & Proof', count: 20, templates: numberTemplates },
  { id: 'opt', name: 'Optimisation & Calculus Applications', count: 12, templates: optTemplates },
  { id: 'poly', name: 'Polynomials & Binomial', count: 30, templates: polyTemplates },
  { id: 'prob', name: 'Probability, Combinatorics & Statistics', count: 18, templates: probTemplates },
  { id: 'sequences', name: 'Sequences & Series', count: 40, templates: sequenceTemplates },
  { id: 'trig', name: 'Trigonometry', count: 28, templates: trigTemplates },
];
const TOTAL = TOPICS.reduce((s, t) => s + t.count, 0);
const TOPIC_BY_ID = {};
TOPICS.forEach(t => { TOPIC_BY_ID[t.id] = t; });

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function buildBank() {
  if (bank) return bank;
  bank = [];
  TOPICS.forEach(t => {
    const seen = new Set();
    let made = 0, attempt = 0;
    const base = hashStr(t.id);
    while (made < t.count && attempt < t.count * 80) {
      const seed = ((base + Math.imul(attempt, 2654435761)) >>> 0) || (attempt + 1);
      const r = U.rng(seed);
      const tpl = t.templates[r.int(0, t.templates.length - 1)];
      attempt++;
      let def = null;
      try { def = tpl(r); } catch (e) { def = null; }
      if (!def || !def.prompt) continue;
      const key = def.prompt + '|' + def.correct;
      if (seen.has(key)) continue;
      seen.add(key);
      const q = build(t.id, def, r);
      q.id = t.id + '-bank-' + (made + 1);
      q.source = 'bank';
      q.difficulty = (made % 3) + 1;
      bank.push(q);
      made++;
    }
  });
  return bank;
}
let bank = null;
function bankFor(topicId) {
  const all = buildBank();
  return topicId === 'all' ? all : all.filter(q => q.topicId === topicId);
}
function weightedTopicId() {
  let u = Math.random() * TOTAL;
  for (let i = 0; i < TOPICS.length; i++) { u -= TOPICS[i].count; if (u <= 0) return TOPICS[i].id; }
  return TOPICS[TOPICS.length - 1].id;
}
function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }

function makeFresh() {
  const prevKey = state.current ? state.current.prompt + '|' + state.current.options[state.current.answer] : '';
  for (let i = 0; i < 60; i++) {
    const tid = state.topic === 'all' ? weightedTopicId() : state.topic;
    const t = TOPIC_BY_ID[tid];
    if (!t) continue;
    const tpl = t.templates[Math.floor(Math.random() * t.templates.length)];
    const r = U.rng(randomSeed());
    let def = null;
    try { def = tpl(r); } catch (e) { def = null; }
    if (!def || !def.prompt) continue;
    if (def.prompt + '|' + String(def.correct) === prevKey) continue;
    const q = build(tid, def, r);
    q.id = 'fresh-' + randomSeed();
    q.source = 'fresh';
    q.difficulty = 2;
    return q;
  }
  return null;
}

/* ---------- view state and rendering ---------- */
const state = { topic: 'all', mode: 'bank', current: null, selected: null, bankPos: 0, right: 0, total: 0 };
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function topicName(id) { const t = TOPIC_BY_ID[id]; return t ? t.name : 'All topics'; }

function bankListFor(topicId) { return bankFor(topicId); }

function topicChipsHtml() {
  let h = '<div class="tmua-topics" role="group" aria-label="Filter by topic">';
  h += '<button type="button" class="chip tmua-topic-chip' + (state.topic === 'all' ? ' on' : '') + '" data-tmua-topic="all" aria-pressed="' + (state.topic === 'all') + '">All topics <b>' + TOTAL + '</b></button>';
  TOPICS.forEach(t => {
    const on = state.topic === t.id;
    h += '<button type="button" class="chip tmua-topic-chip' + (on ? ' on' : '') + '" data-tmua-topic="' + t.id + '" aria-pressed="' + on + '">' + esc(t.name) + ' <b>' + t.count + '</b></button>';
  });
  return h + '</div>';
}
function modeHtml() {
  return '<div class="chip-row" role="radiogroup" aria-label="Question source">' +
    '<button type="button" role="radio" class="chip tmua-mode-chip' + (state.mode === 'bank' ? ' on' : '') + '" data-tmua-mode="bank" aria-checked="' + (state.mode === 'bank') + '">320-question bank</button>' +
    '<button type="button" role="radio" class="chip tmua-mode-chip' + (state.mode === 'fresh' ? ' on' : '') + '" data-tmua-mode="fresh" aria-checked="' + (state.mode === 'fresh') + '">Generate new</button>' +
    '</div>';
}
function introHtml() {
  return '<div class="tmua-intro">' +
    '<h2>TMUA preparation</h2>' +
    '<p>The Test of Mathematics for University Admission (TMUA) is a multiple-choice admissions test. Each question here has five options, A to E, and no calculator. Topics are sorted so you can target one area at a time.</p>' +
    '<p class="tmua-note">The bank has <b>' + TOTAL + ' questions</b> in the style and topic mix of the 2016–2023 past papers and the specimen paper. Choose <b>Generate new</b> for fresh questions in the same style, with new numbers every time.</p>' +
    '<div class="tmua-controls">' +
      '<div class="tmua-control-block"><span class="control-label">Question source</span>' + modeHtml() + '</div>' +
      '<div class="tmua-control-block"><span class="control-label">Sort and filter by topic</span>' + topicChipsHtml() + '</div>' +
    '</div>' +
    (state.total ? '<p class="tmua-score" role="status">This session: <b>' + state.right + '</b> right out of <b>' + state.total + '</b>.</p>' : '') +
    '</div>';
}
function sourceLine() {
  if (state.mode === 'bank') {
    const list = bankListFor(state.topic);
    return 'Bank question ' + (state.bankPos + 1) + ' of ' + list.length + (state.topic === 'all' ? ' · sorted by topic' : ' · ' + topicName(state.topic));
  }
  return 'Freshly generated' + (state.topic === 'all' ? ' · random topic' : ' · ' + topicName(state.topic));
}
function cardHtml() {
  const q = state.current;
  if (!q) return '<article class="qcard"><div class="empty-card inline"><h2>No question yet</h2><p>Pick a topic or press Next question.</p></div></article>';
  const t = TOPIC_BY_ID[q.topicId];
  const answered = state.selected !== null;
  const right = answered && state.selected === q.answer;
  let h = '<article class="qcard tmua-card area-pure" id="tmuaCard">';
  h += '<div class="qcard-head"><div class="qmeta">' +
    '<span class="pill pill-topic"><i class="rag-dot rag-new"></i>' + esc(t ? t.name : 'TMUA') + '</span>' +
    '<span class="pill tmua-source-pill">' + (q.source === 'bank' ? 'Past-paper style bank' : 'Generated question') + '</span>' +
    '<span class="qstat-chip nocalc-chip">No calculator</span>' +
    (answered ? '<span class="qstat-chip ' + (right ? 'marks-chip' : 'time-chip') + '">' + (right ? 'Correct' : 'Incorrect') + '</span>' : '') +
    '</div></div>';
  h += '<p class="qprompt">' + inline(q.prompt) + '</p>';
  if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  h += '<div class="mc-options" role="group" aria-label="Answer options">';
  q.options.forEach((opt, i) => {
    let cls = 'mc-option';
    if (answered) {
      cls += ' locked';
      if (i === q.answer) cls += ' is-correct';
      else if (i === state.selected) cls += ' is-wrong';
    }
    h += '<button type="button" class="' + cls + '" data-tmua-opt="' + i + '"' + (answered ? ' disabled' : '') + ' aria-pressed="' + (state.selected === i) + '">' +
      '<span class="mc-letter" aria-hidden="true">' + LETTERS[i] + '</span><span class="mc-opt-tex">' + K(opt, false) + '</span></button>';
  });
  h += '</div>';
  if (answered) {
    h += '<div class="mc-feedback ' + (right ? 'ok' : 'bad') + '" role="status"><strong>' + (right ? 'Correct.' : 'Not quite.') + '</strong> ' +
      (right ? 'The answer is <b>' + LETTERS[q.answer] + '</b>.' : 'The correct answer is <b>' + LETTERS[q.answer] + '</b>.') + '</div>';
    if (q.steps && q.steps.length) {
      h += '<div class="mc-solution"><div class="ans-label">Worked solution</div><ol class="steps">' +
        q.steps.map((st, i) => '<li class="step"><span class="step-num" aria-hidden="true">' + (i + 1) + '</span><div class="step-body">' +
          (st.lead ? '<div class="step-lead">' + inline(st.lead) + '</div>' : '') +
          (st.tex ? '<div class="steptex">' + K(st.tex, true) + '</div>' : '') + '</div></li>').join('') + '</ol></div>';
    }
  }
  h += '<div class="qactions mc-actions"><button type="button" class="btn primary lg" data-tmua-next>' + (answered ? 'Next question ' : 'Skip to next ') + '&#8594;</button></div></article>';
  return h;
}

function render() {
  const host = document.getElementById('tmuaHost');
  if (!host) return;
  if (!state.current) {
    if (state.mode === 'bank') {
      const list = bankListFor(state.topic);
      state.bankPos = 0;
      state.current = list[0] || null;
    } else {
      state.current = makeFresh();
    }
  }
  host.innerHTML = '<div class="problem-page tmua-page">' + introHtml() +
    '<div class="tmua-source-line">' + esc(sourceLine()) + '</div>' + cardHtml() + '</div>';
}

function setTopic(topicId) {
  if (topicId !== 'all' && !TOPIC_BY_ID[topicId]) return;
  state.topic = topicId;
  state.selected = null;
  state.current = null;
  state.bankPos = 0;
  if (state.mode === 'bank') {
    const list = bankListFor(topicId);
    state.current = list[0] || null;
  } else {
    state.current = makeFresh();
  }
  render();
}
function setMode(mode) {
  if (mode !== 'bank' && mode !== 'fresh') return;
  if (state.mode === mode) return;
  state.mode = mode;
  state.selected = null;
  state.current = null;
  if (mode === 'bank') {
    state.bankPos = 0;
    const list = bankListFor(state.topic);
    state.current = list[0] || null;
  } else {
    state.current = makeFresh();
  }
  render();
}
function pickOption(idx) {
  const q = state.current;
  if (!q || state.selected !== null || idx < 0 || idx >= q.options.length) return;
  state.selected = idx;
  state.total++;
  if (idx === q.answer) state.right++;
  render();
}
function nextQuestion() {
  state.selected = null;
  if (state.mode === 'bank') {
    const list = bankListFor(state.topic);
    if (!list.length) return;
    state.bankPos = (state.bankPos + 1) % list.length;
    state.current = list[state.bankPos];
  } else {
    state.current = null;
    state.current = makeFresh();
  }
  render();
  const card = document.getElementById('tmuaCard');
  if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.addEventListener('click', function (e) {
  const t = e.target instanceof Element ? e.target : null;
  if (!t || !t.closest('#tmuaHost')) return;
  const topicBtn = t.closest('[data-tmua-topic]');
  if (topicBtn) { setTopic(topicBtn.getAttribute('data-tmua-topic')); return; }
  const modeBtn = t.closest('[data-tmua-mode]');
  if (modeBtn) { setMode(modeBtn.getAttribute('data-tmua-mode')); return; }
  const optBtn = t.closest('[data-tmua-opt]');
  if (optBtn) { pickOption(Number(optBtn.getAttribute('data-tmua-opt'))); return; }
  if (t.closest('[data-tmua-next]')) { nextQuestion(); return; }
});

MC.tmua = { render, topics: TOPICS, total: TOTAL, bank: buildBank };
})(typeof window !== 'undefined' ? window : globalThis);
