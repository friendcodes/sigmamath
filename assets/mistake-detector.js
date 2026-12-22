/* rule-based mistake detection and feedback for sigmamath
   Lightweight, local, no model, no network. Runs only when an answer is checked. */
(function (root) {
'use strict';
const MC = root.MC = root.MC || {};

function AC() { return MC.AnswerCheck && MC.AnswerCheck._internal; }

// ---- small AST helpers ---------------------------------------------------
function unwrap(n) { while (n && n.t === 'group') n = n.a; return n; }
function isVar(n, name) { n = unwrap(n); return !!n && n.t === 'var' && n.name === name; }
function makeNum(v) {
  const r = Math.round(Number(v) * 1e10) / 1e10;
  return { t: 'num', v: r, raw: String(r) };
}
function makeNeg(a) { return { t: 'neg', a: a }; }
function makeMul(a, b) { return { t: 'mul', a: a, b: b, implicit: true }; }
function makeAdd(a, b) { return { t: 'add', a: a, b: b }; }
function makeSub(a, b) { return { t: 'sub', a: a, b: b }; }
function makePow(a, b) { return { t: 'pow', a: a, b: b }; }
function isNumNode(n) { n = unwrap(n); return !!n && n.t === 'num' && isFinite(n.v); }
function constValue(n) {
  n = unwrap(n);
  if (!n) return null;
  if (n.t === 'num') return isFinite(n.v) ? n.v : null;
  if (n.t === 'neg') { const v = constValue(n.a); return v === null ? null : -v; }
  const I = AC();
  if (!I) return null;
  try {
    if (I.collectVars(n).size) return null;
    const v = I.evalNode(n, {});
    return isFinite(v) ? v : null;
  } catch (e) { return null; }
}
function fmtNum(v) {
  if (v === null || v === undefined || !isFinite(v)) return '?';
  const r = Math.round(Number(v) * 1e6) / 1e6;
  if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
  return String(r);
}
function texOf(n) {
  const I = AC();
  if (!I || !n) return '';
  try { return I.astToTex(n, 0, false); } catch (e) { return ''; }
}
function sameExpr(a, b) {
  if (!a || !b || unwrap(a) === unwrap(b)) return true;
  const I = AC();
  if (!I) return false;
  try { return I.compareExprNodes(a, b, null, null).level === 'right'; } catch (e) { return false; }
}
function containsTrig(n) {
  if (!n || typeof n !== 'object') return false;
  if (n.t === 'call' && /^(sin|cos|tan|sec|cosec|cot)$/.test(n.f)) return true;
  return containsTrig(n.a) || containsTrig(n.b);
}

// flatten an addition/subtraction into signed terms
function flattenAdd(n, sign, out) {
  n = unwrap(n);
  if (!n) return out;
  if (n.t === 'add') { flattenAdd(n.a, sign, out); flattenAdd(n.b, sign, out); }
  else if (n.t === 'sub') { flattenAdd(n.a, sign, out); flattenAdd(n.b, -sign, out); }
  else if (n.t === 'neg') { flattenAdd(n.a, -sign, out); }
  else out.push({ node: n, sign: sign });
  return out;
}
function buildSignedSum(terms) {
  let node = null;
  for (const t of terms) {
    const signed = t.sign < 0 ? makeNeg(t.node) : t.node;
    node = node ? makeAdd(node, signed) : signed;
  }
  return node || makeNum(0);
}
function stripConstantC(node) {
  const terms = flattenAdd(node, 1, []);
  let hadC = false;
  const keep = [];
  for (const t of terms) {
    if (isVar(t.node, 'c')) { hadC = true; continue; }
    keep.push(t);
  }
  if (!hadC) return { core: node, hadC: false };
  return { core: buildSignedSum(keep), hadC: true };
}

// ---- reading the expected answer shape -----------------------------------
// split a product into its numeric coefficient and the other factors
function splitNumericProduct(node) {
  let coef = 1;
  const factors = [];
  (function walk(n, sign) {
    n = unwrap(n);
    if (!n) return;
    if (n.t === 'neg') { walk(n.a, -sign); return; }
    if (n.t === 'mul') { walk(n.a, sign); walk(n.b, sign); return; }
    if (n.t === 'num') { coef *= sign * n.v; return; }
    factors.push(sign < 0 ? makeNeg(n) : n);
  })(node, 1);
  return { coef: coef, factors: factors };
}
// match coef * base^exponent (or a linear/call base with exponent 1)
function scaledPower(node) {
  const sp = splitNumericProduct(node);
  if (!sp.factors.length) return null;
  let base = null, exp = null;
  if (sp.factors.length === 1) {
    const f = unwrap(sp.factors[0]);
    if (f.t === 'pow') {
      base = f.a;
      exp = constValue(f.b);
    } else {
      base = f;
      exp = 1;
    }
  } else if (sp.factors.length === 2) {
    const f = unwrap(sp.factors[0]);
    if (f.t === 'pow') {
      base = f.a;
      exp = constValue(f.b);
    }
  }
  if (!base || exp === null || !isFinite(exp)) return null;
  return { coef: sp.coef, base: base, exp: exp };
}
// linear base ax+b in x, return {a, b} or null
function linearInX(base) {
  base = unwrap(base);
  const I = AC();
  if (!base || !I) return null;
  try {
    const vars = I.collectVars(base);
    if (vars.size !== 1 || !vars.has('x')) return null;
    const v0 = I.evalNode(base, { x: 0 });
    const v1 = I.evalNode(base, { x: 1 });
    const v2 = I.evalNode(base, { x: 2 });
    if (!isFinite(v0) || !isFinite(v1) || !isFinite(v2)) return null;
    const a = v1 - v0, b = v0;
    if (Math.abs(v2 - (2 * a + b)) > 1e-7 * Math.max(1, Math.abs(v2))) return null;
    return { a: a, b: b };
  } catch (e) { return null; }
}

// rebuild an AST from a polynomial map (keys like x^2 or x^1*y^1)
function keyFactors(key) {
  if (!key) return [];
  return key.split('*').map(function (part) {
    const bits = part.split('^');
    return { name: bits[0], exp: Number(bits[1]) || 0 };
  });
}
function polyMapToAst(map) {
  let node = null;
  map.forEach(function (coef, key) {
    if (Math.abs(coef) < 1e-10) return;
    let term = makeNum(coef);
    for (const f of keyFactors(key)) {
      if (!f.exp) continue;
      const v = { t: 'var', name: f.name };
      term = makeMul(term, f.exp === 1 ? v : makePow(v, makeNum(f.exp)));
    }
    node = node ? makeAdd(node, term) : term;
  });
  return node || makeNum(0);
}
function mapExponentX(key) {
  if (key === '') return 0;
  const fs = keyFactors(key);
  if (fs.length !== 1 || fs[0].name !== 'x') return null;
  return fs[0].exp;
}
function xPowerKey(exp) { return exp === 0 ? '' : 'x^' + exp; }
function negateMapTerm(map, key) {
  const copy = new Map();
  map.forEach(function (v, k) { copy.set(k, k === key ? -v : v); });
  return copy;
}

// ---- small symbolic derivative for product/quotient wrong-answer patterns --
function callNode(f, arg) { return { t: 'call', f: f, a: arg }; }
function isConstNum(n) { const v = constValue(n); return v === null ? null : v; }
function simplifyAst(n) {
  n = unwrap(n);
  if (!n) return n;
  if (n.t === 'num' || n.t === 'var') return n;
  if (n.t === 'neg') {
    const a = simplifyAst(n.a);
    const av = constValue(a);
    if (av !== null) return makeNum(-av);
    if (a && a.t === 'neg') return unwrap(a.a);
    return makeNeg(a);
  }
  if (n.t === 'add' || n.t === 'sub') {
    const a = simplifyAst(n.a), b = simplifyAst(n.b);
    const av = constValue(a), bv = constValue(b);
    if (av !== null && bv !== null) return makeNum(n.t === 'add' ? av + bv : av - bv);
    if (av === 0 && n.t === 'add') return b;
    if (bv === 0 && n.t === 'add') return a;
    if (bv === 0 && n.t === 'sub') return a;
    if (av === 0 && n.t === 'sub') return simplifyAst(makeNeg(b));
    return n.t === 'add' ? makeAdd(a, b) : makeSub(a, b);
  }
  if (n.t === 'mul') {
    const a = simplifyAst(n.a), b = simplifyAst(n.b);
    const av = constValue(a), bv = constValue(b);
    if ((av !== null && Math.abs(av) < 1e-12) || (bv !== null && Math.abs(bv) < 1e-12)) return makeNum(0);
    if (av === 1) return b;
    if (bv === 1) return a;
    if (av !== null && bv !== null) return makeNum(av * bv);
    if (av !== null && a.t === 'num' && b.t === 'mul') {
      const bv2 = constValue(b.a);
      if (bv2 !== null) return simplifyAst(makeMul(makeNum(av * bv2), b.b));
    }
    return makeMul(a, b);
  }
  if (n.t === 'div') {
    const a = simplifyAst(n.a), b = simplifyAst(n.b);
    const av = constValue(a), bv = constValue(b);
    if (bv !== null && Math.abs(bv) < 1e-12) return n;
    if (bv === 1) return a;
    if (av === 0) return makeNum(0);
    if (av !== null && bv !== null) return makeNum(av / bv);
    return { t: 'div', a: a, b: b };
  }
  if (n.t === 'pow') {
    const a = simplifyAst(n.a), b = simplifyAst(n.b);
    const bv = constValue(b);
    if (bv === 1) return a;
    if (bv === 0) return makeNum(1);
    const av = constValue(a);
    if (av === 1) return makeNum(1);
    return makePow(a, b);
  }
  if (n.t === 'call') return callNode(n.f, simplifyAst(n.a));
  return n;
}
function diffAst(node) {
  node = unwrap(node);
  if (!node) return null;
  switch (node.t) {
    case 'num': return makeNum(0);
    case 'var': return makeNum(node.name === 'x' ? 1 : 0);
    case 'neg': { const d = diffAst(node.a); return d ? simplifyAst(makeNeg(d)) : null; }
    case 'add': case 'sub': {
      const da = diffAst(node.a), db = diffAst(node.b);
      if (!da || !db) return null;
      return simplifyAst(node.t === 'add' ? makeAdd(da, db) : makeSub(da, db));
    }
    case 'mul': {
      const da = diffAst(node.a), db = diffAst(node.b);
      if (!da || !db) return null;
      return simplifyAst(makeAdd(makeMul(da, node.b), makeMul(node.a, db)));
    }
    case 'div': {
      const da = diffAst(node.a), db = diffAst(node.b);
      if (!da || !db) return null;
      return simplifyAst({ t: 'div', a: makeSub(makeMul(da, node.b), makeMul(node.a, db)), b: makePow(node.b, makeNum(2)) });
    }
    case 'pow': {
      const base = unwrap(node.a), exp = unwrap(node.b);
      const ev = constValue(exp), cv = constValue(base);
      if (ev !== null) {
        if (base.t === 'num' && (base.raw === 'e' || Math.abs(base.v - Math.E) < 1e-12)) {
          const de = diffAst(exp);
          if (!de) return null;
          return simplifyAst(makeMul(node, de));
        }
        if (cv !== null) {
          const de = diffAst(exp);
          if (!de || !(cv > 0)) return null;
          return simplifyAst(makeMul(makeMul(makeNum(Math.log(cv)), node), de));
        }
        const db = diffAst(base);
        if (!db) return null;
        return simplifyAst(makeMul(makeMul(makeNum(ev), makePow(base, makeNum(ev - 1))), db));
      }
      if (cv !== null && cv > 0) {
        const de = diffAst(exp);
        if (!de) return null;
        return simplifyAst(makeMul(makeMul(makeNum(Math.log(cv)), node), de));
      }
      return null;
    }
    case 'call': {
      const arg = node.a;
      const da = diffAst(arg);
      if (!da) return null;
      switch (node.f) {
        case 'sin': return simplifyAst(makeMul(callNode('cos', arg), da));
        case 'cos': return simplifyAst(makeMul(makeNeg(callNode('sin', arg)), da));
        case 'tan': return simplifyAst(makeMul(makePow(callNode('sec', arg), makeNum(2)), da));
        case 'sec': return simplifyAst(makeMul(makeMul(callNode('sec', arg), callNode('tan', arg)), da));
        case 'cosec': return simplifyAst(makeMul(makeNeg(makeMul(callNode('cosec', arg), callNode('cot', arg))), da));
        case 'cot': return simplifyAst(makeMul(makeNeg(makePow(callNode('cosec', arg), makeNum(2))), da));
        case 'ln': return simplifyAst(makeMul(makeDivSafe(1, arg), da));
        case 'log': return simplifyAst(makeMul(makeDivSafe(1, makeMul(arg, makeNum(Math.LN10))), da));
        case 'exp': return simplifyAst(makeMul(callNode('exp', arg), da));
        case 'sqrt': return simplifyAst(makeMul(makeDivSafe(1, makeMul(makeNum(2), callNode('sqrt', arg))), da));
        case 'sinh': return simplifyAst(makeMul(callNode('cosh', arg), da));
        case 'cosh': return simplifyAst(makeMul(callNode('sinh', arg), da));
        case 'tanh': return simplifyAst(makeMul(makeSub(makeNum(1), makePow(callNode('tanh', arg), makeNum(2))), da));
        case 'asin': case 'arcsin': return simplifyAst(makeDivSafe(da, callNode('sqrt', makeSub(makeNum(1), makePow(arg, makeNum(2))))));
        case 'acos': case 'arccos': return simplifyAst(makeDivSafe(makeNeg(da), callNode('sqrt', makeSub(makeNum(1), makePow(arg, makeNum(2))))));
        case 'atan': case 'arctan': return simplifyAst(makeDivSafe(da, makeAdd(makeNum(1), makePow(arg, makeNum(2)))));
        default: return null;
      }
    }
    default: return null;
  }
}
function makeDivSafe(a, b) { return { t: 'div', a: (typeof a === 'number' ? makeNum(a) : a), b: b }; }
function makeXPower(coef, exp) {
  const x = { t: 'var', name: 'x' };
  const p = makePow(x, makeNum(exp));
  return Math.abs(coef - 1) < 1e-12 ? p : makeMul(makeNum(coef), p);
}
// split a differentiation question into product or quotient parts
function productOperands(origAst) {
  const root = unwrap(origAst);
  if (!root) return null;
  if (root.t === 'div') {
    return { type: 'quotient', u: unwrap(root.a), v: unwrap(root.b), coef: 1 };
  }
  if (root.t !== 'mul') return null;
  const sp = splitNumericProduct(root);
  if (sp.factors.length !== 2) return null;
  return { type: 'product', coef: sp.coef, u: unwrap(sp.factors[0]), v: unwrap(sp.factors[1]) };
}

// read a factor c * x^e for indices rules
function xPowerFactor(node) {
  const sp = splitNumericProduct(node);
  if (sp.factors.length !== 1) return null;
  const f = unwrap(sp.factors[0]);
  if (!f) return null;
  if (f.t === 'var' && f.name === 'x') return { coef: sp.coef, exp: 1 };
  if (f.t === 'pow') {
    const b = unwrap(f.a);
    const e = constValue(f.b);
    if (b && b.t === 'var' && b.name === 'x' && e !== null && isFinite(e)) return { coef: sp.coef, exp: e };
  }
  return null;
}
function samePowerBase(a, b) {
  return Math.abs(a - b) < 1e-9;
}

// ---- find the question's mathematical expression and kind ----------------
function extractQuestionExpr(q) {
  const I = AC();
  if (!I || !q) return null;
  const raw = [];
  if (q.tex) raw.push(String(q.tex));
  const prompt = String(q.prompt || '');
  const re = /\$([^$]+)\$/g;
  let m;
  while ((m = re.exec(prompt))) raw.push(m[1]);
  const re2 = /\\\(([\s\S]+?)\\\)/g;
  while ((m = re2.exec(prompt))) raw.push(m[1]);
  for (const src of raw) {
    let s = String(src).trim();
    if (!s) continue;
    if (s.indexOf('=') >= 0) {
      const bits = s.split('=');
      s = bits[bits.length - 1].trim();
    }
    if (!s) continue;
    let ast = null;
    try { ast = I.parseExprText(s); } catch (e) { ast = null; }
    if (!ast) continue;
    const vars = I.collectVars(ast);
    if (vars.has('x') || vars.size === 0) return ast;
  }
  // plain text prompt with a clear expression after a colon or verb
  const plain = prompt.replace(/\$[^$]*\$/g, ' ').trim();
  const afterVerb = plain.replace(/^.*?\b(?:differentiate|expand|simplify|integrate|find)\b/i, '');
  const pm = /(?:y\s*=\s*)?([0-9(][0-9a-zA-Zx+\-*/^(). ]*[0-9a-zA-Z)])/.exec(afterVerb || plain);
  if (pm) {
    try {
      let body = pm[1].replace(/[.\s]+$/, '');
      if (body.indexOf('=') >= 0) body = body.split('=').pop().trim();
      const ast = I.parseExprText(body);
      if (ast) return ast;
    } catch (e) { /* ignore */ }
  }
  return null;
}
function questionKind(q) {
  if (!q) return '';
  if (q.marking && q.marking.kind) return q.marking.kind;
  const tid = String(q.topicId || '');
  const prompt = String(q.prompt || '').toLowerCase();
  const tex = String(q.tex || '').toLowerCase();
  if (/indefinite-integrals|definite-area|integration-|differential-equations|volumes-revolution/.test(tid) ||
      /\\int|integrate|integral/.test(prompt) || /\\int/.test(tex)) return 'integration';
  if (/diff-|tangents-normals|stationary-points|optimisation|rates-of-change|parametric-calculus/.test(tid) ||
      /differentiat|derivative|\\frac\{dy\}\{dx\}|dy\/dx/.test(prompt) || /\\frac\{dy\}\{dx\}/.test(tex)) return 'differentiation';
  if (/\bexpand\b/.test(prompt)) return 'expand';
  if (/indices-surds/.test(tid) || /\b(indices?|index|exponent|powers?|single power|reciprocal|as a fraction)\b/.test(prompt) || /\bsimplify\b/.test(prompt)) return 'indices';
  return '';
}

// ---- build context for one checked answer --------------------------------
function topicPack(q) {
  if (MC.topicPackFor) {
    const p = MC.topicPackFor(q);
    if (p) return p;
  }
  return null;
}
function parseUserPart(raw, I) {
  let s = String(raw || '').replace(/\\text\s*\{\s*(or|and)\s*\}/gi, ' $1 ');
  const clean = I.stripValueText(s).clean;
  if (!clean) return null;
  try { return I.parseUserValue(clean); } catch (e) { return null; }
}
function splitUserPieces(raw) {
  let s = String(raw || '').replace(/\\text\s*\{\s*(or|and)\s*\}/gi, ' $1 ');
  const chunks = [];
  let cur = '', depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    if (depth === 0 && (ch === ',' || ch === ';')) {
      if (cur.trim()) chunks.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) chunks.push(cur.trim());
  const out = [];
  for (const chunk of chunks) {
    for (const part of chunk.split(/\s+(?:or|and)\s+/i)) {
      if (part.trim()) out.push(part.trim());
    }
  }
  return out;
}
function resolveAlternative(expVal) {
  if (expVal && expVal.kind === 'alt' && expVal.alternatives && expVal.alternatives.length) {
    return expVal.alternatives.find(function (v) { return v && v.kind === 'expr'; }) || expVal.alternatives[0];
  }
  return expVal;
}
function buildContext(q, spec, results, values) {
  if (!q || !spec || !Array.isArray(spec.fields) || !Array.isArray(results)) return null;
  let idx = -1;
  for (let i = 0; i < results.length; i++) {
    const st = results[i] && results[i].status;
    if (st === 'wrong' || st === 'partial' || st === 'incomplete' || st === 'close') { idx = i; break; }
  }
  if (idx < 0) return null;
  const field = spec.fields[idx];
  if (!field || !Array.isArray(field.values) || !field.values.length) return null;
  const I = AC();
  if (!I) return null;
  let expVal = field.values[0];
  if (!expVal) return null;
  const raw = String(values && values[field.key] !== undefined ? values[field.key] : '').trim();
  const singleField = field.mode === 'single' && field.values.length === 1;
  const pieces = singleField ? [raw] : splitUserPieces(raw);
  const parsedList = [];
  for (const piece of pieces) {
    const uv = parseUserPart(piece, I);
    if (uv) parsedList.push(uv);
  }
  if (expVal.kind === 'alt' && expVal.alternatives && expVal.alternatives.length) {
    const firstKind = parsedList.length ? parsedList[0].kind : null;
    expVal = expVal.alternatives.find(function (v) { return v && firstKind && v.kind === firstKind; }) || resolveAlternative(expVal);
  }
  const kind = questionKind(q);
  const pack = topicPack(q);
  const userParsed = singleField && parsedList.length ? parsedList[0] : null;
  let userAst = null;
  if (singleField && userParsed && expVal.kind === 'expr') {
    if (userParsed.kind === 'expr') userAst = userParsed.ast;
    else if (userParsed.kind === 'equation' && userParsed.rhs && userParsed.rhs.ast) userAst = userParsed.rhs.ast;
  }
  const expectedAst = expVal.kind === 'expr' ? expVal.ast : null;
  const ctx = {
    q: q, raw: raw, kind: kind, topicPack: pack,
    expectedAst: expectedAst, userAst: userAst,
    expVal: expVal, field: field, mode: field.mode,
    singleField: singleField, expectedValues: field.values,
    userParsed: userParsed, userParsedList: parsedList,
    unreadable: !parsedList.length || (singleField && !userParsed),
    exprMode: singleField && expVal.kind === 'expr' && !!userAst,
  };
  if (!ctx.exprMode) {
    ctx.expectedCore = null; ctx.userCore = null;
    ctx.expectedHadC = false; ctx.userHadC = false;
    ctx.expectedPoly = null; ctx.userPoly = null;
    ctx.expectedPower = null;
  } else {
    const strip = kind === 'differentiation' || kind === 'integration';
    if (strip) {
      const ec = stripConstantC(expectedAst);
      const uc = stripConstantC(userAst);
      ctx.expectedCore = ec.core; ctx.expectedHadC = ec.hadC;
      ctx.userCore = uc.core; ctx.userHadC = uc.hadC;
    } else {
      ctx.expectedCore = expectedAst; ctx.expectedHadC = false;
      ctx.userCore = userAst; ctx.userHadC = false;
    }
    ctx.expectedPoly = I.toPoly(expectedCoreSafe(ctx), 0);
    ctx.userPoly = I.toPoly(ctx.userCore, 0);
    ctx.expectedPower = scaledPower(ctx.expectedCore);
  }
  ctx.origAst = extractQuestionExpr(q);
  return ctx;
}
function expectedCoreSafe(ctx) { return ctx.expectedCore || ctx.expectedAst; }

// ---- universal value-shape checks, used for every topic ----------------
function constOfAst(ast) {
  if (!ast) return null;
  const I = AC();
  if (!I) return null;
  try {
    if (I.collectVars(ast).size) return null;
    const v = I.evalNode(ast, {});
    return isFinite(v) ? v : null;
  } catch (e) { return null; }
}
function relClose(a, b, relTol) {
  const tol = (relTol === undefined ? 0.025 : relTol) * Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= tol;
}
function packLabel(ctx) { return ctx.topicPack ? ctx.topicPack.label : 'this question'; }
function packFocus(ctx) { return ctx.topicPack ? ctx.topicPack.focus : 'Check the main rule and each step of your working.'; }
function packHint(ctx) { return ctx.topicPack ? ctx.topicPack.hint : 'Compare your first step with the method and check every sign and substitution.'; }
function withWhat(ctx, what) {
  const label = packLabel(ctx);
  return what ? ('Your ' + what + ' in ' + label.toLowerCase()) : ('In ' + label);
}
function ratioHit(ratio, ctx, what) {
  if (!isFinite(ratio)) return null;
  function near(t) { return Math.abs(ratio - t) <= 0.01 * Math.max(Math.abs(t), 0.25); }
  let ruleId = null, text = '', title = '';
  if (near(-1)) {
    ruleId = 'sign-error'; title = 'Sign slip';
    text = withWhat(ctx, what) + ', your answer has the opposite sign from the correct value. Check the signs in your working.';
  } else if (near(2)) {
    ruleId = 'factor-two-error'; title = 'Check the factor of 2';
    text = withWhat(ctx, what) + ', your answer is twice the correct value. Check whether a factor of 2 is extra, or a factor of 1/2 is missing.';
  } else if (near(0.5)) {
    ruleId = 'factor-two-error'; title = 'Check the factor of 2';
    text = withWhat(ctx, what) + ', your answer is half the correct value. Check whether a factor of 1/2 is missing, or a factor of 2 was left out.';
  } else if (near(4)) {
    ruleId = 'factor-four-error'; title = 'Check the factor of 4';
    text = withWhat(ctx, what) + ', your answer is 4 times the correct value. Check squares and factors of 2 in your working.';
  } else if (near(0.25)) {
    ruleId = 'factor-four-error'; title = 'Check the factor of 4';
    text = withWhat(ctx, what) + ', your answer is a quarter of the correct value. Check squares and factors of 2 in your working.';
  } else if (near(Math.PI)) {
    ruleId = 'pi-factor-error'; title = 'Check the factor of pi';
    text = withWhat(ctx, what) + ', your answer differs by a factor of pi. Check whether pi should be included or cancelled.';
  } else if (near(1 / Math.PI)) {
    ruleId = 'pi-factor-error'; title = 'Check the factor of pi';
    text = withWhat(ctx, what) + ', your answer differs by a factor of 1/pi. Check whether pi should be included or cancelled.';
  } else if (near(180 / Math.PI)) {
    ruleId = 'angle-unit-error'; title = 'Check degrees or radians';
    text = withWhat(ctx, what) + ', your answer differs by the degrees-to-radians factor. Check whether the angle should be in radians or degrees.';
  } else if (near(Math.PI / 180)) {
    ruleId = 'angle-unit-error'; title = 'Check degrees or radians';
    text = withWhat(ctx, what) + ', your answer differs by the radians-to-degrees factor. Check whether the angle should be in degrees or radians.';
  } else if (near(100)) {
    ruleId = 'percentage-error'; title = 'Check the percentage';
    text = withWhat(ctx, what) + ', your answer is 100 times the correct value. Check whether a percentage was converted to a decimal.';
  } else if (near(0.01)) {
    ruleId = 'percentage-error'; title = 'Check the percentage';
    text = withWhat(ctx, what) + ', your answer is 1/100 of the correct value. Check whether a percentage was converted to a decimal.';
  } else if (near(10)) {
    ruleId = 'factor-ten-error'; title = 'Check powers of ten';
    text = withWhat(ctx, what) + ', your answer is 10 times the correct value. Check powers of ten and unit conversions.';
  } else if (near(0.1)) {
    ruleId = 'factor-ten-error'; title = 'Check powers of ten';
    text = withWhat(ctx, what) + ', your answer is 1/10 of the correct value. Check powers of ten and unit conversions.';
  } else if (near(Math.LN10)) {
    ruleId = 'log-base-error'; title = 'Check the log base';
    text = withWhat(ctx, what) + ', your answer differs by a factor of ln 10. Check whether you used log base 10 or the natural logarithm.';
  } else if (near(1 / Math.LN10)) {
    ruleId = 'log-base-error'; title = 'Check the log base';
    text = withWhat(ctx, what) + ', your answer differs by a factor of 1/ln 10. Check whether you used the natural logarithm or log base 10.';
  }
  if (!ruleId) return null;
  return {
    ruleId: ruleId, confidence: 0.86, valueShape: true,
    title: title, message: text, hint: packFocus(ctx) + ' ' + packHint(ctx),
  };
}
function probabilityContext(ctx) {
  const topic = String(ctx && ctx.q && ctx.q.topicId || '');
  const prompt = String(ctx && ctx.q && ctx.q.prompt || '');
  return /probab|distribution|binomial|normal|hypothes|conditional|random-variable/i.test(topic + ' ' + prompt) || /P\s*\(/.test(prompt);
}
function numericValueHits(e, u, ctx, what) {
  if (!isFinite(e) || !isFinite(u)) return [];
  if (Math.abs(e - u) < 1e-9) return [];
  const hits = [];
  // complement probability, only when both values look like probabilities
  if (probabilityContext(ctx) && e > 1e-4 && e < 1 - 1e-4 && u > -1e-6 && u < 1 + 1e-6 && relClose(u, 1 - e, 0.008) && !relClose(u, e, 0.008)) {
    hits.push({
      ruleId: 'complement-probability', confidence: 0.87, valueShape: true, title: 'Check the complement',
      message: withWhat(ctx, what) + ', this is 1 minus the correct probability. You may have found the complement event or subtracted probabilities in the wrong order.',
      hint: packFocus(ctx) + ' ' + packHint(ctx),
    });
  }
  if (Math.abs(e) > 1e-9 && Math.abs(Math.abs(e) - 1) > 1e-9 && relClose(u, 1 / e, 0.01)) {
    hits.push({
      ruleId: 'reciprocal-error', confidence: 0.82, valueShape: true, title: 'Check the order or reciprocal',
      message: withWhat(ctx, what) + ', your answer is the reciprocal of the correct value. Check whether you divided in the wrong order or inverted the formula.',
      hint: packFocus(ctx) + ' ' + packHint(ctx),
    });
  }
  if (Math.abs(e) > 1e-9 && relClose(u, e * e, 0.006) && !relClose(u, e, 0.002)) {
    hits.push({
      ruleId: 'power-error', confidence: 0.84, valueShape: true, title: 'Check whether you squared',
      message: withWhat(ctx, what) + ', your answer looks like the square of the correct value. Check whether you squared a quantity too early, for example variance instead of standard deviation.',
      hint: packFocus(ctx) + ' ' + packHint(ctx),
    });
  }
  if (e > 1e-9 && relClose(u, Math.sqrt(e), 0.006) && !relClose(u, e, 0.002)) {
    hits.push({
      ruleId: 'power-error', confidence: 0.84, valueShape: true, title: 'Check whether you took a square root',
      message: withWhat(ctx, what) + ', your answer looks like the square root of the correct value. Check whether you forgot to square a quantity or took a square root too early.',
      hint: packFocus(ctx) + ' ' + packHint(ctx),
    });
  }
  if (Math.abs(e) > 1e-9) {
    const rh = ratioHit(u / e, ctx, what);
    if (rh) hits.push(rh);
  }
  const ids = new Set(hits.map(function (h) { return h.ruleId; }));
  if (ids.size > 1) {
    return [{
      ruleId: 'ambiguous-value-shape', confidence: 0.62, valueShape: true,
      title: 'Check the size and power',
      message: withWhat(ctx, what) + ', your answer matches more than one common value slip. Check the factor, the power and any units before you decide what went wrong.',
      hint: packFocus(ctx) + ' ' + packHint(ctx),
    }];
  }
  return hits;
}

// compare two equations by the ratio of their left minus right sides
function equationRatio(expVal, userParsed) {
  if (!expVal || expVal.kind !== 'equation' || !userParsed) return null;
  if (userParsed.kind !== 'equation') return null;
  const I = AC();
  if (!I) return null;
  const vars = new Set();
  try {
    I.collectVars(expVal.lhs.ast, vars); I.collectVars(expVal.rhs.ast, vars);
    I.collectVars(userParsed.lhs.ast, vars); I.collectVars(userParsed.rhs.ast, vars);
  } catch (e) { return null; }
  if (vars.size > 1) return null;
  const vname = vars.size ? Array.from(vars)[0] : null;
  const xs = vname ? [0.37, 1.29, 2.31, -1.13, 3.53, -2.87] : [0];
  const ratios = [];
  for (const xv of xs) {
    const env = vname ? { [vname]: xv } : {};
    const eL = I.evalNode(expVal.lhs.ast, env), eR = I.evalNode(expVal.rhs.ast, env);
    const uL = I.evalNode(userParsed.lhs.ast, env), uR = I.evalNode(userParsed.rhs.ast, env);
    if (![eL, eR, uL, uR].every(isFinite)) continue;
    const E = eL - eR, U = uL - uR;
    if (Math.abs(E) < 1e-8) continue;
    ratios.push(U / E);
  }
  if (ratios.length < (vname ? 2 : 1)) return null;
  const med = ratios.slice().sort(function (a, b) { return a - b; })[Math.floor(ratios.length / 2)];
  for (const r of ratios) if (!relClose(r, med, 0.08)) return null;
  return med;
}

// simple relation evaluation for inequality answers
function relationVars(rel) {
  const I = AC();
  const set = new Set();
  if (!I || !rel || !rel.branches) return set;
  try {
    for (const br of rel.branches) for (const c of br) { I.collectVars(c.l, set); I.collectVars(c.r, set); }
  } catch (e) { /* ignore */ }
  return set;
}
function relationConsts(rel) {
  const out = [];
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const x of n) walk(x); return; }
    if (n.branches) {
      for (const br of n.branches) {
        if (Array.isArray(br)) for (const c of br) { walk(c && c.l); walk(c && c.r); }
      }
      return;
    }
    if (n.t === 'num' && isFinite(n.v)) out.push(n.v);
    if (n.t === 'neg' && n.a && n.a.t === 'num') out.push(-n.a.v);
    if (n.a) walk(n.a);
    if (n.b) walk(n.b);
  })(rel);
  return out;
}
function relationTruth(rel, env) {
  const I = AC();
  if (!I || !rel || !rel.branches) return null;
  for (const br of rel.branches) {
    let ok = true;
    for (const c of br) {
      const l = I.evalNode(c.l, env), r = I.evalNode(c.r, env);
      if (!isFinite(l) || !isFinite(r)) return null;
      let t = false;
      if (c.op === '<') t = l < r - 1e-9;
      else if (c.op === '>') t = l > r + 1e-9;
      else if (c.op === '<=') t = l <= r + 1e-9;
      else if (c.op === '>=') t = l >= r - 1e-9;
      if (!t) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}
function relationOpposite(expRel, userRel) {
  const ve = relationVars(expRel), vu = relationVars(userRel);
  if (ve.size !== vu.size) return false;
  for (const v of ve) if (!vu.has(v)) return false;
  if (ve.size !== 1) return false;
  const v = Array.from(ve)[0];
  const consts = relationConsts(expRel).concat(relationConsts(userRel)).sort(function (a, b) { return a - b; });
  const points = [];
  for (const c of consts) { points.push(c - 3.3, c - 1.7, c - 0.4, c + 0.6, c + 2.1, c + 4.7); }
  points.push(-11, -6, -2, 0, 2, 6, 11);
  const seen = new Set();
  let valid = 0, opposite = 0, same = 0;
  for (const xv of points) {
    if (consts.some(function (c) { return Math.abs(xv - c) < 1e-7; })) continue;
    const k = Math.round(xv * 1e5);
    if (seen.has(k)) continue;
    seen.add(k);
    const env = {}; env[v] = xv;
    const E = relationTruth(expRel, env), U = relationTruth(userRel, env);
    if (E === null || U === null) continue;
    valid++;
    if (E !== U) opposite++;
    else same++;
  }
  return valid >= 4 && opposite >= valid - 1 && same === 0;
}

// ---- rule modules --------------------------------------------------------
// Each rule applies to some question kinds and returns candidate mistake hits.
const RULES = [];

function addRule(def) { RULES.push(def); }

// 1. constants of integration used in the wrong place
addRule({
  id: 'constant-handling',
  applies: function (c) { return c.kind === 'differentiation' || c.kind === 'integration'; },
  detect: function (c) {
    const hits = [];
    if (c.kind === 'differentiation' && !c.expectedHadC && c.userHadC && sameExpr(c.userCore, c.expectedCore)) {
      hits.push({
        ruleId: 'unnecessary-integration-constant', confidence: 0.96, candidate: null,
        title: 'Unnecessary integration constant',
        message: 'This looks like an integration constant has been included. Remember that differentiation does not require adding +C.',
        hint: 'Remove the +C. Differentiation has no constant of integration.',
      });
    }
    if (c.kind === 'integration' && c.expectedHadC && !c.userHadC && sameExpr(c.userCore, c.expectedCore)) {
      hits.push({
        ruleId: 'missing-integration-constant', confidence: 0.96, candidate: null,
        title: 'Missing integration constant',
        message: 'Your integration looks correct, but an indefinite integral needs a constant of integration. Add + C to your answer.',
        hint: 'Remember to add + C when integrating without limits.',
      });
    }
    return hits;
  },
});

// helper: differentiation as the opposite of integration for simple powers
function antiderivativeCandidate(ctx) {
  const sp = ctx.expectedPower;
  if (!sp) return null;
  const p = sp.exp, k = sp.coef;
  if (!isFinite(p) || !isFinite(k)) return null;
  const base = unwrap(sp.base);
  if (base.t === 'var' && base.name === 'x') {
    const n = p + 1;
    if (n <= 0) return null;
    const coef = k / n;
    return makeMul(makeNum(coef), makePow(base, makeNum(p + 2)));
  }
  const lin = linearInX(base);
  if (lin && Math.abs(lin.a) > 1e-9) {
    const n = p + 1;
    const origCoef = k / (lin.a * n);
    const coef = origCoef / (lin.a * (n + 1));
    return makeMul(makeNum(coef), makePow(base, makeNum(p + 2)));
  }
  return null;
}

// 2. chain rule power questions: differentiate (ax+b)^n
addRule({
  id: 'chain-rule',
  applies: function (c) {
    if (c.kind !== 'differentiation' || !c.expectedPower) return false;
    const base = unwrap(c.expectedPower.base);
    if (!base || (base.t === 'var' && base.name === 'x')) return false;
    return !!linearInX(base);
  },
  detect: function (c) {
    const sp = c.expectedPower;
    const p = sp.exp, k = sp.coef;
    const base = sp.base;
    const lin = linearInX(base);
    const n = p + 1;
    const innerTex = texOf(base);
    const aStr = fmtNum(lin.a);
    const hits = [];
    // missing inner derivative: coefficient should be k, student keeps n instead of a*n
    if (Math.abs(lin.a - 1) > 1e-9) {
      const cand = makeMul(makeNum(k / lin.a), makePow(base, makeNum(p)));
      if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
        hits.push({
          ruleId: 'missing-inner-derivative', confidence: 0.95, candidate: cand,
          title: 'Possible chain rule mistake',
          message: "You've applied the power rule correctly, but you've missed the derivative of the inner function. Since the derivative of " + innerTex + ' is ' + aStr + ', you need to multiply your answer by ' + aStr + '.',
          hint: 'What is the derivative of ' + innerTex + '?',
        });
      }
    }
    // unchanged power: used original power n instead of p
    {
      const cand = makeMul(makeNum(k), makePow(base, makeNum(n)));
      if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
        hits.push({
          ruleId: 'unchanged-power', confidence: 0.95, candidate: cand,
          title: 'Possible chain rule mistake',
          message: "You've multiplied by the derivative of the inner function, but the power should decrease from " + fmtNum(n) + ' to ' + fmtNum(p) + ' when differentiating.',
          hint: 'When you differentiate a power, subtract 1 from the power.',
        });
      }
    }
    // missing power multiplier: kept inner derivative a, forgot factor n
    {
      const cand = makeMul(makeNum(k / n), makePow(base, makeNum(p)));
      if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
        hits.push({
          ruleId: 'missing-power-multiplier', confidence: 0.93, candidate: cand,
          title: 'Possible chain rule mistake',
          message: "You've included the derivative of the inner function and reduced the power, but you've missed the power multiplier. The derivative of " + innerTex + ' to the power ' + fmtNum(n) + ' needs a factor of ' + fmtNum(n) + '.',
          hint: 'Multiply by the original power, ' + fmtNum(n) + ', as well as the inner derivative.',
        });
      }
    }
    return hits;
  },
});

// 3. basic power rule: differentiate x^n
addRule({
  id: 'basic-power-rule',
  applies: function (c) {
    if (c.kind !== 'differentiation' || !c.expectedPower) return false;
    const base = unwrap(c.expectedPower.base);
    return !!base && base.t === 'var' && base.name === 'x' && c.expectedPower.exp > 0;
  },
  detect: function (c) {
    const sp = c.expectedPower;
    const p = sp.exp, k = sp.coef;
    const n = p + 1;
    const hits = [];
    // missing power multiplier, eg x^4 -> x^3
    {
      const cand = makeMul(makeNum(k / n), makePow(sp.base, makeNum(p)));
      if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
        hits.push({
          ruleId: 'missing-power-multiplier', confidence: 0.95, candidate: cand,
          title: 'Possible power rule mistake',
          message: "You've reduced the power correctly, but you've missed the multiplier. Differentiating a power brings the old power down as a factor, so the power " + fmtNum(n) + ' should multiply your term.',
          hint: 'Multiply by the original power, ' + fmtNum(n) + '.',
        });
      }
    }
    // unchanged power, eg x^4 -> 4x^4
    {
      const cand = makeMul(makeNum(k), makePow(sp.base, makeNum(n)));
      if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
        hits.push({
          ruleId: 'unchanged-power', confidence: 0.95, candidate: cand,
          title: 'Possible power rule mistake',
          message: "You've kept the original power. When differentiating a power, the power should decrease from " + fmtNum(n) + ' to ' + fmtNum(p) + '.',
          hint: 'After bringing the power down, subtract 1 from the power.',
        });
      }
    }
    return hits;
  },
});

// 4. differentiation confused with integration
addRule({
  id: 'diff-vs-int',
  applies: function (c) { return c.kind === 'differentiation' && !!c.expectedPower; },
  detect: function (c) {
    const cand = antiderivativeCandidate(c);
    if (!cand) return [];
    if (sameExpr(cand, c.expectedCore) || !sameExpr(cand, c.userCore)) return [];
    return [{
      ruleId: 'confused-differentiation-integration', confidence: 0.93, candidate: cand,
      title: 'Differentiation and integration mixed up',
      message: 'This looks like you integrated instead of differentiating. When you differentiate, the power should decrease by 1, not increase by 1.',
      hint: 'Differentiate: bring the power down, then subtract 1 from the power.',
    }];
  },
});

// 5. basic polynomial integration mistakes
addRule({
  id: 'integration-power',
  applies: function (c) {
    if (c.kind !== 'integration' || !c.expectedPoly || !c.expectedPoly.size) return false;
    if (c.expectedPoly.size > 4) return false;
    let ok = false;
    c.expectedPoly.forEach(function (v, key) { if (mapExponentX(key) !== null) ok = true; });
    return ok;
  },
  detect: function (c) {
    const hits = [];
    const map = c.expectedPoly;
    const terms = [];
    let allX = true;
    map.forEach(function (v, key) {
      const p = mapExponentX(key);
      if (p === null) { allX = false; return; }
      terms.push({ key: key, p: p, coef: v });
    });
    if (!allX || !terms.length) return hits;
    // forgot to divide by the new power: coefficient becomes coef * p
    {
      const candMap = new Map();
      let changed = false;
      terms.forEach(function (t) {
        if (t.p > 0) { candMap.set(t.key, t.coef * t.p); changed = true; }
        else candMap.set(t.key, t.coef);
      });
      if (changed) {
        const cand = polyMapToAst(candMap);
        if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
          const single = terms.length === 1;
          hits.push({
            ruleId: 'forgot-divide-new-power', confidence: 0.94, candidate: cand,
            title: 'Possible integration mistake',
            message: "You've increased the power correctly, but you haven't divided by the new power." + (single ? ' Divide the term by ' + fmtNum(terms[0].p) + '.' : ' Divide each term by its new power.'),
            hint: single ? 'Divide by the new power, ' + fmtNum(terms[0].p) + '.' : 'Divide each term by its new power.',
          });
        }
      }
    }
    // differentiated instead of integrating: coef * p x^(p-1)
    {
      const candMap = new Map();
      let changed = false;
      terms.forEach(function (t) {
        if (t.p > 1) { candMap.set(xPowerKey(t.p - 1), (candMap.get(xPowerKey(t.p - 1)) || 0) + t.coef * t.p); changed = true; }
      });
      if (changed) {
        const cand = polyMapToAst(candMap);
        if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
          hits.push({
            ruleId: 'confused-differentiation-integration', confidence: 0.93, candidate: cand,
            title: 'Differentiation and integration mixed up',
            message: 'This looks like you differentiated instead of integrating. When you integrate, the power should increase by 1, not decrease.',
            hint: 'Integrate: add 1 to the power, then divide by the new power.',
          });
        }
      }
    }
    // forgot to increase the power: keep the coefficient and lower the power by 1
    {
      const candMap = new Map();
      let changed = false, constantCase = false;
      terms.forEach(function (t) {
        if (t.p > 0) { candMap.set(xPowerKey(t.p - 1), t.coef); changed = true; if (t.p === 1) constantCase = true; }
        else candMap.set(t.key, t.coef);
      });
      if (changed) {
        const cand = polyMapToAst(candMap);
        if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
          if (constantCase && terms.length === 1) {
            hits.push({
              ruleId: 'forgot-increase-power', confidence: 0.93, candidate: cand,
              title: 'Possible integration mistake',
              message: 'A constant integrates to constant times x. The power of x should increase from 0 to 1, so the integral is not just a constant.',
              hint: 'Integrating a constant k gives kx + C.',
            });
          } else {
            hits.push({
              ruleId: 'forgot-increase-power', confidence: 0.93, candidate: cand,
              title: 'Possible integration mistake',
              message: 'The power should increase by 1 when integrating. Check that you have added 1 to each power before dividing.',
              hint: 'Add 1 to the power before dividing by the new power.',
            });
          }
        }
      }
    }
    return hits;
  },
});

// 6. expanding brackets
function incompleteExpansionCandidates(origAst) {
  const out = [];
  if (!origAst) return out;
  const I = AC();
  if (!I) return out;
  const root = unwrap(origAst);
  if (!root) return out;
  const sp = splitNumericProduct(root);
  // constant times a sum: c(a + b + ...)
  if (sp.factors.length === 1) {
    const sum = unwrap(sp.factors[0]);
    if (sum && (sum.t === 'add' || sum.t === 'sub' || sum.t === 'neg')) {
      const terms = flattenAdd(sum, 1, []);
      if (terms.length >= 2) {
        // multiply only the first term, leave the rest unchanged
        const first = terms[0];
        const rest = terms.slice(1);
        const firstSigned = makeMul(makeNum(sp.coef), first.node);
        const cand1 = buildSignedSum([{ node: firstSigned, sign: first.sign }].concat(rest));
        out.push({ ast: cand1, factor: sp.coef, kind: 'one-term' });
        // multiply all terms except the first
        const cand2Terms = [{ node: unwrap(first.node), sign: first.sign }].concat(rest.map(function (t) {
          return { node: makeMul(makeNum(sp.coef), t.node), sign: t.sign };
        }));
        out.push({ ast: buildSignedSum(cand2Terms), factor: sp.coef, kind: 'one-term' });
      }
    }
  }
  // two brackets: missing cross terms
  const nonNum = [];
  (function walk(n) {
    n = unwrap(n);
    if (!n) return;
    if (n.t === 'mul') { walk(n.a); walk(n.b); return; }
    nonNum.push(n);
  })(root);
  if (nonNum.length === 2) {
    const A = flattenAdd(nonNum[0], 1, []);
    const B = flattenAdd(nonNum[1], 1, []);
    if (A.length === 2 && B.length === 2) {
      const prod1 = makeMul(A[0].node, B[0].node);
      const prod2 = makeMul(A[1].node, B[1].node);
      const cand = buildSignedSum([{ node: prod1, sign: A[0].sign * B[0].sign }, { node: prod2, sign: A[1].sign * B[1].sign }]);
      out.push({ ast: cand, kind: 'cross' });
    }
  }
  return out;
}
addRule({
  id: 'expand-brackets',
  applies: function (c) { return c.kind === 'expand'; },
  detect: function (c) {
    const hits = [];
    const origCands = incompleteExpansionCandidates(c.origAst);
    for (const oc of origCands) {
      if (!oc.ast || sameExpr(oc.ast, c.expectedCore) || !sameExpr(oc.ast, c.userCore)) continue;
      if (oc.kind === 'cross') {
        hits.push({
          ruleId: 'missing-cross-terms', confidence: 0.94, candidate: oc.ast,
          title: 'Missing cross terms',
          message: "You've multiplied the first and last terms, but the cross terms from multiplying two brackets are missing.",
          hint: 'Multiply every term in the first bracket by every term in the second.',
        });
      } else {
        hits.push({
          ruleId: 'incomplete-expansion', confidence: 0.94, candidate: oc.ast,
          title: 'Incomplete expansion',
          message: "You haven't multiplied every term inside the bracket by the factor outside. Each term inside the bracket needs to be multiplied by " + fmtNum(oc.factor) + '.',
          hint: 'Multiply every term inside the bracket by ' + fmtNum(oc.factor) + '.',
        });
      }
      break; // one clear incomplete pattern is enough
    }
    // sign error: correct polynomial with one term sign flipped
    if (c.expectedPoly && c.expectedPoly.size) {
      if (sameExpr(makeNeg(c.expectedCore), c.userCore)) {
        hits.push({
          ruleId: 'sign-error', confidence: 0.93, candidate: makeNeg(c.expectedCore),
          title: 'Sign or distribution error',
          message: 'Every term has the wrong sign. Check the sign of the factor you multiplied by.',
          hint: 'Check each multiplication carefully, including negative signs.',
        });
      } else {
        for (const key of c.expectedPoly.keys()) {
          const cand = polyMapToAst(negateMapTerm(c.expectedPoly, key));
          if (sameExpr(cand, c.userCore)) {
            hits.push({
              ruleId: 'sign-error', confidence: 0.93, candidate: cand,
              title: 'Sign or distribution error',
              message: "You've got the right sizes, but one sign is wrong. Check the signs when you multiply out the bracket.",
              hint: 'Multiply each term carefully, including the sign of the number outside the bracket.',
            });
            break;
          }
        }
      }
    }
    return hits;
  },
});

// 7. sign slips for differentiation and integration (including trig signs)
addRule({
  id: 'sign-flip',
  applies: function (c) { return c.kind === 'differentiation' || c.kind === 'integration'; },
  detect: function (c) {
    const hits = [];
    const trig = containsTrig(c.expectedCore) || containsTrig(c.origAst);
    // whole answer negated
    if (sameExpr(makeNeg(c.expectedCore), c.userCore) && !sameExpr(c.expectedCore, c.userCore)) {
      if (trig) {
        hits.push({
          ruleId: 'trig-sign', confidence: 0.93, candidate: makeNeg(c.expectedCore),
          title: 'Trigonometric sign slip',
          message: 'Check the sign in your answer. Remember that the derivative of cos x is -sin x, and the derivative of sin x is cos x.',
          hint: 'Check the sign of each trigonometric derivative.',
        });
      } else {
        hits.push({
          ruleId: 'sign-error', confidence: 0.9, candidate: makeNeg(c.expectedCore),
          title: 'Sign slip',
          message: 'The size of your answer looks right, but the sign is wrong. Check the signs in your working.',
          hint: 'Check each subtraction and every negative sign.',
        });
      }
    }
    // one term sign flipped in a polynomial answer
    if (c.expectedPoly && c.expectedPoly.size && c.expectedPoly.size <= 6) {
      for (const key of c.expectedPoly.keys()) {
        const cand = polyMapToAst(negateMapTerm(c.expectedPoly, key));
        if (sameExpr(cand, c.userCore)) {
          if (trig) {
            hits.push({
              ruleId: 'trig-sign', confidence: 0.92, candidate: cand,
              title: 'Trigonometric sign slip',
              message: 'Check the sign of your trigonometric term. Remember the standard derivative signs for sin, cos and tan.',
              hint: 'Check whether any term needs a minus sign.',
            });
          } else {
            hits.push({
              ruleId: 'sign-error', confidence: 0.9, candidate: cand,
              title: 'Sign slip',
              message: 'The sizes look right, but one sign is wrong. Check the signs in your working.',
              hint: 'Check each subtraction and every negative sign.',
            });
          }
          break;
        }
      }
    }
    return hits;
  },
});

// 8. product rule differentiation
addRule({
  id: 'product-rule',
  applies: function (c) {
    if (c.kind !== 'differentiation' || !c.origAst) return false;
    const ops = productOperands(c.origAst);
    return !!ops && ops.type === 'product';
  },
  detect: function (c) {
    const ops = productOperands(c.origAst);
    if (!ops) return [];
    const du = diffAst(ops.u), dv = diffAst(ops.v);
    if (!du || !dv) return [];
    const u = ops.u, v = ops.v, coef = ops.coef;
    const hits = [];
    function addHit(cand, ruleId, confidence, title, message, hint) {
      const ast = simplifyAst(cand);
      if (!ast || sameExpr(ast, c.expectedCore) || !sameExpr(ast, c.userCore)) return;
      hits.push({ ruleId: ruleId, confidence: confidence, candidate: ast, title: title, message: message, hint: hint });
    }
    // product of derivatives: (uv)' wrongly written as u'v'
    addHit(makeMul(makeNum(coef), makeMul(du, dv)), 'product-of-derivatives', 0.95,
      'Possible product rule mistake',
      'This looks like you differentiated each factor and multiplied the results. The derivative of a product is u\'v + uv\', not u\'v\'.',
      'Write u and v for the two factors, then use u\'v + uv\'.');
    // only differentiated the first factor
    addHit(makeMul(makeNum(coef), makeMul(du, v)), 'product-missing-second-term', 0.94,
      'Possible product rule mistake',
      'You differentiated the first factor only. The product rule also needs v times the derivative of the second factor.',
      'Use u\'v + uv\' so both factors are differentiated.');
    // only differentiated the second factor
    addHit(makeMul(makeNum(coef), makeMul(u, dv)), 'product-missing-first-term', 0.94,
      'Possible product rule mistake',
      'You differentiated the second factor only. The product rule also needs the derivative of the first factor times v.',
      'Use u\'v + uv\' so both factors are differentiated.');
    // wrong sign between the two terms
    addHit(makeMul(makeNum(coef), makeSub(makeMul(du, v), makeMul(u, dv))), 'product-sign-error', 0.93,
      'Possible product rule mistake',
      'The product rule adds the two terms. Check the + sign between u\'v and uv\' and the sign of each derivative.',
      'Use u\'v + uv\'. Check any negative signs in u\' and v\'.');
    return hits;
  },
});

// 9. quotient rule differentiation
addRule({
  id: 'quotient-rule',
  applies: function (c) {
    if (c.kind !== 'differentiation' || !c.origAst) return false;
    const ops = productOperands(c.origAst);
    return !!ops && ops.type === 'quotient';
  },
  detect: function (c) {
    const ops = productOperands(c.origAst);
    if (!ops) return [];
    const du = diffAst(ops.u), dv = diffAst(ops.v);
    if (!du || !dv) return [];
    const u = ops.u, v = ops.v;
    const v2 = makePow(v, makeNum(2));
    const hits = [];
    function addHit(cand, ruleId, confidence, title, message, hint) {
      const ast = simplifyAst(cand);
      if (!ast || sameExpr(ast, c.expectedCore) || !sameExpr(ast, c.userCore)) return;
      hits.push({ ruleId: ruleId, confidence: confidence, candidate: ast, title: title, message: message, hint: hint });
    }
    // order/sign error: (u v' - u' v)/v^2
    addHit({ t: 'div', a: makeSub(makeMul(u, dv), makeMul(du, v)), b: v2 }, 'quotient-sign-order-error', 0.95,
      'Possible quotient rule mistake',
      'The quotient rule numerator is u\'v - uv\'. Check the order and the minus sign in the numerator.',
      'Use (u\'v - u v\') / v^2. Subtract the term with u v\'.');
    // plus instead of minus
    addHit({ t: 'div', a: makeAdd(makeMul(du, v), makeMul(u, dv)), b: v2 }, 'quotient-plus-error', 0.94,
      'Possible quotient rule mistake',
      'The quotient rule subtracts the second term: (u\'v - uv\') / v^2. Check the minus sign in the numerator.',
      'Use (u\'v - u v\') / v^2, not a plus sign.');
    // forgot to square the denominator
    addHit({ t: 'div', a: makeSub(makeMul(du, v), makeMul(u, dv)), b: v }, 'quotient-denominator-not-squared', 0.94,
      'Possible quotient rule mistake',
      'The numerator looks right, but the denominator must be squared. Use v^2, not v.',
      'Square the denominator v in the quotient rule.');
    // differentiated numerator and denominator separately
    addHit({ t: 'div', a: du, b: dv }, 'quotient-derivatives-separately', 0.94,
      'Possible quotient rule mistake',
      'This looks like you differentiated the top and bottom separately. For a quotient use (u\'v - uv\') / v^2.',
      'Do not divide u\' by v\'. Write u and v, then use the quotient rule.');
    return hits;
  },
});

// 10. indices laws
addRule({
  id: 'indices-laws',
  applies: function (c) { return c.kind === 'indices'; },
  detect: function (c) {
    const hits = [];
    function addHit(cand, ruleId, confidence, title, message, hint) {
      const ast = simplifyAst(cand);
      if (!ast || sameExpr(ast, c.expectedCore) || !sameExpr(ast, c.userCore)) return;
      hits.push({ ruleId: ruleId, confidence: confidence, candidate: ast, title: title, message: message, hint: hint });
    }
    const root = unwrap(c.origAst);
    if (root) {
      // x^a * x^b -> x^(a+b), not x^(a*b)
      if (root.t === 'mul') {
        const sp = splitNumericProduct(root);
        if (sp.factors.length === 2) {
          const a = xPowerFactor(sp.factors[0]), b = xPowerFactor(sp.factors[1]);
          if (a && b) {
            const exp = a.exp + b.exp, wrong = a.exp * b.exp;
            if (Math.abs(wrong - exp) > 1e-9) {
              addHit(makeXPower(sp.coef, wrong), 'powers-multiply-wrong', 0.95,
                'Indices law mistake',
                'When you multiply powers of the same base, add the indices: ' + fmtNum(a.exp) + ' + ' + fmtNum(b.exp) + ' = ' + fmtNum(exp) + '. Do not multiply the indices.',
                'Use x^a × x^b = x^(a+b).');
            }
          }
        }
      }
      // x^a / x^b -> x^(a-b), not x^(a/b) or x^(b-a)
      if (root.t === 'div') {
        const a = xPowerFactor(root.a), b = xPowerFactor(root.b);
        if (a && b) {
          const coef = a.coef / b.coef;
          const exp = a.exp - b.exp;
          if (Math.abs(b.exp) > 1e-9) {
            const divExp = a.exp / b.exp;
            if (Math.abs(divExp - exp) > 1e-9) {
              addHit(makeXPower(coef, divExp), 'powers-divide-wrong', 0.95,
                'Indices law mistake',
                'When you divide powers of the same base, subtract the indices: ' + fmtNum(a.exp) + ' - ' + fmtNum(b.exp) + ' = ' + fmtNum(exp) + '. Do not divide the indices.',
                'Use x^a ÷ x^b = x^(a-b).');
            }
          }
          if (Math.abs(b.exp - a.exp) > 1e-9 && Math.abs((b.exp - a.exp) - exp) > 1e-9) {
            addHit(makeXPower(coef, b.exp - a.exp), 'powers-divide-wrong-order', 0.94,
              'Indices law mistake',
              'Check the order when subtracting indices. Use the top index minus the bottom index: ' + fmtNum(a.exp) + ' - ' + fmtNum(b.exp) + ' = ' + fmtNum(exp) + '.',
              'Use x^a ÷ x^b = x^(a-b), top index minus bottom index.');
          }
        }
      }
      // (x^a)^b -> x^(a*b), not x^(a+b)
      if (root.t === 'pow') {
        const outer = scaledPower(root);
        const inner = outer ? scaledPower(outer.base) : null;
        const innerBase = inner ? unwrap(inner.base) : null;
        if (outer && inner && innerBase && innerBase.t === 'var' && innerBase.name === 'x') {
          const sumExp = inner.exp + outer.exp;
          const prodExp = inner.exp * outer.exp;
          if (Math.abs(sumExp - prodExp) > 1e-9) {
            addHit(makeXPower(outer.coef, sumExp), 'power-of-power-wrong', 0.95,
              'Indices law mistake',
              'For a power of a power, multiply the indices: ' + fmtNum(inner.exp) + ' × ' + fmtNum(outer.exp) + ' = ' + fmtNum(prodExp) + '. Do not add them.',
              'Use (x^a)^b = x^(ab).');
          }
        }
      }
      // a single negative power: x^-n is not x^n and is not -x^n
      if (root.t === 'pow') {
        const sp = scaledPower(root);
        const base = sp ? unwrap(sp.base) : null;
        if (sp && base && base.t === 'var' && base.name === 'x' && sp.exp < 0) {
          const pos = makeXPower(sp.coef, -sp.exp);
          const negPos = makeNeg(pos);
          if (sameExpr(negPos, c.userCore)) {
            addHit(negPos, 'negative-index-sign', 0.95,
              'Indices law mistake',
              'A negative index means reciprocal, not a negative number. x^(-n) equals 1/x^n, not -x^n.',
              'Rewrite x^(-n) as 1 / x^n.');
          } else if (sameExpr(pos, c.userCore)) {
            addHit(pos, 'negative-index-sign', 0.95,
              'Indices law mistake',
              'Check the sign of the index. A negative index means reciprocal: x^(-n) = 1/x^n, not x^n.',
              'Rewrite x^(-n) as 1 / x^n.');
          }
        }
      }
    }
    // check power-based sign and fractional-index slips from the expected answer
    const ep = c.expectedPower;
    const epBase = ep ? unwrap(ep.base) : null;
    const structuralHit = hits.some(function (h) { return h.candidate && sameExpr(h.candidate, c.userCore); });
    if (!structuralHit && ep && epBase && epBase.t === 'var' && epBase.name === 'x') {
      if (ep.exp < 0) {
        const pos = makeXPower(ep.coef, -ep.exp);
        const negPos = makeNeg(pos);
        if (sameExpr(negPos, c.userCore)) {
          hits.push({ ruleId: 'negative-index-sign', confidence: 0.94, candidate: negPos, title: 'Indices law mistake',
            message: 'A negative index means reciprocal, not a negative number. x^(-n) equals 1/x^n, not -x^n.',
            hint: 'Rewrite x^(-n) as 1 / x^n.' });
        } else if (sameExpr(pos, c.userCore)) {
          hits.push({ ruleId: 'negative-index-sign', confidence: 0.94, candidate: pos, title: 'Indices law mistake',
            message: 'Check the sign of the index. A negative index means reciprocal: x^(-n) = 1/x^n, not x^n.',
            hint: 'Rewrite x^(-n) as 1 / x^n.' });
        }
      } else if (ep.exp > 0) {
        const negPower = makeXPower(ep.coef, -ep.exp);
        if (sameExpr(negPower, c.userCore)) {
          hits.push({ ruleId: 'negative-index-sign', confidence: 0.94, candidate: negPower, title: 'Indices law mistake',
            message: 'Check the sign of the index. A positive index should not gain a minus sign.',
            hint: 'Check the sign of the index in your answer.' });
        }
        const isFrac = Math.abs(ep.exp - Math.round(ep.exp)) > 1e-9;
        if (isFrac && Math.abs(ep.exp) > 1e-9) {
          const swapped = makeXPower(ep.coef, 1 / ep.exp);
          if (Math.abs(1 / ep.exp - ep.exp) > 1e-9) {
            addHit(swapped, 'fractional-index-swap', 0.94,
              'Indices law mistake',
              'Check the fractional index. The denominator gives the root and the numerator gives the power. Do not swap the top and bottom of the fraction.',
              'Use x^(m/n) = (nth root of x)^m. Keep the same top and bottom in the fraction.');
          }
        }
      }
    }
    return hits;
  },
});

// ---- universal rule: works for expressions, equations, relations, tuples and lists
function nameForPosition(i, ctx) {
  const prompt = String(ctx.q && ctx.q.prompt || '');
  const tid = String(ctx.q && ctx.q.topicId || '');
  if (/vector|component/.test(prompt) || /^vectors/.test(tid)) {
    return (['x-component', 'y-component', 'z-component'][i]) || ('component ' + (i + 1));
  }
  if (/coordinate|point|vertex|centre|center|intersection|turning/.test(prompt)) {
    return (['first coordinate', 'second coordinate', 'third coordinate'][i]) || ('coordinate ' + (i + 1));
  }
  return (['first value', 'second value', 'third value'][i]) || ('value ' + (i + 1));
}
function tupleNums(items) {
  const out = [];
  for (const it of items) {
    if (!it || !it.ast) return null;
    const v = constOfAst(it.ast);
    if (v === null) return null;
    out.push(v);
  }
  return out;
}
function sameNumberMultiset(a, b) {
  if (a.length !== b.length) return false;
  const sa = a.slice().sort(function (x, y) { return x - y; });
  const sb = b.slice().sort(function (x, y) { return x - y; });
  for (let i = 0; i < sa.length; i++) if (!relClose(sa[i], sb[i], 0.002)) return false;
  return true;
}
function userConst(uv, expectedKind) {
  if (!uv) return null;
  if (uv.kind === 'expr' && uv.ast) return constOfAst(uv.ast);
  if (uv.kind === 'equation' && expectedKind === 'expr' && uv.rhs && uv.rhs.ast) return constOfAst(uv.rhs.ast);
  return null;
}

addRule({
  id: 'topic-tailored',
  applies: function () { return true; },
  detect: function (c) {
    const hits = [];
    const pack = c.topicPack;
    const hintText = packFocus(c) + ' ' + packHint(c);
    const expNum = c.exprMode ? constOfAst(c.expectedCore) : null;
    const usrNum = c.exprMode ? constOfAst(c.userCore) : null;
    const numericPair = expNum !== null && usrNum !== null;

    // single expressions: one flipped sign term, or a scaled copy of the answer
    if (c.exprMode && !numericPair && c.expectedCore && c.userCore && !sameExpr(c.userCore, c.expectedCore)) {
      const terms = flattenAdd(c.expectedCore, 1, []);
      if (terms.length > 1 && terms.length <= 8) {
        for (let i = 0; i < terms.length; i++) {
          const mod = terms.map(function (t) { return { node: t.node, sign: t.sign }; });
          mod[i].sign = -mod[i].sign;
          const cand = buildSignedSum(mod);
          if (!sameExpr(cand, c.expectedCore) && sameExpr(cand, c.userCore)) {
            hits.push({
              ruleId: 'sign-error', confidence: 0.9, candidate: cand,
              title: 'Sign slip',
              message: withWhat(c, '') + ', the sizes of the terms look right, but one sign is wrong. Check how you expanded, subtracted or moved terms.',
              hint: hintText,
            });
          }
        }
      }
      const scales = [-1, 2, 0.5, 4, 0.25, Math.PI, 1 / Math.PI, Math.LN10, 1 / Math.LN10, 10, 0.1, 100, 0.01];
      for (const k of scales) {
        const cand = simplifyAst(makeMul(makeNum(k), c.expectedCore));
        if (sameExpr(cand, c.userCore) && !sameExpr(cand, c.expectedCore)) {
          const rh = ratioHit(k, c, '');
          if (rh) { rh.candidate = cand; rh.confidence = 0.88; hits.push(rh); }
        }
      }
    }

    // equations: compare the ratio of the two sides' difference, then check one flipped term
    if (c.singleField && c.expVal && c.expVal.kind === 'equation' && c.userParsed && c.userParsed.kind === 'equation') {
      const ratio = equationRatio(c.expVal, c.userParsed);
      if (ratio !== null && !relClose(ratio, 1, 0.02)) {
        const rh = ratioHit(ratio, c, 'equation');
        if (rh) { rh.confidence = 0.84; hits.push(rh); }
      }
      const eDiff = simplifyAst(makeSub(c.expVal.lhs.ast, c.expVal.rhs.ast));
      const uDiff = simplifyAst(makeSub(c.userParsed.lhs.ast, c.userParsed.rhs.ast));
      if (!sameExpr(uDiff, eDiff)) {
        const eTerms = flattenAdd(eDiff, 1, []);
        if (eTerms.length > 1 && eTerms.length <= 8) {
          for (let i = 0; i < eTerms.length; i++) {
            const mod = eTerms.map(function (t) { return { node: t.node, sign: t.sign }; });
            mod[i].sign = -mod[i].sign;
            const cand = buildSignedSum(mod);
            if (!sameExpr(cand, eDiff) && sameExpr(cand, uDiff)) {
              hits.push({
                ruleId: 'sign-error', confidence: 0.88, candidate: cand, valueShape: true,
                title: 'Sign slip',
                message: withWhat(c, 'equation') + ', the terms look right, but one sign is wrong. Check how you moved terms across the equals sign or expanded a bracket.',
                hint: hintText,
              });
            }
          }
        }
      }
    }

    // relations: did the student describe the opposite region?
    if (c.singleField && c.expVal && c.expVal.kind === 'relation' && c.userParsed && c.userParsed.kind === 'relation') {
      if (relationOpposite(c.expVal, c.userParsed)) {
        hits.push({
          ruleId: 'inequality-opposite-region', confidence: 0.9,
          title: 'Check the inequality direction',
          message: withWhat(c, '') + ', your inequality describes the opposite region from the correct answer. Check whether a sign reversed when you rearranged or divided by a negative number.',
          hint: hintText,
        });
      }
    }

    // coordinate pairs / vectors given as a tuple
    if (c.singleField && c.expVal && c.expVal.kind === 'tuple' && c.userParsed && c.userParsed.kind === 'tuple') {
      const ei = c.expVal.items || [], ui = c.userParsed.items || [];
      if (ei.length === ui.length && ei.length > 0) {
        const en = tupleNums(ei), un = tupleNums(ui);
        if (en && un) {
          if (sameNumberMultiset(en, un) && en.some(function (v, i) { return !relClose(v, un[i], 0.002); })) {
            hits.push({
              ruleId: 'order-error', confidence: 0.9,
              title: 'Check the order',
              message: withWhat(c, '') + ', the numbers are right but they are in the wrong order. Check which value belongs in each position.',
              hint: hintText,
            });
          } else {
            for (let i = 0; i < en.length; i++) {
              if (relClose(en[i], un[i], 0.002)) continue;
              const vh = numericValueHits(en[i], un[i], c, nameForPosition(i, c));
              for (const h of vh) { h.confidence = Math.min(h.confidence, 0.86); hits.push(h); }
            }
          }
        }
      }
    }

    // single numeric expression: compare the value shape (including ambiguous shapes)
    if (c.exprMode && numericPair) {
      const vh = numericValueHits(expNum, usrNum, c, '');
      for (const h of vh) {
        if (h.ruleId !== 'ambiguous-value-shape') h.confidence = Math.min(h.confidence, 0.86);
        hits.push(h);
      }
    }

    // multiple values in one field: sets, ordered lists and labeled solution lists
    if ((c.mode !== 'single' || c.expectedValues.length > 1) && c.userParsedList.length) {
      const expectedKind = c.expVal.kind;
      const expVals = c.expectedValues.map(resolveAlternative).filter(Boolean);
      if (expectedKind === 'tuple') {
        const expTuples = expVals.filter(function (v) { return v && v.kind === 'tuple'; });
        const userTuples = c.userParsedList.filter(function (uv) { return uv.kind === 'tuple'; });
        if (expTuples.length && userTuples.length === c.userParsedList.length) {
          const et = expTuples.map(function (t) { return tupleNums(t.items || []); });
          const ut = userTuples.map(function (t) { return tupleNums(t.items || []); });
          if (et.every(Boolean) && ut.every(Boolean)) {
            function tupleSame(a, b) {
              if (a.length !== b.length) return false;
              for (let k = 0; k < a.length; k++) if (!relClose(a[k], b[k], 0.002)) return false;
              return true;
            }
            function swapHits(e, u, what) {
              const out = [];
              if (sameNumberMultiset(e, u) && e.some(function (v, k) { return !relClose(v, u[k], 0.002); })) {
                out.push({
                  ruleId: 'order-error', confidence: 0.9,
                  title: 'Check the order',
                  message: withWhat(c, what) + ', the numbers are right but they are in the wrong order. Check which value belongs in each position.',
                  hint: hintText,
                });
                return out;
              }
              for (let k = 0; k < Math.min(e.length, u.length); k++) {
                if (relClose(e[k], u[k], 0.002)) continue;
                const vh = numericValueHits(e[k], u[k], c, nameForPosition(k, c));
                for (const h of vh) { h.confidence = Math.min(h.confidence, 0.86); out.push(h); }
              }
              return out;
            }
            if (c.mode === 'ordered' && et.length === ut.length) {
              for (let i = 0; i < et.length; i++) {
                if (tupleSame(et[i], ut[i])) continue;
                const vh = swapHits(et[i], ut[i], 'value ' + (i + 1));
                for (const h of vh) hits.push(h);
              }
            } else {
              const used = new Array(ut.length).fill(false);
              const leftE = [];
              for (let i = 0; i < et.length; i++) {
                let found = -1;
                for (let j = 0; j < ut.length; j++) {
                  if (!used[j] && tupleSame(et[i], ut[j])) { found = j; break; }
                }
                if (found >= 0) used[found] = true; else leftE.push(et[i]);
              }
              const leftU = [];
              for (let j = 0; j < ut.length; j++) if (!used[j]) leftU.push(ut[j]);
              if (leftE.length === 1 && leftU.length === 1) {
                const vh = swapHits(leftE[0], leftU[0], '');
                for (const h of vh) hits.push(h);
              } else if (leftU.length > leftE.length && leftE.length === 0) {
                hits.push({
                  ruleId: 'extra-value', confidence: 0.86,
                  title: 'Check the number of values',
                  message: withWhat(c, '') + ', you gave more values than the question needs. Check whether every value satisfies the question and the range.',
                  hint: hintText,
                });
              } else if (leftE.length > leftU.length && leftU.length === 0) {
                hits.push({
                  ruleId: 'missing-value', confidence: 0.86,
                  title: 'Check for missing values',
                  message: withWhat(c, '') + ', you gave fewer values than expected. Check whether there is another solution in the range.',
                  hint: hintText,
                });
              }
            }
          }
        }
      } else if (expectedKind === 'expr') {
        const en = quiredNumbers(expVals);
        const un = c.userParsedList.map(function (uv) { return userConst(uv, 'expr'); });
        const allUserNumeric = un.every(function (v) { return v !== null; });
        if (en && allUserNumeric && un.length) {
          // ordered list: compare position by position
          if (c.mode === 'ordered' && en.length === un.length && en.some(function (v, i) { return !relClose(v, un[i], 0.002); })) {
            if (sameNumberMultiset(en, un)) {
              hits.push({
                ruleId: 'order-error', confidence: 0.9,
                title: 'Check the order',
                message: withWhat(c, '') + ', the values are right but in the wrong order. Check the order the question asks for.',
                hint: hintText,
              });
            } else {
              for (let i = 0; i < en.length; i++) {
                if (relClose(en[i], un[i], 0.002)) continue;
                const vh = numericValueHits(en[i], un[i], c, nameForPosition(i, c));
                for (const h of vh) { h.confidence = Math.min(h.confidence, 0.86); hits.push(h); }
              }
            }
          } else if (un.length > en.length) {
            hits.push({
              ruleId: 'extra-value', confidence: 0.86,
              title: 'Check the number of values',
              message: withWhat(c, '') + ', you gave more values than the question needs. Check whether every value satisfies the question and the range.',
              hint: hintText,
            });
          } else if (un.length < en.length && c.mode === 'set') {
            hits.push({
              ruleId: 'missing-value', confidence: 0.86,
              title: 'Check for missing values',
              message: withWhat(c, '') + ', you gave fewer values than expected. Check whether there is another solution in the range.',
              hint: hintText,
            });
          } else if (c.mode === 'set' || c.mode === 'ordered') {
            // match exact values, then inspect the one leftover pair
            const used = new Array(un.length).fill(false);
            const leftE = [];
            for (const ev of en) {
              let found = -1;
              for (let j = 0; j < un.length; j++) {
                if (!used[j] && relClose(ev, un[j], 0.002)) { found = j; break; }
              }
              if (found >= 0) used[found] = true; else leftE.push(ev);
            }
            const leftU = [];
            for (let j = 0; j < un.length; j++) if (!used[j]) leftU.push(un[j]);
            if (leftE.length === 1 && leftU.length === 1) {
              const vh = numericValueHits(leftE[0], leftU[0], c, '');
              for (const h of vh) { h.confidence = Math.min(h.confidence, 0.86); hits.push(h); }
            }
          }
        }
      }
    }
    return hits;
  },
});
function quiredNumbers(values) {
  const out = [];
  for (const v of values) {
    if (!v || v.kind !== 'expr' || !v.ast) return null;
    const n = constOfAst(v.ast);
    if (n === null) return null;
    out.push(n);
  }
  return out.length ? out : null;
}

// ---- rule descriptions used in question metadata -------------------------
const RULE_DESCRIPTIONS = {
  'missing-inner-derivative': 'Forgot to multiply by the derivative of the inner function.',
  'missing-power-multiplier': 'Forgot to multiply by the original power.',
  'unchanged-power': 'Did not reduce the power by one when differentiating.',
  'unnecessary-integration-constant': 'Added +C to a differentiation answer.',
  'missing-integration-constant': 'Forgot the constant of integration +C.',
  'forgot-divide-new-power': 'Forgot to divide by the new power when integrating.',
  'forgot-increase-power': 'Forgot to increase the power by one when integrating.',
  'confused-differentiation-integration': 'Mixed up differentiation and integration.',
  'incomplete-expansion': 'Did not multiply every term inside the bracket.',
  'missing-cross-terms': 'Missed the cross terms when expanding two brackets.',
  'sign-error': 'Made a sign or distribution error.',
  'trig-sign': 'Missed a negative sign in a trigonometric derivative.',
  'product-of-derivatives': 'Used u\'v\' instead of u\'v + uv\' for a product.',
  'product-missing-second-term': 'Differentiated only the first factor in a product.',
  'product-missing-first-term': 'Differentiated only the second factor in a product.',
  'product-sign-error': 'Used the wrong sign between the product rule terms.',
  'quotient-sign-order-error': 'Used the wrong order or sign in the quotient rule numerator.',
  'quotient-plus-error': 'Added the quotient rule terms instead of subtracting.',
  'quotient-denominator-not-squared': 'Forgot to square the denominator in the quotient rule.',
  'quotient-derivatives-separately': 'Differentiated the numerator and denominator separately.',
  'powers-multiply-wrong': 'Multiplied indices instead of adding them when multiplying powers.',
  'powers-divide-wrong': 'Divided indices instead of subtracting them when dividing powers.',
  'powers-divide-wrong-order': 'Subtracted indices in the wrong order.',
  'power-of-power-wrong': 'Added indices instead of multiplying them for a power of a power.',
  'negative-index-sign': 'Treated a negative index as a positive power or a negative number.',
  'fractional-index-swap': 'Swapped the numerator and denominator of a fractional index.',
  'factor-two-error': 'Missing or extra factor of 2 or 1/2.',
  'factor-four-error': 'Missing or extra factor of 4 or 1/4.',
  'factor-ten-error': 'Missing or extra factor of 10.',
  'reciprocal-error': 'Used the reciprocal or divided in the wrong order.',
  'power-error': 'Squared or square-rooted too early or too late.',
  'pi-factor-error': 'Missing or extra factor of pi.',
  'angle-unit-error': 'Mixed degrees and radians.',
  'percentage-error': 'Forgot to convert a percentage to a decimal or back.',
  'complement-probability': 'Found the complement probability instead.',
  'log-base-error': 'Used log base 10 instead of ln, or the reverse.',
  'order-error': 'Values or coordinates are in the wrong order.',
  'extra-value': 'Included more values than the question needs.',
  'missing-value': 'Missed a solution or part of the answer.',
  'inequality-opposite-region': 'Described the opposite region of the inequality.',
  'ambiguous-value-shape': 'Matches more than one simple value slip, so check the size and power.',
};

// ---- question metadata ---------------------------------------------------
const metaCache = new WeakMap();
function describeQuestion(q) {
  if (!q || typeof q !== 'object') return null;
  if (metaCache.has(q)) return metaCache.get(q);
  const kind = questionKind(q);
  let raw = '';
  if (q.legacy) raw = ((q.sol || [])[0] || {}).finTex || '';
  raw = raw || q.answerTex || '';
  let subtopic = kind;
  const ruleIds = [];
  if (kind === 'differentiation') {
    const I = AC();
    let ast = null;
    if (I && raw) { try { ast = I.parseExprText(raw); } catch (e) { ast = null; } }
    const sp = ast ? scaledPower(ast) : null;
    if (sp) {
      const base = unwrap(sp.base);
      if (base && base.t === 'var' && base.name === 'x') {
        subtopic = 'power-rule';
        ruleIds.push('missing-power-multiplier', 'unchanged-power');
      } else if (linearInX(base)) {
        subtopic = 'chain-rule';
        ruleIds.push('missing-inner-derivative', 'missing-power-multiplier', 'unchanged-power');
      } else {
        subtopic = 'differentiation-rules';
      }
    } else {
      subtopic = 'differentiation-rules';
    }
    const orig = extractQuestionExpr(q);
    const ops = orig ? productOperands(orig) : null;
    if (ops && ops.type === 'product') {
      subtopic = 'product-rule';
      ruleIds.push('product-of-derivatives', 'product-missing-second-term', 'product-missing-first-term', 'product-sign-error');
    } else if (ops && ops.type === 'quotient') {
      subtopic = 'quotient-rule';
      ruleIds.push('quotient-sign-order-error', 'quotient-plus-error', 'quotient-denominator-not-squared', 'quotient-derivatives-separately');
    }
    ruleIds.push('unnecessary-integration-constant', 'confused-differentiation-integration', 'sign-error', 'trig-sign');
  } else if (kind === 'integration') {
    subtopic = 'power-rule';
    ruleIds.push('missing-integration-constant', 'forgot-divide-new-power', 'forgot-increase-power', 'confused-differentiation-integration', 'sign-error');
  } else if (kind === 'expand') {
    subtopic = 'expanding-brackets';
    ruleIds.push('incomplete-expansion', 'missing-cross-terms', 'sign-error');
  } else if (kind === 'indices') {
    subtopic = 'indices-laws';
    ruleIds.push('powers-multiply-wrong', 'powers-divide-wrong', 'powers-divide-wrong-order', 'power-of-power-wrong', 'negative-index-sign', 'fractional-index-swap');
  }
  const pack = topicPack(q);
  const genericRules = ['sign-error', 'factor-two-error', 'factor-four-error', 'reciprocal-error', 'power-error', 'pi-factor-error', 'angle-unit-error', 'percentage-error', 'complement-probability', 'factor-ten-error', 'log-base-error', 'order-error', 'extra-value', 'missing-value', 'inequality-opposite-region'];
  const allRules = ruleIds.concat(genericRules);
  const meta = {
    topic: q.topicId || '',
    topicLabel: pack ? pack.label : (q.topicName || ''),
    subtopic: subtopic,
    focus: pack ? pack.focus : '',
    hint: pack ? pack.hint : '',
    kind: kind,
    correctAnswer: raw,
    feedbackRules: allRules.filter(function (id, i) { return allRules.indexOf(id) === i; }).map(function (id) {
      return { id: id, description: RULE_DESCRIPTIONS[id] || '' };
    }),
  };
  metaCache.set(q, meta);
  return meta;
}

// ---- combine candidate hits ----------------------------------------------
function genericLow(ctx) {
  if (!ctx.kind) return null;
  if (ctx.kind === 'differentiation' || ctx.kind === 'integration') {
    const I = AC();
    let vars = null;
    try { vars = I ? I.collectVars(ctx.expectedCore) : null; } catch (e) { vars = null; }
    if (vars && vars.size === 0) return null;
  }
  const sp = ctx.expectedPower;
  let chain = false;
  if (ctx.kind === 'differentiation' && sp) {
    const base = unwrap(sp.base);
    chain = !!base && !(base.t === 'var' && base.name === 'x') && !!linearInX(base);
  }
  if (ctx.kind === 'differentiation') {
    return {
      ruleId: null, confidence: 0.25, title: 'Not quite yet',
      message: chain ? "That's not quite right, but I could not identify one specific mistake. Try checking how you applied the chain rule." : "That's not quite right, but I could not identify one specific mistake. Try checking how you applied the rule.",
      hint: chain ? 'Check whether the inside function also needs to be differentiated.' : 'Check the power rule and the multiplier in each term.',
    };
  }
  if (ctx.kind === 'integration') {
    return {
      ruleId: null, confidence: 0.25, title: 'Not quite yet',
      message: "That's not quite right, but I could not identify one specific mistake. Check each term, the powers and the constant + C.",
      hint: 'Add 1 to each power, divide by the new power, and add + C.',
    };
  }
  if (ctx.kind === 'indices') {
    const ep = ctx.expectedPower;
    const base = ep ? unwrap(ep.base) : null;
    if (!ep || !base || base.t !== 'var' || base.name !== 'x') return null;
    return {
      ruleId: null, confidence: 0.25, title: 'Not quite yet',
      message: "That's not quite right, but I could not identify one specific index law mistake. Check the laws of indices and the sign of each index.",
      hint: 'For powers of the same base: add indices when multiplying, subtract when dividing, and multiply for a power of a power.',
    };
  }
  return {
    ruleId: null, confidence: 0.25, title: 'Not quite yet',
    message: "That's not quite right, but I could not identify one specific mistake. Multiply out each bracket carefully and collect like terms.",
    hint: 'Multiply every term in the first bracket by every term in the second, then collect like terms.',
  };
}

function tailoredFallback(ctx) {
  if (!ctx.topicPack) return null;
  const pack = ctx.topicPack;
  return {
    ruleId: null,
    confidence: 0.3,
    title: pack.label + ' check',
    message: 'In ' + pack.label + ': that answer does not match yet. ' + pack.focus,
    hint: pack.hint,
  };
}
function analyzeSelfMarked(q) {
  const pack = topicPack(q);
  if (!pack) return null;
  return {
    ruleId: null,
    confidence: 0.25,
    title: pack.label + ' check',
    message: pack.focus,
    hint: pack.hint,
  };
}
function analyze(q, spec, results, values) {
  try {
    const ctx = buildContext(q, spec, results, values);
    if (!ctx) return null;
    if (ctx.unreadable) {
      return {
        ruleId: 'unreadable', confidence: 0.45, title: 'Check the notation',
        message: 'That answer could not be read as a single mathematical expression.',
        hint: 'Check brackets and operators. Use * for multiplication, ^ for powers and / for fractions.',
      };
    }
    const hits = [];
    for (const rule of RULES) {
      if (!rule.applies(ctx)) continue;
      let res = null;
      try { res = rule.detect(ctx); } catch (e) { res = null; }
      if (!res) continue;
      if (Array.isArray(res)) Array.prototype.push.apply(hits, res);
      else hits.push(res);
    }
    if (!hits.length) {
      // If only an equal core matched (and no constant rule applied), do not guess.
      if (ctx.exprMode && sameExpr(ctx.userCore, ctx.expectedCore)) return null;
      let fb = genericLow(ctx);
      if (fb && ctx.topicPack) {
        fb.message = 'In ' + ctx.topicPack.label + ': ' + fb.message;
        fb.hint = fb.hint + ' ' + ctx.topicPack.hint;
      }
      return fb || tailoredFallback(ctx);
    }
    hits.sort(function (a, b) { return b.confidence - a.confidence; });
    const top = hits[0];
    // If two different specific mistakes describe the same wrong expression, do not guess.
    const genericIds = { 'sign-error': true, 'trig-sign': true, 'ambiguous-coefficient': true, 'unreadable': true };
    for (let i = 1; i < hits.length; i++) {
      const h = hits[i];
      if (h.confidence < 0.8) continue;
      if (genericIds[h.ruleId] || genericIds[top.ruleId]) continue;
      if (h.valueShape || top.valueShape) continue;
      if (top.candidate && h.candidate && top.ruleId !== h.ruleId && sameExpr(top.candidate, h.candidate)) {
        const ops = ctx.origAst ? productOperands(ctx.origAst) : null;
        if (ops && ops.type === 'product') {
          return {
            ruleId: 'ambiguous-coefficient', confidence: 0.65,
            title: 'Possible product rule mistake',
            message: 'Your answer matches more than one common product rule slip. It may come from differentiating each factor separately or from missing one of the two terms. Check both.',
            hint: "Use u'v + uv', with both terms present.",
          };
        }
        if (ops && ops.type === 'quotient') {
          return {
            ruleId: 'ambiguous-coefficient', confidence: 0.65,
            title: 'Possible quotient rule mistake',
            message: 'Your answer matches more than one common quotient rule slip. Check the numerator order, the signs and the squared denominator.',
            hint: "Use (u'v - uv') / v^2 and check each sign.",
          };
        }
        const chain = ctx.kind === 'differentiation';
        return {
          ruleId: 'ambiguous-coefficient', confidence: 0.65,
          title: chain ? 'Possible chain rule mistake' : 'Possible rule mistake',
          message: chain ? 'Your coefficient is missing a factor. It may be the power multiplier or the derivative of the inner function. Check both.' : 'Your coefficient looks off. Check both the power multiplier and the sign or inner derivative.',
          hint: chain ? 'The chain rule needs a factor for the power and a factor for the derivative of the inside function.' : 'Check every factor in the rule you used.',
        };
      }
    }
    return {
      ruleId: top.ruleId || null,
      confidence: top.confidence,
      title: top.title,
      message: top.message,
      hint: top.hint,
    };
  } catch (e) {
    return null;
  }
}

MC.MistakeDetector = {
  analyze: analyze,
  analyzeSelfMarked: analyzeSelfMarked,
  topicPack: topicPack,
  describeQuestion: describeQuestion,
  rules: RULES,
  kindOf: questionKind,
  _internal: {
    sameExpr: sameExpr,
    stripConstantC: stripConstantC,
    scaledPower: scaledPower,
    linearInX: linearInX,
    diffAst: diffAst,
    productOperands: productOperands,
    simplifyAst: simplifyAst,
  },
};

})(typeof window !== 'undefined' ? window : globalThis);
