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
function hintsFor(def) {
  if (Array.isArray(def.hints) && def.hints.length) return def.hints;
  const s0 = (def.steps || [])[0] || {};
  const s1 = (def.steps || [])[1] || {};
  const out = [];
  if (s0.lead) out.push({ text: s0.lead });
  if (s0.tex) out.push({ text: 'Start your working like this:', tex: s0.tex });
  else if (s1.lead) out.push({ text: s1.lead });
  if (!out.length) out.push({ text: 'Write down the information in the question, then choose the formula that links it to the answer.' });
  if (out.length < 2) out.push({ text: 'Try a quick estimate or test a simple value to rule out some options.' });
  return out.slice(0, 3);
}
function build(topicId, sub, def, r) {
  const correct = String(def.correct);
  const seen = new Set([correct]), wrongs = [];
  (def.wrongs || []).forEach(w => { const s = String(w); if (!seen.has(s)) { seen.add(s); wrongs.push(s); } });
  let d = 1;
  while (wrongs.length < 4) {
    let s;
    if (/^-?\d+$/.test(correct)) s = String(Number(correct) + (wrongs.length % 2 === 0 ? 1 : -1) * Math.ceil((wrongs.length + 1) / 2));
    else s = wrongs.length === 0 ? '\\text{None of these}' : String(d);
    if (!seen.has(s)) { seen.add(s); wrongs.push(s); }
    d++;
  }
  const opts = [{ tex: correct, ok: true }].concat(wrongs.slice(0, 4).map(tex => ({ tex, ok: false })));
  for (let i = opts.length - 1; i > 0; i--) { const j = r.int(0, i), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  const paper = (topicId === 'logic' || (topicId === 'number' && sub.id === 'num-proof')) ? 'Paper 2' : 'Paper 1';
  return {
    topicId, subtopicId: sub.id, subtopic: sub.name,
    prompt: def.prompt, tex: def.tex || '', options: opts.map(o => o.tex),
    answer: opts.findIndex(o => o.ok), steps: def.steps || [], hints: hintsFor(def),
    difficulty: def.difficulty || 2, paper,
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
      wrongs: [fracTex(-num, den), fracTex(a - b, x0 + b), fracTex(num, x0 + b + 1), fracTex(2 * num, den), fracTex(a - b, x0 + b + 1), fracTex(-num, den * 2), fracTex(num, den * 2)],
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
    const k = r.int(2, 8), ans = fracTex(k * k * k, 3);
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
    const q = r.int(1, 8), num = Math.pow(q + 1, 3) - Math.pow(q, 3), ans = fracTex(num, 3);
    return {
      prompt: 'Evaluate $\\int_{0}^{1} (x + ' + q + ')^{2}\\,dx$.',
      tex: '\\int_{0}^{1} (x + ' + q + ')^{2}\\,dx', correct: ans,
      wrongs: [fracTex(Math.pow(q + 1, 3), 3), fracTex(num, 2), String(num), fracTex(2 * num, 3), fracTex(q * q, 3)],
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
    const tri = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]), p = tri[0], hyp = tri[2];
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
    const tri = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [20, 21, 29]]);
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
    const a = r.int(1, 4); let b = r.int(1, 4); if (b === a) b = a + 1;
    const c = a - b, d = a + b;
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

/* ---------- extra templates for question-type variety ---------- */

/* Coordinate geometry: centre of a circle from its equation */
coordTemplates.push(function (r) {
  const p = r.int(-4, 4), q = r.int(-4, 4), rad = r.int(2, 6);
  const D = -2 * p, E = -2 * q, C = p * p + q * q - rad * rad;
  const eq = 'x^{2} + y^{2}' + term(D, 1, 'x') + term(E, 1, 'y') + term(C, 0) + ' = 0';
  const px = p >= 0 ? '- ' + p : '+ ' + (-p), qy = q >= 0 ? '- ' + q : '+ ' + (-q);
  return {
    prompt: 'The circle with equation $' + eq + '$ has centre $(a, b)$. Find $a + b$.',
    tex: eq, correct: String(p + q),
    wrongs: numWrongs(p + q, [-(p + q), 2 * (p + q), p * q, p + q + 1, -p + q]),
    steps: [
      { lead: 'Complete the square in $x$ and $y$ to write the circle as $(x - a)^{2} + (y - b)^{2} = r^{2}$.', tex: '(x ' + px + ')^{2} + (y ' + qy + ')^{2} = ' + (rad * rad) },
      { lead: 'Read off the centre, then add its coordinates.', tex: 'a = ' + p + ', \\quad b = ' + q + ' \\Rightarrow a + b = ' + (p + q) },
    ],
  };
});

/* Sequences: GP nth term, sum to infinity, periodic recurrence */
sequenceTemplates.push(function (r) {
  const a = r.int(1, 5), ratio = r.pick([2, 3]), n = r.int(4, 6);
  const un = a * Math.pow(ratio, n - 1);
  return {
    prompt: 'A geometric sequence has first term $' + a + '$ and common ratio $' + ratio + '$. Find the $' + n + '$th term.',
    tex: 'u_n = ar^{n-1}', correct: String(un),
    wrongs: numWrongs(un, [a * Math.pow(ratio, n), a * ratio * (n - 1), un / ratio, un + ratio, a + (n - 1) * ratio]),
    steps: [
      { lead: 'Use $u_n = ar^{n-1}$', tex: 'u_{' + n + '} = ' + a + ' \\times ' + ratio + '^{' + (n - 1) + '} = ' + un },
    ],
  };
});
sequenceTemplates.push(function (r) {
  const a = r.int(2, 12), ratio = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const rn = ratio[0], rd = ratio[1], ans = fracTex(a * rd, rd - rn);
  return {
    prompt: 'A geometric sequence has first term $' + a + '$ and common ratio $\\frac{' + rn + '}{' + rd + '}$. Find the sum to infinity.',
    tex: 'S_\\infty = \\frac{a}{1 - r}', correct: ans,
    wrongs: [fracTex(a * rd, rd + rn), fracTex(a * rn, rd - rn), fracTex(a, rd - rn), fracTex(2 * a * rd, rd - rn), fracTex(a * rn, rd + rn), String(a)],
    steps: [
      { lead: 'The sum to infinity exists because $|r| < 1$. Use $S_\\infty = \\frac{a}{1 - r}$.', tex: 'S_\\infty = \\frac{' + a + '}{1 - \\frac{' + rn + '}{' + rd + '}} = ' + ans },
    ],
  };
});
sequenceTemplates.push(function (r) {
  const a = r.int(1, 6), b = r.int(1, 6), n = r.pick([22, 24, 26, 30, 32, 36]);
  const per = [a, b, b - a, -a, -b, a - b];
  const val = per[(n - 1) % 6];
  return {
    prompt: 'A sequence is defined by $u_1 = ' + a + '$, $u_2 = ' + b + '$, and $u_{n+2} = u_{n+1} - u_n$. Find $u_{' + n + '}$.',
    tex: 'u_{n+2} = u_{n+1} - u_n', correct: String(val),
    wrongs: numWrongs(val, [a, b, -val, per[((n - 1) % 6 + 1) % 6], val + 1, b - a]),
    steps: [
      { lead: 'Write out the first few terms and look for a pattern.', tex: 'u_1 = ' + a + ', \\; u_2 = ' + b + ', \\; u_3 = ' + (b - a) + ', \\; u_4 = ' + (-a) + ', \\; u_5 = ' + (-b) + ', \\; u_6 = ' + (a - b) + ', \\; u_7 = ' + a },
      { lead: 'The sequence repeats every 6 terms.', tex: 'u_{' + n + '} = u_{' + (((n - 1) % 6) + 1) + '} = ' + val },
    ],
  };
});

/* Differentiation: product rule and normal gradient */
diffTemplates.push(function (r) {
  const a = r.int(-3, 3), b = r.int(-4, 4), x0 = r.pick([1, 2, 3, -1, -2]);
  const y0 = x0 * x0 + b, y1 = 2 * x0, val = y0 + (x0 + a) * y1;
  const u = 'x ' + (a >= 0 ? '+ ' + a : '- ' + (-a)), v = 'x^{2} ' + (b >= 0 ? '+ ' + b : '- ' + (-b));
  return {
    prompt: 'Given $y = (' + u + ')(' + v + ')$, find $\\frac{dy}{dx}$ at $x = ' + x0 + '$.',
    tex: 'y = (' + u + ')(' + v + ')', correct: String(val),
    wrongs: numWrongs(val, [y1, y0, y0 * y1, (x0 + a) * y1, -val]),
    steps: [
      { lead: 'Use the product rule: if $y = uv$ then $\\frac{dy}{dx} = u\\frac{dv}{dx} + v\\frac{du}{dx}$.', tex: '\\frac{dy}{dx} = ' + y1 + '(' + u + ') + (' + v + ')' },
      { lead: 'Substitute $x = ' + x0 + '$', tex: '\\frac{dy}{dx} = ' + y1 + '\\times (' + (x0 + a) + ') + ' + y0 + ' = ' + val },
    ],
  };
});
diffTemplates.push(function (r) {
  const a = r.int(1, 4), x0 = r.pick([-2, -1, 1, 2]);
  const g = 2 * a * x0, m = fracTex(-1, g);
  return {
    prompt: 'The curve $y = ' + a + 'x^{2}$ has a tangent at the point where $x = ' + x0 + '$. Find the gradient of the normal at this point.',
    tex: 'y = ' + a + 'x^{2}', correct: m,
    wrongs: [fracTex(1, g), String(g), fracTex(-1, a * x0 * x0), String(-g), fracTex(-2, a * x0), fracTex(1, g * 2), fracTex(-1, g * 2)],
    steps: [
      { lead: 'Differentiate to get the gradient of the tangent.', tex: '\\frac{dy}{dx} = ' + (2 * a) + 'x \\;\\Rightarrow\\; m_{\\text{tangent}} = ' + (2 * a) + '(' + x0 + ') = ' + g },
      { lead: 'The normal is perpendicular to the tangent, so its gradient is $-\\frac{1}{m}$.', tex: 'm_{\\text{normal}} = -\\frac{1}{(' + g + ')} = ' + m },
    ],
  };
});

/* Integration: reverse chain rule with a linear inner function */
integrationTemplates.push(function (r) {
  const k = r.int(1, 7), num = Math.pow(2 * k + 1, 3) - 1, ans = fracTex(num, 6);
  return {
    prompt: 'Evaluate $\\int_{0}^{' + k + '} (2x + 1)^{2}\\,dx$.',
    tex: '\\int_{0}^{' + k + '} (2x + 1)^{2}\\,dx', correct: ans,
    wrongs: [fracTex(num, 3), fracTex(num, 2), fracTex(num, 12), fracTex(Math.pow(2 * k + 1, 3), 6), fracTex(2 * k + 1, 6)],
    steps: [
      { lead: 'Reverse the chain rule. The inner function $2x + 1$ has derivative 2, so divide by 2 as well as by 3.', tex: '\\int (2x + 1)^{2}\\,dx = \\frac{(2x + 1)^{3}}{6}' },
      { lead: 'Substitute the limits', tex: '\\left[\\frac{(2x + 1)^{3}}{6}\\right]_{0}^{' + k + '} = \\frac{' + (2 * k + 1) + '^{3} - 1^{3}}{6} = ' + ans },
    ],
  };
});

/* Trigonometry: trig equation with two solutions in 0 to 360 */
trigTemplates.push(function (r) {
  const cases = [
    { fn: '\\sin', val: '\\frac{1}{2}', a: 30, a2: 150 },
    { fn: '\\cos', val: '\\frac{1}{2}', a: 60, a2: 300 },
    { fn: '\\sin', val: '\\frac{\\sqrt{3}}{2}', a: 60, a2: 120 },
    { fn: '\\cos', val: '-\\frac{1}{2}', a: 120, a2: 240 },
    { fn: '\\sin', val: '-\\frac{1}{2}', a: 210, a2: 330 },
    { fn: '\\cos', val: '\\frac{\\sqrt{3}}{2}', a: 30, a2: 330 },
  ];
  const c = r.pick(cases);
  return {
    prompt: 'Solve $' + c.fn + ' x = ' + c.val + '$ for $0^\\circ \\le x < 360^\\circ$. Find the sum of all solutions, in degrees.',
    tex: c.fn + ' x = ' + c.val, correct: String(c.a + c.a2),
    wrongs: numWrongs(c.a + c.a2, [c.a, c.a2, c.a + c.a2 + 30, 180, Math.abs(c.a2 - c.a) * 2]),
    steps: [
      { lead: 'Find the first solution, then use the symmetry of the trig graph to find the second solution in the range.', tex: 'x = ' + c.a + '^\\circ \\quad \\text{and} \\quad x = ' + c.a2 + '^\\circ' },
      { lead: 'Add the two solutions', tex: c.a + ' + ' + c.a2 + ' = ' + (c.a + c.a2) },
    ],
  };
});

/* Inequalities: quadratic already expanded, answer outside the roots */
inequalityTemplates.push(function (r) {
  const a = r.int(-3, 2), b = a + r.int(2, 5);
  const poly = quadTex(1, -(a + b), a * b);
  return {
    prompt: 'Solve the inequality $' + poly + ' > 0$.',
    tex: poly + ' > 0', correct: 'x < ' + a + ' \\text{ or } x > ' + b,
    wrongs: [a + ' < x < ' + b, 'x < ' + b + ' \\text{ or } x > ' + a, a + ' \\le x \\le ' + b, 'x > ' + b, 'x < ' + a],
    steps: [
      { lead: 'Factorise to find the critical values.', tex: factorTex(a) + factorTex(b) + ' > 0' },
      { lead: 'The parabola opens upwards, so the product is positive outside the roots.', tex: 'x < ' + a + ' \\text{ or } x > ' + b },
    ],
  };
});

/* Functions: reflections and horizontal stretch of a point */
functionTemplates.push(function (r) {
  const x0 = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), y0 = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const kind = r.pick(['reflect-y', 'reflect-x', 'stretch-x']);
  let nx, ny, expr, rule;
  if (kind === 'reflect-y') { nx = String(-x0); ny = String(y0); expr = 'y = f(-x)'; rule = 'Under the reflection $y = f(-x)$, each point $(x, y)$ maps to $(-x, y)$.'; }
  else if (kind === 'reflect-x') { nx = String(x0); ny = String(-y0); expr = 'y = -f(x)'; rule = 'Under the reflection $y = -f(x)$, each point $(x, y)$ maps to $(x, -y)$.'; }
  else { nx = fracTex(x0, 2); ny = String(y0); expr = 'y = f(2x)'; rule = 'For $y = f(2x)$, the $x$-coordinate is divided by 2 and the $y$-coordinate stays the same.'; }
  const ans = '(' + nx + ', ' + ny + ')';
  return {
    prompt: 'The graph $y = f(x)$ passes through $(' + x0 + ', ' + y0 + ')$. Find the image of this point on the graph $' + expr + '$.',
    tex: expr, correct: ans,
    wrongs: ['(' + x0 + ', ' + y0 + ')', '(' + (-x0) + ', ' + (-y0) + ')', '(' + y0 + ', ' + x0 + ')', '(' + (x0 + 1) + ', ' + y0 + ')', '(' + x0 + ', ' + (y0 + 1) + ')'],
    steps: [
      { lead: rule, tex: '(' + x0 + ', ' + y0 + ') \\mapsto ' + ans },
    ],
  };
});

/* Exponentials and logs: log laws and solving a log equation */
expLogTemplates.push(function (r) {
  const p = r.int(2, 6), q = r.int(1, 5), k = r.pick([2, 3]), m = r.pick([1, 2]);
  const ans = k * p - m * q, yName = 'y' + (m === 1 ? '' : '^{' + m + '}');
  return {
    prompt: 'Given that $\\log_a x = ' + p + '$ and $\\log_a y = ' + q + '$, find $\\log_a\\left(\\frac{x^{' + k + '}}{' + yName + '}\\right)$.',
    tex: '\\log_a x = ' + p + ', \\quad \\log_a y = ' + q, correct: String(ans),
    wrongs: numWrongs(ans, [k * p + m * q, p - q, Math.pow(p, k) - Math.pow(q, m), k * p - q, p * q]),
    steps: [
      { lead: 'Use the log laws: $\\log(x^{k}) = k\\log x$ and $\\log\\frac{x}{y} = \\log x - \\log y$.', tex: '\\log_a\\left(\\frac{x^{' + k + '}}{' + yName + '}\\right) = ' + k + '\\log_a x - ' + m + '\\log_a y' },
      { lead: 'Substitute the given values', tex: '= ' + k + '(' + p + ') - ' + m + '(' + q + ') = ' + ans },
    ],
  };
});
expLogTemplates.push(function (r) {
  const k = r.pick([2, 3]), a = r.int(2, 3), c = r.int(1, 6), val = Math.pow(k, a) - c;
  if (val <= 0) return null;
  return {
    prompt: 'Solve $\\ln(x + ' + c + ') = ' + a + '\\ln ' + k + '$.',
    tex: '\\ln(x + ' + c + ') = ' + a + '\\ln ' + k, correct: String(val),
    wrongs: numWrongs(val, [Math.pow(k, a) + c, a * k - c, k + c, Math.pow(k, a), val - c]),
    steps: [
      { lead: 'Write $' + a + '\\ln ' + k + '$ as $\\ln(' + k + '^{' + a + '})$, then remove the logarithms.', tex: 'x + ' + c + ' = ' + k + '^{' + a + '} = ' + Math.pow(k, a) },
      { lead: 'Solve for $x$', tex: 'x = ' + Math.pow(k, a) + ' - ' + c + ' = ' + val },
    ],
  };
});

/* Number theory: parity proof and counterexample */
numberTemplates.push(function (r) {
  const kinds = [
    { expr: 'n^{2} + n', why: 'Factorise: $n^{2} + n = n(n + 1)$. These are consecutive integers, so one of them is even. The product is always even.', div: '2', wrongs: ['3', '4', '5', '6'] },
    { expr: 'n^{3} - n', why: 'Factorise: $n^{3} - n = (n - 1)n(n + 1)$. These are three consecutive integers. One is a multiple of 3 and at least one is even, so the product is always a multiple of 6.', div: '6', wrongs: ['4', '5', '8', '9'] },
    { expr: 'n^{2} + n + 2', why: 'Since $n(n + 1)$ is always even, adding 2 keeps the expression even. So it is always even. It is not always a multiple of 4: $n = 3$ gives $14$.', div: '2', wrongs: ['3', '4', '5', '8'] },
  ];
  const c = r.pick(kinds);
  return {
    prompt: 'For every integer $n$, the expression $' + c.expr + '$ is always divisible by which number?',
    tex: c.expr, correct: c.div, wrongs: c.wrongs,
    steps: [
      { lead: c.why, tex: c.expr + ' \\equiv 0 \\pmod{' + c.div + '}' },
    ],
  };
});
const COUNTER = [
  { stmt: 'Every prime number is odd', ans: '2', wrongs: ['3', '5', '7', '11'], why: '2 is prime and it is even. So not every prime number is odd.' },
  { stmt: 'Every odd number is prime', ans: '1', wrongs: ['3', '5', '7', '11'], why: '1 is odd and it is not prime. So not every odd number is prime.' },
  { stmt: 'Every multiple of 3 is odd', ans: '6', wrongs: ['3', '9', '15', '21'], why: '6 = 3 x 2 is a multiple of 3 and it is even.' },
  { stmt: 'Every prime number is greater than 2', ans: '2', wrongs: ['3', '5', '7', '11'], why: '2 is prime, and 2 is not greater than 2.' },
];
numberTemplates.push(function (r) {
  const c = r.pick(COUNTER);
  return {
    prompt: 'Which number is a counterexample to the statement "' + c.stmt + '"?',
    correct: c.ans, wrongs: c.wrongs.slice(),
    steps: [
      { lead: c.why, tex: c.ans + ' \\text{ is a counterexample}' },
    ],
  };
});

/* Optimisation: fixed area, and a related rate for area */
optTemplates.push(function (r) {
  const s = r.int(3, 9), A = s * s;
  return {
    prompt: 'A rectangle has area $' + A + '$ cm$^{2}$. Find the smallest possible perimeter, in cm.',
    tex: 'A = ' + A, correct: String(4 * s),
    wrongs: numWrongs(4 * s, [2 * s + 2 * A, A, 2 * s, 4 * s + 2, 2 * s * 2]),
    steps: [
      { lead: 'For a fixed area, the perimeter is smallest when the rectangle is a square.', tex: 's = \\sqrt{' + A + '} = ' + s },
      { lead: 'The perimeter of the square is $4s$', tex: 'P = 4 \\times ' + s + ' = ' + (4 * s) },
    ],
  };
});
optTemplates.push(function (r) {
  const x0 = r.int(2, 6), k = r.int(2, 5), val = 2 * x0 * k, unit = ' \\text{ cm}^{2}\\text{/s}';
  return {
    prompt: 'The side length $x$ of a square increases at a constant rate of $' + k + '$ cm per second. Find the rate of increase of the area when $x = ' + x0 + '$ cm.',
    tex: 'A = x^{2}, \\quad \\frac{dx}{dt} = ' + k, correct: String(val) + unit,
    wrongs: [String(x0 * k) + unit, String(x0 * x0 * k) + unit, String(2 * x0) + unit, String(2 * k) + unit, String(4 * x0 * k) + unit],
    steps: [
      { lead: 'Differentiate $A = x^{2}$ with respect to $t$ using the chain rule.', tex: '\\frac{dA}{dt} = 2x\\frac{dx}{dt}' },
      { lead: 'Substitute $x = ' + x0 + '$ and $\\frac{dx}{dt} = ' + k + '$', tex: '\\frac{dA}{dt} = 2(' + x0 + ')(' + k + ') = ' + val + unit },
    ],
  };
});

/* Probability and statistics: mean, and at least one */
probTemplates.push(function (r) {
  const arr = [];
  let sum = 0;
  for (let i = 0; i < 4; i++) { const v = r.int(3, 18); arr.push(v); sum += v; }
  let fifth = (5 - (sum % 5)) % 5;
  if (fifth === 0) fifth = 5;
  arr.push(fifth);
  const total = sum + fifth, m = total / 5;
  return {
    prompt: 'Find the mean of these numbers: $' + arr.join(', ') + '$.',
    tex: arr.join(', \\quad '), correct: String(m),
    wrongs: numWrongs(m, [m + 1, m - 1, total, Math.max(1, Math.round(total / 4)), m + 2]),
    steps: [
      { lead: 'Add the numbers', tex: arr.join(' + ') + ' = ' + total },
      { lead: 'Divide by how many numbers there are (5)', tex: '\\text{mean} = \\frac{' + total + '}{5} = ' + m },
    ],
  };
});
probTemplates.push(function (r) {
  const n = r.int(2, 5), p2 = Math.pow(2, n), ans = fracTex(p2 - 1, p2);
  return {
    prompt: 'A fair coin is flipped $' + n + '$ times. Find the probability of getting at least one head.',
    tex: 'P(\\text{at least one head}) = 1 - P(\\text{no heads})', correct: ans,
    wrongs: [fracTex(1, p2), fracTex(p2 - 1, p2 + 1), fracTex(1, 2), fracTex(Math.pow(2, n - 1), p2 + 1), fracTex(n, p2 + 2)],
    steps: [
      { lead: 'Use the complement: "at least one head" is the opposite of "no heads".', tex: 'P(\\text{no heads}) = \\left(\\frac{1}{2}\\right)^{' + n + '} = \\frac{1}{' + p2 + '}' },
      { lead: 'Subtract from 1', tex: 'P(\\text{at least one head}) = 1 - \\frac{1}{' + p2 + '} = ' + ans },
    ],
  };
});

/* Polynomials: find n from a binomial coefficient */
polyTemplates.push(function (r) {
  const n = r.int(4, 8), val = U.nCr(n, 2);
  return {
    prompt: 'In the expansion of $(1 + x)^{n}$ the coefficient of $x^{2}$ is $' + val + '$. Find $n$.',
    tex: '\\binom{n}{2} = ' + val, correct: String(n),
    wrongs: numWrongs(n, [val, n + 1, n - 1, 2 * n, n + 2]),
    steps: [
      { lead: 'The coefficient of $x^{2}$ is $\\binom{n}{2} = \\frac{n(n - 1)}{2}$.', tex: '\\frac{n(n - 1)}{2} = ' + val },
      { lead: 'Solve the quadratic $n^{2} - n - ' + (2 * val) + ' = 0$ and take the positive integer root.', tex: '(n - ' + n + ')(n + ' + (n - 1) + ') = 0 \\Rightarrow n = ' + n },
    ],
  };
});

/* Geometry: arc length of a sector in degrees */
geometryTemplates.push(function (r) {
  const rad = r.int(2, 10), deg = r.pick([90, 180, 270]), ans = piFrac(rad * deg, 180);
  return {
    prompt: 'A sector of a circle has radius $' + rad + '$ cm and angle $' + deg + '^\\circ$. Find the length of its arc, in terms of $\\pi$.',
    tex: 'r = ' + rad + ', \\quad \\theta = ' + deg + '^\\circ', correct: ans,
    wrongs: [piFrac(rad * rad * deg, 360), piFrac(rad * deg, 360), piFrac(rad * deg, 90), piFrac((rad + 1) * deg, 180), piFrac(2 * rad * rad * deg, 360)],
    steps: [
      { lead: 'Use arc length $= \\frac{\\theta}{360} \\times 2\\pi r$.', tex: '\\frac{' + deg + '}{360} \\times 2\\pi \\times ' + rad + ' = ' + ans },
    ],
  };
});

/* ---------- topics, subtopics and question types ---------- */

const TOPICS = [
  { id: 'coord', name: 'Coordinate Geometry', count: 18, subtopics: [
    { id: 'coord-dist', name: 'Distance & midpoint', templates: [coordTemplates[0], coordTemplates[2]] },
    { id: 'coord-lines', name: 'Straight lines', templates: [coordTemplates[1], coordTemplates[4]] },
    { id: 'coord-circles', name: 'Circles', templates: [coordTemplates[3], coordTemplates[5]] },
  ] },
  { id: 'diff', name: 'Differentiation', count: 28, subtopics: [
    { id: 'diff-poly', name: 'Gradients & polynomial calculus', templates: [diffTemplates[0], diffTemplates[3]] },
    { id: 'diff-rules', name: 'Product, quotient & chain rules', templates: [diffTemplates[1], diffTemplates[4], diffTemplates[5]] },
    { id: 'diff-stat', name: 'Stationary points, tangents & normals', templates: [diffTemplates[2], diffTemplates[6]] },
  ] },
  { id: 'explog', name: 'Exponentials & Logarithms', count: 22, subtopics: [
    { id: 'exp-models', name: 'Exponential equations & models', templates: [expLogTemplates[0], expLogTemplates[3]] },
    { id: 'exp-laws', name: 'Laws of logarithms', templates: [expLogTemplates[2], expLogTemplates[5]] },
    { id: 'exp-solve', name: 'Solving log & ln equations', templates: [expLogTemplates[1], expLogTemplates[4], expLogTemplates[6]] },
  ] },
  { id: 'functions', name: 'Functions & Graphs', count: 20, subtopics: [
    { id: 'func-comp', name: 'Functions, composites & inverses', templates: [functionTemplates[0], functionTemplates[4]] },
    { id: 'func-quad', name: 'Quadratics & the discriminant', templates: [functionTemplates[1], functionTemplates[2]] },
    { id: 'func-graphs', name: 'Graph transformations', templates: [functionTemplates[3], functionTemplates[5]] },
  ] },
  { id: 'geometry', name: 'Geometry', count: 18, subtopics: [
    { id: 'geo-area', name: 'Area & perimeter', templates: [geometryTemplates[0], geometryTemplates[1]] },
    { id: 'geo-angles', name: 'Angles & similarity', templates: [geometryTemplates[2], geometryTemplates[3]] },
    { id: 'geo-sectors', name: 'Circles & sectors', templates: [geometryTemplates[4], geometryTemplates[5]] },
  ] },
  { id: 'inequalities', name: 'Inequalities', count: 22, subtopics: [
    { id: 'ineq-quad', name: 'Quadratic inequalities', templates: [inequalityTemplates[0], inequalityTemplates[2], inequalityTemplates[5]] },
    { id: 'ineq-mod', name: 'Modulus & absolute value', templates: [inequalityTemplates[1], inequalityTemplates[3]] },
    { id: 'ineq-rat', name: 'Rational inequalities', templates: [inequalityTemplates[4]] },
  ] },
  { id: 'integration', name: 'Integration', count: 36, subtopics: [
    { id: 'int-def', name: 'Definite integrals', templates: [integrationTemplates[0], integrationTemplates[1]] },
    { id: 'int-area', name: 'Area & estimation', templates: [integrationTemplates[2], integrationTemplates[3]] },
    { id: 'int-tech', name: 'Integration techniques', templates: [integrationTemplates[4], integrationTemplates[5]] },
  ] },
  { id: 'logic', name: 'Logic & Proof', count: 8, subtopics: [
    { id: 'logic-neg', name: 'Negation', templates: [logicTemplates[0], logicTemplates[3], logicTemplates[5]] },
    { id: 'logic-conv', name: 'Converse & contrapositive', templates: [logicTemplates[1], logicTemplates[2]] },
    { id: 'logic-ns', name: 'Necessary & sufficient conditions', templates: [logicTemplates[4]] },
    { id: 'logic-ded', name: 'Logical deduction', templates: [logicTemplates[6], logicTemplates[7]] },
  ] },
  { id: 'number', name: 'Number Theory & Proof', count: 20, subtopics: [
    { id: 'num-primes', name: 'Primes, factors & multiples', templates: [numberTemplates[1], numberTemplates[2], numberTemplates[3]] },
    { id: 'num-rem', name: 'Remainders & divisibility', templates: [numberTemplates[0], numberTemplates[4]] },
    { id: 'num-proof', name: 'Proof & counterexamples', templates: [numberTemplates[5], numberTemplates[6]] },
  ] },
  { id: 'opt', name: 'Optimisation & Calculus Applications', count: 12, subtopics: [
    { id: 'opt-optim', name: 'Optimisation', templates: [optTemplates[0], optTemplates[1], optTemplates[4], optTemplates[5]] },
    { id: 'opt-rates', name: 'Rates of change', templates: [optTemplates[2], optTemplates[6]] },
    { id: 'opt-curve', name: 'Curves from gradients', templates: [optTemplates[3]] },
  ] },
  { id: 'poly', name: 'Polynomials & Binomial', count: 30, subtopics: [
    { id: 'poly-rem', name: 'Remainder & factor theorem', templates: [polyTemplates[0], polyTemplates[1]] },
    { id: 'poly-binom', name: 'Binomial expansion', templates: [polyTemplates[2], polyTemplates[5]] },
    { id: 'poly-roots', name: 'Roots & quadratic properties', templates: [polyTemplates[3], polyTemplates[4]] },
  ] },
  { id: 'prob', name: 'Probability, Combinatorics & Statistics', count: 18, subtopics: [
    { id: 'prob-prob', name: 'Probability', templates: [probTemplates[0], probTemplates[4], probTemplates[6]] },
    { id: 'prob-count', name: 'Counting & arrangements', templates: [probTemplates[1], probTemplates[2]] },
    { id: 'prob-stats', name: 'Averages & spread', templates: [probTemplates[3], probTemplates[5]] },
  ] },
  { id: 'sequences', name: 'Sequences & Series', count: 40, subtopics: [
    { id: 'seq-ap', name: 'Arithmetic sequences', templates: [sequenceTemplates[0], sequenceTemplates[1], sequenceTemplates[4]] },
    { id: 'seq-gp', name: 'Geometric sequences', templates: [sequenceTemplates[2], sequenceTemplates[5], sequenceTemplates[6]] },
    { id: 'seq-rec', name: 'Recurrence relations', templates: [sequenceTemplates[3], sequenceTemplates[7]] },
  ] },
  { id: 'trig', name: 'Trigonometry', count: 28, subtopics: [
    { id: 'trig-exact', name: 'Exact values & identities', templates: [trigTemplates[0], trigTemplates[3]] },
    { id: 'trig-tri', name: 'Triangles & sectors', templates: [trigTemplates[1], trigTemplates[2]] },
    { id: 'trig-eq', name: 'Trig equations & forms', templates: [trigTemplates[4], trigTemplates[5]] },
  ] },
];
const TOTAL = TOPICS.reduce((s, t) => s + t.count, 0);
const TOTAL_SUBTOPICS = TOPICS.reduce((s, t) => s + t.subtopics.length, 0);
const TOPIC_BY_ID = {};
TOPICS.forEach(t => { TOPIC_BY_ID[t.id] = t; });

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function typesFor(topic) {
  const out = [];
  topic.subtopics.forEach(sub => sub.templates.forEach(tpl => out.push({ sub, tpl })));
  return out;
}

let bank = null;
function buildBank() {
  if (bank) return bank;
  bank = [];
  TOPICS.forEach(t => {
    const types = typesFor(t);
    const used = types.map(() => 0), fails = types.map(() => 0);
    const seen = new Set();
    const base = hashStr(t.id);
    let made = 0, attempt = 0;
    const cap = t.count * 600 + 500;
    while (made < t.count && attempt < cap) {
      let ti = 0;
      for (let i = 1; i < types.length; i++) if (used[i] < used[ti]) ti = i;
      if (used[ti] > 1e8) break;
      const type = types[ti];
      const seed = ((base + Math.imul(attempt + 1, 2654435761) + Math.imul(ti + 1, 40503)) >>> 0) || (attempt + 1);
      const r = U.rng(seed);
      attempt++;
      let def = null;
      try { def = type.tpl(r); } catch (e) { def = null; }
      if (!def || !def.prompt) { fails[ti]++; if (fails[ti] >= 40) used[ti] = 1e9; continue; }
      const key = def.prompt + '|' + def.correct;
      if (seen.has(key)) { fails[ti]++; if (fails[ti] >= 40) used[ti] = 1e9; continue; }
      seen.add(key);
      fails[ti] = 0;
      const q = build(t.id, type.sub, def, r);
      q.id = t.id + '-bank-' + (made + 1);
      q.source = 'bank';
      q.difficulty = (made % 3) + 1;
      bank.push(q);
      used[ti]++; made++;
    }
  });
  return bank;
}
function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }
function freshPool() {
  const topics = state.topic === 'all' ? TOPICS : TOPICS.filter(t => t.id === state.topic);
  const out = [];
  topics.forEach(t => t.subtopics.forEach(sub => {
    if (state.topic !== 'all' && state.subtopic !== 'all' && sub.id !== state.subtopic) return;
    sub.templates.forEach(tpl => out.push({ topic: t, sub, tpl }));
  }));
  return out;
}
function makeFresh() {
  const prevKey = state.current ? state.current.prompt + '|' + state.current.options[state.current.answer] : '';
  const pool = freshPool();
  for (let i = 0; i < 80 && pool.length; i++) {
    const type = pool[Math.floor(Math.random() * pool.length)];
    const r = U.rng(randomSeed());
    let def = null;
    try { def = type.tpl(r); } catch (e) { def = null; }
    if (!def || !def.prompt) continue;
    if (def.prompt + '|' + String(def.correct) === prevKey) continue;
    const q = build(type.topic.id, type.sub, def, r);
    q.id = 'fresh-' + randomSeed();
    q.source = 'fresh';
    q.difficulty = 2;
    return q;
  }
  return null;
}

/* ---------- saved progress and mistake tracking ---------- */
const STORE_KEY = 'sigmamath_tmua_v1';
function loadProgress() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { p = {}; }
  return {
    answered: Math.max(0, Number(p.answered) || 0),
    right: Math.max(0, Number(p.right) || 0),
    firstTry: Math.max(0, Number(p.firstTry) || 0),
    topics: (p.topics && typeof p.topics === 'object') ? p.topics : {},
    subtopics: (p.subtopics && typeof p.subtopics === 'object') ? p.subtopics : {},
    mistakes: Array.isArray(p.mistakes) ? p.mistakes.filter(m => m && m.id && m.snapshot) : [],
  };
}
let progress = loadProgress();
function saveProgress() { try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) {} }
function bump(map, key, field) {
  const s = map[key] || (map[key] = { answered: 0, right: 0, wrong: 0, firstTry: 0 });
  s[field] = (s[field] || 0) + 1;
}
function bumpQuestion(q, field) {
  bump(progress.topics, q.topicId, field);
  bump(progress.subtopics, q.subtopicId, field);
}
function addMistake(q) {
  if (!q || progress.mistakes.some(m => m.id === q.id)) return;
  progress.mistakes.unshift({ id: q.id, topicId: q.topicId, subtopicId: q.subtopicId, subtopic: q.subtopic, snapshot: q, at: Date.now() });
  if (progress.mistakes.length > 60) progress.mistakes.length = 60;
}
function removeMistake(id) { progress.mistakes = progress.mistakes.filter(m => m.id !== id); }
function fixCount(topicId, subtopicId) {
  return progress.mistakes.filter(m => m.topicId === topicId && (!subtopicId || m.subtopicId === subtopicId)).length;
}

/* ---------- view state and rendering ---------- */
const state = {
  topic: 'all', subtopic: 'all', mode: 'bank',
  current: null, bankPos: 0,
  wrongPicks: [], solved: false, correctNow: false,
  hintsShown: 0, solutionOpen: false, revealed: 1,
  review: false, reviewPos: 0,
};
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const ICON_BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function topicName(id) { const t = TOPIC_BY_ID[id]; return t ? t.name : 'All topics'; }
function subtopicName(topicId, subId) {
  const t = TOPIC_BY_ID[topicId];
  if (!t) return '';
  const s = t.subtopics.filter(x => x.id === subId)[0];
  return s ? s.name : '';
}
function bankList() {
  const all = buildBank();
  if (state.topic === 'all') return all;
  return all.filter(q => q.topicId === state.topic && (state.subtopic === 'all' || q.subtopicId === state.subtopic));
}

function resetQuestionState() {
  state.wrongPicks = []; state.solved = false; state.correctNow = false;
  state.hintsShown = 0; state.solutionOpen = false; state.revealed = 1;
}
function ensureCurrent() {
  if (state.review) {
    if (!progress.mistakes.length) { state.review = false; state.current = null; }
    else {
      if (state.reviewPos >= progress.mistakes.length) state.reviewPos = 0;
      state.current = progress.mistakes[state.reviewPos].snapshot;
      return;
    }
  }
  if (state.current) return;
  if (state.mode === 'bank') {
    const list = bankList();
    if (!list.length) { state.current = null; return; }
    if (state.bankPos >= list.length) state.bankPos = 0;
    state.current = list[state.bankPos];
  } else {
    state.current = makeFresh();
  }
}

function heroHtml() {
  const acc = progress.answered ? Math.round(100 * progress.firstTry / progress.answered) : 0;
  return '<header class="tmua-hero">' +
    '<div class="tmua-hero-copy"><span class="tmua-eyebrow">Admissions test</span>' +
    '<h2>TMUA preparation</h2>' +
    '<p>Practice the style of the Test of Mathematics for University Admission. Each question is multiple choice and calculator-free, with two hints and a worked solution.</p></div>' +
    '<div class="tmua-hero-stats">' +
      '<div class="tmua-stat"><b>' + progress.answered + '</b><span>Answered</span></div>' +
      '<div class="tmua-stat"><b>' + acc + '%</b><span>First try</span></div>' +
      '<div class="tmua-stat"><b>' + progress.mistakes.length + '</b><span>To review</span></div>' +
    '</div></header>';
}
function noteHtml() {
  return '<div class="tmua-note-card"><span class="tmua-note-tag">About the questions</span><p>' +
    '<b>All questions here are original.</b> They are written in the style of TMUA Paper 1 (Applications of Mathematical Knowledge) and Paper 2 (Mathematical Reasoning), using the topic list of the 2016–2023 past papers and the specimen paper. ' +
    'The question bank has <b>' + TOTAL + ' questions</b> in <b>' + TOPICS.length + ' topics</b> and <b>' + TOTAL_SUBTOPICS + ' subtopics</b>. ' +
    'The past-paper PDF provides topic tags and an answer key only, with no question text, so no real past-paper question is copied here. Real TMUA questions use 5 to 8 options; each question here uses 5, with one correct option.' +
    '</p></div>';
}
function topicCardHtml(id, name, count, meta, fixes) {
  const on = state.topic === id;
  return '<button type="button" class="tmua-topic-card' + (on ? ' on' : '') + '" data-tmua-topic="' + id + '" aria-pressed="' + on + '">' +
    '<span class="tmua-topic-name">' + esc(name) + '</span>' +
    '<span class="tmua-topic-meta">' + count + ' questions · ' + esc(meta) + '</span>' +
    (fixes ? '<span class="tmua-topic-fix">' + fixes + ' to fix</span>' : '') +
    '</button>';
}
function setupHtml() {
  const all = buildBank();
  let h = '<section class="tmua-setup">';
  h += '<div class="tmua-field"><span class="tmua-field-label">Question source</span><div class="tmua-seg" role="radiogroup" aria-label="Question source">' +
    '<button type="button" role="radio" class="tmua-seg-btn' + (state.mode === 'bank' ? ' on' : '') + '" data-tmua-mode="bank" aria-checked="' + (state.mode === 'bank') + '"><b>Question bank</b><span>' + all.length + ' original questions, sorted by subtopic</span></button>' +
    '<button type="button" role="radio" class="tmua-seg-btn' + (state.mode === 'fresh' ? ' on' : '') + '" data-tmua-mode="fresh" aria-checked="' + (state.mode === 'fresh') + '"><b>New question</b><span>Fresh numbers every time, same question types</span></button>' +
    '</div></div>';
  h += '<div class="tmua-field"><span class="tmua-field-label">Topic</span><div class="tmua-topic-grid">';
  h += topicCardHtml('all', 'Mixed practice', TOTAL, TOTAL_SUBTOPICS + ' subtopics', progress.mistakes.length);
  TOPICS.forEach(t => {
    h += topicCardHtml(t.id, t.name, t.count, t.subtopics.length + ' subtopics', fixCount(t.id, null));
  });
  h += '</div></div>';
  if (state.topic !== 'all') {
    const t = TOPIC_BY_ID[state.topic];
    const list = all.filter(q => q.topicId === t.id);
    h += '<div class="tmua-field"><span class="tmua-field-label">Subtopic in ' + esc(t.name) + '</span><div class="tmua-subtopics" role="group" aria-label="Subtopic">';
    h += '<button type="button" class="chip tmua-subtopic-chip' + (state.subtopic === 'all' ? ' on' : '') + '" data-tmua-subtopic="all" aria-pressed="' + (state.subtopic === 'all') + '">All subtopics <b>' + list.length + '</b></button>';
    t.subtopics.forEach(sub => {
      const n = list.filter(q => q.subtopicId === sub.id).length;
      const on = state.subtopic === sub.id;
      h += '<button type="button" class="chip tmua-subtopic-chip' + (on ? ' on' : '') + '" data-tmua-subtopic="' + sub.id + '" aria-pressed="' + on + '">' + esc(sub.name) + ' <b>' + n + '</b></button>';
    });
    h += '</div></div>';
  }
  h += '</section>';
  return h;
}
function barHtml() {
  const reviewBtn = progress.mistakes.length && !state.review
    ? '<button type="button" class="btn practice small" data-tmua-review>Review ' + progress.mistakes.length + (progress.mistakes.length === 1 ? ' mistake' : ' mistakes') + '</button>'
    : '';
  if (state.review) {
    return '<div class="tmua-bar"><span class="tmua-bar-set"><b>Reviewing mistakes</b> · answer a question right to clear it from the list</span>' +
      '<div class="tmua-bar-actions"><button type="button" class="btn ghost small" data-tmua-exit-review>Exit review</button></div></div>';
  }
  const t = state.topic === 'all' ? 'All topics' : topicName(state.topic);
  const sub = state.topic !== 'all' && state.subtopic !== 'all' ? ' / ' + subtopicName(state.topic, state.subtopic) : '';
  let where;
  if (state.mode === 'bank') {
    const list = bankList();
    where = 'bank question ' + (list.length ? state.bankPos + 1 : 0) + ' of ' + list.length;
  } else where = 'newly generated';
  return '<div class="tmua-bar"><span class="tmua-bar-set"><b>' + esc(t) + esc(sub) + '</b> · ' + where + '</span>' +
    (reviewBtn ? '<div class="tmua-bar-actions">' + reviewBtn + '</div>' : '') + '</div>';
}
function hintsHtml(q) {
  const hints = q.hints || [];
  if (!state.hintsShown || !hints.length) return '';
  let h = '<div class="tmua-hint-list">';
  for (let i = 0; i < Math.min(state.hintsShown, hints.length); i++) {
    const hint = hints[i];
    h += '<div class="tmua-hint"><span class="tmua-hint-ico">' + ICON_BULB + '</span><div class="tmua-hint-body">' +
      '<span class="tmua-hint-tag">Hint ' + (i + 1) + ' of ' + hints.length + '</span>' +
      (hint.text ? '<div>' + inline(hint.text) + '</div>' : '') +
      (hint.tex ? '<div class="steptex">' + K(hint.tex, true) + '</div>' : '') +
      '</div></div>';
  }
  return h + '</div>';
}
function feedbackHtml(q) {
  if (!state.solved && state.wrongPicks.length === 0) return '';
  if (state.solved && state.correctNow) {
    const second = state.wrongPicks.length > 0;
    return '<div class="mc-feedback ok" role="status"><strong>' + (second ? 'Correct on the second try.' : 'Correct.') + '</strong> ' +
      'The answer is <b>' + LETTERS[q.answer] + '</b>.' + ((second || state.review) ? ' This question is now off your review list.' : '') + '</div>';
  }
  if (state.solved && !state.correctNow) {
    const letters = state.wrongPicks.map(i => LETTERS[i]).join(' and ');
    return '<div class="mc-feedback bad" role="status"><strong>Not quite.</strong> The answer is <b>' + LETTERS[q.answer] + '</b>. ' +
      'Options ' + letters + ' were not right. Open the worked solution to see why.</div>';
  }
  return '<div class="mc-feedback warn" role="status"><strong>Not quite.</strong> Option ' + LETTERS[state.wrongPicks[0]] + ' is not the answer. ' +
    'Look again. Use a hint if you want a nudge, then pick another option. You have one more try before the answer is shown.</div>';
}
function solutionHtml(q) {
  if (!state.solved) return '';
  const steps = q.steps || [];
  if (!steps.length) return '';
  if (!state.solutionOpen) {
    return '<div class="tmua-solution-gate"><button type="button" class="btn ghost" data-tmua-show-solution>Show worked solution</button></div>';
  }
  const shown = Math.max(1, Math.min(state.revealed || 1, steps.length));
  const key = steps[0] && steps[0].lead ? steps[0].lead : '';
  let h = '<div class="tmua-solution">';
  h += '<div class="tmua-sol-head"><span class="ans-label">Worked solution</span><span class="tmua-sol-progress">Step ' + shown + ' of ' + steps.length + '</span></div>';
  if (key) h += '<div class="tmua-keyidea"><span class="tmua-keyidea-tag">Key idea</span><div>' + inline(key) + '</div></div>';
  h += '<ol class="steps">';
  for (let i = 0; i < shown; i++) {
    const st = steps[i];
    const lead = i === 0 && key ? '' : (st.lead || '');
    const tex = st.tex || '';
    h += '<li class="step"><span class="step-num" aria-hidden="true">' + (i + 1) + '</span><div class="step-body">' +
      (lead ? '<div class="step-lead">' + inline(lead) + '</div>' : '') +
      (tex ? '<div class="steptex">' + K(tex, true) + '</div>' : '') +
      '</div></li>';
  }
  h += '</ol>';
  if (shown < steps.length) {
    h += '<div class="tmua-sol-actions"><button type="button" class="btn ghost small" data-tmua-next-step>Next step &#8594;</button>' +
      '<button type="button" class="btn ghost small" data-tmua-all-steps>Show all steps</button></div>';
  }
  h += '</div>';
  return h;
}
function actionsHtml(q) {
  const hints = q.hints || [];
  const canHint = state.hintsShown < hints.length;
  let h = '<div class="mc-actions"><div class="tmua-actions-left">';
  if (hints.length) {
    h += '<button type="button" class="btn practice" data-tmua-hint' + (canHint ? '' : ' disabled') + '>' + ICON_BULB +
      (canHint ? 'Hint ' + (state.hintsShown + 1) + ' of ' + hints.length : 'All hints shown') + '</button>';
  }
  h += '<button type="button" class="btn ghost" data-tmua-next>' + (state.solved ? 'Next question' : 'Skip to next') + ' &#8594;</button>';
  h += '</div></div>';
  return h;
}
function cardHtml() {
  const q = state.current;
  if (!q) return '<article class="tmua-card"><div class="empty-card inline"><h2>No question yet</h2><p>Pick a topic or subtopic above, then start again.</p></div></article>';
  const t = TOPIC_BY_ID[q.topicId];
  let h = '<article class="tmua-card" id="tmuaCard">';
  h += '<div class="tmua-card-top"><div class="tmua-tags">' +
    '<span class="pill pill-topic">' + esc(t ? t.name : 'TMUA') + '</span>' +
    (q.subtopic ? '<span class="pill tmua-sub-pill">' + esc(q.subtopic) + '</span>' : '') +
    '<span class="pill tmua-source-pill" title="Original question, written in the style of ' + (q.paper === 'Paper 2' ? 'TMUA Paper 2 (Mathematical Reasoning)' : 'TMUA Paper 1 (Applications of Mathematical Knowledge)') + ' from the 2016–2023 past papers and the specimen paper.">Original · ' + esc(q.paper) + ' style</span>' +
    '<span class="qstat-chip nocalc-chip">No calculator</span>' +
    (state.review ? '<span class="qstat-chip time-chip">Review</span>' : '') +
    '</div>' +
    '<span class="tmua-card-pos">' + (q.source === 'bank' ? 'Bank question' : 'New question') + '</span></div>';
  h += '<p class="qprompt">' + inline(q.prompt) + '</p>';
  if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  h += '<div class="mc-options" role="group" aria-label="Answer options">';
  q.options.forEach((opt, i) => {
    const pickedWrong = state.wrongPicks.indexOf(i) !== -1;
    let cls = 'mc-option';
    if (pickedWrong) cls += ' is-wrong locked';
    if (state.solved) {
      cls += ' locked';
      if (i === q.answer) cls += ' is-correct';
      else if (!pickedWrong) cls += ' faded';
    }
    const disabled = state.solved || pickedWrong;
    h += '<button type="button" class="' + cls + '" data-tmua-opt="' + i + '"' + (disabled ? ' disabled' : '') + ' aria-pressed="' + (pickedWrong || (state.solved && i === q.answer)) + '">' +
      '<span class="mc-letter" aria-hidden="true">' + LETTERS[i] + '</span><span class="mc-opt-tex">' + K(opt, false) + '</span></button>';
  });
  h += '</div>';
  h += hintsHtml(q);
  h += feedbackHtml(q);
  h += solutionHtml(q);
  h += actionsHtml(q);
  h += '</article>';
  return h;
}

function render() {
  const host = document.getElementById('tmuaHost');
  if (!host) return;
  ensureCurrent();
  host.innerHTML = '<div class="tmua-page">' +
    '<section class="tmua-panel">' + heroHtml() + noteHtml() + setupHtml() + '</section>' +
    barHtml() + cardHtml() + '</div>';
}

function setTopic(topicId) {
  if (topicId !== 'all' && !TOPIC_BY_ID[topicId]) return;
  state.topic = topicId; state.subtopic = 'all';
  state.review = false; state.current = null; state.bankPos = 0;
  resetQuestionState(); ensureCurrent(); render();
}
function setSubtopic(subId) {
  if (state.topic === 'all') return;
  const t = TOPIC_BY_ID[state.topic];
  if (subId !== 'all' && !t.subtopics.some(s => s.id === subId)) return;
  state.subtopic = subId; state.review = false; state.current = null; state.bankPos = 0;
  resetQuestionState(); ensureCurrent(); render();
}
function setMode(mode) {
  if (mode !== 'bank' && mode !== 'fresh') return;
  if (state.mode === mode) return;
  state.mode = mode; state.review = false; state.current = null; state.bankPos = 0;
  resetQuestionState(); ensureCurrent(); render();
}
function startReview() {
  if (!progress.mistakes.length) return;
  state.review = true; state.reviewPos = 0; state.current = progress.mistakes[0].snapshot;
  resetQuestionState(); render();
}
function exitReview() {
  state.review = false; state.current = null; resetQuestionState(); ensureCurrent(); render();
}
function pickOption(idx) {
  const q = state.current;
  if (!q || state.solved || idx < 0 || idx >= q.options.length) return;
  if (state.wrongPicks.indexOf(idx) !== -1) return;
  if (idx === q.answer) {
    const firstTry = state.wrongPicks.length === 0;
    state.solved = true; state.correctNow = true;
    if (firstTry) {
      progress.answered++; progress.right++; progress.firstTry++;
      bumpQuestion(q, 'answered'); bumpQuestion(q, 'right'); bumpQuestion(q, 'firstTry');
    } else {
      progress.right++; bumpQuestion(q, 'right');
    }
    if (state.review || !firstTry) removeMistake(q.id);
    saveProgress();
    state.solutionOpen = true; state.revealed = 1;
    render();
    return;
  }
  if (state.wrongPicks.length === 0) {
    state.wrongPicks.push(idx);
    progress.answered++; bumpQuestion(q, 'answered'); bumpQuestion(q, 'wrong');
    addMistake(q);
    saveProgress();
  } else {
    state.wrongPicks.push(idx);
    state.solved = true; state.correctNow = false;
    bumpQuestion(q, 'wrong');
    saveProgress();
    state.solutionOpen = false; state.revealed = 0;
  }
  render();
}
function nextQuestion() {
  resetQuestionState();
  if (state.review) {
    const list = progress.mistakes;
    if (!list.length) { state.review = false; state.current = null; ensureCurrent(); }
    else {
      state.reviewPos = (state.reviewPos + 1) % list.length;
      state.current = list[state.reviewPos].snapshot;
    }
  } else if (state.mode === 'bank') {
    const list = bankList();
    if (list.length) { state.bankPos = (state.bankPos + 1) % list.length; state.current = list[state.bankPos]; }
    else state.current = null;
  } else {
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
  const subBtn = t.closest('[data-tmua-subtopic]');
  if (subBtn) { setSubtopic(subBtn.getAttribute('data-tmua-subtopic')); return; }
  const modeBtn = t.closest('[data-tmua-mode]');
  if (modeBtn) { setMode(modeBtn.getAttribute('data-tmua-mode')); return; }
  const optBtn = t.closest('[data-tmua-opt]');
  if (optBtn) { pickOption(Number(optBtn.getAttribute('data-tmua-opt'))); return; }
  if (t.closest('[data-tmua-hint]')) {
    const hints = state.current && state.current.hints ? state.current.hints : [];
    state.hintsShown = Math.min(hints.length, state.hintsShown + 1);
    render(); return;
  }
  if (t.closest('[data-tmua-show-solution]')) { state.solutionOpen = true; state.revealed = 1; render(); return; }
  if (t.closest('[data-tmua-next-step]')) {
    const n = state.current && state.current.steps ? state.current.steps.length : 1;
    state.revealed = Math.min(n, (state.revealed || 1) + 1); render(); return;
  }
  if (t.closest('[data-tmua-all-steps]')) {
    const n = state.current && state.current.steps ? state.current.steps.length : 1;
    state.revealed = n; render(); return;
  }
  if (t.closest('[data-tmua-review]')) { startReview(); return; }
  if (t.closest('[data-tmua-exit-review]')) { exitReview(); return; }
  if (t.closest('[data-tmua-next]')) { nextQuestion(); return; }
});

MC.tmua = { render, topics: TOPICS, total: TOTAL, subtopics: TOTAL_SUBTOPICS, bank: buildBank };
})(typeof window !== 'undefined' ? window : globalThis);
