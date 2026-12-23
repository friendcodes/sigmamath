/* problem solving generator, linked problems plus the two pick the wrong bit formats */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U;

function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }

const FORMATS = [
  { id: 'all', name: 'All formats', blurb: 'Choose a format below, or leave it on All formats to mix them.' },
  { id: 'multipart', name: 'Linked problem', blurb: 'One problem in two linked parts. Part (a) gives you a result that you use in part (b).' },
  { id: 'spot', name: 'Spot the mistake', blurb: 'A worked solution has one line changed so that it is wrong. Find the wrong line.' },
  { id: 'odd', name: 'Which answer is wrong?', blurb: 'Four short questions from different topics, each with a claimed answer. Exactly one claimed answer is wrong.' },
];
const FORMAT_IDS = ['multipart', 'spot', 'odd'];

function topicMeta(q) {
  const t = MC.topicById(q.topicId);
  return { id: q.topicId, name: q.topicName, area: q.area, year: t ? t.year : 1 };
}
function uniqueTopics(qs) {
  const seen = new Set(), out = [];
  qs.forEach(q => { if (!seen.has(q.topicId)) { seen.add(q.topicId); out.push(topicMeta(q)); } });
  return out;
}
function makeQ(topicId, fields) {
  const t = MC.topicById(topicId);
  const q = Object.assign({
    topicId, topicName: t ? t.name : topicId, area: t ? t.area : 'pure',
    seed: randomSeed(), group: t ? t.group : '', difficulty: 2, steps: [], hint: '',
  }, fields);
  q.code = topicId + '-p' + q.seed;
  q.needsCalc = q.calc === true ? true : q.calc === false ? false : (t && !MC.NO_CALC_TOPICS.has(topicId));
  q.diffLevel = q.difficulty;
  return q;
}
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
function nz(r, lo, hi) { let v; do { v = int(r, lo, hi); } while (v === 0); return v; }
function step(lead, tex) { return lead ? { lead, tex } : { tex }; }
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = (function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; })(n, d);
  n /= g; d /= g;
  if (d === 1) return String(n);
  return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
}
function poly(a, b, c) {
  let s = a === 1 ? 'x^{2}' : a === -1 ? '-x^{2}' : a + 'x^{2}';
  if (b) s += (b > 0 ? ' + ' : ' - ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
  if (c) s += (c > 0 ? ' + ' : ' - ') + Math.abs(c);
  return s;
}
// y = mx + c with exact rational m and c
function lineEq(m, c) {
  const slope = m.d === 1 ? (m.n === 1 ? 'x' : m.n === -1 ? '-x' : m.n + 'x') : U.ratTex(m) + 'x';
  let s = 'y = ' + slope;
  if (c.n > 0) s += ' + ' + U.ratTex(c);
  else if (c.n < 0) s += ' - ' + U.ratTex({ n: -c.n, d: c.d });
  return s;
}

/* each template makes part b depend on the result of part a */
const LINKED = [
  // diff then coord geometry, normal to a curve
  function (r) {
    const p = int(r, -4, 4), q = int(r, -4, 4), x0 = nz(r, -3, 3);
    const m = 2 * x0 + p; // slope at x0
    if (m === 0) return null;
    const y0 = x0 * x0 + p * x0 + q;
    const curve = poly(1, p, q);
    const mn = U.rat(-1, m);
    const cVal = U.rat(y0 * mn.d - mn.n * x0, mn.d);
    const eq = lineEq(mn, cVal);
    const a = makeQ('tangents-normals', {
      prompt: 'A curve has equation $y = ' + curve + '$. Find the gradient of the curve at the point $P$ where $x = ' + x0 + '$.',
      tex: 'y = ' + curve + ' \\qquad x = ' + x0,
      answerTex: 'm = ' + m, altAnswers: [], calc: false, difficulty: 1,
      hint: 'Differentiate $y = ' + curve + '$ to get $\\frac{dy}{dx}$, then substitute $x = ' + x0 + '$ to find the gradient at $P$.',
      hintStrong: '$\\frac{dy}{dx} = 2x' + (p > 0 ? ' + ' + p : p < 0 ? ' - ' + (-p) : '') + '$. Now substitute $x = ' + x0 + '$.',
      steps: [
        step('Differentiate to find the gradient function', '\\frac{dy}{dx} = 2x ' + (p > 0 ? '+ ' + p : p < 0 ? '- ' + (-p) : '')),
        step('Substitute x = ' + x0, 'm = 2(' + x0 + ')' + (p > 0 ? '+ ' + p : p < 0 ? '- ' + (-p) : '') + ' = ' + m),
      ],
    });
    const b = makeQ('straight-lines', {
      prompt: 'The point $P$ on the curve has coordinates $(' + x0 + ', ' + y0 + ')$. Using your gradient from part (a), find the equation of the normal to the curve at $P$ in the form $y = mx + c$.',
      tex: 'P(' + x0 + ', ' + y0 + ')',
      answerTex: eq, calc: false, difficulty: 2,
      hint: 'The normal is perpendicular to the tangent, so its gradient is the negative reciprocal of the gradient $m$ from part (a). Then use $y - y_1 = m(x - x_1)$ through $P(' + x0 + ', ' + y0 + ')$.',
      hintStrong: 'Take $m_{\\perp} = -\\frac{1}{m}$ using your part (a) value, substitute $P(' + x0 + ', ' + y0 + ')$ into $y - y_1 = m_{\\perp}(x - x_1)$, then simplify to $y = mx + c$.',
      steps: [
        step('The normal is perpendicular to the tangent, so its gradient is the negative reciprocal of ' + m, 'm_{\\perp} = -\\frac{1}{' + m + '} = ' + U.ratTex(mn)),
        step('Use y - y_1 = m(x - x_1) with the point P', 'y ' + (y0 === 0 ? '' : y0 > 0 ? '- ' + y0 : '+ ' + (-y0)) + ' = ' + U.ratTex(mn) + '\\left(x ' + (x0 > 0 ? '- ' + x0 : x0 < 0 ? '+ ' + (-x0) : '') + '\\right)'),
        step('Expand and make y the subject', eq),
      ],
    });
    return { a, b, lead: 'Part (a) asks for a gradient. Use that result in part (b) to build the equation of the normal.' };
  },
  // quadratics then inequalities
  function (r) {
    let p = int(r, -4, 1), q = p + int(r, 2, 6);
    const b = -(p + q), c = p * q;
    const quad = poly(1, b, c);
    const a = makeQ('quadratics', {
      prompt: 'Solve the quadratic equation $' + quad + ' = 0$.',
      tex: quad + ' = 0',
      answerTex: 'x = ' + p + ' \\text{ or } x = ' + q, calc: false, difficulty: 1,
      hint: 'Factorise $' + quad + '$ by finding two numbers that multiply to $' + c + '$ and add to $' + b + '$.',
      hintStrong: 'The two numbers are $' + (-p) + '$ and $' + (-q) + '$, so $' + U.linFactor(p) + U.linFactor(q) + ' = 0$. Set each bracket to zero.',
      steps: [
        step('Look for two numbers that multiply to ' + c + ' and add to ' + b, '(' + (-p) + ') \\text{ and } (' + (-q) + ')'),
        step('Factorise', U.linFactor(p) + U.linFactor(q) + ' = 0'),
        step('Solve each factor', 'x = ' + p + ' \\quad \\text{or} \\quad x = ' + q),
      ],
    });
    const b2 = makeQ('inequalities', {
      prompt: 'Using the roots from part (a), solve the inequality $' + quad + ' < 0$.',
      tex: quad + ' < 0',
      answerTex: p + ' < x < ' + q, calc: false, difficulty: 2,
      hint: 'The roots from part (a) are the boundary values. $y = ' + quad + '$ is an upward-opening parabola, so it is below the $x$-axis between the two roots.',
      hintStrong: 'The roots are $x = ' + p + '$ and $x = ' + q + '$. Because the parabola opens upwards, the solution is the interval strictly between them.',
      steps: [
        step('The roots from part (a) are the critical values', 'x = ' + p + ' \\quad \\text{and} \\quad x = ' + q),
        step('The coefficient of x^2 is positive, so the parabola opens upwards and is below the x-axis between the roots', 'y = ' + U.linFactor(p) + U.linFactor(q)),
        step('Write the solution', p + ' < x < ' + q),
      ],
    });
    return { a, b: b2, lead: 'Part (a) finds the roots of the quadratic. Those roots are the critical values you need in part (b).' };
  },
  // arithmetic then geometric sequences
  function (r) {
    const first = int(r, 2, 8), diff = int(r, 2, 6), k = 5;
    const uk = first + (k - 1) * diff;
    const ratio = pick(r, [U.rat(1, 2), U.rat(1, 3), U.rat(2, 3)]);
    const sum = U.ratMul({ n: uk, d: 1 }, U.rat(ratio.d, ratio.d - ratio.n));
    const ratioTex = ratio.n + '/' + ratio.d;
    const a = makeQ('arithmetic', {
      prompt: 'An arithmetic sequence has first term $' + first + '$ and common difference $' + diff + '$. Find the ' + k + 'th term.',
      tex: 'a = ' + first + ', \\qquad d = ' + diff,
      answerTex: 'u_{' + k + '} = ' + uk, calc: false, difficulty: 1,
      hint: 'Use the arithmetic nth-term formula $u_n = a + (n - 1)d$ with $a = ' + first + '$, $d = ' + diff + '$ and $n = ' + k + '$.',
      hintStrong: 'Substitute into $u_{' + k + '} = ' + first + ' + (' + k + ' - 1) \\times ' + diff + '$ and evaluate.',
      steps: [
        step('Use the nth term formula', 'u_n = a + (n - 1)d'),
        step('Substitute n = ' + k, 'u_{' + k + '} = ' + first + ' + ' + (k - 1) + ' \\times ' + diff + ' = ' + uk),
      ],
    });
    const b = makeQ('geometric', {
      prompt: 'A geometric series has first term equal to the answer from part (a) and common ratio $\\frac{' + ratio.n + '}{' + ratio.d + '}$. Find the sum to infinity.',
      tex: 'a = u_{' + k + '}, \\qquad r = \\frac{' + ratio.n + '}{' + ratio.d + '}',
      answerTex: 'S_{\\infty} = ' + U.ratTex(sum), altAnswers: ['\\frac{' + uk + '}{1 - \\frac{' + ratio.n + '}{' + ratio.d + '}}'], calc: false, difficulty: 2,
      hint: 'Use the sum to infinity formula $S_{\\infty} = \\frac{a}{1 - r}$. The first term $a$ is your answer from part (a) and $r = \\frac{' + ratio.n + '}{' + ratio.d + '}$.',
      hintStrong: 'Because $|r| < 1$, substitute $a$ from part (a) and $r = \\frac{' + ratio.n + '}{' + ratio.d + '}$ into $S_{\\infty} = \\frac{a}{1 - r}$, then simplify the fraction.',
      steps: [
        step('Use the sum to infinity formula, valid because |r| < 1', 'S_{\\infty} = \\frac{a}{1 - r}'),
        step('Substitute a = ' + uk + ' and r = ' + ratioTex, 'S_{\\infty} = \\frac{' + uk + '}{1 - \\frac{' + ratio.n + '}{' + ratio.d + '}}'),
        step('Simplify the fraction', 'S_{\\infty} = ' + U.ratTex(sum)),
      ],
    });
    return { a, b, lead: 'Part (a) gives the first term of the geometric series in part (b).' };
  },
  // conditional prob then the addition rule
  function (r) {
    const b = U.rat(1, pick(r, [2, 4, 5]));
    const aGivenB = U.rat(1, pick(r, [2, 3, 4]));
    const inter = U.ratMul(b, aGivenB);
    const pA = U.rat(1, pick(r, [2, 3, 4]));
    const pB = b;
    const pAorB = U.ratAdd(U.ratAdd(pA, pB), U.ratNeg(inter));
    const a = makeQ('conditional-probability', {
      prompt: 'For two events $A$ and $B$, $P(B) = ' + U.ratTex(pB) + '$ and $P(A \\mid B) = ' + U.ratTex(aGivenB) + '$. Find $P(A \\cap B)$.',
      tex: 'P(B) = ' + U.ratTex(pB) + ', \\qquad P(A \\mid B) = ' + U.ratTex(aGivenB),
      answerTex: 'P(A \\cap B) = ' + U.ratTex(inter), calc: false, difficulty: 1,
      hint: 'Rearrange the conditional probability formula $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$ to make $P(A \\cap B)$ the subject.',
      hintStrong: 'Multiply $P(A \\mid B) = ' + U.ratTex(aGivenB) + '$ by $P(B) = ' + U.ratTex(pB) + '$.',
      steps: [
        step('Use the conditional probability formula', 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}'),
        step('Rearrange and substitute', 'P(A \\cap B) = P(A \\mid B)P(B) = ' + U.ratTex(aGivenB) + ' \\times ' + U.ratTex(pB) + ' = ' + U.ratTex(inter)),
      ],
    });
    const b2 = makeQ('probability-rules', {
      prompt: 'Using your value of $P(A \\cap B)$ from part (a), and given that $P(A) = ' + U.ratTex(pA) + '$, find $P(A \\cup B)$.',
      tex: 'P(A) = ' + U.ratTex(pA),
      answerTex: 'P(A \\cup B) = ' + U.ratTex(pAorB), calc: false, difficulty: 2,
      hint: 'Use the addition rule $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$, using your answer to part (a) for the intersection.',
      hintStrong: 'Substitute $P(A) = ' + U.ratTex(pA) + '$, $P(B) = ' + U.ratTex(pB) + '$ and $P(A \\cap B)$ from part (a), then simplify as a single fraction.',
      steps: [
        step('Use the addition rule', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
        step('Substitute the value from part (a)', 'P(A \\cup B) = ' + U.ratTex(pA) + ' + ' + U.ratTex(pB) + ' - ' + U.ratTex(inter)),
        step('Simplify', 'P(A \\cup B) = ' + U.ratTex(pAorB)),
      ],
    });
    return { a, b: b2, lead: 'Part (a) finds the intersection probability. You need it for the addition rule in part (b).' };
  },
  // vertical motion then energy
  function (r) {
    const u = pick(r, [14, 21, 28, 35]), mass = pick(r, [0.5, 0.8, 1.2, 2]);
    const g = 9.8;
    const h = (u * u) / (2 * g);
    const hR = Number(h.toFixed(2));
    const pe = Number((mass * g * hR).toFixed(2));
    const a = makeQ('vertical-motion', {
      prompt: 'A ball is projected vertically upwards with speed $' + u + '\\text{ m s}^{-1}$. Find the greatest height it reaches above the point of projection. Use $g = 9.8\\text{ m s}^{-2}$ and give your answer in metres exactly.',
      tex: 'u = ' + u + '\\text{ m s}^{-1}, \\qquad g = 9.8\\text{ m s}^{-2}',
      answerTex: 'h = ' + hR + '\\text{ m}', calc: true, difficulty: 2,
      hint: 'At the greatest height the vertical velocity is $0$. Take upwards as positive and use $v^2 = u^2 + 2as$ with $a = -9.8$.',
      hintStrong: 'Set $v = 0$ and $s = h$: $0 = ' + u + '^2 + 2(-9.8)h$. Solve this for $h$ and keep the exact value.',
      steps: [
        step('At the greatest height the vertical velocity is zero', 'v^{2} = u^{2} + 2as \\quad \\Rightarrow \\quad 0 = ' + u + '^{2} - 2 \\times 9.8 \\times h'),
        step('Solve for h', 'h = \\frac{' + u + '^{2}}{2 \\times 9.8} = ' + hR + '\\text{ m}'),
      ],
    });
    const b = makeQ('work-energy-power', {
      prompt: 'The ball has mass $' + mass + '\\text{ kg}$. Using the height from part (a), find the gain in gravitational potential energy at the greatest height. Use $g = 9.8\\text{ m s}^{-2}$ and give your answer to 2 decimal places.',
      tex: 'm = ' + mass + '\\text{ kg}, \\qquad g = 9.8\\text{ m s}^{-2}',
      answerTex: '\\Delta PE = ' + pe.toFixed(2) + '\\text{ J}', calc: true, difficulty: 2,
      hint: 'Use the gravitational potential energy formula $\\Delta PE = mgh$ with the mass $' + mass + '\\text{ kg}$ and the height from part (a).',
      hintStrong: 'Substitute $m = ' + mass + '$, $g = 9.8$ and the height you found in part (a) into $\\Delta PE = mgh$, then round to 2 decimal places.',
      steps: [
        step('Use the potential energy formula', '\\Delta PE = mgh'),
        step('Substitute m = ' + mass + ', g = 9.8 and the height from part (a)', '\\Delta PE = ' + mass + ' \\times 9.8 \\times ' + hR + ' = ' + pe.toFixed(2) + '\\text{ J}'),
      ],
    });
    return { a, b, lead: 'Part (a) finds the greatest height. Part (b) uses that height to find the potential energy gained.' };
  },
  // circles then straight lines, tangent at a point
  function (r) {
    const a = int(r, -3, 3), b = int(r, -3, 3);
    const rad = pick(r, [5, 10, 13]);
    const dx = pick(r, rad === 5 ? [3, -3] : rad === 10 ? [6, -6] : [5, -5]);
    const dy = Math.sqrt(rad * rad - dx * dx) * (r() < 0.5 ? 1 : -1);
    if (!Number.isInteger(dy)) return null;
    const px = a + dx, py = b + dy;
    const centre = '(' + a + ', ' + b + ')';
    const xPart = a === 0 ? 'x^{2}' : '(x ' + (a > 0 ? '- ' + a : '+ ' + (-a)) + ')^{2}';
    const yPart = b === 0 ? 'y^{2}' : '(y ' + (b > 0 ? '- ' + b : '+ ' + (-b)) + ')^{2}';
    const circleTex = xPart + ' + ' + yPart + ' = ' + (rad * rad);
    const grad = U.rat(dy, dx);
    const mt = U.rat(-dx, dy);
    const cVal = U.rat(py * mt.d - mt.n * px, mt.d);
    const eq = lineEq(mt, cVal);
    const qa = makeQ('circles', {
      prompt: 'A circle has equation $' + circleTex + '$. Write down the coordinates of its centre and its radius.',
      tex: circleTex,
      answerTex: '\\text{centre } ' + centre + ', \\quad \\text{radius } ' + rad, calc: false, difficulty: 1,
      hint: 'Compare $' + circleTex + '$ with the standard form $(x - a)^2 + (y - b)^2 = r^2$. The centre is $(a, b)$ and the right-hand side is $r^2$.',
      hintStrong: 'Read the centre from the brackets: $a = ' + a + '$ and $b = ' + b + '$. The radius is $\\sqrt{' + (rad * rad) + '}$.',
      steps: [
        step('Compare with (x - a)^2 + (y - b)^2 = r^2', circleTex),
        step('Read off the centre and radius', '\\text{centre } ' + centre + ', \\quad r = \\sqrt{' + (rad * rad) + '} = ' + rad),
      ],
    });
    const qb = makeQ('straight-lines', {
      prompt: 'The point $P(' + px + ', ' + py + ')$ lies on the circle from part (a). Find the equation of the tangent to the circle at $P$ in the form $y = mx + c$.',
      tex: 'P(' + px + ', ' + py + ')',
      answerTex: eq, calc: false, difficulty: 2,
      hint: 'Find the gradient of the radius from the centre (part (a)) to $P$. The tangent is perpendicular to the radius, so take the negative reciprocal of that gradient.',
      hintStrong: 'Use $m_{\\text{radius}} = \\frac{' + py + ' - (' + b + ')}{' + px + ' - (' + a + ')}$ with centre $' + centre + '$, then $m_{\\text{tangent}} = -\\frac{1}{m_{\\text{radius}}}$ and $y - y_1 = m(x - x_1)$ at $P$.',
      steps: [
        step('The radius goes from the centre to P, so its gradient is', 'm_{\\text{radius}} = \\frac{' + py + (b === 0 ? '' : b < 0 ? ' + ' + (-b) : ' - ' + b) + '}{' + px + (a === 0 ? '' : a < 0 ? ' + ' + (-a) : ' - ' + a) + '} = ' + U.ratTex(grad)),
        step('The tangent is perpendicular to the radius', 'm_{\\text{tangent}} = -\\frac{1}{' + U.ratTex(grad) + '} = ' + U.ratTex(mt)),
        step('Use y - y_1 = m(x - x_1) through P and simplify', eq),
      ],
    });
    return { a: qa, b: qb, lead: 'Part (a) gives the centre of the circle. Use it with the point P in part (b) to find the tangent.' };
  },
];

function genMultipart() {
  const r = U.rng(randomSeed());
  for (let i = 0; i < 20; i++) {
    const tpl = pick(r, LINKED);
    const res = tpl(r);
    if (!res) continue;
    return {
      format: 'multipart', title: 'Linked problem', lead: res.lead,
      topics: uniqueTopics([res.a, res.b]), parts: [res.a, res.b],
    };
  }
  return null;
}

// hide the inside of text blocks so numbers in words dont get changed
function maskText(tex) {
  return String(tex || '')
    .replace(/\\text\s*\{[^{}]*\}/g, m => ' '.repeat(m.length))
    .replace(/\\mathrm\s*\{[^{}]*\}/g, m => ' '.repeat(m.length))
    .replace(/\\operatorname\s*\{[^{}]*\}/g, m => ' '.repeat(m.length));
}

// true when the character position sits inside a ^{...}, _{...}, ^x or _x group
function inScript(masked, index) {
  let depth = 0;
  for (let i = index - 1; i >= 0; i--) {
    const ch = masked[i];
    if (ch === '}') depth++;
    else if (ch === '{') {
      if (depth === 0) {
        const prev = masked[i - 1];
        return prev === '^' || prev === '_';
      }
      depth--;
    } else if (depth === 0) {
      if (ch === '^' || ch === '_') return true;
      if (ch !== ' ' && ch !== '-' && ch !== '+') return false;
    }
  }
  return false;
}

// tweak one number in a latex string to make it wrong
function mutateNumber(tex) {
  const src = String(tex || '');
  const masked = maskText(src);
  const re = /\d+(?:\.\d+)?/g;
  const spots = [];
  let m;
  while ((m = re.exec(masked))) spots.push({ index: m.index, text: m[0], script: inScript(masked, m.index) });
  if (!spots.length) return null;
  // prefer changing a main number or coefficient over an exponent or subscript
  const main = spots.filter(s => !s.script);
  const s = pick(Math.random, main.length ? main : spots);
  let rep;
  if (s.text.indexOf('.') >= 0) {
    const dec = s.text.split('.')[1].length;
    rep = (Number(s.text) + 1).toFixed(dec);
  } else {
    rep = String(parseInt(s.text, 10) + 1);
  }
  if (rep === s.text) return null;
  return src.slice(0, s.index) + rep + src.slice(s.index + s.text.length);
}

function standardTopics() { return MC.TOPICS.filter(t => !t.legacy); }
function rand(n) { return Math.floor(Math.random() * n); }
function rpick(arr) { return arr[rand(arr.length)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function genFromTopic(t, accept) {
  for (let i = 0; i < 30; i++) {
    let q;
    try { q = MC.generate(t.id, randomSeed()); } catch (e) { continue; }
    if (accept && !accept(q)) continue;
    return q;
  }
  return null;
}

const SKIP_LEAD = /^(let|write down|state|identify|look for|recall|note|in this|use the (identity|formula)|apply the factor theorem|try integer values)/i;
const SKIP_STEP = /is a factor|factor theorem/i;

function genSpot() {
  const topics = standardTopics();
  for (let i = 0; i < 220; i++) {
    const t = rpick(topics);
    let q;
    try { q = MC.generate(t.id, randomSeed()); } catch (e) { continue; }
    // diagrams are not shown in spot mode, so skip questions that need one
    if (q.questionGraph) continue;
    const steps = q.steps || [];
    if (!q.answerTex || steps.length < 3) continue;
    const candidates = [];
    steps.forEach((st, idx) => {
      if (!st || !st.tex) return;
      if (!/=|\\le|\\ge|\\approx/.test(st.tex)) return;
      if (st.lead && SKIP_LEAD.test(st.lead)) return;
      if (SKIP_STEP.test(st.tex) || (st.lead && SKIP_STEP.test(st.lead))) return;
      if (!mutateNumber(st.tex)) return;
      candidates.push(idx);
    });
    if (!candidates.length) continue;
    const wi = rpick(candidates);
    let bad = null;
    for (let k = 0; k < 8 && !bad; k++) {
      bad = mutateNumber(steps[wi].tex);
      if (bad === steps[wi].tex) bad = null;
    }
    if (!bad) continue;
    const shown = steps.map((st, idx) => ({ lead: st.lead || '', tex: idx === wi ? bad : st.tex }));
    return {
      format: 'spot', title: 'Spot the mistake', topics: [topicMeta(q)], q,
      steps: shown, wrongIndex: wi, correctTex: steps[wi].tex,
    };
  }
  return null;
}

function genOdd() {
  const topics = shuffle(standardTopics());
  const chosen = [];
  for (let i = 0; i < topics.length && chosen.length < 4; i++) {
    const q = genFromTopic(topics[i], q => {
      if (!q.answerTex || q.answerTex.length > 80) return false;
      if (q.questionGraph) return false; // odd mode shows no diagram
      if (!/\d/.test(maskText(q.answerTex))) return false;
      const bad = mutateNumber(q.answerTex);
      if (!bad || bad === q.answerTex) return false;
      if ((q.altAnswers || []).some(a => String(a).trim() === String(bad).trim())) return false;
      return true;
    });
    if (q) chosen.push(q);
  }
  if (chosen.length < 4) return null;
  const wi = rand(4);
  const options = chosen.map((q, idx) => {
    if (idx !== wi) return { q, claimed: q.answerTex, wrong: false };
    let bad = null;
    for (let k = 0; k < 6 && !bad; k++) {
      const m = mutateNumber(q.answerTex);
      if (m && m !== q.answerTex && !(q.altAnswers || []).some(a => String(a).trim() === String(m).trim())) bad = m;
    }
    return { q, claimed: bad, wrong: true };
  });
  if (!options[wi].claimed) return null;
  return { format: 'odd', title: 'Which answer is wrong?', topics: uniqueTopics(chosen), options, wrongIndex: wi };
}

function generate(formatId, opts) {
  let fmt = formatId;
  if (!fmt || FORMAT_IDS.indexOf(fmt) < 0) fmt = pick(Math.random, FORMAT_IDS);
  if (fmt === 'multipart') return genMultipart(opts);
  if (fmt === 'spot') return genSpot();
  if (fmt === 'odd') return genOdd();
  return null;
}

MC.problem = { FORMATS, generate, mutateNumber };
})(typeof window !== 'undefined' ? window : globalThis);
