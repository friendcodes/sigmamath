/* Plain Node tests for the light marking engine. No dependencies. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const files = [
  'assets/core.js',
  'assets/graph.js',
  'assets/topics-algebra.js',
  'assets/topics-calculus.js',
  'assets/topics-stats.js',
  'assets/lds.js',
  'assets/topics-mechanics.js',
  'assets/legacy.js',
  'assets/engine.js',
  'assets/answer-check.js',
  'assets/mistake-detector.js',
  'assets/mistake-topics.js',
];
const ctx = vm.createContext({
  console, Math, Number, String, Array, Object, Set, Map, WeakMap, JSON,
  isFinite, parseFloat, RegExp, Error, Date,
});
for (const file of files) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}
const MC = ctx.MC;

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok - ' + name);
  } catch (e) {
    console.error('FAIL - ' + name);
    console.error(e && e.stack ? e.stack : e);
    process.exitCode = 1;
  }
}
function grade(q, answer) {
  return MC.AnswerCheck.grade(q, answer);
}
const AI = MC.AnswerCheck._internal;
const DI = MC.MistakeDetector._internal;
// turn a derivative AST into a plain expression string the parser can read
function toExpr(n) {
  while (n && n.t === 'group') n = n.a;
  if (!n) return '0';
  switch (n.t) {
    case 'num': return n.raw === 'e' ? 'e' : String(n.v);
    case 'var': return n.name;
    case 'neg': return '(-(' + toExpr(n.a) + '))';
    case 'add': return '(' + toExpr(n.a) + '+' + toExpr(n.b) + ')';
    case 'sub': return '(' + toExpr(n.a) + '-' + toExpr(n.b) + ')';
    case 'mul': return '(' + toExpr(n.a) + '*' + toExpr(n.b) + ')';
    case 'div': return '(' + toExpr(n.a) + ')/(' + toExpr(n.b) + ')';
    case 'pow': return '(' + toExpr(n.a) + ')^(' + toExpr(n.b) + ')';
    case 'call': return n.f + '(' + toExpr(n.a) + ')';
    default: return '0';
  }
}
function astMul(a, b) { return { t: 'mul', a: a, b: b }; }
function astNum(v) { return { t: 'num', v: v, raw: String(v) }; }
function expectRight(q, answer, name) {
  test(name || ('correct: ' + answer), () => {
    const r = grade(q, answer);
    assert.equal(r.status, 'right');
  });
}
function expectMistake(q, answer, ruleId, name) {
  test(name || ('mistake ' + ruleId + ': ' + answer), () => {
    const r = grade(q, answer);
    assert.notEqual(r.status, 'right');
    assert.ok(r.mistake, 'expected mistake feedback');
    assert.equal(r.mistake.ruleId, ruleId);
    assert.ok(r.mistake.message && r.mistake.message.length > 10);
    assert.ok(r.mistake.hint && r.mistake.hint.length > 5);
  });
}

// ---- expression equivalence ---------------------------------------------
const equivPairs = [
  ['2x + 2x', '4x'],
  ['x + x', '2x'],
  ['3(x + 2)', '3x + 6'],
  ['x^2 * x^3', 'x^5'],
  ['x(x + 1)', 'x^2 + x'],
];
for (const [a, b] of equivPairs) {
  test('equivalent: ' + a + ' == ' + b, () => {
    const q = { prompt: 'Simplify the expression.', answerTex: a };
    const r = grade(q, b);
    assert.equal(r.status, 'right');
  });
}
test('not equivalent: 3(x + 2) != 3x + 2', () => {
  const q = { prompt: 'Simplify the expression.', answerTex: '3x + 6' };
  assert.equal(grade(q, '3x + 2').status, 'wrong');
});

// ---- chain rule ----------------------------------------------------------
const chainQ = { topicId: 'diff-single-rule', prompt: 'Differentiate $y = (3x + 2)^5$.', answerTex: '15(3x+2)^4' };
expectRight(chainQ, '15(3x+2)^4', 'chain rule correct');
expectMistake(chainQ, '5(3x+2)^4', 'missing-inner-derivative', 'chain rule missing inner derivative');
expectMistake(chainQ, '15(3x+2)^5', 'unchanged-power', 'chain rule unchanged power');
expectMistake(chainQ, '3(3x+2)^4', 'missing-power-multiplier', 'chain rule missing power multiplier');
expectMistake(chainQ, '15(3x+2)^4 + C', 'unnecessary-integration-constant', 'chain rule extra +C');
expectMistake(chainQ, '(3x+2)^6/18', 'confused-differentiation-integration', 'chain rule integration instead of differentiation');

// same rules must work with different values and signs
const chainVariants = [
  { prompt: 'Differentiate $y = (2x + 1)^4$.', answerTex: '8(2x+1)^3', right: '8(2x+1)^3', inner: '4(2x+1)^3', unchanged: '8(2x+1)^4', powerMissing: '2(2x+1)^3' },
  { prompt: 'Differentiate $y = (5x - 3)^6$.', answerTex: '30(5x-3)^5', right: '30(5x-3)^5', inner: '6(5x-3)^5', unchanged: '30(5x-3)^6', powerMissing: '5(5x-3)^5' },
  { prompt: 'Differentiate $y = (7x + 2)^3$.', answerTex: '21(7x+2)^2', right: '21(7x+2)^2', inner: '3(7x+2)^2', unchanged: '21(7x+2)^3', powerMissing: '7(7x+2)^2' },
];
for (const v of chainVariants) {
  const q = { topicId: 'diff-single-rule', prompt: v.prompt, answerTex: v.answerTex };
  expectRight(q, v.right);
  expectMistake(q, v.inner, 'missing-inner-derivative');
  expectMistake(q, v.unchanged, 'unchanged-power');
  expectMistake(q, v.powerMissing, 'missing-power-multiplier');
}
test('ambiguous chain coefficient is not reported with high confidence', () => {
  const q = { topicId: 'diff-single-rule', prompt: 'Differentiate $y = (3x + 2)^3$.', answerTex: '9(3x+2)^2' };
  const r = grade(q, '3(3x+2)^2');
  assert.equal(r.status, 'wrong');
  assert.ok(r.mistake);
  assert.ok(r.mistake.confidence < 0.8);
});

// ---- basic differentiation ----------------------------------------------
const basicQ = { topicId: 'diff-essentials', prompt: 'Differentiate $x^4$.', answerTex: '4x^3' };
expectRight(basicQ, '4x^3', 'basic differentiation correct');
expectMistake(basicQ, 'x^3', 'missing-power-multiplier', 'basic differentiation missing multiplier');
expectMistake(basicQ, '4x^4', 'unchanged-power', 'basic differentiation unchanged power');
expectRight({ topicId: 'diff-essentials', prompt: 'Differentiate $2x^4$.', answerTex: '8x^3' }, '8x^3');
expectMistake({ topicId: 'diff-essentials', prompt: 'Differentiate $2x^4$.', answerTex: '8x^3' }, '2x^3', 'missing-power-multiplier');

// ---- algebra: expanding brackets ----------------------------------------
const expandQ = { topicId: 'algebra', prompt: 'Expand $3(x + 2)$.', answerTex: '3x + 6' };
expectRight(expandQ, '3x + 6', 'expansion correct');
expectMistake(expandQ, '3x + 2', 'incomplete-expansion', 'expansion incomplete');
expectMistake(expandQ, '3x - 6', 'sign-error', 'expansion sign error');
expectMistake(expandQ, 'x + 6', 'incomplete-expansion', 'expansion multiplied only constant');
const expandQ2 = { topicId: 'algebra', prompt: 'Expand $2(x - 5)$.', answerTex: '2x - 10' };
expectRight(expandQ2, '2x - 10');
expectMistake(expandQ2, '2x - 5', 'incomplete-expansion');
expectMistake(expandQ2, '2x + 10', 'sign-error');
const expandQ3 = { topicId: 'algebra', prompt: 'Expand $(x + 2)(x + 3)$.', answerTex: 'x^2 + 5x + 6', tex: '(x + 2)(x + 3)' };
expectMistake(expandQ3, 'x^2 + 6', 'missing-cross-terms', 'expansion missing cross terms');
expectMistake(expandQ3, 'x^2 + 5x - 6', 'sign-error');

// ---- integration ---------------------------------------------------------
const intQ = { topicId: 'indefinite-integrals', prompt: 'Find $\\int x^3\\,dx$.', answerTex: '\\frac{x^4}{4} + C' };
expectRight(intQ, 'x^4/4 + C', 'integration correct');
expectMistake(intQ, 'x^4/4', 'missing-integration-constant', 'integration missing +C');
expectMistake(intQ, 'x^4 + C', 'forgot-divide-new-power', 'integration forgot divide by new power');
expectMistake(intQ, 'x^3/4 + C', 'forgot-increase-power', 'integration forgot to increase power');
expectMistake(intQ, 'x^3 + C', 'confused-differentiation-integration', 'integration differentiated instead');
const constIntQ = { topicId: 'indefinite-integrals', prompt: 'Find $\\int 5\\,dx$.', answerTex: '5x + C' };
expectRight(constIntQ, '5x + C');
expectMistake(constIntQ, '5 + C', 'forgot-increase-power', 'integration of constant kept constant');
expectMistake(constIntQ, '5x', 'missing-integration-constant');

// ---- sign slips and trig derivatives ------------------------------------
const sinQ = { topicId: 'diff-essentials', prompt: 'Differentiate $\\sin x$.', answerTex: '\\cos x' };
expectRight(sinQ, 'cos x');
expectMistake(sinQ, '-cos x', 'trig-sign', 'sin derivative wrong sign');
const cosQ = { topicId: 'diff-essentials', prompt: 'Differentiate $\\cos x$.', answerTex: '-\\sin x' };
expectRight(cosQ, '-sin x');
expectMistake(cosQ, 'sin x', 'trig-sign', 'cos derivative missing minus');

// ---- honest feedback / edge cases ---------------------------------------
test('unrecognised wrong answer gets a low-confidence general hint', () => {
  const q = { topicId: 'diff-essentials', prompt: 'Differentiate $x^4$.', answerTex: '4x^3' };
  const r = grade(q, '7x^2');
  assert.equal(r.status, 'wrong');
  assert.ok(r.mistake);
  assert.equal(r.mistake.ruleId, null);
  assert.ok(r.mistake.confidence < 0.5);
});
test('empty input is handled as empty', () => {
  const r = grade(chainQ, '');
  assert.equal(r.status, 'empty');
  assert.equal(r.mistake, undefined);
});
test('invalid expression does not crash and asks for notation check', () => {
  const r = grade(chainQ, '3x++*(');
  assert.equal(r.status, 'wrong');
  assert.ok(r.mistake);
  assert.equal(r.mistake.ruleId, 'unreadable');
  assert.ok(r.mistake.confidence <= 0.5);
});
test('unsupported question type falls back without a false claim', () => {
  const q = { prompt: 'Find the mean of the data.', answerTex: '4' };
  const r = grade(q, '5');
  assert.equal(r.status, 'wrong');
  assert.equal(r.mistake, undefined);
  assert.ok(!/chain rule|power rule|bracket/.test(r.message));
});
test('question metadata describes chain rule questions', () => {
  const meta = MC.MistakeDetector.describeQuestion(chainQ);
  assert.equal(meta.kind, 'differentiation');
  assert.equal(meta.subtopic, 'chain-rule');
  assert.ok(meta.feedbackRules.some(r => r.id === 'missing-inner-derivative'));
  assert.ok(meta.feedbackRules.some(r => r.id === 'unchanged-power'));
});

// ---- existing answer-check behaviour -------------------------------------
const existing = [
  [{ prompt: 'Work out the answer as a fraction.', answerTex: '3/4' }, '0.75'],
  [{ prompt: 'Find the equation of the line.', answerTex: 'y = 2x + 1' }, 'y=2x+1'],
  [{ prompt: 'Solve for x.', answerTex: 'x = 1 \\text{ or } x = 2' }, 'x = 2 or x = 1'],
  [{ prompt: 'Find the coordinates.', answerTex: '(3, -2)' }, '(3,-2)'],
  [{ prompt: 'Give your answer in surd form.', answerTex: '2\\sqrt{5}' }, 'sqrt(20)'],
];
for (const [q, ans] of existing) {
  expectRight(q, ans, 'existing answer-check: ' + ans);
}
test('existing wrong answer still marked wrong', () => {
  const r = grade({ prompt: 'Find x.', answerTex: 'x = 5' }, 'x = 6');
  assert.equal(r.status, 'wrong');
});

// ---- generated questions keep working and carry metadata ----------------
for (const topicId of ['indefinite-integrals', 'diff-essentials', 'diff-single-rule']) {
  test('generated question still checks: ' + topicId, () => {
    const q = MC.generate(topicId, 12345, 2);
    assert.ok(q.marking && q.marking.kind, 'generated question should have marking metadata');
    const spec = MC.AnswerCheck.analyze(q);
    assert.ok(spec.checkable);
    const ans = {};
    spec.fields.forEach(f => { ans[f.key] = f.sample; });
    const r = MC.AnswerCheck.grade(q, ans);
    assert.equal(r.status, 'right');
  });
}

// ---- product rule with varied values ------------------------------------
const productCases = [
  { a: 2, b: 3 }, { a: 4, b: -2 }, { a: 3, b: 5 }, { a: 5, b: 2 },
];
for (const { a, b } of productCases) {
  const q = {
    topicId: 'diff-single-rule',
    prompt: 'Differentiate $y = x^{' + a + '} e^{' + b + 'x}$.',
    answerTex: a + 'x^(' + (a - 1) + ')*e^(' + b + 'x) + (' + b + ')*x^(' + a + ')*e^(' + b + 'x)',
  };
  const tag = 'product x^' + a + ' e^' + b + 'x';
  expectMistake(q, a * b + 'x^(' + (a - 1) + ')*e^(' + b + 'x)', 'product-of-derivatives', tag + ': product of derivatives');
  expectMistake(q, a + 'x^(' + (a - 1) + ')*e^(' + b + 'x)', 'product-missing-second-term', tag + ': missing second term');
  expectMistake(q, '(' + b + ')*x^(' + a + ')*e^(' + b + 'x)', 'product-missing-first-term', tag + ': missing first term');
  expectMistake(q, a + 'x^(' + (a - 1) + ')*e^(' + b + 'x) - (' + b + ')*x^(' + a + ')*e^(' + b + 'x)', 'product-sign-error', tag + ': wrong sign');
}

// ---- quotient rule with varied values -----------------------------------
const quotientCases = [
  { a: 2, b: 1, c: 3, d: -2 }, { a: 4, b: -3, c: 1, d: 5 },
  { a: 1, b: 2, c: 2, d: 7 }, { a: 5, b: 4, c: 3, d: 1 },
];
for (const { a, b, c, d } of quotientCases) {
  const num = a * d - b * c;
  const den = '(' + c + 'x+(' + d + '))';
  const q = {
    topicId: 'diff-single-rule',
    prompt: 'Differentiate $y = \\frac{' + a + 'x + ' + b + '}{' + c + 'x + ' + d + '}$.',
    answerTex: '\\frac{' + num + '}{' + den + '^2}',
  };
  const tag = 'quotient (' + a + 'x+' + b + ')/(' + c + 'x+' + d + ')';
  expectMistake(q, '-\\frac{' + num + '}{' + den + '^2}', 'quotient-sign-order-error', tag + ': wrong order/sign');
  expectMistake(q, '\\frac{' + (2 * a * c) + 'x+(' + (a * d + b * c) + ')}{' + den + '^2}', 'quotient-plus-error', tag + ': plus instead of minus');
  expectMistake(q, '\\frac{' + num + '}{' + den + '}', 'quotient-denominator-not-squared', tag + ': denominator not squared');
  expectMistake(q, a + '/' + c, 'quotient-derivatives-separately', tag + ': differentiated separately');
}

// ---- indices laws with varied values ------------------------------------
for (const [a, b] of [[3, 4], [5, -2], [2, 5], [4, 3]]) {
  const q = { topicId: 'indices-surds', prompt: 'Simplify $x^{' + a + '} \\times x^{' + b + '}$.', answerTex: 'x^(' + (a + b) + ')' };
  expectRight(q, 'x^(' + (a + b) + ')', 'indices multiply correct ' + a + ',' + b);
  expectMistake(q, 'x^(' + (a * b) + ')', 'powers-multiply-wrong', 'indices multiply wrong ' + a + ',' + b);
}
for (const [a, b] of [[7, 2], [8, 3], [5, -2], [9, 4]]) {
  const q = { topicId: 'indices-surds', prompt: 'Simplify $x^{' + a + '} / x^{' + b + '}$.', answerTex: 'x^(' + (a - b) + ')' };
  expectRight(q, 'x^(' + (a - b) + ')', 'indices divide correct ' + a + ',' + b);
  expectMistake(q, 'x^(' + (a / b) + ')', 'powers-divide-wrong', 'indices divide wrong ' + a + ',' + b);
  expectMistake(q, 'x^(' + (b - a) + ')', 'powers-divide-wrong-order', 'indices divide wrong order ' + a + ',' + b);
}
for (const [a, b] of [[2, 5], [3, 4], [2, -3], [4, 3]]) {
  const q = { topicId: 'indices-surds', prompt: 'Simplify $(x^{' + a + '})^{' + b + '}$.', answerTex: 'x^(' + (a * b) + ')' };
  expectRight(q, 'x^(' + (a * b) + ')', 'power of power correct ' + a + ',' + b);
  expectMistake(q, 'x^(' + (a + b) + ')', 'power-of-power-wrong', 'power of power wrong ' + a + ',' + b);
}
for (const n of [2, 3, 5]) {
  const q = { topicId: 'indices-surds', prompt: 'Write $x^{-' + n + '}$ as a fraction.', tex: 'x^{-' + n + '}', answerTex: '\\frac{1}{x^{' + n + '}}' };
  expectRight(q, '1/x^' + n, 'negative index correct ' + n);
  expectMistake(q, 'x^' + n, 'negative-index-sign', 'negative index positive power ' + n);
  expectMistake(q, '-x^' + n, 'negative-index-sign', 'negative index negative number ' + n);
}
for (const [m, n] of [[2, 3], [3, 5], [1, 4]]) {
  const q = { topicId: 'indices-surds', prompt: 'Simplify the expression. Give your answer as a single power of x.', answerTex: 'x^(' + m + '/' + n + ')' };
  expectRight(q, 'x^(' + m + '/' + n + ')', 'fractional index correct ' + m + '/' + n);
  expectMistake(q, 'x^(' + n + '/' + m + ')', 'fractional-index-swap', 'fractional index swapped ' + m + '/' + n);
}

// ---- varied generated product and quotient questions --------------------
let generatedProduct = 0;
let generatedQuotient = 0;
for (const level of [2, 3]) {
  for (let seed = 1; seed <= 40 && (generatedProduct < 14 || generatedQuotient < 14); seed++) {
    let q = null;
    try { q = MC.generate('diff-single-rule', seed * 7919, level); } catch (e) { q = null; }
    if (!q || !q.item) continue;
    const type = q.item.type;
    if (type !== 'single_product' && type !== 'single_quotient') continue;
    const rhs = String(q.tex || '').split('=').slice(1).join('=');
    const orig = DI.productOperands(AI.parseExprText(rhs));
    if (!orig) continue;
    const du = DI.diffAst(orig.u), dv = DI.diffAst(orig.v);
    if (!du || !dv) continue;
    // correct sample still grades right
    const spec = MC.AnswerCheck.analyze(q);
    const sample = {};
    spec.fields.forEach(f => { sample[f.key] = f.sample; });
    assert.equal(MC.AnswerCheck.grade(q, sample).status, 'right');
    if (type === 'single_product' && generatedProduct < 14) {
      generatedProduct++;
      const coef = orig.coef;
      const wrongs = [
        ['product-of-derivatives', toExpr(astMul(astNum(coef), astMul(du, dv)))],
        ['product-missing-second-term', toExpr(astMul(astNum(coef), astMul(du, orig.v)))],
        ['product-missing-first-term', toExpr(astMul(astNum(coef), astMul(orig.u, dv)))],
        ['product-sign-error', toExpr(astMul(astNum(coef), { t: 'sub', a: astMul(du, orig.v), b: astMul(orig.u, dv) }))],
      ];
      for (const [want, wrong] of wrongs) {
        const r = grade(q, wrong);
        assert.equal(r.status, 'wrong');
        assert.ok(r.mistake, 'expected feedback for ' + want + ' on ' + q.tex);
        const ok = r.mistake.ruleId === want || (r.mistake.ruleId === 'ambiguous-coefficient' && /product rule/i.test(r.mistake.title));
        assert.ok(ok, want + ' got ' + r.mistake.ruleId + ' on ' + q.tex);
      }
    }
    if (type === 'single_quotient' && generatedQuotient < 14) {
      generatedQuotient++;
      const u = toExpr(orig.u), v = toExpr(orig.v), ddu = toExpr(du), ddv = toExpr(dv);
      const wrongs = [
        ['quotient-sign-order-error', '(' + u + '*' + ddv + '-' + ddu + '*' + v + ')/(' + v + ')^2'],
        ['quotient-plus-error', '(' + ddu + '*' + v + '+' + u + '*' + ddv + ')/(' + v + ')^2'],
        ['quotient-denominator-not-squared', '(' + ddu + '*' + v + '-' + u + '*' + ddv + ')/(' + v + ')'],
        ['quotient-derivatives-separately', '(' + ddu + ')/(' + ddv + ')'],
      ];
      for (const [want, wrong] of wrongs) {
        const r = grade(q, wrong);
        assert.equal(r.status, 'wrong');
        assert.ok(r.mistake, 'expected feedback for ' + want + ' on ' + q.tex);
        assert.equal(r.mistake.ruleId, want, want + ' on ' + q.tex);
      }
    }
  }
}
test('generated product and quotient question counts', () => {
  assert.ok(generatedProduct >= 10, 'only ' + generatedProduct + ' product questions');
  assert.ok(generatedQuotient >= 10, 'only ' + generatedQuotient + ' quotient questions');
});

// ---- generated indices questions still check normally -------------------
for (const level of [1, 2, 3]) {
  test('generated indices-surds sample checks at level ' + level, () => {
    let checked = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const q = MC.generate('indices-surds', seed * 7919, level);
      const spec = MC.AnswerCheck.analyze(q);
      if (!spec.checkable) continue;
      const ans = {};
      spec.fields.forEach(f => { ans[f.key] = f.sample; });
      assert.equal(MC.AnswerCheck.grade(q, ans).status, 'right');
      checked++;
    }
    assert.ok(checked > 0);
  });
}

// ---- metadata for the new subtopics -------------------------------------
test('metadata describes product, quotient and indices questions', () => {
  const productMeta = MC.MistakeDetector.describeQuestion({ topicId: 'diff-single-rule', prompt: 'Differentiate $y = x^2 e^{3x}$.', answerTex: '2x e^{3x} + 3x^2 e^{3x}' });
  assert.equal(productMeta.subtopic, 'product-rule');
  assert.ok(productMeta.feedbackRules.some(r => r.id === 'product-of-derivatives'));
  const quotientMeta = MC.MistakeDetector.describeQuestion({ topicId: 'diff-single-rule', prompt: 'Differentiate $y = \\frac{x^2}{x+1}$.', answerTex: '\\frac{x^2+2x}{(x+1)^2}' });
  assert.equal(quotientMeta.subtopic, 'quotient-rule');
  assert.ok(quotientMeta.feedbackRules.some(r => r.id === 'quotient-sign-order-error'));
  const indicesMeta = MC.MistakeDetector.describeQuestion({ topicId: 'indices-surds', prompt: 'Simplify $x^3 \\times x^4$.', answerTex: 'x^7' });
  assert.equal(indicesMeta.kind, 'indices');
  assert.equal(indicesMeta.subtopic, 'indices-laws');
  assert.ok(indicesMeta.feedbackRules.some(r => r.id === 'powers-multiply-wrong'));
});

// ---- every topic: targeted feedback and self-marked fallback ------------
const ALL_TOPICS = [
  'proof', 'indices-surds', 'quadratics', 'simultaneous', 'inequalities', 'factor-theorem',
  'functions', 'transformations', 'partial-fractions', 'straight-lines', 'circles', 'parametric',
  'binomial', 'arithmetic', 'geometric', 'radians-sectors', 'trig-equations', 'trig-identities',
  'r-form', 'logarithms', 'exp-modelling', 'diff-essentials', 'tangents-normals',
  'stationary-points', 'optimisation', 'rates-of-change', 'diff-single-rule', 'diff-combined-rules',
  'diff-inverse-trig', 'parametric-calculus', 'diff-implicit', 'indefinite-integrals',
  'definite-area', 'volumes-revolution', 'integration-substitution', 'integration-parts',
  'integration-partial-fractions', 'differential-equations', 'numerical-methods', 'trapezium',
  'vectors-3d', 'vectors', 'sampling-methods', 'histograms', 'large-data-set', 'boxplots-outliers',
  'regression-correlation', 'data-summary', 'probability-rules', 'conditional-probability',
  'discrete-random-variables', 'binomial-distribution', 'normal-distribution',
  'correlation-hypothesis', 'hypothesis-testing', 'distance-time-graphs', 'suvat',
  'kinematics-calculus', 'vertical-motion', 'projectiles', 'newton-laws', 'inclined-planes',
  'work-energy-power', 'connected-particles', 'momentum-impulse', 'friction', 'moments',
];
function constOf(value) {
  if (!value || !value.ast) return null;
  try {
    if (AI.collectVars(value.ast).size) return null;
    const n = AI.evalNode(value.ast, {});
    return Number.isFinite(n) ? n : null;
  } catch (e) { return null; }
}
function doubleNumberText(s) {
  const m = String(s).match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  const nv = n === 0 ? 1 : n * 2;
  return String(s).slice(0, m.index) + String(nv) + String(s).slice(m.index + m[0].length);
}
function wrongForField(f) {
  const v = f.values[0];
  const kind = v.kind;
  if (kind === 'expr') {
    if (f.mode === 'single') {
      const n = constOf(v);
      if (n !== null) return String(n === 0 ? 1 : n * 2);
      return '2*(' + f.sample + ')';
    }
    const nums = f.values.map(function (x) { return constOf(x); });
    if (nums.every(function (x) { return x !== null; })) {
      const out = nums.map(function (n, i) { return i === 0 ? String(n === 0 ? 1 : n * 2) : String(n); });
      return f.mode === 'ordered' ? out.join(', ') : out.join(' or ');
    }
    return null;
  }
  if (kind === 'tuple') {
    const m = String(f.sample).match(/^\(([^,]+),\s*([^)]+)\)/);
    if (!m) return null;
    const a = m[1].trim(), b = m[2].trim();
    const first = a !== b ? '(' + b + ', ' + a + ')' : '(' + (Number(a) + 1) + ', ' + b + ')';
    return first + String(f.sample).slice(m[0].length);
  }
  if (kind === 'equation') {
    const s = String(f.sample);
    const i = s.lastIndexOf('=');
    if (i < 0) return null;
    const lhs = s.slice(0, i).trim();
    const rhs = s.slice(i + 1).trim();
    return lhs + ' = ' + (doubleNumberText(rhs) || ('(' + rhs + ') + 1'));
  }
  if (kind === 'relation') {
    const s = String(f.sample);
    const m = s.match(/\\le|\\ge|\\leq|\\geq|<=|>=|<|>/);
    if (m) {
      const flip = { '\\le': '>', '\\leq': '>', '\\ge': '<', '\\geq': '<', '<=': '>', '>=': '<', '<': '>', '>': '<' };
      return s.slice(0, m.index) + flip[m[0]] + s.slice(m.index + m[0].length);
    }
    return null;
  }
  return null;
}
function findWrongTrial(q, spec) {
  for (const f of spec.fields) {
    const wrong = wrongForField(f);
    if (!wrong) continue;
    const ans = {};
    spec.fields.forEach(function (ff) { ans[ff.key] = ff.sample; });
    ans[f.key] = wrong;
    const res = grade(q, ans);
    if (res.status !== 'right' && res.status !== 'empty') return { res: res, wrong: wrong, field: f.key };
  }
  return null;
}

test('every topic id has a tailored self-marked pack', () => {
  assert.equal(ALL_TOPICS.length, 67);
  for (const tid of ALL_TOPICS) {
    const pack = MC.TopicMistakePacks[tid];
    assert.ok(pack, 'missing pack for ' + tid);
    assert.ok(pack.label && pack.focus && pack.hint, 'incomplete pack for ' + tid);
    const sm = MC.MistakeDetector.analyzeSelfMarked({ topicId: tid });
    assert.ok(sm && sm.message && sm.hint, 'self-marked feedback missing for ' + tid);
    assert.ok(sm.message.includes(pack.focus.slice(0, 12)), 'self-marked focus not tailored for ' + tid);
  }
});

for (const tid of ALL_TOPICS) {
  test('tailored checkable mistake for topic: ' + tid, () => {
    let found = null;
    for (let level = 1; level <= 3 && !found; level++) {
      for (let seed = 1; seed <= 40 && !found; seed++) {
        let q = null;
        try { q = MC.generate(tid, seed * 7919, level); } catch (e) { q = null; }
        if (!q) continue;
        const spec = MC.AnswerCheck.analyze(q);
        if (!spec.checkable || !spec.fields.length) continue;
        const sampleAns = {};
        spec.fields.forEach(function (f) { sampleAns[f.key] = f.sample; });
        const sr = MC.AnswerCheck.grade(q, sampleAns);
        if (sr.status !== 'right' && sr.status !== 'partial') continue;
        const trial = findWrongTrial(q, spec);
        if (!trial) continue;
        if (!trial.res || !trial.res.mistake) continue;
        found = { q: q, trial: trial };
      }
    }
    assert.ok(found, 'no checkable mistake case found for ' + tid);
    const pack = MC.topicPackFor(found.q);
    const m = found.trial.res.mistake;
    assert.ok(pack && pack.label, 'no topic pack resolved for ' + tid);
    assert.notEqual(found.trial.res.status, 'right');
    assert.ok(m.message && m.message.length > 12, 'short message for ' + tid);
    assert.ok(m.hint && m.hint.length > 8, 'short hint for ' + tid);
    const tailored = !!m.ruleId || m.message.includes(pack.label) || m.hint.includes(pack.hint);
    assert.ok(tailored, tid + ' got non-tailored feedback: ' + m.title + ' / ' + m.message);
  });
}

// ---- targeted question-type and value-shape checks -----------------------
test('numeric checks use the topic wording', () => {
  const pi = grade({ topicId: 'radians-sectors', prompt: 'Find the arc length.', answerTex: '4\\pi' }, '4');
  assert.equal(pi.mistake.ruleId, 'pi-factor-error');
  assert.match(pi.mistake.hint, /radian/i);
  const angle = grade({ topicId: 'trig-equations', prompt: 'Solve the equation for x in radians.', answerTex: '\\frac{\\pi}{6}' }, '30');
  assert.equal(angle.mistake.ruleId, 'angle-unit-error');
  const pct = grade({ topicId: 'conditional-probability', prompt: 'Find the probability.', answerTex: '\\frac{1}{4}' }, '25');
  assert.equal(pct.mistake.ruleId, 'percentage-error');
  assert.match(pct.mistake.message, /percentage/i);
  const comp = grade({ topicId: 'binomial-distribution', prompt: 'Find the probability.', answerTex: '0.3' }, '0.7');
  assert.equal(comp.mistake.ruleId, 'complement-probability');
  const pow = grade({ topicId: 'data-summary', prompt: 'Find the standard deviation.', answerTex: '3.2' }, '10.24');
  assert.equal(pow.mistake.ruleId, 'power-error');
  assert.match(pow.mistake.message, /variance|standard deviation/i);
  const recip = grade({ topicId: 'work-energy-power', prompt: 'Find the speed.', answerTex: '4' }, '0.25');
  assert.equal(recip.mistake.ruleId, 'reciprocal-error');
  const lb = grade({ topicId: 'logarithms', prompt: 'Solve the equation.', answerTex: '2' }, '4.605');
  assert.equal(lb.mistake.ruleId, 'log-base-error');
  const ten = grade({ topicId: 'suvat', prompt: 'Find the distance.', answerTex: '4.9' }, '49');
  assert.equal(ten.mistake.ruleId, 'factor-ten-error');
});

test('equation sign slip is found and tailored', () => {
  const q = { topicId: 'straight-lines', prompt: 'Find the equation of the line.', answerTex: '-3x - 4y - 1 = 0' };
  const r = grade(q, '-3x - 4y + 1 = 0');
  assert.equal(r.status, 'wrong');
  assert.equal(r.mistake.ruleId, 'sign-error');
  assert.match(r.mistake.message, /equation/i);
  assert.match(r.mistake.message, /straight lines/i);
  const labelQ = { topicId: 'straight-lines', prompt: 'Find the equation of the line.', answerTex: 'y = 2x + 1' };
  const r2 = grade(labelQ, 'y = 2x - 1');
  assert.equal(r2.mistake.ruleId, 'sign-error');
  assert.match(r2.mistake.message, /straight lines/i);
});

test('opposite inequality region is found', () => {
  const q = { topicId: 'inequalities', prompt: 'Solve the inequality.', answerTex: 'x < -2 \\text{ or } x > 2' };
  const r = grade(q, '-2 < x < 2');
  assert.equal(r.status, 'wrong');
  assert.equal(r.mistake.ruleId, 'inequality-opposite-region');
  assert.match(r.mistake.message, /opposite region/i);
});

test('tuple coordinate order and sign slips are found', () => {
  const q = { topicId: 'transformations', prompt: 'State the coordinates of the image point.', answerTex: '(3, -2)' };
  const swapped = grade(q, '(-2, 3)');
  assert.equal(swapped.status, 'wrong');
  assert.equal(swapped.mistake.ruleId, 'order-error');
  assert.match(swapped.mistake.message, /wrong order/i);
  const sign = grade(q, '(3, 2)');
  assert.notEqual(sign.status, 'right');
  assert.ok(sign.mistake, 'expected sign feedback for coordinate pair');
  assert.equal(sign.mistake.ruleId, 'sign-error');
  assert.match(sign.mistake.message, /second coordinate/i);
});

test('multiple values detect order, extra and sign slips', () => {
  const ordered = grade({ topicId: 'trig-equations', prompt: 'Give the values in ascending order.', answerTex: '3, 7' }, '7, 3');
  assert.equal(ordered.status, 'wrong');
  assert.equal(ordered.mistake.ruleId, 'order-error');
  const setQ = { topicId: 'indices-surds', prompt: 'Solve the equation for x.', answerTex: 'x = 1 \\text{ or } x = 64' };
  const extra = grade(setQ, 'x = 1 or x = 64 or x = 100');
  assert.notEqual(extra.status, 'right');
  assert.equal(extra.mistake.ruleId, 'extra-value');
  const sign = grade(setQ, 'x = -1 or x = 64');
  assert.notEqual(sign.status, 'right');
  assert.ok(sign.mistake, 'expected sign feedback for solution set');
  assert.equal(sign.mistake.ruleId, 'sign-error');
});

test('tuple list mistakes are detected', () => {
  const q = { topicId: 'stationary-points', prompt: 'Find the coordinates of the stationary points.', answerTex: '(0, 5), (4, -27)' };
  const r = grade(q, '(5, 0), (4, -27)');
  assert.notEqual(r.status, 'right');
  assert.ok(r.mistake, 'expected feedback for swapped coordinate pair');
  assert.equal(r.mistake.ruleId, 'order-error');
});

test('question metadata includes tailored topic context', () => {
  for (const tid of ALL_TOPICS) {
    const meta = MC.MistakeDetector.describeQuestion({ topicId: tid, prompt: 'Question.', answerTex: '42' });
    assert.ok(meta.topicLabel, 'missing topicLabel for ' + tid);
    assert.ok(meta.focus && meta.hint, 'missing focus or hint for ' + tid);
    assert.ok(meta.feedbackRules.some(function (r) { return r.id === 'sign-error'; }));
  }
});

// ---- every generated question subtype ------------------------------------
function subtypePromptSkeleton(prompt) {
  let s = String(prompt || '').toLowerCase();
  s = s.replace(/\$[^$]*\$/g, ' # ');
  s = s.replace(/\\\([^)]*\\\)/g, ' # ');
  s = s.replace(/\\[a-z]+/g, ' ');
  s = s.replace(/\d+(?:\.\d+)?/g, '#');
  return s.replace(/[^a-z#]+/g, ' ').trim();
}
function subtypeKeyFor(q) {
  if (q && q.item && q.item.type) return 'legacy:' + q.item.type;
  return subtypePromptSkeleton(q && q.prompt);
}
const SUBTYPE_SWEEP = (() => {
  const byTopic = new Map();
  for (const tid of ALL_TOPICS) {
    const map = new Map();
    for (let level = 1; level <= 3; level++) {
      for (let seed = 1; seed <= 180; seed++) {
        let q = null;
        try { q = MC.generate(tid, seed * 7919, level); } catch (e) { q = null; }
        if (!q) continue;
        const key = subtypeKeyFor(q);
        if (!key) continue;
        if (!map.has(key)) map.set(key, { q: q, level: level, seed: seed });
      }
    }
    byTopic.set(tid, map);
  }
  return byTopic;
})();

function sampleAnsFor(spec) {
  const ans = {};
  spec.fields.forEach(function (f) { ans[f.key] = f.sample; });
  return ans;
}
function flipRelationText(s) {
  const pairs = [['\\leq', '>'], ['\\geq', '<'], ['\\le', '>'], ['\\ge', '<'], ['<=', '>'], ['>=', '<'], ['<', '>'], ['>', '<']];
  for (const pair of pairs) {
    const i = s.indexOf(pair[0]);
    if (i >= 0) return s.slice(0, i) + pair[1] + s.slice(i + pair[0].length);
  }
  return null;
}
function resolveAltValue(v) {
  while (v && v.kind === 'alt' && v.alternatives && v.alternatives.length) v = v.alternatives[0];
  return v;
}
function valueTextFor(rawV) {
  const v = resolveAltValue(rawV);
  if (!v) return '';
  if (v.kind === 'expr' || v.kind === 'relation') return String(v.tex || '');
  if (v.kind === 'tuple') return '(' + (v.items || []).map(function (it) { return String(it.tex || ''); }).join(', ') + ')';
  if (v.kind === 'equation') return String(v.lhs.tex || '') + ' = ' + String(v.rhs.tex || '');
  return String(v.tex || '');
}
function realisticWrongTextsForValue(q, rawV, f) {
  const v = resolveAltValue(rawV);
  const kind = v.kind;
  const prompt = String(q.prompt || '');
  const topic = String(q.topicId || '');
  const out = [];
  if (kind === 'expr') {
    const n = constOf(v);
    if (n !== null) {
      if (/probab|distribution|hypothes/i.test(prompt + ' ' + topic) && n > 0 && n < 1) out.push(String(1 - n));
      if (/\\pi/.test(String(q.answerTex || '')) && n !== 0) out.push(String(n / Math.PI));
      if (/standard deviation|variance|\\sigma/i.test(prompt) && n !== 0) out.push(String(n * n));
      if (n !== 0) out.push(String(-n));
      out.push(String(n === 0 ? 4.371 : n * 2));
    } else {
      const sample = valueTextFor(v);
      if (/\+\s*C\s*$/.test(sample) && /integrat|indefinite|differential|substitution|parts|partial-fractions/i.test(topic + ' ' + prompt)) {
        const noC = sample.replace(/\s*\+\s*C\s*$/, '').trim();
        if (noC && noC !== sample) out.push(noC);
      }
      out.push('-(' + sample + ')');
      out.push('2*(' + sample + ')');
    }
  } else if (kind === 'equation') {
    const lhs = String(v.lhs.tex || '').trim();
    const rhs = String(v.rhs.tex || '').trim();
    const degree = rhs.match(/^(-?\d+(?:\.\d+)?)(\s*\^\s*\\circ)?$/);
    if (degree && Number(degree[1]) !== 0) out.push(lhs + ' = ' + rhs.replace(degree[1], String(-Number(degree[1]))));
    const lead = lhs.match(/^(-?)(\d+(?:\.\d+)?)/);
    if (lead && Number(lead[2]) !== 0) {
      const flipped = lead[1] ? lead[2] : '-' + lead[2];
      out.push(flipped + lhs.slice(lead[0].length) + ' = ' + rhs);
    }
    if (/ \+ /.test(lhs)) out.push(lhs.replace(' + ', ' - ') + ' = ' + rhs);
    if (/ - /.test(lhs)) out.push(lhs.replace(' - ', ' + ') + ' = ' + rhs);
    out.push(lhs + ' = -(' + rhs + ')');
  } else if (kind === 'relation') {
    const s = valueTextFor(v);
    const flipped = flipRelationText(s);
    if (flipped && flipped !== s) out.push(flipped);
    const num = s.match(/-?\d+(?:\.\d+)?/);
    if (num) {
      const n = Number(num[0]);
      out.push(s.replace(num[0], String(n === 0 ? 3.371 : -n)));
    }
  } else if (kind === 'tuple') {
    const s = valueTextFor(v);
    const m = s.match(/^\(([^,]+),\s*([^)]+)\)/);
    if (m) {
      const a = m[1].trim(), b = m[2].trim();
      const rest = s.slice(m[0].length);
      if (a !== b) out.push('(' + b + ', ' + a + ')' + rest);
      else out.push('(' + (Number(a) + 1) + ', ' + b + ')' + rest);
      const nb = Number(b);
      if (Number.isFinite(nb) && nb !== 0) out.push('(' + a + ', ' + String(-nb) + ')' + rest);
    }
  }
  return out.filter(function (s) { return typeof s === 'string' && s.length > 0; });
}
function realisticWrongsForFieldNew(q, f) {
  if (f.mode === 'single') return realisticWrongTextsForValue(q, f.values[0], f);
  const sep = f.mode === 'ordered' ? ', ' : ' or ';
  const out = [];
  for (let i = 0; i < f.values.length; i++) {
    const candidates = realisticWrongTextsForValue(q, f.values[i], f);
    for (const candidate of candidates) {
      const parts = f.values.map(function (vv, j) { return j === i ? candidate : valueTextFor(vv); });
      out.push(parts.join(sep));
    }
  }
  return out.filter(function (s) { return typeof s === 'string' && s.length > 0; });
}
function realisticWrongsForField(q, f) {
  return realisticWrongsForFieldNew(q, f);
}
function realisticMistakeTrial(q, spec) {
  const pack = MC.topicPackFor(q);
  let best = null;
  for (const f of spec.fields) {
          const wrongs = realisticWrongsForFieldNew(q, f);
    for (const wrong of wrongs) {
      const ans = sampleAnsFor(spec);
      ans[f.key] = wrong;
      const res = grade(q, ans);
      if (res.status === 'right' || !res.mistake) continue;
      const m = res.mistake;
      const rule = String(m.ruleId || '');
      const tailored = !!rule || (pack && String(m.message || '').includes(pack.label)) || (pack && String(m.hint || '').includes(pack.hint));
      if (!tailored) continue;
      const score = (rule && !/^ambiguous/.test(rule) ? 2 : 0) + (m.confidence >= 0.75 ? 1 : 0) + (pack && String(m.hint || '').includes(pack.hint) ? 1 : 0);
      if (!best || score > best.score) best = { res: res, wrong: wrong, field: f.key, score: score };
    }
  }
  return best;
}
function nearNumeric(a, b, tol) {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}
function safeAmbiguousFactor(nums) {
  const factors = [1.371713, 1.279313, 1.527711, 1.415927, 1.333337];
  const badRatios = [-1, 2, 0.5, 4, 0.25, Math.PI, 1 / Math.PI, 180 / Math.PI, Math.PI / 180, 100, 0.01, 10, 0.1, Math.LN10, 1 / Math.LN10];
  for (const fac of factors) {
    if (badRatios.some(function (t) { return nearNumeric(fac, t, 0.02); })) continue;
    let ok = true;
    for (const n of nums) {
      const u = n === 0 ? fac : n * fac;
      if (n !== 0 && (nearNumeric(u, n * n, 0.01) || nearNumeric(u, 1 / n, 0.01) || (n > 0 && nearNumeric(u, Math.sqrt(n), 0.01)))) {
        ok = false;
        break;
      }
    }
    if (ok) return fac;
  }
  return factors[0];
}
function ambiguousTextForValue(rawV) {
  const v = resolveAltValue(rawV);
  const kind = v.kind;
  function scaled(n) {
    const fac = safeAmbiguousFactor([n]);
    return String(n === 0 ? fac : n * fac);
  }
  if (kind === 'expr') {
    const n = constOf(v);
    if (n !== null) return scaled(n);
    const fac = safeAmbiguousFactor([]);
    return '((' + valueTextFor(v) + ')*' + fac + ')';
  }
  if (kind === 'equation') {
    const lhs = String(v.lhs.tex || '');
    const rhs = String(v.rhs.tex || '');
    const rhsVal = constOf(v.rhs);
    const fac = safeAmbiguousFactor(rhsVal !== null ? [rhsVal] : []);
    if (rhsVal !== null && Math.abs(rhsVal) > 1e-9) return lhs + ' = (' + rhs + ')*' + fac;
    return lhs + ' + ' + fac + ' = ' + rhs;
  }
  if (kind === 'relation') {
    const s = valueTextFor(v);
    const num = s.match(/-?\d+(?:\.\d+)?/);
    return num ? s.replace(num[0], scaled(Number(num[0]))) : (s + ' + 1.371713');
  }
  if (kind === 'tuple') {
    const items = v.items || [];
    const nums = items.map(function (it) { return it && it.ast ? constOf(it) : null; });
    if (nums.length && nums.every(function (x) { return x !== null; })) {
      const fac = safeAmbiguousFactor(nums);
      return '(' + nums.map(function (n) { return String(n === 0 ? fac : n * fac); }).join(', ') + ')';
    }
    const fac = safeAmbiguousFactor([]);
    return valueTextFor(v).replace(/-?\d+(?:\.\d+)?/g, function (m) { return String(Number(m) * fac); });
  }
  return null;
}
function ambiguousWrongForFieldNew(q, spec) {
  for (const f of spec.fields) {
    if (f.mode === 'single') {
      const wrong = ambiguousTextForValue(f.values[0]);
      if (wrong) return { field: f.key, wrong: wrong };
    } else {
      const sep = f.mode === 'ordered' ? ', ' : ' or ';
      const wrong = f.values.map(function (v, i) { return i === 0 ? ambiguousTextForValue(v) : valueTextFor(v); });
      if (wrong[0]) return { field: f.key, wrong: wrong.join(sep) };
    }
  }
  return null;
}
function ambiguousWrongForField(q, spec) {
  return ambiguousWrongForFieldNew(q, spec);
}

for (const tid of ALL_TOPICS) {
  const subtypes = SUBTYPE_SWEEP.get(tid);
  test('subtype sweep finds questions for topic: ' + tid, () => {
    assert.ok(subtypes && subtypes.size > 0, 'no subtypes discovered for ' + tid);
  });
  for (const [key, entry] of subtypes) {
    const label = tid + ' :: ' + key.slice(0, 90);
    test('realistic wrong feedback for subtype: ' + label, () => {
      const q = entry.q;
      const spec = MC.AnswerCheck.analyze(q);
      const pack = MC.topicPackFor(q);
      assert.ok(pack, 'missing topic pack for ' + label);
      if (!spec.checkable || !spec.fields.length) {
        const sm = MC.MistakeDetector.analyzeSelfMarked(q);
        assert.ok(sm && sm.message && sm.hint, 'missing self-marked feedback for ' + label);
        assert.equal(sm.ruleId || null, null, 'self-marked feedback claims a specific rule for ' + label);
        assert.ok(sm.message.includes(pack.focus.slice(0, 12)), 'self-marked focus not tailored for ' + label);
        return;
      }
      const trial = realisticMistakeTrial(q, spec);
      assert.ok(trial, 'no realistic wrong answer got tailored feedback for ' + label + ' on ' + String(q.prompt).slice(0, 90));
      const m = trial.res.mistake;
      assert.notEqual(trial.res.status, 'right');
      assert.ok(m.message && m.message.length > 12, 'short message for ' + label);
      assert.ok(m.hint && m.hint.length > 8, 'short hint for ' + label);
      const tailored = !!m.ruleId || String(m.message).includes(pack.label) || (pack.hint && String(m.hint).includes(pack.hint));
      assert.ok(tailored, 'feedback not tailored for ' + label + ': ' + m.message);
    });
    test('ambiguous wrong answer makes no specific claim: ' + label, () => {
      const q = entry.q;
      const spec = MC.AnswerCheck.analyze(q);
      if (!spec.checkable || !spec.fields.length) {
        const sm = MC.MistakeDetector.analyzeSelfMarked(q);
        assert.ok(sm && !sm.ruleId && sm.confidence < 0.5, 'self-marked ambiguity claim for ' + label);
        return;
      }
      const amb = ambiguousWrongForFieldNew(q, spec);
      assert.ok(amb, 'could not build ambiguous wrong answer for ' + label);
      const ans = sampleAnsFor(spec);
      ans[amb.field] = amb.wrong;
      const res = grade(q, ans);
      assert.notEqual(res.status, 'right', 'ambiguous wrong answer was marked right for ' + label + ' with ' + amb.wrong);
      const m = res.mistake;
      if (!m) return;
      const rule = String(m.ruleId || '');
      if (rule) {
        assert.ok(/^ambiguous|^unreadable/.test(rule), 'ambiguous answer got specific claim ' + rule + ' for ' + label + ': ' + m.message);
        assert.ok(m.confidence < 0.8, 'ambiguous answer had high confidence for ' + label);
      }
    });
  }
}

test('ambiguous value shapes use a safe general check', () => {
  const halfOrSquare = grade({ topicId: 'data-summary', prompt: 'Find the standard deviation.', answerTex: '0.5' }, '0.25');
  assert.equal(halfOrSquare.status, 'wrong');
  assert.equal(halfOrSquare.mistake.ruleId, 'ambiguous-value-shape');
  assert.ok(halfOrSquare.mistake.confidence < 0.75);
  assert.match(halfOrSquare.mistake.message, /more than one/i);
  const complementOrFour = grade({ topicId: 'probability-rules', prompt: 'Find the probability.', answerTex: '0.2' }, '0.8');
  assert.equal(complementOrFour.mistake.ruleId, 'ambiguous-value-shape');
  assert.match(complementOrFour.mistake.message, /more than one/i);
  const noRule = grade({ topicId: 'data-summary', prompt: 'Find the mean.', answerTex: '10' }, '13.71');
  assert.ok(noRule.mistake);
  assert.equal(noRule.mistake.ruleId || null, null);
  assert.ok(noRule.mistake.confidence < 0.5);
});

test('ambiguous chain coefficient stays low confidence', () => {
  const q = { topicId: 'diff-single-rule', prompt: 'Differentiate $y = (3x + 2)^3$.', answerTex: '9(3x+2)^2' };
  const r = grade(q, '3(3x+2)^2');
  assert.equal(r.mistake.ruleId, 'ambiguous-coefficient');
  assert.ok(r.mistake.confidence < 0.75);
  assert.match(r.mistake.title, /chain rule/i);
});

// ---- regression tests for answer-check and mistake-detector fixes -------
test('integration instead of differentiation on x^n uses the divided antiderivative', () => {
  const q = { topicId: 'diff-essentials', prompt: 'Differentiate $x^4$.', answerTex: '4x^3' };
  const r = grade(q, 'x^5/5');
  assert.equal(r.status, 'wrong');
  assert.ok(r.mistake);
  assert.equal(r.mistake.ruleId, 'confused-differentiation-integration');
  assert.equal(r.mistake.confidence >= 0.9, true);
});
test('wrapped equation and expression answers are parsed', () => {
  assert.equal(grade({ prompt: 'Find x.', answerTex: 'x = 5' }, '(x=5)').status, 'right');
  assert.equal(grade({ prompt: 'Find x.', answerTex: '2x + 1' }, '(2x+1)').status, 'right');
});
test('unit text join is split into separate values', () => {
  const q = { prompt: 'Find the lengths of the two sides.', answerTex: '6\\text{ cm and } 2\\text{ cm}' };
  assert.equal(grade(q, '6 and 2').status, 'right');
  assert.equal(grade(q, '2, 6').status, 'right');
  assert.notEqual(grade(q, '12').status, 'right');
});
test('deeply nested input is handled without throwing', () => {
  let deep = 'x';
  for (let i = 0; i < 3000; i++) deep = '(' + deep + ')';
  const r = grade({ prompt: 'Find x.', answerTex: 'x = 5' }, deep);
  assert.equal(r.status, 'wrong');
});

console.log('\n' + passed + ' tests passed' + (process.exitCode ? ' with failures' : '.'));
