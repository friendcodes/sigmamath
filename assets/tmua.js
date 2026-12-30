/* TMUA preparation: past-paper question bank (real TMUA questions plus original question types) and fresh multiple-choice generator */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U;

function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
/* The offline build embeds paper images as data URIs in MC.paperImages; the live site uses the file path. */
function imgSrc(path) { return (MC.paperImages && MC.paperImages[path]) || path; }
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
function linShift(v) { return v === 0 ? 'x' : v > 0 ? 'x - ' + v : 'x + ' + (-v); }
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
  const steps = def.steps || [];
  const leads = steps.map(st => String((st && st.lead) || '').trim()).filter(Boolean);
  const out = [];
  if (leads[0]) out.push({ text: leads[0] });
  if (leads.length > 1 && leads[1] !== leads[0]) out.push({ text: leads[1] });
  else if (leads.length > 2 && leads[2] !== leads[0]) out.push({ text: leads[2] });
  if (!out.length) out.push({ text: 'Read the question and write down the values you are given. Decide which rule links them to what you need to find.' });
  if (out.length < 2) out.push({ text: 'Work out your own value first. Check the signs and the order of operations, then compare with the options.' });
  return out.slice(0, 3);
}
function cleanWrongs(correct, candidates, fallback) {
  const seen = new Set([String(correct)]), out = [];
  const add = v => { if (v === null || v === undefined) return; const s = String(v); if (seen.has(s)) return; seen.add(s); out.push(s); };
  (candidates || []).forEach(add);
  let i = 0;
  while (out.length < 4 && i < 80) { i++; add(fallback ? fallback(i) : String(i)); }
  return out.slice(0, 4);
}
function build(topicId, sub, def, r) {
  const correct = String(def.correct);
  const seen = new Set([correct]), wrongs = [];
  (def.wrongs || []).forEach(w => { const s = String(w); if (!seen.has(s)) { seen.add(s); wrongs.push(s); } });
  let guard = 0;
  while (wrongs.length < 4 && guard < 200) {
    guard++;
    let s;
    if (/^-?\d+$/.test(correct)) {
      const step = Math.ceil(guard / 2);
      s = String(Number(correct) + (guard % 2 === 1 ? step : -step));
    } else {
      s = wrongs.length === 0 ? '\\text{None of these}' : String(guard);
    }
    if (!seen.has(s)) { seen.add(s); wrongs.push(s); }
  }
  const opts = [{ tex: correct, ok: true }].concat(wrongs.slice(0, 4).map(tex => ({ tex, ok: false })));
  for (let i = opts.length - 1; i > 0; i--) { const j = r.int(0, i), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  const paper = def.paper || ((topicId === 'logic' || (topicId === 'number' && sub.id === 'num-proof')) ? 'Paper 2' : 'Paper 1');
  return {
    topicId, subtopicId: sub.id, subtopic: sub.name,
    prompt: def.prompt, tex: def.tex || '', options: opts.map(o => o.tex),
    answer: opts.findIndex(o => o.ok), steps: def.steps || [], hints: hintsFor(def),
    difficulty: def.difficulty || 2, paper,
  };
}

/* ---------- topics, subtopics and question types ---------- */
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
    const qx = q === 1 ? 'x' : q + 'x';
    return {
      prompt: 'Find the coefficient of $x^{' + j + '}$ in the expansion of $(' + p + ' + ' + qx + ')^{' + n + '}$.',
      tex: '(' + p + ' + ' + qx + ')^{' + n + '}', correct: String(coeff),
      wrongs: numWrongs(coeff, [prev, next, U.nCr(n, j) * p * q, -coeff]),
      steps: [
        { lead: 'The general term of $(a + bx)^{n}$ is $\\binom{n}{r}a^{n-r}(bx)^{r}$.', tex: '\\binom{' + n + '}{' + j + '} ' + p + '^{' + (n - j) + '} (' + qx + ')^{' + j + '}' },
        { lead: 'Multiply out the coefficient', tex: U.nCr(n, j) + ' \\times ' + Math.pow(p, n - j) + ' \\times ' + Math.pow(q, j) + ' = ' + coeff },
      ],
    };
  },
  function (r) {
    const r1 = r.int(-3, 3), r2 = r.int(-3, 3), r3 = r.int(-4, 4);
    const s1 = r1 + r2 + r3, s2 = r1 * r2 + r1 * r3 + r2 * r3, s3 = r1 * r2 * r3;
    const poly = 'x^{3}' + term(-s1, 2) + term(s2, 1) + term(-s3, 0);
    return {
      hints: [
        { text: 'For a cubic $ax^{3} + bx^{2} + cx + d = 0$, the sum of the roots is $-\\frac{b}{a}$.' },
        { text: 'Read off $a$ and $b$ from $' + poly + ' = 0$: here $a = 1$ and $b = ' + (-s1) + '$.' },
      ],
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
      hints: [
        { text: 'Complete the square on $f(x) = ' + poly + '$.' },
        { text: 'The minimum value is the constant left after completing the square; it occurs at the $x$-value that makes the square zero.' },
      ],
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
      hints: [
        { text: 'Use $u_n = a + (n - 1)d$ with $a = ' + a + '$ and $d = ' + d + '$.' },
        { text: 'Substitute $n = ' + n + '$ into $' + a + ' + (' + n + ' - 1) \\times (' + d + ')$.' },
      ],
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
      hints: [
        { text: 'Use $S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$ with $n = ' + n + '$, $a = ' + a + '$, $d = ' + d + '$.' },
        { text: 'Work out the bracket $2(' + a + ') + ' + (n - 1) + ' \\times (' + d + ')$ first, then multiply by $\\frac{' + n + '}{2}$.' },
      ],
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
      hints: [
        { text: 'Use $S_n = \\frac{a(r^{n} - 1)}{r - 1}$ with $a = ' + a + '$, $r = ' + ratio + '$, $n = ' + n + '$.' },
        { text: 'Work out $' + ratio + '^{' + n + '} = ' + Math.pow(ratio, n) + '$ first, then simplify the fraction.' },
      ],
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
      hints: [
        { text: 'Start at $u_1 = ' + a + '$ and apply the rule three times.' },
        { text: 'Find $u_2$ first, then use it to get $u_3$, then use $u_3$ to get $u_4$.' },
      ],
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
      hints: [
        { text: 'Differentiate $y = ' + f + '$ term by term to get $\\frac{dy}{dx}$.' },
        { text: 'Substitute $x = ' + x0 + '$ into $\\frac{dy}{dx}$ to find the gradient at that point.' },
      ],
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
    const uT = a === 0 ? 'x' : a > 0 ? 'x + ' + a : 'x - ' + (-a);
    const vT = b === 0 ? 'x' : b > 0 ? 'x + ' + b : 'x - ' + (-b);
    const f = '\\frac{' + uT + '}{' + vT + '}';
    return {
      prompt: 'Find the gradient of $y = ' + f + '$ at the point where $x = ' + x0 + '$.',
      tex: 'y = ' + f, correct: fracTex(num, den),
      wrongs: cleanWrongs(fracTex(num, den), [fracTex(-num, den), fracTex(a - b, x0 + b), fracTex(num, x0 + b + 1), fracTex(2 * num, den), fracTex(a - b, x0 + b + 1), fracTex(-num, den * 2), fracTex(num, den * 2)], i => fracTex(num + i, den)),
      steps: [
        { lead: 'Use the quotient rule with $u = ' + uT + '$ and $v = ' + vT + '$', tex: '\\frac{dy}{dx} = \\frac{v \\cdot 1 - u \\cdot 1}{v^{2}} = \\frac{' + num + '}{(' + vT + ')^{2}}' },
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
      hints: [
        { text: 'Differentiate $y = ' + f + '$ once to get $\\frac{dy}{dx}$, then again to get $\\frac{d^{2}y}{dx^{2}}$.' },
        { text: 'Substitute $x = ' + x0 + '$ into the second derivative and simplify.' },
      ],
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
    const innerTex = (p === 1 ? 'x' : p + 'x') + (q === 0 ? '' : (q > 0 ? ' + ' + q : ' - ' + (-q)));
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
      hints: [
        { text: 'Integrate each term separately: $\\frac{' + a + '}{x}$ gives $' + a + '\\ln x$, and the constant $' + b + '$ gives $' + (b === 1 ? 'x' : b + 'x') + '$.' },
        { text: 'Substitute the limits $1$ and $' + k + '$, remembering that $\\ln 1 = 0$.' },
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
      hints: [
        { text: 'The area is $\\int_{0}^{' + k + '} x^{2}\\,dx$.' },
        { text: 'Integrate to get $\\frac{x^{3}}{3}$, then substitute the upper limit $' + k + '$ and the lower limit $0$.' },
      ],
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
      hints: [
        { text: 'Use the exact value table for special angles. $' + it.expr + '$ is a standard angle.' },
        { text: 'For angles above $90^\\circ$, use symmetry with a reference angle of $30^\\circ$, $45^\\circ$ or $60^\\circ$.' },
      ],
      prompt: 'What is the exact value of $' + it.expr + '$?',
      tex: it.expr, correct: it.ans, wrongs: it.wrongs.slice(),
      steps: [{ lead: 'Use the exact values for special angles', tex: it.expr + ' = ' + it.ans }],
    };
  },
  function (r) {
    const rad = r.int(2, 9), pair = r.pick([[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 6], [5, 6]]);
    const m = pair[0], d = pair[1], theta = piFrac(m, d), ans = piFrac(rad * m, d);
    return {
      hints: [
        { text: 'Use $s = r\\theta$ with $r = ' + rad + '$ cm and $\\theta = ' + theta + '$ radians.' },
        { text: 'Multiply the radius by the angle in radians, keeping $\\pi$ in the answer.' },
      ],
      prompt: 'A circle has radius $' + rad + '$ cm. A sector has angle $' + theta + '$ radians. Find the arc length of the sector, in cm.',
      tex: 'r = ' + rad + ', \\quad \\theta = ' + theta, correct: ans,
      wrongs: cleanWrongs(ans, [piFrac(rad * m * 2, d), piFrac(rad * m, d * 2), piFrac(rad * rad * m, 2 * d), piFrac(rad * m * m, d), piFrac((rad + 1) * m, d)], i => piFrac(rad * m * (i + 2), d)),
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
      hints: [
        { text: 'Draw a right triangle with opposite side $' + p + '$ and hypotenuse $' + hyp + '$; the adjacent side is then $' + o + '$.' },
        { text: 'Now use $' + (askTan ? '\\tan\\theta = \\frac{\\text{opposite}}{\\text{adjacent}}' : '\\cos\\theta = \\frac{\\text{adjacent}}{\\text{hypotenuse}}') + '$.' },
      ],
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
      hints: [
        { text: 'Use $\\cos 2\\theta = 1 - 2\\sin^{2}\\theta$ with $\\sin\\theta = ' + fracTex(p, hyp) + '$.' },
        { text: 'Square the fraction, multiply by 2, then subtract the result from 1.' },
      ],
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
      hints: [
        { text: 'Write $' + a + '\\sin x + ' + b + '\\cos x$ as $R\\sin(x + \\alpha)$, where $R = \\sqrt{a^{2} + b^{2}}$.' },
        { text: 'The maximum value is $R = \\sqrt{' + a + '^{2} + ' + b + '^{2}}$.' },
      ],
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
    const fx = a + 'x' + term(b, 0);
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
      hints: [
        { text: 'Complete the square on $f(x) = ' + poly + '$ to write it as $(x - h)^{2} + k$.' },
        { text: 'The minimum value is the constant $k$ left after completing the square, at $x = ' + h + '$.' },
      ],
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
      wrongs: cleanWrongs('(' + nx + ', ' + ny + ')', ['(' + (x0 - a) + ', ' + ny + ')', '(' + nx + ', ' + (y0 - b) + ')', '(' + (x0 - a) + ', ' + (y0 - b) + ')', '(' + (x0 + b) + ', ' + (y0 + a) + ')', '(' + (x0 + 2 * a) + ', ' + ny + ')'], i => '(' + (nx + i) + ', ' + ny + ')'),
      steps: [
        { lead: 'Inside the bracket, replace $x$ by $x - a$, so the graph shifts by $+a$ in $x$.', tex: 'x\\text{-coordinate}: ' + addVal(String(x0), a) + ' = ' + nx },
        { lead: 'Outside the bracket, add $b$ to the $y$-coordinate', tex: 'y\\text{-coordinate}: ' + addVal(String(y0), b) + ' = ' + ny },
      ],
    };
  },
  function (r) {
    const a = r.int(-3, 3), b = r.int(1, 5), k = r.int(-3, 3);
    const gk = k * k - b, val = 2 * gk + a;
    const at = a === 0 ? '' : (a > 0 ? '+ ' + a : '- ' + (-a));
    return {
      hints: [
        { text: 'Work from the inside out: first find $g(' + k + ') = (' + k + ')^{2} - ' + b + '$.' },
        { text: 'Put that result into $f$, which doubles it and then adds $' + a + '$.' },
      ],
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
      hints: [
        { text: 'Substitute $t = ' + t + '$ into $N = ' + A + ' \\times 2^{t}$.' },
        { text: 'Work out $2^{' + t + '}$ first, then multiply by $' + A + '$.' },
      ],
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
    const lineT = 'y = ' + lineExpr(2, c0);
    return {
      prompt: 'The line $L$ has equation $' + lineT + '$. A line perpendicular to $L$ passes through the point $(' + x1 + ', ' + y1 + ')$. Find the $y$-intercept of this perpendicular line.',
      tex: 'L: ' + lineT, correct: String(b),
      wrongs: numWrongs(b, [y1 - 2 * x1, y1 + 2 * x1, y1 - x1 / 2, -b, c0]),
      steps: [
        { lead: 'The gradient of $L$ is 2, so the perpendicular gradient is $-\\frac{1}{2}$.', tex: 'm_{\\perp} = -\\frac{1}{2}' },
        { lead: 'Use $y - y_1 = m(x - x_1)$ and find the intercept', tex: 'y = -\\frac{1}{2}(' + linShift(x1) + ')' + term(y1, 0) + ' \\Rightarrow y = -\\frac{1}{2}x' + term(b, 0) },
      ],
    };
  },
  function (r) {
    const x1 = r.int(-5, 5), y1 = r.int(-5, 5), x2 = x1 + 2 * r.int(1, 4), y2 = y1 + 2 * r.int(-4, 4);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return {
      prompt: 'Find the midpoint of the line segment joining $(' + x1 + ', ' + y1 + ')$ and $(' + x2 + ', ' + y2 + ')$.',
      tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')', correct: '(' + mx + ', ' + my + ')',
      wrongs: cleanWrongs('(' + mx + ', ' + my + ')', ['(' + (x1 + x2) + ', ' + (y1 + y2) + ')', '(' + my + ', ' + mx + ')', '(' + (mx + 1) + ', ' + my + ')', '(' + mx + ', ' + (my - 1) + ')', '(' + (-mx) + ', ' + my + ')', '(' + (mx - 1) + ', ' + (my + 1) + ')'], i => '(' + (mx + i) + ', ' + (my + i) + ')'),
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
      hints: [
        { text: 'Use the triangle area formula with base $' + b + '$ cm and perpendicular height $' + h + '$ cm.' },
        { text: 'Multiply the base by the height, then halve the result.' },
      ],
      prompt: 'A triangle has base $' + b + '$ cm and perpendicular height $' + h + '$ cm. Find its area in cm$^{2}$.',
      tex: 'b = ' + b + ', \\quad h = ' + h, correct: String(area),
      wrongs: numWrongs(area, [b * h, b + h, area + b, 2 * (b + h)]),
      steps: [{ lead: 'Use area $= \\frac{1}{2} \\times \\text{base} \\times \\text{height}$', tex: '\\frac{1}{2} \\times ' + b + ' \\times ' + h + ' = ' + area }],
    };
  },
  function (r) {
    const rad = r.int(2, 10), ans = rad * rad + '\\pi';
    return {
      hints: [
        { text: 'Use $A = \\pi r^{2}$ with radius $r = ' + rad + '$ cm.' },
        { text: 'Square the radius first, then multiply by $\\pi$.' },
      ],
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
      hints: [
        { text: 'A sector is the fraction $\\frac{' + deg + '}{360}$ of the whole circle.' },
        { text: 'Multiply that fraction by the full circle area $\\pi r^{2}$ with $r = ' + rad + '$.' },
      ],
      prompt: 'A sector of a circle has radius $' + rad + '$ cm and angle $' + deg + '^\\circ$. Find its area in terms of $\\pi$.',
      tex: 'r = ' + rad + ', \\quad \\theta = ' + deg + '^\\circ', correct: ans,
      wrongs: cleanWrongs(ans, [piFrac(rad * rad * deg, 180), piFrac(rad * deg, 360), piFrac(rad * rad * deg, 720), piFrac(2 * rad * rad * deg, 360), piFrac(rad * rad * deg, 90), piFrac(rad * deg, 180)], i => piFrac(rad * rad * deg * i, 720)),
      steps: [{ lead: 'Use area $= \\frac{\\theta}{360} \\times \\pi r^{2}$', tex: '\\frac{' + deg + '}{360} \\times \\pi \\times ' + rad + '^{2} = ' + ans }],
    };
  },
];

const numberTemplates = [
  function (r) {
    const n = r.int(4, 12), a = r.int(-4, 4), b = r.int(-5, 5), d = r.pick([5, 6, 7, 9, 11]);
    const N = n * n * n + a * n + b, rem = ((N % d) + d) % d, q = (N - rem) / d;
    const f = 'n^{3}' + term(a, 1, 'n') + term(b, 0);
    return {
      hints: [
        { text: 'Substitute $n = ' + n + '$ into $' + f + '$ first, then divide the result by $' + d + '$.' },
        { text: 'Write the value as $' + d + 'q + r$ with $0 \\le r < ' + d + '$. The remainder $r$ is your answer.' },
      ],
      prompt: 'Find the remainder when $' + f + '$ is divided by $' + d + '$, where $n = ' + n + '$.',
      tex: f + ' \\div ' + d + ', \\quad n = ' + n, correct: String(rem),
      wrongs: cleanWrongs(rem, [String((rem + 1) % d), String((rem + 2) % d), String((rem + 3) % d), String((rem + 4) % d)]),
      steps: [
        { lead: 'Substitute $n = ' + n + '$ into the expression', tex: f + ' = ' + N },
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
      hints: [
        { text: 'A prime number has exactly two factors: 1 and itself.' },
        { text: 'Test each option for divisibility by small primes such as 2, 3, 5 and 7. One option has no such factor.' },
      ],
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
      hints: [
        { text: 'Write down the factor pairs of $' + n + '$: $1 \\times ' + n + '$, and so on up to the square root.' },
        { text: 'Each pair gives two factors, unless the pair is $\\sqrt{' + n + '} \\times \\sqrt{' + n + '}$, which gives only one.' },
      ],
      prompt: 'How many positive factors (divisors) does $' + n + '$ have?',
      tex: n, correct: String(c),
      wrongs: numWrongs(c, [c + 1, c - 1, n / 2, 2, c + 2]),
      steps: [{ lead: 'List the factor pairs of $' + n + '$.', tex: '\\text{Number of factors} = ' + c }],
    };
  },
  function () {
    return {
      prompt: 'For any integer $n$, what is the largest number that always divides the product $n(n+1)(n+2)$?',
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
      hints: [
        { text: 'A single counterexample defeats "all". The negation is "there is at least one ... who does not ...".' },
        { text: 'Apply that pattern to "All students study maths": keep "some students" and negate "study maths".' },
      ],
      prompt: 'What is the negation of the statement "All students study maths"?',
      correct: '\\text{Some students do not study maths}',
      wrongs: ['\\text{No students study maths}', '\\text{All students do not study maths}', '\\text{Some students study maths}', '\\text{No student fails to study maths}'],
      steps: [{ lead: 'The negation of "all $A$ are $B$" is "some $A$ are not $B$".', tex: '\\neg(\\forall x)\\, \\Rightarrow (\\exists x)\\,\\neg' }],
    };
  },
  function () {
    return {
      hints: [
        { text: 'The converse swaps the if-part and the then-part of the statement.' },
        { text: 'Here the hypothesis is $x > 3$ and the conclusion is $x > 1$. Start with "If $x > 1$, then ..." and put the old hypothesis second.' },
      ],
      prompt: 'Consider the statement "If $x > 3$, then $x > 1$." Which statement is its converse?',
      correct: '\\text{If } x > 1 \\text{ then } x > 3',
      wrongs: ['\\text{If } x \\le 3 \\text{ then } x \\le 1', '\\text{If } x \\le 1 \\text{ then } x \\le 3', '\\text{If } x < 3 \\text{ then } x < 1', '\\text{If } x > 1 \\text{ then } x \\ge 3'],
      steps: [{ lead: 'The converse swaps the hypothesis and the conclusion.', tex: 'P \\Rightarrow Q \\quad \\rightsquigarrow \\quad Q \\Rightarrow P' }],
    };
  },
  function () {
    return {
      hints: [
        { text: 'The contrapositive is "if not $Q$, then not $P$". It is logically equivalent to the original statement.' },
        { text: 'Here $P$ is "$n$ is even" and $Q$ is "$n^{2}$ is even". Negate both and reverse the order.' },
      ],
      prompt: 'The statement is "If $n$ is even, then $n^{2}$ is even." Which statement is its contrapositive?',
      correct: '\\text{If } n^{2} \\text{ is odd then } n \\text{ is odd}',
      wrongs: ['\\text{If } n^{2} \\text{ is even then } n \\text{ is even}', '\\text{If } n \\text{ is odd then } n^{2} \\text{ is odd}', '\\text{If } n \\text{ is even then } n^{2} \\text{ is odd}', '\\text{If } n^{2} \\text{ is odd then } n \\text{ is even}'],
      steps: [{ lead: 'The contrapositive is "if not $Q$, then not $P$". It has the same truth value as the original.', tex: 'P \\Rightarrow Q \\quad \\equiv \\quad \\neg Q \\Rightarrow \\neg P' }],
    };
  },
  function () {
    return {
      hints: [
        { text: 'The negation of "there exists $x$ with $P(x)$" is "for all $x$, $P(x)$ is false".' },
        { text: 'Here $P(x)$ is $f(x) = 0$, so its negation is $f(x) \\ne 0$ for every real $x$.' },
      ],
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
      hints: [
        { text: 'A single counterexample defeats "every". Look for a prime number that is not odd.' },
        { text: 'The number $2$ is prime and even, so the negation is "there is a prime number that is not odd".' },
      ],
      prompt: 'What is the negation of the statement "Every prime number is odd"?',
      correct: '\\text{There is a prime number that is not odd}',
      wrongs: ['\\text{Every prime number is even}', '\\text{No prime number is odd}', '\\text{There is an odd prime number}', '\\text{Every odd number is prime}'],
      steps: [{ lead: 'To disprove "every prime is odd", you only need one counterexample: an even prime. The number 2 is prime and even.', tex: '\\neg(\\forall p)\\,\\text{odd}(p) \\equiv (\\exists p)\\,\\neg\\text{odd}(p)' }],
    };
  },
  function () {
    return {
      hints: [
        { text: 'Write $12 = 3 \\times 4$ and note that 3 and 4 are coprime, so a multiple of 12 is a multiple of both.' },
        { text: 'Test a multiple of 12 such as $24$ against each option to rule out the ones that can fail.' },
      ],
      prompt: 'If $n$ is a multiple of 12, which statement must be true?',
      correct: 'n \\text{ is divisible by 3 and by 4}',
      wrongs: ['n \\text{ is divisible by 8}', 'n \\text{ is a square number}', 'n \\text{ is divisible by 5}', 'n \\text{ is odd}'],
      steps: [{ lead: '$12 = 3 \\times 4$ and 3 and 4 are coprime, so any multiple of 12 is divisible by both 3 and 4.', tex: '12 \\mid n \\Rightarrow 3 \\mid n \\text{ and } 4 \\mid n' }],
    };
  },
  function () {
    return {
      hints: [
        { text: '"All mathematicians like puzzles" does not mean everyone who likes puzzles is a mathematician.' },
        { text: 'Asha likes puzzles, so she could be a mathematician or not. Nothing certain follows about her.' },
      ],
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
      hints: [
        { text: 'Use the chain rule: $\\frac{dy}{dt} = \\frac{dy}{dx} \\times \\frac{dx}{dt}$.' },
        { text: 'Differentiate $y = x^{3}$ to get $\\frac{dy}{dx} = 3x^{2}$, then substitute $x = ' + x0 + '$ and $\\frac{dx}{dt} = ' + c + '$.' },
      ],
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
    const at = a === 0 ? '' : (a > 0 ? ' + ' + a : ' - ' + (-a));
    const yBase = 'x^{2}' + term(a, 1);
    return {
      hints: [
        { text: 'Integrate $\\frac{dy}{dx} = 2x' + at + '$ to get $y = ' + yBase + ' + C$.' },
        { text: 'Use the point $(0, ' + c + ')$ to find $C$, then substitute $x = ' + k + '$ into your equation for $y$.' },
      ],
      prompt: 'A curve satisfies $\\frac{dy}{dx} = 2x' + at + '$ and passes through $(0, ' + c + ')$. Find $y$ when $x = ' + k + '$.',
      tex: '\\frac{dy}{dx} = 2x' + at + ', \\quad y(0) = ' + c, correct: String(val),
      wrongs: numWrongs(val, [2 * k + a, k * k + a + c, val + c, 2 * k * k + a * k + c]),
      steps: [
        { lead: 'Integrate', tex: 'y = ' + yBase + ' + C' },
        { lead: 'Use $y(0) = ' + c + '$ to get $C = ' + c + '$, then substitute $x = ' + k + '$', tex: 'y = ' + k + '^{2}' + term(a * k, 0) + term(c, 0) + ' = ' + val },
      ],
    };
  },
  function (r) {
    const p = r.int(2, 4), val = 2 * p * p * p;
    return {
      hints: [
        { text: 'Differentiate $f(x) = x^{3} - ' + (3 * p * p) + 'x$ and set the derivative equal to zero to find the stationary points.' },
        { text: 'Use the second derivative $6x$ to see which point is the maximum, then substitute it into $f$.' },
      ],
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
      hints: [
        { text: 'The order of the team does not matter, so use $\\binom{' + n + '}{' + j + '}$.' },
        { text: 'Work out $\\frac{' + n + '!}{' + j + '!\\,(' + n + ' - ' + j + ')!}$, cancelling common factors before you multiply.' },
      ],
      prompt: 'A team of $' + j + '$ people is chosen from $' + n + '$ people. In how many ways can this be done?',
      tex: '\\binom{' + n + '}{' + j + '}', correct: String(val),
      wrongs: numWrongs(val, [perm, U.nCr(n, j - 1), U.nCr(n - 1, j), n * j]),
      steps: [{ lead: 'Order does not matter, so use $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$.', tex: '\\binom{' + n + '}{' + j + '} = \\frac{' + n + '!}{' + j + '!\\,' + (n - j) + '!} = ' + val }],
    };
  },
  function (r) {
    const n = r.int(5, 7), j = r.int(2, 3), perm = U.fact(n) / U.fact(n - j), comb = U.nCr(n, j);
    return {
      hints: [
        { text: 'The prizes are different, so order matters: use $^{' + n + '}P_{' + j + '}$.' },
        { text: 'Work out $\\frac{' + n + '!}{(' + n + ' - ' + j + ')!}$.' },
      ],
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
          hints: [
        { text: 'Use $u_n = ar^{n-1}$ with $a = ' + a + '$, $r = ' + ratio + '$, $n = ' + n + '$.' },
        { text: 'Work out $' + ratio + '^{' + (n - 1) + '} = ' + Math.pow(ratio, n - 1) + '$, then multiply by $' + a + '$.' },
      ],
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
    hints: [
      { text: 'The sum to infinity is $S_\\infty = \\frac{a}{1 - r}$ with $a = ' + a + '$ and $r = \\frac{' + rn + '}{' + rd + '}$.' },
      { text: 'Simplify $1 - \\frac{' + rn + '}{' + rd + '} = \\frac{' + (rd - rn) + '}{' + rd + '}$, then divide.' },
    ],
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
  const u = 'x' + (a === 0 ? '' : (a > 0 ? ' + ' + a : ' - ' + (-a)));
  const v = 'x^{2}' + (b === 0 ? '' : (b > 0 ? ' + ' + b : ' - ' + (-b)));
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
      const curveT = a === 1 ? 'x^{2}' : a + 'x^{2}';
    return {
      prompt: 'The curve $y = ' + curveT + '$ has a tangent at the point where $x = ' + x0 + '$. Find the gradient of the normal at this point.',
      tex: 'y = ' + curveT, correct: m,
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
    hints: [
      { text: rule },
      { text: 'Apply that rule to the point $(' + x0 + ', ' + y0 + ')$ to get the new coordinates.' },
    ],
    prompt: 'The graph $y = f(x)$ passes through $(' + x0 + ', ' + y0 + ')$. Find the image of this point on the graph $' + expr + '$.',
    tex: expr, correct: ans,
    wrongs: cleanWrongs(ans, ['(' + x0 + ', ' + y0 + ')', '(' + (-x0) + ', ' + (-y0) + ')', '(' + y0 + ', ' + x0 + ')', '(' + (x0 + 1) + ', ' + y0 + ')', '(' + x0 + ', ' + (y0 + 1) + ')'], i => '(' + (x0 + i + 2) + ', ' + y0 + ')'),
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
          hints: [
        { text: 'Factorise $' + c.expr + '$ to see why it is always divisible by $' + c.div + '$.' },
        { text: 'Test $n = 1$ to eliminate some options, then use the factorisation to prove the rest.' },
      ],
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
          hints: [
        { text: 'A counterexample must make the statement false. Test each option in "' + c.stmt + '".' },
        { text: 'Check the key property in the statement (prime, odd, multiple of 3) for each option.' },
      ],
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
  const ans = String(val) + unit;
  return {
    prompt: 'The side length $x$ of a square increases at a constant rate of $' + k + '$ cm per second. Find the rate of increase of the area when $x = ' + x0 + '$ cm.',
    tex: 'A = x^{2}, \\quad \\frac{dx}{dt} = ' + k, correct: ans,
    wrongs: cleanWrongs(ans, [String(x0 * k) + unit, String(x0 * x0 * k) + unit, String(2 * x0) + unit, String(2 * k) + unit, String(4 * x0 * k) + unit, String(val + 1) + unit, String(val * 2) + unit], i => String(val + i + 2) + unit),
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
      hints: [
        { text: 'Add the five numbers: $' + arr.join(' + ') + '$.' },
        { text: 'Divide the total by $5$ to get the mean.' },
      ],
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
    hints: [
      { text: 'Arc length is the fraction $\\frac{' + deg + '}{360}$ of the full circumference $2\\pi r$.' },
      { text: 'Substitute $r = ' + rad + '$ and simplify $\\frac{' + deg + '}{360} \\times 2\\pi \\times ' + rad + '$.' },
    ],
    prompt: 'A sector of a circle has radius $' + rad + '$ cm and angle $' + deg + '^\\circ$. Find the length of its arc, in terms of $\\pi$.',
    tex: 'r = ' + rad + ', \\quad \\theta = ' + deg + '^\\circ', correct: ans,
          wrongs: cleanWrongs(ans, [piFrac(rad * rad * deg, 360), piFrac(rad * deg, 360), piFrac(rad * deg, 90), piFrac((rad + 1) * deg, 180), piFrac(2 * rad * rad * deg, 360)], i => piFrac(rad * deg * (i + 2), 180)),
    steps: [
      { lead: 'Use arc length $= \\frac{\\theta}{360} \\times 2\\pi r$.', tex: '\\frac{' + deg + '}{360} \\times 2\\pi \\times ' + rad + ' = ' + ans },
    ],
  };
});

function addHard(list, fn) { fn.weight = 8; list.push(fn); }
function wrongList(correct, list) {
  const seen = new Set([String(correct)]), out = [];
  (list || []).forEach(v => { if (v === null || v === undefined) return; const s = String(v); if (!seen.has(s)) { seen.add(s); out.push(s); } });
  return out.slice(0, 4);
}
function megaDifficulty(entry) {
  /* Clear rule using the answer key and option count: level 5 for 7+ options or an answer at E or later. */
  return ((Number(entry.optionCount || entry.options) || 4) >= 7 || (Number(entry.answer) || 0) >= 4) ? 5 : 4;
}
function buildReal(entry, idx) {
  if (entry.image) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].slice(0, entry.optionCount || 4);
    return {
      topicId: entry.topicId, subtopicId: entry.subtopicId, subtopic: subtopicName(entry.topicId, entry.subtopicId),
      prompt: entry.prompt, tex: '', image: entry.image, options: letters,
      answer: Math.max(0, Math.min(letters.length - 1, entry.answer)),
      steps: [], hints: [], difficulty: entry.difficulty || 5, paper: entry.paper || 'Paper 1',
      year: entry.year || null, qnum: entry.qnum || null,
    };
  }
  const r = U.rng((hashStr(entry.prompt) + idx * 7919 + 17) >>> 0 || 1);
  const opts = [{ tex: entry.correct, ok: true }].concat((entry.wrongs || []).slice(0, 4).map(tex => ({ tex, ok: false })));
  for (let i = opts.length - 1; i > 0; i--) { const j = r.int(0, i), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  return {
    topicId: entry.topicId, subtopicId: entry.subtopicId, subtopic: subtopicName(entry.topicId, entry.subtopicId),
    prompt: entry.prompt, tex: entry.tex || '', options: opts.map(o => o.tex),
    answer: opts.findIndex(o => o.ok), steps: entry.steps || [], hints: entry.hints || [],
    difficulty: entry.difficulty || 5, paper: entry.paper || 'Paper 1',
    year: entry.year || null, qnum: entry.qnum || null,
  };
}

/* Real questions from the uploaded TMUA Practice Questions sheet.
   The sheet gives no year or paper number for them, so none is claimed. */
/* The 360 real TMUA questions from the 2016-2023 and Specimen past papers.
   28 are written out in full (2016-2020); the other 332 are added as page images below. */
const REAL_QUESTIONS = [
  {
    topicId: 'diff', subtopicId: 'diff-poly', difficulty: 5, year: 2016, paper: 'Paper 1', qnum: 15,
    prompt: 'The least possible value of the gradient of the curve $y = (2x + a)(x - 2a)^{2}$ at the point where $x = 1$, as $a$ varies, is',
    correct: '-\\frac{25}{4}',
    wrongs: ['-\\frac{49}{4}', '-8', '\\frac{7}{4}', '\\frac{47}{16}'],
    hints: [
      { text: 'Differentiate with the product rule. After differentiating, the factor $(x - 2a)$ appears in both terms, so take it out.' },
      { text: 'At $x = 1$ the gradient is $2(1 - 2a)(3 - a)$. Expand this as a quadratic in $a$, then complete the square.' },
    ],
    steps: [
      { lead: 'Differentiate using the product rule.', tex: '\\frac{dy}{dx} = 2(x - 2a)^{2} + (2x + a) \\cdot 2(x - 2a) = 2(x - 2a)(3x - a)' },
      { lead: 'Put $x = 1$.', tex: 'm = 2(1 - 2a)(3 - a) = 4a^{2} - 14a + 6' },
      { lead: 'Complete the square in $a$.', tex: '4\\left(a - \\frac{7}{4}\\right)^{2} - \\frac{25}{4}' },
      { lead: 'The square is at least zero, so the least gradient is $-\\frac{25}{4}$, at $a = \\frac{7}{4}$.', tex: 'm_{\\min} = -\\frac{25}{4}' },
    ],
  },
  {
    topicId: 'explog', subtopicId: 'exp-solve', difficulty: 5, year: 2016, paper: 'Paper 1', qnum: 16,
    prompt: 'Solve the simultaneous equations $\\log_{10} 2 + \\log_{10}(y - 1) = 2\\log_{10} x$ and $\\log_{10}(y + 3 - 3x) = 0$. The possible values of $y$ are',
    correct: '7 \\pm 3\\sqrt{3}',
    wrongs: ['7 \\pm \\sqrt{3}', '3 \\pm \\sqrt{3}', '7 \\pm 2\\sqrt{3}', '9 \\pm 3\\sqrt{3}'],
    hints: [
      { text: 'Use $\\log a + \\log b = \\log(ab)$ and $k\\log x = \\log(x^{k})$ to remove the logarithms from the first equation.' },
      { text: 'The second equation gives $y + 3 - 3x = 1$, so $y = 3x - 2$. Substitute this into $2(y - 1) = x^{2}$.' },
    ],
    steps: [
      { lead: 'Remove the logarithms from the first equation.', tex: '\\log_{10}(2(y - 1)) = \\log_{10}(x^{2}) \\Rightarrow x^{2} = 2(y - 1)' },
      { lead: 'Use the second equation.', tex: 'y + 3 - 3x = 1 \\Rightarrow y = 3x - 2' },
      { lead: 'Substitute $y = 3x - 2$.', tex: 'x^{2} = 2(3x - 3) \\Rightarrow x^{2} - 6x + 6 = 0 \\Rightarrow x = 3 \\pm \\sqrt{3}' },
      { lead: 'Then $y = 3x - 2$. Both values satisfy $x > 0$ and $y > 1$, so both are valid.', tex: 'y = 7 \\pm 3\\sqrt{3}' },
    ],
  },
  {
    topicId: 'geometry', subtopicId: 'geo-area', difficulty: 5, year: 2016, paper: 'Paper 1', qnum: 20,
    prompt: 'A square-based pyramid has base $PQRS$ (with the letters in order round the square) and vertex $O$. All the edges of the pyramid have length $20$ metres. Find the shortest distance, in metres, along the outer surface of the pyramid from $P$ to the midpoint of $OR$.',
    correct: '10\\sqrt{7}',
    wrongs: ['10\\sqrt{5 - 2\\sqrt{3}}', '10\\sqrt{3}', '10\\sqrt{5}', '10\\sqrt{5 + 2\\sqrt{3}}'],
    hints: [
      { text: 'Unfold the two triangular faces that the shortest path crosses: face $OPQ$ and face $OQR$ share the edge $OQ$.' },
      { text: 'In the unfolded net, both triangles are equilateral with side $20$. Put $O$ at the origin and $Q$ at $(20, 0)$.' },
      { text: '$P$ unfolds to $(10, -10\\sqrt{3})$ and $R$ to $(10, 10\\sqrt{3})$. The midpoint $M$ of $OR$ is $(5, 5\\sqrt{3})$. Find $PM$.' },
    ],
    steps: [
      { lead: 'Each triangular face has all three sides $20$, so it is equilateral. Unfold faces $OPQ$ and $OQR$ about their common edge $OQ$.', tex: 'O(0, 0), \\quad Q(20, 0), \\quad P(10, -10\\sqrt{3}), \\quad R(10, 10\\sqrt{3})' },
      { lead: 'The midpoint of $OR$ is the average of the coordinates.', tex: 'M = \\left(\\frac{0 + 10}{2}, \\frac{0 + 10\\sqrt{3}}{2}\\right) = (5, 5\\sqrt{3})' },
      { lead: 'Find the distance $PM$ in this net.', tex: 'PM^{2} = (10 - 5)^{2} + (-10\\sqrt{3} - 5\\sqrt{3})^{2} = 25 + 675 = 700' },
      { lead: 'So the shortest distance on the surface is $\\sqrt{700} = 10\\sqrt{7}$. Other routes, such as through the base or through $O$, are longer.', tex: 'PM = 10\\sqrt{7}' },
    ],
  },
  {
    topicId: 'number', subtopicId: 'num-proof', difficulty: 5, year: 2016, paper: 'Paper 2', qnum: 13,
    prompt: 'Here $a$, $b$ and $c$ are positive integers. The working below is an attempted proof of the false statement: "If $a$ divides $bc$, then $a$ divides $b$ or $a$ divides $c$."\n(1) The statement is equivalent to "if $a$ does not divide $b$ and $a$ does not divide $c$ then $a$ does not divide $bc$".\n(2) Suppose $a$ does not divide $b$ and $a$ does not divide $c$. Then the remainder when dividing $b$ by $a$ is $r$, where $0 < r < a$, and the remainder when dividing $c$ by $a$ is $s$, where $0 < s < a$.\n(3) So $b = ax + r$ and $c = ay + s$ for some integers $x$ and $y$.\n(4) Thus $bc = a(axy + xs + yr) + rs$.\n(5) So the remainder when dividing $bc$ by $a$ is $rs$.\n(6) Since $r > 0$ and $s > 0$, it follows that $rs > 0$.\n(7) Hence $a$ does not divide $bc$.\nWhich line contains the first error in this proof?',
    correct: '\\text{Line (5)}',
    wrongs: ['\\text{Line (2)}', '\\text{Line (3)}', '\\text{Line (4)}', '\\text{Line (6)}', '\\text{Line (7)}'],
    hints: [
      { text: 'Check each line against the definitions. A remainder when dividing by $a$ must be a whole number from $0$ to $a - 1$.' },
      { text: 'Line (4) is correct. From it, $bc = a(axy + xs + yr) + rs$. For $rs$ to be the remainder, we also need $rs < a$. Is that always true?' },
      { text: 'Take $a = 6$, $r = 4$ and $s = 5$. Then $rs = 20$, which is greater than $a$. So $rs$ need not be the remainder.' },
    ],
    steps: [
      { lead: 'Lines (1) to (4) are valid. Line (4) rewrites $bc$ correctly.', tex: 'bc = (ax + r)(ay + s) = a(axy + xs + yr) + rs' },
      { lead: 'Line (5) claims the remainder is $rs$. A remainder must be between $0$ and $a - 1$, but $rs$ can be at least $a$. For example, with $a = 6$, $r = 4$, $s = 5$, we get $rs = 20 > 6$. So the remainder is not $rs$ in general.', tex: '0 < rs < a \\text{ is not guaranteed}' },
      { lead: 'Because line (5) fails, the argument does not work. Line (6) is fine as a statement, but it cannot support line (7).', tex: '\\text{First error: Line (5)}' },
    ],
  },
  {
    topicId: 'geometry', subtopicId: 'geo-angles', difficulty: 5, year: 2016, paper: 'Paper 2', qnum: 20,
    prompt: 'Two regular polygons have $n$ sides and $m$ sides. Each interior angle of the $n$-sided polygon is $\\frac{3}{4}$ of each interior angle of the $m$-sided polygon. How many pairs $(n, m)$ of integers greater than $2$ satisfy this condition?',
    correct: '4',
    wrongs: ['0', '1', '2', '3', '5'],
    hints: [
      { text: 'The interior angle of a regular $n$-sided polygon is $180^\\circ - \\frac{360^\\circ}{n}$.' },
      { text: 'Write the condition as $1 - \\frac{2}{n} = \\frac{3}{4}\\left(1 - \\frac{2}{m}\\right)$ and multiply by $4nm$.' },
      { text: 'Rearrange to $(8 - n)(m + 6) = 48$, then list the divisors of $48$ with $n > 2$ and $m > 2$.' },
    ],
    steps: [
      { lead: 'Write each interior angle as a fraction of $180^\\circ$.', tex: '1 - \\frac{2}{n} = \\frac{3}{4}\\left(1 - \\frac{2}{m}\\right)' },
      { lead: 'Multiply by $4nm$.', tex: '4m(n - 2) = 3n(m - 2) \\Rightarrow mn - 8m + 6n = 0' },
      { lead: 'Add $48$ to both sides and factorise.', tex: '(n - 8)(m + 6) = -48 \\;\\Longleftrightarrow\\; (8 - n)(m + 6) = 48' },
      { lead: 'Since $m > 2$, $m + 6 \\ge 9$, so $8 - n > 0$ and $n < 8$. Check $n = 3, 4, 5, 6, 7$: $8 - n = 5, 4, 3, 2, 1$. All divide $48$ except $5$. The four pairs are $(7, 42)$, $(6, 18)$, $(5, 10)$, $(4, 6)$.', tex: '\\text{Number of pairs} = 4' },
    ],
  },
  {
    topicId: 'sequences', subtopicId: 'seq-ap', difficulty: 5, year: 2017, paper: 'Paper 1', qnum: 17,
    prompt: 'The functions $F(n)$ and $G(n)$ are defined for positive integers $n$ by $F(n) = \\frac{1}{n} \\int_{0}^{n} (n - x)\\,dx$ and $G(n) = \\sum_{r=1}^{n} F(r)$. What is the smallest positive integer $n$ such that $G(n) > 150$?',
    correct: '25',
    wrongs: ['22', '23', '24', '26'],
    hints: [
      { text: 'Evaluate the integral first. $\\int_{0}^{n} (n - x)\\,dx$ is the area of a triangle with base $n$ and height $n$.' },
      { text: 'This gives $F(n) = \\frac{n}{2}$. Then sum $\\frac{r}{2}$ from $r = 1$ to $n$.' },
      { text: 'Use $\\sum_{r=1}^{n} r = \\frac{n(n + 1)}{2}$, so $G(n) = \\frac{n(n + 1)}{4}$. Solve $n(n + 1) > 600$.' },
    ],
    steps: [
      { lead: 'Evaluate the integral.', tex: '\\int_{0}^{n}(n - x)\\,dx = \\left[nx - \\frac{x^{2}}{2}\\right]_{0}^{n} = \\frac{n^{2}}{2}, \\quad F(n) = \\frac{1}{n} \\cdot \\frac{n^{2}}{2} = \\frac{n}{2}' },
      { lead: 'Sum the arithmetic series.', tex: 'G(n) = \\frac{1}{2} \\cdot \\frac{n(n + 1)}{2} = \\frac{n(n + 1)}{4}' },
      { lead: 'Solve $G(n) > 150$.', tex: 'n(n + 1) > 600' },
      { lead: 'Check around $n = 24$: $24 \\times 25 = 600$ is not greater than $600$, but $25 \\times 26 = 650 > 600$.', tex: 'G(24) = 150, \\quad G(25) = 162.5 \\Rightarrow n = 25' },
    ],
  },
  {
    topicId: 'number', subtopicId: 'num-primes', difficulty: 5, year: 2017, paper: 'Paper 2', qnum: 5,
    prompt: 'Three statements are made below. For which of them is $91$ a counterexample?\\nStatement 1: If $p$ is an odd prime, then $10p^{2} + 1$ and $10p^{2} - 1$ are both prime.\\nStatement 2: Every prime greater than $5$ has the form $6n + 1$ for some integer $n$.\\nStatement 3: No multiple of $7$ greater than $7$ is prime.',
    correct: '\\text{Statement 1 only}',
    wrongs: ['\\text{Statement 2 only}', '\\text{Statement 3 only}', '\\text{Statements 1 and 2 only}', '\\text{Statements 1 and 3 only}', '\\text{None of the statements}'],
    hints: [
      { text: 'A counterexample to a statement must make the statement false: its condition must be true while its conclusion is false.' },
      { text: 'Check whether $91$ is prime, and whether $91$ is a multiple of $7$. Also check whether $91$ has the form $6n + 1$.' },
      { text: 'Take $p = 3$: then $10p^{2} + 1 = 91$. Is $p = 3$ an odd prime? Is $91$ prime?' },
    ],
    steps: [
      { lead: '$91 = 7 \\times 13$, so $91$ is not prime and it is a multiple of $7$ greater than $7$. Also $91 = 6 \\times 15 + 1$, so it has the form $6n + 1$.', tex: '91 = 7 \\times 13 = 6(15) + 1' },
      { lead: 'For Statement 1, use $p = 3$. Then $10p^{2} + 1 = 91$ is not prime, while $p = 3$ is an odd prime. So $91$ is a counterexample to Statement 1.', tex: 'p = 3 \\Rightarrow 10(3)^{2} + 1 = 91' },
      { lead: 'Statement 2 is about primes only, and $91$ is not prime (and it even has the required form). Statement 3 says a multiple of $7$ greater than $7$ is not prime; $91$ supports it and does not refute it.', tex: '\\text{Answer: Statement 1 only}' },
    ],
  },
  {
    topicId: 'number', subtopicId: 'num-proof', difficulty: 5, year: 2017, paper: 'Paper 2', qnum: 9,
    prompt: 'An attempt is made to prove the theorem that $a^{3} + b^{3} = c^{3}$ has no solutions with $a$, $b$ and $c$ positive integers.\\nSuppose there are positive integers $a$, $b$ and $c$ with $a^{3} + b^{3} = c^{3}$.\\n(I) We have $a^{3} = c^{3} - b^{3}$.\\n(II) Hence $a^{3} = (c - b)(c^{2} + cb + b^{2})$.\\n(III) It follows that $a = c - b$ and $a^{2} = c^{2} + cb + b^{2}$, since $a \\le a^{2}$ and $c - b \\le c^{2} + cb + b^{2}$.\\n(IV) Eliminating $a$, we have $(c - b)^{2} = c^{2} + cb + b^{2}$.\\nWhich line is the first error in the proof?',
    correct: '\\text{Line (III)}',
    wrongs: ['\\text{Line (I)}', '\\text{Line (II)}', '\\text{Line (IV)}', '\\text{There is no error}'],
    hints: [
      { text: 'Lines (I) and (II) use only the difference of two cubes, so they are correct.' },
      { text: 'Line (III) goes from a product equal to a cube to the claim that each factor is the matching power. Does $xy = z^{3}$ force $x = z$ and $y = z^{2}$?' },
      { text: 'Try a numerical check of the same reasoning: $2^{3} = 1 \\times 8$, and $1 \\le 2$, $8 \\le 4$? Even simpler: the factors may share a common factor, so the split is not forced.' },
    ],
    steps: [
      { lead: 'Lines (I) and (II) are correct: factorise the difference of cubes.', tex: 'a^{3} = c^{3} - b^{3} = (c - b)(c^{2} + cb + b^{2})' },
      { lead: 'Line (III) claims that each factor matches $a$ and $a^{2}$. The inequalities $a \\le a^{2}$ and $c - b \\le c^{2} + cb + b^{2}$ do not justify splitting the product this way. The factors need not be coprime, and their sizes give no such conclusion.', tex: 'xy = a^{3} \\not\\Rightarrow x = a,\\ y = a^{2}' },
      { lead: 'So the first error is line (III). Every later line depends on it.', tex: '\\text{First error: Line (III)}' },
    ],
  },
  {
    topicId: 'logic', subtopicId: 'logic-err', difficulty: 5, year: 2017, paper: 'Paper 2', qnum: 18,
    prompt: 'A student solves the inequality $\\left(\\frac{1}{4}\\right)^{n} < \\left(\\frac{1}{32}\\right)^{10}$ for positive integers $n$:\\n(I) Take logarithms to base $\\frac{1}{2}$ of both sides: $\\log_{1/2}\\left(\\frac{1}{4}\\right)^{n} < \\log_{1/2}\\left(\\frac{1}{32}\\right)^{10}$.\\n(II) So $2n < 50$.\\n(III) Thus $n < 25$.\\n(IV) Since $n$ is a positive integer, $1 \\le n \\le 24$.\\nWhich statement about the argument is correct?',
    correct: '\\text{The argument is invalid because Step (I) is invalid, but each later step is a valid deduction}',
    wrongs: ['\\text{The argument is valid and each step is valid}', '\\text{The argument is invalid because Step (II) is invalid, but each later step is a valid deduction}', '\\text{The argument is invalid because Step (III) is invalid, but each later step is a valid deduction}', '\\text{The argument is invalid because Step (IV) is invalid}'],
    hints: [
      { text: 'Taking logarithms of both sides of an inequality is only safe when the base is greater than $1$. Here the base is $\\frac{1}{2}$.' },
      { text: 'The function $\\log_{1/2} x$ is decreasing, so taking $\\log_{1/2}$ of both sides reverses the inequality sign.' },
      { text: 'After the reversal the steps are: $2n > 50$, then $n > 25$. Check that (II), (III) and (IV), as written, are valid deductions from their own previous lines.' },
    ],
    steps: [
      { lead: 'Check Step (I). Since the base $\\frac{1}{2}$ is less than $1$, the logarithmic function is decreasing, so the inequality sign must reverse.', tex: '\\left(\\frac{1}{4}\\right)^{n} < \\left(\\frac{1}{32}\\right)^{10} \\iff 2n > 50' },
      { lead: 'So Step (I) is invalid. Now check the later steps: from $2n < 50$ we do get $n < 25$ (valid division by a positive number, since $\\log_{1/2}\\frac{1}{4} = 2$). Step (IV) correctly lists the positive integers below $25$.', tex: '2n < 50 \\Rightarrow n < 25 \\Rightarrow 1 \\le n \\le 24' },
      { lead: 'The correct solution is $n > 25$, so the conclusion is wrong. The argument fails at Step (I); all later steps are valid deductions from the line before them.', tex: '\\text{Answer: Step (I) invalid; later steps valid}' },
    ],
  },
  {
    topicId: 'poly', subtopicId: 'poly-roots', difficulty: 5, year: 2017, paper: 'Paper 2', qnum: 19,
    prompt: 'The function $f$ is defined by $f(x) = x^{3} - 3x^{2} + a$ for real $x$, where $a$ is a real constant. Which one of the following is a sufficient condition for the equation $f(x) = 0$ to have exactly one real root?',
    correct: '|a| > 4',
    wrongs: ['a \\ge 0', 'a \\ge 4', 'a > 0', '-4 < a < 4'],
    hints: [
      { text: 'Find the stationary points: $f^{\\prime}(x) = 3x^{2} - 6x = 3x(x - 2)$.' },
      { text: 'The local maximum is at $x = 0$ with value $f(0) = a$, and the local minimum is at $x = 2$ with value $f(2) = a - 4$.' },
      { text: 'A cubic with two stationary points has exactly one real root when both stationary values have the same sign. When is that true?' },
    ],
    steps: [
      { lead: 'Differentiate and find the stationary points.', tex: 'f^{\\prime}(x) = 3x^{2} - 6x = 3x(x - 2), \\quad x = 0 \\text{ or } x = 2' },
      { lead: 'Classify them and find the values.', tex: 'f^{\\prime\\prime}(x) = 6x - 6: \\quad f(0) = a \\text{ is a local maximum}, \\quad f(2) = a - 4 \\text{ is a local minimum}' },
      { lead: 'There is exactly one real root when both stationary values are positive or both are negative.', tex: 'a - 4 > 0 \\text{ or } a < 0' },
      { lead: 'If $|a| > 4$, then either $a > 4$ or $a < -4$. In both cases $f$ has exactly one real root. So $|a| > 4$ is sufficient. Check the other options: $a = 4$ gives a repeated root at $x = 2$ and another at $x = -1$, so $a \\ge 4$ is not sufficient; $a = 1$ gives three roots.', tex: '|a| > 4 \\Rightarrow \\text{exactly one real root}' },
    ],
  },
  {
    topicId: 'prob', subtopicId: 'prob-count', difficulty: 5, year: 2017, paper: 'Paper 2', qnum: 20,
    prompt: 'A password is a permutation of the letters $a$, $b$, $c$, $d$, $e$. When you try a password, you are told only how many letters are in the correct position. Your first three attempts, $abcde$, $cdbea$ and $eadbc$, each give zero correct positions. What is the smallest number of further attempts that guarantees you can work out the correct password?',
    correct: '1',
    wrongs: ['0', '2', '3', '\\text{More than } 3'],
    hints: [
      { text: 'Use each zero result to rule out letters position by position. For example, position 1 cannot be $a$, $c$ or $e$.' },
      { text: 'List the letters allowed in each position: position 1 is $b$ or $d$; position 2 is $c$ or $e$; position 3 is $a$ or $e$; position 4 is $a$ or $c$; position 5 is $b$ or $d$.' },
      { text: 'Only four passwords remain: $bcead$, $beacd$, $dceab$ and $deacb$. Try one of them and check whether the number of correct positions tells you which of the four it is.' },
    ],
    steps: [
      { lead: 'Rule out letters in each position using the three zero scores.', tex: '1: b,d \\quad 2: c,e \\quad 3: a,e \\quad 4: a,c \\quad 5: b,d' },
      { lead: 'List all permutations that fit.', tex: 'bcead, \\quad beacd, \\quad dceab, \\quad deacb' },
      { lead: 'Try $bcead$. Compare it with each remaining password and count positions that match.', tex: 'bcead: 5, \\quad beacd: 1, \\quad dceab: 2, \\quad deacb: 0' },
      { lead: 'The four possible scores are all different ($0, 1, 2, 5$). So one more attempt always identifies the password exactly.', tex: '\\text{Answer: } 1 \\text{ further attempt}' },
    ],
  },
  {
    topicId: 'diff', subtopicId: 'diff-stat', difficulty: 5, year: 2018, paper: 'Paper 1', qnum: 16,
    prompt: 'The curve $C$ has equation $y = x^{2} + bx + 2$, where $b \\ge 0$. Find the value of $b$ that minimises the distance between the origin and the stationary point of the curve $C$.',
    correct: '\\sqrt{6}',
    wrongs: ['0', '1', '2', '\\frac{\\sqrt{6}}{2}', '\\sqrt{2}'],
    hints: [
      { text: 'Find the stationary point first: solve $\\frac{dy}{dx} = 2x + b = 0$, then substitute back to get $y$.' },
      { text: 'The stationary point is $\\left(-\\frac{b}{2}, 2 - \\frac{b^{2}}{4}\\right)$. Its squared distance from the origin is $\\frac{b^{2}}{4} + \\left(2 - \\frac{b^{2}}{4}\\right)^{2}$.' },
      { text: 'Put $u = \\frac{b^{2}}{4} \\ge 0$. Then the squared distance is $u^{2} - 3u + 4$. Complete the square to find the best $u$.' },
    ],
    steps: [
      { lead: 'Find the stationary point.', tex: '\\frac{dy}{dx} = 2x + b = 0 \\Rightarrow x = -\\frac{b}{2}, \\quad y = \\frac{b^{2}}{4} - \\frac{b^{2}}{2} + 2 = 2 - \\frac{b^{2}}{4}' },
      { lead: 'Write the squared distance from the origin.', tex: 'D^{2} = \\frac{b^{2}}{4} + \\left(2 - \\frac{b^{2}}{4}\\right)^{2}' },
      { lead: 'Put $u = \\frac{b^{2}}{4}$. Then $D^{2} = u + (2 - u)^{2} = u^{2} - 3u + 4 = \\left(u - \\frac{3}{2}\\right)^{2} + \\frac{7}{4}$. This is smallest when $u = \\frac{3}{2}$.', tex: 'u = \\frac{b^{2}}{4} = \\frac{3}{2} \\Rightarrow b^{2} = 6' },
      { lead: 'Since $b \\ge 0$, take the positive root.', tex: 'b = \\sqrt{6}' },
    ],
  },
  {
    topicId: 'trig', subtopicId: 'trig-eq', difficulty: 5, year: 2018, paper: 'Paper 1', qnum: 20,
    prompt: 'Find the value of $\\sin^{2} 0^\\circ + \\sin^{2} 1^\\circ + \\sin^{2} 2^\\circ + \\sin^{2} 3^\\circ + \\cdots + \\sin^{2} 87^\\circ + \\sin^{2} 88^\\circ + \\sin^{2} 89^\\circ + \\sin^{2} 90^\\circ$.',
    correct: '45.5',
    wrongs: ['0.5', '1', '1.5', '45', '46'],
    hints: [
      { text: 'Pair the term for angle $k^\\circ$ with the term for angle $(90 - k)^\\circ$.' },
      { text: 'Since $\\sin(90^\\circ - k^\\circ) = \\cos k^\\circ$, each pair adds to $\\sin^{2} k^\\circ + \\cos^{2} k^\\circ = 1$.' },
      { text: 'There are $45$ pairs from $0^\\circ$ to $44^\\circ$ paired with $90^\\circ$ to $46^\\circ$, plus the middle term $\\sin^{2} 45^\\circ$.' },
    ],
    steps: [
      { lead: 'Pair each angle $k^\\circ$ with $90^\\circ - k^\\circ$ for $k = 0, 1, \\dots, 44$.', tex: '\\sin^{2} k^\\circ + \\sin^{2}(90^\\circ - k^\\circ) = \\sin^{2} k^\\circ + \\cos^{2} k^\\circ = 1' },
      { lead: 'There are $45$ such pairs, giving $45$.', tex: '\\sum_{k=0}^{44} 1 = 45' },
      { lead: 'Add the unpaired middle term.', tex: '\\sin^{2} 45^\\circ = \\frac{1}{2}' },
      { lead: 'Add to get the total.', tex: '45 + \\frac{1}{2} = 45.5' },
    ],
  },
  {
    topicId: 'prob', subtopicId: 'prob-count', difficulty: 5, year: 2018, paper: 'Paper 2', qnum: 8,
    prompt: 'A mountain profile is a sequence of $2n$ steps, each either $U$ (up) or $D$ (down), such that no prefix has more $D$ steps than $U$ steps and the whole sequence has $n$ $U$ steps and $n$ $D$ steps. Consider three changes to a valid profile:\\nI reverse the order of the steps;\\nII swap each $U$ with $D$ and each $D$ with $U$;\\nIII add a $U$ at the start and a $D$ at the end.\\nWhich changes always give a valid mountain profile?',
    correct: '\\text{III only}',
    wrongs: ['\\text{I only}', '\\text{II only}', '\\text{I and III only}', '\\text{II and III only}', '\\text{I, II and III}'],
    hints: [
      { text: 'Test each change on the simplest profile, $UD$.' },
      { text: 'Reversing $UD$ gives $DU$, which starts with a down step. Swapping gives $DU$ as well. So I and II fail.' },
      { text: 'For III, adding $U$ at the start raises every prefix height by $1$, so no prefix can go below $1$. The last $D$ brings the height back to $0$.' },
    ],
    steps: [
      { lead: 'Test change I with the profile $UD$. Reversing gives $DU$, whose first prefix has more $D$ than $U$. Change I does not always work.', tex: 'UD \\to DU \\text{ (invalid)}' },
      { lead: 'Change II on $UD$ gives $DU$, also invalid. Change II does not always work.', tex: 'UD \\xrightarrow{\\text{swap}} DU \\text{ (invalid)}' },
      { lead: 'Change III: let the original height after $k$ steps be $h_k \\ge 0$. After adding $U$ at the start, the new height is $1 + h_k \\ge 1 > 0$ for every original prefix, so no prefix has more $D$ than $U$. The final added $D$ changes the height from $1$ to $0$. The new sequence has $n + 1$ of each step, so it is valid.', tex: 'U\\,(\\text{profile})\\,D \\;\\text{is valid}' },
      { lead: 'Only III always works.', tex: '\\text{Answer: III only}' },
    ],
  },
  {
    topicId: 'logic', subtopicId: 'logic-neg', difficulty: 5, year: 2018, paper: 'Paper 2', qnum: 12,
    prompt: 'Consider the statement: "For any positive integer $N$ there is a positive integer $K$ such that, for any positive integer $m$, the number $N(Km + 1) - 1$ is not prime." Which one of the following is the negation of this statement?',
    correct: '\\text{There is a positive integer N such that for any positive integer K there is a positive integer m for which N(Km+1)-1 is prime.}',
    wrongs: [
      '\\text{For any positive integer N there is a positive integer K such that for any positive integer m, N(Km+1)-1 is not prime.}',
      '\\text{There is a positive integer N such that for any positive integer K there is a positive integer m for which N(Km+1)-1 is not prime.}',
      '\\text{There is a positive integer N such that for any positive integer K and any positive integer m, N(Km+1)-1 is prime.}',
      '\\text{There is a positive integer N and a positive integer K for which there is no positive integer m for which N(Km+1)-1 is prime.}',
    ],
    hints: [
      { text: 'The statement has the form "for any $N$, there exists $K$, such that for any $m$, $P$". Negate one quantifier at a time, from the outside in.' },
      { text: '"For any $N$ ..." becomes "there exists $N$ such that ...". "There exists $K$ ..." becomes "for any $K$ ...". "For any $m$, $P$" becomes "there exists $m$ such that not $P$".' },
      { text: 'The inner statement is "$N(Km+1)-1$ is not prime", so its negation is "$N(Km+1)-1$ is prime".' },
    ],
    steps: [
      { lead: 'Write the quantifiers in order: $\\forall N\\, \\exists K\\, \\forall m\\, P(N, K, m)$, where $P$ is "$N(Km + 1) - 1$ is not prime".', tex: '\\forall N\\, \\exists K\\, \\forall m\\, P' },
      { lead: 'Negate the quantifiers in turn.', tex: '\\neg(\\forall N\\, \\exists K\\, \\forall m\\, P) \\equiv \\exists N\\, \\forall K\\, \\exists m\\, \\neg P' },
      { lead: 'Negate $P$: "$N(Km + 1) - 1$ is not prime" becomes "$N(Km + 1) - 1$ is prime".', tex: '\\neg P = \\text{"$N(Km + 1) - 1$ is prime"}' },
      { lead: 'Read the result in words: there is a positive integer $N$ such that for any positive integer $K$ there is a positive integer $m$ for which $N(Km + 1) - 1$ is prime.', tex: '\\exists N\\, \\forall K\\, \\exists m\\, \\neg P' },
    ],
  },
  {
    topicId: 'sequences', subtopicId: 'seq-ap', difficulty: 5, year: 2018, paper: 'Paper 2', qnum: 16,
    prompt: 'The sequence $x_1, x_2, x_3, \\dots$ is an arithmetic sequence with integer terms. For a positive integer $n$, the median of the first $n$ terms is an integer. Consider three statements:\\nI the median of the first $n + 2$ terms is an integer;\\nII the median of the first $2n$ terms is an integer;\\nIII the median of $x_2, x_4, x_6, \\dots, x_{2n}$ is an integer.\\nWhich statements must be true?',
    correct: '\\text{I and III only}',
    wrongs: ['\\text{I only}', '\\text{II only}', '\\text{III only}', '\\text{II and III only}', '\\text{I, II and III}'],
    hints: [
      { text: 'Write the terms as $x_k = a + (k - 1)d$ with $a$ and $d$ integers. For an odd number of terms the median is the middle term, so it is always an integer.' },
      { text: 'For an even number $2t$ of terms the median is the average of the two middle terms: $a + (t - 1)d + \\frac{d}{2}$? More simply, it is a half-integer unless $d$ is even.' },
      { text: 'From the given fact, if $n$ is even then $d$ must be even. Use that to check I, and test II with $n = 1$ and odd $d$.' },
    ],
    steps: [
      { lead: 'Write $x_k = a + (k - 1)d$. If $n$ is odd, the median is a single term, so it is an integer automatically. If $n$ is even, the median is $a + \\left(\\frac{n}{2} - \\frac{1}{2}\\right)d$, which is an integer only when $d$ is even (because $n - 1$ is odd).', tex: 'x_k = a + (k - 1)d, \\quad a, d \\in \\mathbb{Z}' },
      { lead: 'Statement I: if $n$ is odd then $n + 2$ is odd, so the median is a middle term, an integer. If $n$ is even then $d$ is even, and $n + 2$ is even; the median is $a + \\left(\\frac{n + 1}{2}\\right)d$, an integer since $d$ is even. So I is always true.', tex: '\\text{I: true}' },
      { lead: 'Statement II: take $n = 1$ and an arithmetic sequence with odd difference, such as $1, 2, 3, \\dots$. The median of the first term is $1$, an integer, but the median of the first two terms is $1.5$. So II need not be true.', tex: '\\text{II: false}' },
      { lead: 'Statement III: the even-indexed terms form an arithmetic sequence with common difference $2d$. For $n$ odd the median is a middle term, an integer. For $n$ even the median uses $\\frac{2d}{2} = d$, an integer. So III is always true.', tex: '\\text{III: true}' },
    ],
  },
  {
    topicId: 'diff', subtopicId: 'diff-stat', difficulty: 5, year: 2018, paper: 'Paper 2', qnum: 18,
    prompt: "A function $f$ has a second derivative $f''(x)$ and satisfies $\\frac{f(a) + f(b)}{2} \\ge f\\left(\\frac{a + b}{2}\\right)$ for all real $a$ and $b$ with $a < b$. Which one of the following is a necessary condition for this inequality to hold for all such $a$ and $b$?",
    correct: "f''(x) \\ge 0 \\text{ for all real } x",
    wrongs: ["f''(x) > 0 \\text{ for all real } x", "f''(x) \\ge 0 \\text{ for all } x > 0", "f'(x) \\ge 0 \\text{ for all real } x", "f''(x) \\le 0 \\text{ for all real } x"],
    hints: [
      { text: 'The inequality says that the midpoint of every chord lies on or above the graph. This is midpoint convexity.' },
      { text: 'For a twice-differentiable function, $f$ is convex on an interval exactly when $f^{\\prime\\prime}(x) \\ge 0$ there.' },
      { text: 'If $f^{\\prime\\prime}(x)$ is negative at some point, the graph bends downwards near that point (it is concave there), so midpoints of chords lie below the graph there.' },
    ],
    steps: [
      { lead: 'The condition is midpoint convexity: for every chord, the graph lies at or below the chord between the endpoints. For a function with a second derivative, this is equivalent to $f$ being convex.', tex: '\\frac{f(a) + f(b)}{2} \\ge f\\left(\\frac{a + b}{2}\\right) \\;\\Longleftrightarrow\\; f \\text{ is convex}' },
      { lead: 'Convexity means that the slopes are increasing, that is, $f^{\\prime}(x)$ is non-decreasing. Therefore $f^{\\prime\\prime}(x) \\ge 0$ at every real $x$.', tex: 'f \\text{ convex} \\Rightarrow f^{\\prime\\prime}(x) \\ge 0 \\;\\forall x \\in \\mathbb{R}' },
      { lead: 'Is $f^{\\prime\\prime}(x) \\ge 0$ necessary? Yes. If $f^{\\prime\\prime}(x_0) < 0$ at some point, the graph is strictly concave near $x_0$, so a chord around $x_0$ has midpoint below the curve, which breaks the inequality. Options with strict $>$ or $x > 0$ are too strong to be necessary: for example $f(x) = x^{4}$ has $f^{\\prime\\prime}(0) = 0$ and still satisfies the inequality.', tex: 'f^{\\prime\\prime}(x) \\ge 0 \\text{ for all real } x' },
    ],
  },
  {
    topicId: 'functions', subtopicId: 'func-graphs', difficulty: 5, year: 2018, paper: 'Paper 2', qnum: 20,
    prompt: 'The equation $\\sqrt{x + p} + \\sqrt{x} = p$, where $p$ is a real constant, has at least one real solution for $x$. Which one of the following gives all possible values of $p$?',
    correct: 'p = 0 \\text{ or } p \\ge 1',
    wrongs: ['p \\ge 0', 'p \\ge 1', '0 \\le p \\le 1', 'p > 0', 'p = 0 \\text{ or } p > 1'],
    hints: [
      { text: 'The left-hand side is a sum of two square roots, so it is non-negative. Hence $p \\ge 0$. Also check domain conditions: $x \\ge 0$ and $x + p \\ge 0$.' },
      { text: 'Rearrange as $\\sqrt{x + p} = p - \\sqrt{x}$, then square both sides. Check carefully for $p = 0$ before dividing by $p$.' },
      { text: 'After squaring: $x + p = p^{2} - 2p\\sqrt{x} + x$, so $p = p^{2} - 2p\\sqrt{x}$. If $p = 0$ check directly; if $p \\ne 0$, divide by $p$ to get $\\sqrt{x} = \\frac{p - 1}{2}$.' },
    ],
    steps: [
      { lead: 'Since the left side is at least $0$, $p \\ge 0$. Check $p = 0$ directly: $\\sqrt{x} + \\sqrt{x} = 0$ gives $x = 0$, which works.', tex: 'p = 0:\\; 2\\sqrt{x} = 0 \\Rightarrow x = 0' },
      { lead: 'For $p \\ne 0$, square after rearranging. Validity needs $p - \\sqrt{x} \\ge 0$.', tex: 'x + p = p^{2} - 2p\\sqrt{x} + x \\Rightarrow p = p^{2} - 2p\\sqrt{x}' },
      { lead: 'Divide by $p \\ne 0$.', tex: '1 = p - 2\\sqrt{x} \\Rightarrow \\sqrt{x} = \\frac{p - 1}{2}' },
      { lead: 'For a real $x$, $\\sqrt{x} \\ge 0$, so $p \\ge 1$. Check $p = 1$: $\\sqrt{x + 1} + \\sqrt{x} = 1$ gives $x = 0$, which works. Combining with $p = 0$ gives the full set.', tex: 'p = 0 \\text{ or } p \\ge 1' },
    ],
  },
  {
    topicId: 'integration', subtopicId: 'int-def', difficulty: 5, year: 2019, paper: 'Paper 1', qnum: 16,
    prompt: 'Given that $2\\int_{0}^{1} f(x)\\,dx + 5\\int_{1}^{2} f(x)\\,dx = 14$ and $\\int_{0}^{1} f(x + 1)\\,dx = 6$, find the value of $\\int_{0}^{2} f(x)\\,dx$.',
    correct: '-2',
    wrongs: ['-8', '-4', '2', '4', '\\frac{29}{5}'],
    hints: [
      { text: 'In $\\int_{0}^{1} f(x + 1)\\,dx$, substitute $u = x + 1$. What happens to the limits?' },
      { text: 'With $u = x + 1$, the limits go from $x = 0$ to $x = 1$, so $u$ goes from $1$ to $2$. Hence $\\int_{0}^{1} f(x + 1)\\,dx = \\int_{1}^{2} f(u)\\,du = 6$.' },
      { text: 'Let $A = \\int_{0}^{1} f(x)\\,dx$ and use $2A + 5(6) = 14$ to find $A$. Then $\\int_{0}^{2} f(x)\\,dx = A + 6$.' },
    ],
    steps: [
      { lead: 'Substitute $u = x + 1$ in the second integral.', tex: '\\int_{0}^{1} f(x + 1)\\,dx = \\int_{1}^{2} f(u)\\,du = 6' },
      { lead: 'Split the integral from $0$ to $2$ at $x = 1$, and use the first equation.', tex: '2\\int_{0}^{1} f(x)\\,dx + 5(6) = 14 \\Rightarrow \\int_{0}^{1} f(x)\\,dx = -8' },
      { lead: 'Add the two parts.', tex: '\\int_{0}^{2} f(x)\\,dx = -8 + 6 = -2' },
    ],
  },
  {
    topicId: 'coord', subtopicId: 'coord-lines', difficulty: 5, year: 2019, paper: 'Paper 1', qnum: 18,
    prompt: 'Find the shortest distance between the curve $y = x^{2} + 4$ and the line $y = 2x - 2$.',
    correct: '\\sqrt{5}',
    wrongs: ['2', '\\frac{6\\sqrt{5}}{5}', '3', '\\frac{5\\sqrt{5}}{3}', '6'],
    hints: [
      { text: 'The shortest distance is along a common perpendicular. At the closest point on the parabola, the tangent is parallel to the line.' },
      { text: 'The line has gradient $2$. Solve $\\frac{dy}{dx} = 2x = 2$ to find the $x$-coordinate on the parabola.' },
      { text: 'The point is $(1, 5)$. Use the perpendicular distance formula from a point to $2x - y - 2 = 0$: $\\frac{|2(1) - 5 - 2|}{\\sqrt{2^{2} + (-1)^{2}}}$.' },
    ],
    steps: [
      { lead: 'The closest point on the parabola has gradient equal to the line gradient.', tex: '\\frac{dy}{dx} = 2x = 2 \\Rightarrow x = 1, \\quad y = 1^{2} + 4 = 5' },
      { lead: 'Use the perpendicular distance from $(1, 5)$ to $2x - y - 2 = 0$.', tex: 'd = \\frac{|2(1) - 1(5) - 2|}{\\sqrt{2^{2} + (-1)^{2}}} = \\frac{5}{\\sqrt{5}}' },
      { lead: 'Simplify.', tex: 'd = \\sqrt{5}' },
    ],
  },
  {
    topicId: 'inequalities', subtopicId: 'ineq-quad', difficulty: 5, year: 2019, paper: 'Paper 2', qnum: 8,
    prompt: 'It is given that $a < b < c < 0$. Consider three statements:\\nI $ac < ab < a^{2}$;\\nII $b(c + a) > 0$;\\nIII $\\frac{c}{b} > \\frac{a}{b}$.\\nWhich statements must be true?',
    correct: '\\text{I and II only}',
    wrongs: ['\\text{I only}', '\\text{II only}', '\\text{III only}', '\\text{I and III only}', '\\text{II and III only}', '\\text{I, II and III}'],
    hints: [
      { text: 'When you multiply an inequality by a negative number, the inequality sign reverses. All three of $a$, $b$ and $c$ are negative.' },
      { text: 'Test I with $a = -3$, $b = -2$, $c = -1$: then $ac = 3$, $ab = 6$, $a^{2} = 9$.' },
      { text: 'For II, $b < 0$ and $c + a < 0$, so the product of two negative numbers is positive. For III, divide $b < c$? No: compare $c$ and $a$ and divide by $b < 0$.' },
    ],
    steps: [
      { lead: 'Statement I: $ac < ab$ because $c > a$ and $b$? Compare $ac$ and $ab$: since $b < 0$, multiply $b < c$ by $a < 0$ to get $ab > ac$, that is $ac < ab$. Also multiply $a < b$ by $a < 0$ to get $a^{2} > ab$, that is $ab < a^{2}$. So I is true.', tex: 'ac < ab < a^{2}' },
      { lead: 'Statement II: $b < 0$ and $c + a < 0$, so their product is positive.', tex: 'b(c + a) > 0' },
      { lead: 'Statement III: $c > a$ and $b < 0$. Dividing by a negative number reverses the sign, so $\\frac{c}{b} < \\frac{a}{b}$, not $>$. So III is false (for $a=-3$, $b=-2$, $c=-1$: $\\frac{c}{b}=\\frac{1}{2}$ and $\\frac{a}{b}=\\frac{3}{2}$).', tex: '\\frac{c}{b} < \\frac{a}{b}' },
      { lead: 'Only I and II must be true.', tex: '\\text{Answer: I and II only}' },
    ],
  },
  {
    topicId: 'prob', subtopicId: 'prob-count', difficulty: 5, year: 2019, paper: 'Paper 2', qnum: 9,
    prompt: 'Forty chairs are equally spaced around a circular table. Some people are already sitting. The next person to arrive is certain to sit in a chair next to someone already seated, whichever empty chair they choose. What is the smallest possible number of people already seated?',
    correct: '14',
    wrongs: ['10', '12', '13', '15', '20'],
    hints: [
      { text: 'The condition means that every empty chair has at least one neighbour who is seated. There must be no chair with two empty neighbours.' },
      { text: 'Go round the circle. Between two seated people there can be at most two consecutive empty chairs.' },
      { text: 'Count: each seated person can have at most two empty neighbours. With $k$ seated people there are $40 - k$ empty chairs, and at most $2k$ of them can be next to a seated person. Solve $40 - k \\le 2k$.' },
    ],
    steps: [
      { lead: 'Every empty chair must have at least one seated neighbour. Each seated person has only two neighbouring chairs, so $k$ seated people can be next to at most $2k$ empty chairs.', tex: '40 - k \\le 2k' },
      { lead: 'Solve the inequality.', tex: '3k \\ge 40 \\Rightarrow k \\ge 13.\\overline{3} \\Rightarrow k \\ge 14' },
      { lead: 'Check that $14$ works: go round the circle in blocks of one seated person and two empty chairs (13 blocks give 39 chairs), then one more seated person for the 40th chair. No three empty chairs are next to each other, so every empty chair is beside a seated person.', tex: 'k = 14' },
    ],
  },
  {
    topicId: 'sequences', subtopicId: 'seq-ap', difficulty: 5, year: 2019, paper: 'Paper 2', qnum: 11,
    prompt: 'The sum of the first $n$ terms of an arithmetic sequence is $20$, where every term is an integer. Consider three statements:\\nI the first term is even;\\nII $n$ is even;\\nIII the common difference is even.\\nWhich statements must be true?',
    correct: '\\text{None of them}',
    wrongs: ['\\text{I only}', '\\text{II only}', '\\text{III only}', '\\text{I and II only}', '\\text{I, II and III}'],
    hints: [
      { text: 'Try to find one arithmetic sequence with integer terms and sum $20$ that breaks each statement.' },
      { text: 'The sequence $-1, 0, 1, 2, 3, 4, 5, 6$ has $8$ terms, first term $-1$, common difference $1$, and sum $20$.' },
      { text: 'The sequence $2, 3, 4, 5, 6$ has $5$ terms, first term $2$, common difference $1$, and sum $20$.' },
    ],
    steps: [
      { lead: 'For $n = 8$, take $a = -1$ and $d = 1$: the terms are $-1, 0, 1, 2, 3, 4, 5, 6$ and the sum is $20$. Here the first term is odd and the common difference is odd. So I and III need not be true.', tex: '-1 + 0 + 1 + 2 + 3 + 4 + 5 + 6 = 20' },
      { lead: 'For $n = 5$, take $a = 2$ and $d = 1$: the terms are $2, 3, 4, 5, 6$ and the sum is $20$. Here $n$ is odd. So II need not be true.', tex: '2 + 3 + 4 + 5 + 6 = 20' },
      { lead: 'Each statement fails for at least one valid sequence, so none must be true.', tex: '\\text{Answer: None of them}' },
    ],
  },
  {
    topicId: 'logic', subtopicId: 'logic-ded', difficulty: 5, year: 2019, paper: 'Paper 2', qnum: 17,
    prompt: 'A multiple-choice test question offered the following four options relating to a certain statement:\\nA. The statement is true if and only if $x > 1$.\\nB. The statement is true if $x > 1$.\\nC. The statement is true if and only if $x > 2$.\\nD. The statement is true if $x > 2$.\\nGiven that exactly one of these options was correct, which one was it?',
    correct: '\\text{Option D}',
    wrongs: ['\\text{Option A}', '\\text{Option B}', '\\text{Option C}', '\\text{Cannot be determined}'],
    hints: [
      { text: 'Treat each option as a logical statement about when the statement is true. If A is correct then the statement is true for every $x > 1$, so B is also correct.' },
      { text: 'Similarly, if C is correct then the statement is true for every $x > 2$, so B and D are also correct. If B is correct then D is also correct.' },
      { text: 'So A, B and C cannot be the only correct option. Check that D can be the only correct option: the statement could be true for all $x > 2$, false for $1 < x \\le 2$, and true for some $x \\le 1$.' },
    ],
    steps: [
      { lead: 'Suppose A were the only correct option. Then "true if and only if $x > 1$" holds, so in particular "true if $x > 1$" holds, which is B. That gives two correct options. So A cannot be the only one.', tex: 'A \\Rightarrow B' },
      { lead: 'If B were correct, then every $x > 2$ is also $x > 1$, so the statement is true for $x > 2$, which is D. If C were correct, then the statement is true for every $x > 2$, so B and D are true too. So none of A, B, C can be the only correct option.', tex: 'B \\Rightarrow D, \\quad C \\Rightarrow B \\text{ and } D' },
      { lead: 'Check D: the statement is true for all $x > 2$, false for $1 < x \\le 2$, and true for some $x \\le 1$ (say $x = 0$). Then A is false (not true iff $x > 1$, because it is true at $x = 0$), B is false (it fails at $x = 1.5$), C is false (true at $x = 0$ but not at $x = 2$? it is not iff $x > 2$), and D is true. So D alone can be correct.', tex: '\\text{Answer: Option D}' },
    ],
  },
  {
    topicId: 'functions', subtopicId: 'func-quad', difficulty: 5, year: 2019, paper: 'Paper 2', qnum: 19,
    prompt: 'Find the value of the expression $\\sqrt{8 - 4\\sqrt{2} + 1} + \\sqrt{9 - 12\\sqrt{2} + 8}$.',
    correct: '2',
    wrongs: ['\\sqrt{26 - 16\\sqrt{2}}', '4\\sqrt{2} - 4', '-2', '4 - 4\\sqrt{2}', '\\sqrt{26 - 4\\sqrt{2}}', '1'],
    hints: [
      { text: 'Simplify inside each square root first: $8 - 4\\sqrt{2} + 1 = 9 - 4\\sqrt{2}$ and $9 - 12\\sqrt{2} + 8 = 17 - 12\\sqrt{2}$.' },
      { text: 'Try to write each as $(a - b\\sqrt{2})^{2} = a^{2} + 2b^{2} - 2ab\\sqrt{2}$. Match the rational and surd parts.' },
      { text: '$9 - 4\\sqrt{2} = (2\\sqrt{2} - 1)^{2}$ and $17 - 12\\sqrt{2} = (3 - 2\\sqrt{2})^{2}$. Take care with signs: each square root is non-negative.' },
    ],
    steps: [
      { lead: 'Simplify inside the roots.', tex: '\\sqrt{9 - 4\\sqrt{2}} + \\sqrt{17 - 12\\sqrt{2}}' },
      { lead: 'Write each surd as a square.', tex: '9 - 4\\sqrt{2} = (2\\sqrt{2} - 1)^{2}, \\quad 17 - 12\\sqrt{2} = (3 - 2\\sqrt{2})^{2}' },
      { lead: 'Take the non-negative square roots. Both $2\\sqrt{2} - 1$ and $3 - 2\\sqrt{2}$ are positive.', tex: '\\sqrt{9 - 4\\sqrt{2}} = 2\\sqrt{2} - 1, \\quad \\sqrt{17 - 12\\sqrt{2}} = 3 - 2\\sqrt{2}' },
      { lead: 'Add.', tex: '(2\\sqrt{2} - 1) + (3 - 2\\sqrt{2}) = 2' },
    ],
  },
  {
    topicId: 'inequalities', subtopicId: 'ineq-quad', difficulty: 5, year: 2020, paper: 'Paper 1', qnum: 19,
    prompt: 'Find the lowest positive integer for which $x^{2} - 52x - 52$ is positive.',
    correct: '53',
    wrongs: ['26', '27', '51', '52', '54'],
    hints: [
      { text: 'The graph $y = x^{2} - 52x - 52$ is an upward parabola. It is negative between its two roots.' },
      { text: 'For $x$ large and positive the value is positive. Check $x = 52$: $52^{2} - 52(52) - 52 = -52$.' },
      { text: 'Check $x = 53$: $53^{2} - 52(53) - 52 = 53(53 - 52) - 52 = 1 > 0$. The vertex is at $x = 26$, so the values decrease up to $x = 26$ and then increase; thus $53$ is the lowest positive integer that works.' },
    ],
    steps: [
      { lead: 'Try $x = 52$ and $x = 53$ around the large root.', tex: 'f(52) = 52^{2} - 52^{2} - 52 = -52 < 0' },
      { lead: 'At $x = 53$, factor out $53$.', tex: 'f(53) = 53^{2} - 52(53) - 52 = 53(53 - 52) - 52 = 53 - 52 = 1 > 0' },
      { lead: 'The parabola opens upwards and its vertex is at $x = 26$, so $f$ is decreasing for $x < 26$ and increasing for $x > 26$. Once $f(53) > 0$, all larger integers also work. Below $53$, the largest candidate is $52$ with $f(52) < 0$. So the lowest positive integer is $53$.', tex: 'x = 53' },
    ],
  },
  {
    topicId: 'logic', subtopicId: 'logic-err', difficulty: 5, year: 2020, paper: 'Paper 2', qnum: 3,
    prompt: 'A student simplifies $4\\left(\\frac{9^{n+1}}{2} - \\frac{3^{n-1}}{2}\\right)$ as follows:\\n(I) $4\\left(\\frac{9^{n+1}}{2} - \\frac{3^{n-1}}{2}\\right) = 2\\left(2\\left(\\frac{9^{n+1}}{2} - \\frac{3^{n-1}}{2}\\right)\\right)$\\n(II) $= 2(9n + 1 - 3n - 1)$\\n(III) $= 2(6n)$\\n(IV) $= 12n$\\nWhich statement about the working is correct?',
    correct: '\\text{The first invalid step is Step (II).}',
    wrongs: ['\\text{The expression itself is incorrect, so Step (I) cannot be valid.}', '\\text{The first invalid step is Step (III).}', '\\text{The first invalid step is Step (IV).}', '\\text{All steps are valid and the conclusion is correct.}'],
    hints: [
      { text: 'Check Step (I) first: multiplying by $2$ and then by $2$ does equal multiplying by $4$, so Step (I) is valid.' },
      { text: 'Work out the inside of the bracket in Step (II): $2\\left(\\frac{9^{n+1}}{2} - \\frac{3^{n-1}}{2}\\right) = 9^{n+1} - 3^{n-1}$. Is that the same as $9n + 1 - 3n - 1$?' },
      { text: '$9^{n+1}$ is a power, not $9n + 1$. So the powers have been wrongly replaced by products.' },
    ],
    steps: [
      { lead: 'Check Step (I): it only rewrites $4$ as $2 \\times 2$, so it is valid.', tex: '4A = 2(2A)' },
      { lead: 'Simplify the inner bracket correctly.', tex: '2\\left(\\frac{9^{n+1}}{2} - \\frac{3^{n-1}}{2}\\right) = 9^{n+1} - 3^{n-1}' },
      { lead: 'Step (II) instead writes $9n + 1 - 3n - 1$, treating the exponents as multiplication. So Step (II) is the first invalid step. The later steps correctly simplify that wrong expression, but the argument is invalid.', tex: '9^{n+1} \\ne 9n + 1 \\Rightarrow \\text{first error: Step (II)}' },
    ],
  },
  {
    topicId: 'number', subtopicId: 'num-proof', difficulty: 5, year: 2020, paper: 'Paper 2', qnum: 4,
    prompt: 'Consider the statement: "Every positive integer $N$ greater than $6$ can be written as the sum of two non-prime positive integers, each greater than $1$." (Here a non-prime integer means an integer greater than $1$ that is not prime.) Which of $N = 5$ (I), $N = 7$ (II) and $N = 9$ (III) are counterexamples to the statement?',
    correct: '\\text{II and III only}',
    wrongs: ['\\text{I only}', '\\text{I and II only}', '\\text{I and III only}', '\\text{II only}', '\\text{III only}', '\\text{I, II and III}'],
    hints: [
      { text: 'A counterexample must satisfy the condition "greater than $6$" and make the conclusion false. Check $N = 5$ first.' },
      { text: 'The non-prime integers greater than $1$ start $4, 6, 8, 9, 10, \\dots$. The smallest sum of two of them is $4 + 4 = 8$.' },
      { text: 'For $N = 9$, list pairs greater than $1$: $4 + 5$ (5 is prime), $6 + 3$ (3 is prime), $8 + 1$ (1 is not greater than $1$), $9 + 0$ (not positive). So none work.' },
    ],
    steps: [
      { lead: '$N = 5$ is not greater than $6$, so it is not in the scope of the statement. It is not a counterexample.', tex: '5 \\ngtr 6 \\Rightarrow \\text{not a counterexample}' },
      { lead: '$N = 7 > 6$. The smallest non-prime integer greater than $1$ is $4$, so the smallest possible sum is $4 + 4 = 8 > 7$. Thus $7$ cannot be written this way. It is a counterexample.', tex: '4 + 4 = 8 > 7 \\Rightarrow 7 \\text{ is a counterexample}' },
      { lead: '$N = 9 > 6$. The pairs of integers greater than $1$ are $4 + 5$ (prime), $6 + 3$ (prime), $8 + 1$ (1 is not greater than $1$, and $8$ is non-prime) and $9 + 0$ (not positive). No pair has two non-primes. So $9$ is a counterexample.', tex: '9 = 4 + 5 = 6 + 3 = 7 + 2 = 8 + 1 \\Rightarrow \\text{none work}' },
      { lead: 'Only II and III are counterexamples.', tex: '\\text{Answer: II and III only}' },
    ],
  },
];

/* Real TMUA questions shown as original page images (assets/tmua-papers-data.js).
   The answer key comes from the PDF answer key pages. */
if (root.MC && root.MC.paperQuestions) {
  root.MC.paperQuestions.forEach(function (p) {
    REAL_QUESTIONS.push({
      topicId: p.topicId, subtopicId: p.subtopicId, difficulty: p.difficulty || 5,
      paper: p.paper, year: p.year, qnum: p.qnum,
      prompt: 'Answer the past-paper question shown below.',
      image: p.img, optionCount: p.options, answer: p.answer,
    });
  });
}
/* Mega TMUA Question Bank (Paper 1) shown as original page images (assets/tmua-bank-data.js).
   The answer key comes from the solutions answer key. */
if (root.MC && root.MC.bankQuestions) {
  root.MC.bankQuestions.forEach(function (p) {
    REAL_QUESTIONS.push({
      topicId: p.topicId, subtopicId: p.subtopicId, difficulty: p.difficulty || 5,
      topics: Array.isArray(p.topics) && p.topics.length ? p.topics : [p.topicId],
      subtopics: Array.isArray(p.subtopics) && p.subtopics.length ? p.subtopics : [p.subtopicId],
      paper: 'Paper 1', year: 'Question Bank', qnum: p.qnum, source: 'mega',
      prompt: 'Answer the question shown below.',
      image: p.img, optionCount: p.options, answer: p.answer,
    });
  });
}

/* SVG helpers for the graph-diagram question */
function svgRings(radii) {
  const scale = 15, c = 60;
  let s = '<svg class="tmua-graph-opt" viewBox="0 0 120 120" role="img" aria-label="Concentric circles diagram"><line x1="4" y1="60" x2="116" y2="60" stroke="currentColor" stroke-width="1" opacity="0.35"/><line x1="60" y1="4" x2="60" y2="116" stroke="currentColor" stroke-width="1" opacity="0.35"/>';
  radii.forEach(r => { const rr = Math.min(56, r * scale); if (rr > 1) s += '<circle cx="' + c + '" cy="' + c + '" r="' + rr.toFixed(1) + '" fill="none" stroke="currentColor" stroke-width="2.2"/>'; });
  return s + '</svg>';
}
function radiiSqrt() { const a = []; for (let k = 0; k < 5; k++) a.push(Math.sqrt(Math.PI / 4 + k * Math.PI)); return a; }
function radiiStep() { const a = []; for (let k = 0; k < 4; k++) a.push(Math.sqrt(Math.PI / 4 + 2 * k * Math.PI)); return a; }

/* ---------- harder question types (multi-step, D4-D5) ---------- */

/* Coordinate geometry */
addHard(coordTemplates, function (r) {
  const t = r.pick([[6, 8, 10], [10, 24, 26], [16, 30, 34], [12, 16, 20], [18, 24, 30]]);
  const dx = t[0], dy = t[1], D = t[2], rad = D / 2, area = rad * rad;
  const x1 = r.int(-5, 3), y1 = r.int(-5, 4), x2 = x1 + dx, y2 = y1 + dy;
  return {
    prompt: 'The points $A(' + x1 + ', ' + y1 + ')$ and $B(' + x2 + ', ' + y2 + ')$ are the ends of a diameter of a circle. Find the area of the circle in terms of $\\pi$.',
    tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')', correct: area + '\\pi',
    wrongs: [D * D + '\\pi', rad + '\\pi', 2 * area + '\\pi', '\\frac{' + area + '\\pi}{2}', D + '\\pi'],
    difficulty: 4,
    hints: [
      { text: 'The centre is the midpoint of $AB$, but you do not need it to find the radius: the diameter is the length $AB$.' },
      { text: 'Use $AB = \\sqrt{(x_2 - x_1)^{2} + (y_2 - y_1)^{2}}$. Here the differences are ' + dx + ' and ' + dy + ', which form a Pythagorean triple.' },
      { text: 'The radius is half the diameter. Then use $A = \\pi r^{2}$.' },
    ],
    steps: [
      { lead: 'Find the diameter using the distance formula.', tex: 'AB = \\sqrt{(' + dx + ')^{2} + (' + dy + ')^{2}} = \\sqrt{' + (dx * dx) + ' + ' + (dy * dy) + '} = ' + D },
      { lead: 'The radius is half the diameter.', tex: 'r = \\frac{' + D + '}{2} = ' + rad },
      { lead: 'Compute the area.', tex: 'A = \\pi r^{2} = \\pi \\times ' + rad + '^{2} = ' + area + '\\pi' },
    ],
  };
});
addHard(coordTemplates, function (r) {
  const t = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]);
  const a = t[0], b = t[1], H = t[2], x0 = r.int(-4, 4), y0 = r.int(-4, 4), k = r.nz(-4, 4);
  const c = k * H - a * x0 - b * y0, ans = Math.abs(k);
  const line = a + 'x ' + (b >= 0 ? '+ ' + b : '- ' + (-b)) + 'y ' + (c >= 0 ? '+ ' + c : '- ' + (-c)) + ' = 0';
  return {
    prompt: 'Find the shortest distance from the point $(' + x0 + ', ' + y0 + ')$ to the line $' + line + '$.' + ' Give the answer as an exact number.',
    tex: 'P(' + x0 + ', ' + y0 + '), \\quad ' + line, correct: String(ans),
    wrongs: numWrongs(ans, [ans + 1, ans - 1, ans * H, H, 2 * ans]),
    difficulty: 4,
    hints: [
      { text: 'The shortest distance from a point to a line is the perpendicular distance.' },
      { text: 'Use $d = \\frac{|ax_0 + by_0 + c|}{\\sqrt{a^{2} + b^{2}}}$.', tex: 'd = \\frac{|' + a + '(' + x0 + ') + ' + b + '(' + y0 + ') ' + (c >= 0 ? '+ ' + c : '- ' + (-c)) + '|}{\\sqrt{' + a + '^{2} + ' + b + '^{2}}}' },
      { text: 'The denominator is $\\sqrt{' + (a * a + b * b) + '} = ' + H + '$. Simplify the fraction.' },
    ],
    steps: [
      { lead: 'Substitute the point into $ax + by + c$ and take the absolute value.', tex: '|' + a + '(' + x0 + ') + ' + b + '(' + y0 + ') ' + (c >= 0 ? '+ ' + c : '- ' + (-c)) + '| = |' + (a * x0 + b * y0 + c) + '| = ' + Math.abs(k * H) },
      { lead: 'Divide by $\\sqrt{a^{2} + b^{2}}$. Here $\\sqrt{' + (a * a + b * b) + '} = ' + H + '$.', tex: 'd = \\frac{' + Math.abs(k * H) + '}{' + H + '} = ' + ans },
    ],
  };
});
addHard(coordTemplates, function (r) {
  const t = r.int(-2, 3), k = r.int(1, 4), c1 = -2 * t + 2 * k, c2 = t + 2 * k, ans = 3 * k * k;
  const e1 = lineExpr(2, c1), e2 = lineExpr(-1, c2);
  const l1 = 'y = ' + e1, l2 = 'y = ' + e2;
  return {
    prompt: 'The lines $' + l1 + '$, $' + l2 + '$ and $y = 0$ form a triangle. Find its area.',
    tex: l1 + ', \\quad ' + l2 + ', \\quad y = 0', correct: String(ans),
    wrongs: numWrongs(ans, [6 * k * k, ans + k, k * k, 3 * k, ans * 2]),
    difficulty: 4,
    hints: [
      { text: 'Sketch the three lines. Two sides meet the $x$-axis, and the third side is the part of $y = 0$ between those two points.' },
      { text: 'Find the three vertices: the meeting point of the two sloping lines, and the two $x$-intercepts.' },
      { text: 'Once you have the base on the $x$-axis and the height, use area $= \\frac{1}{2} \\times \\text{base} \\times \\text{height}$.' },
    ],
    steps: [
      { lead: 'Find where the two sloping lines meet.', tex: e1 + ' = ' + e2 + ' \\Rightarrow x = ' + t + ', \\ y = ' + (2 * k) },
      { lead: 'Find the $x$-intercepts of the two sloping lines.', tex: l1 + ' \\Rightarrow x = ' + (t - k) + ', \\qquad ' + l2 + ' \\Rightarrow x = ' + (t + 2 * k) },
      { lead: 'The base on the $x$-axis runs from $x = ' + (t - k) + '$ to $x = ' + (t + 2 * k) + '$, so its length is $' + (3 * k) + '$. The height is the $y$-coordinate of the meeting point, $' + (2 * k) + '$.', tex: '\\text{base} = ' + (3 * k) + ', \\quad \\text{height} = ' + (2 * k) },
      { lead: 'Multiply.', tex: '\\text{Area} = \\frac{1}{2} \\times ' + (3 * k) + ' \\times ' + (2 * k) + ' = ' + ans },
    ],
  };
});
addHard(coordTemplates, function (r) {
  const pair = r.pick([[2, 4], [4, 2], [6, 2], [2, 6]]), dx = pair[0], dy = pair[1];
  const xM = 6 * r.nz(-2, 2), yM = r.int(-4, 4);
  const x1 = xM - dx / 2, x2 = xM + dx / 2, y1 = yM - dy / 2, y2 = yM + dy / 2;
  const f = dx / dy, g = dy / dx, k = yM + f * xM;
  return {
    prompt: 'The points $A(' + x1 + ', ' + y1 + ')$ and $B(' + x2 + ', ' + y2 + ')$ are joined. The perpendicular bisector of $AB$ meets the $y$-axis at $(0, k)$. Find $k$.',
    tex: 'A(' + x1 + ', ' + y1 + '), \\quad B(' + x2 + ', ' + y2 + ')', correct: String(k),
    wrongs: numWrongs(k, [yM - f * xM, yM + g * xM, yM - g * xM, k + 2, k - 2]),
    difficulty: 4,
    hints: [
      { text: 'The perpendicular bisector passes through the midpoint of $AB$, and its gradient is the negative reciprocal of the gradient of $AB$.' },
      { text: 'Midpoint $M\\left(' + xM + ', ' + yM + '\\right)$. Gradient of $AB$ is $\\frac{' + dy + '}{' + dx + '} = ' + (dy / dx) + '$, so the perpendicular gradient is $-' + fracTex(dx, dy) + '$.' },
      { text: 'Write $y - y_M = m(x - x_M)$ and put $x = 0$ to get the $y$-intercept.' },
    ],
    steps: [
      { lead: 'Find the midpoint and the gradient of $AB$.', tex: 'M(' + xM + ', ' + yM + '), \\quad m_{AB} = \\frac{' + dy + '}{' + dx + '} = ' + (dy / dx) },
      { lead: 'The perpendicular gradient is $-\\frac{1}{m_{AB}}$.', tex: 'm_{\\perp} = -' + fracTex(dx, dy) },
      { lead: 'Use the line through $M$ with gradient $m_{\\perp}$, then set $x = 0$.', tex: 'y = ' + yM + ' - \\left(' + fracTex(dx, dy) + '\\right)(0 - ' + xM + ') = ' + k },
    ],
  };
});
addHard(coordTemplates, function (r) {
  const t = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13]]), p = t[0], q = t[1], h = t[2];
  const k = r.int(1, 4), rad = q * k, c = h * k;
  const mTex = q === 1 ? String(p) : '\\frac{' + p + '}{' + q + '}';
  return {
    prompt: 'The line $y = ' + mTex + 'x + c$ with $c > 0$ is a tangent to the circle $x^{2} + y^{2} = ' + (rad * rad) + '$. Find the value of $c$.',
    tex: 'y = ' + mTex + 'x + c, \\quad x^{2} + y^{2} = ' + (rad * rad), correct: String(c),
    wrongs: numWrongs(c, [rad, rad * p / q, c + 1, c - 1, h * k * k]),
    difficulty: 4,
    hints: [
      { text: 'A tangent meets the circle at exactly one point. Substitute $y = mx + c$ into the circle equation and set the discriminant to zero.' },
      { text: 'You get $(1 + m^{2})x^{2} + 2mc\\,x + (c^{2} - r^{2}) = 0$. For one repeated root, the discriminant is zero.', tex: '(2mc)^{2} - 4(1 + m^{2})(c^{2} - r^{2}) = 0' },
      { text: 'Simplify to $c^{2} = r^{2}(1 + m^{2})$. Use the right triangle with legs $' + p + '$, $' + q + '$, hypotenuse $' + h + '$ to handle $1 + m^{2}$.' },
    ],
    steps: [
      { lead: 'Substitute the line into the circle.', tex: 'x^{2} + \\left(' + mTex + 'x + c\\right)^{2} = ' + (rad * rad) + ' \\Rightarrow \\left(1 + \\frac{' + p * p + '}{' + q * q + '}\\right)x^{2} + \\frac{' + 2 * p + '}{' + q + '}c\\,x + c^{2} - ' + (rad * rad) + ' = 0' },
      { lead: 'Set the discriminant to zero. This gives $c^{2} = r^{2}\\left(1 + m^{2}\\right)$.', tex: 'c^{2} = ' + (rad * rad) + '\\left(1 + \\frac{' + p * p + '}{' + q * q + '}\\right) = ' + (rad * rad) + ' \\times \\frac{' + (h * h) + '}{' + (q * q) + '} = ' + (c * c) },
      { lead: 'Take the positive root because $c > 0$.', tex: 'c = ' + c },
    ],
  };
});
addHard(coordTemplates, function (r) {
  const t = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]), dx = t[0], dy = t[1], D = t[2];
  const rad = r.int(1, 3), sx = r.pick([-1, 1]), sy = r.pick([-1, 1]);
  const a = r.int(-3, 3), b = r.int(-3, 3), hx = sx * dx, hy = sy * dy;
  const px = a + hx, py = b + hy, ans = D - rad;
  const circ = '(' + linShift(a) + ')^{2} + (' + linShift(b) + ')^{2} = ' + (rad * rad);
  return {
    prompt: 'Find the shortest distance from the point $P(' + px + ', ' + py + ')$ to the circle with equation $' + circ + '$. Give the answer as an exact number.',
    tex: circ, correct: String(ans),
    wrongs: numWrongs(ans, [D, D + rad, ans + 1, rad, D - rad * rad]),
    difficulty: 4,
    hints: [
      { text: 'The shortest path from $P$ to the circle is along the line from $P$ to the centre of the circle. It meets the circle at the near side.' },
      { text: 'Find the distance from $P$ to the centre $(' + a + ', ' + b + ')$ first.' },
      { text: 'Subtract the radius from the distance to the centre.' },
    ],
    steps: [
      { lead: 'Read off the centre and radius: centre $(' + a + ', ' + b + ')$, radius $' + rad + '$.' },
      { lead: 'Find the distance from $P$ to the centre.', tex: 'd = \\sqrt{(' + px + ' - ' + a + ')^{2} + (' + py + ' - ' + b + ')^{2}} = \\sqrt{' + (dx * dx) + ' + ' + (dy * dy) + '} = ' + D },
      { lead: 'The nearest point of the circle is one radius closer, so subtract the radius.', tex: '\\text{shortest distance} = ' + D + ' - ' + rad + ' = ' + ans },
    ],
  };
});

/* Differentiation: harder multi-step types */
addHard(diffTemplates, function (r) {
  const t = r.int(1, 3), a = 3 * t * t, c = 3 * t, ans = 'k < -' + c + ' \\text{ or } k > ' + c;
  return {
    prompt: 'The curve $y = x^{3} + kx^{2} + ' + a + 'x$ has two distinct stationary points. Find the complete set of possible values of $k$.',
    tex: 'y = x^{3} + kx^{2} + ' + a + 'x', correct: ans,
    wrongs: ['-' + c + ' < k < ' + c, '-' + c + ' \\le k \\le ' + c, 'k > ' + c, 'k < -' + c, 'k < -' + a + ' \\text{ or } k > ' + a], difficulty: 4,
    hints: [
      { text: 'Stationary points are where $\\frac{dy}{dx} = 0$. Two distinct stationary points means this quadratic has two distinct real roots.' },
      { text: 'Differentiate and write down the discriminant of $3x^{2} + 2kx + ' + a + ' = 0$.', tex: '\\Delta = (2k)^{2} - 4(3)(' + a + ')' },
      { text: 'Set the discriminant greater than zero, then solve the inequality in $k$. Recall $k^{2} > ' + (c * c) + '$ gives $k < -' + c + '$ or $k > ' + c + '$.' },
    ],
    steps: [
      { lead: 'Differentiate and set the gradient to zero.', tex: '\\frac{dy}{dx} = 3x^{2} + 2kx + ' + a + ' = 0' },
      { lead: 'Two distinct real roots need a positive discriminant.', tex: '(2k)^{2} - 4(3)(' + a + ') > 0 \\Rightarrow 4k^{2} > ' + (12 * a) + ' \\Rightarrow k^{2} > ' + (c * c) },
      { lead: 'Take square roots. The inequality $k^{2} > ' + (c * c) + '$ holds outside the interval between the roots.', tex: ans },
    ],
  };
});
addHard(diffTemplates, function (r) {
  const m = r.nz(-3, 3), p = 2 * m, a = -3 * m, q = r.int(-3, 8), b = q + 4 * m * m * m, ans = a + b;
  return {
    prompt: 'The curve $y = x^{3} + ax^{2} + b$ has a stationary point at $(' + p + ', ' + q + ')$. Find $a + b$.',
    tex: 'y = x^{3} + ax^{2} + b, \\quad (' + p + ', ' + q + ')', correct: String(ans),
    wrongs: numWrongs(ans, [a, b, q, -a + b, ans + 2]), difficulty: 4,
    hints: [
      { text: 'A stationary point means the gradient is zero there. Also the point lies on the curve.' },
      { text: 'Differentiate: $3x^{2} + 2ax = 0$ at $x = ' + p + '$. Solve this for $a$.' },
      { text: 'Then substitute $x = ' + p + '$, $y = ' + q + '$ into $y = x^{3} + ax^{2} + b$ to find $b$.' },
    ],
    steps: [
      { lead: 'The gradient is zero at $x = ' + p + '$.', tex: '3(' + p + ')^{2} + 2a(' + p + ') = 0 \\Rightarrow a = ' + a },
      { lead: 'The point is on the curve.', tex: '(' + p + ')^{3} + (' + a + ')(' + p + ')^{2} + b = ' + q + ' \\Rightarrow b = ' + b },
      { lead: 'Add $a$ and $b$.', tex: 'a + b = ' + a + ' + ' + b + ' = ' + ans },
    ],
  };
});
addHard(diffTemplates, function (r) {
  const c = r.int(1, 4), n = r.pick([1, 2, 3]), k = n * n, ans = 5 * c * n * n * n;
  return {
    prompt: 'Find the gradient of the curve $y = ' + (2 * c) + 'x^{2}\\sqrt{x}$ at the point where $x = ' + k + '$.',
    tex: 'y = ' + (2 * c) + 'x^{2}\\sqrt{x}', correct: String(ans),
    wrongs: numWrongs(ans, [5 * c * n * n, 10 * c * n * n * n, 2 * c * n * n * n, 4 * c * n * n * n, ans + 2]), difficulty: 4,
    hints: [
      { text: 'Rewrite the square root as a power of $x$ before you differentiate.', tex: 'x^{2}\\sqrt{x} = x^{2} \\cdot x^{1/2} = x^{5/2}' },
      { text: 'Differentiate using $\\frac{d}{dx}(x^{n}) = nx^{n-1}$.' },
      { text: 'Now substitute $x = ' + k + '$. Note that $' + k + ' = ' + n + '^{2}$, so $x^{3/2} = ' + n + '^{3}$.' },
    ],
    steps: [
      { lead: 'Rewrite the curve as a power of $x$.', tex: 'y = ' + (2 * c) + 'x^{5/2}' },
      { lead: 'Differentiate.', tex: '\\frac{dy}{dx} = ' + (2 * c) + ' \\times \\frac{5}{2} x^{3/2} = ' + (5 * c) + 'x^{3/2}' },
      { lead: 'Substitute $x = ' + k + '$.', tex: '\\frac{dy}{dx} = ' + (5 * c) + ' \\times (' + n + ')^{3} = ' + ans },
    ],
  };
});
addHard(diffTemplates, function (r) {
  const m = r.int(1, 3), a = 3 * m, ans = 4 * m * m * m;
  return {
    prompt: 'The curve $y = x(x - ' + a + ')^{2}$ has a local maximum. Find the $y$-coordinate of this local maximum.',
    tex: 'y = x(x - ' + a + ')^{2}', correct: String(ans),
    wrongs: numWrongs(ans, [0, 27 * m * m * m, 4 * m, 12 * m * m, ans + 2]), difficulty: 4,
    hints: [
      { text: 'Expand the bracket, or use the product rule, to find $\\frac{dy}{dx}$.' },
      { text: 'Show that $\\frac{dy}{dx} = (x - ' + a + ')(3x - ' + a + ')$. The stationary points are at $x = ' + a + '$ and $x = ' + m + '$.' },
      { text: 'Check which one is the maximum, then substitute it into $y$.' },
    ],
    steps: [
      { lead: 'Differentiate with the product rule.', tex: '\\frac{dy}{dx} = (x - ' + a + ')^{2} + 2x(x - ' + a + ') = (x - ' + a + ')(3x - ' + a + ')' },
      { lead: 'Stationary points at $x = ' + a + '$ and $x = ' + m + '$. The gradient is positive for $x < ' + m + '$, negative between $' + m + '$ and $' + a + '$, and positive again after $' + a + '$. So the local maximum is at $x = ' + m + '$.', tex: 'x = ' + m },
      { lead: 'Substitute $x = ' + m + '$.', tex: 'y = ' + m + '(' + m + ' - ' + a + ')^{2} = ' + ans },
    ],
  };
});
addHard(diffTemplates, function (r) {
  const m = r.int(2, 6), c = r.int(-4, 4), ans = m + c - 1;
  const line = 'y = ' + m + 'x' + term(c, 0);
  return {
    prompt: 'The line $' + line + '$ is a tangent to the curve $y = x^{3} + ax^{2} + bx$ at the point where $x = 1$. Find $a + b$.',
    tex: line + ', \\quad y = x^{3} + ax^{2} + bx', correct: String(ans),
    wrongs: numWrongs(ans, [m + c + 1, m - c - 1, m + c, c - 1, ans + 2]), difficulty: 4,
    hints: [
      { text: 'A tangency gives two facts at $x = 1$: the curve has the same $y$-value as the line, and the same gradient as the line.' },
      { text: 'Write both equations: $1 + a + b = ' + (m + c) + '$ and $3 + 2a + b = ' + m + '$.' },
      { text: 'Subtract the first from the second to find $a$, then find $b$.' },
    ],
    steps: [
      { lead: 'The point on the line at $x = 1$ is $(' + 1 + ', ' + (m + c) + ')$, so the curve passes through it.', tex: '1 + a + b = ' + (m + c) },
      { lead: 'The gradient of the curve at $x = 1$ equals the gradient of the line.', tex: '3 + 2a + b = ' + m },
      { lead: 'Subtract the first equation from the second.', tex: '2 + a = ' + (m - (m + c)) + ' \\Rightarrow a = ' + (-c - 2) },
      { lead: 'Then find $b$ and add.', tex: 'b = ' + (m + c - 1 - (-c - 2)) + ', \\quad a + b = ' + ans },
    ],
  };
});
addHard(diffTemplates, function (r) {
  const p = r.int(1, 3), a = r.int(-3 * p + 1, 5), b = -3 * p * p - 2 * a * p, ans = -2 * p * p * p - a * p * p;
  return {
    prompt: 'The curve $y = x^{3} + ax^{2} + bx$ has a local minimum at $x = ' + p + '$. Given that $a = ' + a + '$, find the $y$-coordinate of this local minimum.',
    tex: 'y = x^{3} ' + term(a, 2) + ' + bx', correct: String(ans),
    wrongs: numWrongs(ans, [-ans, p * p * p, a * p * p, -2 * p * p * p + a * p * p, ans + 1]), difficulty: 4,
    hints: [
      { text: 'At a local minimum the gradient is zero, so substitute $x = ' + p + '$ into $\\frac{dy}{dx}$ and set it to 0. This gives $b$.' },
      { text: 'Then substitute $x = ' + p + '$ into the equation of the curve.' },
      { text: 'Check it is a minimum: $\\frac{d^{2}y}{dx^{2}} = 6x + 2a$ must be positive at $x = ' + p + '$.' },
    ],
    steps: [
      { lead: 'Differentiate and use $y\'(' + p + ') = 0$.', tex: '3(' + p + ')^{2} + 2(' + a + ')(' + p + ') + b = 0 \\Rightarrow b = ' + b },
      { lead: 'Substitute $x = ' + p + '$ into the curve.', tex: 'y = (' + p + ')^{3} + (' + a + ')(' + p + ')^{2} + (' + b + ')(' + p + ') = ' + ans },
      { lead: 'The second derivative is $6(' + p + ') + 2(' + a + ') = ' + (6 * p + 2 * a) + ' > 0$, so this stationary point is indeed a minimum.', tex: 'y = ' + ans },
    ],
  };
});

/* Exponentials and logarithms: harder multi-step types */
addHard(expLogTemplates, function (r) {
  const a = r.int(0, 1), b = r.int(a + 1, 3), S = Math.pow(2, a) + Math.pow(2, b), P = Math.pow(2, a + b), ans = a + b;
  return {
    prompt: 'Solve $4^{x} - ' + S + ' \\cdot 2^{x} + ' + P + ' = 0$. Find the sum of all real solutions.',
    tex: '4^{x} - ' + S + ' \\cdot 2^{x} + ' + P + ' = 0', correct: String(ans),
    wrongs: numWrongs(ans, [a, b, S, P, ans + 1]), difficulty: 4,
    hints: [
      { text: 'Notice that $4^{x} = (2^{x})^{2}$. Substitute $u = 2^{x}$ to turn the equation into a quadratic in $u$.' },
      { text: 'Factorise the quadratic. Both roots should be positive powers of 2.' },
      { text: 'Each positive root $u$ gives one solution $x = \\log_2 u$. Add the two values of $x$.' },
    ],
    steps: [
      { lead: 'Let $u = 2^{x}$. Then $4^{x} = u^{2}$.', tex: 'u^{2} - ' + S + 'u + ' + P + ' = 0' },
      { lead: 'Factorise.', tex: '(u - ' + Math.pow(2, a) + ')(u - ' + Math.pow(2, b) + ') = 0 \\Rightarrow u = ' + Math.pow(2, a) + ' \\text{ or } u = ' + Math.pow(2, b) },
      { lead: 'Both roots are positive, so both give real $x$.', tex: '2^{x} = ' + Math.pow(2, a) + ' \\Rightarrow x = ' + a + ', \\qquad 2^{x} = ' + Math.pow(2, b) + ' \\Rightarrow x = ' + b },
      { lead: 'Add the solutions.', tex: a + ' + ' + b + ' = ' + ans },
    ],
  };
});
addHard(expLogTemplates, function (r) {
  const cases = [[2, 3, 5], [2, 4, 3], [3, 2, 4], [3, 2, 5], [5, 2, 3], [2, 2, 7], [2, 3, 7], [3, 3, 2], [5, 2, 7], [7, 2, 5]];
  const c = r.pick(cases), base = c[0], m = c[1], n = c[2];
  const ans = '\\frac{1}{' + m + '}\\log_' + base + ' ' + n;
  return {
    prompt: 'Solve $' + base + '^{' + m + 'x} = ' + n + '$.',
    tex: base + '^{' + m + 'x} = ' + n, correct: ans,
    wrongs: wrongList(ans, [m + '\\log_' + base + ' ' + n, '\\log_' + base + ' ' + n, '\\frac{1}{' + m + '}\\log_' + n + ' ' + base, '\\log_' + base + ' ' + (n * m), '\\frac{1}{' + (m + 1) + '}\\log_' + base + ' ' + n, '\\log_' + base + ' ' + n + ' - ' + m]), difficulty: 3,
    hints: [
      { text: 'Take logarithms to base $' + base + '$ of both sides.' },
      { text: 'Use $\\log_' + base + '(' + base + '^{' + m + 'x}) = ' + m + 'x$.', tex: m + 'x = \\log_' + base + ' ' + n },
      { text: 'Divide by $' + m + '$. ' + (n < Math.pow(base, m) ? 'The answer is between 0 and 1 because $1 < ' + n + ' < ' + base + '^{' + m + '}$.' : 'The answer is greater than 1 because $' + n + ' > ' + base + '^{' + m + '}$.') },
    ],
    steps: [
      { lead: 'Take $\\log_' + base + '$ of both sides.', tex: '\\log_' + base + '(' + base + '^{' + m + 'x}) = \\log_' + base + ' ' + n },
      { lead: 'Use the power law, then divide by $' + m + '$.', tex: m + 'x = \\log_' + base + ' ' + n + ' \\Rightarrow x = ' + ans },
    ],
  };
});
addHard(expLogTemplates, function (r) {
  const c = r.int(2, 6), a = 8 - c, B = c - 1;
  return {
    prompt: 'Solve $\\log_2(x + ' + a + ') + \\log_2(x - ' + B + ') = 3$.',
    tex: '\\log_2(x + ' + a + ') + \\log_2(x - ' + B + ') = 3', correct: String(c),
    wrongs: numWrongs(c, [B, c - 1, c + 1, a, c - 9, 2 * c]), difficulty: 4,
    hints: [
      { text: 'Combine the two logarithms into one using $\\log a + \\log b = \\log(ab)$.' },
      { text: 'Rewrite $\\log_2(\\text{something}) = 3$ as $\\text{something} = 2^{3} = 8$.', tex: '(x + ' + a + ')(x - ' + B + ') = 8' },
      { text: 'Expand and factorise. One root makes $x - ' + B + '$ negative or zero, so reject it.' },
    ],
    steps: [
      { lead: 'Combine the logarithms and remove them.', tex: '\\log_2\\left((x + ' + a + ')(x - ' + B + ')\\right) = 3 \\Rightarrow (x + ' + a + ')(x - ' + B + ') = 8' },
      { lead: 'Expand and collect terms.', tex: 'x^{2} + ' + (a - B) + 'x - ' + (a * B + 8) + ' = 0' },
      { lead: 'Factorise.', tex: '(x - ' + c + ')(x + ' + (9 - c) + ') = 0' },
      { lead: 'The second root gives $x - ' + B + ' = -8 < 0$, which is not allowed in a logarithm. So only the first root is valid.', tex: 'x = ' + c },
    ],
  };
});
addHard(expLogTemplates, function (r) {
  const cases = [
    ['\\log_2 45', '2p + q', '45 = 3^{2} \\times 5', ['p + 2q', '2p - q', 'p + q', '2pq', 'pq^{2}']],
    ['\\log_2 75', 'p + 2q', '75 = 3 \\times 5^{2}', ['2p + q', '2q - p', 'p + q', '2pq', 'p^{2}q']],
    ['\\log_2 12', '2 + p', '12 = 2^{2} \\times 3', ['2p', 'p + 1', '2 + 2p', 'p - 2', '4p']],
    ['\\log_2 30', '1 + p + q', '30 = 2 \\times 3 \\times 5', ['p + q', '2 + p + q', '1 + pq', 'p + q - 1', '3 + p + q']],
    ['\\log_2 \\frac{3}{5}', 'p - q', '\\frac{3}{5} = 3 \\div 5', ['q - p', 'p + q', '\\frac{p}{q}', 'pq', 'q - p + 1']],
    ['\\log_2 60', '2 + p + q', '60 = 2^{2} \\times 3 \\times 5', ['1 + p + q', '2 + pq', 'p + q', '2p + q', '4 + p + q']],
    ['\\log_2 \\frac{9}{5}', '2p - q', '\\frac{9}{5} = 3^{2} \\div 5', ['p^{2} - q', '2p + q', 'p - 2q', '2(p - q)', '\\frac{p^{2}}{q}']],
    ['\\log_2 15', 'p + q', '15 = 3 \\times 5', ['pq', 'p - q', '2p + 2q', '1 + p + q', 'p + q + 1']],
  ];
  const c = r.pick(cases);
  return {
    prompt: 'Given that $\\log_2 3 = p$ and $\\log_2 5 = q$, find $' + c[0] + '$ in terms of $p$ and $q$.',
    tex: '\\log_2 3 = p, \\quad \\log_2 5 = q', correct: c[1], wrongs: c[3], difficulty: 3,
    hints: [
      { text: 'Write the number as a product or quotient of powers of 2, 3 and 5.' },
      { text: 'Use $\\log(xy) = \\log x + \\log y$, $\\log\\frac{x}{y} = \\log x - \\log y$ and $\\log(x^{k}) = k\\log x$. Remember $\\log_2 2 = 1$.' },
      { text: 'Now replace $\\log_2 3$ by $p$ and $\\log_2 5$ by $q$.' },
    ],
    steps: [
      { lead: 'Write the number using powers of 2, 3 and 5.', tex: c[2] },
      { lead: 'Apply the log laws, then substitute $\\log_2 3 = p$, $\\log_2 5 = q$ and $\\log_2 2 = 1$.', tex: c[0] + ' = ' + c[1] },
    ],
  };
});
addHard(expLogTemplates, function (r) {
  const m = r.int(2, 4), n = r.int(m + 1, 5), S = m + n, P = m * n, ans = '\\ln ' + P;
  return {
    prompt: 'Solve $e^{2x} - ' + S + 'e^{x} + ' + P + ' = 0$. Find the sum of all real solutions.',
    tex: 'e^{2x} - ' + S + 'e^{x} + ' + P + ' = 0', correct: ans,
    wrongs: wrongList(ans, ['\\ln ' + S, '\\ln ' + m + ' \\cdot \\ln ' + n, '\\frac{1}{2}\\ln ' + P, String(P), '\\ln ' + (P + 1)]), difficulty: 4,
    hints: [
      { text: 'Let $u = e^{x}$. Then $e^{2x} = u^{2}$ and the equation is a quadratic in $u$.' },
      { text: 'Factorise the quadratic. The roots are $u = ' + m + '$ and $u = ' + n + '$, so $x = \\ln ' + m + '$ or $x = \\ln ' + n + '$.' },
      { text: 'Add the two solutions using $\\ln a + \\ln b = \\ln(ab)$.' },
    ],
    steps: [
      { lead: 'Let $u = e^{x}$ and factorise.', tex: 'u^{2} - ' + S + 'u + ' + P + ' = 0 \\Rightarrow (u - ' + m + ')(u - ' + n + ') = 0' },
      { lead: 'Both roots are positive, so solve $e^{x} = ' + m + '$ and $e^{x} = ' + n + '$.', tex: 'x = \\ln ' + m + ' \\quad \\text{or} \\quad x = \\ln ' + n },
      { lead: 'Add the solutions with a log law.', tex: '\\ln ' + m + ' + \\ln ' + n + ' = \\ln(' + m + ' \\times ' + n + ') = ' + ans },
    ],
  };
});
addHard(expLogTemplates, function (r) {
  const c = r.int(3, 6), b = r.int(1, Math.min(3, c - 2)), a = c * c - 2 * c - 2 * b;
  return {
    prompt: 'Solve $\\log_2(x^{2} - ' + a + ') = \\log_2(x + ' + b + ') + 1$.',
    tex: '\\log_2(x^{2} - ' + a + ') = \\log_2(x + ' + b + ') + 1', correct: String(c),
    wrongs: numWrongs(c, [2 - c, c + 1, c - 1, c + b, 2 * (c + b)]), difficulty: 4,
    hints: [
      { text: 'Write $1$ as $\\log_2 2$, then combine the right-hand side into one logarithm.' },
      { text: 'Removing the logarithms gives $x^{2} - ' + a + ' = 2(x + ' + b + ')$.' },
      { text: 'Solve the quadratic, then check both roots in the original equation: $x^{2} - ' + a + ' > 0$ and $x + ' + b + ' > 0$.' },
    ],
    steps: [
      { lead: 'Combine the right-hand side and remove the logarithms.', tex: 'x^{2} - ' + a + ' = 2(x + ' + b + ') \\Rightarrow x^{2} - 2x - ' + (a + 2 * b) + ' = 0' },
      { lead: 'Factorise.', tex: '(x - ' + c + ')(x + ' + (c - 2) + ') = 0 \\Rightarrow x = ' + c + ' \\text{ or } x = ' + (2 - c) },
      { lead: 'Check the second root: $x + ' + b + ' = ' + (2 - c + b) + ' \\le 0$, so it is not in the domain of $\\log_2(x + ' + b + ')$. Reject it.', tex: 'x = ' + c },
    ],
  };
});

/* Functions and graphs: harder multi-step types */
addHard(functionTemplates, function (r) {
  const s = r.int(3, 7), a = r.int(1, 6), b = r.int(1, Math.min(3, s - 1)), k = s * s - a;
  return {
    prompt: 'The functions are $f(x) = x^{2} - ' + a + '$ and $g(x) = x + ' + b + '$. Solve $f(g(x)) = ' + k + '$ and give the positive value of $x$.',
    tex: 'f(x) = x^{2} - ' + a + ', \\quad g(x) = x + ' + b + ', \\quad f(g(x)) = ' + k, correct: String(s - b),
    wrongs: numWrongs(s - b, [-s - b, s + b, s, s - b + 2, k - a]), difficulty: 3,
    hints: [
      { text: 'First write $f(g(x))$ by putting $g(x)$ into $f$.', tex: 'f(g(x)) = (x + ' + b + ')^{2} - ' + a },
      { text: 'Set the result equal to $' + k + '$ and add $' + a + '$ to both sides.', tex: '(x + ' + b + ')^{2} = ' + (k + a) },
      { text: 'Take square roots: $x + ' + b + ' = \\pm ' + s + '$. One solution is positive and one is negative, so keep the positive one.' },
    ],
    steps: [
      { lead: 'Form the composite function.', tex: 'f(g(x)) = (x + ' + b + ')^{2} - ' + a },
      { lead: 'Set it equal to $' + k + '$.', tex: '(x + ' + b + ')^{2} = ' + (k + a) + ' = ' + s + '^{2}' },
      { lead: 'So $x + ' + b + ' = ' + s + '$ gives $x = ' + (s - b) + '$, and $x + ' + b + ' = -' + s + '$ gives a negative value. The positive solution is $x = ' + (s - b) + '$.', tex: 'x = ' + (s - b) },
    ],
  };
});
addHard(functionTemplates, function (r) {
  const b = r.pick([1, 2]), c = r.pick([1, 2]), d = r.int(-2, 2), t = r.pick([-2, -1, 2, 3, 4]);
  const num = 2 * c * b + d - 3 * c * t, ans = fracTex(num, 3);
  return {
    prompt: 'The function $f$ satisfies $f(x) + 2f(' + (b === 1 ? '1 - x' : '2 - x') + ') = ' + (c === 1 ? 'x' : '2x') + (d === 0 ? '' : (d > 0 ? ' + ' + d : ' - ' + (-d))) + '$ for all real $x$. Find $f(' + t + ')$.',
    tex: 'f(x) + 2f(' + (b === 1 ? '1 - x' : '2 - x') + ') = ' + (c === 1 ? 'x' : '2x') + (d === 0 ? '' : (d > 0 ? ' + ' + d : ' - ' + (-d))), correct: ans,
    wrongs: cleanWrongs(ans, [fracTex(c * t + d, 3), fracTex(-num, 3), fracTex(2 * c * b - c * t + d, 3), fracTex(num + 3, 3), fracTex(2 * c * t + d, 3), fracTex(num - 3, 3), fracTex(num + 1, 3)], i => fracTex(num + 6 + i, 3)), difficulty: 5,
    hints: [
      { text: 'Put $x = ' + t + '$ in the equation. This gives one equation with $f(' + t + ')$ and $f(' + (b - t) + ')$.' },
      { text: 'Now put $x = ' + (b - t) + '$. The bracket becomes $' + t + '$ again, so you get a second equation with the same two unknowns.' },
      { text: 'Solve the two simultaneous equations for $f(' + t + ')$.' },
    ],
    steps: [
      { lead: 'Put $x = ' + t + '$.', tex: 'f(' + t + ') + 2f(' + (b - t) + ') = ' + (c * t + d) },
      { lead: 'Put $x = ' + (b - t) + '$.', tex: 'f(' + (b - t) + ') + 2f(' + t + ') = ' + (c * (b - t) + d) },
      { lead: 'Subtract the first equation from twice the second to eliminate $f(' + (b - t) + ')$.', tex: '3f(' + t + ') = ' + (2 * c * (b - t) + 2 * d - c * t - d) },
      { lead: 'Divide by 3.', tex: 'f(' + t + ') = ' + ans },
    ],
  };
});
addHard(functionTemplates, function (r) {
  const m = r.int(1, 3), c = m * (m + 1), ans = 'k < -' + m + ' \\text{ or } k > ' + (m + 1);
  return {
    prompt: 'The equation $x^{2} - 2kx + k + ' + c + ' = 0$ has two distinct real roots. Find the complete set of possible values of $k$.',
    tex: 'x^{2} - 2kx + k + ' + c + ' = 0', correct: ans,
    wrongs: ['-' + m + ' < k < ' + (m + 1), '-' + m + ' \\le k \\le ' + (m + 1), 'k < -' + (m + 1) + ' \\text{ or } k > ' + m, 'k > ' + (m + 1), 'k < -' + m], difficulty: 4,
    hints: [
      { text: 'Two distinct real roots means the discriminant $b^{2} - 4ac$ is greater than zero.' },
      { text: 'Here $a = 1$, $b = -2k$ and $c = k + ' + c + '$. Substitute and simplify.', tex: '(-2k)^{2} - 4(1)(k + ' + c + ') > 0' },
      { text: 'You should get $k^{2} - k - ' + c + ' > 0$. Factorise it, then solve the inequality.' },
    ],
    steps: [
      { lead: 'Write the discriminant and simplify.', tex: '4k^{2} - 4(k + ' + c + ') > 0 \\Rightarrow k^{2} - k - ' + c + ' > 0 \\Rightarrow (k + ' + m + ')(k - ' + (m + 1) + ') > 0' },
      { lead: 'The parabola opens upwards, so the product is positive outside the roots.', tex: ans },
    ],
  };
});
addHard(functionTemplates, function (r) {
  const p = r.nz(-4, 4), m = r.int(-3, 6), b = m + p * p, ans = -p + b;
  return {
    prompt: 'The function $f(x) = x^{2} + 2ax + b$ has minimum value $' + m + '$ when $x = ' + p + '$. Find $a + b$.',
    tex: 'f(x) = x^{2} + 2ax + b', correct: String(ans),
    wrongs: numWrongs(ans, [m, -p + p * p, b, p + b, m + p * p]), difficulty: 3,
    hints: [
      { text: 'The minimum of a quadratic is at its vertex. Either complete the square or use $f\'(' + p + ') = 0$.' },
      { text: 'From $f\'(x) = 2x + 2a$ and $f\'(' + p + ') = 0$, find $a$.' },
      { text: 'Then use $f(' + p + ') = ' + m + '$ to find $b$.' },
    ],
    steps: [
      { lead: 'The vertex is at $x = ' + p + '$, so $f\'(' + p + ') = 0$.', tex: '2(' + p + ') + 2a = 0 \\Rightarrow a = ' + (-p) },
      { lead: 'The minimum value is $f(' + p + ') = ' + m + '$.', tex: '(' + p + ')^{2} + 2(' + (-p) + ')(' + p + ') + b = ' + m + ' \\Rightarrow b = ' + b },
      { lead: 'Add.', tex: 'a + b = ' + (-p) + ' + ' + b + ' = ' + ans },
    ],
  };
});
addHard(functionTemplates, function (r) {
  const kind = r.int(0, 2), a = 2 * r.nz(-3, 3), b = r.int(-4, 4), p = r.nz(-3, 3), q = r.int(-4, 5), c = r.int(-4, 5);
  let expr, nx, ny, ask, rule, wrongs;
  if (kind === 0) {
    expr = 'y = f(2x) ' + term(c, 0); nx = fracTex(a, 2); ny = String(b + c); ask = 'minimum'; rule = 'For $y = f(2x)$, the $x$-coordinate is divided by 2. Then the $y$-coordinate changes by $' + c + '$.';
    wrongs = ['(' + a + ', ' + (b + c) + ')', '(' + (2 * a) + ', ' + (b + c) + ')', '(' + nx + ', ' + (b - c) + ')', '(' + a + ', ' + b + ')'];
  } else if (kind === 1) {
    expr = 'y = 3f(x ' + (p >= 0 ? '- ' + p : '+ ' + (-p)) + ')' + term(q, 0); nx = String(a + p); ny = String(3 * b + q); ask = 'minimum'; rule = 'The bracket shifts the graph by $' + (p >= 0 ? '+' + p : p) + '$ in $x$. The factor 3 multiplies the $y$-coordinate' + (q === 0 ? '.' : ' and then $' + (q > 0 ? '+' + q : q) + '$ is added to it.');
    wrongs = ['(' + (a - p) + ', ' + ny + ')', '(' + (a + p) + ', ' + (3 * b) + ')', '(' + (3 * a) + ', ' + ny + ')', '(' + a + ', ' + (3 * b + q) + ')'];
  } else {
    expr = 'y = -2f(x ' + (p >= 0 ? '+ ' + p : '- ' + (-p)) + ')' + term(q, 0); nx = String(a - p); ny = String(-2 * b + q); ask = 'maximum'; rule = 'The bracket shifts the graph by $' + (p > 0 ? '-' + p : '+' + (-p)) + '$ in $x$. The factor $-2$ flips the minimum into a maximum and multiplies the $y$-coordinate by $-2$.';
    wrongs = ['(' + (a + p) + ', ' + ny + ')', '(' + (a - p) + ', ' + (2 * b + q) + ')', '(' + (2 * a) + ', ' + ny + ')', '(' + (a - p) + ', ' + (-2 * b - q) + ')'];
  }
  const ans = '(' + nx + ', ' + ny + ')';
  return {
    prompt: 'The curve $y = f(x)$ has a minimum point at $(' + a + ', ' + b + ')$. The curve $' + expr + '$ has a ' + ask + ' point. Find its coordinates.',
    tex: 'y = f(x), \\quad \\text{minimum at } (' + a + ', ' + b + '), \\quad ' + expr, correct: ans,
    wrongs: cleanWrongs(ans, wrongs.concat(['(' + (nx + 1) + ', ' + ny + ')', '(' + (nx - 1) + ', ' + ny + ')', '(' + nx + ', ' + (Number(ny) + 1) + ')', '(' + nx + ', ' + (Number(ny) - 1) + ')']), i => '(' + (a + i + 1) + ', ' + (b + i) + ')'), difficulty: 4,
    hints: [
      { text: 'Track the point $(' + a + ', ' + b + ')$ through each change to the graph, one at a time.' },
      { text: rule },
      { text: 'Remember: changes inside the bracket affect $x$ and usually act in the opposite way to the sign; changes outside affect $y$ directly.' },
    ],
    steps: [
      { lead: rule, tex: expr },
      { lead: 'Apply the changes to the point $(' + a + ', ' + b + ')$.', tex: '(' + a + ', ' + b + ') \\mapsto ' + ans },
    ],
  };
});
addHard(functionTemplates, function (r) {
  const a = r.int(2, 12), b = r.int(1, 12), s2 = a - b;
  const count = s2 > 0 ? 4 : s2 === 0 ? 3 : 2;
  return {
    prompt: 'How many real solutions does the equation $|x^{2} - ' + a + '| = ' + b + '$ have?',
    tex: '|x^{2} - ' + a + '| = ' + b, correct: String(count),
    wrongs: wrongList(String(count), [String(2), String(3), String(4), String(0), String(6), String(count + 2)]), difficulty: 4,
    hints: [
      { text: 'Split the modulus into two equations: $x^{2} - ' + a + ' = ' + b + '$ and $x^{2} - ' + a + ' = -' + b + '$.' },
      { text: 'Each equation has the form $x^{2} = c$. It has two solutions if $c > 0$, one solution if $c = 0$, and no solutions if $c < 0$.' },
      { text: 'Here the two values of $c$ are $' + (a + b) + '$ and $' + (a - b) + '$. Count the solutions for each and add them.' },
    ],
    steps: [
      { lead: 'Write $|x^{2} - ' + a + '| = ' + b + '$ as two equations.', tex: 'x^{2} = ' + (a + b) + ' \\quad \\text{or} \\quad x^{2} = ' + s2 },
      { lead: 'The first gives two solutions because $' + (a + b) + ' > 0$. For the second, $' + s2 + ' ' + (s2 > 0 ? '> 0, so it gives two more' : s2 === 0 ? '= 0, so it gives one solution ($x = 0$)' : '< 0, so it gives no solutions') + '.', tex: 'x = \\pm\\sqrt{' + (a + b) + '}' + (s2 > 0 ? ',\\ \\pm\\sqrt{' + s2 + '}' : s2 === 0 ? ',\\ 0' : '') },
      { lead: 'Add the counts.', tex: '\\text{Total: } ' + count },
    ],
  };
});

/* Geometry: harder multi-step types */
addHard(geometryTemplates, function (r) {
  const s = 2 * r.int(2, 7), area = s * s, q = area / 4;
  return {
    prompt: 'A circle is drawn inside a square of side $' + s + '$ cm so that it touches all four sides. Find the area inside the square but outside the circle, in exact form.',
    tex: '\\text{side of square} = ' + s + '\\text{ cm}', correct: area + ' - ' + q + '\\pi',
    wrongs: [area + ' - ' + area + '\\pi', area + ' - ' + (2 * q) + '\\pi', q + '\\pi', area + ' - ' + (q / 2) + '\\pi', area + '\\pi'], difficulty: 3,
    hints: [
      { text: 'The circle touches all four sides, so its diameter equals the side of the square.' },
      { text: 'Radius $r = ' + (s / 2) + '$ cm. Find the area of the circle, $\\pi r^{2}$.' },
      { text: 'Subtract the circle area from the square area $' + area + '$.' },
    ],
    steps: [
      { lead: 'Find the radius of the circle.', tex: 'r = \\frac{' + s + '}{2} = ' + (s / 2) },
      { lead: 'Find the circle area.', tex: '\\pi r^{2} = \\pi \\times ' + (s / 2) + '^{2} = ' + q + '\\pi' },
      { lead: 'Subtract from the square area.', tex: 'A = ' + area + ' - ' + q + '\\pi' },
    ],
  };
});
addHard(geometryTemplates, function (r) {
  const b = 2 * r.int(3, 8), H = 2 * r.int(2, 6), ans = b * H / 4;
  return {
    prompt: 'A rectangle has one side on the base of a triangle with base $' + b + '$ cm and height $' + H + '$ cm. The opposite two corners lie on the other two sides of the triangle. Find the largest possible area of the rectangle, in cm$^{2}$.',
    tex: '\\text{base} = ' + b + ', \\quad \\text{height} = ' + H, correct: String(ans),
    wrongs: numWrongs(ans, [b * H / 2, b * H / 8, b * H, ans + 2, 2 * ans]), difficulty: 5,
    hints: [
      { text: 'Let the height of the rectangle be $h$. Use similar triangles to find its width $w$ in terms of $h$.' },
      { text: 'The small triangle above the rectangle is similar to the whole triangle, so $\\frac{w}{' + b + '} = \\frac{' + H + ' - h}{' + H + '}$.' },
      { text: 'Write the area as a quadratic in $h$, then find its maximum (complete the square or differentiate).' },
    ],
    steps: [
      { lead: 'Let the rectangle have height $h$ and width $w$. By similar triangles, $w = ' + b + '\\left(1 - \\frac{h}{' + H + '}\\right)$.', tex: 'w = ' + b + ' - \\frac{' + b + 'h}{' + H + '}' },
      { lead: 'Write the area.', tex: 'A = wh = ' + b + 'h - \\frac{' + b + '}{' + H + '}h^{2}' },
      { lead: 'The maximum is at $h = ' + (H / 2) + '$ (the midpoint of $0$ and $' + H + '$, or set the derivative to zero).', tex: 'A_{\\max} = ' + b + ' \\times \\frac{' + H + '}{2} - \\frac{' + b + '}{' + H + '} \\times ' + (H / 2) + '^{2} = ' + ans },
    ],
  };
});
addHard(geometryTemplates, function (r) {
  const k = r.int(2, 11), n = 2 * (k + 1);
  return {
    prompt: 'In a regular polygon, each interior angle is $' + k + '$ times each exterior angle. Find the number of sides of the polygon.',
    tex: '\\text{interior angle} = ' + k + ' \\times \\text{exterior angle}', correct: String(n),
    wrongs: numWrongs(n, [k + 1, 2 * k + 1, 2 * k + 3, 4 * (k + 1), k + 2]), difficulty: 4,
    hints: [
      { text: 'At each vertex the interior and exterior angles add to $180^\\circ$.' },
      { text: 'If the exterior angle is $e$, then the interior angle is $' + k + 'e$, so $' + (k + 1) + 'e = 180^\\circ$.' },
      { text: 'The exterior angles of any polygon add to $360^\\circ$, so the number of sides is $360 \\div e$.' },
    ],
    steps: [
      { lead: 'Find the exterior angle.', tex: '(' + k + ' + 1)e = 180^\\circ \\Rightarrow e = \\frac{180^\\circ}{' + (k + 1) + '}' },
      { lead: 'Divide $360^\\circ$ by the exterior angle.', tex: 'n = \\frac{360^\\circ}{e} = 2(' + (k + 1) + ') = ' + n },
    ],
  };
});
addHard(geometryTemplates, function (r) {
  const p = r.int(2, 4), q = r.int(1, 5), t = r.int(1, 3), A = p * p * t, total = (p + q) * (p + q) * t, ans = total - A;
  return {
    prompt: 'In triangle $ABC$, the point $D$ lies on $AB$ with $AD = ' + p + '$ cm and $DB = ' + q + '$ cm. The point $E$ lies on $AC$ and $DE$ is parallel to $BC$. Triangle $ADE$ has area $' + A + '$ cm$^{2}$. Find the area of the quadrilateral $DBCE$, in cm$^{2}$.',
    tex: 'AD = ' + p + ', \\quad DB = ' + q + ', \\quad DE \\parallel BC', correct: String(ans),
    wrongs: numWrongs(ans, [total, A, A * (p + q) / p, total - A + p, 2 * A]), difficulty: 4,
    hints: [
      { text: 'Because $DE \\parallel BC$, triangles $ADE$ and $ABC$ are similar.' },
      { text: 'The ratio of their sides is $AD : AB = ' + p + ' : ' + (p + q) + '$. The ratio of their areas is the square of that.' },
      { text: 'Find the area of triangle $ABC$, then subtract the area of triangle $ADE$.' },
    ],
    steps: [
      { lead: 'Triangles $ADE$ and $ABC$ are similar with scale factor $\\frac{' + (p + q) + '}{' + p + '}$.', tex: 'AB = ' + p + ' + ' + q + ' = ' + (p + q) },
      { lead: 'The area ratio is the square of the scale factor.', tex: '\\frac{\\text{Area}(ABC)}{' + A + '} = \\left(\\frac{' + (p + q) + '}{' + p + '}\\right)^{2} = \\frac{' + ((p + q) * (p + q)) + '}{' + (p * p) + '} \\Rightarrow \\text{Area}(ABC) = ' + total },
      { lead: 'Subtract the small triangle.', tex: '\\text{Area}(DBCE) = ' + total + ' - ' + A + ' = ' + ans },
    ],
  };
});
addHard(geometryTemplates, function (r) {
  const radius = r.pick([4, 6, 8, 10]), k = r.int(2, 6), area = radius * k / 2;
  return {
    prompt: 'A sector of a circle has radius $' + radius + '$ cm and arc length $' + k + '\\pi$ cm. Find the area of the sector in terms of $\\pi$.',
    tex: 'r = ' + radius + ', \\quad \\text{arc length} = ' + k + '\\pi', correct: area + '\\pi',
    wrongs: [radius * k + '\\pi', (area + 1) + '\\pi', (radius * radius * k / 2) + '\\pi', (2 * radius * k) + '\\pi', Math.round(radius * k / 4 * 10) / 10 + '\\pi'], difficulty: 4,
    hints: [
      { text: 'First find the angle $\\theta$ in radians from arc length $= r\\theta$.' },
      { text: 'Then use area $= \\frac{1}{2}r^{2}\\theta$. Equivalently, area $= \\frac{1}{2} r \\times \\text{arc length}$.' },
      { text: 'Substitute $r = ' + radius + '$ and arc length $= ' + k + '\\pi$ into area $= \\frac{1}{2} r L$.' },
    ],
    steps: [
      { lead: 'Find the angle in radians.', tex: '\\theta = \\frac{L}{r} = \\frac{' + k + '\\pi}{' + radius + '}' },
      { lead: 'Use the sector area formula.', tex: 'A = \\frac{1}{2} r^{2}\\theta = \\frac{1}{2} \\times ' + radius + ' \\times ' + k + '\\pi = ' + area + '\\pi' },
    ],
  };
});
addHard(geometryTemplates, function (r) {
  const radius = r.pick([6, 12]), r2 = radius * radius, deg = r.pick([60, 90, 120, 150]);
  let sector, tri;
  if (deg === 60) { sector = fracTex(r2, 6) + '\\pi'; tri = fracTex(r2, 4) + '\\sqrt{3}'; }
  else if (deg === 90) { sector = fracTex(r2, 4) + '\\pi'; tri = fracTex(r2, 2); }
  else if (deg === 120) { sector = fracTex(r2, 3) + '\\pi'; tri = fracTex(r2, 4) + '\\sqrt{3}'; }
  else { sector = fracTex(5 * r2, 12) + '\\pi'; tri = fracTex(r2, 4); }
  const ans = sector + ' - ' + tri;
  return {
    prompt: 'A circle has radius $' + radius + '$ cm. A chord $AB$ subtends an angle of $' + deg + '^\\circ$ at the centre. Find the area of the minor segment cut off by the chord, in exact form.',
    tex: 'r = ' + radius + ', \\quad \\angle AOB = ' + deg + '^\\circ', correct: ans,
    wrongs: wrongList(ans, [sector + ' + ' + tri, tri, sector, fracTex(r2, 2) + '\\pi - ' + tri, sector + ' - ' + fracTex(r2, 2), tri + ' - ' + sector]), difficulty: 5,
    hints: [
      { text: 'The segment is the sector minus the triangle $AOB$.' },
      { text: 'Sector area $= \\frac{' + deg + '}{360}\\pi r^{2}$. Triangle area $= \\frac{1}{2}r^{2}\\sin ' + deg + '^\\circ$.', tex: '\\text{segment} = \\frac{' + deg + '}{360}\\pi r^{2} - \\frac{1}{2}r^{2}\\sin ' + deg + '^\\circ' },
      { text: 'Use exact values: $\\sin 60^\\circ = \\sin 120^\\circ = \\frac{\\sqrt{3}}{2}$, $\\sin 90^\\circ = 1$, $\\sin 150^\\circ = \\frac{1}{2}$. Substitute $r = ' + radius + '$.' },
    ],
    steps: [
      { lead: 'Find the area of the sector.', tex: '\\text{Sector} = \\frac{' + deg + '}{360} \\times \\pi \\times ' + radius + '^{2} = ' + sector },
      { lead: 'Find the area of triangle $AOB$.', tex: '\\text{Triangle} = \\frac{1}{2} \\times ' + radius + '^{2} \\times \\sin ' + deg + '^\\circ = ' + tri },
      { lead: 'Subtract the triangle from the sector.', tex: '\\text{Segment} = ' + ans },
    ],
  };
});

/* Inequalities: harder multi-step types */
addHard(inequalityTemplates, function (r) {
  const m = r.int(2, 7), c = m * m, ans = '-' + (2 * m) + ' < k < ' + (2 * m);
  return {
    prompt: 'Find the complete set of values of $k$ for which $x^{2} + kx + ' + c + ' > 0$ for all real $x$.',
    tex: 'x^{2} + kx + ' + c + ' > 0', correct: ans,
    wrongs: ['k < -' + (2 * m) + ' \\text{ or } k > ' + (2 * m), '-' + m + ' < k < ' + m, '-' + (2 * m) + ' \\le k \\le ' + (2 * m), 'k > ' + (2 * m), '-' + (c) + ' < k < ' + c], difficulty: 4,
    hints: [
      { text: 'The graph $y = x^{2} + kx + ' + c + '$ is a parabola that opens upwards. It is above the $x$-axis for every $x$ only if it never touches or crosses the axis.' },
      { text: 'So the equation $x^{2} + kx + ' + c + ' = 0$ must have no real roots: discriminant $< 0$.' },
      { text: 'Solve $k^{2} - 4(' + c + ') < 0$. Note $' + c + ' = ' + m + '^{2}$, so $4(' + c + ') = (' + (2 * m) + ')^{2}$.' },
    ],
    steps: [
      { lead: 'No real roots means the discriminant is negative.', tex: 'k^{2} - 4(' + c + ') < 0 \\Rightarrow k^{2} < ' + (4 * c) }, 
      { lead: 'Take square roots.', tex: '-' + (2 * m) + ' < k < ' + (2 * m) },
    ],
  };
});
addHard(inequalityTemplates, function (r) {
  const a = r.nz(-4, 4), m = r.int(2, 5), lo = a - 2 * m, hi = a + 2 * m, ans = lo + ' < k < ' + hi;
  const kt = a > 0 ? 'k - ' + a : 'k + ' + (-a);
  return {
    prompt: 'The equation $x^{2} + (' + kt + ')x + ' + (m * m) + ' = 0$ has no real roots. Find the complete set of possible values of $k$.',
    tex: 'x^{2} + (' + kt + ')x + ' + (m * m) + ' = 0', correct: ans,
    wrongs: [lo + ' \\le k \\le ' + hi, 'k < ' + lo + ' \\text{ or } k > ' + hi, (lo - 1) + ' < k < ' + (hi + 1), 'k < ' + hi, 'k > ' + lo], difficulty: 4,
    hints: [
      { text: 'No real roots means the discriminant $b^{2} - 4ac$ is less than zero. Here $b = ' + kt + '$ and $c = ' + (m * m) + '$.' },
      { text: 'You get $(' + kt + ')^{2} < ' + (4 * m * m) + '$, which is a square being less than a square.', tex: '|' + kt + '| < ' + (2 * m) },
      { text: 'Rewrite $|' + kt + '| < ' + (2 * m) + '$ as a double inequality and add $' + a + '$ to all parts.' },
    ],
    steps: [
      { lead: 'Write the discriminant and simplify.', tex: '(' + kt + ')^{2} - 4(' + (m * m) + ') < 0 \\Rightarrow (' + kt + ')^{2} < ' + (2 * m) + '^{2}' },
      { lead: 'Take square roots, then make $k$ the subject.', tex: '-' + (2 * m) + ' < ' + kt + ' < ' + (2 * m) + ' \\Rightarrow ' + ans },
    ],
  };
});
addHard(inequalityTemplates, function (r) {
  const a = r.int(-4, 3), b = a + r.int(2, 7), poly = quadTex(1, -(a + b), a * b), ans = b - a - 1;
  return {
    prompt: 'How many integers $x$ satisfy the inequality $' + poly + ' < 0$?',
    tex: poly + ' < 0', correct: String(ans),
    wrongs: numWrongs(ans, [b - a, b - a + 1, b + a, ans + 2, ans - 1]), difficulty: 3,
    hints: [
      { text: 'Factorise the quadratic to find its roots.' },
      { text: 'The product is negative strictly between the two roots: $' + a + ' < x < ' + b + '$.' },
      { text: 'Count the integers from $' + (a + 1) + '$ to $' + (b - 1) + '$ inclusive. Be careful to exclude the roots themselves.' },
    ],
    steps: [
      { lead: 'Factorise.', tex: factorTex(a) + factorTex(b) + ' < 0 \\Rightarrow ' + a + ' < x < ' + b },
      { lead: 'The integers are $' + (a + 1) + ', \\dots, ' + (b - 1) + '$. There are $(b - 1) - (a + 1) + 1$ of them.', tex: b + ' - ' + a + ' - 1 = ' + ans },
    ],
  };
});
addHard(inequalityTemplates, function (r) {
  const a = r.pick([2, 3]); let b, c;
  if (a === 2) { b = r.nz(-5, 5); c = r.int(1, 9); if (((c - b) % 2 + 2) % 2 !== 0) c++; }
  else { b = r.pick([-3, 3]); c = r.pick([3, 6, 9]); }
  const r1 = (-c - b) / a, r2 = (c - b) / a, ans = 'x < ' + r1 + ' \\text{ or } x > ' + r2;
  const at = b > 0 ? '+ ' + b : '- ' + (-b);
  return {
    prompt: 'Solve the inequality $|' + (a === 1 ? '' : a) + 'x ' + at + '| > ' + c + '$.',
    tex: '|' + a + 'x ' + at + '| > ' + c, correct: ans,
    wrongs: [r1 + ' < x < ' + r2, r1 + ' \\le x \\le ' + r2, 'x < ' + r2 + ' \\text{ or } x > ' + r1, 'x > ' + r2, 'x < ' + r1], difficulty: 4,
    hints: [
      { text: '$|X| > ' + c + '$ means $X > ' + c + '$ or $X < -' + c + '$. Split the modulus into two inequalities.' },
      { text: 'Solve $' + a + 'x ' + at + ' > ' + c + '$ and $' + a + 'x ' + at + ' < -' + c + '$ separately.' },
      { text: 'Divide by $' + a + '$ (positive, so the inequality sign does not flip) and combine the two answers.' },
    ],
    steps: [
      { lead: 'Split the modulus inequality.', tex: a + 'x ' + at + ' > ' + c + ' \\quad \\text{or} \\quad ' + a + 'x ' + at + ' < -' + c },
      { lead: 'Solve each part.', tex: 'x > ' + r2 + ' \\quad \\text{or} \\quad x < ' + r1 },
    ],
  };
});
addHard(inequalityTemplates, function (r) {
  const b = r.nz(-3, 4), d = r.int(1, 5), a = b + d, c = b - d, ans = c + ' < x < ' + b;
  const numT = linShift(a), denT = linShift(b), rootT = c === 0 ? 'x' : linShift(c);
  return {
    prompt: 'Solve the inequality $\\frac{' + numT + '}{' + denT + '} > 2$.',
    tex: '\\frac{' + numT + '}{' + denT + '} > 2', correct: ans,
    wrongs: ['x < ' + c + ' \\text{ or } x > ' + b, c + ' \\le x \\le ' + b, b + ' < x < ' + a, 'x < ' + b, c + ' < x < ' + a], difficulty: 4,
    hints: [
      { text: 'Do not multiply by $' + denT + '$: its sign changes. Instead subtract 2 and write the whole thing as one fraction.' },
      { text: 'Combine over the common denominator: $\\frac{' + numT + ' - 2(' + denT + ')}{' + denT + '} > 0$.', tex: '\\frac{' + c + ' - x}{' + denT + '} > 0' },
      { text: 'The numerator is zero at $x = ' + c + '$ and the denominator at $x = ' + b + '$. Use a quick sign check in each interval, and note $x \\ne ' + b + '$.' },
    ],
    steps: [
      { lead: 'Subtract 2 and combine into one fraction.', tex: '\\frac{' + numT + ' - 2x ' + (2 * b >= 0 ? '+ ' + (2 * b) : '- ' + (-2 * b)) + '}{' + denT + '} > 0 \\Rightarrow \\frac{' + c + ' - x}{' + denT + '} > 0' },
      { lead: 'Multiply both sides by $-(' + denT + ')^{2}$, which is negative for $x \\ne ' + b + '$, so the sign flips.', tex: '(' + rootT + ')(' + denT + ') < 0' },
      { lead: 'The product is negative between the roots. Exclude $x = ' + b + '$, which is already outside the open interval.', tex: ans },
    ],
  };
});
addHard(inequalityTemplates, function (r) {
  const b = r.int(-4, 3), d = r.int(1, 6), a = b + d, ans = b + ' < x < ' + a;
  const aT = linShift(a), bT = linShift(b);
  return {
    prompt: 'Solve the inequality $\\frac{1}{' + aT + '} < \\frac{1}{' + bT + '}$.',
    tex: '\\frac{1}{' + aT + '} < \\frac{1}{' + bT + '}', correct: ans,
    wrongs: ['x < ' + b + ' \\text{ or } x > ' + a, a + ' < x < ' + b, 'x > ' + b, 'x < ' + a, b + ' \\le x \\le ' + a], difficulty: 4,
    hints: [
      { text: 'Bring both fractions to one side and combine them into a single fraction.' },
      { text: 'You get $\\frac{' + (a - b) + '}{(' + aT + ')(' + bT + ')} < 0$. The numerator is positive, so the denominator must be negative.', tex: '\\frac{1}{' + aT + '} - \\frac{1}{' + bT + '} = \\frac{' + (a - b) + '}{(' + aT + ')(' + bT + ')}' },
      { text: 'So $(' + aT + ')(' + bT + ') < 0$. That holds between the roots, and $x = ' + a + '$ and $x = ' + b + '$ are not allowed.' },
    ],
    steps: [
      { lead: 'Subtract the right-hand fraction from both sides and combine.', tex: '\\frac{1}{' + aT + '} - \\frac{1}{' + bT + '} = \\frac{' + (a - b) + '}{(' + aT + ')(' + bT + ')} < 0' },
      { lead: 'The numerator is positive, so the denominator must be negative.', tex: '(' + aT + ')(' + bT + ') < 0 \\Rightarrow ' + b + ' < x < ' + a },
    ],
  };
});

/* Integration: harder multi-step types */
addHard(integrationTemplates, function (r) {
  const a = r.pick([1, 2]), b = a + r.int(1, 4), p = r.nz(-6, 9), q = p + r.nz(-5, 8), ans = q - p;
  return {
    prompt: 'It is given that $\\int_{0}^{' + a + '} f(x)\\,dx = ' + p + '$ and $\\int_{0}^{' + b + '} f(x)\\,dx = ' + q + '$, where $0 < ' + a + ' < ' + b + '$. Find $\\int_{' + a + '}^{' + b + '} f(x)\\,dx$.',
    tex: '\\int_{0}^{' + a + '} f(x)\\,dx = ' + p + ', \\quad \\int_{0}^{' + b + '} f(x)\\,dx = ' + q, correct: String(ans),
    wrongs: numWrongs(ans, [p - q, p + q, q, -q, q + p + 1]), difficulty: 3,
    hints: [
      { text: 'Use additivity of integrals: the integral from $0$ to $' + b + '$ is the integral from $0$ to $' + a + '$ plus the integral from $' + a + '$ to $' + b + '$.' },
      { text: 'Write $\\int_{0}^{' + b + '} = \\int_{0}^{' + a + '} + \\int_{' + a + '}^{' + b + '}$, then rearrange.' },
      { text: 'Substitute the two given values.' },
    ],
    steps: [
      { lead: 'Split the integral at $x = ' + a + '$.', tex: '\\int_{0}^{' + b + '} f = \\int_{0}^{' + a + '} f + \\int_{' + a + '}^{' + b + '} f' },
      { lead: 'Rearrange and substitute.', tex: '\\int_{' + a + '}^{' + b + '} f = ' + q + ' - (' + p + ') = ' + ans },
    ],
  };
});
addHard(integrationTemplates, function (r) {
  const m = r.int(2, 5), a = m * m, ans = fracTex(a * a, 2);
  return {
    prompt: 'Find the total area of the two finite regions between the curve $y = x^{3} - ' + a + 'x$ and the $x$-axis.',
    tex: 'y = x^{3} - ' + a + 'x', correct: ans,
    wrongs: wrongList(ans, [fracTex(a * a, 4), fracTex(a * a, 3), fracTex(2 * a * a, 3), fracTex(a, 2), String(a * a * a), fracTex(a * a * a, 3)]), difficulty: 5,
    hints: [
      { text: 'Find where the curve crosses the $x$-axis: $x^{3} - ' + a + 'x = x(x^{2} - ' + a + ')$.' },
      { text: 'The curve is symmetric about the origin, so the two regions have equal area. Find one and double it.' },
      { text: 'For $0 \\le x \\le ' + m + '$, the curve is below the $x$-axis, so the area is $\\int_{0}^{' + m + '} (' + a + 'x - x^{3})\\,dx$.' },
    ],
    steps: [
      { lead: 'The roots are $x = 0$ and $x = \\pm ' + m + '$. The two regions are mirror images, so find the right-hand one and double it.', tex: 'x^{3} - ' + a + 'x = x(x^{2} - ' + a + ') = 0 \\Rightarrow x = 0, \\pm ' + m },
      { lead: 'On $0 \\le x \\le ' + m + '$, $x^{3} - ' + a + 'x \\le 0$, so the area is the integral of $' + a + 'x - x^{3}$.', tex: 'A_{1} = \\int_{0}^{' + m + '} (' + a + 'x - x^{3})\\,dx = \\left[\\frac{' + a + 'x^{2}}{2} - \\frac{x^{4}}{4}\\right]_{0}^{' + m + '}' },
      { lead: 'Evaluate and double.', tex: 'A_{1} = \\frac{' + (a * m * m) + '}{2} - \\frac{' + (m * m * m * m) + '}{4} = \\frac{' + (a * a) + '}{4}, \\quad A = 2A_{1} = ' + ans },
    ],
  };
});
addHard(integrationTemplates, function (r) {
  const a = r.int(2, 8), ans = fracTex(a * a * a, 6);
  return {
    prompt: 'Find the area of the finite region bounded by the curve $y = x^{2}$ and the line $y = ' + a + 'x$.',
    tex: 'y = x^{2}, \\quad y = ' + a + 'x', correct: ans,
    wrongs: wrongList(ans, [fracTex(a * a * a, 3), fracTex(a * a * a, 2), fracTex(a * a * a, 12), fracTex(a * a, 2), String(a * a * a), fracTex(2 * a * a * a, 3)]), difficulty: 4,
    hints: [
      { text: 'First find where the curve and the line meet: solve $x^{2} = ' + a + 'x$.' },
      { text: 'Between the intersection points the line is above the curve, so the area is $\\int (\\text{line} - \\text{curve})\\,dx$.' },
      { text: 'Integrate $' + a + 'x - x^{2}$ between the two $x$-values and substitute the limits.' },
    ],
    steps: [
      { lead: 'Find the intersections.', tex: 'x^{2} = ' + a + 'x \\Rightarrow x(x - ' + a + ') = 0 \\Rightarrow x = 0, ' + a },
      { lead: 'Set up and evaluate the integral.', tex: '\\int_{0}^{' + a + '} (' + a + 'x - x^{2})\\,dx = \\left[\\frac{' + a + 'x^{2}}{2} - \\frac{x^{3}}{3}\\right]_{0}^{' + a + '}' },
      { lead: 'Substitute $x = ' + a + '$.', tex: '= \\frac{' + a * a * a + '}{2} - \\frac{' + a * a * a + '}{3} = ' + ans },
    ],
  };
});
addHard(integrationTemplates, function (r) {
  const c = r.int(0, 5), est = 2 * c + 3, ex = fracTex(8 + 6 * c, 3);
  const ans = String(est) + ', \\text{overestimate}';
  return {
    prompt: 'The trapezium rule with 2 equal strips is used to estimate $\\int_{0}^{2} (x^{2} + ' + c + ')\\,dx$. Give the estimate and say whether it is an overestimate or an underestimate of the true value.',
    tex: '\\int_{0}^{2} (x^{2} + ' + c + ')\\,dx', correct: ans,
    wrongs: wrongList(ans, [String(est) + ', \\text{underestimate}', ex + ', \\text{overestimate}', ex + ', \\text{underestimate}', String(2 * c + 2) + ', \\text{overestimate}', String(2 * c + 4) + ', \\text{overestimate}']), difficulty: 4,
    hints: [
      { text: 'With 2 strips from 0 to 2, the step is $h = 1$ and the values needed are $f(0)$, $f(1)$ and $f(2)$.' },
      { text: 'Use the trapezium rule $\\frac{h}{2}\\left[f(0) + f(2) + 2f(1)\\right]$.' },
      { text: 'The curve $y = x^{2} + ' + c + '$ is convex (it bends upwards), so each straight chord lies above the curve. Does that make the estimate too big or too small?' },
    ],
    steps: [
      { lead: 'Evaluate the function at the three points.', tex: 'f(0) = ' + c + ', \\quad f(1) = ' + (c + 1) + ', \\quad f(2) = ' + (c + 4) },
      { lead: 'Apply the trapezium rule with $h = 1$.', tex: '\\frac{1}{2}\\left[' + c + ' + ' + (c + 4) + ' + 2(' + (c + 1) + ')\\right] = ' + est },
      { lead: 'Compare with the exact value.', tex: '\\int_{0}^{2} (x^{2} + ' + c + ') dx = \\frac{8}{3} + ' + (2 * c) + ' \\approx ' + (8 / 3 + 2 * c).toFixed(2) + ' < ' + est },
      { lead: 'The estimate is larger than the true value. The curve is convex, so the chords lie above it: it is an overestimate.', tex: ans },
    ],
  };
});
addHard(integrationTemplates, function (r) {
  const n = r.pick([4, 9]), k = r.int(1, 5), upper = n * n, num = 2 * n * n * n - 2 + 6 * k * (n - 1), ans = fracTex(num, 3);
  return {
    prompt: 'Evaluate $\\int_{1}^{' + upper + '} \\frac{x + ' + k + '}{\\sqrt{x}}\\,dx$.',
    tex: '\\int_{1}^{' + upper + '} \\frac{x + ' + k + '}{\\sqrt{x}}\\,dx', correct: ans,
    wrongs: wrongList(ans, [fracTex(2 * n * n * n - 2, 3), fracTex(2 * n * n * n + 6 * k * (n - 1), 3), fracTex(num, 2), fracTex(num + 3, 3), String(2 * n * n * n + 2 * k * n)]), difficulty: 4,
    hints: [
              { text: 'Split the fraction first: $\\frac{x + ' + k + '}{\\sqrt{x}} = x^{1/2} + ' + (k === 1 ? '' : k) + 'x^{-1/2}$.' },
        { text: 'Integrate each power: $\\int x^{1/2}dx = \\frac{2}{3}x^{3/2}$ and $\\int ' + (k === 1 ? '' : k) + 'x^{-1/2}dx = ' + (2 * k) + 'x^{1/2}$.' },
      { text: 'Substitute $x = ' + upper + '$ and $x = 1$. Note $\\sqrt{' + upper + '} = ' + n + '$, so $x^{3/2} = ' + n + '^{3}$ at the top limit.' },
    ],
    steps: [
      { lead: 'Rewrite the integrand as a sum of powers.', tex: '\\int_{1}^{' + upper + '} \\left(x^{1/2} + ' + k + 'x^{-1/2}\\right) dx = \\left[\\frac{2}{3}x^{3/2} + ' + (2 * k) + 'x^{1/2}\\right]_{1}^{' + upper + '}' },
      { lead: 'Substitute the top limit $x = ' + upper + '$ ($\\sqrt{x} = ' + n + '$).', tex: '\\frac{2}{3}(' + n + ')^{3} + ' + (2 * k) + '(' + n + ') = ' + fracTex(2 * n * n * n, 3) + (k ? ' + ' + (2 * k * n) : '') },
      { lead: 'Subtract the bottom limit $x = 1$.', tex: '\\left(\\frac{' + (2 * n * n * n) + '}{3} + ' + (2 * k * n) + '\\right) - \\left(\\frac{2}{3} + ' + (2 * k) + '\\right) = ' + ans },
    ],
  };
});
addHard(integrationTemplates, function (r) {
  const a = r.int(1, 3), b = r.int(1, 3), p = r.int(1, 3), c = r.nz(-5, 8), v = a * p * p * p - b * p * p + c;
  return {
    prompt: 'A curve satisfies $\\frac{dy}{dx} = ' + (3 * a) + 'x^{2} - ' + (2 * b) + 'x$ and passes through the point $(' + p + ', ' + v + ')$. Find the value of $y$ when $x = 0$.',
    tex: '\\frac{dy}{dx} = ' + (3 * a) + 'x^{2} - ' + (2 * b) + 'x, \\quad y(' + p + ') = ' + v, correct: String(c),
    wrongs: numWrongs(c, [v, c + a * p * p * p - b * p * p, a * p * p * p - b * p * p, -c, c + 2]), difficulty: 4,
    hints: [
      { text: 'Integrate $\\frac{dy}{dx}$ to get the general solution. Remember the constant of integration $C$.' },
      { text: 'You get $y = ' + (a === 1 ? '' : a) + 'x^{3} - ' + (b === 1 ? '' : b) + 'x^{2} + C$. Use the given point to find $C$.' },
      { text: 'Then put $x = 0$: only $C$ is left.' },
    ],
    steps: [
      { lead: 'Integrate.', tex: 'y = ' + (a === 1 ? '' : a) + 'x^{3} - ' + (b === 1 ? '' : b) + 'x^{2} + C' },
      { lead: 'Substitute the point $(' + p + ', ' + v + ')$.', tex: v + ' = ' + (a * p * p * p) + ' - ' + (b * p * p) + ' + C \\Rightarrow C = ' + c },
      { lead: 'Put $x = 0$.', tex: 'y(0) = C = ' + c },
    ],
  };
});

/* Number: harder multi-step types */
addHard(numberTemplates, function (r) {
  const a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3), ans = (a + 1) * (b + 1) * (c + 1);
  return {
    prompt: 'How many positive factors does $2^{' + a + '} \\times 3^{' + b + '} \\times 5^{' + c + '}$ have?',
    tex: '2^{' + a + '} \\times 3^{' + b + '} \\times 5^{' + c + '}', correct: String(ans),
    wrongs: numWrongs(ans, [a * b * c, (a + 1) * (b + 1), a + b + c, ans + 1, ans - 1]), difficulty: 3,
    hints: [
      { text: 'Every factor has the form $2^{i} \\times 3^{j} \\times 5^{k}$ with $0 \\le i \\le ' + a + '$, $0 \\le j \\le ' + b + '$ and $0 \\le k \\le ' + c + '$.' },
      { text: 'There are $' + (a + 1) + '$ choices for $i$, $' + (b + 1) + '$ choices for $j$ and $' + (c + 1) + '$ choices for $k$.' },
      { text: 'Multiply the numbers of choices.' },
    ],
    steps: [
      { lead: 'Count the choices for each exponent.', tex: 'i: 0 \\dots ' + a + ' \\ (' + (a + 1) + '), \\quad j: 0 \\dots ' + b + ' \\ (' + (b + 1) + '), \\quad k: 0 \\dots ' + c + ' \\ (' + (c + 1) + ')' },
      { lead: 'Multiply.', tex: (a + 1) + ' \\times ' + (b + 1) + ' \\times ' + (c + 1) + ' = ' + ans },
    ],
  };
});
addHard(numberTemplates, function (r) {
  const n = r.pick([25, 30, 40, 50, 60, 75, 100, 125, 130, 200]);
  let z = 0, p = 5; while (p <= n) { z += Math.floor(n / p); p *= 5; }
  return {
    prompt: 'How many trailing zeroes are there in the number $' + n + '!$?',
    tex: n + '!', correct: String(z),
    wrongs: numWrongs(z, [Math.floor(n / 5), Math.floor(n / 10), z + 1, z - 1, Math.floor(n / 25)]), difficulty: 4,
    hints: [
      { text: 'Each trailing zero needs a factor $10 = 2 \\times 5$. Factors of 2 are more common than factors of 5 in $' + n + '!$, so count the factors of 5.' },
      { text: 'Multiples of 5 give one factor of 5 each, multiples of 25 give one extra, and multiples of 125 give one more.' },
      { text: 'Add $\\left\\lfloor \\frac{' + n + '}{5} \\right\\rfloor + \\left\\lfloor \\frac{' + n + '}{25} \\right\\rfloor + \\left\\lfloor \\frac{' + n + '}{125} \\right\\rfloor + \\cdots$.' },
    ],
    steps: [
      { lead: 'Count the factors of 5 in $' + n + '!$.', tex: '\\left\\lfloor \\frac{' + n + '}{5} \\right\\rfloor + \\left\\lfloor \\frac{' + n + '}{25} \\right\\rfloor + \\left\\lfloor \\frac{' + n + '}{125} \\right\\rfloor + \\cdots = ' + z },
      { lead: 'Each factor of 5 pairs with a factor of 2 to make a trailing zero. There are plenty of factors of 2, so the number of trailing zeroes is this count.', tex: n + '! \\text{ has } ' + z + ' \\text{ trailing zeroes}' },
    ],
  };
});
addHard(numberTemplates, function (r) {
  const m = r.pick([7, 11, 13]), a = r.int(2, m - 1), E = r.pick([20, 23, 30, 50, 100, 2023, 2026]);
  const pows = []; let cur = 1, k = 0, period = 0;
  while (k < 40) { cur = (cur * a) % m; k++; pows.push(cur); if (cur === 1) { period = k; break; } }
  const s = E % period, q = Math.floor(E / period), rem = s === 0 ? 1 : pows[s - 1];
  const seq = pows.map((v, i) => a + '^{' + (i + 1) + '} \\equiv ' + v).join(', \\; ');
  return {
    prompt: 'Find the remainder when $' + a + '^{' + E + '}$ is divided by $' + m + '$.',
    tex: a + '^{' + E + '} \\div ' + m, correct: String(rem),
    wrongs: cleanWrongs(rem, [String((rem + 1) % m), String((rem + m - 1) % m), String(a % m), String((m - rem) % m), String(E % m), String((rem + 2) % m)], i => String((rem + i + 3) % m)), difficulty: 5,
    hints: [
      { text: 'Look at the remainders of $' + a + '^{1}, ' + a + '^{2}, ' + a + '^{3}, \\dots$ when divided by $' + m + '$. They repeat in a cycle.' },
      { text: 'Find the cycle length, then divide the exponent $' + E + '$ by that length and look at the remainder.' },
      { text: 'If $' + a + '^{k} \\equiv r \\pmod{' + m + '}$, then $' + a + '^{E} \\equiv ' + a + '^{E \\bmod k} \\pmod{' + m + '}$.', tex: a + '^{' + period + '} \\equiv 1 \\pmod{' + m + '}' },
    ],
    steps: [
      { lead: 'Write out the powers of $' + a + '$ modulo $' + m + '$ until the pattern returns to 1.', tex: seq + ', \\; ' + a + '^{' + period + '} \\equiv 1' },
      { lead: 'The cycle repeats every $' + period + '$ powers. Divide $' + E + '$ by $' + period + '$.', tex: E + ' = ' + period + ' \\times ' + q + ' + ' + s + ' \\Rightarrow ' + a + '^{' + E + '} \\equiv ' + (s === 0 ? '1' : a + '^{' + s + '}') + ' \\pmod{' + m + '}' },
      { lead: 'Read the remainder from the cycle.', tex: a + '^{' + E + '} \\equiv ' + rem + ' \\pmod{' + m + '}' },
    ],
  };
});
addHard(numberTemplates, function (r) {
  const m = r.pick([5, 7, 8, 9, 11, 12]), a = r.int(2, m - 1), rem = (a * a + a) % m;
  return {
    prompt: 'When an integer $n$ is divided by $' + m + '$, the remainder is $' + a + '$. Find the remainder when $n^{2} + n$ is divided by $' + m + '$.',
    tex: 'n \\equiv ' + a + ' \\pmod{' + m + '}', correct: String(rem),
    wrongs: cleanWrongs(rem, [String((a * a) % m), String(a % m), String((m - rem) % m), String((rem + 1) % m), String((a + 1) % m), String((rem + 2) % m), String((rem + m - 1) % m)], i => String((rem + i + 2) % m)), difficulty: 4,
    hints: [
      { text: 'Write $n = ' + m + 'k + ' + a + '$ for some integer $k$.' },
      { text: 'Substitute into $n^{2} + n$ and expand. Every term with a factor of $' + m + '$ has zero remainder.' },
      { text: 'So the remainder is the remainder of $' + a + '^{2} + ' + a + ' = ' + (a * a + a) + '$ when divided by $' + m + '$.' },
    ],
    steps: [
      { lead: 'Write $n = ' + m + 'k + ' + a + '$ and expand.', tex: 'n^{2} + n = (' + m + 'k + ' + a + ')^{2} + (' + m + 'k + ' + a + ') = ' + m + '(\\dots) + ' + (a * a + a) },
      { lead: 'Reduce $' + (a * a + a) + '$ modulo $' + m + '$.', tex: a + '^{2} + ' + a + ' = ' + (a * a + a) + ' \\equiv ' + rem + ' \\pmod{' + m + '}' },
    ],
  };
});
addHard(numberTemplates, function (r) {
  const items = [
    { claim: 'For every prime $p$, the number $2^{p} - 1$ is prime', correct: '11', wrongs: ['2', '3', '5', '7', '13'], why: '$2^{11} - 1 = 2047 = 23 \\times 89$, so it is not prime. The other options give $3, 7, 31, 127, 8191$, which are all prime.' },
    { claim: 'For every positive integer $n$, the number $n^{2} + n + 17$ is prime', correct: '16', wrongs: ['1', '2', '3', '4', '5'], why: 'At $n = 16$: $256 + 16 + 17 = 289 = 17^{2}$, not prime. $n = 1, 2, 3, 4, 5$ give $19, 23, 29, 37, 47$, all prime.' },
    { claim: 'For every integer $n$, the number $n^{2} + 3n + 2$ is composite', correct: '0', wrongs: ['1', '2', '3', '4', '5'], why: 'At $n = 0$: $0 + 0 + 2 = 2$, which is prime. For $n = 1, \\dots, 5$ the values are $6, 12, 20, 30, 42$, all composite.' },
    { claim: 'For every real number $x$, $|x + 1| = |x| + 1$', correct: '-2', wrongs: ['0', '1', '2', '3'], why: 'At $x = -2$: $|-1| = 1$, but $|-2| + 1 = 3$. For $x \\ge 0$, $|x + 1| = x + 1 = |x| + 1$ is true.' },
    { claim: 'For every positive integer $n$, the number $n^{2} - n + 11$ is prime', correct: '11', wrongs: ['1', '2', '3', '4', '5'], why: 'At $n = 11$: $121 - 11 + 11 = 121 = 11^{2}$, not prime. For $n = 2, 3, 4, 5$ the values are $13, 17, 23, 31$, all prime.' },
  ];
  const it = r.pick(items);
  return {
    prompt: 'Which of the following numbers is a counterexample to the statement: "' + it.claim + '"?',
    tex: it.claim, correct: it.correct, wrongs: it.wrongs.slice(), difficulty: 4,
    hints: [
      { text: 'A counterexample is one case where the statement fails. Test each option in the statement.' },
      { text: 'Work out the value for each option carefully. A single factor or a square can show that a number is not prime.' },
      { text: 'If the number is hard to factor, try small primes: check whether 3, 7, 11, 13, 17, 19 or 23 divide it.' },
    ],
    steps: [
      { lead: 'Test the options in the statement and look for one that makes it fail.', tex: '\\text{Counterexample: } ' + it.correct },
      { lead: it.why, tex: '\\text{Counterexample: } ' + it.correct },
    ],
  };
});
addHard(numberTemplates, function (r) {
  const items = [
    { expr: '2^{2n+1} + 3^{2n+1}', ans: '5', wrongs: ['3', '7', '11', '13', '17'], why: 'Modulo 5: $4 \\equiv -1$ and $9 \\equiv -1$, so $2 \\cdot 4^{n} + 3 \\cdot 9^{n} \\equiv (2 + 3)(-1)^{n} \\equiv 0 \\pmod{5}$.' },
    { expr: '3^{n+2} - 3^{n}', ans: '8', wrongs: ['16', '24', '27', '32', '48'], why: 'Factor out $3^{n}$: $3^{n+2} - 3^{n} = 3^{n}(9 - 1) = 8 \\cdot 3^{n}$, which is divisible by 8. It is not always divisible by 16 because $3^{n}$ is odd.' },
    { expr: '7^{n} - 1', ans: '6', wrongs: ['12', '14', '18', '21', '28'], why: 'Modulo 6: $7 \\equiv 1$, so $7^{n} \\equiv 1^{n} = 1$ and $7^{n} - 1 \\equiv 0 \\pmod{6}$. It is not always divisible by 12: $n = 1$ gives 6.' },
    { expr: '4^{n} + 2', ans: '3', wrongs: ['2', '4', '5', '6', '8'], why: 'Modulo 3: $4 \\equiv 1$, so $4^{n} + 2 \\equiv 1 + 2 = 3 \\equiv 0 \\pmod{3}$.' },
  ];
  const it = r.pick(items);
  return {
    prompt: 'For every non-negative integer $n$, the number $' + it.expr + '$ is divisible by which number?',
    tex: it.expr, correct: it.ans, wrongs: it.wrongs.slice(), difficulty: 5,
    hints: [
      { text: 'Simplify the expression first: factor it, or reduce the bases modulo a small number.' },
      { text: 'Test $n = 1$ to eliminate some options, but remember that one value is not a proof.' },
      { text: 'To prove it for all $n$, work modulo the answer. Replace each base by its remainder.' },
    ],
    steps: [
      { lead: 'Simplify or reduce modulo each option, then test a small value of $n$.', tex: it.expr + ' \\equiv 0 \\pmod{' + it.ans + '}' },
      { lead: it.why, tex: it.expr + ' \\equiv 0 \\pmod{' + it.ans + '}' },
    ],
  };
});

/* Optimisation and calculus applications: harder multi-step types */
addHard(optTemplates, function (r) {
  const m = r.int(2, 6), V = 2 * m * m * m;
  return {
    prompt: 'A closed cylinder has volume $' + V + '\\pi$ cm$^{3}$. Find the radius that gives the smallest total surface area.',
    tex: 'V = ' + V + '\\pi', correct: String(m),
    wrongs: numWrongs(m, [2 * m, m * m, m + 1, 3 * m, Math.round(m * 1.5 * 10) / 10]), difficulty: 5,
    hints: [
      { text: 'Let the radius be $r$ and the height be $h$. Use the volume to write $h$ in terms of $r$: $\\pi r^{2}h = ' + V + '\\pi$.' },
      { text: 'Total surface area $= 2\\pi r^{2} + 2\\pi r h$. Substitute $h$ so that the area depends only on $r$.' },
      { text: 'Differentiate the area with respect to $r$ and set it to zero. Solve for $r^{3}$.' },
    ],
    steps: [
      { lead: 'Use the volume to eliminate $h$.', tex: '\\pi r^{2}h = ' + V + '\\pi \\Rightarrow h = \\frac{' + V + '}{r^{2}}' },
      { lead: 'Write the total surface area in terms of $r$ only.', tex: 'A = 2\\pi r^{2} + 2\\pi r \\cdot \\frac{' + V + '}{r^{2}} = 2\\pi r^{2} + \\frac{' + (2 * V) + '\\pi}{r}' },
      { lead: 'Differentiate and set $\\frac{dA}{dr} = 0$.', tex: '\\frac{dA}{dr} = 4\\pi r - \\frac{' + (2 * V) + '\\pi}{r^{2}} = 0 \\Rightarrow 4r^{3} = ' + (2 * V) + ' \\Rightarrow r^{3} = ' + (m * m * m) },
      { lead: 'Take the cube root. The second derivative $4\\pi + \\frac{' + (4 * V) + '\\pi}{r^{3}}$ is positive, so this is a minimum.', tex: 'r = ' + m },
    ],
  };
});
addHard(optTemplates, function (r) {
  const k = r.pick([2, 4, 6]), SA = 3 * k * k, ans = k * k * k / 2;
  return {
    prompt: 'An open box has a square base of side $x$ cm and four rectangular sides. Its total surface area is $' + SA + '$ cm$^{2}$. Find the largest possible volume of the box, in cm$^{3}$.',
    tex: '\\text{surface area} = ' + SA + '\\text{ cm}^{2}', correct: String(ans),
    wrongs: numWrongs(ans, [k * k * k, k * k * k / 4, k * k, 2 * k * k * k, ans + 2]), difficulty: 5,
    hints: [
      { text: 'Let the height be $h$. The surface area is the base plus four sides: $x^{2} + 4xh = ' + SA + '$.' },
      { text: 'Make $h$ the subject, then write the volume $V = x^{2}h$ as a function of $x$ only.' },
      { text: 'Differentiate $V$ and set it to zero. You should get $x = ' + k + '$. Then find the volume.' },
    ],
    steps: [
      { lead: 'Use the surface area to find $h$.', tex: 'x^{2} + 4xh = ' + SA + ' \\Rightarrow h = \\frac{' + SA + ' - x^{2}}{4x}' },
      { lead: 'Write the volume.', tex: 'V = x^{2}h = \\frac{' + SA + 'x - x^{3}}{4}' },
      { lead: 'Differentiate and set to zero.', tex: '\\frac{dV}{dx} = \\frac{' + SA + ' - 3x^{2}}{4} = 0 \\Rightarrow x^{2} = ' + (k * k) + ' \\Rightarrow x = ' + k },
      { lead: 'Substitute $x = ' + k + '$ to get the maximum volume (and $h = ' + (k / 2) + '$ cm).', tex: 'V = \\frac{' + SA + '(' + k + ') - ' + (k * k * k) + '}{4} = ' + ans },
    ],
  };
});
addHard(optTemplates, function (r) {
  const radius = r.int(3, 9), k = r.int(2, 5), ans = 2 * radius * k + '\\pi';
  return {
    prompt: 'The radius of a circular ripple increases at a constant rate of $' + k + '$ cm per second. Find the rate of increase of the area of the ripple when the radius is $' + radius + '$ cm. Give your answer in terms of $\\pi$.',
    tex: '\\frac{dr}{dt} = ' + k + ', \\quad r = ' + radius, correct: ans,
          wrongs: cleanWrongs(ans, [radius * k + '\\pi', radius * radius * k + '\\pi', 2 * radius + '\\pi', 2 * k + '\\pi', 4 * radius * k + '\\pi'], i => (2 * radius * k + i) + '\\pi'), difficulty: 3,
    hints: [
      { text: 'Write the area of a circle in terms of the radius: $A = \\pi r^{2}$.' },
      { text: 'Differentiate with respect to $t$ using the chain rule: $\\frac{dA}{dt} = \\frac{dA}{dr} \\times \\frac{dr}{dt}$.' },
      { text: 'Substitute $r = ' + radius + '$ and $\\frac{dr}{dt} = ' + k + '$.' },
    ],
    steps: [
      { lead: 'Differentiate $A = \\pi r^{2}$ with respect to $t$.', tex: '\\frac{dA}{dt} = 2\\pi r \\frac{dr}{dt}' },
      { lead: 'Substitute the values.', tex: '\\frac{dA}{dt} = 2\\pi (' + radius + ')(' + k + ') = ' + ans },
    ],
  };
});
addHard(optTemplates, function (r) {
  const r0 = r.int(2, 6), rate = r.int(1, 3), d = 4 * r0 * r0 * rate;
  return {
    prompt: 'The volume of a sphere increases at a constant rate of $' + d + '\\pi$ cm$^{3}$ per second. Find the rate of increase of the radius when the radius is $' + r0 + '$ cm. Give your answer in cm per second.',
    tex: 'V = \\frac{4}{3}\\pi r^{3}, \\quad \\frac{dV}{dt} = ' + d + '\\pi', correct: String(rate),
    wrongs: numWrongs(rate, [4 * rate, rate * r0, rate * r0 * r0, rate + 1, 2 * rate]), difficulty: 4,
    hints: [
      { text: 'Start from $V = \\frac{4}{3}\\pi r^{3}$ and differentiate with respect to $t$ using the chain rule.' },
      { text: 'You get $\\frac{dV}{dt} = 4\\pi r^{2} \\frac{dr}{dt}$.' },
      { text: 'Substitute $r = ' + r0 + '$ and $\\frac{dV}{dt} = ' + d + '\\pi$, then solve for $\\frac{dr}{dt}$.' },
    ],
    steps: [
      { lead: 'Differentiate the volume formula.', tex: '\\frac{dV}{dt} = 4\\pi r^{2}\\frac{dr}{dt}' },
      { lead: 'Substitute and solve.', tex: '' + d + '\\pi = 4\\pi (' + r0 + ')^{2}\\frac{dr}{dt} \\Rightarrow \\frac{dr}{dt} = \\frac{' + d + '}{4 \\times ' + r0 * r0 + '} = ' + rate },
    ],
  };
});
addHard(optTemplates, function (r) {
  const c = r.int(2, 7), ans = fracTex(4 * c - 1, 4);
  return {
    prompt: 'The point $P$ lies on the curve $y = x^{2}$. Find the square of the smallest possible distance from $P$ to the point $Q(0, ' + c + ')$.',
    tex: 'y = x^{2}, \\quad Q(0, ' + c + ')', correct: ans,
    wrongs: wrongList(ans, [fracTex(4 * c + 1, 4), String(c), fracTex(4 * c - 1, 2), fracTex(4 * c - 3, 4), String(c * c), fracTex(2 * c - 1, 2)]), difficulty: 5,
    hints: [
      { text: 'Let $P = (x, x^{2})$. Write the square of $PQ$.', tex: 'PQ^{2} = x^{2} + (x^{2} - ' + c + ')^{2}' },
      { text: 'Put $u = x^{2}$, where $u \\ge 0$. Then $PQ^{2}$ is a quadratic in $u$: $u^{2} - ' + (2 * c - 1) + 'u + ' + (c * c) + '$.' },
      { text: 'Complete the square to find the minimum. Check that the best $u$ is positive, then read off the minimum value.' },
    ],
    steps: [
      { lead: 'Write the squared distance and put $u = x^{2} \\ge 0$.', tex: 'PQ^{2} = u + (u - ' + c + ')^{2} = u^{2} - ' + (2 * c - 1) + 'u + ' + (c * c) },
      { lead: 'Complete the square.', tex: 'PQ^{2} = \\left(u - ' + fracTex(2 * c - 1, 2) + '\\right)^{2} + ' + ans },
      { lead: 'The minimum is at $u = ' + fracTex(2 * c - 1, 2) + ' > 0$, which is allowed since $u = x^{2}$. So the smallest squared distance is $' + ans + '$.', tex: '\\min PQ^{2} = ' + ans },
    ],
  };
});

/* Polynomials and binomial: harder multi-step types */
addHard(polyTemplates, function (r) {
  const a = r.nz(-4, 4), b = r.nz(-5, 5), c = r.nz(-5, 5), u = 1 + a + b + c, v = 8 + 4 * a + 2 * b + c;
  return {
    prompt: 'When $f(x) = x^{3} + ax^{2} + bx' + term(c, 0) + '$ is divided by $(x - 1)$, the remainder is $' + u + '$. When it is divided by $(x - 2)$, the remainder is $' + v + '$. Find the value of $a$.',
    tex: 'f(x) = x^{3} + ax^{2} + bx' + term(c, 0), correct: String(a),
    wrongs: numWrongs(a, [a + 1, a - 1, -a, u - 1 - c, (v - 8 - c) / 2, b]), difficulty: 4,
    hints: [
      { text: 'Use the remainder theorem: the remainder on dividing by $(x - 1)$ is $f(1)$, and on dividing by $(x - 2)$ it is $f(2)$.' },
      { text: 'Write both equations: $' + addVal('1 + a + b', c) + ' = ' + u + '$ and $' + addVal('8 + 4a + 2b', c) + ' = ' + v + '$.' },
      { text: 'The first equation gives $a + b$. Double it, then subtract it from the second equation to eliminate $b$.' },
    ],
    steps: [
      { lead: 'Apply the remainder theorem at $x = 1$.', tex: addVal('1 + a + b', c) + ' = ' + u + ' \\Rightarrow a + b = ' + (u - 1 - c) },
      { lead: 'Apply it at $x = 2$.', tex: addVal('8 + 4a + 2b', c) + ' = ' + v + ' \\Rightarrow 4a + 2b = ' + (v - 8 - c) },
      { lead: 'Subtract twice the first equation from the second.', tex: '2a = ' + (v - 8 - c) + ' - ' + (2 * (u - 1 - c)) + ' = ' + (2 * a) + ' \\Rightarrow a = ' + a },
    ],
  };
});
addHard(polyTemplates, function (r) {
  const p = r.nz(-3, 3), a = -3 * p * p, b = 2 * p * p * p, ans = a + b;
  return {
    prompt: 'The equation $x^{3} + ax + b = 0$ has a repeated root at $x = ' + p + '$. Find $a + b$.',
    tex: 'x^{3} + ax + b = 0, \\quad \\text{repeated root } x = ' + p, correct: String(ans),
    wrongs: numWrongs(ans, [a, b, -ans, p * p * p, ans + 1]), difficulty: 4,
    hints: [
      { text: 'If $x = ' + p + '$ is a repeated root, then it is a root of both $f(x) = x^{3} + ax + b$ and its derivative $f\'(x)$.' },
      { text: 'Differentiate and set $f\'(' + p + ') = 0$ to find $a$.' },
      { text: 'Then use $f(' + p + ') = 0$ to find $b$, and add.' },
    ],
    steps: [
      { lead: 'Set the derivative to zero at $x = ' + p + '$.', tex: 'f\'(x) = 3x^{2} + a \\Rightarrow 3(' + p + ')^{2} + a = 0 \\Rightarrow a = ' + a },
      { lead: 'The root itself satisfies the equation.', tex: '(' + p + ')^{3} + (' + a + ')(' + p + ') + b = 0 \\Rightarrow b = ' + b },
      { lead: 'Add.', tex: 'a + b = ' + a + ' + ' + b + ' = ' + ans },
    ],
  };
});
addHard(polyTemplates, function (r) {
  const n = r.pick([4, 6]), a = r.int(1, 3), b = r.int(1, 3), j = n / 2, coeff = U.nCr(n, j) * Math.pow(a * b, j);
  const aT = a === 1 ? 'x' : a + 'x';
  return {
      prompt: 'Find the term independent of $x$ in the expansion of $\\left(' + aT + ' + \\frac{' + b + '}{x}\\right)^{' + n + '}$.',
      tex: '\\left(' + aT + ' + \\frac{' + b + '}{x}\\right)^{' + n + '}', correct: String(coeff),
    wrongs: numWrongs(coeff, [U.nCr(n, j) * Math.pow(a, n), U.nCr(n, j) * Math.pow(b, n), U.nCr(n, j) * a * b, 2 * coeff, coeff + 1]), difficulty: 4,
    hints: [
      { text: 'Write the general term. Choosing the $\\frac{' + b + '}{x}$ part $r$ times gives $\\binom{' + n + '}{r}(' + aT + ')^{' + n + ' - r}\\left(\\frac{' + b + '}{x}\\right)^{r}$.' },
      { text: 'Simplify the power of $x$: it is $x^{' + n + ' - 2r}$. The term is independent of $x$ when this power is zero.' },
      { text: 'So $r = ' + j + '$. Put $r = ' + j + '$ into the general term and calculate.' },
    ],
    steps: [
      { lead: 'Write the general term and collect the powers of $x$.', tex: '\\binom{' + n + '}{r}(' + aT + ')^{' + n + ' - r}\\left(\\frac{' + b + '}{x}\\right)^{r} = \\binom{' + n + '}{r}' + a + '^{' + n + ' - r}' + b + '^{r} x^{' + n + ' - 2r}' },
      { lead: 'Set the power of $x$ to zero.', tex: n + ' - 2r = 0 \\Rightarrow r = ' + j },
      { lead: 'Substitute $r = ' + j + '$.', tex: '\\binom{' + n + '}{' + j + '} ' + a + '^{' + j + '} ' + b + '^{' + j + '} = ' + U.nCr(n, j) + ' \\times ' + Math.pow(a * b, j) + ' = ' + coeff },
    ],
  };
});
addHard(polyTemplates, function (r) {
  const j = r.int(2, 5), n = 2 * j + 1;
  return {
    prompt: 'In the expansion of $(1 + x)^{n}$, the coefficients of $x^{' + j + '}$ and $x^{' + (j + 1) + '}$ are equal. Find $n$.',
    tex: '\\binom{n}{' + j + '} = \\binom{n}{' + (j + 1) + '}', correct: String(n),
    wrongs: numWrongs(n, [2 * j, 2 * j + 2, j + 1, n + 2, j * (j + 1)]), difficulty: 4,
    hints: [
      { text: 'The coefficient of $x^{r}$ in $(1 + x)^{n}$ is $\\binom{n}{r}$.' },
      { text: 'Write the factorial form and cancel $n!$.', tex: '\\frac{n!}{' + j + '!(n - ' + j + ')!} = \\frac{n!}{' + (j + 1) + '!(n - ' + (j + 1) + ')!}' },
      { text: 'Cross-multiply and cancel the common factorials to get a linear equation in $n$.' },
    ],
    steps: [
      { lead: 'Write both coefficients as binomial coefficients.', tex: '\\binom{n}{' + j + '} = \\binom{n}{' + (j + 1) + '}' },
      { lead: 'Use $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$ and cancel $n!$.', tex: '\\frac{1}{' + j + '!(n - ' + j + ')!} = \\frac{1}{' + (j + 1) + '!(n - ' + (j + 1) + ')!} \\Rightarrow n - ' + j + ' = ' + (j + 1) },
      { lead: 'Solve.', tex: 'n = ' + n },
    ],
  };
});
addHard(polyTemplates, function (r) {
  const pr = r.pick([[2, 3], [1, 4], [3, 5], [2, 5], [1, 6], [3, 4]]), p = pr[0], q = pr[1];
  const s = p + q, prod = p * q, sum2 = s * s - 2 * prod, prod2 = prod * prod;
  const ans = 'x^{2}' + term(-sum2, 1) + term(prod2, 0) + ' = 0';
  return {
    prompt: 'The roots of the equation $x^{2} - ' + s + 'x + ' + prod + ' = 0$ are $\\alpha$ and $\\beta$. Find the equation whose roots are $\\alpha^{2}$ and $\\beta^{2}$, in the form $x^{2} + Bx + C = 0$.',
    tex: 'x^{2} - ' + s + 'x + ' + prod + ' = 0', correct: ans,
    wrongs: ['x^{2}' + term(-(s * s), 1) + term(prod2, 0) + ' = 0', 'x^{2}' + term(-sum2, 1) + term(prod, 0) + ' = 0', 'x^{2}' + term(sum2, 1) + term(prod2, 0) + ' = 0', 'x^{2}' + term(-sum2, 1) + term(-prod2, 0) + ' = 0'], difficulty: 4,
    hints: [
      { text: 'Read off the sum and product of $\\alpha$ and $\\beta$: $\\alpha + \\beta = ' + s + '$, $\\alpha\\beta = ' + prod + '$.' },
      { text: 'The new sum is $\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta$. The new product is $\\alpha^{2}\\beta^{2} = (\\alpha\\beta)^{2}$.' },
      { text: 'A quadratic with roots of sum $S$ and product $P$ is $x^{2} - Sx + P = 0$.' },
    ],
    steps: [
      { lead: 'Find the sum of the new roots.', tex: '\\alpha^{2} + \\beta^{2} = (' + s + ')^{2} - 2(' + prod + ') = ' + sum2 },
      { lead: 'Find the product of the new roots.', tex: '\\alpha^{2}\\beta^{2} = (' + prod + ')^{2} = ' + prod2 },
      { lead: 'Write the quadratic.', tex: 'x^{2} - (' + sum2 + ')x + ' + prod2 + ' = 0 \\Rightarrow ' + ans },
    ],
  };
});
addHard(polyTemplates, function (r) {
  const m = r.pick([2, 3, 4]), t = r.int(2, 4), c = m * t * t, k = (m + 1) * t;
  return {
    prompt: 'One root of the equation $x^{2} + kx + ' + c + ' = 0$ is $' + m + '$ times the other root, where $k > 0$. Find $k$.',
    tex: 'x^{2} + kx + ' + c + ' = 0', correct: String(k),
    wrongs: numWrongs(k, [m * t, t, (m + 1) * t + 2, c, 2 * m * t, k - 1]), difficulty: 4,
    hints: [
      { text: 'Let the roots be $u$ and $' + m + 'u$. Use the product of the roots: $' + m + 'u^{2} = ' + c + '$.' },
      { text: 'So $u^{2} = ' + (t * t) + '$, which gives $u = ' + t + '$ or $u = -' + t + '$. The sum of the roots is $-k$, and $k > 0$.' },
      { text: 'The sum is $(' + m + ' + 1)u = -k$. Decide the sign of $u$, then find $k$.' },
    ],
    steps: [
      { lead: 'Let the roots be $u$ and $' + m + 'u$. Product of roots:', tex: m + 'u^{2} = ' + c + ' \\Rightarrow u^{2} = ' + (t * t) + ' \\Rightarrow u = \\pm ' + t },
      { lead: 'Sum of roots $= -k$. Since $k > 0$ and $' + m + ' + 1 > 0$, we need $u < 0$, so $u = -' + t + '$.', tex: '(' + m + ' + 1)(-' + t + ') = -k' },
      { lead: 'Solve for $k$.', tex: 'k = ' + k },
    ],
  };
});

/* Probability, combinatorics and statistics: harder multi-step types */
addHard(probTemplates, function (r) {
  const N = 30, b = r.int(6, 10), s = b + r.int(3, 6), f = b + r.int(2, 6), ans = fracTex(b, s);
  return {
    prompt: 'In a class of $' + N + '$ students, $' + f + '$ study French, $' + s + '$ study Spanish and $' + b + '$ study both. A student is chosen at random from the students who study Spanish. Find the probability that this student also studies French.',
    tex: '|F| = ' + f + ', \\quad |S| = ' + s + ', \\quad |F \\cap S| = ' + b, correct: ans,
    wrongs: cleanWrongs(ans, [fracTex(b, N), fracTex(b, f), fracTex(f, s), fracTex(f + s - b, N), fracTex(b, f + s - b), fracTex(s - b, s), fracTex(b, s + 1), fracTex(b, s * 2), fracTex(b + 1, s), fracTex(Math.max(1, b - 1), s)], i => fracTex(Math.max(1, b + i), s + i)), difficulty: 3,
    hints: [
      { text: 'The condition "chosen from the students who study Spanish" restricts you to those $' + s + '$ students. They are the whole sample space now.' },
      { text: 'How many of those $' + s + '$ students study French too? That is the number who study both.' },
      { text: 'So the probability is $\\frac{|F \\cap S|}{|S|} = \\frac{' + b + '}{' + s + '}$. Simplify if you can.' },
    ],
    steps: [
      { lead: 'Restrict to the students who study Spanish: the denominator is $' + s + '$.', tex: 'P(F \\mid S) = \\frac{P(F \\cap S)}{P(S)} = \\frac{|F \\cap S|}{|S|}' },
      { lead: 'Substitute and simplify.', tex: 'P(F \\mid S) = \\frac{' + b + '}{' + s + '} = ' + ans },
    ],
  };
});
addHard(probTemplates, function (r) {
  const s = r.int(4, 10), count = s <= 7 ? (s - 1 - (s % 2 === 0 ? 1 : 0)) : (13 - s - (s % 2 === 0 ? 1 : 0));
  const ans = fracTex(count, 30);
  return {
    prompt: 'Two fair dice are rolled. Given that the two numbers shown are different, find the probability that their sum is $' + s + '$.',
    tex: '\\text{sum} = ' + s + ', \\quad \\text{numbers different}', correct: ans,
    wrongs: cleanWrongs(ans, [fracTex(count, 36), fracTex(s - 1, 36), fracTex(s - 1, 30), fracTex(count + 1, 30), fracTex(count, 15), fracTex(1, 6), fracTex(s, 30), fracTex(count + 2, 30), fracTex(count, 20)], i => fracTex(count + i + 1, 36)), difficulty: 4,
    hints: [
      { text: 'There are $36$ equally likely pairs. Remove the $6$ doubles, since the numbers are different. The new sample space has $30$ pairs.' },
      { text: 'Count ordered pairs $(a, b)$ with $a + b = ' + s + '$, $a \\ne b$ and both between 1 and 6. For example, $(1, ' + (s - 1) + ')$ only works if both numbers are at most 6.' },
      { text: 'Divide your count by $30$, not by $36$, and simplify.' },
    ],
    steps: [
      { lead: 'Count the possible pairs with different numbers.', tex: '6 \\times 6 - 6 = 30' },
      { lead: 'List the ordered pairs with sum $' + s + '$ and different numbers.', tex: '\\text{Number of pairs} = ' + count },
      { lead: 'Divide.', tex: 'P = \\frac{' + count + '}{30} = ' + ans },
    ],
  };
});
addHard(probTemplates, function (r) {
  const items = [
    { w: 'LEVEL', n: 5, ans: 30, wrongs: ['120', '60', '20', '15', '48'], why: 'L appears 2 times and E appears 2 times, so divide $5!$ by $2! \\times 2!$.' },
    { w: 'BANANA', n: 6, ans: 60, wrongs: ['720', '360', '120', '240', '30'], why: 'A appears 3 times and N appears 2 times, so divide $6!$ by $3! \\times 2!$.' },
    { w: 'PEPPER', n: 6, ans: 60, wrongs: ['720', '180', '360', '120', '90'], why: 'P appears 3 times and E appears 2 times, so divide $6!$ by $3! \\times 2!$.' },
    { w: 'MISS', n: 4, ans: 12, wrongs: ['24', '6', '4', '8', '48'], why: 'S appears 2 times, so divide $4!$ by $2!$.' },
    { w: 'BOOK', n: 4, ans: 12, wrongs: ['24', '6', '4', '8', '48'], why: 'O appears 2 times, so divide $4!$ by $2!$.' },
    { w: 'TOMATO', n: 6, ans: 180, wrongs: ['720', '360', '120', '90', '60'], why: 'T appears 2 times and O appears 2 times, so divide $6!$ by $2! \\times 2!$.' },
    { w: 'SUCCESS', n: 7, ans: 420, wrongs: ['5040', '2520', '840', '630', '210'], why: 'S appears 3 times and C appears 2 times, so divide $7!$ by $3! \\times 2!$.' },
  ];
  const it = r.pick(items);
  return {
    prompt: 'How many different arrangements are there of the letters of the word $\\text{' + it.w + '}$?',
    tex: '\\text{' + it.w + '}', correct: String(it.ans), wrongs: it.wrongs.slice(), difficulty: 4,
    hints: [
      { text: 'First count the letters, then count how many times each repeated letter appears.' },
      { text: 'If all $' + it.n + '$ letters were different, there would be $' + it.n + '!$ arrangements. Identical letters can be swapped without making a new arrangement, so divide by the factorial of each repeat count.' },
      { text: it.why },
    ],
    steps: [
      { lead: 'Count the letters and repeats.', tex: '\\text{' + it.w + '}: ' + it.n + ' \\text{ letters}' },
      { lead: 'Use the multinomial formula.', tex: '\\frac{' + it.n + '!}{\\text{(repeats)}} = ' + it.why.replace(/^.*?so divide /, '') + ' = ' + it.ans },
    ],
  };
});
addHard(probTemplates, function (r) {
  const m = r.int(4, 7), w = r.int(4, 7), a = r.int(1, 2), b = r.int(1, 2), ans = U.nCr(m, a) * U.nCr(w, b);
  return {
    prompt: 'A team of ' + (a + b) + ' people is chosen from $' + m + '$ men and $' + w + '$ women. How many teams contain exactly $' + a + '$ men and $' + b + '$ women?',
    tex: '\\binom{' + m + '}{' + a + '} \\times \\binom{' + w + '}{' + b + '}', correct: String(ans),
    wrongs: numWrongs(ans, [U.nCr(m + w, a + b), U.nCr(m, a) + U.nCr(w, b), U.nCr(m, a + 1) * U.nCr(w, b), U.nCr(m, a) * U.nCr(w, b + 1), 2 * ans]), difficulty: 4,
    hints: [
      { text: 'Treat the choices of men and women as separate steps.' },
      { text: 'Choose $' + a + '$ men from $' + m + '$ in $\\binom{' + m + '}{' + a + '} = ' + U.nCr(m, a) + '$ ways. Choose $' + b + '$ women from $' + w + '$ in $\\binom{' + w + '}{' + b + '} = ' + U.nCr(w, b) + '$ ways.' },
      { text: 'Multiply the two counts (multiplication principle).' },
    ],
    steps: [
      { lead: 'Choose the men.', tex: '\\binom{' + m + '}{' + a + '} = ' + U.nCr(m, a) },
      { lead: 'Choose the women.', tex: '\\binom{' + w + '}{' + b + '} = ' + U.nCr(w, b) },
      { lead: 'Multiply.', tex: U.nCr(m, a) + ' \\times ' + U.nCr(w, b) + ' = ' + ans },
    ],
  };
});
addHard(probTemplates, function (r) {
  const n = r.int(4, 8), M = r.int(5, 12), k = r.int(1, 3), M2 = M + k, x = n * k + M2;
  return {
    prompt: 'The mean of $' + n + '$ numbers is $' + M + '$. When one more number is added, the mean of the $' + (n + 1) + '$ numbers becomes $' + M2 + '$. Find the number that was added.',
    tex: 'n = ' + n + ', \\quad \\text{mean} = ' + M + ' \\to ' + M2, correct: String(x),
    wrongs: numWrongs(x, [M2, M2 - M, M, n * k, x + 2]), difficulty: 3,
    hints: [
      { text: 'Use $\\text{total} = \\text{mean} \\times \\text{count}$.' },
      { text: 'The original total is $' + n + ' \\times ' + M + ' = ' + (n * M) + '$. The new total is $' + (n + 1) + ' \\times ' + M2 + ' = ' + ((n + 1) * M2) + '$.' },
      { text: 'The added number is the difference between the new total and the old total.' },
    ],
    steps: [
      { lead: 'Find the original total.', tex: 'S_{' + n + '} = ' + n + ' \\times ' + M + ' = ' + (n * M) },
      { lead: 'Find the new total.', tex: 'S_{' + (n + 1) + '} = ' + (n + 1) + ' \\times ' + M2 + ' = ' + ((n + 1) * M2) },
      { lead: 'Subtract.', tex: 'x = ' + ((n + 1) * M2) + ' - ' + (n * M) + ' = ' + x },
    ],
  };
});
addHard(probTemplates, function (r) {
  const red = r.int(2, 6), blue = r.int(2, 6), tot = red + blue, ans = fracTex(red * (red - 1), tot * (tot - 1));
  return {
    prompt: 'A bag contains $' + red + '$ red counters and $' + blue + '$ blue counters. Two counters are taken at random without replacement. Find the probability that both counters are red.',
    tex: red + ' \\text{ red}, \\quad ' + blue + ' \\text{ blue}', correct: ans,
    wrongs: wrongList(ans, [fracTex(red * red, tot * tot), fracTex(blue * (blue - 1), tot * (tot - 1)), fracTex(red * (red - 1), tot * tot), fracTex(red, tot), fracTex(2 * red * (red - 1), tot * (tot - 1)), fracTex(red - 1, tot - 1)]), difficulty: 3,
    hints: [
      { text: 'Use the multiplication rule for two draws without replacement: $P(\\text{red then red}) = P(\\text{first red}) \\times P(\\text{second red} \\mid \\text{first red})$.' },
      { text: 'The first probability is $\\frac{' + red + '}{' + tot + '}$. After a red counter is removed there are $' + (red - 1) + '$ red counters left out of $' + (tot - 1) + '$.' },
      { text: 'Multiply the two fractions and simplify.' },
    ],
    steps: [
      { lead: 'First draw is red.', tex: 'P(\\text{1st red}) = \\frac{' + red + '}{' + tot + '}' },
      { lead: 'Given that, the second draw is red.', tex: 'P(\\text{2nd red} \\mid \\text{1st red}) = \\frac{' + (red - 1) + '}{' + (tot - 1) + '}' },
      { lead: 'Multiply.', tex: 'P(\\text{both red}) = \\frac{' + red + '}{' + tot + '} \\times \\frac{' + (red - 1) + '}{' + (tot - 1) + '} = ' + ans },
    ],
  };
});

/* Sequences and series: harder multi-step types */
addHard(sequenceTemplates, function (r) {
  const n1 = r.pick([6, 8, 10]), n2 = r.pick([12, 16, 20]), a = r.int(-5, 8), d = r.nz(-4, 4);
  const S1 = (n1 / 2) * (2 * a + (n1 - 1) * d), S2 = (n2 / 2) * (2 * a + (n2 - 1) * d);
  return {
    prompt: 'In an arithmetic sequence, the sum of the first $' + n1 + '$ terms is $' + S1 + '$, and the sum of the first $' + n2 + '$ terms is $' + S2 + '$. Find the common difference.',
    tex: 'S_{' + n1 + '} = ' + S1 + ', \\quad S_{' + n2 + '} = ' + S2, correct: String(d),
    wrongs: numWrongs(d, [S2 - S1, -d, d + 1, Math.round((S2 - S1) / n1), 2 * d]), difficulty: 4,
    hints: [
      { text: 'Write the sum formula for both cases: $S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$.' },
      { text: 'This gives two simultaneous equations in $a$ and $d$: $' + n1 + 'a + ' + (n1 * (n1 - 1) / 2) + 'd = ' + S1 + '$ and $' + n2 + 'a + ' + (n2 * (n2 - 1) / 2) + 'd = ' + S2 + '$.' },
      { text: 'Eliminate $a$ (make the coefficients of $a$ the same) and solve for $d$.' },
    ],
    steps: [
      { lead: 'Use $S_n = \\frac{n}{2}\\left(2a + (n - 1)d\\right)$ twice.', tex: n1 + 'a + ' + (n1 * (n1 - 1) / 2) + 'd = ' + S1 + ', \\quad ' + n2 + 'a + ' + (n2 * (n2 - 1) / 2) + 'd = ' + S2 },
      { lead: 'Eliminate $a$ and solve for $d$.', tex: d + ' = ' + d },
    ],
  };
});
addHard(sequenceTemplates, function (r) {
  const n1 = r.int(4, 6), n2 = n1 + r.int(5, 8), a = r.int(-4, 8), d = r.nz(-4, 4), N = r.pick([15, 16, 18, 20, 24]);
  const u1 = a + (n1 - 1) * d, u2 = a + (n2 - 1) * d, S = (N / 2) * (2 * a + (N - 1) * d);
  return {
    prompt: 'In an arithmetic sequence, the $' + n1 + '$th term is $' + u1 + '$ and the $' + n2 + '$th term is $' + u2 + '$. Find the sum of the first $' + N + '$ terms.',
    tex: 'u_{' + n1 + '} = ' + u1 + ', \\quad u_{' + n2 + '} = ' + u2, correct: String(S),
    wrongs: numWrongs(S, [Math.round(N * (u1 + u2) / 2), S - a, N * (u1 + u2), S + N, S - 2 * d]), difficulty: 4,
    hints: [
      { text: 'Use $u_n = a + (n - 1)d$ to write two equations in $a$ and $d$.' },
      { text: 'Subtract the equations: $u_{' + n2 + '} - u_{' + n1 + '} = (' + n2 + ' - ' + n1 + ')d$, so $d = ' + d + '$. Then find $a$.' },
      { text: 'Now use $S_N = \\frac{N}{2}\\left(2a + (N - 1)d\\right)$ with $N = ' + N + '$.', tex: 'S_{' + N + '} = \\frac{' + N + '}{2}\\left(2a + ' + (N - 1) + 'd\\right)' },
    ],
    steps: [
      { lead: 'Subtract the two term equations to find $d$.', tex: '(' + n2 + ' - ' + n1 + ')d = ' + u2 + ' - (' + u1 + ') \\Rightarrow d = ' + d },
      { lead: 'Use $u_{' + n1 + '} = a + ' + (n1 - 1) + 'd$ to find $a$.', tex: 'a = ' + u1 + ' - ' + (n1 - 1) + '(' + d + ') = ' + a },
      { lead: 'Substitute into the sum formula.', tex: 'S_{' + N + '} = \\frac{' + N + '}{2}\\left(2(' + a + ') + ' + (N - 1) + '(' + d + ')\\right) = ' + S },
    ],
  };
});
addHard(sequenceTemplates, function (r) {
  const base = r.pick([[1, 2, 2, 4, 3], [1, 3, 6, 9, 8], [2, 3, 3, 9, 5], [1, 4, 12, 16, 15], [3, 4, 4, 16, 7]]);
  const m = base[0], dd = base[1], t = r.int(1, 3), S = base[3] * t, S2 = base[4] * t;
  const ans = '\\pm\\frac{' + m + '}{' + dd + '}';
  return {
    prompt: 'A convergent geometric series has sum to infinity $' + S + '$ and the sum of its first two terms is $' + S2 + '$. Find the possible values of the common ratio.',
    tex: 'S_{\\infty} = ' + S + ', \\quad u_1 + u_2 = ' + S2, correct: ans,
    wrongs: ['\\frac{' + m + '}{' + dd + '}', '-\\frac{' + m + '}{' + dd + '}', '\\pm\\frac{' + m + '}{' + (dd + 1) + '}', '\\pm\\frac{' + (m + 1) + '}{' + dd + '}', '\\pm\\frac{' + (m * m) + '}{' + (dd * dd) + '}'], difficulty: 5,
    hints: [
      { text: 'Write both facts in terms of the first term $a$ and the common ratio $r$: $\\frac{a}{1 - r} = ' + S + '$ and $a(1 + r) = ' + S2 + '$.' },
      { text: 'Divide the second equation by the first. The $a$ cancels.', tex: '\\frac{a(1 + r)}{a/(1 - r)} = 1 - r^{2} = \\frac{' + S2 + '}{' + S + '}' },
      { text: 'Solve for $r^{2}$, then take square roots. Both signs are possible, and both give $|r| < 1$.' },
    ],
    steps: [
      { lead: 'Write the two conditions.', tex: '\\frac{a}{1 - r} = ' + S + ', \\quad a(1 + r) = ' + S2 },
      { lead: 'Divide to eliminate $a$.', tex: '1 - r^{2} = \\frac{' + S2 + '}{' + S + '} = ' + fracTex(base[4], base[3]) + ' \\Rightarrow r^{2} = ' + fracTex(m * m, dd * dd) },
      { lead: 'Take square roots. Both signs work, with different values of $a$.', tex: 'r = ' + ans },
    ],
  };
});
addHard(sequenceTemplates, function (r) {
  const ratio = r.pick([2, 3]), a = r.int(1, 5), u2 = a * ratio, u5 = a * Math.pow(ratio, 4), N = r.pick([6, 7, 8]);
  const S = a * (Math.pow(ratio, N) - 1) / (ratio - 1);
  return {
    prompt: 'The 2nd term of a geometric sequence is $' + u2 + '$ and the 5th term is $' + u5 + '$. Find the sum of the first $' + N + '$ terms.',
    tex: 'u_2 = ' + u2 + ', \\quad u_5 = ' + u5, correct: String(S),
    wrongs: numWrongs(S, [a * Math.pow(ratio, N), S - a, u2 * N, Math.round(S / ratio), S + 2]), difficulty: 4,
    hints: [
      { text: 'Write $u_2 = ar$ and $u_5 = ar^{4}$. Divide $u_5$ by $u_2$: the $a$ cancels and you get $r^{3}$.' },
      { text: 'Take the cube root to find $r$. Then use $u_2 = ar$ to find $a$.' },
      { text: 'Use $S_N = \\frac{a(r^{N} - 1)}{r - 1}$ with $N = ' + N + '$.', tex: 'S_{' + N + '} = \\frac{' + a + '(' + ratio + '^{' + N + '} - 1)}{' + ratio + ' - 1}' },
    ],
    steps: [
      { lead: 'Divide the two terms.', tex: '\\frac{u_5}{u_2} = r^{3} = \\frac{' + u5 + '}{' + u2 + '} = ' + Math.pow(ratio, 3) + ' \\Rightarrow r = ' + ratio },
      { lead: 'Find the first term.', tex: 'a = \\frac{u_2}{r} = \\frac{' + u2 + '}{' + ratio + '} = ' + a },
      { lead: 'Use the sum formula.', tex: 'S_{' + N + '} = \\frac{' + a + '(' + ratio + '^{' + N + '} - 1)}{' + ratio + ' - 1} = ' + S },
    ],
  };
});
addHard(sequenceTemplates, function (r) {
  const n = r.pick([8, 9, 10, 11, 12]), u = [1, 1];
  for (let i = 2; i <= n + 1; i++) u.push(u[i - 1] + u[i - 2]);
  const sum = u.slice(0, n).reduce((s, v) => s + v, 0);
  return {
    prompt: 'A sequence is defined by $u_1 = 1$, $u_2 = 1$ and $u_{n+2} = u_{n+1} + u_n$. Find the sum of the first $' + n + '$ terms.',
    tex: 'u_1 = 1, \\quad u_2 = 1, \\quad u_{n+2} = u_{n+1} + u_n', correct: String(sum),
    wrongs: numWrongs(sum, [u[n + 1], u[n], sum - 1, sum + 1, u[n + 1] - 1]), difficulty: 3,
    hints: [
      { text: 'Write out the first ' + n + ' terms using the recurrence, then add them carefully.' },
      { text: 'The first terms are $1, 1, 2, 3, 5, 8, 13, \\dots$.' },
      { text: 'Shortcut: the sum of the first $n$ terms equals $u_{n+2} - 1$. Check this on the first few terms, then use it.' },
    ],
    steps: [
      { lead: 'List the terms.', tex: u.slice(0, n).join(', ') },
      { lead: 'Add them, or use the shortcut $S_n = u_{n+2} - 1$.', tex: 'S_{' + n + '} = u_{' + (n + 2) + '} - 1 = ' + u[n + 1] + ' - 1 = ' + sum },
    ],
  };
});
addHard(sequenceTemplates, function (r) {
  const ratio = r.pick([2, 3]), c = r.int(1, 4), k = r.int(4, 6), a = c * (ratio - 1), ans = a * Math.pow(ratio, k - 1);
  return {
    prompt: 'The sum of the first $n$ terms of a geometric sequence is $S_n = ' + c + '(' + ratio + '^{n} - 1)$. Find the $' + k + 'th term.',
    tex: 'S_n = ' + c + '(' + ratio + '^{n} - 1)', correct: String(ans),
    wrongs: numWrongs(ans, [a * Math.pow(ratio, k), c * Math.pow(ratio, k), Math.round(ans / ratio), ans + ratio, a * k]), difficulty: 4,
    hints: [
      { text: 'The first term is $S_1$. The second term is $S_2 - S_1$. Use these to find the common ratio.' },
      { text: '$S_1 = ' + a + '$, and $S_2 - S_1 = ' + (a * ratio) + '$, so $r = ' + ratio + '$.' },
      { text: 'The $n$th term is $ar^{n-1}$. Substitute $a = ' + a + '$, $r = ' + ratio + '$ and $n = ' + k + '$.' },
    ],
    steps: [
      { lead: 'Find the first term and the second term.', tex: 'u_1 = S_1 = ' + c + '(' + ratio + ' - 1) = ' + a + ', \\quad u_2 = S_2 - S_1 = ' + c + '(' + ratio + '^{2} - 1) - ' + a + ' = ' + (a * ratio) },
      { lead: 'Find the ratio.', tex: 'r = \\frac{u_2}{u_1} = ' + ratio },
      { lead: 'Use $u_n = ar^{n-1}$.', tex: 'u_{' + k + '} = ' + a + ' \\times ' + ratio + '^{' + (k - 1) + '} = ' + ans },
    ],
  };
});

/* Trigonometry: harder multi-step types */
addHard(trigTemplates, function (r) {
  const t = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), A = t[0], B = t[1], C = t[2], ans = fracTex(-A, B);
  return {
    prompt: '$\\theta$ is an obtuse angle with $\\sin\\theta = ' + fracTex(A, C) + '$. Find the exact value of $\\tan\\theta$.',
    tex: '\\sin\\theta = ' + fracTex(A, C) + ', \\quad 90^\\circ < \\theta < 180^\\circ', correct: ans,
    wrongs: wrongList(ans, [fracTex(A, B), fracTex(-B, A), fracTex(A, C), fracTex(B, A), fracTex(-A, C)]), difficulty: 4,
    hints: [
      { text: 'Use $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$ to find $\\cos^{2}\\theta$.' },
      { text: 'The square root gives $\\cos\\theta = \\pm ' + fracTex(B, C) + '$. Because $\\theta$ is obtuse, $\\cos\\theta$ is negative.' },
      { text: 'Then use $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$.' },
    ],
    steps: [
      { lead: 'Find $\\cos^{2}\\theta$.', tex: '\\cos^{2}\\theta = 1 - \\left(' + fracTex(A, C) + '\\right)^{2} = \\frac{' + (C * C - A * A) + '}{' + (C * C) + '} = \\left(' + fracTex(B, C) + '\\right)^{2}' },
      { lead: 'Obtuse angle means $\\cos\\theta < 0$.', tex: '\\cos\\theta = -' + fracTex(B, C) },
      { lead: 'Divide sin by cos.', tex: '\\tan\\theta = \\frac{' + fracTex(A, C) + '}{-' + fracTex(B, C) + '} = ' + ans },
    ],
  };
});
addHard(trigTemplates, function (r) {
  const t = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), p = t[0], q = t[1], h = t[2], ans = fracTex(2 * p * q, h * h);
  return {
    prompt: 'Given that $\\tan\\theta = ' + fracTex(p, q) + '$ and $0 < \\theta < 90^\\circ$, find the exact value of $\\sin 2\\theta$.',
    tex: '\\tan\\theta = ' + fracTex(p, q), correct: ans,
    wrongs: wrongList(ans, [fracTex(p * q, h * h), fracTex(q * q - p * p, h * h), fracTex(2 * p, q), fracTex(2 * p * q, p * p - q * q), fracTex(q * q, h * h)]), difficulty: 4,
    hints: [
      { text: 'Draw a right-angled triangle with opposite side $' + p + '$ and adjacent side $' + q + '$. The hypotenuse is $' + h + '$.' },
      { text: 'So $\\sin\\theta = \\frac{' + p + '}{' + h + '}$ and $\\cos\\theta = \\frac{' + q + '}{' + h + '}$.' },
      { text: 'Use the double-angle identity $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.' },
    ],
    steps: [
      { lead: 'From the triangle, read off sin and cos.', tex: '\\sin\\theta = ' + fracTex(p, h) + ', \\quad \\cos\\theta = ' + fracTex(q, h) },
      { lead: 'Use $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.', tex: '\\sin 2\\theta = 2 \\times ' + fracTex(p, h) + ' \\times ' + fracTex(q, h) + ' = ' + ans },
    ],
  };
});
addHard(trigTemplates, function (r) {
  const t = r.pick([[3, 5, 7], [7, 8, 13], [5, 16, 19], [6, 10, 14], [7, 33, 37]]), a = t[0], b = t[1], ans = t[2];
  return {
    prompt: 'In triangle $ABC$, $AB = ' + a + '$ cm, $BC = ' + b + '$ cm and angle $ABC = 120^\\circ$. Find the exact length $AC$ in cm.',
    tex: 'AB = ' + a + ', \\quad BC = ' + b + ', \\quad \\angle ABC = 120^\\circ', correct: String(ans),
    wrongs: ['\\sqrt{' + (a * a + b * b) + '}', String(a + b), '\\sqrt{' + (a * a + b * b - a * b) + '}', '\\sqrt{' + (a * a + b * b + 2 * a * b) + '}', String(ans + 1)], difficulty: 4,
    hints: [
      { text: 'Two sides and the angle between them: use the cosine rule.' },
      { text: 'The cosine rule gives $AC^{2} = ' + a + '^{2} + ' + b + '^{2} - 2(' + a + ')(' + b + ')\\cos 120^\\circ$.' },
      { text: 'Use $\\cos 120^\\circ = -\\frac{1}{2}$. The last term becomes $+' + (a * b) + '$, so $AC^{2} = ' + (a * a + b * b + a * b) + '$. Spot the perfect square.' },
    ],
    steps: [
      { lead: 'Apply the cosine rule.', tex: 'AC^{2} = ' + a + '^{2} + ' + b + '^{2} - 2(' + a + ')(' + b + ')\\cos 120^\\circ' },
      { lead: 'Substitute $\\cos 120^\\circ = -\\frac{1}{2}$.', tex: 'AC^{2} = ' + (a * a) + ' + ' + (b * b) + ' + ' + (a * b) + ' = ' + (a * a + b * b + a * b) + ' = ' + ans + '^{2}' },
      { lead: 'Take the positive square root.', tex: 'AC = ' + ans },
    ],
  };
});
addHard(trigTemplates, function (r) {
  const c = r.int(5, 12), a = r.int(2, 2 * c - 2), ans = fracTex(a, 2 * c);
  return {
    prompt: 'In triangle $ABC$, $AB = ' + c + '$ cm, $BC = ' + a + '$ cm and angle $ACB = 30^\\circ$. Find the exact value of $\\sin\\angle BAC$.',
    tex: 'AB = ' + c + ', \\quad BC = ' + a + ', \\quad \\angle ACB = 30^\\circ', correct: ans,
          wrongs: cleanWrongs(ans, [fracTex(a, c), fracTex(2 * a, c), fracTex(c, 2 * a), fracTex(c, a), fracTex(a, c * c), fracTex(a + 1, 2 * c)], i => fracTex(a + i, 2 * c + i)), difficulty: 3,
    hints: [
      { text: 'Use the sine rule with the side $BC$ opposite angle $A$ and the side $AB$ opposite angle $C$.' },
      { text: '$\\frac{BC}{\\sin A} = \\frac{AB}{\\sin C}$, so $\\sin A = \\frac{BC \\sin C}{AB}$.' },
      { text: 'Substitute $BC = ' + a + '$, $AB = ' + c + '$ and $\\sin 30^\\circ = \\frac{1}{2}$.' },
    ],
    steps: [
      { lead: 'Write the sine rule.', tex: '\\frac{BC}{\\sin A} = \\frac{AB}{\\sin C} \\Rightarrow \\sin A = \\frac{BC \\sin C}{AB}' },
      { lead: 'Substitute the values.', tex: '\\sin A = \\frac{' + a + ' \\times \\frac{1}{2}}{' + c + '} = ' + ans },
    ],
  };
});
addHard(trigTemplates, function (r) {
  const items = [
    { eq: '2\\sin^{2}x + \\sin x - 1 = 0', ans: 3, steps: [
      { lead: 'Treat the equation as a quadratic in $\\sin x$.', tex: '2\\sin^{2}x + \\sin x - 1 = 0 \\Rightarrow (2\\sin x - 1)(\\sin x + 1) = 0' },
      { lead: 'Solve each factor for $0^\\circ \\le x < 360^\\circ$.', tex: '\\sin x = \\tfrac{1}{2} \\Rightarrow x = 30^\\circ, 150^\\circ; \\quad \\sin x = -1 \\Rightarrow x = 270^\\circ' },
      { lead: 'Count the solutions.', tex: '3 \\text{ solutions}' },
    ] },
    { eq: '2\\cos^{2}x - 3\\cos x + 1 = 0', ans: 3, steps: [
      { lead: 'Treat the equation as a quadratic in $\\cos x$.', tex: '2\\cos^{2}x - 3\\cos x + 1 = 0 \\Rightarrow (2\\cos x - 1)(\\cos x - 1) = 0' },
      { lead: 'Solve each factor for $0^\\circ \\le x < 360^\\circ$.', tex: '\\cos x = \\tfrac{1}{2} \\Rightarrow x = 60^\\circ, 300^\\circ; \\quad \\cos x = 1 \\Rightarrow x = 0^\\circ' },
      { lead: 'Count the solutions.', tex: '3 \\text{ solutions}' },
    ] },
    { eq: '\\sin^{2}x = \\frac{1}{4}', ans: 4, steps: [
      { lead: 'Take square roots.', tex: '\\sin x = \\tfrac{1}{2} \\quad \\text{or} \\quad \\sin x = -\\tfrac{1}{2}' },
      { lead: 'Find all values in $0^\\circ \\le x < 360^\\circ$.', tex: 'x = 30^\\circ, 150^\\circ, 210^\\circ, 330^\\circ' },
      { lead: 'Count the solutions.', tex: '4 \\text{ solutions}' },
    ] },
    { eq: '2\\cos^{2}x + \\sin x - 2 = 0', ans: 4, steps: [
      { lead: 'Use $\\cos^{2}x = 1 - \\sin^{2}x$, so the equation has only $\\sin x$.', tex: '2(1 - \\sin^{2}x) + \\sin x - 2 = 0 \\Rightarrow \\sin x(1 - 2\\sin x) = 0' },
      { lead: 'Solve each factor for $0^\\circ \\le x < 360^\\circ$.', tex: '\\sin x = 0 \\Rightarrow x = 0^\\circ, 180^\\circ; \\quad \\sin x = \\tfrac{1}{2} \\Rightarrow x = 30^\\circ, 150^\\circ' },
      { lead: 'Count the solutions.', tex: '4 \\text{ solutions}' },
    ] },
  ];
  const it = r.pick(items);
  return {
    prompt: 'Find the number of solutions of $' + it.eq + '$ for $0^\\circ \\le x < 360^\\circ$.',
    tex: it.eq, correct: String(it.ans), wrongs: wrongList(String(it.ans), ['2', '3', '4', '5', '6', '1', String(it.ans + 1)]), difficulty: 4,
    hints: [
      { text: 'Rewrite the equation in terms of one trig function only, using $\\sin^{2}x + \\cos^{2}x = 1$.' },
      { text: 'Factorise the resulting quadratic, or take square roots. Then solve each simple trig equation in $0^\\circ \\le x < 360^\\circ$.' },
      { text: 'Check each solution in the original equation, and count them all. Do not forget solutions in the second, third and fourth quadrants.' },
    ],
    steps: it.steps,
  };
});
addHard(trigTemplates, function (r) {
  const items = [
    { eq: '\\sin 2x = \\frac{1}{2}', base: [30, 150], sols: [15, 75, 195, 255], sum: 540 },
    { eq: '\\cos 2x = \\frac{1}{2}', base: [60, 300], sols: [30, 150, 210, 330], sum: 720 },
    { eq: '\\sin 2x = \\frac{\\sqrt{3}}{2}', base: [60, 120], sols: [30, 60, 210, 240], sum: 540 },
    { eq: '\\cos 2x = \\frac{\\sqrt{3}}{2}', base: [30, 330], sols: [15, 165, 195, 345], sum: 720 },
  ];
  const it = r.pick(items);
  const b2 = it.base.concat(it.base.map(v => v + 360));
  return {
    prompt: 'Solve $' + it.eq + '$ for $0^\\circ \\le x < 360^\\circ$. Find the sum of all the solutions, in degrees.',
    tex: it.eq, correct: String(it.sum), wrongs: numWrongs(it.sum, [it.sum - 360, it.sum + 180, 360, 180, Math.round(it.sum / 2)]), difficulty: 5,
    hints: [
      { text: 'Let $\\theta = 2x$. Since $0^\\circ \\le x < 360^\\circ$, we have $0^\\circ \\le \\theta < 720^\\circ$. Find all values of $\\theta$ first.' },
      { text: 'The first two values of $\\theta$ are $' + it.base[0] + '^\\circ$ and $' + it.base[1] + '^\\circ$. Because of the period $360^\\circ$, add $360^\\circ$ to each to get all values below $720^\\circ$.' },
      { text: 'Divide every value of $\\theta$ by 2 to get $x$, then add the four $x$-values.' },
    ],
    steps: [
      { lead: 'Solve for $\\theta = 2x$ in $0^\\circ \\le \\theta < 720^\\circ$.', tex: '\\theta = ' + b2.join('^\\circ, ') + '^\\circ' },
      { lead: 'Divide by 2 to get $x$.', tex: 'x = ' + it.sols.join('^\\circ, ') + '^\\circ' },
      { lead: 'Add the solutions.', tex: it.sols.join(' + ') + ' = ' + it.sum },
    ],
  };
});

/* Logic and proof: reasoning formats from Paper 2 */
addHard(logicTemplates, function (r) {
  const items = [
    { st: ['If $x^{2} > 1$ then $x > 1$.', 'If $x > 1$ then $x^{2} > 1$.', '$x^{2} > 1$ if and only if $|x| > 1$.'], t: [false, true, true], why: 'I is false: $x = -2$ gives $4 > 1$ but $-2 \\ngtr 1$. II is true: $x > 1$ means $x$ is positive, so squaring keeps the inequality. III is true: $x^{2} > 1 \\iff |x| > 1$.' },
    { st: ['If $n$ is a multiple of 6 then $n$ is even.', 'If $n$ is even then $n$ is a multiple of 6.', 'If $n$ is odd then $n$ is not a multiple of 6.'], t: [true, false, true], why: 'I is true because $6 = 2 \\times 3$. II is false: $n = 2$ is even but not a multiple of 6. III is the contrapositive of I, so it is true.' },
    { st: ['The curve $y = x^{3} - 3x$ has a maximum point when $x = -1$.', 'The curve $y = x^{3} - 3x$ passes through the origin.', 'The local minimum value of $y = x^{3} - 3x$ is $-2$.'], t: [true, true, true], why: 'All three are true: the curve has a local maximum at $x = -1$, it passes through $(0, 0)$, and its local minimum at $x = 1$ is $1 - 3 = -2$. (There is no global minimum, since $y \\to -\\infty$ as $x \\to -\\infty$.)' },
    { st: ['The equation $\\sin x = \\cos x$ has exactly two solutions for $0 \\le x \\le 2\\pi$.', 'Every solution of $\\sin x = \\cos x$ also satisfies $\\sin 2x = 1$.', 'The equation $\\sin x = \\cos x$ has a solution in the second quadrant.'], t: [true, true, false], why: 'I: $\\tan x = 1$ gives $x = \\frac{\\pi}{4}, \\frac{5\\pi}{4}$, so two solutions, true. II: if $\\sin x = \\cos x$ then $\\sin 2x = 2\\sin x\\cos x = 2\\sin^{2}x = 1$, true. III: in the second quadrant $\\sin x > 0$ and $\\cos x < 0$, so they cannot be equal. False.' },
    { st: ['$|x| = x$ for all real $x$.', '$|x - 1| = |1 - x|$ for all real $x$.', '$|x^{2}| = |x|^{2}$ for all real $x$.'], t: [false, true, true], why: 'I is false for negative $x$, for example $|-3| = 3 \\ne -3$. II is true: $x - 1$ and $1 - x$ are negatives of each other, so they have the same modulus. III is true: $x^{2} \\ge 0$, so $|x^{2}| = x^{2} = |x|^{2}$.' },
    { st: ['$f(x) = x^{2}$ is a one-to-one function on the real numbers.', '$f(x) = x^{2}$ satisfies $f(-x) = f(x)$ for all real $x$.', 'The range of $f(x) = x^{2}$ is all real numbers.'], t: [false, true, false], why: 'I is false: $f(2) = f(-2) = 4$. II is true: the square of a negative equals the square of its positive. III is false: $x^{2} \\ge 0$, so negative values are never outputs.' },
    { st: ['If $n^{2}$ is even then $n$ is even.', 'If $n^{3}$ is odd then $n$ is odd.', '$n^{2} + n$ is always even.'], t: [true, true, true], why: 'All three are true. I: the contrapositive is "if $n$ is odd then $n^{2}$ is odd". II: the contrapositive is "if $n$ is even then $n^{3}$ is even". III: $n^{2} + n = n(n + 1)$, a product of consecutive integers, so one of them is even.' },
    { st: ['$x^{2} + y^{2} = 0$ only when $x = y = 0$.', '$x^{2} + y^{2} = (x + y)^{2}$ for all real $x$ and $y$.', 'If $x^{2} = y^{2}$ then $x = y$.'], t: [true, false, false], why: 'I is true: both squares are at least zero, so their sum is zero only when both are zero. II is false: $(x + y)^{2} = x^{2} + 2xy + y^{2}$, which differs when $xy \\ne 0$. III is false: $x = -y$ also works, for example $x = 2, y = -2$.' },
  ];
  const it = r.pick(items), roman = ['I', 'II', 'III'];
  const label = set => set.length === 0 ? '\\text{None of them}' : set.length === 3 ? '\\text{I, II and III}' : '\\text{' + set.map(i => roman[i]).join(' and ') + ' only}';
  const trueSet = [0, 1, 2].filter(i => it.t[i]), correct = label(trueSet);
  const all = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2], []].map(label);
  const wrongs = r.shuffle(all.filter(o => o !== correct)).slice(0, 4);
  return {
    prompt: 'Three statements are made. Which of them are always true?\n\nI. ' + it.st[0] + '\n\nII. ' + it.st[1] + '\n\nIII. ' + it.st[2],
    tex: '', correct: correct, wrongs: wrongs, difficulty: 4,
    hints: [
      { text: 'Test each statement separately. To show a statement is false, look for one counterexample. To show it is true, give a reason that works for every case.' },
      { text: 'Be careful with statements about "all" $x$: one negative number, or one fraction, often breaks a claim that looks obvious.' },
      { text: 'For an "if and only if" statement, both directions must be true.' },
    ],
    steps: [
      { lead: 'Check each statement in turn.', tex: it.why },
      { lead: 'So the true statements are: ' + correct + '.', tex: correct },
    ],
  };
});
addHard(logicTemplates, function (r) {
  const NS = '\\text{necessary}', SF = '\\text{sufficient}';
  const items = [
    { p: '$x > 2$', q: '$x^{2} > 4$', ans: 'sufficient', why: '$x > 2 \\Rightarrow x^{2} > 4$ is true (both sides positive). But $x^{2} > 4 \\not\\Rightarrow x > 2$, because $x = -3$ works. So P is sufficient but not necessary for Q.' },
    { p: '$x$ is even', q: '$x$ is a multiple of 4', ans: 'necessary', why: 'A multiple of 4 is even, so Q $\\Rightarrow$ P. But $x = 2$ is even and not a multiple of 4, so P $\\not\\Rightarrow$ Q. P is necessary but not sufficient for Q.' },
    { p: '$x^{2} = 4$', q: '$x = 2$', ans: 'necessary', why: '$x = 2 \\Rightarrow x^{2} = 4$. But $x = -2$ satisfies P and not Q. So P is necessary but not sufficient for Q.' },
    { p: '$n$ is a multiple of 6', q: '$n$ is a multiple of 3', ans: 'sufficient', why: 'A multiple of 6 is a multiple of 3 (since $6 = 2 \\times 3$), so P $\\Rightarrow$ Q. But $n = 9$ is a multiple of 3 and not of 6, so Q $\\not\\Rightarrow$ P. P is sufficient but not necessary for Q.' },
    { p: '$n$ is divisible by 3 and by 4', q: '$n$ is divisible by 12', ans: 'both', why: '3 and 4 are coprime, so any number divisible by both is divisible by 12, and any multiple of 12 is divisible by both. Each implies the other: necessary and sufficient.' },
    { p: '$x > 0$', q: '$x^{2} > 0$', ans: 'sufficient', why: '$x > 0 \\Rightarrow x^{2} > 0$. But $x = -1$ has $x^{2} > 0$ and is not positive. P is sufficient but not necessary for Q.' },
    { p: '$x = 1$', q: '$x^{2} - 3x + 2 = 0$', ans: 'sufficient', why: 'At $x = 1$: $1 - 3 + 2 = 0$, so P $\\Rightarrow$ Q. But $x = 2$ also solves Q, so Q $\\not\\Rightarrow$ P. P is sufficient but not necessary for Q.' },
    { p: '$x > 3$', q: '$x > 5$', ans: 'necessary', why: 'If $x > 5$ then certainly $x > 3$, so Q $\\Rightarrow$ P. But $x = 4$ satisfies P and not Q. P is necessary but not sufficient for Q.' },
    { p: '$x$ is a multiple of 2', q: '$x$ is odd', ans: 'neither', why: '$x = 4$ is even and not odd, so P $\\not\\Rightarrow$ Q. $x = 3$ is odd and not even, so Q $\\not\\Rightarrow$ P. P is neither necessary nor sufficient for Q.' },
  ];
  const it = r.pick(items);
  const opts = {
    necessary: '\\text{P is necessary but not sufficient for Q}',
    sufficient: '\\text{P is sufficient but not necessary for Q}',
    both: '\\text{P is necessary and sufficient for Q}',
    neither: '\\text{P is neither necessary nor sufficient for Q}',
  };
  const correct = opts[it.ans];
  const wrongs = r.shuffle([opts.necessary, opts.sufficient, opts.both, opts.neither, '\\text{It cannot be determined}'].filter(o => o !== correct)).slice(0, 4);
  return {
    prompt: 'Let P be the statement "' + it.p + '" and let Q be the statement "' + it.q + '". Which of the following describes the relationship between P and Q?',
    tex: 'P: ' + it.p + ' \\qquad Q: ' + it.q, correct: correct, wrongs: wrongs, difficulty: 4,
    hints: [
      { text: 'P is sufficient for Q when P $\\Rightarrow$ Q (P always forces Q). P is necessary for Q when Q $\\Rightarrow$ P (without P, Q cannot hold).' },
      { text: 'Test both directions separately. To show a direction fails, look for one example where the first statement is true and the second is false.' },
      { text: 'Try a negative value and a non-integer if the statements involve squares or multiples.' },
    ],
    steps: [
      { lead: 'Test both directions: P $\\Rightarrow$ Q and Q $\\Rightarrow$ P.', tex: it.why },
      { lead: 'Match the result with the options.', tex: correct },
    ],
  };
});
addHard(logicTemplates, function (r) {
  const items = [
    { claim: 'If $x^{2} = y^{2}$ then $x = y$', st: ['Start with $x^{2} = y^{2}$.', 'Rearrange: $x^{2} - y^{2} = 0$.', 'Factorise: $(x - y)(x + y) = 0$, so $x - y = 0$.', 'Therefore $x = y$.'], err: 3, why: 'Step 3 is the first error. From $(x - y)(x + y) = 0$ you can only conclude that $x - y = 0$ OR $x + y = 0$. For example $x = 1, y = -1$ gives $x^{2} = y^{2}$ but $x \\ne y$.' },
    { claim: 'If $x > y$ then $x^{2} > y^{2}$', st: ['Start with $x > y$.', 'Multiply both sides by $x$: $x^{2} > xy$.', 'Multiply both sides by $y$: $xy > y^{2}$.', 'So $x^{2} > y^{2}$.'], err: 2, why: 'Step 2 is the first error. You may only multiply an inequality by a positive number. If $x < 0$, multiplying by $x$ flips the sign. For example $x = -1, y = -2$ gives $x > y$ but $x^{2} = 1 < 4 = y^{2}$.' },
    { claim: '$x^{2} = 2x$ has only the solution $x = 2$', st: ['Start with $x^{2} = 2x$.', 'Divide both sides by $x$: $x = 2$.', 'Check $x = 2$: $4 = 4$, correct.', 'So $x = 2$ is the only solution.'], err: 2, why: 'Step 2 is the first error. Dividing by $x$ is only allowed when $x \\ne 0$. Here $x = 0$ is also a solution, because $0^{2} = 2(0)$.' },
    { claim: 'If $n^{2}$ is a multiple of 4 then $n$ is a multiple of 4', st: ['Suppose $n^{2} = 4k$ for an integer $k$.', 'Then $n = 2\\sqrt{k}$, so $n$ is even.', 'Since $n$ is even, $n$ is a multiple of 4.', 'So $n$ is a multiple of 4.'], err: 3, why: 'Step 3 is the first error. Even is not the same as a multiple of 4. For example $n = 2$: $n^{2} = 4$ is a multiple of 4, but 2 is not.' },
    { claim: 'The sum of two irrational numbers is always irrational', st: ['Take the two numbers $\\sqrt{2}$ and $\\sqrt{2}$.', 'Both are irrational.', '$\\sqrt{2} + \\sqrt{2} = 2\\sqrt{2}$, which is irrational.', 'So the sum of two irrational numbers is always irrational.'], err: 4, why: 'Step 4 is the first error. One example can never prove a statement about ALL pairs. In fact $\\sqrt{2} + (2 - \\sqrt{2}) = 2$, which is rational.' },
    { claim: 'If $x > 2$ then $x^{2} > 4$', st: ['Start with $x > 2$.', 'Both sides are positive, so square both sides: $x^{2} > 4$.', 'For example, $x = 3$ gives $9 > 4$.', 'So the statement is true.'], err: 0, why: 'There is no error. Since $x > 2 > 0$, squaring preserves the inequality. Steps 2 and 3 are valid, and the conclusion follows.' },
    { claim: 'For all real $x$, $x^{2} \\ge x$', st: ['If $x \\ge 1$, then $x^{2} \\ge x$.', 'If $0 \\le x < 1$, then $x^{2} \\ge 0$.', 'So $x^{2} \\ge x$ for all real $x$.', 'Done.'], err: 3, why: 'Step 3 is the first error. Statement 2 (that $x^{2} \\ge 0$) does not imply $x^{2} \\ge x$: for $x = \\frac{1}{2}$, $x^{2} = \\frac{1}{4} < \\frac{1}{2}$. The argument also ignores negative $x$, which is fine there, but the case $0 < x < 1$ is not handled.' },
  ];
  const it = r.pick(items), rn = ['I', 'II', 'III', 'IV'];
  const correct = it.err === 0 ? '\\text{No error}' : '\\text{Step ' + it.err + '}';
  const wrongs = r.shuffle(['\\text{Step 1}', '\\text{Step 2}', '\\text{Step 3}', '\\text{Step 4}', '\\text{No error}'].filter(o => o !== correct)).slice(0, 4);
  return {
    prompt: 'A student tries to prove: "' + it.claim + '". Their argument has four steps:\n\nI. ' + it.st[0] + '\n\nII. ' + it.st[1] + '\n\nIII. ' + it.st[2] + '\n\nIV. ' + it.st[3] + '\n\nWhich step is the first error, if any?',
    tex: '', correct: correct, wrongs: wrongs, difficulty: 5,
    hints: [
      { text: 'Read each step and ask: does this step follow logically from the step before, for every value allowed?' },
      { text: 'Watch for dividing by a quantity that could be zero, multiplying an inequality by a negative number, and jumping from one example to "all".' },
      { text: 'If every step is valid, the correct option is "No error".' },
    ],
    steps: [
      { lead: 'Read the steps in order and check that each one follows from the step before for every allowed value.', tex: it.why },
      { lead: 'The first error, or the fact that there is none:', tex: correct },
    ],
  };
});
addHard(logicTemplates, function (r) {
  const items = [
    { claim: 'For all real $x$, $x^{2} \\ge x$', correct: 'x = \\frac{1}{2}', wrongs: ['x = 2', 'x = -1', 'x = 3', 'x = -2'], why: 'At $x = \\frac{1}{2}$: $x^{2} = \\frac{1}{4} < \\frac{1}{2}$. The other options all satisfy $x^{2} \\ge x$.' },
    { claim: 'If $x^{2} > y^{2}$ then $x > y$', correct: '(x, y) = (-2, 1)', wrongs: ['(x, y) = (2, 1)', '(x, y) = (3, 2)', '(x, y) = (-3, -2)', '(x, y) = (0, -1)'], why: 'For $(-2, 1)$: $(-2)^{2} = 4 > 1 = 1^{2}$, but $-2 < 1$. The pairs $(2, 1)$, $(3, 2)$ and $(-3, -2)$ all have $x > y$. The pair $(0, -1)$ does not satisfy the premise $x^{2} > y^{2}$.' },
    { claim: 'Every multiple of 3 is odd', correct: '6', wrongs: ['3', '9', '15', '21'], why: '$6 = 3 \\times 2$ is a multiple of 3 and it is even. The other options are odd multiples of 3.' },
    { claim: 'For all real $x$, $|x + 1| = |x| + 1$', correct: 'x = -2', wrongs: ['x = 0', 'x = 1', 'x = 2', 'x = 3'], why: 'At $x = -2$: $|-2 + 1| = 1$, but $|-2| + 1 = 3$. For $x \\ge 0$ the two sides are equal, so the positive options are not counterexamples.' },
    { claim: 'For all real $x$, $\\sin 2x = 2\\sin x$', correct: 'x = \\frac{\pi}{2}', wrongs: ['x = 0', 'x = \\pi', 'x = 2\\pi', 'x = 3\\pi'], why: 'At $x = \\frac{\pi}{2}$: $\\sin \\pi = 0$, but $2\\sin \\frac{\\pi}{2} = 2$. For $x = 0, \\pi, 2\\pi, 3\\pi$, both sides are 0.' },
    { claim: 'Every prime number can be written as $4k + 1$ or $4k + 3$ for some integer $k$', correct: '2', wrongs: ['3', '5', '7', '11'], why: '2 is prime, and 2 leaves remainder 2 when divided by 4, so it is not of the form $4k + 1$ or $4k + 3$. The other options are 3, 5, 7 and 11, all of those forms.' },
  ];
  const it = r.pick(items);
  return {
    prompt: 'Which of the following is a counterexample to the statement: "' + it.claim + '"?',
    tex: '', correct: it.correct, wrongs: it.wrongs.slice(), difficulty: 4,
    hints: [
      { text: 'A counterexample must make the premise true and the conclusion false. Test each option in the statement.' },
      { text: 'Options that satisfy the statement are not counterexamples, even if they look unusual.' },
      { text: 'Check the tricky cases: zero, negative numbers, and fractions between 0 and 1.' },
    ],
    steps: [
      { lead: 'Test the options in the statement and look for one that makes it fail.', tex: '\\text{Counterexample: } ' + it.correct },
      { lead: it.why, tex: '\\text{Counterexample: } ' + it.correct },
    ],
  };
});
addHard(logicTemplates, function (r) {
  const names = r.shuffle(['Ana', 'Ben', 'Cy', 'Dee']), D = names[0], C = names[1], A = names[2], B = names[3];
  return {
    prompt: 'Four runners finish a race with no ties. ' + A + ' finished before ' + B + ' but after ' + C + '. ' + D + ' finished before ' + C + '. Who finished last?',
    tex: '', correct: B, wrongs: r.shuffle([A, C, D, 'Cannot be determined']), difficulty: 4,
    hints: [
      { text: 'Write the clues as an order: ' + A + ' is before ' + B + ', and ' + C + ' is before ' + A + '. So ' + C + ', ' + A + ', ' + B + ' are in that order.' },
      { text: 'The last clue puts ' + D + ' before ' + C + '. Combine the two pieces into one ordering of all four runners.' },
      { text: 'The runner at the end of that ordering is the answer.' },
    ],
    steps: [
      { lead: 'From the first two clues: ' + C + ' before ' + A + ' before ' + B + '. From the last clue: ' + D + ' before ' + C + '.', tex: D + ' \\to ' + C + ' \\to ' + A + ' \\to ' + B },
      { lead: 'So ' + B + ' finished last.', tex: '\\text{Last: } ' + B },
    ],
  };
});
addHard(logicTemplates, function (r) {
  const items = [
    { clues: '$n$ is a two-digit number; $n$ is a multiple of 7; $n$ is odd; $n > 50$; the digits of $n$ add to 9', correct: '63', wrongs: ['49', '77', '91', '99'], why: 'Multiples of 7 between 50 and 99 are 56, 63, 70, 77, 84, 91, 98. Odd ones: 63, 77, 91. Digit sums: $6 + 3 = 9$; $7 + 7 = 14$; $9 + 1 = 10$. Only 63 works.' },
    { clues: '$n$ is a two-digit number; $n$ is a multiple of 9; $n$ is even; $n < 70$; the digits of $n$ differ by 3', correct: '36', wrongs: ['18', '54', '63', '72'], why: 'Even multiples of 9 below 70: 18, 36, 54. Digit differences: $|1 - 8| = 7$; $|3 - 6| = 3$; $|5 - 4| = 1$. Only 36 works.' },
    { clues: '$n$ is a two-digit number; $n$ is a multiple of 12; the digits of $n$ add to 9; $n < 60$', correct: '36', wrongs: ['24', '48', '54', '60'], why: 'Multiples of 12 below 60: 12, 24, 36, 48. Digit sums: 3, 6, 9, 12. Only 36 works.' },
  ];
  const it = r.pick(items);
  return {
    prompt: 'A two-digit number $n$ satisfies all of these clues: ' + it.clues + '. What is $n$?',
    tex: '', correct: it.correct, wrongs: it.wrongs.slice(), difficulty: 4,
    hints: [
      { text: 'Start with the clue that gives the shortest list, usually the multiple or the range.' },
      { text: 'Write down the candidate numbers, then cross out any that fail the other clues one by one.' },
      { text: 'Keep going until only one number is left, then check it against every clue.' },
    ],
    steps: [
      { lead: 'List the candidates from the strongest clue and remove those that fail the other clues.' },
      { lead: it.why, tex: 'n = ' + it.correct },
    ],
  };
});

/* @@HARD_END@@ */

/* ---------- topics, subtopics and question types ---------- */

const TOPICS = [
  { id: 'coord', name: 'Coordinate Geometry', count: 18, subtopics: [
    { id: 'coord-dist', name: 'Distance, midpoint & area', templates: [coordTemplates[0], coordTemplates[2], coordTemplates[6], coordTemplates[7]] },
    { id: 'coord-lines', name: 'Straight lines', templates: [coordTemplates[1], coordTemplates[4], coordTemplates[8], coordTemplates[9]] },
    { id: 'coord-circles', name: 'Circles', templates: [coordTemplates[3], coordTemplates[5], coordTemplates[10], coordTemplates[11]] },
  ] },
  { id: 'diff', name: 'Differentiation', count: 28, subtopics: [
    { id: 'diff-poly', name: 'Gradients & polynomial calculus', templates: [diffTemplates[0], diffTemplates[3], diffTemplates[7], diffTemplates[8]] },
    { id: 'diff-rules', name: 'Product, quotient & chain rules', templates: [diffTemplates[1], diffTemplates[4], diffTemplates[5], diffTemplates[9], diffTemplates[10]] },
    { id: 'diff-stat', name: 'Stationary points, tangents & normals', templates: [diffTemplates[2], diffTemplates[6], diffTemplates[11], diffTemplates[12]] },
  ] },
  { id: 'explog', name: 'Exponentials & Logarithms', count: 22, subtopics: [
    { id: 'exp-models', name: 'Exponential equations & models', templates: [expLogTemplates[0], expLogTemplates[3], expLogTemplates[7], expLogTemplates[8]] },
    { id: 'exp-laws', name: 'Laws of logarithms', templates: [expLogTemplates[2], expLogTemplates[5], expLogTemplates[9], expLogTemplates[10]] },
    { id: 'exp-solve', name: 'Solving log & ln equations', templates: [expLogTemplates[1], expLogTemplates[4], expLogTemplates[6], expLogTemplates[11], expLogTemplates[12]] },
  ] },
  { id: 'functions', name: 'Functions & Graphs', count: 20, subtopics: [
    { id: 'func-comp', name: 'Functions, composites & inverses', templates: [functionTemplates[0], functionTemplates[4], functionTemplates[6], functionTemplates[7]] },
    { id: 'func-quad', name: 'Quadratics & the discriminant', templates: [functionTemplates[1], functionTemplates[2], functionTemplates[8], functionTemplates[9]] },
    { id: 'func-graphs', name: 'Graph transformations & equations', templates: [functionTemplates[3], functionTemplates[5], functionTemplates[10], functionTemplates[11]] },
  ] },
  { id: 'geometry', name: 'Geometry', count: 18, subtopics: [
    { id: 'geo-area', name: 'Area & perimeter', templates: [geometryTemplates[0], geometryTemplates[1], geometryTemplates[6], geometryTemplates[7]] },
    { id: 'geo-angles', name: 'Angles & similarity', templates: [geometryTemplates[2], geometryTemplates[3], geometryTemplates[8], geometryTemplates[9]] },
    { id: 'geo-sectors', name: 'Circles & sectors', templates: [geometryTemplates[4], geometryTemplates[5], geometryTemplates[10], geometryTemplates[11]] },
  ] },
  { id: 'inequalities', name: 'Inequalities', count: 22, subtopics: [
    { id: 'ineq-quad', name: 'Quadratic inequalities', templates: [inequalityTemplates[0], inequalityTemplates[2], inequalityTemplates[5], inequalityTemplates[6], inequalityTemplates[7], inequalityTemplates[8]] },
    { id: 'ineq-mod', name: 'Modulus & absolute value', templates: [inequalityTemplates[1], inequalityTemplates[3], inequalityTemplates[9]] },
    { id: 'ineq-rat', name: 'Rational inequalities', templates: [inequalityTemplates[4], inequalityTemplates[10], inequalityTemplates[11]] },
  ] },
  { id: 'integration', name: 'Integration', count: 36, subtopics: [
    { id: 'int-def', name: 'Definite integrals', templates: [integrationTemplates[0], integrationTemplates[1], integrationTemplates[6], integrationTemplates[7]] },
    { id: 'int-area', name: 'Area & estimation', templates: [integrationTemplates[2], integrationTemplates[3], integrationTemplates[8], integrationTemplates[9]] },
    { id: 'int-tech', name: 'Integration techniques & equations', templates: [integrationTemplates[4], integrationTemplates[5], integrationTemplates[10], integrationTemplates[11]] },
  ] },
  { id: 'logic', name: 'Logic & Proof', count: 18, subtopics: [
    { id: 'logic-neg', name: 'Negation', templates: [logicTemplates[0], logicTemplates[3], logicTemplates[5]] },
    { id: 'logic-conv', name: 'Converse & contrapositive', templates: [logicTemplates[1], logicTemplates[2]] },
    { id: 'logic-ns', name: 'Necessary & sufficient conditions', templates: [logicTemplates[4], logicTemplates[9]] },
    { id: 'logic-ded', name: 'Logical deduction', templates: [logicTemplates[6], logicTemplates[7], logicTemplates[12], logicTemplates[13]] },
    { id: 'logic-ms', name: 'Multi-statement reasoning', templates: [logicTemplates[8]] },
    { id: 'logic-err', name: 'Proof errors & counterexamples', templates: [logicTemplates[10], logicTemplates[11]] },
  ] },
  { id: 'number', name: 'Number Theory & Proof', count: 20, subtopics: [
    { id: 'num-primes', name: 'Primes, factors & multiples', templates: [numberTemplates[1], numberTemplates[2], numberTemplates[3], numberTemplates[7], numberTemplates[8]] },
    { id: 'num-rem', name: 'Remainders & divisibility', templates: [numberTemplates[0], numberTemplates[4], numberTemplates[9], numberTemplates[10]] },
    { id: 'num-proof', name: 'Proof & counterexamples', templates: [numberTemplates[5], numberTemplates[6], numberTemplates[11], numberTemplates[12]] },
  ] },
  { id: 'opt', name: 'Optimisation & Calculus Applications', count: 12, subtopics: [
    { id: 'opt-optim', name: 'Optimisation', templates: [optTemplates[0], optTemplates[1], optTemplates[4], optTemplates[5], optTemplates[7], optTemplates[8], optTemplates[11]] },
    { id: 'opt-rates', name: 'Rates of change', templates: [optTemplates[2], optTemplates[6], optTemplates[9], optTemplates[10]] },
    { id: 'opt-curve', name: 'Curves from gradients', templates: [optTemplates[3]] },
  ] },
  { id: 'poly', name: 'Polynomials & Binomial', count: 30, subtopics: [
    { id: 'poly-rem', name: 'Remainder & factor theorem', templates: [polyTemplates[0], polyTemplates[1], polyTemplates[6], polyTemplates[7]] },
    { id: 'poly-binom', name: 'Binomial expansion', templates: [polyTemplates[2], polyTemplates[5], polyTemplates[8], polyTemplates[9]] },
    { id: 'poly-roots', name: 'Roots & quadratic properties', templates: [polyTemplates[3], polyTemplates[4], polyTemplates[10], polyTemplates[11]] },
  ] },
  { id: 'prob', name: 'Probability, Combinatorics & Statistics', count: 18, subtopics: [
    { id: 'prob-prob', name: 'Probability', templates: [probTemplates[0], probTemplates[4], probTemplates[6], probTemplates[7], probTemplates[8], probTemplates[12]] },
    { id: 'prob-count', name: 'Counting & arrangements', templates: [probTemplates[1], probTemplates[2], probTemplates[9], probTemplates[10]] },
    { id: 'prob-stats', name: 'Averages & spread', templates: [probTemplates[3], probTemplates[5], probTemplates[11]] },
  ] },
  { id: 'sequences', name: 'Sequences & Series', count: 40, subtopics: [
    { id: 'seq-ap', name: 'Arithmetic sequences', templates: [sequenceTemplates[0], sequenceTemplates[1], sequenceTemplates[4], sequenceTemplates[8], sequenceTemplates[9]] },
    { id: 'seq-gp', name: 'Geometric sequences', templates: [sequenceTemplates[2], sequenceTemplates[5], sequenceTemplates[6], sequenceTemplates[10], sequenceTemplates[11], sequenceTemplates[13]] },
    { id: 'seq-rec', name: 'Recurrence relations', templates: [sequenceTemplates[3], sequenceTemplates[7], sequenceTemplates[12]] },
  ] },
  { id: 'trig', name: 'Trigonometry', count: 28, subtopics: [
    { id: 'trig-exact', name: 'Exact values & identities', templates: [trigTemplates[0], trigTemplates[3], trigTemplates[6], trigTemplates[7]] },
    { id: 'trig-tri', name: 'Triangles & sectors', templates: [trigTemplates[1], trigTemplates[2], trigTemplates[8], trigTemplates[9]] },
    { id: 'trig-eq', name: 'Trig equations & forms', templates: [trigTemplates[4], trigTemplates[5], trigTemplates[10], trigTemplates[11]] },
  ] },
];
const TOTAL = TOPICS.reduce((s, t) => s + t.count, 0) + REAL_QUESTIONS.length;
const TOTAL_SUBTOPICS = TOPICS.reduce((s, t) => s + t.subtopics.length, 0);
const TOPIC_BY_ID = {};
TOPICS.forEach(t => { TOPIC_BY_ID[t.id] = t; });
/* Parametric templates adapted from the 28 written-out real questions (assets/tmua-real-templates.js). */
if (root.MC && Array.isArray(root.MC.realTemplates)) {
  root.MC.realTemplates.forEach(function (item) {
    const t = TOPIC_BY_ID[item.topicId];
    if (!t || typeof item.fn !== 'function') return;
    const sub = t.subtopics.filter(s => s.id === item.subtopicId)[0] || t.subtopics[0];
    if (!sub) return;
    item.fn.weight = 8;
    sub.templates.push(item.fn);
  });
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function typesFor(topic) {
  const out = [];
  topic.subtopics.forEach(sub => sub.templates.forEach(tpl => out.push({ sub, tpl, w: tpl.weight || 1 })));
  return out;
}

let bank = null;
function buildBank() {
  if (bank) return bank;
  bank = [];
  TOPICS.forEach(t => {
    const types = typesFor(t);
    const used = types.map(() => 0), weights = types.map(x => x.w || 1);
    const seen = new Set();
    const base = hashStr(t.id);
    const target = t.count + REAL_QUESTIONS.filter(e => e.topicId === t.id).length;
    let made = 0, attempt = 0;
    REAL_QUESTIONS.forEach((entry, i) => {
      if (entry.topicId !== t.id) return;
      const q = buildReal(entry, i);
      const src = entry.source || 'real';
      q.id = t.id + (src === 'mega' ? '-bank-' : '-real-') + (i + 1);
      q.source = src;
      if (src === 'mega') q.difficulty = megaDifficulty(entry);
      q.topics = Array.isArray(entry.topics) && entry.topics.length ? entry.topics.slice() : [entry.topicId];
      q.subtopics = Array.isArray(entry.subtopics) && entry.subtopics.length ? entry.subtopics.slice() : [entry.subtopicId];
      seen.add(q.prompt + '|' + q.options[q.answer]);
      bank.push(q); made++;
    });
    const cap = t.count * 900 + 1000;
    const allIdx = types.map((x, i) => i);
    const subCount = {};
    types.forEach(x => { subCount[x.sub.id] = 0; });
    REAL_QUESTIONS.forEach(entry => { if (entry.topicId === t.id && subCount[entry.subtopicId] !== undefined) subCount[entry.subtopicId]++; });
    const step = (pool, wantExam) => {
      const F = wantExam ? examFail : warmFail;
      const dead = wantExam ? examDead : warmDead;
      let ti = -1;
      for (let k = 0; k < pool.length; k++) {
        const i = pool[k];
        if (dead[i]) continue;
        if (ti === -1) { ti = i; continue; }
        if (!wantExam) {
          // Warmup fill: give empty subtopics a question first, then balance.
          const ci = subCount[types[i].sub.id], ct = subCount[types[ti].sub.id];
          if (ci !== ct) { if (ci < ct) ti = i; continue; }
        }
        const li = used[i] / weights[i], lt = used[ti] / weights[ti];
        if (li < lt - 1e-9 || (Math.abs(li - lt) <= 1e-9 && weights[i] > weights[ti])) ti = i;
      }
      if (ti === -1) return false;
      const type = types[ti];
      const seed = ((base + Math.imul(attempt + 1, 2654435761) + Math.imul(ti + 1, 40503)) >>> 0) || (attempt + 1);
      const r = U.rng(seed);
      attempt++;
      let def = null;
      try { def = type.tpl(r); } catch (e) { def = null; }
      if (!def || !def.prompt) { if (++F[ti] >= 40) dead[ti] = true; return true; }
      const d = def.difficulty || 2;
      if (wantExam ? d < 4 : d > 3) { if (++F[ti] >= 40) dead[ti] = true; return true; }
      const key = def.prompt + '|' + def.correct;
      if (seen.has(key)) { if (++F[ti] >= 40) dead[ti] = true; return true; }
      F[ti] = 0;
      seen.add(key);
      const q = build(t.id, type.sub, def, r);
      q.id = t.id + '-bank-' + (made + 1);
      q.source = 'bank';
      bank.push(q);
      used[ti]++; made++; subCount[type.sub.id] = (subCount[type.sub.id] || 0) + 1;
      return true;
    };
    // Generated practice questions are local warmup questions (level 1-3) with full worked solutions.
    let examFail = types.map(() => 0), examDead = types.map(() => false);
    let warmFail = types.map(() => 0), warmDead = types.map(() => false);
    let guard = 0;
    while (made < target && attempt < cap && guard++ < 400000) {
      if (!step(allIdx, false)) break;
    }
    // Safety fill: if easy templates run out, allow any generated question.
    if (made < target) {
      warmFail = types.map(() => 0); warmDead = types.map(() => false);
      guard = 0;
      while (made < target && attempt < cap && guard++ < 200000) {
        if (!step(allIdx, true)) break;
      }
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
  let pool = freshPool();
  if (state.diff !== 'all') {
    const hard = pool.filter(x => (x.tpl.weight || 1) > 1);
    const easy = pool.filter(x => (x.tpl.weight || 1) === 1);
    if (state.diff !== 'warm' && hard.length) pool = hard;
    else if (state.diff === 'warm' && easy.length) pool = easy;
  }
  for (let i = 0; i < 120 && pool.length; i++) {
    const type = pool[Math.floor(Math.random() * pool.length)];
    const r = U.rng(randomSeed());
    let def = null;
    try { def = type.tpl(r); } catch (e) { def = null; }
    if (!def || !def.prompt) continue;
    if (def.prompt + '|' + String(def.correct) === prevKey) continue;
    const q = build(type.topic.id, type.sub, def, r);
    q.id = 'fresh-' + randomSeed();
    q.source = 'fresh';
    q.difficulty = def.difficulty || 2;
    if (!inDiff(q)) continue;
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
    timerOn: p.timerOn !== false,
  };
}
let progress = loadProgress();
function timerEnabled() { return progress.timerOn !== false; }
function setTimer(on) {
  progress.timerOn = !!on;
  saveProgress();
  timer.qid = null; timer.left = TIMER_TOTAL; timer.endsAt = 0;
  timer.running = false; timer.paused = false; timer.expired = false;
  render();
}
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
const VIEW_KEY = 'sigmamath_tmua_view_v1';
function loadViewState() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(VIEW_KEY) || '{}') || {}; } catch (e) { p = {}; }
  const topic = (p.topic === 'all' || TOPIC_BY_ID[p.topic]) ? p.topic : 'all';
  let subtopic = 'all';
  if (topic !== 'all' && typeof p.subtopic === 'string' && (p.subtopic === 'all' || TOPIC_BY_ID[topic].subtopics.some(s => s.id === p.subtopic))) subtopic = p.subtopic;
  const mode = ['real', 'mega', 'fake', 'fresh'].indexOf(p.mode) !== -1 ? p.mode : 'real';
  const diff = ['all', 'warm', '4', '5'].indexOf(p.diff) !== -1 ? p.diff : 'all';
  const bankPos = Math.max(0, Math.floor(Number(p.bankPos) || 0));
  const bankCurrentId = typeof p.bankCurrentId === 'string' ? p.bankCurrentId : null;
  return { topic, subtopic, mode, diff, bankPos, bankCurrentId };
}
const savedView = loadViewState();
const state = {
  topic: savedView.topic, subtopic: savedView.subtopic, mode: savedView.mode, diff: savedView.diff,
  current: null, bankPos: savedView.bankPos, restoreId: savedView.bankCurrentId,
  wrongPicks: [], solved: false, correctNow: false,
  hintsShown: 0, solutionOpen: false, revealed: 1,
  review: false, reviewPos: 0,
};
function saveViewState() {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify({
      topic: state.topic, subtopic: state.subtopic, mode: state.mode, diff: state.diff,
      bankPos: state.bankPos, bankCurrentId: state.current && state.mode !== 'fresh' && !state.review ? (state.current.id || null) : null
    }));
  } catch (e) {}
}
/* Per-question timer: 3 minutes 45 seconds, like one TMUA question. */
const TIMER_TOTAL = 225;
const timer = { qid: null, left: TIMER_TOTAL, endsAt: 0, running: false, paused: false, expired: false };
let timerHandle = null;
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const ICON_BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function topicName(id) { const t = TOPIC_BY_ID[id]; return t ? t.name : 'All topics'; }
function subtopicName(topicId, subId) {
  const t = TOPIC_BY_ID[topicId];
  if (!t) return '';
  const s = t.subtopics.filter(x => x.id === subId)[0];
  return s ? s.name : '';
}
function inDiff(q) { const d = q.difficulty || 2; return state.diff === 'all' || (state.diff === 'warm' ? d <= 3 : d === Number(state.diff)); }
function familyList() {
  const all = buildBank().filter(inDiff);
  if (state.mode === 'real') return all.filter(q => q.source === 'real');
  if (state.mode === 'mega') return all.filter(q => q.source === 'mega');
  if (state.mode === 'fake') return all.filter(q => q.source === 'bank');
  return [];
}
function qTopicsOf(q) {
  return q && Array.isArray(q.topics) && q.topics.length ? q.topics : (q && q.topicId ? [q.topicId] : []);
}
function qSubtopicsOf(q) {
  return q && Array.isArray(q.subtopics) && q.subtopics.length ? q.subtopics : (q && q.subtopicId ? [q.subtopicId] : []);
}
function hasTopic(q, id) { return qTopicsOf(q).indexOf(id) !== -1; }
function hasSubtopic(q, id) { return qSubtopicsOf(q).indexOf(id) !== -1; }
function bankList() {
  const all = familyList();
  if (state.topic === 'all') return all;
  return all.filter(q => hasTopic(q, state.topic) && (state.subtopic === 'all' || hasSubtopic(q, state.subtopic)));
}

function resetQuestionState() {
  state.wrongPicks = []; state.solved = false; state.correctNow = false;
  state.hintsShown = 0; state.solutionOpen = false; state.revealed = 1;
  timer.qid = null;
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
  if (state.mode !== 'fresh') {
    const list = bankList();
    if (!list.length) { state.current = null; return; }
    if (state.restoreId) {
      const at = list.findIndex(q => q.id === state.restoreId);
      if (at >= 0) state.bankPos = at;
      state.restoreId = null;
    }
    if (state.bankPos < 0 || state.bankPos >= list.length) state.bankPos = 0;
    state.current = list[state.bankPos];
    saveViewState();
  } else {
    state.current = makeFresh();
  }
}

/* ---------- mental arithmetic quickfire drill ---------- */
const MA_KEY = 'sigmamath_tmua_mental_v1';
const MENTAL_LEVELS = [
  ['easy', 'Easy', 'Two-digit sums, times tables, halves'],
  ['medium', 'Medium', 'Three-digit sums, percentages, squares, roots'],
  ['hard', 'Hard', 'Two-digit products, fractions, order of operations, powers'],
];
function loadMentalBest() {
  try {
    const p = JSON.parse(localStorage.getItem(MA_KEY) || '{}') || {};
    return { easy: Math.max(0, Number(p.easy) || 0), medium: Math.max(0, Number(p.medium) || 0), hard: Math.max(0, Number(p.hard) || 0) };
  } catch (e) { return { easy: 0, medium: 0, hard: 0 }; }
}
const mentalBest = loadMentalBest();
const mental = { level: 'easy', duration: 60, running: false, ended: false, q: null, score: 0, asked: 0, correct: 0, streak: 0, timeLeft: 60, feedback: '', feedbackHtml: '', feedbackKind: '', endsAt: 0 };
let mentalTimer = null;
function maRound(x) { return Math.round(x * 100) / 100; }
function maFmt(x) { return String(maRound(x)); }
function maTex(text) {
  let t = String(text);
  t = t.replace(/^Half of (\d+)$/, '\\text{Half of } $1');
  t = t.replace(/^(\d+)\/(\d+) of (\d+)$/, '\\frac{$1}{$2} \\text{ of } $3');
  t = t.replace(/^(\d+(?:\.\d+)?)% of (\d+)$/, '$1\\% \\text{ of } $2');
  t = t.replace(/√(\d+)/g, '\\sqrt{$1}');
  t = t.replace(/²/g, '^{2}');
  t = t.replace(/×/g, '\\times ');
  t = t.replace(/÷/g, '\\div ');
  t = t.replace(/−/g, '-');
  t = t.replace(/(\d+)\^(\d+)/g, '$1^{$2}');
  return t;
}
function makeMentalQuestion(level) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pk = (a) => a[Math.floor(Math.random() * a.length)];
  const mk = (text, answer) => ({ text: text, tex: maTex(text), answer: answer, answerText: maFmt(answer) });
  if (level === 'easy') {
    const kind = pk(['add', 'sub', 'mul', 'div', 'half', 'pct']);
    if (kind === 'add') { const a = ri(12, 89), b = ri(11, 89); return mk(a + ' + ' + b, a + b); }
    if (kind === 'sub') { const a = ri(30, 99), b = ri(11, a - 1); return mk(a + ' − ' + b, a - b); }
    if (kind === 'mul') { const a = ri(2, 12), b = ri(2, 12); return mk(a + ' × ' + b, a * b); }
    if (kind === 'div') { const b = ri(2, 12), c = ri(2, 12); return mk((b * c) + ' ÷ ' + b, c); }
    if (kind === 'half') { const n = ri(6, 49) * 2; return mk('Half of ' + n, n / 2); }
    const p = pk([10, 20, 25, 50]), n = ri(4, 20) * 4;
    return mk(p + '% of ' + n, n * p / 100);
  }
  if (level === 'medium') {
    const kind = pk(['add', 'sub', 'mul', 'div', 'pct', 'sq', 'sqrt', 'miss']);
    if (kind === 'add') { const a = ri(120, 890), b = ri(110, 790); return mk(a + ' + ' + b, a + b); }
    if (kind === 'sub') { const a = ri(300, 980), b = ri(105, a - 50); return mk(a + ' − ' + b, a - b); }
    if (kind === 'mul') { const a = ri(13, 39), b = ri(3, 9); return mk(a + ' × ' + b, a * b); }
    if (kind === 'div') { const b = ri(3, 9), c = ri(12, 49); return mk((b * c) + ' ÷ ' + b, c); }
    if (kind === 'pct') { const p = pk([5, 15, 20, 25, 30, 75]), n = ri(4, 24) * 20; return mk(p + '% of ' + n, n * p / 100); }
    if (kind === 'sq') { const n = ri(11, 25); return mk(n + '²', n * n); }
    if (kind === 'sqrt') { const n = ri(11, 25); return mk('√' + (n * n), n); }
    const a = ri(25, 89), b = ri(20, 75); return mk(a + ' + ? = ' + (a + b), b);
  }
  const kind = pk(['mul2', 'mul3', 'pct', 'frac', 'ops', 'pow', 'sq', 'sqrt', 'div', 'miss']);
  if (kind === 'mul2') { const a = ri(12, 29), b = ri(12, 29); return mk(a + ' × ' + b, a * b); }
  if (kind === 'mul3') { const a = ri(112, 289), b = ri(3, 9); return mk(a + ' × ' + b, a * b); }
  if (kind === 'pct') { const p = pk([12.5, 35, 45, 65, 85, 125]), n = ri(4, 16) * 20; return mk(p + '% of ' + n, n * p / 100); }
  if (kind === 'frac') { const d = pk([3, 4, 5, 6, 7, 8, 9]), k = ri(2, 12), num = ri(2, d - 1); return mk(num + '/' + d + ' of ' + (d * k), num * k); }
  if (kind === 'ops') {
    const sub = pk(['a+b*c', 'a*b-c', '(a+b)*c', 'c*(a-b)']);
    const a = ri(3, 12), b = ri(3, 12), c = ri(2, 9);
    if (sub === 'a+b*c') return mk(a + ' + ' + b + ' × ' + c, a + b * c);
    if (sub === 'a*b-c') return mk(a + ' × ' + b + ' − ' + c, a * b - c);
    if (sub === '(a+b)*c') return mk('(' + a + ' + ' + b + ') × ' + c, (a + b) * c);
    return mk(c + ' × (' + (a + b) + ' − ' + b + ')', c * a);
  }
  if (kind === 'pow') { const s = pk([[2, ri(5, 10)], [3, ri(2, 5)], [5, ri(2, 3)]]); return mk(s[0] + '^' + s[1], Math.pow(s[0], s[1])); }
  if (kind === 'sq') { const n = ri(26, 45); return mk(n + '²', n * n); }
  if (kind === 'sqrt') { const n = ri(26, 45); return mk('√' + (n * n), n); }
  if (kind === 'div') { const b = ri(4, 12), c = ri(12, 30); return mk((b * c) + ' ÷ ' + b, c); }
  const b = ri(3, 9), c = ri(11, 25); return mk(c + ' × ? = ' + (b * c), b);
}
function mentalLevelName() {
  const row = MENTAL_LEVELS.filter(l => l[0] === mental.level)[0];
  return row ? row[1] : 'Easy';
}
function mentalHtml() {
  const best = mentalBest[mental.level] || 0;
  let h = '<div class="tmua-ma-head"><div><h3>Mental arithmetic</h3>' +
    '<p>Choose a level and a time. Type each answer and press Enter. A new question appears after each answer. No calculator.</p></div>' +
    '<div class="tmua-ma-best"><b>' + best + '</b><span>Best · ' + esc(mentalLevelName()) + '</span></div></div>';
  h += '<div class="tmua-ma-setup"><div class="tmua-field"><span class="tmua-field-label">Level</span><div class="tmua-seg" role="group" aria-label="Mental arithmetic level">';
  MENTAL_LEVELS.forEach(l => {
    const on = mental.level === l[0];
    h += '<button type="button" class="tmua-seg-btn' + (on ? ' on' : '') + '" data-ma-level="' + l[0] + '" aria-pressed="' + on + '"' + (mental.running ? ' disabled' : '') + '><b>' + l[1] + '</b><span>' + l[2] + '</span></button>';
  });
  h += '</div></div><div class="tmua-field"><span class="tmua-field-label">Time</span><div class="tmua-seg" role="group" aria-label="Time limit">';
  [30, 60, 120].forEach(sec => {
    const on = mental.duration === sec;
    h += '<button type="button" class="tmua-seg-btn tmua-diff-btn' + (on ? ' on' : '') + '" data-ma-dur="' + sec + '" aria-pressed="' + on + '"' + (mental.running ? ' disabled' : '') + '><b>' + sec + ' seconds</b></button>';
  });
  h += '</div></div></div>';
  if (mental.running) {
    const left = Math.max(0, mental.timeLeft);
    h += '<div class="tmua-ma-game">' +
      '<div class="tmua-ma-stats"><span><b>' + mental.score + '</b> score</span><span><b>' + mental.streak + '</b> streak</span><span><b>' + mental.asked + '</b> tried</span><span class="tmua-ma-clock"><b id="maTime">' + left.toFixed(1) + 's</b> left</span></div>' +
      '<div class="tmua-ma-track" aria-hidden="true"><span id="maBar" style="width:' + (100 * left / mental.duration).toFixed(2) + '%"></span></div>' +
      '<div class="tmua-ma-question" aria-live="polite">' + (mental.q ? K(mental.q.tex || mental.q.text, false) : '') + ' <span class="tmua-ma-eq">=</span> <span class="tmua-ma-qmark">?</span></div>' +
      '<div class="tmua-ma-answer"><input id="maInput" class="tmua-ma-input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer" placeholder="Type your answer">' +
      '<button type="button" class="btn practice" data-ma-check>Check <kbd>Enter</kbd></button>' +
      '<button type="button" class="btn ghost" data-ma-stop>Stop</button></div>' +
      (mental.feedback ? '<div class="tmua-ma-feedback ' + mental.feedbackKind + '" role="status">' + (mental.feedbackHtml || esc(mental.feedback)) + '</div>' : '<div class="tmua-ma-feedback" aria-live="polite">&nbsp;</div>') +
      '</div>';
  } else if (mental.ended) {
    const acc = mental.asked ? Math.round(100 * mental.correct / mental.asked) : 0;
    h += '<div class="tmua-ma-summary"><div class="tmua-ma-final"><b>' + mental.correct + '</b><span>answered right</span></div>' +
      '<div class="tmua-ma-final"><b>' + acc + '%</b><span>accuracy</span></div>' +
      '<div class="tmua-ma-final"><b>' + mentalBest[mental.level] + '</b><span>best at ' + esc(mentalLevelName()) + '</span></div>' +
      '<p>You got <b>' + mental.correct + '</b> right out of <b>' + mental.asked + '</b> questions in ' + mental.duration + ' seconds.</p>' +
      '<button type="button" class="btn practice" data-ma-start>Play again</button></div>';
  } else {
    h += '<div class="tmua-ma-start"><button type="button" class="btn practice" data-ma-start>Start ' + mental.duration + '-second drill</button>' +
      '<span>Best at this level: <b>' + best + '</b></span></div>';
  }
  return h;
}
function renderMental() {
  const el = document.getElementById('tmuaMental');
  if (el) el.innerHTML = mentalHtml();
}
function renderMentalPage() {
  const host = document.getElementById('mentalHost');
  if (!host) return;
  host.innerHTML = '<div class="tmua-page mental-page"><section class="tmua-panel tmua-ma-panel" id="tmuaMental">' + mentalHtml() + '</section></div>';
  maFocus();
}
function mentalLeave() {
  if (mental.running) { mental.running = false; clearInterval(mentalTimer); mentalTimer = null; }
}
function maFocus() {
  const inp = document.getElementById('maInput');
  if (inp && mental.running) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
}
function maTick() {
  if (!mental.running) return;
  mental.timeLeft = Math.max(0, (mental.endsAt - Date.now()) / 1000);
  const tm = document.getElementById('maTime'); if (tm) tm.textContent = mental.timeLeft.toFixed(1) + 's';
  const bar = document.getElementById('maBar'); if (bar) bar.style.width = (100 * mental.timeLeft / mental.duration).toFixed(2) + '%';
  if (mental.timeLeft <= 0) maEnd();
}
function maStart() {
  mental.running = true; mental.ended = false; mental.score = 0; mental.asked = 0; mental.correct = 0; mental.streak = 0;
  mental.feedback = ''; mental.feedbackHtml = ''; mental.feedbackKind = ''; mental.timeLeft = mental.duration; mental.endsAt = Date.now() + mental.duration * 1000;
  mental.q = makeMentalQuestion(mental.level);
  clearInterval(mentalTimer); mentalTimer = setInterval(maTick, 100);
  renderMental(); maFocus();
}
function maEnd() {
  if (!mental.running && !mental.ended) return;
  mental.running = false; mental.ended = true;
  clearInterval(mentalTimer); mentalTimer = null;
  if (mental.score > mentalBest[mental.level]) {
    mentalBest[mental.level] = mental.score;
    try { localStorage.setItem(MA_KEY, JSON.stringify(mentalBest)); } catch (e) {}
  }
  renderMental();
}
function maSubmit() {
  if (!mental.running || !mental.q) return;
  const inp = document.getElementById('maInput');
  const raw = inp ? String(inp.value).trim().replace(/,/g, '') : '';
  if (raw === '') { if (inp) inp.focus(); return; }
  const val = Number(raw);
  if (!isFinite(val)) { mental.feedback = 'Type a number, for example 42.'; mental.feedbackHtml = ''; mental.feedbackKind = 'warn'; renderMental(); maFocus(); return; }
  mental.asked++;
  const shownQ = K(mental.q.tex || mental.q.text, false);
  const shownA = esc(mental.q.answerText);
  if (Math.abs(val - mental.q.answer) < 1e-9) {
    mental.correct++; mental.score++; mental.streak++;
    mental.feedback = 'Correct! ' + mental.q.text + ' = ' + mental.q.answerText; mental.feedbackKind = 'ok';
    mental.feedbackHtml = 'Correct! ' + shownQ + ' = ' + shownA;
  } else {
    mental.streak = 0;
    mental.feedback = 'Not quite. ' + mental.q.text + ' = ' + mental.q.answerText; mental.feedbackKind = 'bad';
    mental.feedbackHtml = 'Not quite. ' + shownQ + ' = ' + shownA;
  }
  mental.q = makeMentalQuestion(mental.level);
  renderMental(); maFocus();
}

function heroHtml() {
  const acc = progress.answered ? Math.round(100 * progress.firstTry / progress.answered) : 0;
  return '<header class="tmua-hero">' +
    '<div class="tmua-hero-copy"><span class="tmua-eyebrow">University admissions test</span>' +
    '<h2>TMUA preparation</h2></div>' +
    '<div class="tmua-hero-stats">' +
      '<div class="tmua-stat"><b>' + progress.answered + '</b><span>Answered</span></div>' +
      '<div class="tmua-stat"><b>' + acc + '%</b><span>First try</span></div>' +
      '<div class="tmua-stat"><b>' + progress.mistakes.length + '</b><span>To review</span></div>' +
    '</div></header>';
}
function noteHtml() {
  const paperCount = REAL_QUESTIONS.filter(q => (q.source || 'real') === 'real').length;
  const megaCount = REAL_QUESTIONS.filter(q => q.source === 'mega').length;
  const practiceCount = TOTAL - REAL_QUESTIONS.length;
  return '<div class="tmua-note-card"><span class="tmua-note-tag">About this section</span><div class="tmua-note-body">' +
    '<p>The TMUA (Test of Mathematics for University Admission) is a maths test used by some UK universities for entry to maths and related courses. This section has multiple-choice questions to practise.</p>' +
    '<ul class="tmua-about-list">' +
      '<li><b>Real TMUA questions (' + paperCount + '):</b> past-paper questions from 2016–2023 and the Specimen paper. Some include hints and worked solutions.</li>' +
      '<li><b>Mega bank (' + megaCount + '):</b> Paper 1 questions shown as images and marked against the answer key.</li>' +
      '<li><b>Practice questions (' + practiceCount + '):</b> easier questions with full worked solutions. The 28 written-out real questions also have templates, so New practice question can make fresh versions.</li>' +
    '</ul>' +
    '<p>Each question has an optional 3:45 timer. Turn it on or off in the Timer setting below. The timer pauses when you leave this tab.</p>' +
    '</div></div>';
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
  const full = buildBank();
  const isReal = state.mode === 'real';
  const isMega = state.mode === 'mega';
  const isPractice = state.mode === 'fake' || state.mode === 'fresh';
  const realAll = full.filter(q => q.source === 'real');
  const megaAll = full.filter(q => q.source === 'mega');
  const fakeAll = full.filter(q => q.source === 'bank');
  const family = isReal ? realAll : isMega ? megaAll : fakeAll;
  const all = family.filter(inDiff);
  let h = '<section class="tmua-setup">';
  h += '<div class="tmua-field"><span class="tmua-field-label">Question set</span><div class="tmua-seg tmua-family-seg" role="radiogroup" aria-label="Question set">' +
    '<button type="button" role="radio" class="tmua-seg-btn tmua-real-opt' + (isReal ? ' on' : '') + '" data-tmua-family="real" aria-checked="' + isReal + '"><b>Real TMUA questions</b><span>' + realAll.length + ' official past-paper questions · 2016–2023 and Specimen</span></button>' +
    '<button type="button" role="radio" class="tmua-seg-btn tmua-mega-opt' + (isMega ? ' on' : '') + '" data-tmua-family="mega" aria-checked="' + isMega + '"><b>Mega bank (Paper 1)</b><span>' + megaAll.length + ' image questions · all Paper 1 topics · answers included</span></button>' +
    '<button type="button" role="radio" class="tmua-seg-btn tmua-fake-opt' + (isPractice ? ' on' : '') + '" data-tmua-family="fake" aria-checked="' + isPractice + '"><b>Practice questions (generated)</b><span>' + fakeAll.length + ' local questions · full worked solutions · easier</span></button>' +
    '</div></div>';
  if (isPractice) {
    h += '<div class="tmua-field"><span class="tmua-field-label">Practice mode</span><div class="tmua-seg" role="radiogroup" aria-label="Practice mode">' +
      '<button type="button" role="radio" class="tmua-seg-btn' + (state.mode === 'fake' ? ' on' : '') + '" data-tmua-mode="fake" aria-checked="' + (state.mode === 'fake') + '"><b>Practice bank</b><span>' + fakeAll.length + ' local questions, sorted by subtopic</span></button>' +
      '<button type="button" role="radio" class="tmua-seg-btn' + (state.mode === 'fresh' ? ' on' : '') + '" data-tmua-mode="fresh" aria-checked="' + (state.mode === 'fresh') + '"><b>New practice question</b><span>Fresh numbers every time from the question templates</span></button>' +
      '</div></div>';
  }
  h += '<div class="tmua-field"><span class="tmua-field-label">Difficulty</span><div class="tmua-diff-picks" role="group" aria-label="Difficulty">';
  const diffs = [['all', 'All levels', 'Mixed'], ['warm', 'Warmup', 'Level 1–3'], ['4', 'Level 4', 'Standard'], ['5', 'Level 5', 'Harder']];
  diffs.forEach(d => {
    const on = state.diff === d[0];
    const n = d[0] === 'all' ? family.length : d[0] === 'warm' ? family.filter(q => (q.difficulty || 2) <= 3).length : family.filter(q => (q.difficulty || 2) === Number(d[0])).length;
    h += '<button type="button" class="tmua-seg-btn tmua-diff-btn' + (on ? ' on' : '') + '" data-tmua-diff="' + d[0] + '" aria-pressed="' + on + '"><b>' + d[1] + '</b><span>' + d[2] + ' · ' + n + '</span></button>';
  });
  h += '</div><span class="tmua-diff-note">Mega bank level 5: 7 or more options, or the correct option is E or later. Real past-paper images level 5: question 11 or later.</span></div>';
  h += '<div class="tmua-field"><span class="tmua-field-label">Timer</span><div class="tmua-seg" role="radiogroup" aria-label="Timer">' +
    '<button type="button" role="radio" class="tmua-seg-btn' + (timerEnabled() ? ' on' : '') + '" data-tmua-timer="on" aria-checked="' + timerEnabled() + '"><b>Timer on</b><span>3:45 per question · pauses when this tab loses focus</span></button>' +
    '<button type="button" role="radio" class="tmua-seg-btn' + (!timerEnabled() ? ' on' : '') + '" data-tmua-timer="off" aria-checked="' + (!timerEnabled()) + '"><b>Timer off</b><span>No timer · work at your own pace</span></button>' +
    '</div></div>';
  h += '<div class="tmua-field"><span class="tmua-field-label">Topic</span><span class="tmua-count-note">A question can be in more than one topic, so topic counts add up to more than the total.</span><div class="tmua-topic-grid">';
  h += topicCardHtml('all', isReal ? 'All real TMUA questions' : isMega ? 'All Mega bank questions' : 'All practice questions', all.length, TOTAL_SUBTOPICS + ' subtopics', progress.mistakes.length);
  TOPICS.forEach(t => {
    h += topicCardHtml(t.id, t.name, all.filter(q => hasTopic(q, t.id)).length, t.subtopics.length + ' subtopics', fixCount(t.id, null));
  });
  h += '</div></div>';
  if (state.topic !== 'all') {
    const t = TOPIC_BY_ID[state.topic];
    const list = all.filter(q => hasTopic(q, t.id));
    h += '<div class="tmua-field"><span class="tmua-field-label">Subtopic in ' + esc(t.name) + '</span><div class="tmua-subtopics" role="group" aria-label="Subtopic">';
    h += '<button type="button" class="chip tmua-subtopic-chip' + (state.subtopic === 'all' ? ' on' : '') + '" data-tmua-subtopic="all" aria-pressed="' + (state.subtopic === 'all') + '">All subtopics <b>' + list.length + '</b></button>';
    t.subtopics.forEach(sub => {
      const n = list.filter(q => hasSubtopic(q, sub.id)).length;
      const on = state.subtopic === sub.id;
      h += '<button type="button" class="chip tmua-subtopic-chip' + (on ? ' on' : '') + '" data-tmua-subtopic="' + sub.id + '" aria-pressed="' + on + '">' + esc(sub.name) + ' <b>' + n + '</b></button>';
    });
    h += '</div></div>';
  }
  h += '</section>';
  return h;
}
function bankNavHtml() {
  if (state.review || state.mode === 'fresh') return '';
  const list = bankList();
  const total = list.length;
  const pos = total ? Math.min(state.bankPos, total - 1) + 1 : 0;
  return '<button type="button" class="btn ghost small" data-tmua-prev' + (total ? '' : ' disabled') + '>&#8592; Previous question</button>' +
    '<span class="tmua-goto"><label for="tmuaGoto">Go to question</label>' +
    '<input id="tmuaGoto" type="number" min="1" max="' + Math.max(1, total) + '" value="' + pos + '" inputmode="numeric"' + (total ? '' : ' disabled') + '>' +
    '<button type="button" class="btn ghost small" data-tmua-goto' + (total ? '' : ' disabled') + '>Go</button></span>';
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
  if (state.mode !== 'fresh') {
    const list = bankList();
    where = (state.mode === 'real' ? 'real question ' : state.mode === 'mega' ? 'bank question ' : 'practice question ') + (list.length ? state.bankPos + 1 : 0) + ' of ' + list.length;
  } else where = 'newly generated practice';
  const nav = bankNavHtml();
  return '<div class="tmua-bar"><span class="tmua-bar-set"><b>' + esc(t) + esc(sub) + '</b> · ' + where + '</span>' +
    ((nav || reviewBtn) ? '<div class="tmua-bar-actions">' + nav + reviewBtn + '</div>' : '') + '</div>';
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
    if (timer.expired) {
      return '<div class="mc-feedback bad" role="status"><strong>Time is up.</strong> The answer is <b>' + LETTERS[q.answer] + '</b>. ' +
        (q.image ? ' The correct option is marked in green.' : (q.steps && q.steps.length ? ' Open the worked solution to see why.' : '')) + '</div>';
    }
    const letters = state.wrongPicks.map(i => LETTERS[i]).join(' and ');
    return '<div class="mc-feedback bad" role="status"><strong>Not quite.</strong> The answer is <b>' + LETTERS[q.answer] + '</b>. ' +
      'Options ' + letters + ' were not right.' + (q.image ? ' The correct option is marked in green.' : ' Open the worked solution to see why.') + '</div>';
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
function fmtTime(sec) {
  const whole = Math.max(0, Math.ceil(sec));
  const m = Math.floor(whole / 60), s = whole % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}
function timerStartForCurrent() {
  const q = state.current;
  const qid = q ? (q.id || q.prompt) : null;
  if (timer.qid === qid) return;
  timer.qid = qid; timer.left = TIMER_TOTAL; timer.endsAt = 0;
  timer.running = false; timer.paused = false; timer.expired = false;
  if (!q || !timerEnabled()) return;
  timer.running = true; timer.endsAt = Date.now() + TIMER_TOTAL * 1000;
  if (!timerHandle) timerHandle = setInterval(timerTick, 200);
}
function timerStop() {
  if (timer.running) timer.left = Math.max(0, (timer.endsAt - Date.now()) / 1000);
  timer.running = false;
}
function timerTick() {
  if (timerEnabled() && timer.running && !timer.paused && state.current && (state.current.id || state.current.prompt) === timer.qid && !state.solved) {
    timer.left = Math.max(0, (timer.endsAt - Date.now()) / 1000);
    if (timer.left <= 0) { timerExpire(); return; }
  }
  updateTimerUI();
}
function updateTimerUI() {
  const tm = document.getElementById('tmuaTime');
  if (tm) tm.textContent = timer.expired ? '0:00' : fmtTime(timer.left);
  const bar = document.getElementById('tmuaTimeBar');
  if (bar) bar.style.width = (100 * Math.max(0, timer.left) / TIMER_TOTAL).toFixed(2) + '%';
  const chip = document.querySelector('#tmuaCard .tmua-timer-chip');
  if (chip) {
    chip.classList.toggle('is-low', !timer.expired && timer.left <= 30);
    chip.classList.toggle('is-over', timer.expired);
  }
}
function timerExpire() {
  const q = state.current;
  if (!q) return;
  timer.left = 0; timer.running = false; timer.expired = true; timer.paused = false;
  if (!state.solved) {
    state.solved = true; state.correctNow = false;
    progress.answered++; bumpQuestion(q, 'answered'); bumpQuestion(q, 'wrong');
    addMistake(q); saveProgress();
    state.solutionOpen = false; state.revealed = 0;
  }
  render();
}
function pauseTimer() {
  if (!timerEnabled() || !state.current || !timer.running || timer.paused || timer.expired) return;
  timer.left = Math.max(0, (timer.endsAt - Date.now()) / 1000);
  timer.running = false; timer.paused = true;
  render();
}
function resumeTimer() {
  if (!timerEnabled() || !state.current || !timer.paused || timer.expired) return;
  timer.paused = false; timer.running = true; timer.endsAt = Date.now() + Math.max(1, timer.left) * 1000;
  render();
}
function toggleWhiteboard() {
  const w = typeof window !== 'undefined' ? window : root;
  if (w.SigmaWhiteboard && typeof w.SigmaWhiteboard.toggle === 'function') w.SigmaWhiteboard.toggle();
}
function tmuaPresentBar() {
  let bar = document.getElementById('tmuaPresentBar');
  if (bar) return bar;
  bar = document.createElement('div');
  bar.id = 'tmuaPresentBar'; bar.className = 'present-bar tmua-present-bar'; bar.hidden = true;
  bar.innerHTML = '<span class="present-label">Presenting · TMUA</span>' +
    '<button type="button" class="present-bar-btn" data-tmua-pause>Pause <kbd>P</kbd></button>' +
    '<button type="button" class="present-bar-btn" id="tmuaPresentHint" data-tmua-hint>Hint <kbd>H</kbd></button>' +
    '<button type="button" class="present-bar-btn" data-tmua-whiteboard>Whiteboard <kbd>W</kbd></button>' +
    '<button type="button" class="present-bar-btn" data-tmua-next>Next question <kbd>N</kbd></button>' +
    '<button type="button" class="present-bar-btn" data-tmua-present-exit>Exit <kbd>Esc</kbd></button>';
  document.body.appendChild(bar);
  return bar;
}
function updateTmuaPresentBar() {
  const bar = document.getElementById('tmuaPresentBar');
  if (!bar || bar.hidden) return;
  const pBtn = bar.querySelector('[data-tmua-pause]');
  if (pBtn) {
    pBtn.innerHTML = (timer.paused ? 'Resume' : 'Pause') + ' <kbd>P</kbd>';
    pBtn.hidden = !timerEnabled();
  }
  const hBtn = bar.querySelector('#tmuaPresentHint');
  if (hBtn) {
    const q = state.current;
    const hints = q && q.hints ? q.hints : [];
    hBtn.hidden = !hints.length;
    hBtn.disabled = state.hintsShown >= hints.length;
    hBtn.innerHTML = (state.hintsShown >= hints.length ? 'Hints shown' : 'Hint') + ' <kbd>H</kbd>';
  }
}
function enterTmuaPresent() {
  if (!state.current) return;
  const bar = tmuaPresentBar();
  bar.hidden = false;
  document.body.classList.add('tmua-presenting');
  updateTmuaPresentBar();
  try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  const exit = bar.querySelector('[data-tmua-present-exit]');
  if (exit && exit.focus) exit.focus({ preventScroll: true });
}
function exitTmuaPresent() {
  if (!document.body.classList.contains('tmua-presenting')) return;
  document.body.classList.remove('tmua-presenting');
  const bar = document.getElementById('tmuaPresentBar');
  if (bar) bar.hidden = true;
}
function cardHtml() {
  const q = state.current;
  if (!q) return '<article class="tmua-card"><div class="empty-card inline"><h2>No question yet</h2><p>No question matches this topic and difficulty. Pick another topic or difficulty above.</p></div></article>';
  const t = TOPIC_BY_ID[q.topicId];
  const timerOn = timerEnabled();
  const paused = timerOn && timer.paused && !timer.expired;
  const isGenerated = q.source !== 'real' && q.source !== 'mega';
  let h = '<article class="tmua-card' + (isGenerated ? ' tmua-card-fake' : ' tmua-card-real') + '" id="tmuaCard" data-board-key="' + esc('TMUA ' + (q.id || q.prompt || '')) + '">';
  h += timerOn ? '<div class="tmua-timer-bar" aria-hidden="true"><span id="tmuaTimeBar"></span></div>' : '';
  const extraTopics = qTopicsOf(q).filter(id => id !== q.topicId && TOPIC_BY_ID[id]);
  h += '<div class="tmua-card-top"><div class="tmua-tags">' +
    '<span class="pill pill-topic">' + esc(t ? t.name : 'TMUA') + '</span>' +
    (q.subtopic ? '<span class="pill tmua-sub-pill">' + esc(q.subtopic) + '</span>' : '') +
    extraTopics.map(id => '<span class="pill tmua-extra-pill" title="This question also uses this topic">Also: ' + esc(topicName(id)) + '</span>').join('') +
    (q.source === 'real'
      ? '<span class="pill tmua-source-pill tmua-real-pill" title="Real question from the TMUA 2016–2023 or Specimen past papers.">' + (q.year ? 'Real · TMUA ' + q.year + ' ' + esc(q.paper) + ' Q' + q.qnum : 'Real TMUA question') + '</span>'
      : q.source === 'mega'
      ? '<span class="pill tmua-source-pill tmua-real-pill" title="Question from the Mega TMUA Question Bank (Paper 1).">Bank · Paper 1 Q' + q.qnum + '</span>'
      : '<span class="pill tmua-source-pill tmua-fake-pill" title="Practice question generated on this device. It is not a real past-paper question. Every generated question has a full worked solution.">Practice · generated</span>') +
    '<span class="qstat-chip nocalc-chip">No calculator</span>' +
    '<span class="qstat-chip tmua-diff-chip ' + ((q.difficulty || 2) >= 4 ? 'is-exam' : 'is-warmup') + '" title="Difficulty: 1–3 warmup, 4 standard exam level, 5 harder exam level. Mega bank level 5 means 7 or more options or the answer is E or later.">' + ((q.difficulty || 2) >= 4 ? 'Exam style' : 'Warmup') + ' · Level ' + (q.difficulty || 2) + '/5</span>' +
    (state.review ? '<span class="qstat-chip time-chip">Review</span>' : '') +
    '</div>' +
    '<div class="tmua-card-tools">' +
      (timerOn
        ? '<span class="tmua-timer-chip' + (timer.expired ? ' is-over' : '') + '" title="Time left for this question (3:45)"><span class="tmua-timer-ico" aria-hidden="true">⏱</span><b id="tmuaTime">' + (timer.expired ? '0:00' : fmtTime(timer.left)) + '</b></span>' +
          '<button type="button" class="tmua-tool-btn" data-tmua-pause' + ((!timer.running && !timer.paused) ? ' disabled' : '') + '>' + (paused ? 'Resume' : 'Pause') + '</button>'
        : '<span class="tmua-timer-chip" title="The timer is off for TMUA questions.">⏱ Timer off</span>') +
      '<button type="button" class="tmua-tool-btn" data-tmua-whiteboard>Whiteboard</button>' +
      '<button type="button" class="tmua-tool-btn" data-tmua-present>Present</button>' +
      '<span class="tmua-card-pos">' + (q.source === 'bank' ? 'Practice question' : q.source === 'real' ? 'Real question' : q.source === 'mega' ? 'Bank question' : 'New practice question') + '</span>' +
    '</div></div>';
  if (paused) {
    h += '<div class="tmua-paused" role="status"><b>Paused</b><p>The question and options are hidden. The timer is stopped.</p>' +
      '<button type="button" class="btn practice" data-tmua-pause>Resume question</button></div></article>';
    return h;
  }
  if (q.image) {
    h += '<p class="qprompt tmua-img-prompt">' + inline(q.prompt) + '</p>';
    const imgAlt = 'TMUA ' + (q.year || '') + ' ' + (q.paper || '') + ' Q' + (q.qnum || '') + ' question and answer options';
    h += '<figure class="tmua-qimg"><button type="button" class="tmua-qimg-open" data-tmua-zoom aria-label="Open the question image larger" title="Open the question image larger"><img src="' + esc(imgSrc(q.image)) + '" alt="' + esc(imgAlt) + '" loading="lazy"></button><figcaption>Tap or click the image to open it larger.</figcaption></figure>';
  } else {
    h += '<p class="qprompt">' + inline(q.prompt) + '</p>';
    if (q.tex) h += '<div class="qplate">' + K(q.tex, true) + '</div>';
  }
  const graphic = (q.options || []).some(o => /^<svg/.test(o));
  h += '<div class="' + (q.image ? 'tmua-img-opts' : 'mc-options' + (graphic ? ' is-graphic' : '')) + '" role="group" aria-label="Answer options">';
  q.options.forEach((opt, i) => {
    const pickedWrong = state.wrongPicks.indexOf(i) !== -1;
    let cls = q.image ? 'tmua-img-opt' : 'mc-option';
    if (pickedWrong) cls += ' is-wrong locked';
    if (state.solved) {
      cls += ' locked';
      if (i === q.answer) cls += ' is-correct';
      else if (!pickedWrong) cls += ' faded';
    }
    const disabled = state.solved || pickedWrong;
    if (q.image) {
      h += '<button type="button" class="' + cls + '" data-tmua-opt="' + i + '"' + (disabled ? ' disabled' : '') + ' aria-label="Option ' + LETTERS[i] + '" aria-pressed="' + (pickedWrong || (state.solved && i === q.answer)) + '">' +
        '<span class="mc-letter" aria-hidden="true">' + LETTERS[i] + '</span><span class="tmua-img-opt-label">Option ' + LETTERS[i] + '</span></button>';
    } else {
      h += '<button type="button" class="' + cls + '" data-tmua-opt="' + i + '"' + (disabled ? ' disabled' : '') + ' aria-pressed="' + (pickedWrong || (state.solved && i === q.answer)) + '">' +
        '<span class="mc-letter" aria-hidden="true">' + LETTERS[i] + '</span><span class="mc-opt-tex">' + (/^<svg/.test(opt) ? opt : K(opt, false)) + '</span></button>';
    }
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
  timerStartForCurrent();
  host.innerHTML = '<div class="tmua-page">' +
    '<section class="tmua-panel">' + heroHtml() + noteHtml() + setupHtml() + '</section>' +
    barHtml() + cardHtml() + '</div>';
  updateTimerUI();
  if (document.body.classList.contains('tmua-presenting')) updateTmuaPresentBar();
}

function setTopic(topicId) {
  if (topicId !== 'all' && !TOPIC_BY_ID[topicId]) return;
  state.topic = topicId; state.subtopic = 'all';
  state.review = false; state.current = null; state.bankPos = 0; state.restoreId = null;
  resetQuestionState(); ensureCurrent(); render(); saveViewState();
}
function setSubtopic(subId) {
  if (state.topic === 'all') return;
  const t = TOPIC_BY_ID[state.topic];
  if (subId !== 'all' && !t.subtopics.some(s => s.id === subId)) return;
  state.subtopic = subId; state.review = false; state.current = null; state.bankPos = 0; state.restoreId = null;
  resetQuestionState(); ensureCurrent(); render(); saveViewState();
}
function setDiff(diff) {
  if (['all', 'warm', '4', '5'].indexOf(diff) === -1) return;
  if (state.diff === diff) return;
  state.diff = diff; state.review = false; state.current = null; state.bankPos = 0; state.restoreId = null;
  resetQuestionState(); ensureCurrent(); render(); saveViewState();
}
function setMode(mode) {
  if (mode !== 'real' && mode !== 'mega' && mode !== 'fake' && mode !== 'fresh') return;
  if (state.mode === mode) return;
  state.mode = mode; state.review = false; state.current = null; state.bankPos = 0; state.restoreId = null;
  resetQuestionState(); ensureCurrent(); render(); saveViewState();
}
function startReview() {
  if (!progress.mistakes.length) return;
  state.review = true; state.reviewPos = 0; state.current = progress.mistakes[0].snapshot;
  resetQuestionState(); render();
}
function exitReview() {
  state.review = false; state.current = null; resetQuestionState(); ensureCurrent(); render(); saveViewState();
}
function pickOption(idx) {
  const q = state.current;
  if (!q || state.solved || idx < 0 || idx >= q.options.length) return;
  if (state.wrongPicks.indexOf(idx) !== -1) return;
  if (idx === q.answer) {
    const firstTry = state.wrongPicks.length === 0;
    state.solved = true; state.correctNow = true;
    timerStop();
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
    timerStop();
    bumpQuestion(q, 'wrong');
    saveProgress();
    state.solutionOpen = false; state.revealed = 0;
  }
  render();
}
/* enlarged question image lightbox */
let zoomLastFocus = null;
function zoomModal() {
  let m = document.getElementById('tmuaZoomModal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'tmuaZoomModal';
  m.className = 'tmua-zoom-modal';
  m.hidden = true;
  m.innerHTML = '<div class="tmua-zoom-backdrop" data-tmua-zoom-close></div>' +
    '<div class="tmua-zoom-dialog" role="dialog" aria-modal="true" aria-label="Question image, larger view">' +
    '<div class="tmua-zoom-tools"><button type="button" class="btn ghost small" data-tmua-zoom-toggle aria-pressed="false">Zoom in</button>' +
    '<button type="button" class="icon-btn tmua-zoom-close" data-tmua-zoom-close aria-label="Close larger image" title="Close">&#10005;</button></div>' +
    '<div class="tmua-zoom-stage"><img class="tmua-zoom-img" src="" alt=""></div></div>';
  document.body.appendChild(m);
  return m;
}
function openZoom(path, alt) {
  if (!path) return;
  const m = zoomModal();
  const img = m.querySelector('.tmua-zoom-img');
  img.src = imgSrc(path);
  img.alt = alt || 'Question image';
  m.classList.remove('is-actual');
  const toggle = m.querySelector('[data-tmua-zoom-toggle]');
  if (toggle) { toggle.textContent = 'Zoom in'; toggle.setAttribute('aria-pressed', 'false'); }
  zoomLastFocus = document.activeElement;
  m.hidden = false;
  document.body.classList.add('tmua-zoom-open');
  const close = m.querySelector('.tmua-zoom-close');
  if (close) close.focus({ preventScroll: true });
}
function closeZoom() {
  const m = document.getElementById('tmuaZoomModal');
  if (!m || m.hidden) return false;
  m.hidden = true;
  document.body.classList.remove('tmua-zoom-open');
  if (zoomLastFocus && zoomLastFocus.focus) zoomLastFocus.focus({ preventScroll: true });
  zoomLastFocus = null;
  return true;
}

function scrollToQuestionCard() {
  if (document.body.classList.contains('tmua-presenting')) {
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  } else {
    const card = document.getElementById('tmuaCard');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
function nextQuestion() {
  const currentId = state.current ? state.current.id : null;
  resetQuestionState();
  if (state.review) {
    const list = progress.mistakes;
    if (!list.length) { state.review = false; state.current = null; ensureCurrent(); }
    else {
      // If the current question was just cleared from the list, the next one has moved into its slot.
      const at = currentId === null ? -1 : list.findIndex(m => m.id === currentId);
      if (at >= 0) state.reviewPos = (at + 1) % list.length;
      else if (state.reviewPos >= list.length) state.reviewPos = 0;
      state.current = list[state.reviewPos].snapshot;
    }
  } else if (state.mode !== 'fresh') {
    const list = bankList();
    if (list.length) { state.bankPos = (state.bankPos + 1) % list.length; state.current = list[state.bankPos]; saveViewState(); }
    else state.current = null;
  } else {
    state.current = makeFresh();
  }
  render();
  scrollToQuestionCard();
}
function prevQuestion() {
  resetQuestionState();
  if (state.review) {
    const list = progress.mistakes;
    if (list.length) {
      state.reviewPos = (state.reviewPos - 1 + list.length) % list.length;
      state.current = list[state.reviewPos].snapshot;
    }
  } else if (state.mode !== 'fresh') {
    const list = bankList();
    if (list.length) {
      state.bankPos = (state.bankPos - 1 + list.length) % list.length;
      state.current = list[state.bankPos];
      saveViewState();
    } else state.current = null;
  } else {
    state.current = makeFresh();
  }
  render();
  scrollToQuestionCard();
}
function goToBankPos(pos) {
  const list = bankList();
  if (!list.length) return;
  pos = Math.max(0, Math.min(list.length - 1, Math.floor(Number(pos))));
  if (!isFinite(pos)) return;
  state.bankPos = pos;
  state.current = list[pos];
  resetQuestionState();
  saveViewState();
  render();
  scrollToQuestionCard();
}
function goToFromInput() {
  const inp = document.getElementById('tmuaGoto');
  if (!inp) return;
  const n = Number(inp.value);
  if (!isFinite(n) || n < 1) { inp.focus(); return; }
  goToBankPos(n - 1);
}

document.addEventListener('click', function (e) {
  const t = e.target instanceof Element ? e.target : null;
  if (!t || (!t.closest('#tmuaHost') && !t.closest('#tmuaPresentBar') && !t.closest('#mentalHost'))) return;
  const famBtn = t.closest('[data-tmua-family]');
  if (famBtn) {
    const fam = famBtn.getAttribute('data-tmua-family');
    if (fam === 'real' && state.mode !== 'real') setMode('real');
    else if (fam === 'mega' && state.mode !== 'mega') setMode('mega');
    else if (fam === 'fake' && (state.mode === 'real' || state.mode === 'mega')) setMode('fake');
    return;
  }
  const timerBtn = t.closest('[data-tmua-timer]');
  if (timerBtn) { setTimer(timerBtn.getAttribute('data-tmua-timer') === 'on'); return; }
  if (t.closest('[data-tmua-pause]')) {
    if (timer.paused) resumeTimer(); else pauseTimer();
    return;
  }
  if (t.closest('[data-tmua-whiteboard]')) { toggleWhiteboard(); return; }
  if (t.closest('[data-tmua-present-exit]')) { exitTmuaPresent(); return; }
  if (t.closest('[data-tmua-present]')) { enterTmuaPresent(); return; }
  const topicBtn = t.closest('[data-tmua-topic]');
  if (topicBtn) { setTopic(topicBtn.getAttribute('data-tmua-topic')); return; }
  const subBtn = t.closest('[data-tmua-subtopic]');
  if (subBtn) { setSubtopic(subBtn.getAttribute('data-tmua-subtopic')); return; }
  const modeBtn = t.closest('[data-tmua-mode]');
  if (modeBtn) { setMode(modeBtn.getAttribute('data-tmua-mode')); return; }
  const diffBtn = t.closest('[data-tmua-diff]');
  if (diffBtn) { setDiff(diffBtn.getAttribute('data-tmua-diff')); return; }
  const optBtn = t.closest('[data-tmua-opt]');
  if (optBtn) { pickOption(Number(optBtn.getAttribute('data-tmua-opt'))); return; }
  if (t.closest('[data-tmua-zoom]')) {
    const q = state.current;
    if (q && q.image) {
      const alt = 'TMUA ' + (q.year || '') + ' ' + (q.paper || '') + ' Q' + (q.qnum || '') + ' question and answer options';
      openZoom(q.image, alt);
    }
    return;
  }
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
  if (t.closest('[data-tmua-prev]')) { prevQuestion(); return; }
  if (t.closest('[data-tmua-goto]')) { goToFromInput(); return; }
  if (t.closest('[data-tmua-next]')) { nextQuestion(); return; }
  if (t.closest('[data-ma-start]')) { maStart(); return; }
  if (t.closest('[data-ma-check]')) { maSubmit(); return; }
  if (t.closest('[data-ma-stop]')) { maEnd(); return; }
  const maLevel = t.closest('[data-ma-level]');
  if (maLevel) {
    if (!mental.running) { mental.level = maLevel.getAttribute('data-ma-level'); mental.ended = false; mental.feedback = ''; mental.feedbackHtml = ''; renderMental(); }
    return;
  }
  const maDur = t.closest('[data-ma-dur]');
  if (maDur) {
    if (!mental.running) { mental.duration = Number(maDur.getAttribute('data-ma-dur')) || 60; mental.timeLeft = mental.duration; mental.ended = false; mental.feedback = ''; mental.feedbackHtml = ''; renderMental(); }
    return;
  }
});
document.addEventListener('click', function (e) {
  const m = document.getElementById('tmuaZoomModal');
  if (!m || m.hidden) return;
  const t = e.target instanceof Element ? e.target : null;
  if (!t) return;
  if (t.closest('[data-tmua-zoom-toggle]') || t.classList.contains('tmua-zoom-img')) {
    const on = m.classList.toggle('is-actual');
    const toggle = m.querySelector('[data-tmua-zoom-toggle]');
    if (toggle) { toggle.textContent = on ? 'Fit to screen' : 'Zoom in'; toggle.setAttribute('aria-pressed', String(on)); }
    return;
  }
  if (t.closest('[data-tmua-zoom-close]')) closeZoom();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (closeZoom()) return;
    if (document.body.classList.contains('tmua-presenting')) { e.preventDefault(); exitTmuaPresent(); }
    return;
  }
  if (document.body.classList.contains('tmua-presenting') && !document.body.classList.contains('swb-open')) {
    const k = String(e.key || '').toLowerCase();
    if (e.key === 'ArrowRight' || k === 'n') { e.preventDefault(); nextQuestion(); return; }
    if (k === 'p') { e.preventDefault(); if (timerEnabled()) { if (timer.paused) resumeTimer(); else pauseTimer(); } return; }
    if (k === 'w' || k === 'b') { e.preventDefault(); toggleWhiteboard(); return; }
    if (k === 'h') {
      e.preventDefault();
      const q = state.current;
      if (!timer.paused && q && state.hintsShown < (q.hints || []).length) { state.hintsShown++; render(); }
      return;
    }
  }
  if (e.key !== 'Enter') return;
  const t = e.target;
  if (t && t.id === 'tmuaGoto' && t.closest && t.closest('#tmuaHost')) { e.preventDefault(); goToFromInput(); return; }
  if (t && t.id === 'maInput' && t.closest && (t.closest('#tmuaHost') || t.closest('#mentalHost'))) { e.preventDefault(); maSubmit(); }
});
/* Auto pause when the tab or window loses focus. */
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('blur', function () { pauseTimer(); });
}
document.addEventListener('visibilitychange', function () { if (document.hidden) pauseTimer(); });

MC.mental = { render: renderMentalPage, leave: mentalLeave };
MC.tmua = { render, topics: TOPICS, total: TOTAL, subtopics: TOTAL_SUBTOPICS, bank: buildBank, exitPresent: exitTmuaPresent };
})(typeof window !== 'undefined' ? window : globalThis);
