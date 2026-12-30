/* Parametric templates adapted from the 28 real TMUA past-paper questions
   added to the bank (2016-2020 papers). Each template randomises the numbers
   of its source question, so the "New question" mode can make endless versions. */
(function (root) {
'use strict';
const MC = root.MC = root.MC || {};
const U = MC.U;

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
function fracTex(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return String(n);
  return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
}
function rat(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
function ratStr(a) { return fracTex(a.n, a.d); }
function ratAdd(a, b) { return rat(a.n * b.d + b.n * a.d, a.d * b.d); }
function ratSub(a, b) { return rat(a.n * b.d - b.n * a.d, a.d * b.d); }
function plusTerm(a, v) {
  const s = a.n < 0 ? ' - ' : ' + ';
  const b = { n: Math.abs(a.n), d: a.d };
  if (!v) return s + ratStr(b);
  if (b.n === 1 && b.d === 1) return s + v;
  return s + ratStr(b) + v;
}
function sqrtParts(N) {
  let f = 1, s = N;
  for (let k = 2; k * k <= s; k++) { while (s % (k * k) === 0) { s /= k * k; f *= k; } }
  return { f: f, s: s };
}
function surd(coefficient, s) {
  if (!coefficient) return '0';
  const sign = coefficient < 0 ? '-' : '';
  const a = Math.abs(coefficient);
  if (s === 1) return sign + a;
  return sign + (a === 1 ? '' : a) + '\\sqrt{' + s + '}';
}
function coefSurd(q, s) {
  if (q.n === 0) return '0';
  const sign = q.n < 0 ? '-' : '';
  const a = { n: Math.abs(q.n), d: q.d };
  const coef = (a.n === 1 && a.d === 1) ? '' : ratStr(a);
  return sign + coef + '\\sqrt{' + s + '}';
}
function surdQuotient(N, M) {
  const g = gcd(N, M), a = N / g, b = M / g;
  const num = (a === 1 ? '' : a) + '\\sqrt{' + M + '}';
  return b === 1 ? num : '\\frac{' + num + '}{' + b + '}';
}
function isPrime(n) { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
function subsetLabel(flags) {
  const names = ['I', 'II', 'III'];
  const on = flags.map((v, i) => v ? names[i] : '').filter(Boolean);
  if (!on.length) return 'None of them';
  if (on.length === 1) return on[0] + ' only';
  if (on.length === 2) return on[0] + ' and ' + on[1] + ' only';
  return 'I, II and III';
}
const SUBSETS = ['I only', 'II only', 'III only', 'I and II only', 'I and III only', 'II and III only', 'I, II and III', 'None of them'];
const STMT_SUBSETS = ['Statement 1 only', 'Statement 2 only', 'Statement 3 only', 'Statements 1 and 2 only', 'Statements 1 and 3 only', 'Statements 2 and 3 only', 'Statements 1, 2 and 3', 'None of the statements'];
function fourWrongs(correct, candidates) {
  const seen = new Set([String(correct)]), out = [];
  (candidates || []).forEach(c => { const s = String(c); if (s && !seen.has(s)) { seen.add(s); out.push(s); } });
  const filler = ['\\text{None of these}', '\\text{All of these}', '\\text{Cannot be determined}', '\\text{Not enough information}'];
  for (const f of filler) { if (out.length >= 4) break; if (!seen.has(f)) { seen.add(f); out.push(f); } }
  return out.slice(0, 4);
}
function wrongLabels(correct, pool) {
  return fourWrongs(correct, pool.filter(x => x !== correct));
}
function signedNum(x) { return x < 0 ? ' - ' + (-x) : ' + ' + x; }

/* ---------- 1. 2016 Paper 1 Q15: least gradient as the parameter varies ---------- */
function tGradMin(r) {
  const m = r.pick([2, 3]), n = r.pick([2, 3]), x0 = r.pick([1, 2]);
  const A = n * (m * n - 2);
  const B = x0 * (2 - 4 * m * n);
  const C = 3 * m * x0 * x0;
  const rC = rat(C, 1), rB = rat(B, 1);
  const min = ratSub(rC, rat(B * B, 4 * A));
  const correct = ratStr(min);
  const wrongs = fourWrongs(correct, [
    ratStr(ratAdd(rC, rat(B * B, 4 * A))),
    ratStr(ratSub(rC, rat(B * B, 2 * A))),
    ratStr(ratSub(rC, rat(Math.abs(B), 4 * A))),
    ratStr(rat(B * B, 4 * A)),
    ratStr(ratSub(rC, rB)),
  ]);
  return {
    prompt: 'The least possible value of the gradient of the curve $y = (' + m + 'x + a)(x - ' + n + 'a)^{2}$ at the point where $x = ' + x0 + '$, as $a$ varies, is',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Differentiate with the product rule. After differentiating, the factor $(x - ' + n + 'a)$ appears in both terms, so take it out.' },
      { text: 'At $x = ' + x0 + '$ the gradient is a quadratic in $a$. Expand it, then complete the square.' },
    ],
    steps: [
      { lead: 'Differentiate using the product rule and factor out $(x - ' + n + 'a)$.', tex: '\\frac{dy}{dx} = ' + m + '(x - ' + n + 'a)^{2} + (' + m + 'x + a)\\cdot 2(x - ' + n + 'a) = (x - ' + n + 'a)\\left(3' + m + 'x + (2 - ' + (m * n) + ')a\\right)' },
      { lead: 'Put $x = ' + x0 + '$. This gives a quadratic in $a$.', tex: 'g(a) = ' + A + 'a^{2}' + signedNum(B) + 'a' + signedNum(C) },
      { lead: 'Complete the square in $a$. The squared term is at least zero.', tex: 'g(a) = ' + A + '\\left(a' + plusTerm(rat(B, 2 * A), '') + '\\right)^{2}' + plusTerm(min, '') },
      { lead: 'So the least possible gradient is the constant term.', tex: 'g_{\\min} = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 2. 2016 Paper 1 Q16: simultaneous logarithmic equations ---------- */
function tLogSimul(r) {
  let A = 2, B = 3, C = 3;
  for (let tries = 0; tries < 400; tries++) {
    const a = r.int(2, 5), b = r.int(1, 4), c = r.int(2, 4);
    const D = a * (a * c * c - 4 * b);
    if (D <= 0) continue;
    if (sqrtParts(D).s === 1) continue;
    const sq = Math.sqrt(D);
    const x1 = (a * c - sq) / 2, x2 = (a * c + sq) / 2;
    const y1 = c * x1 + 1 - b, y2 = c * x2 + 1 - b;
    if (x1 > 0 && y1 > 1 && x2 > 0 && y2 > 1) { A = a; B = b; C = c; break; }
  }
  const AC = A * C;
  const D = A * (A * C * C - 4 * B);
  const sp = sqrtParts(D);
  const p = rat(A * C * C - 2 * B + 2, 2);
  const q = rat(C * sp.f, 2);
  const pair = (pp, qq) => ratStr(pp) + ' \\pm ' + coefSurd(qq, sp.s);
  const correct = pair(p, q);
  const wrongs = fourWrongs(correct, [
    pair(p, rat(q.n + q.d, q.d)),
    pair(rat(p.n + p.d, p.d), q),
    pair(rat(p.n - p.d, p.d), q),
    pair(p, rat(q.n, q.d * 2)),
    pair(p, rat(q.n * 2, q.d)),
  ]);
  return {
    prompt: 'Solve the simultaneous equations $\\log_{10} ' + A + ' + \\log_{10}(y - 1) = 2\\log_{10} x$ and $\\log_{10}(y + ' + B + ' - ' + C + 'x) = 0$. The possible values of $y$ are',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Use $\\log a + \\log b = \\log(ab)$ and $k\\log x = \\log(x^{k})$ to remove the logarithms from the first equation.' },
      { text: 'The second equation gives $y + ' + B + ' - ' + C + 'x = 1$. Substitute that expression for $y$ into $' + A + '(y - 1) = x^{2}$.' },
    ],
    steps: [
      { lead: 'Remove the logarithms from the first equation.', tex: '\\log_{10}(' + A + '(y - 1)) = \\log_{10}(x^{2}) \\Rightarrow x^{2} = ' + A + '(y - 1)' },
      { lead: 'Use the second equation.', tex: 'y + ' + B + ' - ' + C + 'x = 1 \\Rightarrow y = ' + C + 'x' + signedNum(1 - B) },
      { lead: 'Substitute into the quadratic.', tex: 'x^{2} = ' + A + '(' + C + 'x - ' + B + ') \\Rightarrow x^{2} - ' + AC + 'x + ' + (A * B) + ' = 0' },
      { lead: 'Solve the quadratic, then use $y = ' + C + 'x' + signedNum(1 - B) + '$. Both values satisfy $x > 0$ and $y > 1$.', tex: 'y = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 3. 2016 Paper 1 Q20: shortest path on a pyramid ---------- */
function tPyramid(r) {
  const L = r.pick([12, 16, 20, 24, 28, 32]);
  const half = L / 2;
  const correct = surd(half, 7);
  const wrongs = fourWrongs(correct, [
    surd(L / 4, 7),
    surd(half, 3),
    surd(half, 5),
    surd(L, 7),
    surd(L / 2, 3),
  ]);
  const Ltex = String(L);
  return {
    prompt: 'A square-based pyramid has base $PQRS$ (with the letters in order round the square) and vertex $O$. All the edges of the pyramid have length $' + Ltex + '$ metres. Find the shortest distance, in metres, along the outer surface of the pyramid from $P$ to the midpoint of $OR$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Unfold the two triangular faces that the shortest path crosses: face $OPQ$ and face $OQR$ share the edge $OQ$.' },
      { text: 'In the unfolded net, both triangles are equilateral with side $' + Ltex + '$. Put $O$ at the origin and $Q$ at $(' + Ltex + ', 0)$.' },
      { text: '$P$ unfolds to $\\left(\\frac{' + Ltex + '}{2}, -\\frac{' + Ltex + '\\sqrt{3}}{2}\\right)$ and $R$ to $\\left(\\frac{' + Ltex + '}{2}, \\frac{' + Ltex + '\\sqrt{3}}{2}\\right)$. The midpoint $M$ of $OR$ is $\\left(\\frac{' + Ltex + '}{4}, \\frac{' + Ltex + '\\sqrt{3}}{4}\\right)$.' },
    ],
    steps: [
      { lead: 'Each triangular face has all three sides equal, so it is equilateral. Unfold faces $OPQ$ and $OQR$ about their common edge $OQ$.', tex: 'O(0, 0), \\quad Q(' + Ltex + ', 0), \\quad P\\left(\\frac{' + Ltex + '}{2}, -\\frac{' + Ltex + '\\sqrt{3}}{2}\\right), \\quad R\\left(\\frac{' + Ltex + '}{2}, \\frac{' + Ltex + '\\sqrt{3}}{2}\\right)' },
      { lead: 'Find the midpoint $M$ of $OR$.', tex: 'M = \\left(\\frac{' + Ltex + '}{4}, \\frac{' + Ltex + '\\sqrt{3}}{4}\\right)' },
      { lead: 'Find the distance $PM$ in the net.', tex: 'PM^{2} = \\left(\\frac{' + Ltex + '}{4}\\right)^{2} + \\left(\\frac{3' + Ltex + '\\sqrt{3}}{4}\\right)^{2} = \\frac{7' + Ltex + '^{2}}{4}' },
      { lead: 'Take the positive square root. Other routes on the surface are longer.', tex: 'PM = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 4. 2016 Paper 2 Q13: first error in a divisibility proof ---------- */
function tDivProof(r) {
  const variants = [
    {
      lines: [
        'The statement is equivalent to "if $a$ does not divide $b$ and $a$ does not divide $c$ then $a$ does not divide $bc$".',
        'Suppose $a$ does not divide $b$ and $a$ does not divide $c$. Then the remainder when dividing $b$ by $a$ is $r$, where $0 < r < a$, and the remainder when dividing $c$ by $a$ is $s$, where $0 < s < a$.',
        'So $b = ax + r$ and $c = ay + s$ for some integers $x$ and $y$.',
        'Thus $bc = a(axy + xs + yr) + rs$.',
        'So the remainder when dividing $bc$ by $a$ is $rs$.',
        'Since $r > 0$ and $s > 0$, it follows that $rs > 0$.',
        'Hence $a$ does not divide $bc$.',
      ],
      err: 5,
      example: (r) => { const a = r.int(6, 15); let rr = r.int(2, a - 1), s = rr; for (let k = 0; k < 30 && rr * s < a; k++) s = r.int(2, a - 1); return { a: a, x: rr, y: s }; },
      formula: (e) => 'rs = ' + (e.x * e.y) + ' > ' + e.a,
    },
    {
      lines: [
        'The statement is equivalent to "if $a$ does not divide $b$ and $a$ does not divide $c$ then $a$ does not divide $b + c$".',
        'Suppose $a$ does not divide $b$ and $a$ does not divide $c$. Write $b = ax + r$ and $c = ay + s$ with $0 < r < a$ and $0 < s < a$.',
        'Then $b + c = a(x + y) + (r + s)$.',
        'So the remainder when dividing $b + c$ by $a$ is $r + s$.',
        'Since $r > 0$ and $s > 0$, we have $r + s > 0$, so $a$ does not divide $b + c$.',
      ],
      err: 4,
      example: (r) => { const a = r.int(6, 15); let rr = r.int(2, a - 1), s = rr; for (let k = 0; k < 30 && rr + s < a; k++) s = r.int(2, a - 1); return { a: a, x: rr, y: s }; },
      formula: (e) => 'r + s = ' + (e.x + e.y) + ' > ' + e.a,
    },
    {
      lines: [
        'The statement is equivalent to "if $a$ divides $b^{2}$ then $a$ divides $b$".',
        'Suppose $a$ divides $b^{2}$. Write $b = ax + r$ with $0 < r < a$.',
        'Then $b^{2} = a(ax^{2} + 2xr) + r^{2}$.',
        'So the remainder when dividing $b^{2}$ by $a$ is $r^{2}$.',
        'Since $r > 0$, we have $r^{2} > 0$, so $a$ does not divide $b^{2}$.',
      ],
      err: 4,
      example: (r) => { const a = r.int(6, 15); let rr = r.int(2, a - 1), s = rr; for (let k = 0; k < 30 && rr * s < a; k++) s = r.int(2, a - 1); return { a: a, x: rr, y: s }; },
      formula: (e) => 'r^{2} = ' + (e.x * e.x) + ' > ' + e.a,
    },
  ];
  const v = r.pick(variants);
  const ex = v.example(r);
  const n = v.lines.length;
  const prompt = 'Here $a$, $b$ and $c$ are positive integers. The working below is an attempted proof of a false statement.\n' +
    v.lines.map((ln, i) => '(' + (i + 1) + ') ' + ln).join('\n') +
    '\nWhich line contains the first error in this proof?';
  const correct = '\\text{Line (' + v.err + ')}';
  const cand = [];
  for (let i = 1; i <= n; i++) if (i !== v.err) cand.push('\\text{Line (' + i + ')}');
  cand.push('\\text{There is no error}');
  const wrongs = fourWrongs(correct, cand);
  return {
    prompt: prompt,
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Check each line against the definitions. A remainder when dividing by $a$ must be a whole number from $0$ to $a - 1$.' },
      { text: 'For $a = ' + ex.a + '$, $r = ' + ex.x + '$, $s = ' + ex.y + '$, the claimed remainder is ' + v.formula(ex) + ', which is not a valid remainder. So the line that claims this remainder is wrong.' },
    ],
    steps: [
      { lead: 'All lines before Line (' + v.err + ') use valid algebra and definitions. Line (' + v.err + ') claims that a certain expression is the remainder.', tex: '0 < \\text{remainder} < ' + ex.a + ' \\text{ is required}' },
      { lead: 'But the claimed remainder can be at least $a$. For example, take $a = ' + ex.a + '$, $r = ' + ex.x + '$, $s = ' + ex.y + '$.', tex: v.formula(ex) },
      { lead: 'So Line (' + v.err + ') is the first error, and the later steps depend on it.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 5. 2016 Paper 2 Q20: ratio of interior angles of regular polygons ---------- */
function tPolygonRatio(r) {
  const ratios = [[2, 3], [3, 4], [4, 5], [3, 5], [5, 6], [2, 5], [3, 7], [5, 8], [4, 7]];
  let p = 3, q = 4, count = 0;
  for (let tries = 0; tries < 200; tries++) {
    const pq = r.pick(ratios); p = pq[0]; q = pq[1];
    let c = 0;
    for (let n = 3; 2 * q - (q - p) * n > 0; n++) {
      const den = 2 * q - (q - p) * n;
      const num = 2 * p * n;
      if (num % den === 0 && num / den > 2) c++;
    }
    if (c > 0) { count = c; break; }
  }
  const correct = String(count);
  const wrongs = fourWrongs(correct, ['0', '1', '2', '3', '4', '5', String(count + 1), String(Math.max(0, count - 1))]);
  return {
    prompt: 'Two regular polygons have $n$ sides and $m$ sides. Each interior angle of the $n$-sided polygon is $\\frac{' + p + '}{' + q + '}$ of each interior angle of the $m$-sided polygon. How many pairs $(n, m)$ of integers greater than $2$ satisfy this condition?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The interior angle of a regular $n$-sided polygon is $180^\\circ - \\frac{360^\\circ}{n}$.' },
      { text: 'Write the condition as $1 - \\frac{2}{n} = \\frac{' + p + '}{' + q + '}\\left(1 - \\frac{2}{m}\\right)$ and rearrange.' },
      { text: 'You can solve for $m$ in terms of $n$: $m = \\frac{' + (2 * p) + 'n}{' + (2 * q) + ' - ' + (q - p) + 'n}$. The denominator must be positive, which limits $n$.' },
    ],
    steps: [
      { lead: 'Write each interior angle as a fraction of $180^\\circ$.', tex: '1 - \\frac{2}{n} = \\frac{' + p + '}{' + q + '}\\left(1 - \\frac{2}{m}\\right)' },
      { lead: 'Multiply by $' + q + 'nm$ and rearrange.', tex: 'qmn - 2qm = pmn - 2pn \\Rightarrow (' + (q - p) + 'n - ' + (2 * q) + ')m = -' + (2 * p) + 'n' },
      { lead: 'Make $m$ the subject. Since $m > 0$, the denominator $' + (2 * q) + ' - ' + (q - p) + 'n$ must be positive, so only small $n$ need checking.', tex: 'm = \\frac{' + (2 * p) + 'n}{' + (2 * q) + ' - ' + (q - p) + 'n}' },
      { lead: 'Check each integer $n > 2$ that makes the denominator positive and keeps $m > 2$ an integer. The number of valid pairs is the count.', tex: '\\text{Number of pairs} = ' + correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 6. 2017 Paper 1 Q17: sum of a function defined by an integral ---------- */
function tIntegralSum(r) {
  const T = r.pick([50, 80, 100, 120, 150, 180, 200, 250, 300, 400, 500, 600, 800]);
  let n = 1;
  while (n * (n + 1) <= 4 * T) n++;
  const correct = String(n);
  const wrongs = fourWrongs(correct, [String(n - 1), String(n + 1), String(n - 2), String(n + 2), String(Math.floor(n / 2))]);
  return {
    prompt: 'The functions $F(n)$ and $G(n)$ are defined for positive integers $n$ by $F(n) = \\frac{1}{n}\\int_{0}^{n}(n - x)\\,dx$ and $G(n) = \\sum_{r=1}^{n}F(r)$. What is the smallest positive integer $n$ such that $G(n) > ' + T + '$?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: '$\\int_{0}^{n}(n - x)\\,dx$ is the area of a triangle with base $n$ and height $n$. Evaluate it first.' },
      { text: 'This gives $F(n) = \\frac{n}{2}$. Then sum $\\frac{r}{2}$ from $r = 1$ to $n$.' },
      { text: 'Use $\\sum_{r=1}^{n} r = \\frac{n(n + 1)}{2}$, so $G(n) = \\frac{n(n + 1)}{4}$. Solve $n(n + 1) > ' + (4 * T) + '$.' },
    ],
    steps: [
      { lead: 'Evaluate the integral.', tex: '\\int_{0}^{n}(n - x)\\,dx = \\left[nx - \\frac{x^{2}}{2}\\right]_{0}^{n} = \\frac{n^{2}}{2}, \\quad F(n) = \\frac{1}{n}\\cdot\\frac{n^{2}}{2} = \\frac{n}{2}' },
      { lead: 'Sum the arithmetic series.', tex: 'G(n) = \\frac{1}{2}\\cdot\\frac{n(n + 1)}{2} = \\frac{n(n + 1)}{4}' },
      { lead: 'Solve $G(n) > ' + T + '$, that is $n(n + 1) > ' + (4 * T) + '$. Check integers near the positive root.', tex: 'G(' + (n - 1) + ') = ' + ((n - 1) * n / 4) + ' \\le ' + T + ', \\quad G(' + n + ') = ' + (n * (n + 1) / 4) + ' > ' + T },
      { lead: 'So the smallest such positive integer is $' + n + '$.', tex: 'n = ' + n },
    ],
    difficulty: 5,
  };
}

/* ---------- 7. 2017 Paper 2 Q5: which statements have a given number as a counterexample ---------- */
function stmtLabel(flags) {
  const on = [flags[0] ? '1' : '', flags[1] ? '2' : '', flags[2] ? '3' : ''].filter(Boolean);
  if (!on.length) return 'None of the statements';
  if (on.length === 1) return 'Statement ' + on[0] + ' only';
  return 'Statements ' + on.slice(0, -1).join(', ') + ' and ' + on[on.length - 1] + ' only';
}
function tPrimeCounter(r) {
  const p = r.pick([3, 5, 7, 11, 13]);
  const base = 10 * p * p;
  const comp = [base + 1, base - 1].filter(v => !isPrime(v));
  const N = r.pick(comp);
  const s2s = [
    { text: 'Every prime greater than $5$ has the form $6n + 1$ for some integer $n$.', ce: (x) => isPrime(x) && x > 5 && (x - 1) % 6 !== 0 },
    { text: 'Every integer of the form $6n + 1$ is prime.', ce: (x) => (x - 1) % 6 === 0 && !isPrime(x) },
    { text: 'Every odd composite number is a multiple of $3$.', ce: (x) => x % 2 === 1 && !isPrime(x) && x % 3 !== 0 },
  ];
  const s2 = r.pick(s2s);
  const s3 = { text: 'No multiple of $7$ greater than $7$ is prime.', ce: (x) => isPrime(x) && x > 7 && x % 7 === 0 };
  const flags = [true, s2.ce(N), s3.ce(N)];
  const correct = '\\text{' + stmtLabel(flags) + '}';
  const wrongs = wrongLabels(correct, STMT_SUBSETS.map(s => '\\text{' + s + '}'));
  return {
    prompt: 'Three statements are made below. For which of them is $' + N + '$ a counterexample?\nStatement 1: If $p$ is an odd prime, then $10p^{2} + 1$ and $10p^{2} - 1$ are both prime.\nStatement 2: ' + s2.text + '\nStatement 3: ' + s3.text,
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'A counterexample to a statement must make the statement false: its condition must be true while its conclusion is false.' },
      { text: 'Take $p = ' + p + '$: then $10p^{2} + 1 = ' + (base + 1) + '$ and $10p^{2} - 1 = ' + (base - 1) + '$. One of these is $' + N + '$, which is composite.' },
      { text: 'Check whether $' + N + '$ satisfies the conditions of Statements 2 and 3. Remember that a counterexample has to satisfy the condition as well.' },
    ],
    steps: [
      { lead: 'For Statement 1 use $p = ' + p + '$. This is an odd prime, but one of the two numbers is composite, so Statement 1 is refuted.', tex: p + ' \\Rightarrow 10(' + p + ')^{2} \\pm 1 = ' + (base + 1) + ', ' + (base - 1) + ' \\quad (N = ' + N + ')' },
      { lead: 'Check Statement 2 for $N = ' + N + '$.', tex: (s2.ce(N) ? '\\text{' + N + ' refutes Statement 2}' : '\\text{' + N + ' does not refute Statement 2}') },
      { lead: 'Check Statement 3 for $N = ' + N + '$. A multiple of $7$ greater than $7$ is composite, so it supports Statement 3 rather than refuting it.', tex: (s3.ce(N) ? '\\text{refutes}' : '\\text{does not refute}') },
      { lead: 'Put the results together.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 8. 2017 Paper 2 Q9: first error in a proof about cubes ---------- */
function tCubeProof(r) {
  const varsList = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r'], ['u', 'v', 'w']];
  const v = r.pick(varsList);
  const [x, y, z] = v;
  const layout = r.pick(['A', 'B']);
  let lines, err;
  if (layout === 'A') {
    lines = [
      'Suppose there are positive integers $' + x + '$, $' + y + '$ and $' + z + '$ with $' + x + '^{3} + ' + y + '^{3} = ' + z + '^{3}$. We have $' + x + '^{3} = ' + z + '^{3} - ' + y + '^{3}$.',
      'Hence $' + x + '^{3} = (' + z + ' - ' + y + ')(' + z + '^{2} + ' + z + y + ' + ' + y + '^{2})$, using the difference of two cubes.',
      'It follows that $' + x + ' = ' + z + ' - ' + y + '$ and $' + x + '^{2} = ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$, since $' + x + ' \\le ' + x + '^{2}$ and $' + z + ' - ' + y + ' \\le ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$.',
      'Eliminating $' + x + '$ gives $(' + z + ' - ' + y + ')^{2} = ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$.',
    ];
    err = 3;
  } else {
    lines = [
      'Suppose, for contradiction, that there are positive integers $' + x + '$, $' + y + '$ and $' + z + '$ with $' + x + '^{3} + ' + y + '^{3} = ' + z + '^{3}$.',
      'We have $' + x + '^{3} = ' + z + '^{3} - ' + y + '^{3}$.',
      'Hence $' + x + '^{3} = (' + z + ' - ' + y + ')(' + z + '^{2} + ' + z + y + ' + ' + y + '^{2})$, using the difference of two cubes.',
      'It follows that $' + x + ' = ' + z + ' - ' + y + '$ and $' + x + '^{2} = ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$, since $' + x + ' \\le ' + x + '^{2}$ and $' + z + ' - ' + y + ' \\le ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$.',
      'Eliminating $' + x + '$ gives $(' + z + ' - ' + y + ')^{2} = ' + z + '^{2} + ' + z + y + ' + ' + y + '^{2}$, a contradiction.',
    ];
    err = 4;
  }
  const roman = ['I', 'II', 'III', 'IV', 'V'];
  const prompt = 'An attempt is made to prove the theorem that $' + x + '^{3} + ' + y + '^{3} = ' + z + '^{3}$ has no solutions with $' + x + '$, $' + y + '$ and $' + z + '$ positive integers.\n' +
    lines.map((ln, i) => '(' + roman[i] + ') ' + ln).join('\n') +
    '\nWhich line is the first error in the proof?';
  const correct = '\\text{Line (' + roman[err - 1] + ')}';
  const cand = [];
  for (let i = 1; i <= lines.length; i++) if (i !== err) cand.push('\\text{Line (' + roman[i - 1] + ')}');
  cand.push('\\text{There is no error}');
  const wrongs = fourWrongs(correct, cand);
  return {
    prompt: prompt,
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The lines before the error only use the difference of two cubes, so they are correct.' },
      { text: 'One line goes from a product equal to a cube to the claim that each factor is the matching power. Does $XY = Z^{3}$ force $X = Z$ and $Y = Z^{2}$?' },
      { text: 'The factors need not be coprime, and their sizes give no such conclusion. This is the first invalid step.' },
    ],
    steps: [
      { lead: 'The factorisation of the difference of cubes is correct.', tex: x + '^{3} = (' + z + ' - ' + y + ')(' + z + '^{2} + ' + z + y + ' + ' + y + '^{2})' },
      { lead: 'The error is the claim that each factor matches $' + x + '$ and $' + x + '^{2}$. The inequalities do not justify splitting the product this way: the factors need not be coprime.', tex: 'XY = ' + x + '^{3} \\not\\Rightarrow X = ' + x + ', \\; Y = ' + x + '^{2}' },
      { lead: 'So every later line depends on an invalid step.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 9. 2017 Paper 2 Q18: error in solving an exponential inequality ---------- */
function tLogIneqError(r) {
  const c = r.pick([2, 3, 4, 5]);
  let p = 2, q = 3, m = 4, B = 6;
  for (let tries = 0; tries < 400; tries++) {
    const pp = r.int(2, 5), qq = r.int(2, 6), mm = r.int(2, 8);
    if ((qq * mm) % pp !== 0) continue;
    const bb = (qq * mm) / pp;
    if (bb < 3) continue;
    p = pp; q = qq; m = mm; B = bb; break;
  }
  const type = r.pick(['I', 'II', 'III', 'IV']);
  const expr1 = '\\left(\\frac{1}{' + c + '}\\right)^{' + p + 'n}';
  const expr2 = '\\left(\\frac{1}{' + c + '}\\right)^{' + (q * m) + '}';
  const powL = '\\left(\\frac{1}{' + c + '}\\right)^{' + p + 'n}';
  const powR = '\\left(\\frac{1}{' + c + '}\\right)^{' + (q * m) + '}';
  let intro, stepsLines;
  if (type === 'II') {
    intro = 'A student solves the inequality $' + c + '^{' + p + 'n} < ' + c + '^{' + (q * m) + '}$ for positive integers $n$:';
    stepsLines = [
      '(I) Take logarithms to base $' + c + '$ of both sides: $\\log_{' + c + '} ' + c + '^{' + p + 'n} < \\log_{' + c + '} ' + c + '^{' + (q * m) + '}$.',
      '(II) So $' + p + 'n > ' + (q * m) + '$.',
      '(III) Thus $n > ' + B + '$.',
      '(IV) Since $n$ is a positive integer, $n \\ge ' + (B + 1) + '$.',
    ];
  } else {
    intro = 'A student solves the inequality $' + powL + ' < ' + powR + '$ for positive integers $n$:';
    let logLine;
    if (type === 'I') {
      logLine = '(I) Take logarithms to base $\\frac{1}{' + c + '}$ of both sides: $\\log_{1/' + c + '}\\left(\\frac{1}{' + c + '}\\right)^{' + p + 'n} < \\log_{1/' + c + '}\\left(\\frac{1}{' + c + '}\\right)^{' + (q * m) + '}$.';
    } else {
      logLine = '(I) Take logarithms to base $\\frac{1}{' + c + '}$ of both sides and reverse the sign, because the base is less than $1$: $' + p + 'n > ' + (q * m) + '$.';
    }
    if (type === 'I') {
      stepsLines = [logLine, '(II) So $' + p + 'n < ' + (q * m) + '$.', '(III) Thus $n < ' + B + '$.', '(IV) Since $n$ is a positive integer, $1 \\le n \\le ' + (B - 1) + '$.'];
    } else if (type === 'III') {
      stepsLines = [logLine, '(II) So $' + p + 'n > ' + (q * m) + '$.', '(III) Thus $n < ' + B + '$.', '(IV) Since $n$ is a positive integer, $1 \\le n \\le ' + (B - 1) + '$.'];
    } else {
      stepsLines = [logLine, '(II) So $' + p + 'n > ' + (q * m) + '$.', '(III) Thus $n > ' + B + '$.', '(IV) Since $n$ is a positive integer, $1 \\le n \\le ' + B + '$.'];
    }
  }
  const optTexts = {
    valid: 'The argument is valid and each step is valid',
    I: 'The argument is invalid because Step (I) is invalid, but each later step is a valid deduction',
    II: 'The argument is invalid because Step (II) is invalid, but each later step is a valid deduction',
    III: 'The argument is invalid because Step (III) is invalid, but each later step is a valid deduction',
    IV: 'The argument is invalid because Step (IV) is invalid',
  };
  const correct = '\\text{' + optTexts[type] + '}';
  const wrongs = fourWrongs(correct, ['valid', 'I', 'II', 'III', 'IV'].filter(k => k !== type).map(k => '\\text{' + optTexts[k] + '}'));
  return {
    prompt: intro + '\n' + stepsLines.join('\n') + '\nWhich statement about the argument is correct?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Taking logarithms of both sides of an inequality is only safe when the base is greater than $1$. For a base less than $1$, the inequality sign reverses.' },
      { text: 'Check the direction of the inequality at each line, then check whether each later line follows from the line before it.' },
      { text: 'The correct solution of the original inequality is $n ' + (type === 'II' ? '<' : '>') + ' ' + B + '. Compare this with the student\'s final range.' },
    ],
    steps: [
      { lead: 'Check the first line. For base $\\frac{1}{' + c + '} < 1$ the logarithm is decreasing, so the inequality sign must reverse; for base $' + c + ' > 1$ it stays the same.', tex: type === 'II' ? c + '^{' + p + 'n} < ' + c + '^{' + (q * m) + '} \\iff ' + p + 'n < ' + (q * m) : powL + ' < ' + powR + ' \\iff ' + p + 'n > ' + (q * m) },
      { lead: 'Now check the later lines as deductions from the line before them. ' + (type === 'I' ? 'After the faulty Step (I), the steps $' + p + 'n < ' + (q * m) + ' \\Rightarrow n < ' + B + '$ and the integer range are valid.' : type === 'II' ? 'Step (I) is valid; Step (II) reverses the sign without reason, and the later steps are valid from that wrong line.' : type === 'III' ? 'Steps (I) and (II) are valid; Step (III) reverses the sign without reason, and Step (IV) is valid from that wrong line.' : 'Steps (I)-(III) are valid; Step (IV) gives the wrong integer range for $n > ' + B + '$.'), tex: 'n ' + (type === 'II' ? '<' : '>') + ' ' + B },
      { lead: 'So the first invalid step is Step (' + type + ') (or the argument is valid when no step is invalid).', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 10. 2017 Paper 2 Q19: sufficient condition for exactly one real root ---------- */
function tCubicOneRoot(r) {
  const k = r.pick([1, 2, 3]);
  const c = 4 * k * k * k;
  const correct = '|a| > ' + c;
  const wrongs = fourWrongs(correct, ['a \\ge 0', 'a \\ge ' + c, 'a > 0', '-' + c + ' < a < ' + c, '|a| \\ge ' + c, '|a| < ' + c]);
  return {
    prompt: 'The function $f$ is defined by $f(x) = x^{3} - ' + (3 * k) + 'x^{2} + a$ for real $x$, where $a$ is a real constant. Which one of the following is a sufficient condition for the equation $f(x) = 0$ to have exactly one real root?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Find the stationary points: $f^{\\prime}(x) = 3x^{2} - ' + (6 * k) + 'x = 3x(x - ' + (2 * k) + ')$.' },
      { text: 'The local maximum is at $x = 0$ with value $a$. Find the local minimum at $x = ' + (2 * k) + '$.' },
      { text: 'A cubic with two stationary points has exactly one real root when both stationary values have the same sign. When are they both positive or both negative?' },
    ],
    steps: [
      { lead: 'Differentiate and find the stationary points.', tex: 'f^{\\prime}(x) = 3x^{2} - ' + (6 * k) + 'x = 3x(x - ' + (2 * k) + '), \\quad x = 0 \\text{ or } x = ' + (2 * k) },
      { lead: 'Find the stationary values.', tex: 'f(0) = a, \\quad f(' + (2 * k) + ') = a - ' + c },
      { lead: 'There is exactly one real root when both stationary values are positive or both are negative.', tex: 'a - ' + c + ' > 0 \\text{ or } a < 0' },
      { lead: 'If $|a| > ' + c + '$, then either $a > ' + c + '$ or $a < -' + c + '$. In both cases $f$ has exactly one real root. At $a = ' + c + '$ there is a repeated root, so the weak inequality is not sufficient.', tex: '|a| > ' + c + ' \\Rightarrow \\text{exactly one real root}' },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 11. 2017 Paper 2 Q20: permutations and zero-match clues ---------- */
function permute(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    permute(rest).forEach(p => out.push([arr[i]].concat(p)));
  }
  return out;
}
function matchCount(a, b) { let c = 0; for (let i = 0; i < a.length; i++) if (a[i] === b[i]) c++; return c; }
function tPassword(r) {
  let n = 5, attempts = ['abcde', 'cdbea', 'eadbc'], count = 4, letters = ['a', 'b', 'c', 'd', 'e'];
  for (let tries = 0; tries < 120; tries++) {
    const nn = r.pick([4, 5]);
    const ls = ['a', 'b', 'c', 'd', 'e'].slice(0, nn);
    const all = permute(ls).map(a => a.join(''));
    const att = r.shuffle(all).slice(0, r.int(2, Math.min(3, all.length - 1)));
    const cands = all.filter(w => att.every(a => matchCount(w, a) === 0));
    if (cands.length >= 2 && cands.length <= 12) { n = nn; letters = ls; attempts = att; count = cands.length; break; }
  }
  const correct = String(count);
  const wrongs = fourWrongs(correct, [String(count + 1), String(Math.max(0, count - 1)), String(count + 2), String(count * 2), String(Math.max(1, count - 2))]);
  const allowed = [];
  for (let i = 0; i < n; i++) {
    const bad = attempts.map(a => a[i]);
    allowed.push(letters.filter(ch => bad.indexOf(ch) === -1).join(', '));
  }
  return {
    prompt: 'A password is a permutation of the letters $' + letters.join(', ') + '$. When you try a password, you are told only how many letters are in the correct position. Your attempts $' + attempts.join('$ , $') + '$ each give zero correct positions. How many possible passwords remain?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Use each zero result to rule out letters position by position. For example, in position 1 the letters tried there cannot be the password letter.' },
      { text: 'List the letters still allowed in each position. Here they are: ' + allowed.map((s, i) => 'position ' + (i + 1) + ': ' + s).join('; ') + '.' },
      { text: 'Count the permutations that use each allowed letter once and respect every position list.' },
    ],
    steps: [
      { lead: 'Rule out letters in each position using the zero scores.', tex: allowed.map((s, i) => (i + 1) + ': ' + s).join(' \\quad ') },
      { lead: 'List and count the permutations that fit all the position lists.', tex: '\\text{Number of possible passwords} = ' + correct },
      { lead: 'So this many passwords remain possible.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 12. 2018 Paper 1 Q16: nearest stationary point to the origin ---------- */
function tStationaryDistance(r) {
  const c = r.pick([1, 2, 3, 4, 5]);
  const D = 4 * c - 2;
  const sp = sqrtParts(D);
  const correct = surd(sp.f, sp.s);
  const wrongs = fourWrongs(correct, ['0', String(c), surd(1, c), surd(sp.f, sp.s + 1), String(2 * c)]);
  return {
    prompt: 'The curve $C$ has equation $y = x^{2} + bx + ' + c + '$, where $b \\ge 0$. Find the value of $b$ that minimises the distance between the origin and the stationary point of the curve $C$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Find the stationary point first: solve $\\frac{dy}{dx} = 2x + b = 0$, then substitute back to get $y$.' },
      { text: 'The stationary point is $\\left(-\\frac{b}{2}, ' + c + ' - \\frac{b^{2}}{4}\\right)$. Its squared distance from the origin is $\\frac{b^{2}}{4} + \\left(' + c + ' - \\frac{b^{2}}{4}\\right)^{2}$.' },
      { text: 'Put $u = \\frac{b^{2}}{4} \\ge 0$. Then the squared distance is $u^{2} + (1 - ' + (2 * c) + ')u + ' + (c * c) + '$. Complete the square to find the best $u$.' },
    ],
    steps: [
      { lead: 'Find the stationary point.', tex: '\\frac{dy}{dx} = 2x + b = 0 \\Rightarrow x = -\\frac{b}{2}, \\quad y = ' + c + ' - \\frac{b^{2}}{4}' },
      { lead: 'Write the squared distance from the origin and put $u = \\frac{b^{2}}{4}$.', tex: 'D^{2} = u + (' + c + ' - u)^{2} = u^{2} + ' + (1 - 2 * c) + 'u + ' + (c * c) },
      { lead: 'Complete the square in $u$. This is smallest when $u = ' + fracTex(2 * c - 1, 2) + '$.', tex: 'u = \\frac{b^{2}}{4} = ' + fracTex(2 * c - 1, 2) + ' \\Rightarrow b^{2} = ' + D },
      { lead: 'Since $b \\ge 0$, take the positive square root.', tex: 'b = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 13. 2018 Paper 1 Q20: sum of squares of sines ---------- */
function tSinSquares(r) {
  const d = r.pick([1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45]);
  const n = 90 / d;
  const correct = String((n + 1) / 2);
  const wrongs = fourWrongs(correct, [String(n / 2), String(n), String((n + 2) / 2), String((n - 1) / 2), String(n + 1)]);
  return {
    prompt: 'Find the value of $\\sin^{2} 0^\\circ + \\sin^{2} ' + d + '^\\circ + \\sin^{2} ' + (2 * d) + '^\\circ + \\cdots + \\sin^{2} 90^\\circ$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Pair the term for angle $k^\\circ$ with the term for angle $(90 - k)^\\circ$.' },
      { text: 'Since $\\sin(90^\\circ - k^\\circ) = \\cos k^\\circ$, each pair adds to $\\sin^{2} k^\\circ + \\cos^{2} k^\\circ = 1$.' },
      { text: 'The angles are multiples of $' + d + '^\\circ$ from $0^\\circ$ to $90^\\circ$. Count how many pairs form, and check whether an unpaired middle term $\\sin^{2} 45^\\circ$ remains.' },
    ],
    steps: [
      { lead: 'Pair each angle $k^\\circ$ with $90^\\circ - k^\\circ$.', tex: '\\sin^{2} k^\\circ + \\sin^{2}(90^\\circ - k^\\circ) = \\sin^{2} k^\\circ + \\cos^{2} k^\\circ = 1' },
      { lead: 'The step is $' + d + '^\\circ$, so there are $' + (n + 1) + '$ angles from $0^\\circ$ to $90^\\circ$ (including both ends). If a middle term at $45^\\circ$ is left over, add $\\frac{1}{2}$.', tex: '\\text{Number of terms} = ' + (n + 1) },
      { lead: 'Halve the number of terms for the pairs, and add $\\frac{1}{2}$ for a leftover middle term.', tex: '\\text{Sum} = \\frac{' + (n + 1) + '}{2} = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 14. 2018 Paper 2 Q8: changes that preserve a mountain profile ---------- */
function dyckPaths(n) {
  const out = [];
  (function rec(s, u, d) {
    if (u === n && d === n) { out.push(s); return; }
    if (u < n) rec(s + 'U', u + 1, d);
    if (d < u) rec(s + 'D', u, d + 1);
  })('', 0, 0);
  return out;
}
function validProfile(s) {
  if (s.length % 2 !== 0) return false;
  let u = 0, d = 0;
  for (let i = 0; i < s.length; i++) { if (s[i] === 'U') u++; else if (s[i] === 'D') d++; else return false; if (d > u) return false; }
  return u === d;
}
function tMountainProfile(r) {
  const ops = [
    { label: 'reverse the order of the steps', fn: (s) => s.split('').reverse().join('') },
    { label: 'swap each $U$ with $D$ and each $D$ with $U$', fn: (s) => s.replace(/[UD]/g, (c) => c === 'U' ? 'D' : 'U') },
    { label: 'add a $U$ at the start and a $D$ at the end', fn: (s) => 'U' + s + 'D' },
    { label: 'add a $U$ at the end and then a $D$ at the end', fn: (s) => s + 'UD' },
    { label: 'remove the first $U$ and the last $D$', fn: (s) => s.slice(1, -1) },
    { label: 'reverse the order of the steps and then swap $U$ with $D$', fn: (s) => s.split('').reverse().map((c) => c === 'U' ? 'D' : 'U').join('') },
    { label: 'add a $D$ at the start and a $U$ at the end', fn: (s) => 'D' + s + 'U' },
  ];
  const n = r.pick([2, 3]);
  const paths = dyckPaths(n);
  const chosen = r.shuffle(ops).slice(0, 3);
  const flags = chosen.map((op) => paths.every((p) => validProfile(op.fn(p))));
  const correct = '\\text{' + subsetLabel(flags) + '}';
  const wrongs = wrongLabels(correct, SUBSETS.map(x => '\\text{' + x + '}'));
  const labelList = ['I', 'II', 'III'];
  return {
    prompt: 'A mountain profile is a sequence of $2n$ steps, each either $U$ (up) or $D$ (down), such that no prefix has more $D$ steps than $U$ steps and the whole sequence has $n$ $U$ steps and $n$ $D$ steps. Consider three changes to a valid profile:\n' +
      chosen.map((op, i) => labelList[i] + ' ' + op.label + ';').join('\n') +
      '\nWhich changes always give a valid mountain profile?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Test each change on the simplest valid profiles, such as $UD$ and $UUDD$.' },
      { text: 'A valid profile must have equally many $U$ and $D$ steps, and adding a new prefix must never make the number of $D$ steps exceed the number of $U$ steps.' },
      { text: 'Check whether each change keeps the $U$/$D$ counts equal and keeps every prefix height at or above zero.' },
    ],
    steps: [
      { lead: 'List the changes and test each one on small valid profiles.', tex: chosen.map((op, i) => labelList[i] + ': \\text{' + op.label.replace(/\$/g, '') + '}').join(' \\quad ') },
      { lead: 'A change works for every profile only if it keeps the counts of $U$ and $D$ equal and never lets a prefix go below zero.', tex: '\\text{Valid changes: } ' + chosen.map((op, i) => flags[i] ? labelList[i] : '').filter(Boolean).join(', ') },
      { lead: 'So the changes that always work are:', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 15. 2018 Paper 2 Q12: negation of a quantified statement ---------- */
function tQuantifierNeg(r) {
  const A = r.int(1, 3), B = r.int(1, 3);
  const expr = 'N(Km + ' + A + ') - ' + B;
  const prime = expr + ' is prime.';
  const notPrime = expr + ' is not prime.';
  const correct = '\\text{There is a positive integer N such that for any positive integer K there is a positive integer m for which ' + prime + '}';
  const wrongs = fourWrongs(correct, [
    '\\text{For any positive integer N there is a positive integer K such that for any positive integer m, ' + notPrime + '}',
    '\\text{There is a positive integer N such that for any positive integer K there is a positive integer m for which ' + notPrime + '}',
    '\\text{There is a positive integer N such that for any positive integer K and any positive integer m, ' + prime + '}',
    '\\text{For any positive integer N there is a positive integer K such that for any positive integer m, ' + prime + '}',
    '\\text{There is a positive integer N and a positive integer K for which there is no positive integer m for which ' + prime + '}',
  ]);
  return {
    prompt: 'Consider the statement: "For any positive integer $N$ there is a positive integer $K$ such that, for any positive integer $m$, the number $' + expr + '$ is not prime." Which one of the following is the negation of this statement?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The statement has the form "for any $N$, there exists $K$, such that for any $m$, $P$". Negate one quantifier at a time, from the outside in.' },
      { text: '"For any $N$ ..." becomes "there exists $N$ such that ...". "There exists $K$ ..." becomes "for any $K$ ...". "For any $m$, $P$" becomes "there exists $m$ such that not $P$".' },
      { text: 'The inner statement is "$' + expr + '$ is not prime", so its negation is "$' + expr + '$ is prime".' },
    ],
    steps: [
      { lead: 'Write the quantifiers in order: $\\forall N\, \\exists K\, \\forall m\, P$, where $P$ is "$' + expr + '$ is not prime".', tex: '\\forall N\, \\exists K\, \\forall m\, P' },
      { lead: 'Negate the quantifiers in turn.', tex: '\\neg(\\forall N\, \\exists K\, \\forall m\, P) \\equiv \\exists N\, \\forall K\, \\exists m\, \\neg P' },
      { lead: 'Negate $P$: "is not prime" becomes "is prime".', tex: '\\neg P = \\text{"$' + expr + '$ is prime"}' },
      { lead: 'Read the result in words.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 16. 2018 Paper 2 Q16: medians of arithmetic sequences ---------- */
function medOk(terms) {
  const arr = terms.slice().sort((x, y) => x - y), n = arr.length;
  if (n % 2 === 1) return true;
  return (arr[n / 2 - 1] + arr[n / 2]) % 2 === 0;
}
function idxRange(lo, hi) { const out = []; for (let k = lo; k <= hi; k++) out.push(k); return out; }
function tAPMedian(r) {
  const n = r.pick([3, 4, 5, 6, 7]);
  const cands = [
    { text: 'the median of the first $n + 1$ terms is an integer', idx: idxRange(1, n + 1) },
    { text: 'the median of the first $n + 2$ terms is an integer', idx: idxRange(1, n + 2) },
    { text: 'the median of the first $2n$ terms is an integer', idx: idxRange(1, 2 * n) },
    { text: 'the median of the first $2n + 1$ terms is an integer', idx: idxRange(1, 2 * n + 1) },
    { text: 'the median of $x_2, x_4, x_6, \\dots, x_{2n}$ is an integer', idx: idxRange(1, n).map(k => 2 * k) },
    { text: 'the median of $x_1, x_3, x_5, \\dots, x_{2n-1}$ is an integer', idx: idxRange(1, n).map(k => 2 * k - 1) },
    { text: 'the median of $x_2, x_3, \\dots, x_{n+1}$ is an integer', idx: idxRange(2, n + 1) },
    { text: 'the median of the first $3n$ terms is an integer', idx: idxRange(1, 3 * n) },
  ];
  const medFor = (indices, d) => medOk(indices.map(k => (k - 1) * d));
  const flagsAll = cands.map(c => {
    let ok = true;
    for (let d = -6; d <= 6; d++) {
      if (d === 0) continue;
      if (!medFor(idxRange(1, n), d)) continue;
      if (!medFor(c.idx, d)) { ok = false; break; }
    }
    return ok;
  });
  let chosen = [0, 1, 2];
  for (let tries = 0; tries < 200; tries++) {
    const pickIdx = r.shuffle(cands.map((c, i) => i)).slice(0, 3);
    const fl = pickIdx.map(i => flagsAll[i]);
    if (!(fl[0] === fl[1] && fl[1] === fl[2])) { chosen = pickIdx; break; }
  }
  chosen = r.shuffle(chosen);
  const flags = chosen.map(i => flagsAll[i]);
  const correct = '\\text{' + subsetLabel(flags) + '}';
  const wrongs = wrongLabels(correct, SUBSETS.map(x => '\\text{' + x + '}'));
  return {
    prompt: 'The sequence $x_1, x_2, x_3, \\dots$ is an arithmetic sequence with integer terms. For the positive integer $n = ' + n + '$, the median of the first $n$ terms is an integer. Consider three statements:\nI ' + cands[chosen[0]].text + ';\nII ' + cands[chosen[1]].text + ';\nIII ' + cands[chosen[2]].text + '.\nWhich statements must be true?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Write the terms as $x_k = a + (k - 1)d$ with $a$ and $d$ integers. For an odd number of terms the median is the middle term, an integer.' },
      { text: 'For an even number of terms the median is the average of the two middle terms. It is an integer only when that average is a whole number.' },
      { text: 'Use the given fact for $n = ' + n + '$ to decide which differences $d$ are allowed. Then test each statement with an allowed $d$.' },
    ],
    steps: [
      { lead: 'Write $x_k = a + (k - 1)d$ with integer $a$ and $d$. Adding the integer $a$ does not change whether the median is an integer, so only $d$ matters.', tex: 'x_k = a + (k - 1)d, \\quad a, d \\in \\mathbb{Z}' },
      { lead: 'The premise for $n = ' + n + '$ restricts the allowed values of $d$. Check each statement for all such $d$.', tex: '\\text{Allowed } d: \\text{ integer values with median of first } ' + n + ' \\text{ terms an integer}' },
      { lead: 'Results for the three statements.', tex: '\\text{I: ' + (flags[0] ? 'always true' : 'not always true') + '},\\quad \\text{II: ' + (flags[1] ? 'always true' : 'not always true') + '},\\quad \\text{III: ' + (flags[2] ? 'always true' : 'not always true') + '}' },
      { lead: 'So the statements that must be true are:', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 17. 2018 Paper 2 Q18: convexity and the second derivative ---------- */
function tConvexity(r) {
  const concave = r.pick([false, true]);
  const sign = concave ? '\\le' : '\\ge';
  const correct = concave ? 'f\'\'(x) \\le 0 \\text{ for all real } x' : 'f\'\'(x) \\ge 0 \\text{ for all real } x';
  const wrongs = fourWrongs(correct, [
    concave ? 'f\'\'(x) < 0 \\text{ for all real } x' : 'f\'\'(x) > 0 \\text{ for all real } x',
    concave ? 'f\'\'(x) \\le 0 \\text{ for all } x > 0' : 'f\'\'(x) \\ge 0 \\text{ for all } x > 0',
    concave ? 'f\'(x) \\le 0 \\text{ for all real } x' : 'f\'(x) \\ge 0 \\text{ for all real } x',
    concave ? 'f\'\'(x) \\ge 0 \\text{ for all real } x' : 'f\'\'(x) \\le 0 \\text{ for all real } x',
  ]);
  return {
    prompt: 'A function $f$ has a second derivative $f\'\'(x)$ and satisfies $\\frac{f(a) + f(b)}{2} ' + sign + ' f\\left(\\frac{a + b}{2}\\right)$ for all real $a$ and $b$ with $a < b$. Which one of the following is a necessary condition for this inequality to hold for all such $a$ and $b$?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The inequality says that the midpoint of every chord lies on or above (or on or below) the graph. This is midpoint convexity or concavity.' },
      { text: 'For a twice-differentiable function, $f$ is convex when $f^{\\prime\\prime}(x) \\ge 0$ and concave when $f^{\\prime\\prime}(x) \\le 0$ on the whole interval.' },
      { text: 'If $f^{\\prime\\prime}$ has the opposite sign at some point, the graph bends the wrong way near that point, so a chord midpoint breaks the inequality.' },
    ],
    steps: [
      { lead: 'The condition is about the midpoint of every chord versus the graph. For a function with a second derivative, this holds for all real $a < b$ exactly when the graph has the matching curvature everywhere.', tex: '\\frac{f(a) + f(b)}{2} ' + sign + ' f\\left(\\frac{a + b}{2}\\right)' },
      { lead: 'Convexity means the slopes are non-decreasing, so $f^{\\prime\\prime}(x) \\ge 0$ for all real $x$. Concavity gives the opposite inequality.', tex: 'f \\text{ matching curvature} \\Rightarrow ' + correct },
      { lead: 'If $f^{\\prime\\prime}$ had the opposite sign at one point, the curve would bend the wrong way near it, so a chord there would break the inequality. Conditions with strict $>$ or a restricted domain are too strong to be necessary.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 18. 2018 Paper 2 Q20: range of a parameter for a surd equation ---------- */
function tSurdParam(r) {
  const k = r.pick([1, 1, 2]);
  const a = r.pick([1, 2, 3, 4, 6]);
  const T = fracTex(a, k * k);
  const kp = k === 1 ? 'p' : k + 'p';
  const correct = 'p = 0 \\text{ or } p \\ge ' + T;
  const wrongs = fourWrongs(correct, [
    'p \\ge 0',
    'p \\ge ' + T,
    '0 \\le p \\le ' + T,
    'p > 0',
    'p = 0 \\text{ or } p > ' + T,
  ]);
  return {
    prompt: 'The equation $\\sqrt{x + ' + a + 'p} + \\sqrt{x} = ' + kp + '$, where $p$ is a real constant, has at least one real solution for $x$. Which one of the following gives all possible values of $p$?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The left-hand side is a sum of two square roots, so it is non-negative. Hence $p \\ge 0$. Also check domain conditions: $x \\ge 0$ and $x + ' + a + 'p \\ge 0$.' },
      { text: 'Rearrange as $\\sqrt{x + ' + a + 'p} = ' + kp + ' - \\sqrt{x}$, then square both sides. Check carefully for $p = 0$ before dividing by $p$.' },
      { text: 'After squaring: $x + ' + a + 'p = ' + (k * k) + 'p^{2} - ' + (2 * k) + 'p\\sqrt{x} + x$. Simplify and solve for $\\sqrt{x}$.' },
    ],
    steps: [
      { lead: 'Since the left side is at least $0$, $p \\ge 0$. Check $p = 0$ directly: $2\\sqrt{x} = 0$ gives $x = 0$, which works.', tex: 'p = 0:\\; 2\\sqrt{x} = 0 \\Rightarrow x = 0' },
      { lead: 'For $p \\ne 0$, rearrange and square. This needs $' + kp + ' - \\sqrt{x} \\ge 0$.', tex: 'x + ' + a + 'p = ' + (k * k) + 'p^{2} - ' + (2 * k) + 'p\\sqrt{x} + x' },
      { lead: 'Simplify and solve for $\\sqrt{x}$.', tex: '\\sqrt{x} = \\frac{' + (k * k) + 'p - ' + a + '}{' + (2 * k) + '}' },
      { lead: 'A real $x$ needs $\\sqrt{x} \\ge 0$, so $' + (k * k) + 'p \\ge ' + a + '$, that is $p \\ge ' + T + '$. Combining with $p = 0$ gives the full set.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 19. 2019 Paper 1 Q16: combining definite integrals ---------- */
function tIntegralLinear(r) {
  const a = r.int(2, 5), b = r.int(3, 6), W = r.int(-6, 9), U = r.int(-9, 9);
  const S = a * U + b * W;
  const answer = U + W;
  const correct = String(answer);
  const wrongs = fourWrongs(correct, [String(U), String(W), String(U - W), String(W - U), String(U + 2 * W), String(S - b * W)]);
  return {
    prompt: 'Given that $' + a + '\\int_{0}^{1} f(x)\\,dx + ' + b + '\\int_{1}^{2} f(x)\\,dx = ' + S + '$ and $\\int_{0}^{1} f(x + 1)\\,dx = ' + W + '$, find the value of $\\int_{0}^{2} f(x)\\,dx$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'In $\\int_{0}^{1} f(x + 1)\\,dx$, substitute $u = x + 1$. What happens to the limits?' },
      { text: 'With $u = x + 1$, the limits go from $x = 0, 1$ to $u = 1, 2$. So $\\int_{0}^{1} f(x + 1)\\,dx = \\int_{1}^{2} f(u)\\,du = ' + W + '$.' },
      { text: 'Let $A = \\int_{0}^{1} f(x)\\,dx$ and solve $' + a + 'A + ' + b + '(' + W + ') = ' + S + '$ for $A$. Then the answer is $A + ' + W + '$.' },
    ],
    steps: [
      { lead: 'Substitute $u = x + 1$ in the second integral.', tex: '\\int_{0}^{1} f(x + 1)\\,dx = \\int_{1}^{2} f(u)\\,du = ' + W },
      { lead: 'Split the integral from $0$ to $2$ at $x = 1$, and use the first equation.', tex: a + '\\int_{0}^{1} f(x)\\,dx + ' + b + '(' + W + ') = ' + S + ' \\Rightarrow \\int_{0}^{1} f(x)\\,dx = ' + U },
      { lead: 'Add the two parts.', tex: '\\int_{0}^{2} f(x)\\,dx = ' + U + ' + (' + W + ') = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 20. 2019 Paper 1 Q18: shortest distance from a parabola to a line ---------- */
function tParabolaLine(r) {
  let m = 2, k = 4, c = -2, N = 5;
  for (let tries = 0; tries < 400; tries++) {
    const mm = r.pick([2, 4]);
    const kk = r.int(3, 15);
    const cc = r.int(-8, 4);
    const nn = kk - cc - (mm * mm) / 4;
    if (nn > 0) { m = mm; k = kk; c = cc; N = nn; break; }
  }
  const M = m * m + 1;
  const correct = surdQuotient(N, M);
  const wrongs = fourWrongs(correct, [surdQuotient(k - c, M), surdQuotient(N + 1, M), surdQuotient(N + 2, M), fracTex(N, M), fracTex(k + c, M)]);
  const line = 'y = ' + m + 'x' + (c === 0 ? '' : signedNum(c));
  return {
    prompt: 'Find the shortest distance between the curve $y = x^{2} + ' + k + '$ and the line $' + line + '$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The shortest distance is along a common perpendicular. At the closest point on the parabola, the tangent is parallel to the line.' },
      { text: 'The line has gradient $' + m + '$. Solve $\\frac{dy}{dx} = 2x = ' + m + '$ to find the $x$-coordinate on the parabola.' },
      { text: 'The point is $\\left(' + (m / 2) + ', ' + (m * m / 4 + k) + '\\right)$. Use the perpendicular distance formula from a point to $' + m + 'x - y' + (c === 0 ? '' : signedNum(c)) + ' = 0$.' },
    ],
    steps: [
      { lead: 'The closest point on the parabola has gradient equal to the line gradient.', tex: '\\frac{dy}{dx} = 2x = ' + m + ' \\Rightarrow x = ' + (m / 2) + ', \\quad y = ' + (m * m / 4 + k) },
      { lead: 'Use the perpendicular distance from the point to the line.', tex: 'd = \\frac{\\left|' + m + '\\left(' + (m / 2) + '\\right) - ' + (m * m / 4 + k) + (c === 0 ? '' : signedNum(c)) + '\\right|}{\\sqrt{' + m + '^{2} + 1}} = \\frac{' + N + '}{\\sqrt{' + M + '}}' },
      { lead: 'Simplify the distance.', tex: 'd = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 21. 2019 Paper 2 Q8: inequalities between negative numbers ---------- */
function tNegIneq(r) {
  const pool = [
    { text: '$ac < ab < a^{2}$', ok: true },
    { text: '$b(c + a) > 0$', ok: true },
    { text: '$\\frac{c}{b} > \\frac{a}{b}$', ok: false },
    { text: '$ab > bc$', ok: true },
    { text: '$a + b + c < 0$', ok: true },
    { text: '$a^{2} > c^{2}$', ok: true },
    { text: '$0 < \\frac{c}{b} < 1$', ok: true },
    { text: '$\\frac{a}{b} > 1$', ok: true },
    { text: '$b^{2} < c^{2}$', ok: false },
    { text: '$ac > 0$', ok: true },
  ];
  const chosen = r.shuffle(pool).slice(0, 3);
  const flags = chosen.map(x => x.ok);
  const correct = '\\text{' + subsetLabel(flags) + '}';
  const wrongs = wrongLabels(correct, SUBSETS.map(x => '\\text{' + x + '}'));
  const labels = ['I', 'II', 'III'];
  return {
    prompt: 'It is given that $a < b < c < 0$. Consider three statements:\n' + chosen.map((s, i) => labels[i] + ' ' + s.text + ';').join('\n').replace(/;\nIII/, ';\nIII') + '\nWhich statements must be true?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'When you multiply an inequality by a negative number, the inequality sign reverses. All three of $a$, $b$ and $c$ are negative.' },
      { text: 'Test each statement with a simple triple such as $a = -3$, $b = -2$, $c = -1$, then check whether the sign pattern always gives the same conclusion.' },
      { text: 'To prove a statement false it is enough to find one valid triple that breaks it. To show it is true, track the signs carefully.' },
    ],
    steps: [
      { lead: 'Use the rule: multiplying or dividing an inequality by a negative number reverses the sign.', tex: 'a < b < c < 0' },
      { lead: 'Check each statement with signs or a test triple such as $a = -3$, $b = -2$, $c = -1$.', tex: '\\text{I: ' + (flags[0] ? 'true' : 'false') + '},\\quad \\text{II: ' + (flags[1] ? 'true' : 'false') + '},\\quad \\text{III: ' + (flags[2] ? 'true' : 'false') + '}' },
      { lead: 'So the statements that must be true are:', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 22. 2019 Paper 2 Q9: chairs around a circular table ---------- */
function tChairs(r) {
  let N = 40;
  for (let tries = 0; tries < 100; tries++) { const v = r.int(20, 90); if (v % 3 !== 0) { N = v; break; } }
  const answer = Math.ceil(N / 3);
  const correct = String(answer);
  const wrongs = fourWrongs(correct, [String(Math.floor(N / 3)), String(Math.floor(N / 4)), String(Math.ceil(N / 2)), String(answer + 1), String(answer - 1), String(Math.floor(N / 2))]);
  return {
    prompt: '$' + N + '$ chairs are equally spaced around a circular table. Some people are already sitting. The next person to arrive is certain to sit in a chair next to someone already seated, whichever empty chair they choose. What is the smallest possible number of people already seated?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'The condition means that every empty chair has at least one neighbour who is seated. There must be no chair with two empty neighbours.' },
      { text: 'Go round the circle. Between two seated people there can be at most two consecutive empty chairs.' },
      { text: 'Each seated person has two neighbouring chairs, so $k$ seated people can be next to at most $2k$ empty chairs. Solve $' + N + ' - k \\le 2k$.' },
    ],
    steps: [
      { lead: 'Every empty chair must have at least one seated neighbour. Each seated person has only two neighbouring chairs, so $k$ seated people can be next to at most $2k$ empty chairs.', tex: N + ' - k \\le 2k' },
      { lead: 'Solve the inequality.', tex: '3k \\ge ' + N + ' \\Rightarrow k \\ge ' + (N / 3).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') + ' \\Rightarrow k \\ge ' + answer },
      { lead: 'Check that this $k$ works: go round the circle in blocks of one seated person and two empty chairs. Since $' + N + '$ is not a multiple of $3$, add the last seated person as needed. No three empty chairs are next to each other.', tex: 'k = ' + answer },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 23. 2019 Paper 2 Q11: arithmetic sequence with a fixed sum ---------- */
function tAPSumStatements(r) {
  const Slist = r.shuffle([12, 16, 20, 24, 28, 32, 40, 44, 48, 52, 60, 72, 80, 100]);
  let S = 20, ex = null;
  for (let si = 0; si < Slist.length; si++) {
    const cand = Slist[si];
    let e0 = null, e1 = null, e2 = null;
    for (let n = 1; n <= 40 && (!e0 || !e1 || !e2); n++) {
      for (let d = -25; d <= 25; d++) {
        const num = cand - (n * (n - 1) / 2) * d;
        if (num % n !== 0) continue;
        const a = num / n;
        if (!e0 && a % 2 !== 0) e0 = { a: a, d: d, n: n };
        if (!e1 && n % 2 !== 0) e1 = { a: a, d: d, n: n };
        if (!e2 && d % 2 !== 0) e2 = { a: a, d: d, n: n };
      }
    }
    if (e0 && e1 && e2) { S = cand; ex = [e0, e1, e2]; break; }
  }
  if (!ex) { S = 20; ex = [{ a: 1, d: 18, n: 2 }, { a: 20, d: 0, n: 1 }, { a: 2, d: 1, n: 5 }]; }
  const correct = '\\text{None of them}';
  const wrongs = wrongLabels(correct, SUBSETS.map(x => '\\text{' + x + '}'));
  const seq = (e) => { const terms = []; for (let k = 0; k < Math.min(e.n, 6); k++) terms.push(e.a + k * e.d); return terms.join(', ') + (e.n > 6 ? ', \\dots' : ''); };
  return {
    prompt: 'The sum of the first $n$ terms of an arithmetic sequence is $' + S + '$, where every term is an integer. Consider three statements:\nI the first term is even;\nII $n$ is even;\nIII the common difference is even.\nWhich statements must be true?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Try to find one arithmetic sequence with integer terms and sum $' + S + '$ that breaks each statement.' },
      { text: 'Use small values of $n$, positive or negative first terms, and both odd and even common differences.' },
      { text: 'A single valid sequence with an odd first term shows I need not be true; a sequence with odd $n$ breaks II; a sequence with odd difference breaks III.' },
    ],
    steps: [
      { lead: 'For Statement I, use a sequence with an odd first term and sum $' + S + '$: terms ' + seq(ex[0]) + ' with $n = ' + ex[0].n + '$, first term $' + ex[0].a + '$ and difference $' + ex[0].d + '$. So I need not be true.', tex: 'n = ' + ex[0].n + ', \\; a = ' + ex[0].a + ', \\; d = ' + ex[0].d + ' \\Rightarrow S = ' + S },
      { lead: 'For Statement II, use a sequence with odd $n$: terms ' + seq(ex[1]) + ' with $n = ' + ex[1].n + '$. So II need not be true.', tex: 'n = ' + ex[1].n + ', \\; a = ' + ex[1].a + ', \\; d = ' + ex[1].d + ' \\Rightarrow S = ' + S },
      { lead: 'For Statement III, use a sequence with odd difference $d$: terms ' + seq(ex[2]) + ' with $n = ' + ex[2].n + '$ and $d = ' + ex[2].d + '$. So III need not be true.', tex: 'n = ' + ex[2].n + ', \\; a = ' + ex[2].a + ', \\; d = ' + ex[2].d + ' \\Rightarrow S = ' + S },
      { lead: 'Each statement fails for at least one valid sequence, so none must be true.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 24. 2019 Paper 2 Q17: one correct option in a logic question ---------- */
function tLogicOptions(r) {
  let p = 1, q = 2;
  for (let tries = 0; tries < 50; tries++) { const a = r.int(1, 6), b = r.int(1, 6); if (a !== b) { p = a; q = b; break; } }
  const winner = p < q ? 'D' : 'B';
  const opt = {
    A: 'The statement is true if and only if $x > ' + p + '$',
    B: 'The statement is true if $x > ' + p + '$',
    C: 'The statement is true if and only if $x > ' + q + '$',
    D: 'The statement is true if $x > ' + q + '$',
  };
  const correct = '\\text{Option ' + winner + '}';
  const wrongs = fourWrongs(correct, ['A', 'B', 'C', 'D'].filter(k => k !== winner).map(k => '\\text{Option ' + k + '}').concat(['\\text{Cannot be determined}']));
  const impl = p < q ? 'A \\Rightarrow B \\Rightarrow D, \\quad C \\Rightarrow D' : 'A \\Rightarrow B, \\quad C \\Rightarrow D \\Rightarrow B';
  return {
    prompt: 'A multiple-choice test question offered the following four options relating to a certain statement:\nA. The statement is true if and only if $x > ' + p + '$.\nB. The statement is true if $x > ' + p + '$.\nC. The statement is true if and only if $x > ' + q + '$.\nD. The statement is true if $x > ' + q + '$.\nGiven that exactly one of these options was correct, which one was it?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Treat each option as a logical statement about when the statement is true. If an "if and only if" option is correct then the matching "if" option is also correct.' },
      { text: 'Compare the thresholds $' + p + '$ and $' + q + '$. A weaker "if" condition follows from a stronger one whose interval is contained inside it.' },
      { text: 'Only the weaker "if" option can be correct on its own. Construct a truth set that makes that option true and all the other three false.' },
    ],
    steps: [
      { lead: 'Compare the two threshold values $x > ' + p + '$ and $x > ' + q + '$.', tex: 'p = ' + p + ', \\quad q = ' + q },
      { lead: 'Write down which options imply which others.', tex: impl },
      { lead: 'Every option except the weakest "if" option implies another option, so it cannot be the only correct one. The weakest "if" option can be the only correct option by choosing a suitable truth set for the statement.', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

/* ---------- 25. 2019 Paper 2 Q19: nested surd square roots ---------- */
function tSurdExpression(r) {
  const q = r.int(2, 7);
  const low = Math.floor(q * Math.SQRT2);
  const p1 = r.int(Math.max(1, low - 3), low);
  const p2 = r.int(low + 1, low + 5);
  const A1 = p1 * p1 + 2 * q * q, B1 = 2 * p1 * q;
  const A2 = p2 * p2 + 2 * q * q, B2 = 2 * p2 * q;
  const correct = String(p2 - p1);
  const wrongs = fourWrongs(correct, [String(p1 + p2), String(q), String(p2 - p1 + 1), String(2 * q - p2 + p1), String(p2 - p1 - 1), String(q - p1 + p2)]);
  const sign = (x) => x < 0 ? ' - ' + (-x) + '\\sqrt{2}' : ' + ' + x + '\\sqrt{2}';
  return {
    prompt: 'Find the value of the expression $\\sqrt{' + A1 + sign(-B1) + '} + \\sqrt{' + A2 + sign(-B2) + '}$.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Each expression under a square root has the form $a^{2} + 2b^{2} - 2ab\\sqrt{2}$, which is the square of $a - b\\sqrt{2}$.' },
      { text: 'So $\\sqrt{(' + p1 + ' - ' + q + '\\sqrt{2})^{2}} = |' + p1 + ' - ' + q + '\\sqrt{2}|$. Check which way round the number is before you remove the modulus.' },
      { text: 'The $\\sqrt{2}$ terms cancel after you take the positive square roots. Add the two integer parts.' },
    ],
    steps: [
      { lead: 'Write each radicand as a perfect square.', tex: A1 + sign(-B1) + ' = (' + p1 + ' - ' + q + '\\sqrt{2})^{2}, \\qquad ' + A2 + sign(-B2) + ' = (' + p2 + ' - ' + q + '\\sqrt{2})^{2}' },
      { lead: 'Take the positive square root of each square.', tex: '\\sqrt{(' + p1 + ' - ' + q + '\\sqrt{2})^{2}} = ' + (p1 < q * Math.SQRT2 ? '-( ' + p1 + ' - ' + q + '\\sqrt{2} )' : p1 + ' - ' + q + '\\sqrt{2}') + ', \\quad \\sqrt{(' + p2 + ' - ' + q + '\\sqrt{2})^{2}} = ' + p2 + ' - ' + q + '\\sqrt{2}' },
      { lead: 'Add. The $\\sqrt{2}$ terms cancel.', tex: '(' + q + '\\sqrt{2} - ' + p1 + ') + (' + p2 + ' - ' + q + '\\sqrt{2}) = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 26. 2020 Paper 1 Q19: lowest positive integer making a quadratic positive ---------- */
function tQuadPositive(r) {
  const k = r.int(12, 150);
  const correct = String(k + 1);
  const wrongs = fourWrongs(correct, [String(k), String(k + 2), String(k - 1), String(k + 3), String(Math.round(k / 2) + 1)]);
  return {
    prompt: 'Find the lowest positive integer for which $x^{2} - ' + k + 'x - ' + k + '$ is positive.',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Check small integers near the positive root of $x^{2} - ' + k + 'x - ' + k + ' = 0$. At $x = ' + k + '$, the value is $' + k + '^{2} - ' + k + '^{2} - ' + k + ' = -' + k + '$.' },
      { text: 'The quadratic is increasing for $x > ' + (k / 2).toFixed(k % 2 ? 1 : 0) + '$ (or for $x \\ge ' + Math.ceil(k / 2) + '$ as an integer), so test the next integer after the negative value.' },
      { text: 'Substitute $x = ' + (k + 1) + '$. Expand and simplify.' },
    ],
    steps: [
      { lead: 'Test the integer $x = ' + k + '$.', tex: k + '^{2} - ' + k + ' \\times ' + k + ' - ' + k + ' = -' + k + ' < 0' },
      { lead: 'The function increases without limit for large positive $x$, so the first positive value is at the next integer.', tex: 'x = ' + (k + 1) + ': \\quad (' + (k + 1) + ')^{2} - ' + k + '(' + (k + 1) + ') - ' + k + ' = ' + (k + 1) + '^{2} - ' + k + '^{2} - ' + k + ' - ' + k + ' = 1' },
      { lead: 'Since the value at $x = ' + k + '$ is negative and at $x = ' + (k + 1) + '$ is $1 > 0$, the lowest positive integer is:', tex: 'x = ' + correct },
    ],
    difficulty: 5,
  };
}

/* ---------- 27. 2020 Paper 2 Q3: first invalid step in an index simplification ---------- */
function tExponentError(r) {
  const c = r.pick([4, 6, 8]);
  const b2 = r.pick([9, 25]);
  const b = Math.sqrt(b2);
  const correct = '\\text{The first invalid step is Step (II).}';
  const wrongs = wrongs4([
    '\\text{The first invalid step is Step (I).}',
    '\\text{The first invalid step is Step (III).}',
    '\\text{The first invalid step is Step (IV).}',
    '\\text{The working is valid.}',
  ]);
  const expr = c + '\\left(\\frac{' + b2 + '^{n+1}}{2} - \\frac{' + b + '^{n-1}}{2}\\right)';
  return {
    prompt: 'A student simplifies $' + expr + '$ as follows:\n(I) $' + expr + ' = 2\\left(2\\left(\\frac{' + b2 + '^{n+1}}{2} - \\frac{' + b + '^{n-1}}{2}\\right)\\right)$\n(II) $= 2(' + b2 + 'n + 1 - ' + b + 'n - 1)$\n(III) $= 2(' + (b2 - b) + 'n)$\n(IV) $= ' + (2 * (b2 - b)) + 'n$\nWhich statement about the working is correct?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'Check each line against the line before it. Remember that $' + b2 + '^{n+1}$ means a power, not $' + b2 + ' \\times n + 1$.' },
      { text: 'Step (I) only rewrites the factor $' + c + '$ as $2 \\times 2$; does it keep the value the same?' },
      { text: 'In Step (II) the powers have turned into products. Decide whether that step is a valid deduction.' },
    ],
    steps: [
      { lead: 'Step (I) is valid: multiplying by $' + c + '$ is the same as multiplying by $2 \\times 2$.', tex: c + 'X = 2(2X)' },
      { lead: 'Step (II) replaces $' + b2 + '^{n+1}$ with $' + b2 + 'n + 1$ and $' + b + '^{n-1}$ with $' + b + 'n - 1$. This confuses an exponent with a product, so it is invalid.', tex: b2 + '^{n+1} \\ne ' + b2 + 'n + 1' },
      { lead: 'So the first invalid step is Step (II).', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}
function wrongs4(list) {
  const seen = new Set(), out = [];
  list.forEach(x => { const s = String(x); if (!seen.has(s)) { seen.add(s); out.push(s); } });
  return out.slice(0, 4);
}

/* ---------- 28. 2020 Paper 2 Q4: counterexamples about sums of non-primes ---------- */
function tNonPrimeSum(r) {
  const T = r.int(4, 9);
  const nonPrime = (n) => n > 1 && !isPrime(n);
  const isSum = (N) => {
    for (let a = 2; a < N; a++) if (nonPrime(a) && nonPrime(N - a)) return true;
    return false;
  };
  const cands = r.shuffle([
    r.int(2, T), r.int(T + 1, T + 2), 7, 9, 11, 8, 10, 12, r.int(T + 2, T + 4), 13, 14, 15,
  ]);
  const pick = [];
  for (const v of cands) if (pick.indexOf(v) === -1 && pick.length < 3) pick.push(v);
  pick.sort((a, b) => a - b);
  const flags = pick.map(N => N > T && !isSum(N));
  const correct = '\\text{' + subsetLabel(flags) + '}';
  const wrongs = wrongLabels(correct, SUBSETS.map(x => '\\text{' + x + '}'));
  return {
    prompt: 'Consider the statement: "Every positive integer $N$ greater than $' + T + '$ can be written as the sum of two non-prime positive integers, each greater than $1$." (Here a non-prime integer means an integer greater than $1$ that is not prime.) Which of $N = ' + pick[0] + '$ (I), $N = ' + pick[1] + '$ (II) and $N = ' + pick[2] + '$ (III) are counterexamples to the statement?',
    correct: correct,
    wrongs: wrongs,
    hints: [
      { text: 'A counterexample must satisfy the condition $N > ' + T + '$, and it must fail to be a sum of two non-prime integers greater than $1$.' },
      { text: 'The smallest non-prime integers greater than $1$ are $4, 6, 8, 9, 10, 12, \\dots$ So the smallest possible sum is $4 + 4 = 8$.' },
      { text: 'Test each $N$: if $N \\le ' + T + '$ it is outside the statement. Otherwise try to write it as $4 + (N - 4)$, then $6 + (N - 6)$ and so on, checking that both parts are non-prime.' },
    ],
    steps: [
      { lead: 'List the non-prime integers greater than $1$: $4, 6, 8, 9, 10, 12, \\dots$', tex: '4, 6, 8, 9, 10, 12, \\dots' },
      { lead: 'Check each candidate against $N > ' + T + '$ and against the possible sums.', tex: pick.map((N, i) => '\\text{' + ['I', 'II', 'III'][i] + '}: N = ' + N + (flags[i] ? ' \\text{ is a counterexample}' : ' \\text{ is not a counterexample}')).join(', \\quad ') },
      { lead: 'The counterexamples are:', tex: correct },
    ],
    difficulty: 5,
    paper: 'Paper 2',
  };
}

MC.realTemplates = [
  { topicId: 'diff', subtopicId: 'diff-poly', fn: tGradMin },
  { topicId: 'explog', subtopicId: 'exp-solve', fn: tLogSimul },
  { topicId: 'geometry', subtopicId: 'geo-area', fn: tPyramid },
  { topicId: 'number', subtopicId: 'num-proof', fn: tDivProof },
  { topicId: 'geometry', subtopicId: 'geo-angles', fn: tPolygonRatio },
  { topicId: 'sequences', subtopicId: 'seq-ap', fn: tIntegralSum },
  { topicId: 'number', subtopicId: 'num-primes', fn: tPrimeCounter },
  { topicId: 'number', subtopicId: 'num-proof', fn: tCubeProof },
  { topicId: 'logic', subtopicId: 'logic-err', fn: tLogIneqError },
  { topicId: 'functions', subtopicId: 'func-quad', fn: tCubicOneRoot },
  { topicId: 'prob', subtopicId: 'prob-count', fn: tPassword },
  { topicId: 'diff', subtopicId: 'diff-stat', fn: tStationaryDistance },
  { topicId: 'trig', subtopicId: 'trig-eq', fn: tSinSquares },
  { topicId: 'prob', subtopicId: 'prob-count', fn: tMountainProfile },
  { topicId: 'logic', subtopicId: 'logic-neg', fn: tQuantifierNeg },
  { topicId: 'sequences', subtopicId: 'seq-ap', fn: tAPMedian },
  { topicId: 'diff', subtopicId: 'diff-stat', fn: tConvexity },
  { topicId: 'functions', subtopicId: 'func-graphs', fn: tSurdParam },
  { topicId: 'integration', subtopicId: 'int-def', fn: tIntegralLinear },
  { topicId: 'coord', subtopicId: 'coord-lines', fn: tParabolaLine },
  { topicId: 'inequalities', subtopicId: 'ineq-quad', fn: tNegIneq },
  { topicId: 'prob', subtopicId: 'prob-count', fn: tChairs },
  { topicId: 'sequences', subtopicId: 'seq-ap', fn: tAPSumStatements },
  { topicId: 'logic', subtopicId: 'logic-ded', fn: tLogicOptions },
  { topicId: 'functions', subtopicId: 'func-quad', fn: tSurdExpression },
  { topicId: 'inequalities', subtopicId: 'ineq-quad', fn: tQuadPositive },
  { topicId: 'logic', subtopicId: 'logic-err', fn: tExponentError },
  { topicId: 'number', subtopicId: 'num-proof', fn: tNonPrimeSum },
];
})(typeof window !== 'undefined' ? window : globalThis);
