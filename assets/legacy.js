/* diff practice tool, engine (step 1)
   expression trees, generator, differentioator per route, tidier, latex, numerical checks */
(function (root) {
'use strict';

// seeded random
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
  r.wpick = (pairs) => { // pairs of [item, weight]
    let tot = pairs.reduce((s, p) => s + p[1], 0), u = r() * tot;
    for (const p of pairs) { if ((u -= p[1]) < 0) return p[0]; }
    return pairs[pairs.length - 1][0];
  };
  r.nz = (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; };
  return r;
}

// fractions
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
function F(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
const Fr = {
  add: (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d),
  sub: (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d),
  mul: (a, b) => F(a.n * b.n, a.d * b.d),
  div: (a, b) => F(a.n * b.d, a.d * b.n),
  neg: (a) => F(-a.n, a.d),
  eq: (a, b) => a.n === b.n && a.d === b.d,
  isInt: (a) => a.d === 1,
  val: (a) => a.n / a.d,
  tex: (a) => a.d === 1 ? String(a.n) : (a.n < 0 ? '-' : '') + '\\frac{' + Math.abs(a.n) + '}{' + a.d + '}',
};
const ONE = F(1), ZERO = F(0);

// node constructors
const N = {
  num: (v) => ({ t: 'num', v: typeof v === 'number' ? F(v) : v }),
  x: () => ({ t: 'x' }),
  poly: (terms) => ({ t: 'poly', terms }),            // terms: [{c:f, n:int}], highest power first
  pow: (b, e, k = ONE) => ({ t: 'pow', b, e: typeof e === 'number' ? F(e) : e, k }),
  exp: (base, a, k = ONE) => ({ t: 'exp', base, a, k }),   // base is 'e' or an integer
  log: (base, a, k = ONE) => ({ t: 'log', base, a, k }),
  fn: (name, a, k = ONE) => ({ t: 'fn', name, a, k }),
  prod: (u, v) => ({ t: 'prod', u, v }),
  quot: (u, v) => ({ t: 'quot', u, v }),
  add: (terms) => ({ t: 'add', terms }),
  mul: (f) => ({ t: 'mul', f }),
  times: (f) => ({ t: 'times', f }),
  div: (n, d) => ({ t: 'div', n, d }),
  lnc: (a) => ({ t: 'lnc', a }),
  box: (sym) => ({ t: 'box', sym }),
};
const isFunc = (n) => n.t === 'pow' || n.t === 'exp' || n.t === 'log' || n.t === 'fn';
const isX = (n) => n.t === 'x' || (n.t === 'poly' && n.terms.length === 1 && Fr.eq(n.terms[0].c, ONE) && n.terms[0].n === 1);
const TRIG = ['sin', 'cos', 'tan', 'sec', 'cosec', 'cot'];

// evaluation
function ev(n, x) {
  switch (n.t) {
    case 'num': return Fr.val(n.v);
    case 'x': return x;
    case 'poly': return n.terms.reduce((s, t) => s + Fr.val(t.c) * Math.pow(x, t.n), 0);
    case 'pow': { const b = ev(n.b, x), e = Fr.val(n.e);
      if (!Fr.isInt(n.e) && b < 0) return NaN;
      return Fr.val(n.k) * Math.pow(b, e); }
    case 'exp': return Fr.val(n.k) * Math.pow(n.base === 'e' ? Math.E : n.base, ev(n.a, x));
    case 'log': { const a = ev(n.a, x); if (!(a > 0)) return NaN;
      return Fr.val(n.k) * Math.log(a) / (n.base === 'e' ? 1 : Math.log(n.base)); }
    case 'fn': { const a = ev(n.a, x), k = Fr.val(n.k);
      switch (n.name) {
        case 'sin': return k * Math.sin(a); case 'cos': return k * Math.cos(a);
        case 'tan': return k * Math.tan(a); case 'sec': return k / Math.cos(a);
        case 'cosec': return k / Math.sin(a); case 'cot': return k / Math.tan(a);
      } }
    case 'prod': return ev(n.u, x) * ev(n.v, x);
    case 'quot': return ev(n.u, x) / ev(n.v, x);
    case 'add': return n.terms.reduce((s, t) => s + ev(t, x), 0);
    case 'mul': case 'times': return n.f.reduce((s, t) => s * ev(t, x), 1);
    case 'div': return ev(n.n, x) / ev(n.d, x);
    case 'lnc': return Math.log(n.a);
    case 'term': {
      let v = Fr.val(n.coef);
      for (const f of n.num) v *= factorVal(f, x);
      for (const f of n.den) v /= factorVal(f, x);
      return v; }
  }
  throw new Error('ev: ' + n.t);
}
function factorVal(f, x) {
  const b = ev(f.b, x);
  if (!Fr.isInt(f.e) && b < 0) return NaN;
  return Math.pow(b, Fr.val(f.e));
}

// latex helpers
const FNTEX = { sin: '\\sin', cos: '\\cos', tan: '\\tan', sec: '\\sec', cosec: '\\operatorname{cosec}', cot: '\\cot' };
function br(s) { return '\\left(' + s + '\\right)'; }
function polyTex(terms) {
  let s = '';
  terms.forEach((t, i) => {
    const neg = t.c.n < 0, c = neg ? Fr.neg(t.c) : t.c;
    let body;
    if (t.n === 0) body = Fr.tex(c);
    else {
      const xs = t.n === 1 ? 'x' : 'x^{' + t.n + '}';
      body = Fr.eq(c, ONE) ? xs : Fr.tex(c) + xs;
    }
    s += i === 0 ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
  });
  return s || '0';
}
// simple argument written without brackets: x, kx or box
function simpleArg(a) {
  return a.t === 'x' || a.t === 'box' || a.t === 'var' || (a.t === 'poly' && a.terms.length === 1 && a.terms[0].n === 1 && Fr.isInt(a.terms[0].c) && a.terms[0].c.n > 0);
}
function argTex(a, bracket) {
  const s = tex(a);
  return (simpleArg(a) && !bracket) ? ' ' + s : br(s);
}
function kPrefix(k) {
  if (Fr.eq(k, ONE)) return '';
  if (Fr.eq(k, F(-1))) return '-';
  return Fr.tex(k);
}
// opts.bracketarg: bracket function args when a non function factor comes next
function tex(n, opts = {}) {
  switch (n.t) {
    case 'num': return Fr.tex(n.v);
    case 'x': return 'x';
    case 'box': return n.sym;
    case 'var': return n.name;
    case 'poly': return polyTex(n.terms);
    case 'lnc': return '\\ln ' + n.a;
    case 'exp': {
      const b = n.base === 'e' ? 'e' : String(n.base);
      const k = kPrefix(n.k);
      // only put a multiplication sign after a real coefficient, not after a bare minus sign
      return k + (k && k !== '-' && k !== '+' ? ' \\times ' : '') + b + '^{' + tex(n.a) + '}'; }
    case 'log': {
      const L = n.base === 'e' ? '\\ln' : '\\log_{' + n.base + '}';
      return kPrefix(n.k) + L + argTex(n.a, opts.bracketArg); }
    case 'fn': return kPrefix(n.k) + FNTEX[n.name] + argTex(n.a, opts.bracketArg);
    case 'pow': return kPrefix(n.k) + powBody(n.b, n.e, opts, n.idx);
    case 'prod': return juxt([n.u, n.v]);
    case 'quot': return '\\frac{' + tex(n.u) + '}{' + tex(n.v) + '}';
    case 'add': {
      let s = '';
      n.terms.forEach((t, i) => {
        let ts = tex(t);
        if (i === 0) s = ts;
        else if (ts.startsWith('-')) s += ' - ' + ts.slice(1);
        else s += ' + ' + ts;
      });
      return s; }
    case 'mul': return mulTex(n.f);
    case 'times': {
      const fs = flatTimes(n.f);
      return fs.map((f, i) => {
        let s = tex(f);
        if (needsBr(f) || topLevelSum(s) || (i > 0 && s.startsWith('-'))) s = br(s);
        return s;
      }).join(' \\times '); }
    case 'div': {
      const ns = tex(n.n), ds = tex(n.d);
      if (ns.startsWith('-') && !(n.n.t === 'add')) return '-\\frac{' + ns.slice(1) + '}{' + ds + '}';
      return '\\frac{' + ns + '}{' + ds + '}'; }
    case 'term': return termTex(n);
  }
  throw new Error('tex: ' + n.t);
}
// true if s has a + or minus at the top level (outside braces and \left...\right), ignoring a leading minus
function topLevelSum(s) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('\\left', i)) { depth++; i += 4; continue; }
    if (s.startsWith('\\right', i)) { depth--; i += 5; continue; }
    const ch = s[i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (depth === 0 && i > 0 && (ch === '+' || ch === '-')) return true;
  }
  return false;
}
function flatTimes(fs) { return fs.flatMap(f => f.t === 'times' ? flatTimes(f.f) : [f]); }
function needsBr(f) {
  if (f.t === 'add' || (f.t === 'poly' && f.terms.length > 1)) return true;
  // a tidied term that renders as a bare sum, eg 2x + 4
  return f.t === 'term' && f.den.length === 0 && f.coef.d === 1 && Math.abs(f.coef.n) === 1 &&
    f.num.length === 1 && Fr.eq(f.num[0].e, ONE) && needsBr(f.num[0].b);
}
function powBody(b, e, opts, idx) {
  // b^e with no coef, idx forces index notation for square roots
  if (Fr.eq(e, ONE)) return needsBr(b) ? br(tex(b)) : tex(b);
  if (Fr.eq(e, F(1, 2)) && !idx) return '\\sqrt{' + tex(b) + '}';
  const et = Fr.tex(e);
  if (b.t === 'x' || b.t === 'box' || b.t === 'var' || isX(b)) return tex(b) + '^{' + et + '}';
  if (b.t === 'fn' && Fr.isInt(e) && e.n > 0 && Fr.eq(b.k, ONE))
    return FNTEX[b.name] + '^{' + et + '}' + argTex(b.a, opts.bracketArg);
  return br(tex(b)) + '^{' + et + '}';
}
// render a list of factors next to each other, with spacing and bracket rules
function isFnLike(f) {
  if (f.t === 'fn' || f.t === 'log' || f.t === 'lnc') return true;
  if (f.t === 'pow' && f.b.t === 'fn' && Fr.isInt(f.e) && f.e.n > 0) return true;
  return false;
}
function juxt(fs) {
  let s = '';
  fs.forEach((f, i) => {
    const next = fs[i + 1];
    const bracketArg = next !== undefined && !isFnLike(next);
    let t = tex(f, { bracketArg });
    if (i > 0 && (t.startsWith('-') || f.t === 'div')) t = br(t);
    else if (needsBr(f) || (fs.length > 1 && topLevelSum(t))) t = br(t);
    if (i > 0 && (/^\d/.test(t) || t.startsWith('\\frac'))) s += ' \\times ';
    else if (i > 0) s += ' ';
    s += t;
  });
  return s;
}
function mulTex(fs) {
  fs = fs.slice();
  let pre = '';
  if (fs.length > 1 && fs[0].t === 'num') {
    const c = fs[0].v;
    if (Fr.eq(c, ONE)) { fs.shift(); }
    else if (Fr.eq(c, F(-1))) { fs.shift(); pre = '-'; }
  }
  if (fs.length === 0) return pre + '1';
  let body = juxt(fs);
  if (pre && fs.length === 1 && (body.startsWith('-') || needsBr(fs[0]))) body = br(body);
  return pre + body;
}

// tidy (final form)
// a term is {t:'term', coef:f, num:[{b,e}], den:[{b,e}]}
function rank(b) {
  if (b.t === 'x') return 0;
  if (b.t === 'exp') return 1;
  if (b.t === 'poly' || b.t === 'add') return 2;
  if (b.t === 'fn') return 4;
  if (b.t === 'log') return 5;
  if (b.t === 'lnc') return 6;
  return 3;
}
function collect(n, acc, sign) {
  // collect factors of node n into acc, with sign 1 for numerator and minus 1 for denominator
  const push = (b, e) => acc.fs.push({ b, e: sign > 0 ? e : Fr.neg(e) });
  const mulc = (c) => { acc.coef = sign > 0 ? Fr.mul(acc.coef, c) : Fr.div(acc.coef, c); };
  switch (n.t) {
    case 'num': mulc(n.v); return;
    case 'x': push(N.x(), ONE); return;
    case 'poly':
      if (n.terms.length === 1) {
        mulc(n.terms[0].c);
        if (n.terms[0].n !== 0) push(N.x(), F(n.terms[0].n));
      } else push(n, ONE);
      return;
    case 'add': {
      const t = tidy(n);
      if (t.t === 'term') { collectTerm(t, acc, sign); }
      else push(t, ONE);
      return; }
    case 'term': collectTerm(n, acc, sign); return;
    case 'mul': case 'times': n.f.forEach(f => collect(f, acc, sign)); return;
    case 'prod': collect(n.u, acc, sign); collect(n.v, acc, sign); return;
    case 'div': collect(n.n, acc, sign); collect(n.d, acc, -sign); return;
    case 'quot': collect(n.u, acc, sign); collect(n.v, acc, -sign); return;
    case 'pow': {
      mulc(n.k);
      // expand base only if it is a simple product or monomial (x^n, pow of pow)
      if (n.b.t === 'pow' && Fr.eq(n.b.k, ONE)) { push(n.b.b, Fr.mul(n.b.e, n.e)); return; }
      if (isX(n.b)) { push(N.x(), n.e); return; }
      if ((n.b.t === 'quot' || n.b.t === 'prod') && Fr.isInt(n.e)) { // (u/v)^n = u^n / v^n and (uv)^n = u^n v^n
        const sub = { coef: ONE, fs: [] };
        collect(n.b, sub, 1);
        let c = ONE;
        for (let i = 0; i < Math.abs(n.e.n); i++) c = Fr.mul(c, sub.coef);
        mulc(n.e.n > 0 ? c : Fr.div(ONE, c));
        for (const f of sub.fs) push(f.b, Fr.mul(f.e, n.e));
        return; }
      if (n.b.t === 'poly' && n.b.terms.length === 1 && Fr.isInt(n.e)) {
        const t0 = n.b.terms[0]; let c = ONE;
        for (let i = 0; i < Math.abs(n.e.n); i++) c = Fr.mul(c, t0.c);
        mulc(n.e.n > 0 ? c : Fr.div(ONE, c));
        if (t0.n) push(N.x(), F(t0.n * n.e.n));
        return; }
      if (n.b.t === 'exp' && Fr.eq(n.b.k, ONE) && (n.b.a.t === 'poly' || n.b.a.t === 'x')) {
        push(N.exp(n.b.base, scalePoly(asPoly(n.b.a), n.e)), ONE); return; }
      push(n.b, n.e); return; }
    case 'exp': case 'log': case 'fn': {
      mulc(n.k);
      push(Object.assign({}, n, { k: ONE }), ONE); return; }
    case 'lnc': push(n, ONE); return;
  }
  throw new Error('collect: ' + n.t);
}
function collectTerm(t, acc, sign) {
  acc.coef = sign > 0 ? Fr.mul(acc.coef, t.coef) : Fr.div(acc.coef, t.coef);
  t.num.forEach(f => acc.fs.push({ b: f.b, e: sign > 0 ? f.e : Fr.neg(f.e) }));
  t.den.forEach(f => acc.fs.push({ b: f.b, e: sign > 0 ? Fr.neg(f.e) : f.e }));
}
function makeTerm(n) {
  const acc = { coef: ONE, fs: [] };
  collect(n, acc, 1);
  // merge bases that are the same
  const map = new Map(), order = [];
  const expMap = new Map();
  const rest = [];
  for (const f of acc.fs) {
    if (f.b.t === 'exp' && (f.b.a.t === 'poly' || f.b.a.t === 'x')) {
      const key = 'EXP' + f.b.base;
      const contrib = scalePoly(asPoly(f.b.a), f.e);
      const cur = expMap.get(key);
      if (!cur) expMap.set(key, { base: f.b.base, p: contrib, pos: f.e.n > 0, neg: f.e.n < 0 });
      else { cur.p = addPoly(cur.p, contrib); cur.pos = cur.pos || f.e.n > 0; cur.neg = cur.neg || f.e.n < 0; }
    } else rest.push(f);
  }
  for (const m of expMap.values()) {
    if (m.p.terms.length === 0) continue;
    const lead = m.p.terms[0].c.n;
    if (!m.pos || (m.neg && lead < 0)) rest.push({ b: N.exp(m.base, negatePoly(m.p)), e: F(-1) });
    else rest.push({ b: N.exp(m.base, m.p), e: ONE });
  }
  acc.fs = rest;
  for (const f of acc.fs) {
    const key = tex(f.b) + (Fr.isInt(f.e) ? '|I' : '|H');
    if (!map.has(key)) { map.set(key, { b: f.b, e: ZERO }); order.push(key); }
    const m = map.get(key); m.e = Fr.add(m.e, f.e);
  }
  const num = [], den = [];
  for (const key of order) {
    const m = map.get(key);
    if (m.e.n > 0) num.push(m);
    else if (m.e.n < 0) den.push({ b: m.b, e: Fr.neg(m.e) });
  }
  const frank = (f) => (f.b.t === 'log' && !Fr.eq(f.e, ONE)) ? 3 : rank(f.b);
  const srt = (a, b) => frank(a) - frank(b);
  num.sort(srt); den.sort(srt);
  return { t: 'term', coef: acc.coef, num, den };
}
function flattenAdd(n) {
  return n.terms.flatMap(t => t.t === 'add' ? flattenAdd(t) : [t]);
}
// tidy: returns a term or an add of terms
function tidy(n) {
  if (n.t === 'add') {
    let terms = [];
    for (const t of flattenAdd(n)) {
      const tt = makeTerm(t);
      if (tt.coef.n === 0) continue;
      // term that is just a sum with coef 1 and no den, so splice it
      if (Fr.eq(tt.coef, ONE) && tt.den.length === 0 && tt.num.length === 1 && tt.num[0].b.t === 'add' && Fr.eq(tt.num[0].e, ONE))
        terms.push(...tt.num[0].b.terms);
      else terms.push(tt);
    }
    if (terms.length === 0) return { t: 'term', coef: ZERO, num: [], den: [] };
    if (terms.length === 1) return terms[0];
    return N.add(terms);
  }
  return makeTerm(n);
}
function factorNode(f) { return Fr.eq(f.e, ONE) ? f.b : N.pow(f.b, f.e); }
function termTex(t) {
  const neg = t.coef.n < 0;
  const c = neg ? Fr.neg(t.coef) : t.coef;
  const numN = c.n, denN = c.d;
  // sums that contain fractions stay outside the main fraction
  const fracSum = (f) => f.b.t === 'add' && Fr.eq(f.e, ONE) && f.b.terms.some(x => x.t === 'term' && (x.den.length || x.coef.d !== 1));
  const hasDen0 = t.den.length > 0 || denN !== 1;
  const isSum = (f) => f.b.t === 'add' && Fr.eq(f.e, ONE);
  const others = t.num.filter(f => !isSum(f));
  const keepOut = (f) => fracSum(f) || (isSum(f) && hasDen0 && others.length > 0);
  const outside = t.num.filter(keepOut);
  const numF = t.num.filter(f => !keepOut(f)).map(factorNode), denF = t.den.map(factorNode);
  const hasDen = hasDen0;
  const side = (k, fs, isDen) => {
    // k is a positive integer coef
    if (fs.length === 0) return String(k);
    if (k === 1 && fs.length === 1 && needsBr(fs[0]) && (isDen || (outside.length === 0 && (hasDen || !neg)))) return tex(fs[0]);
    if (k === 1) return juxt(fs);
    return juxt([N.num(k)].concat(fs)).replace(/^(\d+) (?!\\times)/, '$1');
  };
  let body;
  if (!hasDen) body = (numF.length === 0 && numN === 1 && outside.length) ? '' : side(numN, numF);
  else body = '\\frac{' + side(numN, numF) + '}{' + side(denN, denF, true) + '}';
  for (const o of outside) body += (body ? ' ' : '') + br(tex(o.b));
  return (neg ? '-' : '') + body;
}

// differentiation primitives
// derivative of outer function at argument g (raw form)
function fprime(n, g) {
  const k = n.k;
  switch (n.t) {
    case 'pow': {
      const c = Fr.mul(k, n.e), e1 = Fr.sub(n.e, ONE);
      if (e1.n === 0) return N.num(c);
      return N.mul([N.num(c), N.pow(g, e1)]); }
    case 'exp':
      if (n.base === 'e') return N.mul([N.num(k), N.exp('e', g)]);
      return N.mul([N.num(k), N.exp(n.base, g), N.lnc(n.base)]);
    case 'log': {
      let top = N.num(k), bot = g;
      if (g.t === 'quot') { top = Fr.eq(k, ONE) ? g.v : N.mul([N.num(k), g.v]); bot = g.u; }
      if (n.base === 'e') return N.div(top, bot);
      return N.div(top, N.mul([bot, N.lnc(n.base)])); }
    case 'fn': {
      const nk = Fr.neg(k);
      switch (n.name) {
        case 'sin': return N.mul([N.num(k), N.fn('cos', g)]);
        case 'cos': return N.mul([N.num(nk), N.fn('sin', g)]);
        case 'tan': return N.mul([N.num(k), N.pow(N.fn('sec', g), 2)]);
        case 'sec': return N.mul([N.num(k), N.fn('sec', g), N.fn('tan', g)]);
        case 'cosec': return N.mul([N.num(nk), N.fn('cosec', g), N.fn('cot', g)]);
        case 'cot': return N.mul([N.num(nk), N.pow(N.fn('cosec', g), 2)]);
      } }
  }
  throw new Error('fprime: ' + n.t);
}
function polyDeriv(p) {
  const terms = [];
  for (const t of p.terms) if (t.n > 0) terms.push({ c: Fr.mul(t.c, F(t.n)), n: t.n - 1 });
  if (terms.length === 0) return N.num(0);
  if (terms.length === 1 && terms[0].n === 0) return N.num(terms[0].c);
  return N.poly(terms);
}
function withArg(n, a) { return Object.assign({}, n, { a, b: n.t === 'pow' ? a : undefined }); }
function argOf(n) { return n.t === 'pow' ? n.b : n.a; }
function setArg(n, a) { return n.t === 'pow' ? Object.assign({}, n, { b: a }) : Object.assign({}, n, { a }); }
function asPoly(a) { return a.t === 'x' ? N.poly([{ c: ONE, n: 1 }]) : a; }
function scalePoly(p, c) { return N.poly(p.terms.map(t => ({ c: Fr.mul(t.c, c), n: t.n }))); }
function addPoly(p, q) {
  const m = new Map();
  for (const t of p.terms.concat(q.terms)) m.set(t.n, Fr.add(m.get(t.n) || ZERO, t.c));
  const terms = [...m.entries()].filter(([n, c]) => c.n !== 0).sort((a, b) => b[0] - a[0]).map(([n, c]) => ({ c, n }));
  return N.poly(terms);
}
function negatePoly(p) { return N.poly(p.terms.map(t => ({ c: Fr.neg(t.c), n: t.n }))); }
// rewrite 1/v as a power for the product route
function reciprocal(v) {
  if (v.t === 'pow') return N.pow(v.b, Fr.neg(v.e), Fr.div(ONE, v.k));
  if (v.t === 'exp' && (v.a.t === 'poly' || v.a.t === 'x')) return N.exp(v.base, negatePoly(asPoly(v.a)), Fr.div(ONE, v.k));
  if (v.t === 'poly' && v.terms.length === 1) { const t = v.terms[0]; return N.pow(N.x(), F(-t.n), Fr.div(ONE, t.c)); }
  return N.pow(v, F(-1));
}
const SYMS = ['\\square', '\\triangle'];
const sameT = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
const tt = (n) => tex(n);
function same(a, b) { return tex(a) === tex(b); }

// derive returns {asm, fin, steps}
// ctx has route, depth, label and symlevel
function derive(n, ctx) {
  const d = ctx.depth, L = ctx.label;
  const line = (lead, t, extra) => Object.assign({ lead, tex: t, depth: d }, extra || {});
  if (n.t === 'x') { const f = N.num(1); return { asm: f, fin: tidy(f), steps: [line('', L + ' = 1')] }; }
  if (n.t === 'poly') { const f = polyDeriv(n); return { asm: f, fin: tidy(f), steps: [line('', L + ' = ' + tt(f))] }; }
  if (isFunc(n)) {
    const g = argOf(n);
    if (isX(g)) { // standard result
      const raw = fprime(n, N.x()); const fin = tidy(raw);
      const r = tt(raw), f = tt(fin);
      return { asm: raw, fin, steps: [line('Standard result', L + ' = ' + r + (sameT(r, f) ? '' : ' = ' + f))] };
    }
    const sym = SYMS[Math.min(ctx.symLevel, SYMS.length - 1)];
    const outer = setArg(n, N.box(sym));
    const inner = derive(g, { route: ctx.route, depth: d + 1, label: sym + "'", symLevel: ctx.symLevel + 1 });
    const outerD = fprime(n, N.box(sym));
    const asm = N.times([fprime(n, g), inner.fin]);
    const fin = tidy(asm);
    const a = tt(asm), f = tt(fin);
    const steps = [
      line('Chain rule', '\\text{outer: } ' + tt(outer) + ' \\qquad \\text{inner: } ' + sym + ' = ' + tt(g), { rule: 'chain' }),
      ...inner.steps,
      line('', "\\text{outer}' = " + tt(outerD)),
      line('', L + " = \\text{outer}' \\times " + sym + "' = " + a + (sameT(a, f) ? '' : ' = ' + f), { assembly: true }),
    ];
    return { asm, fin, steps };
  }
  if (n.t === 'prod' || (n.t === 'quot' && ctx.route === 'product')) {
    let u = n.u, v = n.v, pre = [];
    if (n.t === 'quot') {
      v = reciprocal(n.v);
      pre.push(line('Rewrite as a product', tt(n) + ' = ' + juxt([u, v]), { rule: 'rewrite' }));
    }
    const sub = (m, lab) => derive(m, { route: ctx.route, depth: d + 1, label: lab, symLevel: ctx.symLevel });
    const du = sub(u, "u'"), dv = sub(v, "v'");
    const asm = N.add([N.times([du.fin, v]), N.times([u, dv.fin])]);
    const fin = tidy(asm);
    const a = tt(asm), f = tt(fin);
    return { asm, fin, steps: [
      ...pre,
      line('Product rule', "u = " + tt(u) + ' \\qquad v = ' + tt(v), { rule: 'product' }),
      ...du.steps, ...dv.steps,
      line('', L + " = u'v + uv' = " + a + (sameT(a, f) ? '' : ' = ' + f), { assembly: true }),
    ] };
  }
  if (n.t === 'quot') {
    const u = n.u, v = n.v;
    const sub = (m, lab) => derive(m, { route: ctx.route, depth: d + 1, label: lab, symLevel: ctx.symLevel });
    const du = sub(u, "u'"), dv = sub(v, "v'");
    const asm = N.div(N.add([N.times([v, du.fin]), N.mul([N.num(-1), N.times([u, dv.fin])])]), N.pow(v, 2));
    const numFin = tidy(N.add([N.times([v, du.fin]), N.mul([N.num(-1), N.times([u, dv.fin])])]));
    const denFin = tidy(N.pow(v, 2));
    const fin = N.div(numFin, denFin);
    const a = tt(asm), f = tt(fin);
    return { asm, fin, steps: [
      line('Quotient rule', "u = " + tt(u) + ' \\qquad v = ' + tt(v), { rule: 'quotient' }),
      ...du.steps, ...dv.steps,
      line('', L + " = \\frac{vu' - uv'}{v^{2}} = " + a + (sameT(a, f) ? '' : ' = ' + f), { assembly: true }),
    ] };
  }
  throw new Error('derive: ' + n.t);
}
function hasQuot(n) {
  if (!n || typeof n !== 'object') return false;
  if (n.t === 'quot') return true;
  return ['u', 'v', 'a', 'b'].some(k => n[k] && hasQuot(n[k]));
}
function routesFor(q) { return hasQuot(q) ? ['quotient', 'product'] : ['default']; }

// question display
// top level negative power shown as a reciprocal
function questionTex(q) {
  if (q.t === 'pow' && q.e.n < 0 && !q.idx) {
    const r = N.pow(q.b, Fr.neg(q.e));
    const k = q.k;
    const num = k.n < 0 ? String(-k.n) : String(k.n);
    const rt = Fr.eq(q.e, F(-1)) ? tex(q.b) : tex(r);
    const den = k.d === 1 ? rt : k.d + (needsWrap(rt) ? br(rt) : rt);
    return (k.n < 0 ? '-' : '') + '\\frac{' + num + '}{' + den + '}';
  }
  return tex(q);
}

// generator, and which inner kinds each outer family accepts
const ALLOWED = {
  power: ['poly', 'trig', 'log', 'prod', 'quot'],
  exp:   ['poly', 'trig', 'root', 'prod', 'quot'],
  log:   ['poly', 'trig', 'prod', 'quot'],
  trig:  ['poly', 'root'],
};
function genLinear(r, opts = {}) {
  let a, b;
  do {
    a = r.wpick([[1, 3], [2, 3], [3, 3], [4, 1], [5, 1], [-1, 1], [-2, 1]]);
    b = opts.noConst ? 0 : r.int(-5, 5);
  } while ((a === 1 && b === 0) || (opts.needConst && b === 0) || (a < 0 && b <= 0));
  const terms = [{ c: F(a), n: 1 }];
  if (b !== 0) terms.push({ c: F(b), n: 0 });
  if (a < 0 && b > 0) terms.reverse(); // put the positive term first
  return N.poly(terms);
}
function genPolyInner(r) {
  const kind = r.wpick([['lin', 6], ['quad', 3], ['cubic', 1]]);
  if (kind === 'lin') return genLinear(r);
  const n = kind === 'quad' ? 2 : 3;
  const a = r.wpick([[1, 4], [2, 2], [3, 1]]);
  if (kind === 'quad' && r() < 0.3) return N.poly([{ c: F(a), n: 2 }, { c: F(r.nz(-5, 5)), n: 1 }]);
  return N.poly([{ c: F(a), n }, { c: F(r.nz(-5, 5)), n: 0 }]);
}
function genKx(r) { // kx argument, k may be 1
  const k = r.wpick([[1, 3], [2, 3], [3, 3], [4, 1], [5, 1]]);
  return N.poly([{ c: F(k), n: 1 }]);
}
function pickPowerExp(r, allowNeg = true) {
  const opts = [[F(2), 3], [F(3), 3], [F(4), 3], [F(5), 2], [F(6), 1], [F(1, 2), 3], [F(3, 2), 1]];
  if (allowNeg) opts.push([F(-1), 2], [F(-2), 2], [F(-1, 2), 2]);
  return r.wpick(opts);
}
function pickTrig(r) { return r.wpick([['sin', 5], ['cos', 5], ['tan', 3], ['sec', 1], ['cosec', 1], ['cot', 1]]); }
function pickBase(r) { return r.pick([2, 3, 5, 10]); }
// wrap arg in an outer function of the given family
function outerOf(family, arg, r, o = {}) {
  switch (family) {
    case 'power': return N.pow(arg, pickPowerExp(r, o.allowNeg !== false));
    case 'root': return N.pow(arg, r.wpick([[F(1, 2), 4], [F(3, 2), 1], [F(-1, 2), o.allowNeg === false ? 0 : 2]]));
    case 'exp': return N.exp(r() < 0.8 ? 'e' : pickBase(r), arg);
    case 'log': return N.log(r() < 0.8 ? 'e' : pickBase(r), arg);
    case 'trig': return N.fn(pickTrig(r), arg);
  }
}
// simple function of x (no chain), used for single rule product and quotient
function genSimple(r, kinds) {
  const kind = r.pick(kinds);
  switch (kind) {
    case 'mono': return N.poly([{ c: F(r.wpick([[1, 4], [2, 2], [3, 2], [4, 1], [5, 1]])), n: r.int(1, 4) }]);
    case 'lin': return genLinear(r, { needConst: true });
    case 'exp': return N.exp('e', N.x());
    case 'log': return N.log('e', N.x());
    case 'trig': return N.fn(r.pick(['sin', 'cos', 'tan']), N.x());
    case 'root': return N.pow(N.x(), F(1, 2));
  }
}
// a chain with a nontrivial inner (single chain)
function genChainPiece(r, o = {}) {
  const family = r.wpick([['power', 4], ['exp', 3], ['log', o.noLog ? 0 : 2], ['trig', 4]]);
  if (family === 'power') {
    const inner = r() < 0.75 ? genPolyInner(r) : (r() < 0.6 ? N.fn(r.pick(['sin', 'cos', 'tan']), N.x()) : N.log('e', N.x()));
    if (inner.t === 'poly' && inner.terms.length < 2) return genChainPiece(r, o);
    return outerOf('power', inner, r, o);
  }
  if (family === 'exp') return N.exp(r() < 0.85 ? 'e' : pickBase(r), r() < 0.7 ? genKxNon1(r, true) : genPolyInner(r));
  if (family === 'log') return N.log(r() < 0.8 ? 'e' : pickBase(r), genPolyInner(r));
  return N.fn(pickTrig(r), r() < 0.7 ? genKxNon1(r) : genPolyInner(r));
}
function genKxNon1(r, allowNeg) { const k = r.wpick([[2, 3], [3, 3], [4, 1], [5, 1], [-1, allowNeg ? 1 : 0], [-2, allowNeg ? 1 : 0]]); return N.poly([{ c: F(k), n: 1 }]); }

const TYPES = {
  chain: 'Chain rule only',
  product: 'Product rule only',
  quotient: 'Quotient rule only',
  product_chain: 'Product with a chain inside',
  quotient_chain: 'Quotient with a chain inside',
  chain_chain: 'Chain inside a chain',
  chain_product: 'Chain with a product inside',
  chain_quotient: 'Chain with a quotient inside',
};
function orderPair(u, v) {
  const rk = (n) => n.t === 'poly' ? 0 : n.t === 'exp' ? 1 : (n.t === 'pow' && n.b.t === 'x') ? 0.5
    : (n.t === 'pow' && (n.b.t === 'fn' || n.b.t === 'log')) ? 4.5 : n.t === 'pow' ? 2 : n.t === 'fn' ? 4 : n.t === 'log' ? 5 : 3;
  return rk(u) <= rk(v) ? [u, v] : [v, u];
}
function okPair(u, v) {
  if (u.t === 'poly' && v.t === 'poly') return false;
  if (u.t === 'exp' && v.t === 'exp') return false;
  return tex(u) !== tex(v);
}
// specific hints for each generated expression and type
function linCoef(p) {
  const xt = (p && p.terms || []).find(t => t.n === 1);
  return xt ? xt.c : ONE;
}
function fnHintName(q) {
  if (q.t === 'pow') return 'the outer power $u^{' + Fr.tex(q.e) + '}$';
  if (q.t === 'exp') return q.base === 'e' ? '$e^{u}$' : '$' + q.base + '^{u}$';
  if (q.t === 'log') return q.base === 'e' ? '$\\ln u$' : '$\\log_{' + q.base + '} u$';
  return '$' + FNTEX[q.name] + ' u$';
}
function ruleHint(q) {
  if (q.t === 'prod') {
    const hard = [q.u, q.v].filter(m => ruleCount(m) > 0);
    let strong = 'Differentiate each factor separately, keeping the other factor unchanged, then add the two terms: $u\'v + uv\'$ with $u = ' + tex(q.u) + '$ and $v = ' + tex(q.v) + '$.';
    if (hard.length) strong += ' The factor $' + tex(hard[0]) + '$ also needs its own rule (chain, product or quotient) first.';
    return {
      hint: 'Use the product rule. Take $u = ' + tex(q.u) + '$ and $v = ' + tex(q.v) + '$, then write $u\'v + uv\'$.',
      hintStrong: strong,
    };
  }
  if (q.t === 'quot') {
    const hard = [q.u, q.v].filter(m => ruleCount(m) > 0);
    let strong = 'Write $u = ' + tex(q.u) + '$ and $v = ' + tex(q.v) + '$. Differentiate each separately, then substitute into $\\frac{vu\' - uv\'}{v^{2}}$ and watch the minus sign.';
    if (hard.length) strong += ' The part $' + tex(hard[0]) + '$ also needs its own rule (chain, product or quotient) first.';
    return {
      hint: 'Use the quotient rule with $u = ' + tex(q.u) + '$ and $v = ' + tex(q.v) + '$. The formula is $\\frac{vu\' - uv\'}{v^{2}}$.',
      hintStrong: strong,
    };
  }
  if (isFunc(q)) {
    const g = argOf(q);
    return {
      hint: 'Use the chain rule. The inside function is $' + tex(g) + '$; differentiate the outer function first, then multiply by the derivative of the inside.',
      hintStrong: 'Let $u = ' + tex(g) + '$. The outer function is ' + fnHintName(q) + '. Work out $\\frac{du}{dx}$ separately, then multiply the outer derivative by it.',
    };
  }
  return null;
}
function hintFor(type, q) {
  const expr = questionTex(q);
  if (type === 'ess_power') {
    return {
      hint: 'Write $' + expr + '$ using index notation, then use the power rule $\\frac{d}{dx}(x^{n}) = nx^{n-1}$.',
      hintStrong: 'Here the power is $n = ' + Fr.tex(q.e) + '$. Multiply by $' + Fr.tex(q.e) + '$, subtract $1$ from the power, and keep the constant multiplier in front.',
    };
  }
  if (type === 'ess_linear') {
    const a = linCoef(q.b);
    return {
      hint: 'This is a power of a linear expression. Use the chain rule: differentiate the power, then multiply by the derivative of $' + tex(q.b) + '$.',
      hintStrong: 'Write $y = ' + expr + '$. With $u = ' + tex(q.b) + '$, $\\frac{du}{dx} = ' + Fr.tex(a) + '$ and the power is $n = ' + Fr.tex(q.e) + '$. Multiply the power, the $u^{n-1}$ term and the inner derivative together.',
    };
  }
  if (type === 'ess_exp' || type === 'ess_exp_e' || type === 'ess_exp_a') {
    const k = kOf(q.a);
    if (q.base === 'e') {
      return {
        hint: 'Use $\\frac{d}{dx}(e^{kx}) = ke^{kx}$ with the inner power $kx$.',
        hintStrong: 'Here $k = ' + Fr.tex(k) + '$, so differentiating $e^{' + tex(q.a) + '}$ gives $' + kPrefix(k) + 'e^{' + tex(q.a) + '}$. Multiply by the constant multiplier in front.',
      };
    }
    return {
      hint: 'Use $\\frac{d}{dx}(a^{kx}) = ka^{kx}\\ln a$. Do not forget the $\\ln a$ factor.',
      hintStrong: 'Here $a = ' + q.base + '$ and $k = ' + Fr.tex(k) + '$, so the derivative keeps $' + q.base + '^{' + tex(q.a) + '}$ and multiplies by $' + kPrefix(k) + '\\ln ' + q.base + '$.',
    };
  }
  if (type === 'ess_log' || type === 'ess_ln' || type === 'ess_log_a') {
    const k = kOf(q.a);
    if (q.base === 'e') {
      return {
        hint: 'Use $\\frac{d}{dx}(\\ln kx) = \\frac{1}{x}$; the $k$ cancels when you differentiate.',
        hintStrong: 'Here $k = ' + Fr.tex(k) + '$ inside the log, so $\\ln ' + tex(q.a) + '$ differentiates to $\\frac{1}{x}$.' + (Fr.eq(q.k, ONE) ? '' : ' Multiply by $' + Fr.tex(q.k) + '$.')
      };
    }
    return {
      hint: 'Use $\\frac{d}{dx}(\\log_{a} kx) = \\frac{1}{x\\ln a}$ with base $a = ' + q.base + '$; the $k$ cancels.',
      hintStrong: 'Here $k = ' + Fr.tex(k) + '$ inside the log. The derivative has $x\\ln ' + q.base + '$ underneath' + (Fr.eq(q.k, ONE) ? '.' : '; multiply by $' + Fr.tex(q.k) + '$.')
    };
  }
  if (type === 'ess_trig' || type === 'ess_rtrig') {
    const k = kOf(q.a);
    const pat = PATTERNS[q.name] || '';
    const signNote = ['cos', 'cosec', 'cot'].includes(q.name) ? ' Remember the minus sign in the standard derivative.' : '';
    return {
      hint: 'Use the standard derivative of $' + FNTEX[q.name] + '$ and remember the chain rule factor from $kx$.' + signNote,
      hintStrong: 'The pattern is $' + pat + '$. Here $k = ' + Fr.tex(k) + '$' + (Fr.eq(q.k, ONE) ? '' : ' and the multiplier is $' + Fr.tex(q.k) + '$') + '.' + signNote,
    };
  }
  const rule = ruleHint(q);
  if (rule) return rule;
  return { hint: 'Differentiate $' + expr + '$ term by term.', hintStrong: 'Check the structure of $' + expr + '$ and apply the matching rule.' };
}

function generate(type, seed) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 50; attempt++) {
    const q = genOnce(type, r);
    if (q) {
      const h = hintFor(type, q);
      return { type, seed, q, tex: questionTex(q), hint: h.hint, hintStrong: h.hintStrong };
    }
  }
  throw new Error('generate failed: ' + type);
}
function genOnce(type, r) {
  switch (type) {
    case 'chain': {
      // one chain: inner is a polynomial, or a basic function of x inside a power
      if (r() < 0.35) {
        const inner = r() < 0.7 ? N.fn(pickTrig(r), N.x()) : N.log('e', N.x());
        return N.pow(inner, pickPowerExp(r));
      }
      return genChainPiece(r);
    }
    case 'product': {
      const u = genSimple(r, ['mono', 'mono', 'lin']), v = genSimple(r, ['exp', 'log', 'trig', 'root']);
      if (v.t === 'pow' && u.terms.length === 1) return null; // x^n sqrt(x) is just a power
      return okPair(u, v) ? N.prod(...orderPair(u, v)) : null;
    }
    case 'quotient': {
      const u = genSimple(r, ['mono', 'lin', 'exp', 'log', 'trig']), v = genSimple(r, ['mono', 'lin', 'exp', 'trig']);
      return okPair(u, v) ? N.quot(u, v) : null;
    }
    case 'product_chain': {
      const u = r() < 0.5 ? genSimple(r, ['mono', 'mono', 'exp', 'trig', 'log']) : genChainPiece(r, { allowNeg: false });
      const v = genChainPiece(r, { allowNeg: false });
      if (v.t === 'pow' && v.e.n < 0) return null;
      if (u.t === 'pow' && u.e.n < 0) return null;
      return okPair(u, v) ? N.prod(...orderPair(u, v)) : null;
    }
    case 'quotient_chain': {
      const chainTop = r() < 0.5;
      const u = chainTop ? genChainPiece(r, { allowNeg: false }) : genSimple(r, ['mono', 'lin', 'exp', 'trig', 'log']);
      const v = chainTop && r() < 0.5 ? genSimple(r, ['mono', 'lin', 'trig']) : genChainPiece(r, { allowNeg: false, noLog: true });
      if ((u.t === 'pow' && u.e.n < 0) || (v.t === 'pow' && v.e.n < 0)) return null;
      return okPair(u, v) ? N.quot(u, v) : null;
    }
    case 'chain_chain': {
      // f(g(h(x))): g is a function with a nontrivial inner h
      const gFam = r.wpick([['trig', 4], ['log', 2], ['exp', 2], ['power', 2]]);
      let g;
      if (gFam === 'trig') g = N.fn(pickTrig(r), r() < 0.7 ? genKxNon1(r) : genPolyInner(r));
      else if (gFam === 'log') g = N.log(r() < 0.85 ? 'e' : pickBase(r), r() < 0.5 ? genKxNon1(r) : genPolyInner(r));
      else if (gFam === 'exp') g = N.exp('e', r() < 0.5 ? genKxNon1(r, true) : genPolyInner(r));
      else { const h = genPolyInner(r); if (h.terms.length < 2) return null; g = N.pow(h, r.wpick([[F(2), 2], [F(3), 2], [F(1, 2), 2]])); }
      const kind = gFam === 'power' ? 'poly' : gFam; // what the outer sees as its inner kind
      const fams = Object.keys(ALLOWED).filter(f => ALLOWED[f].includes(kind === 'poly' ? 'poly' : kind) && !(f === 'power' && gFam === 'power'));
      const f = r.pick(fams.length ? fams : ['power']);
      if (gFam === 'power' && f === 'trig') return null; // trig of a power of poly as poly inner? keep it simple
      if (f === 'log' && gFam === 'exp') return null;
      if (f === 'exp' && gFam === 'log') return null;
      if (gFam === 'power' && f === 'log') return null; // ln of a power is a log law case
      if (gFam === 'exp' && f === 'power') return null;  // (e^u)^n simplifies
      if (gFam === 'power' && f === 'exp' && Fr.isInt(g.e)) return null; // e^{(poly)^n} is not a sensible question
      return outerOf(f, g, r);
    }
    case 'chain_product': {
      const u = genSimple(r, ['mono', 'mono']);
      const v = genSimple(r, ['exp', 'log', 'trig']);
      if (!okPair(u, v)) return null;
      const inner = N.prod(...orderPair(u, v));
      const f = r.wpick([['power', 4], ['exp', 3], ['log', 3]]);
      if (f === 'exp' && v.t === 'log') return null;
      if (f === 'log' && v.t === 'exp') return null;
      return outerOf(f, inner, r, { allowNeg: true });
    }
    case 'chain_quotient': {
      const u = genSimple(r, ['mono', 'lin', 'lin']);
      const v = genSimple(r, ['lin', 'lin', 'trig', 'exp']);
      if (!okPair(u, v)) return null;
      const inner = N.quot(u, v);
      const f = r.wpick([['power', 4], ['log', 3]]); // e^{fraction} is unreadable, so exp is excluded here
      return outerOf(f, inner, r, { allowNeg: false });
    }
  }
  throw new Error('unknown type ' + type);
}

// numerical checking
function sampleXs(q, r, count = 6) {
  const xs = [];
  const windows = [[-3, 3], [0.2, 8], [-1, 1], [3, 12]];
  for (let i = 0; i < 800 && xs.length < count; i++) {
    const w = windows[Math.floor(i / 200)];
    const x = Math.round((w[0] + r() * (w[1] - w[0])) * 1000) / 1000;
    const f0 = ev(q, x), f1 = ev(q, x + 1e-4), f2 = ev(q, x - 1e-4);
    if (![f0, f1, f2].every(Number.isFinite)) continue;
    if (Math.abs(f0) > 1e7) continue;
    // reject points near singularities: two step sizes must agree
    const d1 = numDeriv(q, x, 1e-5), d2 = numDeriv(q, x, 1e-4);
    if (!Number.isFinite(d1) || Math.abs(d1) > 1e7 || Math.abs(d1 - d2) > 1e-4 * Math.max(1, Math.abs(d1))) continue;
    xs.push(x);
  }
  return xs;
}
function numDeriv(q, x, h) { return (ev(q, x + h) - ev(q, x - h)) / (2 * h); }
function checkDerivative(q, d, xs) {
  if (xs.length < 3) return { ok: false, reason: 'Too few valid test points' };
  for (const x of xs) {
    const a = ev(d, x), b = numDeriv(q, x, 1e-5);
    if (!Number.isFinite(a) || Math.abs(a - b) > 1e-4 * Math.max(1, Math.abs(b)))
      return { ok: false, reason: 'Mismatch at x = ' + x + ': formula ' + a.toPrecision(6) + ', numerical ' + b.toPrecision(6) };
  }
  return { ok: true };
}


// mvp modes: essential derivatives, single rule and combined rules
const V = (name) => ({ t: 'var', name });
const kxArg = (k) => k === 1 ? N.x() : N.poly([{ c: F(k), n: 1 }]);
function coefPick(r, p1 = 0.55) { return r() < p1 ? 1 : r.wpick([[2, 3], [3, 3], [4, 2], [5, 2], [-1, 1], [-2, 1], [-3, 1]]); }
function idxCopy(n) { return Object.assign({}, n, { idx: true }); }
// does the displayed question differ from its index form?
function isRewritten(q) { return q.t === 'pow' && !q.idx && (q.e.n < 0 || Fr.eq(q.e, F(1, 2))); }

const ESS_TYPES = {
  ess_power: 'Powers of x',
  ess_linear: 'Powers of (ax + b)',
  ess_exp_e: 'e^kx',
  ess_exp_a: 'a^kx',
  ess_ln: 'ln kx',
  ess_log_a: 'log_a kx',
  ess_trig: 'sin, cos, tan',
  ess_rtrig: 'sec, cosec, cot',
};
// retired essential types, kept so saved revisit questions still regenerate the same
const LEGACY_TYPES = { ess_exp: 'Exponentials', ess_log: 'Logarithms' };
// function families (shared filter)
const FAMILIES = [
  { id: 'pow_x',   name: 'Powers of x',        tex: 'x^{n}',            ess: 'ess_power' },
  { id: 'pow_lin', name: 'Powers of (ax + b)', tex: '(ax+b)^{n}',       ess: 'ess_linear' },
  { id: 'exp_e',   name: 'e^kx',               tex: 'e^{kx}',           ess: 'ess_exp_e' },
  { id: 'exp_a',   name: 'a^kx',               tex: 'a^{kx}',           ess: 'ess_exp_a' },
  { id: 'ln',      name: 'ln kx',              tex: '\\ln kx',          ess: 'ess_ln' },
  { id: 'log_a',   name: 'log_a kx',           tex: '\\log_{a} kx',     ess: 'ess_log_a' },
  { id: 'trig',    name: 'sin, cos, tan',      tex: '\\sin, \\cos, \\tan', ess: 'ess_trig' },
  { id: 'rtrig',   name: 'sec, cosec, cot',    tex: '\\sec, \\operatorname{cosec}, \\cot', ess: 'ess_rtrig' },
];
const FULL_MASK = (1 << FAMILIES.length) - 1;
const famBit = (id) => 1 << FAMILIES.findIndex(f => f.id === id);
function maskOf(ids) { return ids.reduce((m, id) => m | famBit(id), 0); }
function idsOf(mask) { return FAMILIES.filter((f, i) => mask & (1 << i)).map(f => f.id); }
// families used anywhere in a single rule or combined question.
// a power of anything other than x or ax+b counts as powers of x (agreed 1 dec 2026).
function familiesOf(q) {
  const out = new Set();
  const isLin = (p) => p.t === 'poly' && p.terms.every(t => t.n <= 1);
  const walk = (n, inArg) => {
    switch (n.t) {
      case 'x': if (!inArg) out.add('pow_x'); return;
      case 'poly': if (!(inArg && isLin(n))) out.add('pow_x'); return;
      case 'pow':
        if (n.b.t === 'x' || (n.b.t === 'poly' && n.b.terms.length === 1)) { out.add('pow_x'); return; }
        if (isLinearPoly(n.b)) { out.add('pow_lin'); return; }
        out.add('pow_x'); walk(n.b, false); return;
      case 'exp': out.add(n.base === 'e' ? 'exp_e' : 'exp_a'); walk(n.a, true); return;
      case 'log': out.add(n.base === 'e' ? 'ln' : 'log_a'); walk(n.a, true); return;
      case 'fn': out.add(['sin', 'cos', 'tan'].includes(n.name) ? 'trig' : 'rtrig'); walk(n.a, true); return;
      case 'prod': case 'quot': walk(n.u, false); walk(n.v, false); return;
    }
  };
  walk(q, false);
  return out;
}
function allowedBy(q, mask) { for (const f of familiesOf(q)) if (!(mask & famBit(f))) return false; return true; }
const SINGLE_TYPES = { single_chain: 'Chain rule', single_product: 'Product rule', single_quotient: 'Quotient rule' };
const COMBINED_TYPES = {
  product_chain: 'Product with a chain inside',
  quotient_chain: 'Quotient with a chain inside',
  chain_chain: 'Chain inside a chain',
  chain_product: 'Chain with a product inside',
  chain_quotient: 'Chain with a quotient inside',
};
const MODES = {
  essential: { name: 'Essential derivatives', types: ESS_TYPES },
  single: { name: 'Single rule', types: SINGLE_TYPES },
  combined: { name: 'Combined rules', types: COMBINED_TYPES },
};
const ALL_TYPES = Object.assign({}, ESS_TYPES, LEGACY_TYPES, SINGLE_TYPES, COMBINED_TYPES);
function modeOf(type) { return (type in ESS_TYPES || type in LEGACY_TYPES) ? 'essential' : type in SINGLE_TYPES ? 'single' : 'combined'; }

function genEssential(type, r) {
  const c = F(coefPick(r));
  switch (type) {
    case 'ess_power': {
      const e = r.wpick([[F(2), 2], [F(3), 2], [F(4), 2], [F(5), 1], [F(6), 1], [F(-1), 3], [F(-2), 3], [F(-3), 2],
        [F(1, 2), 3], [F(-1, 2), 3], [F(3, 2), 1]]);
      const q = N.pow(N.x(), e, c);
      if ((e.n < 0 || Fr.eq(e, F(1, 2))) && r() < 0.35) q.idx = true;
      return q;
    }
    case 'ess_linear': {
      const lin = genLinear(r, { needConst: true });
      const e = r.wpick([[F(2), 2], [F(3), 3], [F(4), 2], [F(5), 2], [F(6), 1], [F(-1), 2], [F(-2), 2], [F(-3), 1],
        [F(1, 2), 3], [F(-1, 2), 2], [F(3, 2), 1]]);
      const q = N.pow(lin, e, c);
      if ((e.n < 0 || Fr.eq(e, F(1, 2))) && r() < 0.3) q.idx = true;
      return q;
    }
    case 'ess_exp': {
      if (r() < 0.7) return N.exp('e', kxArg(r.wpick([[1, 2], [2, 3], [3, 3], [4, 1], [5, 1], [-1, 2], [-2, 2], [-3, 1]])), c);
      return N.exp(pickBase(r), kxArg(r.wpick([[1, 2], [2, 3], [3, 2], [4, 1]])), c);
    }
    case 'ess_log': {
      const arg = kxArg(r.wpick([[1, 2], [2, 3], [3, 3], [4, 2], [5, 2], [6, 1]]));
      return r() < 0.65 ? N.log('e', arg, c) : N.log(pickBase(r), arg, c);
    }
    case 'ess_exp_e': return N.exp('e', kxArg(r.wpick([[1, 2], [2, 3], [3, 3], [4, 1], [5, 1], [-1, 2], [-2, 2], [-3, 1]])), c);
    case 'ess_exp_a': return N.exp(pickBase(r), kxArg(r.wpick([[1, 2], [2, 3], [3, 2], [4, 1]])), c);
    case 'ess_ln': return N.log('e', kxArg(r.wpick([[1, 2], [2, 3], [3, 3], [4, 2], [5, 2], [6, 1]])), c);
    case 'ess_log_a': return N.log(pickBase(r), kxArg(r.wpick([[1, 2], [2, 3], [3, 3], [4, 2], [5, 2], [6, 1]])), c);
    case 'ess_trig': return N.fn(r.pick(['sin', 'cos', 'tan']), kxArg(r.wpick([[1, 3], [2, 3], [3, 3], [4, 1], [5, 1]])), c);
    case 'ess_rtrig': return N.fn(r.pick(['sec', 'cosec', 'cot']), kxArg(r.wpick([[1, 3], [2, 3], [3, 3], [4, 1], [5, 1]])), c);
  }
}
// an essential function usable as a factor in a product or quotient (positive powers only, coef 1)
function genEssFactor(r, kinds) {
  const kind = r.pick(kinds);
  const k = () => r.wpick([[1, 3], [2, 3], [3, 3], [4, 1]]);
  switch (kind) {
    case 'mono': return N.poly([{ c: F(r.wpick([[1, 4], [2, 2], [3, 2], [4, 1], [5, 1]])), n: r.int(1, 4) }]);
    case 'lin': return genLinear(r, { needConst: true });
    case 'linpow': return N.pow(genLinear(r, { needConst: true }), r.wpick([[F(2), 3], [F(3), 3], [F(4), 2], [F(1, 2), 2]]));
    case 'exp': return N.exp('e', kxArg(r.wpick([[1, 3], [2, 3], [3, 2], [-1, 1], [-2, 1]])));
    case 'log': return N.log('e', kxArg(k()));
    case 'trig': return N.fn(r.pick(['sin', 'cos', 'tan']), kxArg(k()));
    case 'rtrig': return N.fn(r.pick(['sec', 'cosec', 'cot']), kxArg(k()));
  }
}
function genSingle(type, r) {
  switch (type) {
    case 'single_chain': {
      const fam = r.wpick([['powpoly', 4], ['powfn', 3], ['powess', 4], ['exp', 2], ['log', 2], ['trig', 3], ['linear', 4], ['fnofess', 2]]);
      if (fam === 'powess') { // eg sin^4 3x, 1/cos^2 2x, sqrt(ln 5x)
        const k = kxArg(r.wpick([[2, 3], [3, 3], [4, 1], [5, 1]]));
        const inner = r() < 0.75 ? N.fn(pickTrig(r), k) : N.log('e', k);
        return N.pow(inner, r.wpick([[F(2), 3], [F(3), 3], [F(4), 2], [F(-1), 1], [F(-2), 2], [F(1, 2), 2], [F(-1, 2), 1]]));
      }
      if (fam === 'linear') { // kx + m inside: not an essential derivative
        const lin = genLinear(r, { needConst: true });
        const f = r.wpick([['exp', 3], ['expa', 1], ['log', 3], ['loga', 1], ['trig', 4], ['rtrig', 1]]);
        if (f === 'exp') return N.exp('e', lin);
        if (f === 'expa') return N.exp(pickBase(r), lin);
        if (f === 'log') return N.log('e', lin);
        if (f === 'loga') return N.log(pickBase(r), lin);
        if (f === 'trig') return N.fn(r.pick(['sin', 'cos', 'tan']), lin);
        return N.fn(r.pick(['sec', 'cosec', 'cot']), lin);
      }
      if (fam === 'fnofess') { // eg e^{sin 2x} or ln(cos 3x)
        const k = kxArg(r.wpick([[1, 2], [2, 3], [3, 2]]));
        return r() < 0.6 ? N.exp('e', N.fn(r.pick(['sin', 'cos']), k)) : N.log('e', N.fn(r.pick(['sin', 'cos']), k));
      }
      const nonlin = () => { // quadratic or cubic inner
        const n = r.wpick([[2, 3], [3, 1]]), a = r.wpick([[1, 4], [2, 2], [3, 1]]);
        if (n === 2 && r() < 0.3) return N.poly([{ c: F(a), n: 2 }, { c: F(r.nz(-5, 5)), n: 1 }]);
        return N.poly([{ c: F(a), n }, { c: F(r.nz(-5, 5)), n: 0 }]);
      };
      if (fam === 'powpoly') return N.pow(nonlin(), pickPowerExp(r));
      if (fam === 'powfn') {
        const inner = r() < 0.75 ? N.fn(r.pick(['sin', 'cos', 'tan']), N.x()) : N.log('e', N.x());
        return N.pow(inner, r.wpick([[F(2), 3], [F(3), 3], [F(4), 2], [F(-1), 1], [F(-2), 2], [F(1, 2), 2], [F(-1, 2), 1]]));
      }
      if (fam === 'exp') return N.exp('e', r() < 0.7 ? nonlin() : N.fn(r.pick(['sin', 'cos', 'tan']), N.x()));
      if (fam === 'log') return N.log('e', r() < 0.7 ? nonlin() : N.fn(r.pick(['sin', 'cos']), N.x()));
      return N.fn(r.pick(['sin', 'cos', 'tan', 'sin', 'cos']), r() < 0.8 ? nonlin() : N.pow(N.x(), F(1, 2)));
    }
    case 'single_product': {
      const u = genEssFactor(r, ['mono', 'mono', 'lin', 'linpow']);
      const v = genEssFactor(r, ['exp', 'log', 'trig', 'trig', 'rtrig', 'linpow']);
      if (!okPair(u, v) || (u.t === 'pow' && v.t === 'pow')) return null;
      return N.prod(...orderPair(u, v));
    }
    case 'single_quotient': {
      const u = genEssFactor(r, ['mono', 'lin', 'exp', 'log', 'trig']);
      const v = genEssFactor(r, ['mono', 'lin', 'linpow', 'exp', 'trig']);
      if (!okPair(u, v)) return null;
      if (u.t === 'poly' && v.t === 'poly' && u.terms.length === 1 && v.terms.length === 1) return null;
      return N.quot(u, v);
    }
  }
}
// mask: enabled function families (single rule and combined only; essential types use their own filter)
function generateItem(type, seed, mask = FULL_MASK) {
  const r = rng(seed);
  const filtered = mask !== FULL_MASK && !(type in ESS_TYPES || type in LEGACY_TYPES);
  const tries = filtered ? 4000 : 400;
  for (let attempt = 0; attempt < tries; attempt++) {
    let q;
    if (type in ESS_TYPES || type in LEGACY_TYPES) q = genEssential(type, r);
    else if (type in SINGLE_TYPES) { q = genSingle(type, r); if (q && ruleCount(q) !== 1) q = null; }
    else { q = genOnce(type, r); if (q && ruleCount(q) < 2) q = null; }
    if (q && filtered && !allowedBy(q, mask)) q = null;
    // skip questions with an empty or almost empty domain, eg sqrt(x 3) times log(3 x)
    if (q && sampleXs(q, rng((seed ^ 0x9e3779b9) >>> 0)).length < 3) q = null;
    if (q) {
      const h = hintFor(type, q);
      return { type, mode: modeOf(type), seed, mask, q, tex: questionTex(q), hint: h.hint, hintStrong: h.hintStrong };
    }
  }
  throw new Error('generate failed: ' + type);
}
// can this type be generated with this mask? cached, deterministic seeds
const _avail = new Map();
function available(type, mask) {
  const key = type + '|' + mask;
  if (_avail.has(key)) return _avail.get(key);
  let ok = false;
  for (let i = 1; i <= 3 && !ok; i++) { try { generateItem(type, 7919 * i, mask); ok = true; } catch (e) { /* nothing yet */ } }
  _avail.set(key, ok);
  return ok;
}
// for an unavailable type, which one extra family would unlock it?
function unlockers(type, mask) {
  return FAMILIES.filter((f, i) => !(mask & (1 << i)) && available(type, mask | (1 << i))).map(f => f.id);
}

// worked steps: essential
const PATTERNS = {
  xpow: "\\frac{d}{dx}\\left(x^{n}\\right) = nx^{n-1}",
  linpow: "\\frac{d}{dx}(ax+b)^{n} = an(ax+b)^{n-1}",
  expe: "\\frac{d}{dx}\\left(e^{kx}\\right) = ke^{kx}",
  expa: "\\frac{d}{dx}\\left(a^{kx}\\right) = ka^{kx}\\ln a",
  ln: "\\frac{d}{dx}\\left(\\ln kx\\right) = \\frac{1}{x}",
  loga: "\\frac{d}{dx}\\left(\\log_{a} kx\\right) = \\frac{1}{x\\ln a}",
  sin: "\\frac{d}{dx}\\left(\\sin kx\\right) = k\\cos kx",
  cos: "\\frac{d}{dx}\\left(\\cos kx\\right) = -k\\sin kx",
  tan: "\\frac{d}{dx}\\left(\\tan kx\\right) = k\\sec^{2} kx",
  sec: "\\frac{d}{dx}\\left(\\sec kx\\right) = k\\sec kx\\tan kx",
  cosec: "\\frac{d}{dx}\\left(\\operatorname{cosec} kx\\right) = -k\\operatorname{cosec} kx\\cot kx",
  cot: "\\frac{d}{dx}\\left(\\cot kx\\right) = -k\\operatorname{cosec}^{2} kx",
};
function kOf(arg) { return isX(arg) || arg.t === 'x' ? ONE : arg.terms[0].c; }
function scaleMul(m, k) {
  if (m.t === 'mul' && m.f[0].t === 'num') return N.mul([N.num(Fr.mul(m.f[0].v, k))].concat(m.f.slice(1)));
  return N.mul([N.num(k), m]);
}
function essentialSolve(q) {
  const line = (lead, t, extra) => Object.assign({ lead, tex: t, depth: 0 }, extra || {});
  const steps = [];
  const c = q.k, base = Object.assign({}, q, { k: ONE });
  if (isRewritten(q)) steps.push(line('Rewrite using indices', 'y = ' + tex(idxCopy(q))));
  let pat, here, core;
  if (q.t === 'pow' && isX(q.b)) {
    pat = 'xpow'; here = 'n = ' + Fr.tex(q.e);
    core = N.mul([N.num(q.e), Object.assign(N.pow(N.x(), Fr.sub(q.e, ONE)), { idx: true })]);
    if (Fr.eq(Fr.sub(q.e, ONE), ONE)) core = N.mul([N.num(q.e), N.x()]);
  } else if (q.t === 'pow') {
    const a = q.b.terms[0].c;
    const lin = q.b.terms[0].n === 1 ? q.b : null;
    const aa = lin && q.b.terms[0].n === 1 ? a : q.b.terms[1].c; // handles reversed order where the constant comes first
    pat = 'linpow'; here = 'a = ' + Fr.tex(aa) + ', \\quad n = ' + Fr.tex(q.e);
    const e1 = Fr.sub(q.e, ONE);
    const inner = Fr.eq(e1, ONE) ? q.b : Object.assign(N.pow(q.b, e1), { idx: true });
    const powerPart = Fr.eq(e1, ZERO) ? N.num(q.e) : N.mul([N.num(q.e), inner]);
    core = Fr.eq(aa, ONE) ? powerPart : N.mul([N.num(aa), powerPart]);
  } else if (q.t === 'exp') {
    const k = kOf(q.a);
    pat = q.base === 'e' ? 'expe' : 'expa';
    here = (q.base === 'e' ? '' : 'a = ' + q.base + ', \\quad ') + 'k = ' + Fr.tex(k);
    core = scaleMul(fprime(base, q.a), k);
  } else if (q.t === 'log') {
    const k = kOf(q.a);
    pat = q.base === 'e' ? 'ln' : 'loga';
    here = (q.base === 'e' ? '' : 'a = ' + q.base + ', \\quad ') + 'k = ' + Fr.tex(k) + '\\text{, which does not appear in the answer}';
    core = q.base === 'e' ? N.div(N.num(1), N.x()) : N.div(N.num(1), N.mul([N.x(), N.lnc(q.base)]));
  } else {
    const k = kOf(q.a);
    pat = q.name; here = 'k = ' + Fr.tex(k);
    core = scaleMul(fprime(base, q.a), k);
  }
  steps.push(line('Pattern', PATTERNS[pat]));
  steps.push(line('Here', here));
  const asm = Fr.eq(c, ONE) ? core : scaleMul(core, c);
  const fin = tidy(asm);
  const a = tex(asm), f = tex(fin);
  steps.push(line('', '\\begin{aligned}\\frac{dy}{dx} &= ' + a + (sameT(a, f) ? '' : ' \\\\ &= ' + f) + '\\end{aligned}', { assembly: true }));
  return [{ route: 'default', steps, asm, fin }];
}

// template style working: colour highlights, d/du . d/dx,
// red boxes for derivatives worked in the side column, purple boxes for their results
const COL = { y: '#fde68a', g: '#a7f3d0', red: '#dc2626', purple: '#7c3aed' };
const hl = (c, s) => '\\colorbox{' + c + '}{$\\displaystyle ' + s + '$}';
const bx = (c, s) => '\\fcolorbox{' + c + '}{#ffffff}{$\\displaystyle ' + s + '$}';
function isKx(a) { return a.t === 'x' || (a.t === 'poly' && a.terms.length === 1 && a.terms[0].n === 1); }
function isLinearPoly(p) { return p.t === 'poly' && p.terms.every(t => t.n <= 1) && p.terms.some(t => t.n === 1); }
// essential derivatives (school definition): x^n, (ax+b)^n, and e/a^, ln/log_a, trig of kx only
function isDirect(n) {
  if (n.t === 'x' || n.t === 'poly') return true;
  if (n.t === 'pow') return n.b.t === 'x' || isLinearPoly(n.b);
  if (n.t === 'exp' || n.t === 'log' || n.t === 'fn') return isKx(n.a);
  return false;
}
function ruleCount(n) {
  if (isDirect(n)) return 0;
  if (n.t === 'prod' || n.t === 'quot') return 1 + ruleCount(n.u) + ruleCount(n.v);
  if (isFunc(n)) return 1 + ruleCount(argOf(n));
  return 0;
}
function directDeriv(n) { return derive(n, { route: 'quotient', depth: 0, label: '', symLevel: 0 }).fin; }
const needsWrap = (s) => topLevelSum(s) || /^-/.test(s);
const wrap = (s) => needsWrap(s) ? br(s) : s;
// operand of d/dx: bracket unless it is a single function or a fraction
function dOperand(n) {
  const s = tex(n);
  const single = (['fn', 'log', 'exp', 'pow', 'quot'].includes(n.t) && Fr.eq(n.k || ONE, ONE)) && !needsWrap(s);
  return single ? s : br(s);
}
const dx = (n) => '\\frac{d}{dx}' + dOperand(n);
// a factor written before a bracketed derivative: bracket sums, negatives and function like factors
function factorBefore(n) {
  const s = tex(n);
  if (needsWrap(s) || isFnLike(n) || n.t === 'log' || (n.t === 'fn')) return br(s);
  return s;
}
function hlNode(c, n) { const s = tex(n); return hl(c, topLevelSum(s) ? br(s) : s); }

function tBuild(n, ctx, sides) {
  // returns { title, before[], after[], let, head, lines[], result }
  const isMain = ctx.main;
  const deriv = (m) => {
    if (isDirect(m)) return { direct: true, res: directDeriv(m) };
    const slot = sides.length; sides.push(null);
    const sub = tBuild(m, { main: false, route: ctx.route }, sides);
    sub.expr = m; sides[slot] = sub;
    return { direct: false, res: sub.result, sub };
  };
  const finish = (blk, raw) => {
    blk.result = tidy(raw);
    const f = tex(blk.result);
    if (isMain) { if (!sameT(f, blk.lines[blk.lines.length - 1])) blk.lines.push(f); }
    else blk.lines.push(bx(COL.purple, f));
    return blk;
  };
  if (isFunc(n)) { // chain rule
    const g = argOf(n);
    const fU = questionTex(setArg(n, V('u')));
    const blk = { title: 'Chain rule', before: [], after: [], let: 'u = ' + tex(g), head: null, lines: [] };
    if (isMain) blk.before.push('\\frac{dy}{dx} = ' + dx(n));
    else blk.head = bx(COL.red, dx(n));
    blk.lines.push('\\frac{d}{du}' + (needsWrap(fU) || /^\d/.test(fU) ? br(fU) : fU) + ' \\cdot \\frac{d}{dx}u');
    blk.lines.push(tex(fprime(n, V('u'))) + ' \\cdot ' + dx(g));
    const F = tex(tidy(fprime(n, g)));
    const d = deriv(g);
    if (d.direct) blk.lines.push(F + ' \\left(' + tex(d.res) + '\\right)');
    else {
      blk.lines.push(F + ' \\cdot ' + bx(COL.red, dx(g)));
      blk.lines.push(F + ' \\cdot ' + bx(COL.purple, br(tex(d.res))));
    }
    return finish(blk, N.times([fprime(n, g), d.res]));
  }
  if (n.t === 'prod' || (n.t === 'quot' && ctx.route === 'product')) {
    const u = n.u, v = n.t === 'quot' ? reciprocal(n.v) : n.v;
    const Y = hlNode(COL.y, u), G = hlNode(COL.g, v);
    const blk = { title: 'Product rule', before: [], after: [], let: null, head: null, lines: [] };
    if (isMain) blk.after.push('y = ' + (n.t === 'quot' ? tex(n) + ' = ' : '') + Y + ' ' + G);
    else {
      blk.head = bx(COL.red, n.t === 'quot' ? dx(n) : '\\frac{d}{dx}\\left(' + Y + ' ' + G + '\\right)');
      if (n.t === 'quot') blk.lines.push('\\frac{d}{dx}\\left(' + Y + ' ' + G + '\\right)');
    }
    blk.lines.push(Y + '\\frac{d}{dx}' + G + ' + ' + G + '\\frac{d}{dx}' + Y);
    const dv = deriv(v), du = deriv(u);
    const piece = (f, d, purple) => factorBefore(f) + ' ' + (d.direct ? '\\left(' + tex(d.res) + '\\right)'
      : purple ? bx(COL.purple, br(tex(d.res))) : bx(COL.red, dx(d === dv ? v : u)));
    blk.lines.push(piece(u, dv, false) + ' + ' + piece(v, du, false));
    if (!dv.direct || !du.direct) blk.lines.push(piece(u, dv, true) + ' + ' + piece(v, du, true));
    return finish(blk, N.add([N.times([u, dv.res]), N.times([v, du.res])]));
  }
  if (n.t === 'quot') { // quotient rule
    const u = n.u, v = n.v;
    const Y = hlNode(COL.y, u), G = hlNode(COL.g, v);
    const blk = { title: 'Quotient rule', before: [], after: [], let: null, head: null, lines: [] };
    if (isMain) blk.after.push('y = \\frac{' + hl(COL.y, tex(u)) + '}{' + hl(COL.g, tex(v)) + '}');
    else blk.head = bx(COL.red, '\\frac{d}{dx}\\left(\\frac{' + hl(COL.y, tex(u)) + '}{' + hl(COL.g, tex(v)) + '}\\right)');
    blk.lines.push('\\frac{' + G + '\\frac{d}{dx}' + Y + ' - ' + Y + '\\frac{d}{dx}' + G + '}{\\left(' + hl(COL.g, tex(v)) + '\\right)^{2}}');
    const du = deriv(u), dv = deriv(v);
    const den = tex(tidy(N.pow(v, 2)));
    const piece = (f, d, other, purple) => factorBefore(f) + ' ' + (d.direct ? '\\left(' + tex(d.res) + '\\right)'
      : purple ? bx(COL.purple, br(tex(d.res))) : bx(COL.red, dx(other)));
    blk.lines.push('\\frac{' + piece(v, du, u, false) + ' - ' + piece(u, dv, v, false) + '}{' + den + '}');
    if (!du.direct || !dv.direct) blk.lines.push('\\frac{' + piece(v, du, u, true) + ' - ' + piece(u, dv, v, true) + '}{' + den + '}');
    const top = N.add([N.times([v, du.res]), N.mul([N.num(-1), N.times([u, dv.res])])]);
    blk.result = N.div(tidy(top), tidy(N.pow(v, 2)));
    const f = tex(blk.result);
    if (isMain) { if (!sameT(f, blk.lines[blk.lines.length - 1])) blk.lines.push(f); }
    else blk.lines.push(bx(COL.purple, f));
    return blk;
  }
  throw new Error('tBuild: ' + n.t);
}
function alignedTex(blk, isMain) {
  const lhs = isMain ? '\\frac{dy}{dx} ' : '';
  return '\\begin{aligned}' + blk.lines.map((l, i) => (i === 0 ? lhs : '') + '&= ' + l).join(' \\\\[4pt] ') + '\\end{aligned}';
}
function templateSolve(item, route) {
  const sides = [];
  const main = tBuild(item.q, { main: true, route }, sides);
  main.before.unshift('y = ' + item.tex);
  const pack = (b, isMain) => ({ title: b.title, before: b.before, after: b.after, let: b.let, head: b.head, aligned: alignedTex(b, isMain),
    summary: isMain ? null : dx(b.expr), expr: b.expr, result: b.result });
  return { route, main: pack(main, true), sides: sides.map(b => pack(b, false)), fin: main.result };
}

// explain: one entry point for all modes
function explain(item) {
  const r = rng(item.seed ^ 0x9e3779b9);
  const xs = sampleXs(item.q, r);
  if (item.mode !== 'essential') {
    const routes = item.mode === 'single' ? ['default'] : routesFor(item.q);
    return routes.map(route => {
      const t = templateSolve(item, route === 'default' ? 'quotient' : route);
      // every purple result is checked against its own expression; the final answer against the question
      let sideCheck = { ok: true };
      for (const sd of t.sides) {
        const sx = sampleXs(sd.expr, rng(item.seed ^ 0x51ed));
        const c = checkDerivative(sd.expr, sd.result, sx.length >= 3 ? sx : xs);
        if (!c.ok) { sideCheck = { ok: false, reason: 'Side working ' + tex(sd.expr) + ': ' + c.reason }; break; }
      }
      return { route, template: t, finTex: tex(t.fin), asmTex: '', steps: [],
        checkAsm: sideCheck, checkFin: checkDerivative(item.q, t.fin, xs) };
    });
  }
  const routes = essentialSolve(item.q);
  return routes.map(rt => ({
    route: rt.route, steps: rt.steps, asmTex: tex(rt.asm), finTex: tex(rt.fin),
    checkAsm: checkDerivative(item.q, rt.asm, xs), checkFin: checkDerivative(item.q, rt.fin, xs),
  }));
}

// public
function solve(item) {
  const r = rng(item.seed ^ 0x9e3779b9);
  const xs = sampleXs(item.q, r);
  return routesFor(item.q).map(route => {
    const res = derive(item.q, { route, depth: 0, label: '\\frac{dy}{dx}', symLevel: 0 });
    return {
      route,
      steps: res.steps,
      asmTex: tex(res.asm),
      finTex: tex(res.fin),
      checkAsm: checkDerivative(item.q, res.asm, xs),
      checkFin: checkDerivative(item.q, res.fin, xs),
    };
  });
}
const API = { FAMILIES, FULL_MASK, maskOf, idsOf, familiesOf, allowedBy, available, unlockers, isDirect, ruleCount, rng, F, Fr, N, tex, tidy, derive, generate, solve, TYPES, questionTex, ev, routesFor, MODES, ALL_TYPES, modeOf, generateItem, explain };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DiffEngine = API;
})(typeof window !== 'undefined' ? window : globalThis);

;
/* implicit differentiation engine, kept separate from the diff engine so existing
   question types and saved revisit seeds cannot change.
   scope (agreed 7 dec 2026): powers x^n and y^n, exponentials e^{kx} and e^{ky}, optional product rule.
   chain rule is done in one step: n y to the power n minus 1 dy/dx, and k e^{ky} dy/dx. */
(function (root) {
'use strict';

// seeded random (same generator as the diff engine)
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
    let tot = pairs.reduce((s, p) => s + p[1], 0), u = r() * tot;
    for (const p of pairs) { if ((u -= p[1]) < 0) return p[0]; }
    return pairs[pairs.length - 1][0];
  };
  r.nz = (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; };
  return r;
}

// fractions
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
function F(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
const Fr = {
  add: (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d),
  sub: (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d),
  mul: (a, b) => F(a.n * b.n, a.d * b.d),
  neg: (a) => F(-a.n, a.d),
  abs: (a) => F(Math.abs(a.n), a.d),
  eq: (a, b) => a.n === b.n && a.d === b.d,
  val: (a) => a.n / a.d,
  tex: (a) => a.d === 1 ? String(a.n) : (a.n < 0 ? '-' : '') + '\\frac{' + Math.abs(a.n) + '}{' + a.d + '}',
};
const ONE = F(1), ZERO = F(0);

// types and chips
const BITS = { pow: 1, exp: 2, prod: 4 };
const FULL = 7;
const CHIPS = [
  { id: 'pow', bit: BITS.pow, tex: 'x^{n} \\text{ and } y^{n}' },
  { id: 'exp', bit: BITS.exp, tex: 'e^{kx} \\text{ and } e^{ky}' },
  { id: 'prod', bit: BITS.prod, tex: '\\text{Product rule}' },
];
const TYPES = {
  imp_poly: 'Powers of x and y',
  imp_poly_prod: 'Powers of x and y, with the product rule',
  imp_exp: 'Exponentials and powers',
  imp_exp_prod: 'Exponentials and powers, with the product rule',
};
const NEEDS = { imp_poly: BITS.pow, imp_poly_prod: BITS.pow | BITS.prod, imp_exp: BITS.exp, imp_exp_prod: BITS.exp | BITS.prod };
// product chip on means only product types, off means only non product types
function typesFor(mask) {
  const prod = !!(mask & BITS.prod);
  return Object.keys(TYPES).filter(t => (mask & NEEDS[t]) === NEEDS[t] && !!(NEEDS[t] & BITS.prod) === prod);
}

// terms
// factor: {k:'x'|'y', e:f} or {k:'ex'|'ey', m:int}, term: {c:f, f:[factor]} with 0, 1 or 2 factors
const isYf = (f) => f.k === 'y' || f.k === 'ey';
const isXf = (f) => f.k === 'x' || f.k === 'ex';
const hasY = (t) => t.f.some(isYf);
const hasX = (t) => t.f.some(isXf);
const isExpF = (f) => f.k === 'ex' || f.k === 'ey';
function expTex(m, v) { return 'e^{' + (m === 1 ? '' : m === -1 ? '-' : m) + v + '}'; }
function factorTex(f) {
  if (f.k === 'x' || f.k === 'y') return Fr.eq(f.e, ONE) ? f.k : f.k + '^{' + Fr.tex(f.e) + '}';
  return expTex(f.m, f.k === 'ex' ? 'x' : 'y');
}
function coefMag(c, hasFactors) {
  const a = Fr.abs(c);
  if (!hasFactors) return Fr.tex(a);
  return Fr.eq(a, ONE) ? '' : Fr.tex(a);
}
function termBody(t) { return coefMag(t.c, t.f.length > 0) + t.f.map(factorTex).join(''); }
function joinPieces(ps) {
  if (!ps.length) return '0';
  return ps.map((p, i) => i === 0 ? (p.neg ? '-' : '') + p.body : (p.neg ? ' - ' : ' + ') + p.body).join('');
}
function sideTex(ts) { return joinPieces(ts.map(t => ({ neg: t.c.n < 0, body: termBody(t) }))); }

// monomials (results of differentiating)
// {c:f, x:f, y:f, ex:int, ey:int, p:bool} where p means it has a dy/dx factor
const mono = (c) => ({ c, x: ZERO, y: ZERO, ex: 0, ey: 0, p: false });
function mFromFactor(f) {
  const m = mono(ONE);
  if (f.k === 'x') m.x = f.e; else if (f.k === 'y') m.y = f.e; else if (f.k === 'ex') m.ex = f.m; else m.ey = f.m;
  return m;
}
function mmul(a, b) {
  return { c: Fr.mul(a.c, b.c), x: Fr.add(a.x, b.x), y: Fr.add(a.y, b.y), ex: a.ex + b.ex, ey: a.ey + b.ey, p: a.p || b.p };
}
const mscale = (m, c) => Object.assign({}, m, { c: Fr.mul(m.c, c) });
const mneg = (m) => mscale(m, F(-1));
const noP = (m) => Object.assign({}, m, { p: false });
function dFactor(f) {
  const m = mono(ONE);
  if (f.k === 'x') { m.c = f.e; m.x = Fr.sub(f.e, ONE); }
  else if (f.k === 'y') { m.c = f.e; m.y = Fr.sub(f.e, ONE); m.p = true; }
  else if (f.k === 'ex') { m.c = F(f.m); m.ex = f.m; }
  else { m.c = F(f.m); m.ey = f.m; m.p = true; }
  return m;
}
// d/dx of a term: list of monomials, product rule goes y dg then g dy like the written formula
function dTerm(t) {
  if (!t.f.length) return [];
  if (t.f.length === 1) return [mscale(dFactor(t.f[0]), t.c)];
  const [Y, G] = t.f;
  return [mscale(mmul(mFromFactor(Y), dFactor(G)), t.c), mscale(mmul(mFromFactor(G), dFactor(Y)), t.c)];
}
function monoBody(m) {
  const parts = [];
  if (m.x.n !== 0) parts.push(Fr.eq(m.x, ONE) ? 'x' : 'x^{' + Fr.tex(m.x) + '}');
  if (m.y.n !== 0) parts.push(Fr.eq(m.y, ONE) ? 'y' : 'y^{' + Fr.tex(m.y) + '}');
  if (m.ex) parts.push(expTex(m.ex, 'x'));
  if (m.ey) parts.push(expTex(m.ey, 'y'));
  if (m.p) parts.push('\\frac{dy}{dx}');
  return coefMag(m.c, parts.length > 0) + parts.join('');
}
const mPiece = (m) => ({ neg: m.c.n < 0, body: monoBody(m) });
const mSum = (ms) => joinPieces(ms.map(mPiece));
const monoTex = (m) => mSum([m]);

// evaluation
function fval(f, x, y) {
  if (f.k === 'x') return Math.pow(x, Fr.val(f.e));
  if (f.k === 'y') return Math.pow(y, Fr.val(f.e));
  return Math.exp(f.m * (f.k === 'ex' ? x : y));
}
const tval = (t, x, y) => t.f.reduce((v, f) => v * fval(f, x, y), Fr.val(t.c));
const mval = (m, x, y, p) => Fr.val(m.c) * Math.pow(x, Fr.val(m.x)) * Math.pow(y, Fr.val(m.y)) *
  Math.exp(m.ex * x + m.ey * y) * (m.p ? p : 1);
const sumv = (ms, x, y, p) => ms.reduce((s, m) => s + mval(m, x, y, p), 0);
const Fval = (q, x, y) => q.L.reduce((s, t) => s + tval(t, x, y), 0) - q.R.reduce((s, t) => s + tval(t, x, y), 0);

// generator
function pickIdx(r, powOn) {
  if (!powOn) return ONE;
  return r.wpick([[F(1), 3], [F(2), 4], [F(3), 3], [F(4), 2], [F(-1), 2], [F(-2), 1], [F(-3), 1],
    [F(1, 2), 2], [F(-1, 2), 1], [F(3, 2), 1]]);
}
const pickK = (r) => r.nz(-4, 4);
function pickCoef(r, prod) {
  const m = prod ? r.wpick([[1, 4], [2, 3], [3, 3], [4, 1]]) : r.wpick([[1, 5], [2, 4], [3, 4], [4, 2], [5, 2], [6, 1]]);
  return F(r() < 0.3 ? -m : m);
}
function genTerm(kind, r, powOn) {
  switch (kind) {
    case 'x': return { c: pickCoef(r), f: [{ k: 'x', e: pickIdx(r, powOn) }] };
    case 'y': return { c: pickCoef(r), f: [{ k: 'y', e: pickIdx(r, powOn) }] };
    case 'ex': return { c: pickCoef(r), f: [{ k: 'ex', m: pickK(r) }] };
    case 'ey': return { c: pickCoef(r), f: [{ k: 'ey', m: pickK(r) }] };
    case 'c': return { c: F(r.nz(-9, 9)), f: [] };
    case 'pxy': return { c: pickCoef(r, true), f: [{ k: 'x', e: pickIdx(r, true) }, { k: 'y', e: pickIdx(r, true) }] };
    case 'pyex': return { c: pickCoef(r, true), f: [{ k: 'y', e: pickIdx(r, powOn) }, { k: 'ex', m: pickK(r) }] };
    case 'pxey': return { c: pickCoef(r, true), f: [{ k: 'x', e: pickIdx(r, powOn) }, { k: 'ey', m: pickK(r) }] };
  }
  throw new Error('genTerm ' + kind);
}
const shapeKey = (t) => t.f.map(f => f.k + (f.e ? Fr.tex(f.e) : f.m)).join('|') || 'const';
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const negT = (t) => Object.assign({}, t, { c: Fr.neg(t.c) });
// tidy the order of one side: constant last, positive term first where possible
function arrange(side) {
  const consts = side.filter(t => !t.f.length), rest = side.filter(t => t.f.length);
  side = rest.concat(consts);
  if (side.length && side[0].c.n < 0) {
    const i = side.findIndex(t => t.c.n > 0 && t.f.length);
    if (i > 0) side = [side[i]].concat(side.slice(0, i), side.slice(i + 1));
  }
  return side;
}
function genOnce(type, r, mask) {
  const isExp = type.startsWith('imp_exp');
  const prod = type.endsWith('_prod');
  const powOn = !isExp || !!(mask & BITS.pow);
  const n = r() < 0.5 ? 3 : 4;
  const terms = [];
  if (prod) {
    const np = r() < 0.6 ? 1 : 2;
    for (let i = 0; i < np; i++) terms.push(genTerm(isExp ? (r() < 0.5 ? 'pyex' : 'pxey') : 'pxy', r, powOn));
  }
  const pool = isExp ? [['ex', 3], ['ey', 3], ['x', 2], ['y', 2], ['c', 1]] : [['x', 3], ['y', 3], ['c', 1]];
  while (terms.length < n) terms.push(genTerm(r.wpick(pool), r, powOn));
  // validity
  const keys = terms.map(shapeKey);
  if (new Set(keys).size !== keys.length) return null;                 // no like terms (at most one constant)
  if (!terms.some(hasY) || !terms.some(hasX)) return null;             // needs y (for dy/dx) and x (non zero answer)
  if (isExp && !terms.some(t => t.f.some(isExpF))) return null;
  // the y part must be more than a linear ky term
  if (!terms.some(t => t.f.length === 2 || t.f.some(f => f.k === 'ey' || (f.k === 'y' && !Fr.eq(f.e, ONE))))) return null;
  // layout
  shuffle(terms, r);
  const pureY = terms.filter(t => t.f.length === 1 && hasY(t));
  const forms = [['zero', 1], ['mixed', 2]];
  if (!prod && pureY.length === 1) forms.push(['iso', 1]);
  const form = r.wpick(forms);
  let L, R;
  if (form === 'iso') {
    L = [pureY[0]]; R = terms.filter(t => t !== pureY[0]);
    if (L[0].c.n < 0) { L = L.map(negT); R = R.map(negT); }
  } else if (form === 'zero') {
    L = terms.slice(); R = [];
    if (L.every(t => t.c.n < 0)) L = L.map(negT);
  } else {
    const k = r.int(1, n - 1);
    L = terms.slice(0, k); R = terms.slice(k);
    if (L.every(t => !t.f.length)) [L, R] = [R, L];
    for (const S of [L, R]) if (S.every(t => t.c.n < 0)) S[0] = negT(S[0]);
  }
  return { L: arrange(L), R: arrange(R) };
}
const qTex = (q) => sideTex(q.L) + ' = ' + (q.R.length ? sideTex(q.R) : '0');

function hintPair(item) {
  const q = item.q;
  const all = q.L.concat(q.R);
  const ySample = all.find(t => t.f.length === 1 && isYf(t.f[0]));
  const yTex = ySample ? sideTex([ySample]) : 'y';
  const prod = all.find(t => t.f.length === 2);
  const ey = all.find(t => t.f.some(f => f.k === 'ey'));
  let hint = 'Differentiate both sides of $' + qTex(q) + '$ with respect to $x$. For every $y$ term (such as $' + yTex + '$), multiply its derivative by $\\frac{dy}{dx}$';
  if (prod) hint += ', and use the product rule on $' + sideTex([prod]) + '$';
  hint += '.';
  let strong = 'Treat $y$ as a function of $x$';
  if (prod) strong += '; for the product $' + sideTex([prod]) + '$, differentiate the $x$ factor and the $y$ factor separately, remembering that differentiating the $y$ factor produces $\\frac{dy}{dx}$';
  if (ey) strong += '; for $e^{ky}$ the chain rule adds a factor $\\frac{dy}{dx}$';
  strong += '. Then move all $\\frac{dy}{dx}$ terms to one side, factorise, and divide.';
  return { hint: hint, hintStrong: strong };
}

function generateItem(type, seed, mask = FULL) {
  if (!(type in TYPES)) throw new Error('unknown implicit type ' + type);
  const r = rng(seed);
  for (let attempt = 0; attempt < 400; attempt++) {
    const q = genOnce(type, r, mask);
    if (q) {
      const item = { type, mode: 'implicit', seed, mask, q, tex: qTex(q) };
      const h = hintPair(item);
      item.hint = h.hint; item.hintStrong = h.hintStrong;
      return item;
    }
  }
  throw new Error('generate failed: ' + type);
}

// worked steps
const COL = { y: '#fde68a', g: '#a7f3d0' };
const hl = (c, s) => '\\colorbox{' + c + '}{$\\displaystyle ' + s + '$}';
const sameT = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
function productPiece(c, inner) {
  const a = Fr.abs(c);
  return { neg: c.n < 0, body: Fr.eq(a, ONE) ? (c.n < 0 ? '\\left(' + inner + '\\right)' : inner) : Fr.tex(a) + '\\left(' + inner + '\\right)' };
}
function solve(item) {
  const { L, R } = item.q;
  const lines = [];
  const push = (lhs, rhs) => {
    const last = lines[lines.length - 1];
    if (last && sameT(last.lhs, lhs) && sameT(last.rhs, rhs)) return;
    lines.push({ lhs, rhs });
  };
  // 1. the equation
  push(sideTex(L), R.length ? sideTex(R) : '0');
  // 2. differentiate both sides
  const dOp = (ts) => {
    if (!ts.length) return '0';
    if (ts.length === 1 && Fr.eq(ts[0].c, ONE) && ts[0].f.length === 1) return '\\frac{d}{dx}' + termBody(ts[0]);
    return '\\frac{d}{dx}\\left(' + sideTex(ts) + '\\right)';
  };
  push(dOp(L), dOp(R));
  // 3. keep d/dx on y terms and products, differentiate x terms directly
  const side3 = (ts) => joinPieces(ts.flatMap(t => {
    if (!t.f.length) return [];
    if (!hasY(t) && t.f.length === 1) return dTerm(t).map(mPiece);
    const inner = t.f.length === 1 ? factorTex(t.f[0])
      : '\\left(' + hl(COL.y, factorTex(t.f[0])) + hl(COL.g, factorTex(t.f[1])) + '\\right)';
    return [{ neg: t.c.n < 0, body: coefMag(t.c, true) + '\\frac{d}{dx}' + inner }];
  }));
  push(side3(L), side3(R));
  const hasProd = L.concat(R).some(t => t.f.length === 2);
  if (hasProd) {
    // 4. product rule with highlights, y d/dx g plus g d/dx y
    const side4 = (ts) => joinPieces(ts.flatMap(t => {
      if (t.f.length !== 2) return dTerm(t).map(mPiece);
      const Yh = hl(COL.y, factorTex(t.f[0])), Gh = hl(COL.g, factorTex(t.f[1]));
      return [productPiece(t.c, Yh + '\\frac{d}{dx}' + Gh + ' + ' + Gh + '\\frac{d}{dx}' + Yh)];
    }));
    push(side4(L), side4(R));
    // 5. substitute the derivatives, in brackets
    const side5 = (ts) => joinPieces(ts.flatMap(t => {
      if (t.f.length !== 2) return dTerm(t).map(mPiece);
      const [Y, G] = t.f;
      const inner = factorTex(Y) + '\\left(' + monoTex(dFactor(G)) + '\\right) + ' + factorTex(G) + '\\left(' + monoTex(dFactor(Y)) + '\\right)';
      return [productPiece(t.c, inner)];
    }));
    push(side5(L), side5(R));
  }
  // 6. differentiated, each term multiplied out
  const L6 = L.flatMap(dTerm), R6 = R.flatMap(dTerm);
  push(mSum(L6), mSum(R6));
  // 7. dy/dx terms on the left, the rest on the right
  const C = L6.filter(m => m.p).concat(R6.filter(m => m.p).map(mneg));
  const D = R6.filter(m => !m.p).concat(L6.filter(m => !m.p).map(mneg));
  push(mSum(C), mSum(D));
  // 8. factorise
  if (C.length > 1) push('\\left(' + mSum(C.map(noP)) + '\\right)\\frac{dy}{dx}', mSum(D));
  // 9. divide, multiply top and bottom by minus 1 if the denominator starts with a minus sign
  let Cn = C.map(noP), Dn = D.slice();
  if (Cn[0].c.n < 0) { Cn = Cn.map(mneg); Dn = Dn.map(mneg); }
  if (Dn.length > 1 && Dn[0].c.n < 0) {
    const i = Dn.findIndex(m => m.c.n > 0);
    if (i > 0) Dn = [Dn[i]].concat(Dn.slice(0, i), Dn.slice(i + 1));
  }
  const unit = Cn.length === 1 && Fr.eq(Cn[0].c, ONE) && monoBody(Cn[0]) === '1';
  let fin;
  if (unit) fin = mSum(Dn);
  // put a common minus sign in front of the fraction instead of inside the numerator
  else if (Dn.length && Dn.every(m => m.c.n < 0)) fin = '-\\frac{' + mSum(Dn.map(mneg)) + '}{' + mSum(Cn) + '}';
  else fin = '\\frac{' + mSum(Dn) + '}{' + mSum(Cn) + '}';
  push('\\frac{dy}{dx}', fin);
  const aligned = '\\begin{aligned}' + lines.map(l => l.lhs + ' &= ' + l.rhs).join(' \\\\[6pt] ') + '\\end{aligned}';
  return { lines, aligned, finTex: fin, L6, R6, C, D, Cn, Dn };
}

// numerical checks
// each derivative line must equal fx + fy p for any p (f is lhs minus rhs), the answer must equal minus fx / fy
function check(item, s) {
  const r = rng(item.seed ^ 0x2545f491), q = item.q, h = 1e-5;
  const close = (a, b) => Number.isFinite(a) && Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(b));
  let used = 0;
  for (let i = 0; i < 200 && used < 6; i++) {
    const x = 0.4 + 1.8 * r(), y = 0.4 + 1.8 * r(), p = -2 + 4 * r();
    const Fx = (Fval(q, x + h, y) - Fval(q, x - h, y)) / (2 * h);
    const Fy = (Fval(q, x, y + h) - Fval(q, x, y - h)) / (2 * h);
    if (!Number.isFinite(Fx) || !Number.isFinite(Fy) || Math.abs(Fy) < 1e-3 || Math.abs(Fx) > 1e6 || Math.abs(Fy) > 1e6) continue;
    const want = Fx + Fy * p;
    const l6 = sumv(s.L6, x, y, p) - sumv(s.R6, x, y, p);
    if (!close(l6, want)) return { ok: false, reason: 'Differentiated line wrong at (' + x.toFixed(3) + ', ' + y.toFixed(3) + ')' };
    const l7 = sumv(s.C, x, y, p) - sumv(s.D, x, y, p);
    if (!close(l7, want)) return { ok: false, reason: 'Collected line wrong at (' + x.toFixed(3) + ', ' + y.toFixed(3) + ')' };
    const ans = sumv(s.Dn, x, y, 0) / sumv(s.Cn, x, y, 0);
    if (!close(ans, -Fx / Fy)) return { ok: false, reason: 'Final answer wrong at (' + x.toFixed(3) + ', ' + y.toFixed(3) + ')' };
    used++;
  }
  return used >= 3 ? { ok: true } : { ok: false, reason: 'Too few valid test points' };
}

// same shape as the diff engine explain output, one route
function explain(item) {
  const s = solve(item);
  const c = check(item, s);
  return [{ route: 'default', implicit: { lines: s.lines, aligned: s.aligned }, finTex: s.finTex, asmTex: '', steps: [], checkAsm: c, checkFin: c }];
}

const API = { TYPES, BITS, FULL, CHIPS, NEEDS, typesFor, generateItem, explain, solve, rng };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ImplicitEngine = API;
})(typeof window !== 'undefined' ? window : globalThis);

;
/* inverse trig engine, separate from the diff and implicit engines so existing
   question types and saved revisit seeds cannot change.
   scope (agreed 7 dec 2026): arcsin, arccos and arctan of x, ax+b or a quadratic.
   method: let y = arcsin f(x) so f(x) = sin y, state the domain and range,
   differentiate both sides with respect to y, invert, use the identity with the sign justified,
   go back to x, then expand. */
(function (root) {
'use strict';

// seeded random (same generator as the diff engine)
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
    let tot = pairs.reduce((s, p) => s + p[1], 0), u = r() * tot;
    for (const p of pairs) { if ((u -= p[1]) < 0) return p[0]; }
    return pairs[pairs.length - 1][0];
  };
  r.nz = (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; };
  return r;
}

// types and chips
const BITS = { x: 1, lin: 2, quad: 4 };
const FULL = 7;
const CHIPS = [
  { id: 'x', bit: BITS.x, tex: 'x' },
  { id: 'lin', bit: BITS.lin, tex: 'ax+b' },
  { id: 'quad', bit: BITS.quad, tex: '\\text{Quadratic}' },
];
const TYPES = { inv_x: 'Inside: x', inv_lin: 'Inside: ax + b', inv_quad: 'Inside: a quadratic' };
const TYPE_OF = { x: 'inv_x', lin: 'inv_lin', quad: 'inv_quad' };
function typesFor(mask) { return CHIPS.filter(c => mask & c.bit).map(c => TYPE_OF[c.id]); }

// polynomials: integer coef arrays, index = power
const trim = (p) => { p = p.slice(); while (p.length > 1 && p[p.length - 1] === 0) p.pop(); return p; };
const padd = (p, q) => trim(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] || 0) + (q[i] || 0)));
const pscale = (p, k) => trim(p.map(c => c * k));
function pmul(p, q) {
  const r = new Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; }));
  return trim(r);
}
const pder = (p) => trim(p.length > 1 ? p.slice(1).map((c, i) => c * (i + 1)) : [0]);
const pval = (p, x) => p.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
const deg = (p) => trim(p).length - 1;
const nTerms = (p) => p.filter(c => c !== 0).length;
// descending order, unless the leading coef is negative and ascending starts with a positive term (eg 1 and minus 4x^2, or 6x and minus 9x^2)
function polyTex(p) {
  p = trim(p);
  const idx = p.map((c, i) => i).filter(i => p[i] !== 0);
  if (!idx.length) return '0';
  let order = idx.slice().reverse();
  if (p[order[0]] < 0 && p[idx[0]] > 0) order = idx.slice();
  return order.map((i, k) => {
    const c = p[i], a = Math.abs(c);
    const body = i === 0 ? String(a) : (a === 1 ? '' : a) + (i === 1 ? 'x' : 'x^{' + i + '}');
    return k === 0 ? (c < 0 ? '-' : '') + body : (c < 0 ? ' - ' : ' + ') + body;
  }).join('');
}
const isX = (p) => trim(p).length === 2 && p[0] === 0 && p[1] === 1;
const sq = (p) => (isX(p) ? 'x' : '\\left(' + polyTex(p) + '\\right)') + '^{2}';
// signed fraction: all negative numerators take the minus sign outside
function sfrac(num, den) {
  num = trim(num);
  const neg = num.every(c => c <= 0);
  const top = neg ? pscale(num, -1) : num;
  return (neg ? '-' : '') + '\\frac{' + polyTex(top) + '}{' + den + '}';
}

// functions
const FN = {
  arcsin: { tex: '\\arcsin', trig: '\\sin', inv: Math.asin, sgn: 1, dtex: '\\cos y', ident: '\\sqrt{1 - \\sin^{2} y}',
    xset: (f) => '\\left\\{x \\in \\mathbb{R} \\mid -1 \\le ' + f + ' \\le 1\\right\\}',
    yset: '\\left\\{y \\in \\mathbb{R} \\mid -\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2}\\right\\}',
    note: ['\\text{Since } -\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2},\\ 0 \\le \\cos y \\le 1.', '\\text{Thus } \\cos y = \\sqrt{1 - \\sin^{2} y}, \\text{ not } -\\sqrt{1 - \\sin^{2} y}.'] },
  arccos: { tex: '\\arccos', trig: '\\cos', inv: Math.acos, sgn: -1, dtex: '\\sin y', ident: '\\sqrt{1 - \\cos^{2} y}',
    xset: (f) => '\\left\\{x \\in \\mathbb{R} \\mid -1 \\le ' + f + ' \\le 1\\right\\}',
    yset: '\\left\\{y \\in \\mathbb{R} \\mid 0 \\le y \\le \\pi\\right\\}',
    note: ['\\text{Since } 0 \\le y \\le \\pi,\\ 0 \\le \\sin y \\le 1.', '\\text{Thus } \\sin y = \\sqrt{1 - \\cos^{2} y}, \\text{ not } -\\sqrt{1 - \\cos^{2} y}.'] },
  arctan: { tex: '\\arctan', trig: '\\tan', inv: Math.atan, sgn: 1, dtex: '\\sec^{2} y', ident: '1 + \\tan^{2} y',
    xset: () => '\\left\\{x \\in \\mathbb{R}\\right\\}',
    yset: '\\left\\{y \\in \\mathbb{R} \\mid -\\frac{\\pi}{2} < y < \\frac{\\pi}{2}\\right\\}',
    note: ['\\text{Using the identity } \\sec^{2} y = 1 + \\tan^{2} y.'] },
};
const FN_NAMES = Object.keys(FN);
const argTex = (p) => isX(p) ? ' x' : '\\left(' + polyTex(p) + '\\right)';

// generator
function reachesUnit(p) { // does f take values strictly between minus 1 and 1 on some interval?
  p = trim(p);
  if (deg(p) < 2) return true;
  const [c, b, a] = p, v = c - b * b / (4 * a); // vertex value
  return a > 0 ? v < 1 : v > -1;
}
function genOnce(type, r) {
  const fn = r.pick(FN_NAMES);
  let p;
  if (type === 'inv_x') p = [0, 1];
  else if (type === 'inv_lin') {
    const a = r.wpick([[1, 2], [2, 4], [3, 4], [4, 2], [5, 2], [-1, 1], [-2, 2], [-3, 1]]);
    const b = r() < 0.2 ? 0 : r.nz(-5, 5);
    if (a === 1 && b === 0) return null;
    p = [b, a];
  } else {
    const a = r.wpick([[1, 5], [2, 3], [3, 1], [-1, 3], [-2, 1]]);
    const b = r.wpick([[0, 3], [1, 1], [2, 1], [3, 1], [4, 1], [-1, 1], [-2, 1], [-3, 1], [-4, 1]]);
    const c = r.int(-3, 3);
    p = [c, b, a];
    if (b === 0 && c === 0 && Math.abs(a) === 1 && r() < 0.6) return null; // keep plain x^2 and minus x^2 rare
  }
  if (fn !== 'arctan' && !reachesUnit(p)) return null;
  return { fn, p };
}
const qTex = (q) => FN[q.fn].tex + argTex(q.p);
function hintPair(item) {
  const { fn, p } = item.q, S = FN[fn], fT = polyTex(p), fsq = sq(p);
  const dp = pder(p);
  // when the whole derivative f'(x) is negative, show one leading minus sign rather than a negative numerator
  const dpNeg = dp.every(c => c <= 0) && dp.some(c => c < 0);
  const dpTex = polyTex(dpNeg ? pscale(dp, -1) : dp);
  const hint = 'Let $y = ' + qTex(item.q) + '$. Then $' + fT + ' = ' + S.trig + ' y$. Differentiate both sides with respect to $y$, invert to get $\\frac{dy}{dx}$, then write the trig function of $y$ back in terms of $x$ using ' +
    (fn === 'arctan' ? '$\\sec^{2} y = 1 + \\tan^{2} y$' : '$\\sin^{2} y + \\cos^{2} y = 1$') + '.';
  let strong;
  if (fn === 'arcsin') strong = 'After differentiating, $\\frac{dy}{dx} = ' + (dpNeg ? '-' : '') + '\\frac{' + dpTex + '}{\\cos y}$. Since $-\\frac{\\pi}{2} \\le y \\le \\frac{\\pi}{2}$, $\\cos y \\ge 0$, so $\\cos y = \\sqrt{1 - ' + fsq + '}$.';
  else if (fn === 'arccos') strong = 'After differentiating, $\\frac{dy}{dx} = ' + (dpNeg ? '' : '-') + '\\frac{' + dpTex + '}{\\sin y}$. Since $0 \\le y \\le \\pi$, $\\sin y \\ge 0$, so $\\sin y = \\sqrt{1 - ' + fsq + '}$.';
  else strong = 'After differentiating, $\\frac{dy}{dx} = ' + (dpNeg ? '-' : '') + '\\frac{' + dpTex + '}{\\sec^{2} y} = ' + (dpNeg ? '-' : '') + '\\frac{' + dpTex + '}{1 + ' + fsq + '}$.';
  return { hint: hint, hintStrong: strong };
}

function generateItem(type, seed, mask = FULL) {
  if (!(type in TYPES)) throw new Error('unknown inverse trig type ' + type);
  const r = rng(seed);
  for (let attempt = 0; attempt < 400; attempt++) {
    const q = genOnce(type, r);
    if (q) {
      const item = { type, mode: 'inverse', seed, mask, q, tex: qTex(q) };
      const h = hintPair(item);
      item.hint = h.hint; item.hintStrong = h.hintStrong;
      return item;
    }
  }
  throw new Error('generate failed: ' + type);
}

// worked steps
const sameT = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
function solve(item) {
  const { fn, p } = item.q, S = FN[fn], fT = polyTex(p), x = isX(p);
  const dp = pder(p);                       // f'(x)
  const num = pscale(dp, S.sgn);            // numerator of dy/dx
  const sinY = S.trig + ' y';
  // part 1: let statement, domain and range
  const setup = [
    '\\text{Let } y = ' + qTex(item.q) + ' \\;\\Rightarrow\\; ' + fT + ' = ' + sinY,
    S.xset(fT),
    S.yset,
  ];
  // part 2: differentiate with respect to y
  const lines = [];
  const push = (lhs, rhs, note) => {
    const last = lines[lines.length - 1];
    if (last && sameT(last.lhs, lhs) && sameT(last.rhs, rhs)) return;
    lines.push({ lhs, rhs, note: note || null });
  };
  const dSide = fn === 'arccos' ? '-\\sin y' : fn === 'arcsin' ? '\\cos y' : '\\sec^{2} y';
  if (x) {
    push('\\frac{dx}{dy}', '\\frac{d}{dy}' + sinY);
    push('\\frac{dx}{dy}', dSide);
  } else {
    push('\\frac{d}{dy}\\left(' + fT + '\\right)', '\\frac{d}{dy}' + sinY);
    const coef = nTerms(dp) > 1 ? '\\left(' + polyTex(dp) + '\\right)' : (dp[0] === 1 && deg(dp) === 0 ? '' : dp[0] === -1 && deg(dp) === 0 ? '-' : polyTex(dp));
    push(coef + '\\frac{dx}{dy}', dSide);
  }
  // invert
  push('\\frac{dy}{dx}', sfrac(num, S.dtex));
  // identity, with the sign justified
  const identDen = S.ident;
  push('\\frac{dy}{dx}', sfrac(num, identDen), S.note);
  // back in x
  const fsq = sq(p);
  const inX = fn === 'arctan' ? '1 + ' + fsq : '\\sqrt{1 - ' + fsq + '}';
  push('\\frac{dy}{dx}', sfrac(num, inX));
  // expand
  const E = fn === 'arctan' ? padd([1], pmul(p, p)) : padd([1], pscale(pmul(p, p), -1));
  const expanded = fn === 'arctan' ? polyTex(E) : '\\sqrt{' + polyTex(E) + '}';
  push('\\frac{dy}{dx}', sfrac(num, expanded));
  const finTex = lines[lines.length - 1].rhs;
  const aligned = (withNotes) => '\\begin{aligned}' + lines.map(l => l.lhs + ' &= ' + l.rhs +
    (withNotes && l.note ? ' && \\textcolor{#b23a2e}{\\begin{array}{l}' + l.note.join(' \\\\ ') + '\\end{array}}' : '')).join(' \\\\[6pt] ') + '\\end{aligned}';
  const noteIdx = lines.findIndex(l => l.note);
  return { setup, lines, aligned: aligned(false), alignedNotes: aligned(true), note: lines[noteIdx].note.join('\\ '), noteLines: lines[noteIdx].note, finTex, num, E };
}

// numerical check
// the answer (and expanded form) must match a finite difference derivative of y = fn(f(x)),
// and every dy/dx line in y must agree with it when y = fn(f(x)).
function check(item, s) {
  const { fn, p } = item.q, S = FN[fn], r = rng(item.seed ^ 0x3c6ef372), h = 1e-6;
  const close = (a, b) => Number.isFinite(a) && Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(b));
  const y = (x) => S.inv(pval(p, x));
  let used = 0;
  for (let i = 0; i < 3000 && used < 6; i++) {
    const x = -8 + 16 * r(), f = pval(p, x);
    if (fn !== 'arctan' && !(Math.abs(f) < 0.95)) continue;
    const want = (y(x + h) - y(x - h)) / (2 * h);
    const N = pval(s.num, x), Y = y(x);
    const den = { arcsin: Math.cos(Y), arccos: Math.sin(Y), arctan: 1 / Math.pow(Math.cos(Y), 2) }[fn];
    const ident = { arcsin: Math.sqrt(1 - Math.sin(Y) ** 2), arccos: Math.sqrt(1 - Math.cos(Y) ** 2), arctan: 1 + Math.tan(Y) ** 2 }[fn];
    const inX = fn === 'arctan' ? 1 + f * f : Math.sqrt(1 - f * f);
    const Ev = pval(s.E, x), exp = fn === 'arctan' ? Ev : Math.sqrt(Ev);
    for (const [name, v] of [['dy/dx in y', N / den], ['identity line', N / ident], ['line in x', N / inX], ['expanded answer', N / exp]])
      if (!close(v, want)) return { ok: false, reason: name + ' wrong at x = ' + x.toFixed(4) };
    used++;
  }
  return used >= 3 ? { ok: true } : { ok: false, reason: 'Too few valid test points' };
}

// same shape as the diff engine explain output, one route
function explain(item) {
  const s = solve(item), c = check(item, s);
  return [{ route: 'default', inverse: { setup: s.setup, lines: s.lines, aligned: s.aligned, alignedNotes: s.alignedNotes, note: s.note, noteLines: s.noteLines },
    finTex: s.finTex, asmTex: '', steps: [], checkAsm: c, checkFin: c }];
}

const API = { TYPES, BITS, FULL, CHIPS, typesFor, generateItem, explain, solve, rng, polyTex };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.InverseTrigEngine = API;
})(typeof window !== 'undefined' ? window : globalThis);
