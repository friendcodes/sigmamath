/* smart answer checking and live math preview for sigmamath */
(function (root) {
'use strict';
const MC = root.MC = root.MC || {};

// ---- small text helpers -------------------------------------------------
function readGroup(s, i) {
  if (s[i] !== '{') return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return { content: s.slice(i + 1, j), end: j + 1 }; }
  }
  return null;
}
function readArg(s, i) {
  while (/\s/.test(s[i] || '')) i++;
  if (s[i] === '{') return readGroup(s, i);
  if (s[i] === '\\') {
    const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i));
    if (m) return { content: m[0], end: i + m[0].length };
  }
  if (i < s.length) return { content: s[i], end: i + 1 };
  return null;
}
function stripTextBlocks(s) {
  const cmds = ['text', 'mathrm', 'mathit', 'textbf', 'mbox'];
  let out = '', i = 0;
  while (i < s.length) {
    if (s[i] === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m && cmds.indexOf(m[1]) >= 0) {
        let j = i + m[0].length;
        while (/\s/.test(s[j] || '')) j++;
        const g = readGroup(s, j);
        if (g) { out += ' '; i = g.end; continue; }
      }
    }
    out += s[i]; i++;
  }
  return out;
}

// ---- latex / typed text to expression string ---------------------------
const GREEK = {
  pi: 'pi', theta: 'theta', alpha: 'alpha', beta: 'beta', gamma: 'gamma', delta: 'delta',
  mu: 'mu', sigma: 'sigma', lambda: 'lambda', omega: 'omega', phi: 'phi', rho: 'rho',
  epsilon: 'epsilon', tau: 'tau',
};
const LATEX_FUNCS = ['arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'cosec', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'exp', 'sqrt', 'ln', 'log'];
function expandFrac(s) {
  for (let guard = 0; guard < 80; guard++) {
    const m = /\\[dt]?frac(?![a-zA-Z])/.exec(s);
    if (!m) break;
    const idx = m.index;
    let i = idx + m[0].length;
    const a = readArg(s, i);
    if (!a) { s = s.slice(0, idx) + ' ' + s.slice(i); continue; }
    const b = readArg(s, a.end);
    if (!b) { s = s.slice(0, idx) + ' ' + s.slice(a.end); continue; }
    s = s.slice(0, idx) + '((' + a.content + ')/(' + b.content + '))' + s.slice(b.end);
  }
  return s;
}
function expandSqrt(s) {
  for (let guard = 0; guard < 80; guard++) {
    const idx = s.indexOf('\\sqrt');
    if (idx < 0) break;
    let i = idx + 5;
    while (/\s/.test(s[i] || '')) i++;
    let opt = null;
    if (s[i] === '[') {
      const close = s.indexOf(']', i);
      if (close > i) { opt = s.slice(i + 1, close); i = close + 1; }
    }
    const a = readArg(s, i);
    if (!a) { s = s.slice(0, idx) + ' ' + s.slice(i); continue; }
    const rep = opt ? '((' + a.content + ')^(1/(' + opt + ')))' : 'sqrt(' + a.content + ')';
    s = s.slice(0, idx) + rep + s.slice(a.end);
  }
  return s;
}
function readParenGroup(s, i) {
  if (s[i] !== '(') return null;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth === 0) return { content: s.slice(i + 1, j), end: j + 1 }; }
  }
  return null;
}
function expandLogBase(s) {
  for (let guard = 0; guard < 40; guard++) {
    const m = /\\log\s*_\s*/.exec(s);
    if (!m) break;
    const idx = m.index;
    let i = idx + m[0].length;
    const baseG = readArg(s, i);
    if (!baseG) break;
    i = baseG.end;
    while (/\s/.test(s[i] || '')) i++;
    let arg = null;
    if (s[i] === '(') arg = readParenGroup(s, i);
    else if (s[i] === '{') arg = readGroup(s, i);
    else arg = readArg(s, i);
    if (!arg) { s = s.slice(0, idx) + ' log ' + s.slice(i); continue; }
    const rep = '(ln(' + arg.content + ')/ln(' + baseG.content + '))';
    s = s.slice(0, idx) + rep + s.slice(arg.end);
  }
  return s;
}
function texToExpr(tex) {
  let s = String(tex === undefined || tex === null ? '' : tex);
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\[,;:! ]/g, ' ');
  s = s.replace(/\\(?:qquad|quad|displaystyle|textstyle|limits|nolimits)/g, ' ');
  s = s.replace(/\\(?:big|Big|bigg|Bigg)[lr]?/g, '');
  s = s.replace(/\\lvert|\\rvert/g, '|');
  s = s.replace(/\\operatorname\s*\{([^{}]*)\}/g, function (m, g) {
    const t = g.trim().toLowerCase();
    if (t === 'cosec' || t === 'sec' || t === 'cot' || t === 'sin' || t === 'cos' || t === 'tan' || t === 'ln' || t === 'log' || t === 'exp') return ' ' + t + ' ';
    return ' ';
  });
  s = s.replace(/\\mathbf\s*\{([^{}]*)\}/g, ' $1 ');
  s = s.replace(/\\bar\s*\{([^{}]*)\}/g, ' $1bar ');
  s = s.replace(/\\hat\s*\{([^{}]*)\}/g, ' $1hat ');
  s = stripTextBlocks(s);
  s = s.replace(/\\[dt]?frac(?![a-zA-Z])/g, '\\frac');
  s = expandFrac(s);
  s = expandSqrt(s);
  s = expandLogBase(s);
  s = s.replace(/\\times|\\cdot|\\ast/g, ' * ').replace(/\\div/g, ' / ');
  s = s.replace(/\\le(?:q)?(?![a-zA-Z])/g, ' <= ').replace(/\\ge(?:q)?(?![a-zA-Z])/g, ' >= ');
  s = s.replace(/\\ne(?:q)?(?![a-zA-Z])/g, ' != ');
  s = s.replace(/\\approx|\\simeq/g, ' = ');
  s = s.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ/g, ' ');
  s = s.replace(/\\circ/g, ' ');
  let out = '', i = 0;
  while (i < s.length) {
    if (s[i] === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m) {
        const cmd = m[1];
        if (GREEK[cmd]) { out += ' ' + GREEK[cmd] + ' '; i += m[0].length; continue; }
        if (ctxHas(LATEX_FUNCS, cmd)) { out += ' ' + cmd + ' '; i += m[0].length; continue; }
        if (cmd === 'arcsin' || cmd === 'arccos' || cmd === 'arctan') { out += ' ' + cmd + ' '; i += m[0].length; continue; }
        return null;
      }
      out += s[i + 1] === undefined ? '' : s[i] + s[i + 1];
      i += 2; continue;
    }
    out += s[i]; i++;
  }
  // superscript braces to parens, then remaining braces to parens
  let sup = '', j = 0;
  while (j < out.length) {
    if (out[j] === '^') {
      let k = j + 1; while (/\s/.test(out[k] || '')) k++;
      if (out[k] === '{') {
        const g = readGroup(out, k);
        if (g) { sup += '^(' + g.content + ')'; j = g.end; continue; }
      }
    }
    sup += out[j]; j++;
  }
  out = sup.replace(/\{/g, '(').replace(/\}/g, ')');
  for (let g = 0; g < 6; g++) {
    const next = out.replace(/\|([^|]+)\|/g, 'abs($1)');
    if (next === out) break;
    out = next;
  }
  out = out.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, ' pi ')
    .replace(/θ/g, ' theta ').replace(/√/g, 'sqrt').replace(/≤/g, '<=').replace(/≥/g, '>=')
    .replace(/°/g, ' ').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁻¹/g, '^(-1)');
  out = out.replace(/\\/g, ' ');
  return out;
}
function ctxHas(arr, v) { return arr.indexOf(v) >= 0; }
function plainToExpr(text) {
  let s = String(text || '');
  s = s.replace(/\$/g, ' ').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')
    .replace(/π/g, ' pi ').replace(/θ/g, ' theta ').replace(/√/g, 'sqrt')
    .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/°/g, ' ').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/⁻¹/g, '^(-1)').replace(/\*\*/g, '^');
  for (let g = 0; g < 6; g++) {
    const next = s.replace(/\|([^|]+)\|/g, 'abs($1)');
    if (next === s) break;
    s = next;
  }
  return s;
}
function textToExpr(text) {
  return texToExpr(String(text || ''));
}

// ---- expression parser --------------------------------------------------
const FUNCS = ['arcsin', 'arccos', 'arctan', 'cosec', 'sinh', 'cosh', 'tanh', 'sqrt', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'exp', 'ln', 'log', 'abs'];
const INV_FUNCS = { sin: 'asin', cos: 'acos', tan: 'atan' };
function tokenize(src) {
  const s = String(src || '').toLowerCase();
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(?:\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) return null;
      toks.push({ t: 'num', v: parseFloat(m[0]), raw: m[0] });
      i += m[0].length; continue;
    }
    if (/[a-z]/.test(c)) {
      const m = /^[a-z]+/.exec(s.slice(i));
      toks.push({ t: 'id', v: m[0] });
      i += m[0].length; continue;
    }
    const two = s.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '!=' || two === '==') { toks.push({ t: 'op', v: two }); i += 2; continue; }
    if ('+-*/^(),!<>='.indexOf(c) >= 0) { toks.push({ t: 'op', v: c }); i++; continue; }
    if (c === '|') { toks.push({ t: 'op', v: '|' }); i++; continue; }
    return null;
  }
  return toks;
}
function Parser(toks) {
  this.toks = toks; this.pos = 0;
}
Parser.prototype.peek = function () { return this.toks[this.pos]; };
Parser.prototype.next = function () { return this.toks[this.pos++]; };
Parser.prototype.eat = function (v) {
  const t = this.peek();
  if (t && t.t === 'op' && t.v === v) { this.pos++; return true; }
  return false;
};
Parser.prototype.parse = function () {
  const n = this.parseExpr(false);
  if (!n || this.pos !== this.toks.length) return null;
  return n;
};
Parser.prototype.parseExpr = function (stopFunc) {
  let left = this.parseTerm(stopFunc);
  if (!left) return null;
  for (;;) {
    const t = this.peek();
    if (!t || t.t !== 'op' || (t.v !== '+' && t.v !== '-')) break;
    this.next();
    const right = this.parseTerm(stopFunc);
    if (!right) return null;
    left = { t: t.v === '+' ? 'add' : 'sub', a: left, b: right };
  }
  return left;
};
function startsPrimary(t) {
  if (!t) return false;
  if (t.t === 'num' || t.t === 'id') return true;
  return t.t === 'op' && (t.v === '(' || t.v === '|');
}
function isFuncId(v) {
  if (ctxHas(FUNCS, v)) return true;
  for (const f of FUNCS) if (v.length > f.length && v.indexOf(f) === 0) return true;
  return false;
}
Parser.prototype.parseTerm = function (stopFunc) {
  let left = this.parseUnary(stopFunc);
  if (!left) return null;
  for (;;) {
    const t = this.peek();
    if (t && t.t === 'op' && (t.v === '*' || t.v === '/')) {
      this.next();
      const right = this.parseUnary(stopFunc);
      if (!right) return null;
      left = { t: t.v === '*' ? 'mul' : 'div', a: left, b: right };
      continue;
    }
    if (startsPrimary(t)) {
      if (stopFunc && t.t === 'id' && isFuncId(t.v)) break;
      if (t.t === 'op' && t.v === '|') break; // let abs be parsed as a fresh factor
      const right = this.parsePower(stopFunc);
      if (!right) return null;
      left = { t: 'mul', a: left, b: right, implicit: true };
      continue;
    }
    break;
  }
  return left;
};
Parser.prototype.parseUnary = function (stopFunc) {
  const t = this.peek();
  if (t && t.t === 'op' && (t.v === '+' || t.v === '-')) {
    this.next();
    const inner = this.parseUnary(stopFunc);
    if (!inner) return null;
    return t.v === '-' ? { t: 'neg', a: inner } : inner;
  }
  return this.parsePower(stopFunc);
};
Parser.prototype.parsePower = function (stopFunc) {
  let base = this.parsePrimary(stopFunc);
  if (!base) return null;
  const t = this.peek();
  if (t && t.t === 'op' && t.v === '^') {
    this.next();
    const exp = this.parseExponent();
    if (!exp) return null;
    base = { t: 'pow', a: base, b: exp };
  }
  return base;
};
Parser.prototype.parseExponent = function () {
  const t = this.peek();
  if (t && t.t === 'op' && (t.v === '+' || t.v === '-')) {
    this.next();
    const inner = this.parseExponent();
    if (!inner) return null;
    return t.v === '-' ? { t: 'neg', a: inner } : inner;
  }
  if (t && t.t === 'op' && t.v === '(') {
    this.next();
    const n = this.parseExpr(false);
    if (!n || !this.eat(')')) return null;
    return n;
  }
  const p = this.parsePrimary(false);
  if (!p) return null;
  if (this.peek() && this.peek().t === 'op' && this.peek().v === '^') {
    this.next();
    const e = this.parseExponent();
    if (!e) return null;
    return { t: 'pow', a: p, b: e };
  }
  return p;
};
Parser.prototype.parseFuncArg = function () {
  const t = this.peek();
  if (t && t.t === 'op' && t.v === '(') {
    this.next();
    const n = this.parseExpr(false);
    if (!n || !this.eat(')')) return null;
    return n;
  }
  return this.parseTerm(true);
};
Parser.prototype.parsePrimary = function (stopFunc) {
  const t = this.peek();
  if (!t) return null;
  if (t.t === 'num') { this.next(); return { t: 'num', v: t.v, raw: t.raw }; }
  if (t.t === 'op' && t.v === '(') {
    this.next();
    const n = this.parseExpr(false);
    if (!n || !this.eat(')')) return null;
    return { t: 'group', a: n };
  }
  if (t.t === 'op' && t.v === '|') {
    this.next();
    const n = this.parseExpr(false);
    if (!n || !this.eat('|')) return null;
    return { t: 'call', f: 'abs', a: n };
  }
  if (t.t === 'id') {
    this.next();
    let name = t.v;
    // identifier like sinx, lnx, cosx: split known function prefix
    let pref = null;
    for (const f of FUNCS) if (name.length > f.length && name.indexOf(f) === 0) { pref = f; break; }
    if (pref) return this.makeFunc(pref, name.slice(pref.length), stopFunc);
    if (isFuncId(name)) return this.makeFunc(name, null, stopFunc);
    if (name === 'pi') return { t: 'num', v: Math.PI, raw: 'pi' };
    if (name === 'e') return { t: 'num', v: Math.E, raw: 'e' };
    if (name === 'tau') return { t: 'num', v: Math.PI * 2, raw: 'tau' };
    if (GREEK[name] || name === 'xbar' || name === 'ybar' || name === 'mbar' || name === 'tbar' || name === 'vbar') {
      return { t: 'var', name: name };
    }
    // split a run of letters into single variables (xy means x*y)
    if (name.length === 1) return { t: 'var', name: name };
    let node = null;
    for (const ch of name) {
      const v = { t: 'var', name: ch };
      node = node ? { t: 'mul', a: node, b: v, implicit: true } : v;
    }
    return node;
  }
  return null;
};
Parser.prototype.makeFunc = function (func, attachedArg, stopFunc) {
  let power = null;
  if (this.peek() && this.peek().t === 'op' && this.peek().v === '^') {
    this.next();
    power = this.parseExponent();
    if (!power) return null;
  }
  let arg;
  if (attachedArg) {
    // build a small expression from the remaining letters
    const toks = tokenize(attachedArg);
    if (!toks) return null;
    arg = new Parser(toks).parse();
    if (!arg) return null;
  } else {
    arg = this.parseFuncArg();
    if (!arg) return null;
  }
  let fn = func === 'csc' ? 'cosec' : func;
  if (power && power.t === 'neg' && power.a && power.a.t === 'num' && power.a.v === 1 && INV_FUNCS[fn]) {
    return { t: 'call', f: INV_FUNCS[fn], a: arg };
  }
  let node = { t: 'call', f: fn, a: arg };
  if (power) node = { t: 'pow', a: node, b: power };
  return node;
};
function parseExprText(text) {
  const src = textToExpr(text);
  if (src === null || src === undefined) return null;
  const toks = tokenize(src);
  if (!toks || !toks.length) return null;
  return new Parser(toks).parse();
}
function evalNode(node, env) {
  if (!node) return NaN;
  switch (node.t) {
    case 'num': return node.v;
    case 'var': return Object.prototype.hasOwnProperty.call(env, node.name) ? env[node.name] : NaN;
    case 'group': return evalNode(node.a, env);
    case 'neg': return -evalNode(node.a, env);
    case 'add': return evalNode(node.a, env) + evalNode(node.b, env);
    case 'sub': return evalNode(node.a, env) - evalNode(node.b, env);
    case 'mul': return evalNode(node.a, env) * evalNode(node.b, env);
    case 'div': return evalNode(node.a, env) / evalNode(node.b, env);
    case 'pow': return Math.pow(evalNode(node.a, env), evalNode(node.b, env));
    case 'call': return evalFunc(node.f, evalNode(node.a, env));
    default: return NaN;
  }
}
function evalFunc(f, x) {
  switch (f) {
    case 'sin': return Math.sin(x);
    case 'cos': return Math.cos(x);
    case 'tan': return Math.tan(x);
    case 'cosec': return 1 / Math.sin(x);
    case 'sec': return 1 / Math.cos(x);
    case 'cot': return 1 / Math.tan(x);
    case 'ln': return Math.log(x);
    case 'log': return Math.log(x) / Math.LN10;
    case 'exp': return Math.exp(x);
    case 'sqrt': return Math.sqrt(x);
    case 'abs': return Math.abs(x);
    case 'asin': case 'arcsin': return Math.asin(x);
    case 'acos': case 'arccos': return Math.acos(x);
    case 'atan': case 'arctan': return Math.atan(x);
    case 'sinh': return Math.sinh(x);
    case 'cosh': return Math.cosh(x);
    case 'tanh': return Math.tanh(x);
    default: return NaN;
  }
}
function collectVars(node, set) {
  set = set || new Set();
  if (!node || typeof node !== 'object') return set;
  if (node.t === 'var') set.add(node.name);
  if (node.a) collectVars(node.a, set);
  if (node.b) collectVars(node.b, set);
  return set;
}
function collectConsts(node, arr) {
  arr = arr || [];
  if (!node || typeof node !== 'object') return arr;
  if (node.t === 'num' && isFinite(node.v)) arr.push(node.v);
  if (node.t === 'neg' && node.a && node.a.t === 'num') { arr.push(-node.a.v); return arr; }
  if (node.a) collectConsts(node.a, arr);
  if (node.b) collectConsts(node.b, arr);
  return arr;
}

// ---- AST to latex (live preview) ---------------------------------------
const TEX_GREEK = { pi: '\\pi', theta: '\\theta', alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', delta: '\\delta', mu: '\\mu', sigma: '\\sigma', lambda: '\\lambda', omega: '\\omega', phi: '\\phi', rho: '\\rho', epsilon: '\\epsilon', tau: '\\tau' };
function precOf(n) {
  if (!n) return 0;
  if (n.t === 'add' || n.t === 'sub') return 1;
  if (n.t === 'mul' || n.t === 'div') return 2;
  if (n.t === 'neg') return 3;
  if (n.t === 'pow') return 4;
  return 5;
}
function astToTex(node, parentPrec, isRightOfSub) {
  if (!node) return '';
  let out = '';
  switch (node.t) {
    case 'num': out = node.raw && !/^[0-9]*\.[0-9]*$/.test(node.raw) ? node.raw : String(node.v); if (node.raw === 'pi') out = '\\pi'; else if (node.raw === 'e') out = 'e'; break;
    case 'var': out = TEX_GREEK[node.name] || (node.name.endsWith('bar') ? '\\bar{' + node.name.slice(0, -3) + '}' : node.name); break;
    case 'group': return astToTex(node.a, parentPrec, isRightOfSub);
    case 'neg': {
      const inner = astToTex(node.a, 3, false);
      out = '-' + inner; break;
    }
    case 'add': out = astToTex(node.a, 1, false) + ' + ' + astToTex(node.b, 2, false); break;
    case 'sub': out = astToTex(node.a, 1, false) + ' - ' + astToTex(node.b, 2, true); break;
    case 'mul': {
      let a = astToTex(node.a, 2, false), b = astToTex(node.b, 2, false);
      const needDot = node.b.t === 'num' && node.b.raw !== 'pi' && node.b.raw !== 'e';
      out = a + (needDot ? ' \\cdot ' : (node.implicit ? '' : ' \\cdot ')) + b;
      break;
    }
    case 'div': out = '\\frac{' + astToTex(node.a, 0, false) + '}{' + astToTex(node.b, 0, false) + '}'; break;
    case 'pow': {
      let base = astToTex(node.a, 4, false);
      if (precOf(node.a) < 4) base = '\\left(' + astToTex(node.a, 0, false) + '\\right)';
      out = base + '^{' + astToTex(node.b, 0, false) + '}'; break;
    }
    case 'call': {
      const arg = astToTex(node.a, 0, false);
      if (node.f === 'sqrt') { out = '\\sqrt{' + arg + '}'; break; }
      if (node.f === 'abs') { out = '\\left|' + arg + '\\right|'; break; }
      const names = { cosec: '\\operatorname{cosec}', sec: '\\sec', cot: '\\cot', sin: '\\sin', cos: '\\cos', tan: '\\tan', ln: '\\ln', log: '\\log', exp: '\\exp', asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan', sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh' };
      out = (names[node.f] || node.f) + '\\left(' + arg + '\\right)';
      break;
    }
    default: out = '';
  }
  if (precOf(node) < parentPrec || (isRightOfSub && precOf(node) <= 1)) out = '\\left(' + out + '\\right)';
  return out;
}

// ---- splitting and clause parsing --------------------------------------
function cleanSpacing(s) {
  return String(s || '').replace(/^(?:\s|\\(?:quad|qquad|,|;|!| ))+/, '').replace(/(?:\s|\\(?:quad|qquad|,|;|!| ))+$/, '').trim();
}
function splitTop(s, opts) {
  opts = opts || {};
  const out = [];
  let buf = '', sep = 'start', b = 0, p = 0, k = 0, i = 0;
  function push(nextSep) {
    const t = cleanSpacing(buf);
    if (t) out.push({ text: t, sep: sep });
    buf = ''; sep = nextSep || ';';
  }
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m) {
        const cmd = m[1], end = i + 1 + cmd.length;
        if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname' || cmd === 'mbox') {
          let j = end; while (/\s/.test(s[j] || '')) j++;
          const g = readGroup(s, j);
          if (g) {
            const inner = g.content.trim();
            if (b === 0 && p === 0 && k === 0 && cmd === 'text' && opts.words && /^(or|and)$/i.test(inner)) {
              push(inner.toLowerCase()); i = g.end; continue;
            }
            buf += s.slice(i, g.end); i = g.end; continue;
          }
        }
        if (b === 0 && p === 0 && k === 0 && opts.quad && (cmd === 'quad' || cmd === 'qquad')) {
          push(';'); i = end; continue;
        }
        buf += s.slice(i, end); i = end; continue;
      }
      const sym = s[i + 1];
      if (sym === '{' || sym === '}') { buf += s.slice(i, i + 2); i += 2; continue; }
      buf += s.slice(i, i + 2); i += 2; continue;
    }
    if (c === '{') { b++; buf += c; i++; continue; }
    if (c === '}') { b = Math.max(0, b - 1); buf += c; i++; continue; }
    if (c === '(') { p++; buf += c; i++; continue; }
    if (c === ')') { p = Math.max(0, p - 1); buf += c; i++; continue; }
    if (c === '[') { k++; buf += c; i++; continue; }
    if (c === ']') { k = Math.max(0, k - 1); buf += c; i++; continue; }
    const top = b === 0 && p === 0 && k === 0;
    if (top && opts.comma && c === ',') { push(','); i++; continue; }
    if (top && opts.semi && c === ';') { push(';'); i++; continue; }
    if (top && opts.colon && c === ':') { push(':'); i++; continue; }
    if (/[a-zA-Z]/.test(c)) {
      const m = /^[a-zA-Z]+/.exec(s.slice(i));
      const w = m[0];
      if (top && opts.words && /^(or|and)$/i.test(w)) { push(w.toLowerCase()); i += w.length; continue; }
      buf += w; i += w.length; continue;
    }
    buf += c; i++;
  }
  const t = cleanSpacing(buf);
  if (t) out.push({ text: t, sep: sep });
  return out;
}
function splitTopOps(s, ops) {
  const segs = [], found = [];
  let start = 0, b = 0, p = 0, k = 0, i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m) {
        const cmd = m[1], end = i + 1 + cmd.length;
        if (b === 0 && p === 0 && k === 0) {
          let hit = null;
          for (const op of ops) if (op[0] === '\\' && cmd === op.slice(1)) { hit = op; break; }
          if (hit) { segs.push(s.slice(start, i)); found.push(hit); start = end; i = end; continue; }
        }
        i = end; continue;
      }
      i += 2; continue;
    }
    if (c === '{') { b++; i++; continue; }
    if (c === '}') { b = Math.max(0, b - 1); i++; continue; }
    if (c === '(') { p++; i++; continue; }
    if (c === ')') { p = Math.max(0, p - 1); i++; continue; }
    if (c === '[') { k++; i++; continue; }
    if (c === ']') { k = Math.max(0, k - 1); i++; continue; }
    if (b === 0 && p === 0 && k === 0) {
      let hit = null;
      for (const op of ops) {
        if (op[0] === '\\') continue;
        if (!s.startsWith(op, i)) continue;
        if (op === '=' && i > 0 && '<>!='.indexOf(s[i - 1]) >= 0) continue;
        hit = op; break;
      }
      if (hit) { segs.push(s.slice(start, i)); found.push(hit); start = i + hit.length; i = start; continue; }
    }
    i++;
  }
  segs.push(s.slice(start));
  return { segs: segs, ops: found };
}
const REL_OPS = ['<=', '>=', '\\leq', '\\geq', '\\le', '\\ge', '<', '>'];
function normRelOp(op) {
  if (op === '\\le' || op === '\\leq' || op === '<=') return '<=';
  if (op === '\\ge' || op === '\\geq' || op === '>=') return '>=';
  return op;
}
function topLevelHasBinary(s) {
  let b = 0, p = 0, k = 0, i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m) { i += 1 + m[1].length; continue; }
      i += 2; continue;
    }
    if (c === '{') { b++; i++; continue; }
    if (c === '}') { b = Math.max(0, b - 1); i++; continue; }
    if (c === '(') { p++; i++; continue; }
    if (c === ')') { p = Math.max(0, p - 1); i++; continue; }
    if (c === '[') { k++; i++; continue; }
    if (c === ']') { k = Math.max(0, k - 1); i++; continue; }
    if (b === 0 && p === 0 && k === 0 && '+-*/'.indexOf(c) >= 0) return true;
    i++;
  }
  return false;
}
function looksLikeLabel(lhs) {
  let s = cleanSpacing(lhs);
  if (!s || s.length > 48) return false;
  const inner = unwrapOuter(s);
  if (inner !== null) s = cleanSpacing(inner);
  if (!s) return false;
  if (/^[0-9\-+(]/.test(s)) return false;
  const letters = s.replace(/\\[a-zA-Z]+/g, function (m) {
    const c = m.slice(1);
    if (/^(max|min|sup|inf|det|sin|cos|tan|ln|log)$/.test(c)) return c;
    if (GREEK[c]) return GREEK[c];
    return '';
  }).replace(/[^a-zA-Z]/g, '');
  if (!letters) return false;
  if (topLevelHasBinary(s)) return false;
  if (splitTopOps(s, REL_OPS).ops.length) return false;
  return true;
}
function normLabelKey(s) {
  let t = String(s || '').toLowerCase();
  t = t.replace(/\\left|\\right/g, '');
  t = t.replace(/\\mathbf\s*/g, '').replace(/\\mathrm\s*/g, '').replace(/\\text\s*/g, '');
  t = t.replace(/\\bar\s*\{([^{}]*)\}/g, '$1bar').replace(/\\bar\s*([a-z])/g, '$1bar');
  t = t.replace(/\\hat\s*\{([^{}]*)\}/g, '$1hat').replace(/\\hat\s*([a-z])/g, '$1hat');
  t = t.replace(/\\([a-zA-Z]+)/g, function (m, c) { return GREEK[c] || c; });
  return t.replace(/[^a-z0-9]/g, '');
}
function labelInfo(lhs) {
  let s = cleanSpacing(lhs);
  const onlyText = /^\\text\s*\{([^{}]*)\}$/.exec(s);
  if (onlyText) {
    const txt = onlyText[1].trim();
    return { key: normLabelKey(txt), text: txt, tex: null, kind: 'text', raw: s };
  }
  return { key: normLabelKey(s), text: null, tex: s, kind: 'math', raw: s };
}
function isUnitText(t) {
  const c = String(t || '').trim().toLowerCase();
  if (!c) return true;
  if (/\b(is|are|was|were|has|have|reject|accept|do not|local|inside|outside|independent|interpolation|extrapolation|outlier|outliers|each|about|larger|smaller|decrease|increase|change|guarantees|because|only|no|all|both|target|the|it|of|to|than|with|gives|when|where|that|this|from|by|for|a|an|and|or|maximum|minimum|counterexample)\b/.test(c)) return false;
  if (c.length > 24) return false;
  if (!/^[a-z0-9\s^\-/.°%²³µΩ()]+$/.test(c)) return false;
  return true;
}
function stripValueText(tex) {
  const quals = [], units = [];
  let out = '', i = 0;
  const s = String(tex || '');
  while (i < s.length) {
    if (s[i] === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (m && (m[1] === 'text' || m[1] === 'mathrm' || m[1] === 'mbox')) {
        let j = i + m[0].length; while (/\s/.test(s[j] || '')) j++;
        const g = readGroup(s, j);
        if (g) {
          const content = g.content.trim();
          const unit = isUnitText(content);
          if (!unit) quals.push(content);
          else if (content) units.push(content);
          let end = g.end;
          if (unit) {
            const rest = s.slice(end);
            const em = /^\s*\^\s*(?:\{[^{}]*\}|[^\s,;]+)/.exec(rest);
            if (em) end += em[0].length;
          } else {
            const rest = s.slice(end);
            const bm = /^\s*\\(?:mathbf|vec|hat)\s*\{[^{}]*\}/.exec(rest);
            if (bm) end += bm[0].length;
          }
          out += ' '; i = end; continue;
        }
      }
    }
    out += s[i]; i++;
  }
  return { clean: cleanSpacing(out).replace(/[£€]/g, ''), quals: quals, units: units };
}
function unwrapOuter(s) {
  let t = s.trim();
  if (t[0] !== '(') return null;
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '\\') { i++; continue; }
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth === 0) return i === t.length - 1 ? t.slice(1, i) : null; }
  }
  return null;
}
function decimalsOf(t) {
  let s = cleanSpacing(t).replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ/g, '').replace(/°/g, '').trim();
  const m = /^[+-]?\d+\.(\d+)$/.exec(s);
  return m ? m[1].length : null;
}
function parseExprValue(seg, approx) {
  const t = cleanSpacing(seg);
  if (!t) return null;
  const ast = parseExprText(t);
  if (!ast) return null;
  const v = { kind: 'expr', tex: t, ast: ast, approx: !!approx, decimals: decimalsOf(t) };
  if (/\^\s*\{?\s*\\circ\s*\}?|°/.test(t)) v.units = ['°'];
  return v;
}
function parseExpectedValue(tex, forceApprox) {
  let t = cleanSpacing(String(tex || '').replace(/\\left|\\right/g, '').replace(/\\[,;! ]/g, ' '));
  if (!t) return null;
  const pm = splitTopOps(t, ['\\pm']);
  if (pm.ops.length === 1) {
    const l = cleanSpacing(pm.segs[0]), r = cleanSpacing(pm.segs[1]);
    if (r) {
      const plusTex = l ? '(' + l + ') + (' + r + ')' : r;
      const minusTex = l ? '(' + l + ') - (' + r + ')' : '(-(' + r + '))';
      const a = parseExprValue(plusTex, forceApprox), b = parseExprValue(minusTex, forceApprox);
      if (a && b) return { kind: 'alt', alternatives: [a, b], both: true };
    }
    return null;
  }
  let approx = !!forceApprox;
  const leadA = /^\\(?:approx|simeq)(?![a-zA-Z])/.exec(t);
  if (leadA) { approx = true; t = cleanSpacing(t.slice(leadA[0].length)); }
  if (!t) return null;
  const ap = splitTopOps(t, ['\\approx', '\\simeq']);
  if (ap.ops.length) {
    const alts = [];
    for (const seg of ap.segs) { const v = parseExpectedValue(seg, true); if (v) alts.push(v); }
    if (alts.length >= 2) return { kind: 'alt', alternatives: alts };
    if (alts.length === 1) return alts[0];
    return null;
  }
  const inner = unwrapOuter(t);
  if (inner !== null) {
    const parts = splitTop(inner, { comma: true });
    if (parts.length > 1) {
      const items = [];
      for (const pt of parts) {
        let v = parseExprValue(pt.text, approx);
        if (!v) v = parseExpectedValue(pt.text, approx);
        if (!v || v.kind === 'tuple') return null;
        items.push(v);
      }
      return { kind: 'tuple', items: items, tex: t };
    }
    return parseExpectedValue(inner, approx);
  }
  const rel = splitTopOps(t, REL_OPS);
  if (rel.ops.length) {
    const exprs = [];
    for (const seg of rel.segs) { const v = parseExprValue(seg, approx); if (!v) return null; exprs.push(v); }
    const cmps = [];
    for (let i = 0; i < rel.ops.length; i++) cmps.push({ l: exprs[i].ast, r: exprs[i + 1].ast, op: normRelOp(rel.ops[i]) });
    return { kind: 'relation', branches: [cmps], tex: t };
  }
  const eq = splitTopOps(t, ['=']);
  if (eq.ops.length) {
    if (eq.ops.length > 1) return null;
    const l = parseExprValue(eq.segs[0], approx), r = parseExprValue(eq.segs[1], approx);
    if (!l || !r) return null;
    return { kind: 'equation', lhs: l, rhs: r, tex: t };
  }
  return parseExprValue(t, approx);
}
function cutQualifier(tex) {
  const m = /\\(?:text|mathrm)\s*\{\s*(?:when|where|for which|given that|if)\s*\}/i.exec(tex);
  return m ? tex.slice(0, m.index) : tex;
}
function parseClause(raw, sep) {
  const quals = [];
  let t = cleanSpacing(cutQualifier(raw));
  if (!t) return { items: [], quals: quals };
  let part = null;
  const pm = /^\(([a-z])\)\s*/i.exec(t);
  if (pm && !/^\([a-z]\s+,/i.test(t)) { part = pm[1].toLowerCase(); t = cleanSpacing(t.slice(pm[0].length)); }
  function partLabel() { return { key: 'part' + part, text: '(' + part + ')', tex: null, kind: 'part', raw: '(' + part + ')' }; }
  const eq = splitTopOps(t, ['\\approx', '\\simeq', '=']);
  if (eq.ops.length) {
    const lhsRaw = eq.segs[0], isApprox = eq.ops[0].indexOf('approx') >= 0 || eq.ops[0].indexOf('simeq') >= 0;
    if (part || looksLikeLabel(lhsRaw)) {
      const label = partLabel() || null;
      const lab = part ? label : labelInfo(lhsRaw);
      const items = [];
      for (let idx = 1; idx < eq.segs.length; idx++) {
        const sv = stripValueText(eq.segs[idx]);
        Array.prototype.push.apply(quals, sv.quals);
        if (!sv.clean) continue;
        let v = parseExpectedValue(sv.clean, isApprox && idx === 1);
        if (!v) { if (idx === 1) return { items: [], quals: quals }; continue; }
        if (v.kind === 'relation' && relVars(v).size === 0) { quals.push(cleanSpacing(eq.segs[idx])); continue; }
        if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
        if (idx > 1) {
          const opPrev = eq.ops[idx - 1] || '';
          if (opPrev.indexOf('approx') >= 0 || opPrev.indexOf('simeq') >= 0) {
            const prev = items[items.length - 1];
            if (prev && prev.value && v && v.kind === 'expr') {
              if (prev.value.kind === 'alt' && !prev.value.both) prev.value.alternatives.push(v);
              else prev.value = { kind: 'alt', alternatives: [prev.value, v], both: false };
              continue;
            }
          }
          const vars = collectVars(v.ast || (v.lhs && v.lhs.ast));
          if (v.kind !== 'expr' || vars.size > 0) continue;
        }
        items.push({ label: lab, value: v, raw: eq.segs[idx], sep: idx === 1 ? sep : '=', chain: idx > 1 });
      }
      if (!items.length) return { items: [], quals: quals };
      return { items: items, quals: quals };
    }
    const sv = stripValueText(t);
    Array.prototype.push.apply(quals, sv.quals);
    const v = parseExpectedValue(sv.clean, false);
    if (!v) return { items: [], quals: quals };
    if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
    return { items: [{ label: part ? partLabel() : null, value: v, raw: t, sep: sep }], quals: quals };
  }
  function statementQual(v, cleaned) {
    return v && v.kind === 'relation' && relVars(v).size === 0 ? cleanSpacing(cleaned) : null;
  }
  // no equals: part marker or leading text label without equals
  if (part) {
    const sv = stripValueText(t);
    Array.prototype.push.apply(quals, sv.quals);
    const v = parseExpectedValue(sv.clean, false);
    const st = statementQual(v, t);
    if (st) return { items: [], quals: quals.concat([st]) };
    if (!v) return { items: [], quals: quals };
    if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
    return { items: [{ label: partLabel(), value: v, raw: t, sep: sep }], quals: quals };
  }
  const leadTxt = /^\\text\s*\{([^{}]*)\}\s*(.+)$/.exec(t);
  if (leadTxt) {
    const content = leadTxt[1].trim(), rest = cleanSpacing(leadTxt[2]);
    if (content && rest && (/^[0-9\-+(\\]/.test(rest) || /^[a-zA-Z]/.test(rest))) {
      const sv = stripValueText(rest);
      Array.prototype.push.apply(quals, sv.quals);
      const v = parseExpectedValue(sv.clean, false);
      const st = statementQual(v, rest);
      if (st) return { items: [], quals: quals.concat([st]) };
      if (v) {
        if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
        return { items: [{ label: { key: normLabelKey(content), text: content, tex: null, kind: 'text', raw: content }, value: v, raw: rest, sep: sep }], quals: quals };
      }
    }
  }
  const col = splitTopOps(t, [':']);
  if (col.ops.length === 1 && col.segs[0].trim() && col.segs[1].trim()) {
    const sv = stripValueText(col.segs[1]);
    Array.prototype.push.apply(quals, sv.quals);
    const v = parseExpectedValue(sv.clean, false);
    if (v) {
      if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
      return { items: [{ label: { key: normLabelKey(col.segs[0]), text: null, tex: col.segs[0].trim(), kind: 'math', raw: col.segs[0] }, value: v, raw: col.segs[1], sep: sep }], quals: quals };
    }
  }
  const sv = stripValueText(t);
  Array.prototype.push.apply(quals, sv.quals);
  if (!sv.clean) return { items: [], quals: quals };
  const v = parseExpectedValue(sv.clean, false);
  const st = statementQual(v, t);
  if (st) return { items: [], quals: quals.concat([st]) };
  if (!v) return { items: [], quals: quals };
  if (sv.units && sv.units.length) v.units = (v.units || []).concat(sv.units);
  return { items: [{ label: null, value: v, raw: t, sep: sep }], quals: quals };
}

// ---- turning a question answer into fields ------------------------------
function isBlockedQuestion(q) {
  const p = String(q && q.prompt || '');
  if (/\b(explain|describe|sketch|comment|interpret|interpretation|give a reason|give one reason|give one advantage|justify|discuss|write down one assumption|state one assumption|state what|why|how do you know|name this)\b/i.test(p)) return true;
  if (/\b(prove|show that)\b/i.test(p)) {
    // "show that ... then find/give/state ..." still has a checkable final answer
    return !/\b(find|give|state|factorise|factorize|solve|calculate|work out|write down)\b/i.test(p);
  }
  return false;
}
function promptPrecision(prompt) {
  const p = String(prompt || '');
  let m = /(\d)\s*(?:s\.?\s*f\.?|significant figures?)/i.exec(p);
  if (m) return { type: 'sf', n: Number(m[1]) };
  m = /(\d)\s*(?:d\.?\s*p\.?|decimal places?)/i.exec(p);
  if (m) return { type: 'dp', n: Number(m[1]) };
  return null;
}
function valueSample(v) {
  if (!v) return '';
  if (v.kind === 'expr') return v.tex;
  if (v.kind === 'relation') return v.tex;
  if (v.kind === 'tuple') return '(' + v.items.map(function (it) { return it.tex; }).join(', ') + ')';
  if (v.kind === 'equation') return v.lhs.tex + ' = ' + v.rhs.tex;
  if (v.kind === 'alt') return v.both ? v.alternatives.map(valueSample).join(' or ') : valueSample(v.alternatives[0]);
  return '';
}
function placeholderFor(f) {
  if (f.mode === 'set' && f.values.length > 1) return 'Give all answers, separated by a comma or "or"';
  if (f.mode === 'ordered') return 'Give every value in order, separated by commas';
  const v = f.values[0];
  if (v.kind === 'relation') return 'Like -2 < x < 0';
  if (v.kind === 'tuple') return 'Like ' + valueSample(v);
  if (v.kind === 'equation') return 'Like y = 2x + 1';
  if (v.kind === 'alt') return 'Exact form or decimal';
  return 'Type 3/4, sqrt(5) or 2x + 1';
}
function makeField(label, items, mode, idx) {
  let values = [];
  items.forEach(function (it) {
    if (it.value.kind === 'alt' && it.value.both) values = values.concat(it.value.alternatives);
    else values.push(it.value);
  });
  if (mode === 'single' && values.length > 1) mode = 'set';
  let lab = label ? { kind: label.kind, text: label.text, tex: label.tex, raw: label.raw } : null;
  if (!lab && mode === 'single' && values[0] && values[0].kind === 'tuple') {
    const items = values[0].items;
    if (items.every(function (it) { return it.kind === 'expr'; })) {
      lab = { kind: 'coord', text: '(x, y)', tex: null, raw: '' };
    } else if (items.every(function (it) { return it.kind === 'equation' && it.lhs.ast && it.lhs.ast.t === 'var'; })) {
      // tuple of equations such as (r = 4, theta = 1)
      lab = { kind: 'math', tex: '(' + items.map(function (it) { return it.lhs.tex; }).join(', ') + ')', text: null, raw: '' };
    }
  }
  const f = { key: 'f' + idx, label: lab, mode: mode, values: values };
  f.placeholder = placeholderFor(f);
  f.sample = mode === 'ordered' ? values.map(valueSample).join(', ') : (values.length > 1 ? values.map(valueSample).join(' or ') : valueSample(values[0]));
  return f;
}
function analyzeRaw(raw, prompt) {
  const clauses = splitTop(raw, { comma: true, semi: true, quad: true, words: true });
  const items = [], quals = [];
  for (const c of clauses) {
    const res = parseClause(c.text, c.sep);
    if (res.quals) Array.prototype.push.apply(quals, res.quals);
    if (res.items && res.items.length) {
      res.items.forEach(function (it, idx) {
        if (idx === 0) it.sep = c.sep;
        items.push(it);
      });
    } else if (!res.quals || !res.quals.length) {
      // a clause we could not read is treated as a written part, so we never say right by mistake
      quals.push(cleanSpacing(c.text));
    }
  }
  if (!items.length) return { checkable: false, fields: [], unchecked: quals, precision: promptPrecision(prompt) };
  // attach bare continuation values to the previous variable label: x = 60, 90, 240
  let lastLabelKey = null;
  for (const it of items) {
    if (!it.label && lastLabelKey && (it.sep === ',' || it.sep === 'or' || it.sep === 'and') && it.value.kind === 'expr') {
      const prev = items.find(function (p) { return p.label && p.label.key === lastLabelKey && p.value.kind === 'expr'; });
      if (prev && prev !== it) { it.label = prev.label; it.continued = true; }
    }
    if (it.label) lastLabelKey = it.label.key; else lastLabelKey = null;
  }
  const groups = new Map();
  const slots = [];
  let unlabeledSlot = null;
  for (const it of items) {
    if (it.label) {
      const key = it.label.key || ('lbl' + slots.length);
      let g = groups.get(key);
      if (!g) { g = { label: it.label, items: [] }; groups.set(key, g); slots.push({ kind: 'label', key: key }); }
      g.items.push(it);
    } else {
      if (!unlabeledSlot) { unlabeledSlot = { kind: 'unlabeled', items: [] }; slots.push(unlabeledSlot); }
      unlabeledSlot.items.push(it);
    }
  }
  const fields = [];
  for (const slot of slots) {
    if (slot.kind === 'label') {
      const g = groups.get(slot.key);
      let mode = 'single';
      if (g.items.length > 1) mode = 'set';
      fields.push(makeField(g.label, g.items, mode, fields.length));
    } else {
      const arr = slot.items;
      let mode = 'single';
      if (arr.length > 1) {
        const relArr = arr.every(function (it) { return it.value.kind === 'relation'; });
        const relJoin = relArr && arr.slice(1).every(function (it) { return it.sep === 'or' || it.sep === 'and'; });
        if (relJoin) {
          let branches = arr[0].value.branches.map(function (b) { return b.slice(); });
          for (let i = 1; i < arr.length; i++) {
            const nb = arr[i].value.branches;
            if (arr[i].sep === 'or') branches = branches.concat(nb.map(function (b) { return b.slice(); }));
            else {
              const cross = [];
              branches.forEach(function (b1) { nb.forEach(function (b2) { cross.push(b1.concat(b2)); }); });
              branches = cross;
            }
          }
          const combined = { kind: 'relation', branches: branches, tex: arr.map(function (it) { return valueSample(it.value); }).join(' or ') };
          fields.push(makeField(null, [{ label: null, value: combined, raw: arr[0].raw, sep: arr[0].sep }], 'single', fields.length));
          continue;
        }
        const allCommaScalars = arr.every(function (it, i) { return i === 0 || (it.sep === ',' && it.value.kind === 'expr'); });
        mode = allCommaScalars ? 'ordered' : 'set';
      }
      fields.push(makeField(null, arr, mode, fields.length));
    }
  }
  return { checkable: fields.length > 0, fields: fields, unchecked: quals, precision: promptPrecision(prompt) };
}
function getRawAnswer(q) {
  if (q && q.legacy) {
    const r = (q.sol || [])[0] || {};
    return r.finTex || '';
  }
  return q && q.answerTex || '';
}
const specCache = new WeakMap();
function analyze(q) {
  if (q && typeof q === 'object' && specCache.has(q)) return specCache.get(q);
  let spec = { checkable: false, fields: [], unchecked: [], precision: null };
  if (q && !isBlockedQuestion(q)) {
    let raw = String(getRawAnswer(q) || '').trim();
    const blockedRaw = /\\\\|\\begin\{pmatrix\}|\\sum|\\mid|\\Rightarrow|\\longrightarrow/.test(raw);
    if (raw && !blockedRaw) {
      spec = analyzeRaw(raw, q.prompt);
      if (!spec.checkable && Array.isArray(q.altAnswers)) {
        for (const alt of q.altAnswers) {
          if (!alt) continue;
          const s2 = analyzeRaw(String(alt), q.prompt);
          if (s2.checkable) { spec = s2; break; }
        }
      }
    }
  }
  if (q && typeof q === 'object') specCache.set(q, spec);
  return spec;
}
function checkable(q) { return analyze(q).checkable; }

// ---- comparing values ---------------------------------------------------
const SAMPLE_BASE = [0.37, 0.83, 1.29, 1.77, 2.31, 3.07, 3.91, 4.73, 5.9, -0.41, -1.13, -2.07, -3.31, -4.6, 0.61, 1.53, 2.71, -2.87, 3.53, 4.21];
function samplePoints(vars) {
  const out = [];
  if (vars.length === 1) {
    for (const v of SAMPLE_BASE) { const env = {}; env[vars[0]] = v; out.push(env); }
    for (let v = -12; v <= 12; v += 0.11) { const env = {}; env[vars[0]] = Number(v.toFixed(3)); out.push(env); }
    return out;
  }
  const count = vars.length === 2 ? 40 : 24;
  for (let k = 0; k < count; k++) {
    const env = {};
    vars.forEach(function (v, idx) {
      const base = SAMPLE_BASE[(k * (idx + 2) + idx * 5 + k * idx) % SAMPLE_BASE.length];
      env[v] = base + 0.019 * idx + 0.003 * k;
    });
    out.push(env);
  }
  if (vars.length === 2) {
    for (let a = -3.7; a <= 3.8; a += 0.47) {
      for (let b = -3.3; b <= 3.4; b += 0.53) {
        const env = {}; env[vars[0]] = a; env[vars[1]] = b; out.push(env);
      }
    }
  }
  return out;
}
function numCompare(E, U, expVal, precision) {
  if (!isFinite(E) || !isFinite(U)) return { level: 'wrong' };
  const diff = Math.abs(E - U);
  const scale = Math.max(1, Math.abs(E), Math.abs(U));
  if (diff <= 1e-6 * scale) return { level: 'right' };
  let rtol = 0;
  if (precision) {
    if (precision.type === 'sf') {
      rtol = E !== 0 ? 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(E))) - (precision.n - 1)) : 0.5 * Math.pow(10, -(precision.n - 1));
    } else if (precision.type === 'dp') {
      rtol = 0.5 * Math.pow(10, -precision.n);
    }
  }
  if (rtol > 0 && diff <= rtol + 1e-9 * scale) return { level: 'right' };
  const closeTol = Math.max(0.05, 0.02 * Math.max(Math.abs(E), Math.abs(U))) + 1e-9;
  if (E * U < 0 && Math.abs(E + U) <= Math.max(closeTol, rtol)) return { level: 'close', reason: 'sign' };
  if (diff <= closeTol) return { level: 'close', reason: 'value' };
  return { level: 'wrong' };
}
function varsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}
function compareExprNodes(expNode, usrNode, expVal, precision) {
  if (!expNode || !usrNode) return { level: 'wrong' };
  const ve = collectVars(expNode), vu = collectVars(usrNode);
  if (!varsEqual(ve, vu)) return { level: 'wrong' };
  if (ve.size === 0) {
    return numCompare(evalNode(expNode, {}), evalNode(usrNode, {}), expVal, precision);
  }
  if (JSON.stringify(expNode) === JSON.stringify(usrNode)) return { level: 'right' };
  const vars = Array.from(ve).sort();
  const pts = samplePoints(vars);
  let valid = 0, maxRel = 0, diffCount = 0;
  for (const env of pts) {
    const E = evalNode(expNode, env);
    if (!isFinite(E)) continue;
    const U = evalNode(usrNode, env);
    valid++;
    if (!isFinite(U)) { diffCount++; maxRel = Math.max(maxRel, 9); }
    else {
      const d = Math.abs(E - U);
      const rel = d / Math.max(1, Math.abs(E), Math.abs(U));
      if (rel > 1e-5) diffCount++;
      if (rel > maxRel) maxRel = rel;
    }
    if (valid >= 16) break;
  }
  if (valid < 3) return { level: 'wrong' };
  if (diffCount === 0) return { level: 'right' };
  if (maxRel <= 0.02) return { level: 'close', reason: 'value' };
  return { level: 'wrong' };
}
function compareEquation(expEq, usrEq, precision) {
  if (!expEq || !usrEq) return { level: 'wrong' };
  const vars = new Set();
  collectVars(expEq.lhs.ast, vars); collectVars(expEq.rhs.ast, vars);
  collectVars(usrEq.lhs.ast, vars); collectVars(usrEq.rhs.ast, vars);
  if (vars.size === 0) {
    const e1 = evalNode(expEq.lhs.ast, {}) - evalNode(expEq.rhs.ast, {});
    const u1 = evalNode(usrEq.lhs.ast, {}) - evalNode(usrEq.rhs.ast, {});
    return numCompare(e1, u1, null, precision);
  }
  const pts = samplePoints(Array.from(vars).sort());
  const ratios = [];
  let valid = 0, bad = false;
  for (const env of pts) {
    const eL = evalNode(expEq.lhs.ast, env), eR = evalNode(expEq.rhs.ast, env);
    const uL = evalNode(usrEq.lhs.ast, env), uR = evalNode(usrEq.rhs.ast, env);
    if (!isFinite(eL) || !isFinite(eR) || !isFinite(uL) || !isFinite(uR)) continue;
    const E = eL - eR, U = uL - uR;
    valid++;
    if (Math.abs(E) < 1e-8) { if (Math.abs(U) > 1e-6) { bad = true; break; } continue; }
    const r = U / E;
    if (!isFinite(r) || Math.abs(r) < 1e-9) { bad = true; break; }
    ratios.push(r);
  }
  if (valid < 3 || bad || ratios.length < 2) return { level: 'wrong' };
  const k = ratios[0];
  let maxErr = 0;
  for (const r of ratios) maxErr = Math.max(maxErr, Math.abs(r - k) / Math.max(1, Math.abs(k)));
  if (maxErr <= 1e-4) return { level: 'right' };
  if (maxErr <= 0.02) return { level: 'close', reason: 'value' };
  return { level: 'wrong' };
}
function compareTuple(expVal, usrVal, precision, ctx) {
  if (!usrVal || usrVal.kind !== 'tuple') return { level: 'wrong' };
  if (expVal.items.length !== usrVal.items.length) return { level: 'wrong' };
  let worst = 'right';
  for (let i = 0; i < expVal.items.length; i++) {
    if (expVal.items[i].kind !== usrVal.items[i].kind) return { level: 'wrong' };
    const c = compareOne(expVal.items[i], usrVal.items[i], precision, ctx);
    if (c.level === 'wrong' || c.level === 'incomplete') return { level: 'wrong' };
    if (c.level === 'close') worst = 'close';
  }
  return worst === 'close' ? { level: 'close', reason: 'value' } : { level: 'right' };
}
function relVars(v) {
  const set = new Set();
  for (const branch of v.branches) for (const c of branch) { collectVars(c.l, set); collectVars(c.r, set); }
  return set;
}
function relConsts(v) {
  const arr = [];
  for (const branch of v.branches) for (const c of branch) { collectConsts(c.l, arr); collectConsts(c.r, arr); }
  return arr;
}
function relTruth(branches, env) {
  for (const branch of branches) {
    let ok = true;
    for (const c of branch) {
      const l = evalNode(c.l, env), r = evalNode(c.r, env);
      if (!isFinite(l) || !isFinite(r)) return null;
      let t;
      if (c.op === '<') t = l < r - 1e-10;
      else if (c.op === '>') t = l > r + 1e-10;
      else if (c.op === '<=') t = l <= r + 1e-10;
      else if (c.op === '>=') t = l >= r - 1e-10;
      else t = false;
      if (!t) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}
function buildRelSamples(vars, consts) {
  const sorted = consts.slice().sort(function (a, b) { return a - b; });
  const uniq = [];
  for (const c of sorted) if (!uniq.length || Math.abs(c - uniq[uniq.length - 1]) > 1e-10) uniq.push(c);
  const vals = [];
  if (!uniq.length) vals.push(-2.3, -1, 0, 1, 2.3);
  else {
    const offs = [0, -2.3, -0.71, -0.13, 0.17, 0.59, 1.37, 3.11];
    for (const c of uniq) for (const o of offs) vals.push(c + o);
    for (let i = 0; i + 1 < uniq.length; i++) vals.push((uniq[i] + uniq[i + 1]) / 2);
    vals.push(uniq[0] - 5, uniq[uniq.length - 1] + 5);
  }
  const seen = new Set(), clean = [];
  for (const v of vals) {
    const k = Math.round(v * 1e6);
    if (seen.has(k)) continue;
    seen.add(k); clean.push(v);
  }
  if (vars.length === 1) return clean.map(function (v) { const e = {}; e[vars[0]] = v; return e; });
  if (vars.length === 2) {
    const base = clean.slice(0, 9), out = [];
    for (const a of base) for (const b of base) { if (out.length >= 70) break; const e = {}; e[vars[0]] = a; e[vars[1]] = b; out.push(e); }
    return out;
  }
  return [];
}
function compareRelation(expVal, usrVal) {
  if (!usrVal || usrVal.kind !== 'relation') return { level: 'wrong' };
  const ve = relVars(expVal), vu = relVars(usrVal);
  if (!varsEqual(ve, vu)) return { level: 'wrong' };
  const vars = Array.from(ve).sort();
  const samples = buildRelSamples(vars, relConsts(expVal).concat(relConsts(usrVal)));
  if (!samples.length) return { level: 'wrong' };
  let valid = 0, diff = 0, userTrue = 0, expTrue = 0, userSubset = true;
  for (const env of samples) {
    const E = relTruth(expVal.branches, env), U = relTruth(usrVal.branches, env);
    if (E === null || U === null) continue;
    valid++;
    if (E) expTrue++;
    if (U) userTrue++;
    if (U && !E) userSubset = false;
    if (E !== U) diff++;
  }
  if (valid < 3) return { level: 'wrong' };
  if (diff === 0) return { level: 'right' };
  if (userSubset && userTrue > 0 && userTrue < expTrue) return { level: 'incomplete', reason: 'solutions' };
  return { level: 'wrong' };
}
function compareOne(expVal, usrVal, precision, ctx) {
  if (!expVal || !usrVal || usrVal.unparsed) return { level: 'wrong' };
  if (expVal.kind === 'alt') {
    let best = { level: 'wrong' };
    for (const alt of expVal.alternatives) {
      const c = compareOne(alt, usrVal, precision, ctx);
      if (c.level === 'right') return c;
      if (c.level === 'close') best = c;
    }
    return best;
  }
  if (expVal.kind === 'expr') {
    if (usrVal.kind === 'expr') return compareExprNodes(expVal.ast, usrVal.ast, expVal, precision);
    if (usrVal.kind === 'equation') {
      if (ctx && ctx.label && ctx.label.kind === 'math') {
        const simple = /^\s*([a-zA-Z])\s*$/.exec(String(ctx.label.raw || ''));
        if (simple) {
          const lv = simple[1].toLowerCase();
          if (!collectVars(expVal.ast).has(lv)) {
            const labAst = { t: 'var', name: lv };
            const expEq = { kind: 'equation', lhs: { kind: 'expr', ast: labAst, tex: lv }, rhs: expVal, tex: '' };
            return compareEquation(expEq, usrVal, precision);
          }
        }
      }
      if (!ctx || !ctx.label) return compareExprNodes(expVal.ast, usrVal.rhs.ast, expVal, precision);
      return { level: 'wrong' };
    }
    return { level: 'wrong' };
  }
  if (expVal.kind === 'equation') {
    if (usrVal.kind === 'equation') return compareEquation(expVal, usrVal, precision);
    return { level: 'wrong' };
  }
  if (expVal.kind === 'relation') return compareRelation(expVal, usrVal);
  if (expVal.kind === 'tuple') return compareTuple(expVal, usrVal, precision, ctx);
  return { level: 'wrong' };
}

// ---- reading what the user typed ---------------------------------------
function userMathString(raw) {
  let s = String(raw || '');
  s = s.replace(/\\text\s*\{\s*(or|and)\s*\}/gi, ' $1 ');
  s = s.replace(/\$/g, ' ');
  return texToExpr(s);
}
function parseRelationChainString(t) {
  const rel = splitTopOps(t, REL_OPS);
  if (!rel.ops.length) return null;
  const exprs = [];
  for (const seg of rel.segs) {
    const ast = parseExprText(seg);
    if (!ast) return null;
    exprs.push(ast);
  }
  const out = [];
  for (let i = 0; i < rel.ops.length; i++) out.push({ l: exprs[i], r: exprs[i + 1], op: normRelOp(rel.ops[i]) });
  return out;
}
function parseUserRelationString(mstr) {
  const parts = splitTop(mstr, { words: true });
  const branches = [];
  let cur = [];
  for (const p of parts) {
    if (p.sep === 'or') { if (cur.length) branches.push(cur); cur = []; }
    const chain = parseRelationChainString(p.text);
    if (!chain) return null;
    cur = cur.concat(chain);
  }
  if (cur.length) branches.push(cur);
  if (!branches.length) return null;
  return { kind: 'relation', branches: branches, tex: mstr };
}
function parseUserValue(raw) {
  const clean = stripValueText(raw).clean;
  if (!clean) return null;
  const mstr = userMathString(clean);
  if (mstr === null || mstr === undefined) return null;
  const logical = splitTop(mstr, { words: true });
  let hasRel = false;
  for (const p of logical) { if (splitTopOps(p.text, REL_OPS).ops.length) { hasRel = true; break; } }
  if (hasRel) return parseUserRelationString(mstr);
  const inner = unwrapOuter(mstr);
  if (inner !== null) {
    const parts = splitTop(inner, { comma: true });
    if (parts.length > 1) {
      const items = [];
      for (const pt of parts) {
        let v = parseUserValue(pt.text);
        if (!v || v.kind === 'tuple' || v.kind === 'relation' || v.kind === 'alt') {
          const ast = parseExprText(pt.text);
          if (!ast) return null;
          v = { kind: 'expr', ast: ast, tex: pt.text, approx: false, decimals: null };
        }
        items.push(v);
      }
      return { kind: 'tuple', items: items, tex: clean };
    }
  }
  const eq = splitTopOps(mstr, ['=']);
  if (eq.ops.length === 1) {
    const l = parseExprText(eq.segs[0]), r = parseExprText(eq.segs[1]);
    if (l && r) return { kind: 'equation', lhs: { kind: 'expr', ast: l, tex: eq.segs[0] }, rhs: { kind: 'expr', ast: r, tex: eq.segs[1] }, tex: clean };
    return null;
  }
  if (eq.ops.length > 1) return null;
  const ast = parseExprText(mstr);
  if (!ast) return null;
  return { kind: 'expr', ast: ast, tex: clean, approx: false, decimals: null };
}
function stripLeadingLabel(text, label) {
  if (!label) return text;
  const eq = splitTopOps(cleanSpacing(text), ['\\approx', '\\simeq', '=']);
  if (!eq.ops.length) return text;
  const target = normLabelKey(label.raw || label.tex || label.text || '');
  if (!target) return text;
  const lk = normLabelKey(eq.segs[0]);
  if (!lk) return text;
  if (lk === target) return eq.segs.slice(1).join('=');
  if (label.kind === 'part' && lk === target.replace(/^part/, '')) return eq.segs.slice(1).join('=');
  return text;
}

// ---- grading ------------------------------------------------------------
function valueVars(v, set) {
  set = set || new Set();
  if (!v) return set;
  if (v.kind === 'expr') collectVars(v.ast, set);
  else if (v.kind === 'equation') { collectVars(v.lhs.ast, set); collectVars(v.rhs.ast, set); }
  else if (v.kind === 'relation') { relVars(v).forEach(function (x) { set.add(x); }); }
  else if (v.kind === 'tuple') v.items.forEach(function (it) { valueVars(it, set); });
  else if (v.kind === 'alt') v.alternatives.forEach(function (it) { valueVars(it, set); });
  return set;
}
function gradeRequirement(field, raw, spec) {
  let rawT = String(raw === undefined || raw === null ? '' : raw).trim();
  if (!rawT) return { status: 'empty' };
  rawT = rawT.replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1');
  const expVals = field.values, mode = field.mode, precision = spec.precision;
  if (mode === 'single' && expVals.length === 1 && expVals[0].kind === 'relation') {
    const t = cleanSpacing(stripLeadingLabel(rawT, field.label));
    if (!t) return { status: 'empty' };
    const uv = parseUserValue(t);
    if (!uv) return { status: 'wrong' };
    const cmp = compareOne(expVals[0], uv, precision, { label: field.label });
    return { status: cmp.level === 'right' || cmp.level === 'close' || cmp.level === 'incomplete' ? cmp.level : 'wrong', reason: cmp.reason };
  }
  const expVars = new Set();
  const expUnitWords = [];
  let expDegrees = false;
  expVals.forEach(function (v) {
    valueVars(v, expVars);
    (v.units || []).forEach(function (u) {
      const t = String(u).toLowerCase();
      if (t.indexOf('°') >= 0) expDegrees = true;
      t.split(/[^a-z0-9]+/).forEach(function (w) { if (w) expUnitWords.push(w); });
    });
  });
  const expHasUnits = expVals.some(function (v) { return v.units && v.units.length > 0; });
  const allowUnitStrip = expHasUnits && expVars.size === 0;
  function looksLikeTypedUnit(rest, before) {
    const r = rest.toLowerCase();
    if (expDegrees && /^(?:°|deg(?:ree)?s?\b)/.test(r)) return true;
    for (const w of expUnitWords) {
      if (r.indexOf(w) !== 0) continue;
      const nx = r[w.length] || '';
      if (!/[a-z]/.test(nx) || w.length === 1) return true;
    }
    return false;
  }
  function hasExtraVars(uv) {
    if (!uv) return true;
    const uvVars = valueVars(uv);
    return uvVars.size > 0 && Array.from(uvVars).some(function (x) { return !expVars.has(x); });
  }
  function readUser(t) {
    let uv = parseUserValue(t);
    if (allowUnitStrip && hasExtraVars(uv)) {
      // drop a typed unit at the latest point where the part before it still parses cleanly
      for (let i = t.length - 1; i >= 1; i--) {
        const c = t[i];
        if (!/[a-zA-Z°µΩ]/.test(c)) continue;
        const before = t.slice(0, i).trim();
        const rest = t.slice(i).trim();
        if (!before || !rest) continue;
        if (/[=<>]/.test(rest)) continue;
        if (!/^[a-zA-Z°µΩ][a-zA-Z0-9°µΩ% \t\/\^\*·\.\-\{\}\(\)]*$/.test(rest)) continue;
        if (!looksLikeTypedUnit(rest, before)) continue;
        const uv2 = parseUserValue(before);
        if (uv2 && !hasExtraVars(uv2)) { uv = uv2; break; }
      }
    }
    return uv;
  }
  const pieces = splitTop(rawT, { comma: true, semi: true, words: true });
  const usr = [];
  for (const p of pieces) {
    const t = cleanSpacing(stripLeadingLabel(p.text, field.label));
    if (!t) continue;
    const uv = readUser(t);
    if (!uv) usr.push({ unparsed: true, raw: p.text });
    else usr.push(uv);
  }
  if (!usr.length) return { status: 'empty' };
  const ctx = { label: field.label };
  if (mode === 'single') {
    if (usr.length !== 1) return { status: 'wrong', reason: 'extra' };
    const cmp = compareOne(expVals[0], usr[0], precision, ctx);
    return { status: cmp.level === 'right' || cmp.level === 'close' || cmp.level === 'incomplete' ? cmp.level : 'wrong', reason: cmp.reason };
  }
  if (mode === 'ordered') {
    let matched = 0;
    for (let i = 0; i < usr.length; i++) {
      if (i >= expVals.length) return matched > 0 ? { status: 'partial' } : { status: 'wrong' };
      const cmp = compareOne(expVals[i], usr[i], precision, ctx);
      if (cmp.level === 'right') { matched++; continue; }
      if (cmp.level === 'close') return { status: 'close', reason: cmp.reason || 'value' };
      return matched > 0 ? { status: 'partial' } : { status: 'wrong' };
    }
    if (matched === expVals.length) return { status: 'right' };
    return matched > 0 ? { status: 'incomplete' } : { status: 'wrong' };
  }
  // unordered set of answers: all expected values must be present, and no extras
  const used = usr.map(function () { return false; });
  let matched = 0, closeCand = null;
  for (const ev of expVals) {
    let rightIdx = -1, closeIdx = -1, closeReason = null;
    for (let j = 0; j < usr.length; j++) {
      if (used[j] || usr[j].unparsed) continue;
      const cmp = compareOne(ev, usr[j], precision, ctx);
      if (cmp.level === 'right') { rightIdx = j; break; }
      if (cmp.level === 'close' && closeIdx < 0) { closeIdx = j; closeReason = cmp.reason || 'value'; }
    }
    if (rightIdx >= 0) { used[rightIdx] = true; matched++; }
    else if (closeIdx >= 0 && !closeCand) closeCand = { reason: closeReason };
  }
  const extras = usr.length - matched;
  if (matched === expVals.length && extras === 0) return { status: 'right' };
  if (matched > 0 && extras === 0) return { status: 'incomplete' };
  if (closeCand && extras === expVals.length - matched) return { status: 'close', reason: closeCand.reason };
  if (matched === 0 && closeCand && extras < expVals.length) return { status: 'close', reason: closeCand.reason, missing: true };
  if (matched > 0) return { status: 'partial' };
  if (closeCand) return { status: 'close', reason: closeCand.reason };
  return { status: 'wrong' };
}
function normalizeValues(spec, values) {
  const out = {};
  if (values && typeof values === 'object' && !Array.isArray(values)) {
    spec.fields.forEach(function (f) { out[f.key] = values[f.key] === undefined || values[f.key] === null ? '' : String(values[f.key]); });
    return out;
  }
  if (Array.isArray(values)) {
    spec.fields.forEach(function (f, i) { out[f.key] = values[i] === undefined || values[i] === null ? '' : String(values[i]); });
    return out;
  }
  const str = values === undefined || values === null ? '' : String(values);
  if (spec.fields.length) out[spec.fields[0].key] = str;
  return out;
}
function labelName(f) {
  if (!f.label) return 'answer';
  if (f.label.kind === 'coord') return 'point';
  if (f.label.kind === 'math') return String(f.label.tex || '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}\s]/g, '') || 'answer';
  return String(f.label.text || 'answer').replace(/^part/, '');
}
function grade(q, values) {
  const spec = analyze(q);
  if (!spec.checkable) return { status: 'unchecked', message: 'This answer is not checked automatically.' };
  const vals = normalizeValues(spec, values);
  let any = false;
  spec.fields.forEach(function (f) { if (String(vals[f.key] || '').trim()) any = true; });
  if (!any) return { status: 'empty', message: 'Type something first, then press Check.' };
  const results = spec.fields.map(function (f) { return gradeRequirement(f, vals[f.key], spec); });
  const statuses = results.map(function (r) { return r.status; });
  if (statuses.every(function (s) { return s === 'right'; })) {
    if (spec.unchecked.length) return { status: 'partial', message: 'Your checked parts match. This answer also has a written part, so reveal it to compare.' };
    return { status: 'right', message: 'Correct! That matches the answer. Reveal to see the full working.' };
  }
  const missing = [], incomplete = [], close = [], partial = [], wrong = [];
  results.forEach(function (r, i) {
    const f = spec.fields[i];
    if (r.status === 'empty') missing.push(labelName(f));
    else if (r.status === 'incomplete') incomplete.push(labelName(f));
    else if (r.status === 'close') close.push(r);
    else if (r.status === 'partial') partial.push(labelName(f));
    else if (r.status === 'wrong') wrong.push(labelName(f));
  });
  if (wrong.length) return { status: 'wrong', message: 'Not quite. Check your working and try again, or reveal the answer.' };
  if (partial.length) return { status: 'partial', message: 'Partly right. Some parts match, but something is still wrong. Check your working and try again.' };
  if (close.length) {
    if (missing.length || incomplete.length) return { status: 'incomplete', message: 'Almost there. Some values are close, but parts of the answer are still missing.' };
    const sign = close.some(function (r) { return r.reason === 'sign'; });
    if (close.some(function (r) { return r.missing; })) return { status: 'close', message: 'Close! Check your rounding and give all the values, separated by commas or "or".' };
    if (sign) return { status: 'close', message: 'Close! The size is right, but check the sign.' };
    return { status: 'close', message: 'Close! Check your rounding or arithmetic, then try again.' };
  }
  if (incomplete.length || missing.length) {
    const labels = incomplete.concat(missing);
    let msg = 'Incomplete. You have part of the answer, but some values or parts are missing.';
    if (labels.length === 1 && labels[0] && labels[0] !== 'answer') msg = 'Incomplete. You still need to give ' + labels[0] + '.';
    return { status: 'incomplete', message: msg };
  }
  return { status: 'wrong', message: 'Not quite. Check your working and try again, or reveal the answer.' };
}

// ---- live preview: typed text to latex ----------------------------------
function fallbackLatex(s) {
  const t = String(s || '').replace(/[\\{}]/g, ' ').replace(/[<>]/g, ' ').trim();
  return t ? '\\text{' + t + '}' : '';
}
function previewAtom(seg) {
  const ast = parseExprText(seg);
  if (!ast) return fallbackLatex(seg);
  return astToTex(ast, 0, false);
}
function previewLatex(raw, depth) {
  const clean = cleanSpacing(raw);
  if (!clean) return '';
  if ((depth || 0) > 6) return fallbackLatex(clean);
  const parts = splitTop(clean, { comma: true, semi: true, words: true });
  if (parts.length > 1) {
    let out = '';
    parts.forEach(function (p, i) {
      if (i > 0) out += p.sep === 'or' ? ' \\text{ or } ' : p.sep === 'and' ? ' \\text{ and } ' : p.sep === ',' ? ', \\; ' : '; \\; ';
      out += previewLatex(p.text, (depth || 0) + 1);
    });
    return out;
  }
  const mstr = userMathString(clean);
  if (mstr === null || mstr === undefined) return fallbackLatex(clean);
  const inner = unwrapOuter(mstr);
  if (inner !== null) {
    const ps = splitTop(inner, { comma: true });
    if (ps.length > 1) return '\\left(' + ps.map(function (p) { return previewAtom(p.text); }).join(', ') + '\\right)';
  }
  const rel = splitTopOps(mstr, REL_OPS);
  if (rel.ops.length) {
    let out = '';
    for (let i = 0; i < rel.segs.length; i++) {
      out += previewAtom(rel.segs[i]);
      if (i < rel.ops.length) {
        const op = normRelOp(rel.ops[i]);
        out += op === '<=' ? ' \\le ' : op === '>=' ? ' \\ge ' : ' ' + op + ' ';
      }
    }
    return out;
  }
  const eq = splitTopOps(mstr, ['=']);
  if (eq.ops.length >= 1) return eq.segs.map(function (s) { return previewLatex(s, (depth || 0) + 1); }).join(' = ');
  return previewAtom(mstr);
}
function toLatex(input) {
  try { return previewLatex(String(input || ''), 0); } catch (e) { return ''; }
}

MC.AnswerCheck = {
  analyze: analyze,
  checkable: checkable,
  grade: grade,
  toLatex: toLatex,
};

})(typeof window !== 'undefined' ? window : globalThis);
