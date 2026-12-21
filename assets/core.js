/* shared helpers and the topic registry */
(function (root) {
'use strict';
const MC = root.MC = root.MC || {};
MC.TOPICS = [];
MC.topic = function (def) { MC.TOPICS.push(def); };

// seeded random generator
function rng(seed) {
  let a = seed >>> 0;
  const r = function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.wpick = (pairs) => {
    let tot = 0; for (const p of pairs) tot += p[1];
    let u = r() * tot;
    for (const p of pairs) { if ((u -= p[1]) < 0) return p[0]; }
    return pairs[pairs.length - 1][0];
  };
  r.nz = (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; };
  r.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}

// number formatting
function trimNum(x) {
  if (!isFinite(x)) return String(x);
  return String(Number(x.toFixed(10)));
}
function fmt(x, dp = 2) {
  if (!isFinite(x)) return String(x);
  const p = Math.pow(10, dp);
  const v = Math.round((x + Number.EPSILON) * p) / p;
  return String(Number(v.toFixed(dp)));
}
function fixed(x, dp) {
  if (!isFinite(x)) return String(x);
  return Number(x).toFixed(dp);
}
function sig(x, n = 3) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0';
  return String(Number(Number(x).toPrecision(n)));
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
function nCr(n, k) { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); }
function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

// exact fractions
function rat(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
function ratTex(k) {
  if (k.d === 1) return String(k.n);
  return (k.n < 0 ? '-' : '') + '\\frac{' + Math.abs(k.n) + '}{' + k.d + '}';
}
function ratVal(k) { return k.n / k.d; }
function ratAdd(a, b) { return rat(a.n * b.d + b.n * a.d, a.d * b.d); }
function ratMul(a, b) { return rat(a.n * b.n, a.d * b.d); }
function ratNeg(a) { return { n: -a.n, d: a.d }; }
function ratEq(a, b) { return a.n === b.n && a.d === b.d; }
// write k times x^p nicely, p can be negative too
function monoRat(k, p, v = 'x') {
  v = v || 'x';
  if (k.n === 0) return '0';
  const sign = k.n < 0 ? '-' : '';
  const a = Math.abs(k.n);
  if (p === 0) return ratTex(k);
  if (p > 0) {
    const xs = p === 1 ? v : v + '^{' + p + '}';
    const coef = (a === 1 && k.d === 1) ? '' : ratTex({ n: a, d: k.d });
    return sign + coef + xs;
  }
  const q = -p, den = (k.d === 1 ? '' : String(k.d)) + (q === 1 ? v : v + '^{' + q + '}');
  return sign + '\\frac{' + a + '}{' + den + '}';
}
// sum of rational terms, each one is {n, d, p} or {k, p}
function ratSum(items, v = 'x') {
  const list = items.map(it => it.k ? { k: it.k, p: it.p } : { k: rat(it.n, it.d), p: it.p })
    .filter(it => it.k.n !== 0).sort((a, b) => b.p - a.p);
  if (!list.length) return '0';
  let s = '';
  list.forEach((it, i) => {
    const t = monoRat(it.k, it.p, v);
    if (i === 0) s = t;
    else s += t.startsWith('-') ? ' - ' + t.slice(1) : ' + ' + t;
  });
  return s;
}

// algebra formatting
function polyTex(terms, v = 'x') {
  v = v || 'x';
  const list = terms.map(t => Array.isArray(t) ? { c: t[0], p: t[1] } : t).filter(t => t.c !== 0).sort((a, b) => b.p - a.p);
  if (!list.length) return '0';
  return list.map((t, i) => {
    const a = Math.abs(t.c);
    let body;
    if (t.p === 0) body = String(a);
    else body = (a === 1 ? '' : String(a)) + (t.p === 1 ? v : v + '^{' + t.p + '}');
    if (i === 0) return (t.c < 0 ? '-' : '') + body;
    return (t.c < 0 ? ' - ' : ' + ') + body;
  }).join('');
}
function linear(a, b, v = 'x') { return polyTex([[a, 1], [b, 0]], v); }
// write (x minus p) as a factor
function linFactor(p, v = 'x') {
  v = v || 'x';
  if (p === 0) return v;
  return '(' + v + (p > 0 ? ' - ' + p : ' + ' + (-p)) + ')';
}
function linearFactor(a, b, v = 'x') {
  v = v || 'x';
  if (b === 0) return a === 1 ? v : (a === -1 ? '-' + v : a + v);
  // try to keep the leading term positive
  if (b > 0) {
    if (a === 0) return String(b);
    const at = a === 1 ? v : a === -1 ? '-' + v : a + v;
    return '(' + at + ' + ' + b + ')';
  }
  const bt = -b === 1 ? v : (-b) + v;
  if (a === 0) return '-' + bt;
  const at = Math.abs(a) + (v);
  return a < 0 ? '-(' + bt + ' + ' + at + ')' : '(' + at + ' - ' + bt + ')';
}
function paren(s) { return '\\left(' + s + '\\right)'; }
function txt(s) {
  const replacements = { '\\': '\\backslash ', '{': '\\{', '}': '\\}', '%': '\\%', '$': '\\$', '#': '\\#', '&': '\\&', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}' };
  return '\\text{' + String(s).replace(/[\\{}%$#&_~^]/g, ch => replacements[ch]) + '}';
}
  const replacements = { '\\': '\\backslash ', '{': '\\{', '}': '\\}', '%': '\\%', '

// cubic from its roots
// multiply the factors out into descending coefficients
function cubicFromRoots(a, p, q, s) {
  // just vieta formulas for the cubic
  return [a, -a * (p + q + s), a * (p * q + p * s + q * s), -a * p * q * s];
}

// normal and binomial helpers
function normCdf(z) {
  // abramowitz and stegun approximation, close enough for a level
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}
function binomPmf(n, p, k) { return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
function binomCdf(n, p, k) { let s = 0; for (let i = 0; i <= k; i++) s += binomPmf(n, p, i); return s; }

// question helpers
function step(lead, tex) { return lead ? { lead, tex } : { tex }; }
function q(o) { return Object.assign({ steps: [], difficulty: 1, hint: '' }, o); }

MC.U = {
  rng, int: (r, a, b) => r.int(a, b), pick: (r, a) => r.pick(a), wpick: (r, a) => r.wpick(a), nz: (r, a, b) => r.nz(a, b),
  shuffle: (r, a) => r.shuffle(a), fmt, fixed, sig, trimNum, gcd, lcm, nCr, fact, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, ratEq,
  monoRat, ratSum, polyTex, linear, linFactor, linearFactor, paren, txt, cubicFromRoots, normCdf, binomPmf, binomCdf, step, q,
};
})(typeof window !== 'undefined' ? window : globalThis);
: '\\

// cubic from its roots
// multiply the factors out into descending coefficients
function cubicFromRoots(a, p, q, s) {
  // just vieta formulas for the cubic
  return [a, -a * (p + q + s), a * (p * q + p * s + q * s), -a * p * q * s];
}

// normal and binomial helpers
function normCdf(z) {
  // abramowitz and stegun approximation, close enough for a level
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}
function binomPmf(n, p, k) { return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
function binomCdf(n, p, k) { let s = 0; for (let i = 0; i <= k; i++) s += binomPmf(n, p, i); return s; }

// question helpers
function step(lead, tex) { return lead ? { lead, tex } : { tex }; }
function q(o) { return Object.assign({ steps: [], difficulty: 1, hint: '' }, o); }

MC.U = {
  rng, int: (r, a, b) => r.int(a, b), pick: (r, a) => r.pick(a), wpick: (r, a) => r.wpick(a), nz: (r, a, b) => r.nz(a, b),
  shuffle: (r, a) => r.shuffle(a), fmt, fixed, sig, trimNum, gcd, lcm, nCr, fact, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, ratEq,
  monoRat, ratSum, polyTex, linear, linFactor, linearFactor, paren, txt, cubicFromRoots, normCdf, binomPmf, binomCdf, step, q,
};
})(typeof window !== 'undefined' ? window : globalThis);
, '#': '\\#', '&': '\\&', '_': '\\_', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}' };
  return '\\text{' + String(s).replace(/[\\{}%$#&_~^]/g, ch => replacements[ch]) + '}';
}

// cubic from its roots
// multiply the factors out into descending coefficients
function cubicFromRoots(a, p, q, s) {
  // just vieta formulas for the cubic
  return [a, -a * (p + q + s), a * (p * q + p * s + q * s), -a * p * q * s];
}

// normal and binomial helpers
function normCdf(z) {
  // abramowitz and stegun approximation, close enough for a level
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}
function binomPmf(n, p, k) { return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
function binomCdf(n, p, k) { let s = 0; for (let i = 0; i <= k; i++) s += binomPmf(n, p, i); return s; }

// question helpers
function step(lead, tex) { return lead ? { lead, tex } : { tex }; }
function q(o) { return Object.assign({ steps: [], difficulty: 1, hint: '' }, o); }

MC.U = {
  rng, int: (r, a, b) => r.int(a, b), pick: (r, a) => r.pick(a), wpick: (r, a) => r.wpick(a), nz: (r, a, b) => r.nz(a, b),
  shuffle: (r, a) => r.shuffle(a), fmt, fixed, sig, trimNum, gcd, lcm, nCr, fact, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, ratEq,
  monoRat, ratSum, polyTex, linear, linFactor, linearFactor, paren, txt, cubicFromRoots, normCdf, binomPmf, binomCdf, step, q,
};
})(typeof window !== 'undefined' ? window : globalThis);
