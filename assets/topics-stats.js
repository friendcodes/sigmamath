/* Statistics: data, probability, distributions and hypothesis testing */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, int, nz, pick, wpick, nCr, normCdf, binomPmf, binomCdf, txt } = U;

function dataList(arr) { return arr.join(', \\; '); }
function supTail(n, p, k) { return 1 - binomCdf(n, p, k - 1); }

// =====================================================================
// Data summary
// =====================================================================
topic({
  id: 'data-summary', area: 'stats', group: 'Data & sampling', order: 10,
  name: 'Mean, median & spread', blurb: 'Calculate averages, standard deviation, quartiles and IQR.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['spread', 3], ['quartiles', 2]]);
    if (kind === 'spread') {
      const data = []; for (let i = 0; i < 8; i++) data.push(int(r, 3, 28));
      data.sort((a, b) => a - b);
      const n = data.length, S = data.reduce((a, b) => a + b, 0), S2 = data.reduce((a, b) => a + b * b, 0);
      const mean = S / n, variance = S2 / n - mean * mean, sd = Math.sqrt(variance);
      const meanS = sig(mean, 3), sdS = sig(sd, 3);
      return mk({
        prompt: 'For the data below, find the mean and the standard deviation. Give your answers to 3 significant figures.',
        tex: dataList(data), answerTex: '\\bar{x} = ' + meanS + ', \\qquad \\sigma = ' + sdS, difficulty: 2,
        steps: [
          step('Find the sum and the sum of the squares', '\\sum x = ' + S + ', \\qquad \\sum x^{2} = ' + S2 + ', \\qquad n = ' + n),
          step('Mean', '\\bar{x} = \\frac{\\sum x}{n} = \\frac{' + S + '}{' + n + '} = ' + meanS + ' \\; (3 \\text{ s.f.})'),
          step('Use the standard deviation formula', '\\sigma = \\sqrt{\\frac{\\sum x^{2}}{n} - \\bar{x}^{2}} = \\sqrt{\\frac{' + S2 + '}{' + n + '} - ' + fmt(mean * mean, 4) + '}'),
          step('Evaluate', '\\sigma = \\sqrt{' + fmt(variance, 4) + '} = ' + sdS + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    let arr; do { arr = []; for (let i = 0; i < 8; i++) arr.push(int(r, 2, 40)); arr.sort((a, b) => a - b); } while (new Set(arr).size < 5);
    const Q1 = (arr[1] + arr[2]) / 2, med = (arr[3] + arr[4]) / 2, Q3 = (arr[5] + arr[6]) / 2, IQR = Q3 - Q1;
    return mk({
      prompt: 'For the data below, find the median and the interquartile range.',
      tex: dataList(arr) + ' \\qquad \\text{(already in order)}', answerTex: '\\text{median} = ' + fmt(med, 2) + ', \\qquad \\text{IQR} = ' + fmt(IQR, 2), difficulty: 1,
      steps: [
        step('The data are already in order (n = 8)', 'x_1, x_2, \\ldots, x_8'),
        step('The median is the mean of the 4th and 5th values', 'Q_2 = \\frac{' + arr[3] + ' + ' + arr[4] + '}{2} = ' + fmt(med, 2)),
        step('The lower quartile is the median of the lower four values', 'Q_1 = \\frac{' + arr[1] + ' + ' + arr[2] + '}{2} = ' + fmt(Q1, 2)),
        step('The upper quartile is the median of the upper four values', 'Q_3 = \\frac{' + arr[5] + ' + ' + arr[6] + '}{2} = ' + fmt(Q3, 2)),
        step('Interquartile range', '\\text{IQR} = Q_3 - Q_1 = ' + fmt(Q3, 2) + ' - ' + fmt(Q1, 2) + ' = ' + fmt(IQR, 2)),
      ],
      solutionGraph: { type: 'box', min: arr[0], q1: Q1, med, q3: Q3, max: arr[7], outliers: [], xlabel: 'Data value', aria: 'Box plot of the data' },
    });
  },
});

// =====================================================================
// Histograms
// =====================================================================
topic({
  id: 'histograms', area: 'stats', group: 'Data & sampling', order: 20,
  name: 'Histograms', blurb: 'Use frequency density and estimate frequencies from a histogram.',
  gen(seed) {
    const r = rng(seed);
    const classes = [[0, 10, pick(r, [8, 12, 16, 20])], [10, 20, pick(r, [8, 12, 16, 20])], [20, 40, pick(r, [20, 24, 28, 32, 36, 40])], [40, 60, pick(r, [20, 24, 28, 32, 36, 40])], [60, 80, pick(r, [20, 24, 28, 32, 36, 40])]];
    const bars = classes.map(c => ({ lo: c[0], hi: c[1], freq: c[2], fd: c[2] / (c[1] - c[0]) }));
    const ti = pick(r, [2, 3, 4]), tb = bars[ti], sub = 10, est = tb.fd * sub;
    const rows = bars.map(b => b.lo + ' \\le t < ' + b.hi + ' & ' + b.freq).join(' \\\\ ');
    const table = '\\begin{array}{c|c} \\text{Time (min)} & \\text{Frequency} \\\\ \\hline ' + rows + ' \\end{array}';
    return mk({
      prompt: 'The table shows the times taken by a group of students. Find the frequency density of the ' + tb.lo + ' ≤ t < ' + tb.hi + ' class, and use it to estimate how many students took between ' + tb.lo + ' and ' + (tb.lo + sub) + ' minutes.',
      tex: table, answerTex: '\\text{FD} = ' + fmt(tb.fd, 2) + ', \\qquad \\text{estimate} = ' + fmt(est, 2) + ' \\text{ students}', difficulty: 2,
      steps: [
        step('Frequency density = frequency ÷ class width', '\\text{FD} = \\frac{' + tb.freq + '}{' + tb.hi + ' - ' + tb.lo + '} = \\frac{' + tb.freq + '}{' + (tb.hi - tb.lo) + '} = ' + fmt(tb.fd, 2)),
        step('The subinterval ' + tb.lo + ' ≤ t < ' + (tb.lo + sub) + ' has width ' + sub, '\\text{Estimated frequency} = \\text{FD} \\times \\text{width}'),
        step('Calculate', '= ' + fmt(tb.fd, 2) + ' \\times ' + sub + ' = ' + fmt(est, 2) + ' \\text{ students}'),
      ],
      solutionGraph: { type: 'hist', bars: bars.map(b => ({ lo: b.lo, hi: b.hi, fd: b.fd })), xlabel: 'Time (minutes)', ylabel: 'Frequency density', aria: 'Histogram of times' },
    });
  },
});

// =====================================================================
// Box plots and outliers
// =====================================================================
topic({
  id: 'boxplots-outliers', area: 'stats', group: 'Data & sampling', order: 30,
  name: 'Box plots & outliers', blurb: 'Use the 1.5 × IQR rule to identify outliers.',
  gen(seed) {
    const r = rng(seed), q1 = int(r, 18, 42), iqr = int(r, 8, 20), q3 = q1 + iqr;
    const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
    const med = q1 + int(r, Math.ceil(iqr * 0.3), Math.floor(iqr * 0.7));
    const min = Math.max(Math.ceil(lf + 1), q1 - int(r, 3, Math.max(4, Math.floor(iqr * 0.8))));
    const max = Math.floor(uf) + int(r, 1, 9);
    return mk({
      prompt: 'An outlier is a value below $Q_1 - 1.5 \\times \\text{IQR}$ or above $Q_3 + 1.5 \\times \\text{IQR}$. Find the upper fence $Q_3 + 1.5 \\times \\text{IQR}$ and decide whether the maximum is an outlier.',
      tex: 'Q_1 = ' + q1 + ', \\quad Q_2 = ' + med + ', \\quad Q_3 = ' + q3 + ', \\quad \\min = ' + min + ', \\quad \\max = ' + max,
      answerTex: '\\text{upper fence} = ' + fmt(uf, 1) + '; \\quad \\text{yes, } ' + max + ' \\text{ is an outlier}', difficulty: 2,
      steps: [
        step('Find the interquartile range', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
        step('Find 1.5 × IQR', '1.5 \\times ' + iqr + ' = ' + fmt(1.5 * iqr, 1)),
        step('Upper fence', 'Q_3 + 1.5 \\times \\text{IQR} = ' + q3 + ' + ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(uf, 1)),
        step('Compare the maximum with the fence', max + ' > ' + fmt(uf, 1) + ' \\;\\Rightarrow\\; ' + max + ' \\text{ is an outlier}'),
      ],
      solutionGraph: { type: 'box', min, q1, med, q3, max: uf, outliers: [max], xlabel: 'Data value', aria: 'Box plot with an outlier marked' },
    });
  },
});

// =====================================================================
// Regression and correlation
// =====================================================================
topic({
  id: 'regression-correlation', area: 'stats', group: 'Data & sampling', order: 40,
  name: 'Regression & correlation', blurb: 'Use summary statistics to find a regression line or PMCC.',
  gen(seed) {
    const r = rng(seed), n = pick(r, [5, 6]), xsAll = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n).sort((a, b) => a - b);
    const a0 = int(r, 10, 20), b0 = pick(r, [1, 2, -1, -2]), xs = xsAll;
    // make x values distinct (already) and keep y values varied so Syy is never zero
    let ys, Sx, Sy, Sxx2, Syy2, Sxy, Sxx, Syy, SxyS, xbar, ybar, b, a, rval;
    do {
      ys = xs.map(x => Math.max(1, a0 + b0 * x + int(r, -3, 3)));
      Sx = xs.reduce((a, b) => a + b, 0); Sy = ys.reduce((a, b) => a + b, 0);
      Sxx2 = xs.reduce((a, b) => a + b * b, 0); Syy2 = ys.reduce((a, b) => a + b * b, 0);
      Sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
      Sxx = Sxx2 - Sx * Sx / n; Syy = Syy2 - Sy * Sy / n; SxyS = Sxy - Sx * Sy / n;
      xbar = Sx / n; ybar = Sy / n; b = SxyS / Sxx; a = ybar - b * xbar;
      rval = Syy > 0 ? SxyS / Math.sqrt(Sxx * Syy) : NaN;
    } while (!isFinite(rval));
    const summary = 'n = ' + n + ', \\quad \\sum x = ' + Sx + ', \\quad \\sum y = ' + Sy + ' \\\\ \\sum x^{2} = ' + Sxx2 + ', \\quad \\sum y^{2} = ' + Syy2 + ', \\quad \\sum xy = ' + Sxy;
    const kind = wpick(r, [['reg', 3], ['pmcc', 1]]);
    const graph = {
      type: 'plot', xmin: Math.min.apply(null, xs) - 1, xmax: Math.max.apply(null, xs) + 1, ymin: Math.min.apply(null, ys) - 3, ymax: Math.max.apply(null, ys) + 3, aria: 'Scatter diagram with regression line', xlabel: 'x', ylabel: 'y',
      points: xs.map((x, i) => ({ x, y: ys[i], cls: 2 })), curves: [{ fn: x => a + b * x, cls: 1, label: 'y = ' + sig(a, 3) + (b < 0 ? ' - ' + sig(-b, 3) : ' + ' + sig(b, 3)) + 'x', dash: false }],
    };
    if (kind === 'reg') {
      const aS = sig(a, 3), bS = sig(b, 3);
      const eq = 'y = ' + aS + (b < 0 ? ' - ' + sig(-b, 3) : ' + ' + bS) + 'x';
      return mk({
        prompt: 'For a sample of paired data, the summary statistics are shown. Find the equation of the regression line of $y$ on $x$ in the form $y = a + bx$. Give $a$ and $b$ to 3 significant figures.',
        tex: '\\begin{array}{l} ' + summary + ' \\end{array}', answerTex: eq, difficulty: 2,
        steps: [
          step('Find the means', '\\bar{x} = \\frac{' + Sx + '}{' + n + '} = ' + fmt(xbar, 3) + ', \\qquad \\bar{y} = \\frac{' + Sy + '}{' + n + '} = ' + fmt(ybar, 3)),
          step('Find Sxx and Sxy', 'S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + fmt(Sxx, 3)),
          step('', 'S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + fmt(SxyS, 3)),
          step('Gradient b = Sxy / Sxx', 'b = \\frac{' + fmt(SxyS, 3) + '}{' + fmt(Sxx, 3) + '} = ' + bS),
          step('Intercept a = ȳ − b x̄', 'a = ' + fmt(ybar, 3) + ' - (' + bS + ')(' + fmt(xbar, 3) + ') = ' + aS),
          step('Write the regression line', eq),
        ],
        solutionGraph: graph,
      });
    }
    return mk({
      prompt: "Find Pearson's product moment correlation coefficient $r$ for the paired data summarised below. Give your answer to 3 significant figures.",
      tex: '\\begin{array}{l} ' + summary + ' \\end{array}', answerTex: 'r = ' + sig(rval, 3), difficulty: 2,
      steps: [
        step('Find Sxx, Syy and Sxy', 'S_{xx} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + fmt(Sxx, 3)),
        step('', 'S_{yy} = ' + Syy2 + ' - \\frac{' + Sy + '^{2}}{' + n + '} = ' + fmt(Syy, 3)),
        step('', 'S_{xy} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + fmt(SxyS, 3)),
        step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + fmt(SxyS, 3) + '}{\\sqrt{' + fmt(Sxx, 3) + ' \\times ' + fmt(Syy, 3) + '}} = ' + sig(rval, 3)),
      ],
      solutionGraph: graph,
    });
  },
});

// =====================================================================
// Probability rules
// =====================================================================
topic({
  id: 'probability-rules', area: 'stats', group: 'Probability', order: 10,
  name: 'Probability rules', blurb: 'Use independence, conditional probability and set notation.',
  gen(seed) {
    const r = rng(seed), kind = wpick(r, [['independent', 2], ['conditional', 2], ['sets', 2]]);
    if (kind === 'independent') {
      const p = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]), q = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]]);
      const P = rat(p[0], p[1]), Q = rat(q[0], q[1]), PQ = ratMul(P, Q);
      const uni = ratAdd(ratAdd(P, Q), ratNeg(PQ));
      return mk({
        prompt: 'Events A and B are independent. Find $P(A \\cup B)$.',
        tex: 'P(A) = ' + ratTex(P) + ', \\qquad P(B) = ' + ratTex(Q), answerTex: 'P(A \\cup B) = ' + ratTex(uni), difficulty: 1,
        steps: [
          step('For independent events, multiply to find the intersection', 'P(A \\cap B) = P(A)P(B) = ' + ratTex(P) + ' \\times ' + ratTex(Q) + ' = ' + ratTex(PQ)),
          step('Use the addition rule', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
          step('Substitute', '= ' + ratTex(P) + ' + ' + ratTex(Q) + ' - ' + ratTex(PQ) + ' = ' + ratTex(uni)),
        ],
      });
    }
    if (kind === 'conditional') {
      const pb = pick(r, [[1, 2], [2, 5], [3, 5], [3, 4], [4, 5], [5, 8]]);
      // P(A and B) must be less than P(B) so that P(A | B) stays between 0 and 1
      const pcPool = [[1, 2], [1, 3], [2, 3], [2, 5], [3, 5], [3, 4]].filter(c => c[0] * pb[1] < pb[0] * c[1]);
      const pc = pick(r, pcPool);
      const PB = rat(pb[0], pb[1]), PAB = rat(pc[0], pc[1]), ans = rat(PAB.n * PB.d, PAB.d * PB.n);
      return mk({
        prompt: 'Find the conditional probability $P(A \\mid B)$.',
        tex: 'P(B) = ' + ratTex(PB) + ', \\qquad P(A \\cap B) = ' + ratTex(PAB), answerTex: 'P(A \\mid B) = ' + ratTex(ans), difficulty: 1,
        steps: [
          step('Use the conditional probability formula', 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}'),
          step('Substitute', '= ' + ratTex(PAB) + ' \\div ' + ratTex(PB) + ' = ' + ratTex(PAB) + ' \\times ' + ratTex(rat(PB.d, PB.n))),
          step('Simplify', 'P(A \\mid B) = ' + ratTex(ans)),
        ],
      });
    }
    let N, a, b, both;
    do {
      N = pick(r, [25, 30, 40, 50]); a = int(r, Math.ceil(N * 0.45), Math.floor(N * 0.7)); b = int(r, Math.ceil(N * 0.35), Math.floor(N * 0.6)); both = int(r, Math.ceil(N * 0.15), Math.floor(N * 0.32));
    } while (both >= Math.min(a, b) || a + b - both > N || a + b - both < 1);
    const uni = a + b - both, ans = rat(uni, N);
    return mk({
      prompt: 'In a group of ' + N + ' students, ' + a + ' study Maths, ' + b + ' study Physics and ' + both + ' study both. A student is chosen at random. Find the probability that the student studies Maths or Physics (or both).',
      tex: '', answerTex: 'P(M \\cup P) = ' + ratTex(ans), difficulty: 1,
      steps: [
        step('Use the addition rule for sets', 'n(M \\cup P) = n(M) + n(P) - n(M \\cap P)'),
        step('Substitute', '= ' + a + ' + ' + b + ' - ' + both + ' = ' + uni),
        step('Divide by the total number of students', 'P(M \\cup P) = \\frac{' + uni + '}{' + N + '} = ' + ratTex(ans)),
      ],
    });
  },
});

// =====================================================================
// Conditional probability (tree diagrams)
// =====================================================================
topic({
  id: 'conditional-probability', area: 'stats', group: 'Probability', order: 20,
  name: 'Tree diagrams', blurb: 'Find probabilities without replacement.',
  gen(seed) {
    const r = rng(seed), red = int(r, 3, 9), blue = int(r, 3, 9), n = red + blue, kind = wpick(r, [['one', 3], ['both', 1]]);
    if (kind === 'one') {
      const num = 2 * red * blue, den = n * (n - 1), ans = rat(num, den);
      return mk({
        prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. Find the probability that exactly one counter is red.',
        tex: '', answerTex: ratTex(ans), difficulty: 2,
        steps: [
          step('Exactly one red can happen as RB or BR', 'P(RB) = \\frac{' + red + '}{' + n + '} \\times \\frac{' + blue + '}{' + (n - 1) + '}'),
          step('', 'P(BR) = \\frac{' + blue + '}{' + n + '} \\times \\frac{' + red + '}{' + (n - 1) + '}'),
          step('Add the two probabilities', 'P(\\text{exactly one red}) = \\frac{' + red * blue + '}{' + den + '} + \\frac{' + red * blue + '}{' + den + '} = \\frac{' + num + '}{' + den + '} = ' + ratTex(ans)),
        ],
      });
    }
    const num = red * (red - 1), den = n * (n - 1), ans = rat(num, den);
    return mk({
      prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. Find the probability that both counters are red.',
      tex: '', answerTex: ratTex(ans), difficulty: 1,
      steps: [
        step('The first counter must be red', 'P(\\text{first red}) = \\frac{' + red + '}{' + n + '}'),
        step('Then one fewer red and one fewer counter remain', 'P(\\text{second red} \\mid \\text{first red}) = \\frac{' + (red - 1) + '}{' + (n - 1) + '}'),
        step('Multiply along the branch', 'P(\\text{both red}) = \\frac{' + red + '}{' + n + '} \\times \\frac{' + (red - 1) + '}{' + (n - 1) + '} = ' + ratTex(ans)),
      ],
    });
  },
});

// =====================================================================
// Discrete random variables
// =====================================================================
topic({
  id: 'discrete-random-variables', area: 'stats', group: 'Distributions', order: 10,
  name: 'Discrete random variables', blurb: 'Find E(X) and Var(X) from a probability distribution.',
  gen(seed) {
    const r = rng(seed); let w;
    do { w = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4), 1]; w[3] = 10 - w[0] - w[1] - w[2]; } while (w[3] < 1 || w[3] > 4);
    const P = w.map(v => rat(v, 10));
    const mu = ratAdd(ratAdd(P[1], ratMul(P[2], rat(2))), ratMul(P[3], rat(3)));
    const e2 = ratAdd(ratAdd(P[1], ratMul(P[2], rat(4))), ratMul(P[3], rat(9)));
    const vr = ratAdd(e2, ratNeg(ratMul(mu, mu)));
    const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + P.map(p => ratTex(p)).join(' & ') + ' \\\\ \\hline xP(X=x) & 0 & ' + ratTex(P[1]) + ' & ' + ratTex(ratMul(P[2], rat(2))) + ' & ' + ratTex(ratMul(P[3], rat(3)));
    return mk({
      prompt: 'The random variable $X$ has the probability distribution shown. Find $E(X)$ and $\\operatorname{Var}(X)$.',
      tex: '\\begin{array}{c|cccc} ' + row + ' \\end{array}', answerTex: 'E(X) = ' + ratTex(mu) + ', \\qquad \\operatorname{Var}(X) = ' + ratTex(vr), difficulty: 2,
      steps: [
        step('Check the probabilities add to 1', P.map(p => ratTex(p)).join(' + ') + ' = 1 \\;\\checkmark'),
        step('Expected value E(X) = Σ x P(X = x)', 'E(X) = 0 + 1\\left(' + ratTex(P[1]) + '\\right) + 2\\left(' + ratTex(P[2]) + '\\right) + 3\\left(' + ratTex(P[3]) + '\\right) = ' + ratTex(mu)),
        step('Find E(X²)', 'E(X^{2}) = 1^{2}\\left(' + ratTex(P[1]) + '\\right) + 2^{2}\\left(' + ratTex(P[2]) + '\\right) + 3^{2}\\left(' + ratTex(P[3]) + '\\right) = ' + ratTex(e2)),
        step('Use Var(X) = E(X²) − [E(X)]²', '\\operatorname{Var}(X) = ' + ratTex(e2) + ' - \\left(' + ratTex(mu) + '\\right)^{2} = ' + ratTex(vr)),
      ],
    });
  },
});

// =====================================================================
// Binomial distribution
// =====================================================================
topic({
  id: 'binomial-distribution', area: 'stats', group: 'Distributions', order: 20,
  name: 'Binomial distribution', blurb: 'Calculate binomial probabilities, means and variances.',
  gen(seed) {
    const r = rng(seed), n = int(r, 5, 10), p = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]), kind = wpick(r, [['prob', 3], ['cum', 3], ['meanvar', 1]]);
    if (kind === 'cum') {
      const upper = r() < 0.5;
      let k = 0, prob = 0;
      do { k = int(r, 0, n); prob = upper ? binomCdf(n, p, k) : 1 - binomCdf(n, p, k - 1); } while (prob < 0.05 || prob > 0.95);
      const ansS = sig(prob, 3);
      const comp = upper ? 'P(X \\le ' + k + ')' : 'P(X \\ge ' + k + ')';
      const sumExpr = upper ? '\\sum_{r=0}^{' + k + '}' : '\\sum_{r=' + k + '}^{' + n + '}';
      const terms = [];
      if (upper) { for (let i = 0; i <= k; i++) terms.push(fmt(binomPmf(n, p, i), 4)); }
      else { for (let i = k; i <= n; i++) terms.push(fmt(binomPmf(n, p, i), 4)); }
      const termText = terms.length <= 6 ? terms.join(' + ') : '\\text{(add the required binomial probabilities)}';
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Find $' + comp + '$. Give your answer to 3 significant figures.',
        tex: '', answerTex: comp + ' \\approx ' + ansS, difficulty: 2,
        steps: [
          step('Use the binomial probability formula for each value of r', 'P(X = r) = \\binom{' + n + '}{r}(' + p + ')^{r}(' + fmt(1 - p, 2) + ')^{' + n + '-r}'),
          step('Write the required probability as a sum', comp + ' = ' + sumExpr + ' \\binom{' + n + '}{r}(' + p + ')^{r}(' + fmt(1 - p, 2) + ')^{' + n + '-r}'),
          step('Evaluate the probabilities and add', comp + ' = ' + termText + ' \\approx ' + ansS),
        ],
      });
    }
    if (kind === 'prob') {
      const k = int(r, 1, n - 1), C = nCr(n, k), prob = binomPmf(n, p, k), ansS = sig(prob, 3);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Find $P(X = ' + k + ')$. Give your answer to 3 significant figures.',
        tex: '', answerTex: 'P(X = ' + k + ') \\approx ' + ansS, difficulty: 1,
        steps: [
          step('Use the binomial probability formula', 'P(X = k) = \\binom{n}{k}p^{k}(1 - p)^{n - k}'),
          step('Substitute n = ' + n + ', p = ' + p + ', k = ' + k, 'P(X = ' + k + ') = \\binom{' + n + '}{' + k + '}(' + p + ')^{' + k + '}(' + fmt(1 - p, 2) + ')^{' + (n - k) + '}'),
          step('Evaluate', '= ' + C + ' \\times ' + fmt(Math.pow(p, k), 5) + ' \\times ' + fmt(Math.pow(1 - p, n - k), 5) + ' \\approx ' + ansS),
        ],
      });
    }
    const mean = n * p, vr = n * p * (1 - p);
    return mk({
      prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Write down the mean and the variance of $X$.',
      tex: '', answerTex: 'E(X) = ' + fmt(mean, 3) + ', \\qquad \\operatorname{Var}(X) = ' + fmt(vr, 3), difficulty: 1,
      steps: [
        step('For X ~ B(n, p), the mean is np', 'E(X) = np = ' + n + ' \\times ' + p + ' = ' + fmt(mean, 3)),
        step('The variance is np(1 − p)', '\\operatorname{Var}(X) = np(1 - p) = ' + n + ' \\times ' + p + ' \\times ' + fmt(1 - p, 2) + ' = ' + fmt(vr, 3)),
      ],
    });
  },
});

// =====================================================================
// Normal distribution
// =====================================================================
topic({
  id: 'normal-distribution', area: 'stats', group: 'Distributions', order: 30,
  name: 'Normal distribution', blurb: 'Standardise values and find normal probabilities.',
  gen(seed) {
    const r = rng(seed), mu = int(r, 4, 20) * 5, sd = pick(r, [2, 4, 5, 6, 8, 10, 12, 15]), sigma2 = sd * sd;
    const pdf = x => Math.exp(-((x - mu) * (x - mu)) / (2 * sigma2)) / (sd * Math.sqrt(2 * Math.PI));
    const base = { xmin: mu - 4 * sd, xmax: mu + 4 * sd, ymin: 0, ymax: pdf(mu) * 1.25 };
    const kind = wpick(r, [['less', 2], ['between', 2], ['inverse', 1]]);
    const makeGraph = (a, b) => ({
      type: 'plot', xmin: base.xmin, xmax: base.xmax, ymin: 0, ymax: base.ymax, aria: 'Normal curve with shaded probability region', xlabel: 'x', ylabel: 'Probability density',
      curves: [{ fn: pdf, cls: 1, label: 'X ~ N(' + mu + ', ' + sigma2 + ')' }],
      shaded: [{ fn: pdf, a, b, cls: 's1', label: '' }], vlines: [{ x: a, label: '' }].concat(b !== undefined ? [{ x: b, label: '' }] : []),
    });
    if (kind === 'less') {
      const z = pick(r, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), a = mu + z * sd, prob = normCdf(z), probS = sig(prob, 3);
      const sym = z < 0 ? [step('Use the symmetry of the normal curve', '\\Phi(-' + (-z) + ') = 1 - \\Phi(' + (-z) + ') = 1 - ' + fixed(normCdf(-z), 4) + ' = ' + fixed(prob, 4))] : [step('Read the cumulative probability', '\\Phi(' + z + ') = ' + fixed(prob, 4))];
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find $P(X < ' + fmt(a, 2) + ')$. Give your answer to 3 significant figures.',
        tex: '', answerTex: 'P(X < ' + fmt(a, 2) + ') \\approx ' + probS, difficulty: 2,
        steps: [
          step('Standardise: Z = (X − μ)/σ', 'z = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '} = ' + z),
          step('', 'So P(X < ' + fmt(a, 2) + ') = P(Z < ' + z + ') = Φ(' + z + ')'),
          ...sym,
          step('Answer to 3 significant figures', 'P(X < ' + fmt(a, 2) + ') \\approx ' + probS),
        ],
        solutionGraph: makeGraph(base.xmin, a),
      });
    }
    if (kind === 'between') {
      const k1 = pick(r, [0.5, 1, 1.5, 2]), k2 = pick(r, [0.5, 1, 1.5, 2]), a = mu - k1 * sd, b = mu + k2 * sd;
      const prob = normCdf(k2) - normCdf(-k1), probS = sig(prob, 3);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find $P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ')$. Give your answer to 3 significant figures.',
        tex: '', answerTex: 'P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ') \\approx ' + probS, difficulty: 2,
        steps: [
          step('Standardise both limits', 'z_1 = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '} = ' + (-k1) + ', \\qquad z_2 = \\frac{' + fmt(b, 2) + ' - ' + mu + '}{' + sd + '} = ' + k2),
          step('Write as a difference of cumulative probabilities', 'P(' + (-k1) + ' < Z < ' + k2 + ') = \\Phi(' + k2 + ') - \\Phi(' + (-k1) + ')'),
          step('Use Φ(−k) = 1 − Φ(k)', '= \\Phi(' + k2 + ') - \\left[1 - \\Phi(' + k1 + ')\\right] = ' + fixed(normCdf(k2), 4) + ' + ' + fixed(normCdf(k1), 4) + ' - 1'),
          step('Evaluate to 3 significant figures', 'P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ') \\approx ' + probS),
        ],
        solutionGraph: makeGraph(a, b),
      });
    }
    const inv = pick(r, [[1.645, 0.95], [1.96, 0.975], [2.326, 0.99], [1.282, 0.9]]), z = inv[0], a = mu + z * sd, aS = sig(a, 3);
    return mk({
      prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. It is given that $P(Z < ' + z + ') = ' + inv[1] + '$ for a standard normal variable $Z$. Find the value of $a$ such that $P(X < a) = ' + inv[1] + '$. Give your answer to 3 significant figures.',
      tex: '', answerTex: 'a = ' + aS, difficulty: 2,
      steps: [
        step('Standardise', 'P(X < a) = P\\left(Z < \\frac{a - ' + mu + '}{' + sd + '}\\right) = ' + inv[1]),
        step('Compare with the given probability', '\\frac{a - ' + mu + '}{' + sd + '} = ' + z),
        step('Solve for a', 'a = ' + mu + ' + ' + z + ' \\times ' + sd + ' = ' + aS + ' \\quad (3 \\text{ s.f.})'),
      ],
      solutionGraph: makeGraph(base.xmin, a),
    });
  },
});

// =====================================================================
// Hypothesis testing (one-tailed binomial)
// =====================================================================
topic({
  id: 'hypothesis-testing', area: 'stats', group: 'Hypothesis testing', order: 10,
  name: 'Hypothesis testing', blurb: 'Carry out a one-tailed binomial hypothesis test.',
  gen(seed) {
    const r = rng(seed), n = pick(r, [12, 15, 18, 20, 24]), p0 = 1 / 6, alpha = 0.05;
    let c = 1; while (c <= n && supTail(n, p0, c) > alpha) c++;
    const tailC = supTail(n, p0, c), tailPrev = supTail(n, p0, c - 1);
    const reject = r() < 0.5;
    let xobs;
    if (reject) xobs = Math.min(n, c + int(r, 0, 2)); else xobs = Math.max(0, c - 1 - int(r, 0, Math.min(3, c - 1)));
    const decision = reject ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
    const concl = reject ? 'There is sufficient evidence that the die is biased towards six.' : 'There is insufficient evidence that the die is biased towards six.';
    return mk({
      prompt: 'A die is rolled ' + n + ' times and a six appears ' + xobs + ' times. A student claims the die is biased towards six. Test this claim at the 5% significance level.',
      tex: '', answerTex: 'X \\ge ' + c + '; \\quad x = ' + xobs + ' \\Rightarrow ' + decision, difficulty: 3,
      steps: [
        step('State the hypotheses', 'H_0: p = \\frac{1}{6}, \\qquad H_1: p > \\frac{1}{6}'),
        step('Let X be the number of sixes. Under H₀', 'X \\sim \\mathrm{B}\\left(' + n + ', \\frac{1}{6}\\right)'),
        step('The test is one-tailed, so we need the smallest c with P(X ≥ c) ≤ 0.05', 'P(X \\ge ' + c + ') = ' + fixed(tailC, 4) + ' \\le 0.05, \\quad P(X \\ge ' + (c - 1) + ') = ' + fixed(tailPrev, 4) + ' > 0.05'),
        step('Critical region', 'X \\ge ' + c),
        step('Compare the observed value with the critical region', 'x = ' + xobs + (reject ? ' \\ge ' : ' < ') + c + ' \\;\\Rightarrow\\; ' + decision),
        step('Conclusion in context', txt(concl)),
      ],
    });
  },
});

// =====================================================================
// Hypothesis testing for correlation (PMCC)
// =====================================================================
topic({
  id: 'correlation-hypothesis', area: 'stats', group: 'Hypothesis testing', order: 20,
  name: 'Correlation hypothesis testing', blurb: 'Calculate the product moment correlation coefficient and carry out a hypothesis test for correlation.',
  gen(seed) {
    const r = rng(seed), n = pick(r, [8, 9, 10, 11, 12]);
    const kind = wpick(r, [['positive', 2], ['negative', 2], ['two', 2]]);
    const reject = r() < 0.5;
    const cvOne = { 8: 0.6215, 9: 0.5822, 10: 0.5494, 11: 0.5214, 12: 0.4973 };
    const cvTwo = { 8: 0.7067, 9: 0.6664, 10: 0.6319, 11: 0.6021, 12: 0.5760 };
    const cv = kind === 'two' ? cvTwo[n] : cvOne[n], cvS = fixed(cv, 4);
    let xs, ys, Sx, Sy, Sxx2, Syy2, Sxy, Sxx, Syy, SxyS, rval, tries = 0, okSign = false, okReject = false;
    do {
      tries++;
      xs = []; for (let i = 1; i <= n; i++) xs.push(i);
      ys = xs.map(x => {
        if (reject) {
          const b = pick(r, [2, 2.5, 3]), noise = int(r, -2, 2);
          if (kind === 'negative') return Math.max(1, Math.round(48 - b * x + noise));
          return Math.max(1, Math.round(6 + b * x + noise));
        }
        return int(r, 5, 40);
      });
      Sx = xs.reduce((a, b) => a + b, 0); Sy = ys.reduce((a, b) => a + b, 0);
      Sxx2 = xs.reduce((a, b) => a + b * b, 0); Syy2 = ys.reduce((a, b) => a + b * b, 0);
      Sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
      Sxx = Sxx2 - Sx * Sx / n; Syy = Syy2 - Sy * Sy / n; SxyS = Sxy - Sx * Sy / n;
      rval = SxyS / Math.sqrt(Sxx * Syy);
      okSign = kind === 'two' ? true : kind === 'positive' ? rval >= 0 : rval <= 0;
      okReject = reject
        ? (kind === 'two' ? Math.abs(rval) > cv + 0.04 : kind === 'positive' ? rval > cv + 0.04 : rval < -cv - 0.04)
        : Math.abs(rval) < cv - 0.04;
    } while (tries < 400 && !(okSign && okReject));
    const rS = sig(rval, 3), rAbs = sig(Math.abs(rval), 3);
    const xbar = Sx / n, ybar = Sy / n, bReg = SxyS / Sxx, aReg = ybar - bReg * xbar;
    const summary = 'n = ' + n + ', \\quad \\sum x = ' + Sx + ', \\quad \\sum y = ' + Sy + ' \\\\ \\sum x^{2} = ' + Sxx2 + ', \\quad \\sum y^{2} = ' + Syy2 + ', \\quad \\sum xy = ' + Sxy;
    const phrase = kind === 'two' ? 'whether the correlation between the two variables is non-zero' : 'whether there is a ' + kind + ' correlation between the two variables';
    const cvLine = kind === 'two' ? 'The critical values for a two-tailed test at the 5% significance level are $\\pm ' + cvS + '$. ' : 'The critical value for a one-tailed test at the 5% significance level is $' + cvS + '$. ';
    const isRej = kind === 'two' ? Math.abs(rval) > cv : kind === 'positive' ? rval > cv : rval < -cv;
    const decision = isRej ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
    const hyp = kind === 'positive' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho > 0' : kind === 'negative' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho < 0' : 'H_0: \\rho = 0, \\qquad H_1: \\rho \\ne 0';
    const crit = kind === 'positive' ? 'r > ' + cvS : kind === 'negative' ? 'r < -' + cvS : '|r| > ' + cvS;
    const compare = kind === 'positive' ? 'r = ' + rS + (isRej ? ' > ' : ' < ') + cvS : kind === 'negative' ? 'r = ' + rS + (isRej ? ' < -' : ' > -') + cvS : '|r| = ' + rAbs + (isRej ? ' > ' : ' < ') + cvS;
    const corrWord = kind === 'two' ? 'a non-zero correlation' : 'a ' + kind + ' correlation';
    const conclusion = isRej
      ? 'There is sufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.'
      : 'There is insufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.';
    const graph = {
      type: 'plot', xmin: 0.5, xmax: n + 0.5, ymin: Math.min.apply(null, ys) - 4, ymax: Math.max.apply(null, ys) + 4, aria: 'Scatter diagram with regression line', xlabel: 'x', ylabel: 'y',
      points: xs.map((x, i) => ({ x, y: ys[i], cls: 2 })),
      curves: [{ fn: x => aReg + bReg * x, cls: 1, label: 'regression line', from: 0.5, to: n + 0.5 }],
    };
    return mk({
      prompt: 'For a sample of ' + n + ' paired observations, the summary statistics are shown. Find Pearson\'s product moment correlation coefficient $r$, to 3 significant figures, and test at the 5% significance level ' + phrase + '. ' + cvLine,
      tex: '\\begin{array}{l} ' + summary + ' \\end{array}', answerTex: 'r = ' + rS + '; \\quad ' + decision, difficulty: 3,
      steps: [
        step('Find Sxx', 'S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + fmt(Sxx, 3)),
        step('Find Syy', 'S_{yy} = \\sum y^{2} - \\frac{(\\sum y)^{2}}{n} = ' + Syy2 + ' - \\frac{' + Sy + '^{2}}{' + n + '} = ' + fmt(Syy, 3)),
        step('Find Sxy', 'S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + fmt(SxyS, 3)),
        step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + fmt(SxyS, 3) + '}{\\sqrt{' + fmt(Sxx, 3) + ' \\times ' + fmt(Syy, 3) + '}} = ' + rS),
        step('State the hypotheses', hyp),
        step('The critical value at the 5% level is ' + cvS + ', so the critical region is', crit),
        step('Compare the test statistic with the critical region', compare + ' \\;\\Rightarrow\\; ' + decision),
        step('Conclusion in context', txt(conclusion)),
      ],
      solutionGraph: graph,
    });
  },
});

// =====================================================================
// Sampling methods (quickfire definitions)
// =====================================================================
topic({
  id: 'sampling-methods', area: 'stats', group: 'Data & sampling', order: 40,
  name: 'Sampling methods', blurb: 'Name sampling methods and describe their strengths and weaknesses.',
  gen(seed) {
    const r = rng(seed), pool = [
      { prompt: 'A researcher divides the population into groups (for example, year groups) and takes a random sample from each group, in proportion to the size of the group. Name this sampling method.', answerTex: '\\text{Stratified sampling}', steps: ['The population is split into strata.', 'A random sample is taken from every stratum.', 'The sample sizes match the proportions in the population.'] },
      { prompt: 'A researcher chooses a random starting point on a list and then selects every 10th name. Name this sampling method.', answerTex: '\\text{Systematic sampling}', steps: ['Choose a random starting point.', 'Select every kth member of the ordered list.', 'Here k = 10.'] },
      { prompt: 'A researcher selects the people who are easiest to reach, for example shoppers outside a supermarket. Name this sampling method.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the members are easy to reach.', 'This method is quick but is likely to be biased.'] },
      { prompt: 'A sample is built to match the proportions of known groups in the population, but the members of each group are chosen non-randomly. Name this sampling method.', answerTex: '\\text{Quota sampling}', steps: ['The population is divided into groups with a fixed quota for each group.', 'The interviewer chooses members within each quota.', 'It is not a random method.'] },
      { prompt: 'Each member of the population has an equal chance of being selected, and the sample is chosen using random numbers. Name this sampling method.', answerTex: '\\text{Simple random sampling}', steps: ['Give every member of the population a unique number.', 'Use a random number generator to choose the sample.', 'Every member has an equal chance of selection.'] },
      { prompt: 'Give one disadvantage of a systematic sample.', answerTex: '\\text{A repeating pattern in the list can bias the sample.}', steps: ['If the list is ordered in a way that repeats with the same period as the sampling interval,', 'the sample may over-represent or miss a particular group.'] },
      { prompt: 'Give one advantage of a stratified sample over a simple random sample.', answerTex: '\\text{It guarantees that every group is represented in proportion.}', steps: ['The population is split into strata.', 'A random sample is taken from each stratum in proportion to its size.', 'This can give more representative results than a simple random sample.'] },
      { prompt: 'Give one disadvantage of opportunity sampling.', answerTex: '\\text{The sample may be biased and is unlikely to be representative.}', steps: ['Opportunity sampling chooses the people who are easiest to reach.', 'The sample may over-represent some groups and miss others.', 'Results may not generalise to the whole population.'] },
      { prompt: 'Give one advantage of systematic sampling over simple random sampling.', answerTex: '\\text{It is quick and easy to carry out once the list is ordered.}', steps: ['Choose a random starting point and then every kth member.', 'This is faster than giving every member a random number.', 'The sample is spread evenly through the list.'] },
      { prompt: 'A researcher asks the first 20 students who arrive at a library to complete a survey. Name this sampling method.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the students are easy to reach.', 'It is quick, but students who arrive early may not represent all students.'] },
    ];
    const it = pick(r, pool);
    return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 1 });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
