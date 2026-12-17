/* Statistics: data, probability, distributions and hypothesis testing */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, int, nz, pick, wpick, nCr, normCdf, binomPmf, binomCdf, txt } = U;

function dataList(arr) { return arr.join(', \\; '); }
function supTail(n, p, k) { return 1 - binomCdf(n, p, k - 1); }
function stepNum(x) { return String(Number(Number(x).toFixed(5))); }
function plainDec(x, dp) {
  let s = fixed(x, dp);
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s;
}
function regEqTex(aS, bS) {
  const neg = bS.charAt(0) === '-';
  const mag = neg ? bS.slice(1) : bS;
  const body = mag === '1' ? 'x' : mag + 'x';
  if (aS === '0') return 'y = ' + (neg ? '-' : '') + body;
  return 'y = ' + aS + (neg ? ' - ' : ' + ') + body;
}

// =====================================================================
// Data summary
// =====================================================================
topic({
  id: 'data-summary', area: 'stats', group: 'Data & sampling', order: 10,
  name: 'Mean, median & spread', blurb: 'Calculate averages, standard deviation, quartiles and IQR.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // Level 1 (warm up): median and IQR from ordered data
    if (level === 1) {
      let arr; do { arr = []; for (let i = 0; i < 8; i++) arr.push(int(r, 2, 40)); arr.sort((a, b) => a - b); } while (new Set(arr).size < 5);
      const Q1 = (arr[1] + arr[2]) / 2, med = (arr[3] + arr[4]) / 2, Q3 = (arr[5] + arr[6]) / 2, IQR = Q3 - Q1;
      return mk({
        prompt: 'For the data below, find the median and the interquartile range.',
        tex: dataList(arr) + ' \\qquad \\text{(already in order)}', answerTex: '\\text{median} = ' + fmt(med, 2) + ', \\qquad \\text{IQR} = ' + fmt(IQR, 2), difficulty: 1, calc: false,
        steps: [
          step('The data are already in order (n = 8)', 'x_1, x_2, \\ldots, x_8'),
          step('The median is the mean of the 4th and 5th values', 'Q_2 = \\frac{' + arr[3] + ' + ' + arr[4] + '}{2} = ' + fmt(med, 2)),
          step('The lower quartile is the median of the lower four values', 'Q_1 = \\frac{' + arr[1] + ' + ' + arr[2] + '}{2} = ' + fmt(Q1, 2)),
          step('The upper quartile is the median of the upper four values', 'Q_3 = \\frac{' + arr[5] + ' + ' + arr[6] + '}{2} = ' + fmt(Q3, 2)),
          step('Interquartile range', '\\text{IQR} = Q_3 - Q_1 = ' + fmt(Q3, 2) + ' - ' + fmt(Q1, 2) + ' = ' + fmt(IQR, 2)),
        ],
        solutionGraph: { type: 'box', min: arr[0], q1: Q1, med, q3: Q3, max: arr[7], outliers: [], xlabel: 'Data value', aria: 'Box plot of the data' },
      });
    }
    // Level 3 (challenge): find a missing value from the mean, then the standard deviation
    if (level === 3) {
      const base = []; for (let i = 0; i < 8; i++) base.push(int(r, 4, 24));
      const B = base.reduce((a, b) => a + b, 0);
      let x = 9 * (Math.floor(B / 9) + int(r, 1, 4)) - B;
      while (x < 4) x += 9;
      while (x > 36) x -= 9;
      const all = base.concat([x]), n = 9;
      const S = B + x, mean = S / n, S2 = all.reduce((a, b) => a + b * b, 0);
      const variance = S2 / n - mean * mean, sd = Math.sqrt(variance), sdS = sig(sd, 3);
      return mk({
        prompt: 'The nine numbers below have mean $' + mean + '$. One of the numbers is $x$. Find the value of $x$, and find the standard deviation of the nine numbers to 3 significant figures.',
        tex: dataList(base) + ', \\; x', answerTex: 'x = ' + x + ', \\qquad \\sigma = ' + sdS, difficulty: 3,
        steps: [
          step('Use the mean to find the total of the nine numbers', '\\sum x = 9 \\times ' + mean + ' = ' + S),
          step('Add the eight known values', '\\text{sum of the eight known values} = ' + B),
          step('Subtract to find x', 'x = ' + S + ' - ' + B + ' = ' + x),
          step('Find the sum of the squares of all nine values', '\\sum x^{2} = ' + S2),
          step('Use the standard deviation formula', '\\sigma = \\sqrt{\\frac{\\sum x^{2}}{n} - \\bar{x}^{2}} = \\sqrt{\\frac{' + S2 + '}{9} - ' + (mean * mean) + '} = ' + sdS + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    // Level 2 (standard): mean and standard deviation from raw data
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
  },
});

// =====================================================================
// Histograms
// =====================================================================
topic({
  id: 'histograms', area: 'stats', group: 'Data & sampling', order: 20,
  name: 'Histograms', blurb: 'Use frequency density and estimate frequencies from a histogram.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // Level 1 (warm up): find the frequency density of one class
    if (level === 1) {
      const lo = pick(r, [0, 10, 20, 30, 40, 50]), w = pick(r, [5, 8, 10, 20]), freq = pick(r, [12, 16, 20, 24, 30, 36, 40]);
      const fd = freq / w;
      return mk({
        prompt: 'A histogram is drawn for grouped data. The class $' + lo + ' \\le t < ' + (lo + w) + '$ has frequency ' + freq + '. Find the frequency density of this class.',
        tex: lo + ' \\le t < ' + (lo + w) + ' \\qquad \\text{frequency} = ' + freq,
        answerTex: '\\text{FD} = ' + fmt(fd, 2), difficulty: 1, calc: false,
        steps: [
          step('Find the class width', (lo + w) + ' - ' + lo + ' = ' + w),
          step('Frequency density = frequency ÷ class width', '\\text{FD} = \\frac{' + freq + '}{' + w + '} = ' + fmt(fd, 2)),
        ],
      });
    }
    // Level 3 (challenge): missing frequency from the total, then a frequency density estimate
    if (level === 3) {
      const edges = [0, 10, 20, 30, 50, 70];
      const freqs = edges.slice(0, -1).map(() => pick(r, [12, 16, 20, 24, 28, 32, 36, 40]));
      const hidden = 2, total = freqs.reduce((a, b) => a + b, 0);
      const bars = edges.slice(0, -1).map((lo, i) => ({ lo, hi: edges[i + 1], freq: freqs[i], fd: freqs[i] / (edges[i + 1] - lo) }));
      const tb = bars[3], sub = 10, est = tb.fd * sub;
      const rows = bars.map((b, i) => b.lo + ' \\le t < ' + b.hi + ' & ' + (i === hidden ? '?' : b.freq)).join(' \\\\ ');
      const table = '\\begin{array}{c|c} \\text{Time (min)} & \\text{Frequency} \\\\ \\hline ' + rows + ' \\\\ \\hline \\text{Total} & ' + total + ' \\end{array}';
      const knownSum = freqs.reduce((a, b, i) => i === hidden ? a : a + b, 0);
      return mk({
        prompt: 'The table shows the times taken by ' + total + ' students. The frequency for the $20 \\le t < 30$ class is missing. Find the missing frequency, find the frequency density of the $30 \\le t < 50$ class, and use it to estimate how many students took between 40 and 50 minutes.',
        tex: table,
        answerTex: '\\text{missing frequency} = ' + freqs[hidden] + ', \\qquad \\text{FD} = ' + fmt(tb.fd, 2) + ', \\qquad \\text{estimate} = ' + fmt(est, 2) + ' \\text{ students}',
        difficulty: 3, calc: false,
        steps: [
          step('Subtract the known frequencies from the total', freqs[hidden] + ' = ' + total + ' - ' + knownSum + ' = ' + freqs[hidden]),
          step('Frequency density of the 30 ≤ t < 50 class', '\\text{FD} = \\frac{' + tb.freq + '}{50 - 30} = \\frac{' + tb.freq + '}{20} = ' + fmt(tb.fd, 2)),
          step('The subinterval 40 ≤ t < 50 has width ' + sub, '\\text{Estimated frequency} = \\text{FD} \\times \\text{width}'),
          step('Calculate', '= ' + fmt(tb.fd, 2) + ' \\times ' + sub + ' = ' + fmt(est, 2) + ' \\text{ students}'),
        ],
        solutionGraph: { type: 'hist', bars: bars.map(b => ({ lo: b.lo, hi: b.hi, fd: b.fd })), xlabel: 'Time (minutes)', ylabel: 'Frequency density', aria: 'Histogram of times' },
      });
    }
    // Level 2 (standard): frequency density and estimate from the full table
    const classes = [[0, 10, pick(r, [8, 12, 16, 20])], [10, 20, pick(r, [8, 12, 16, 20])], [20, 40, pick(r, [20, 24, 28, 32, 36, 40])], [40, 60, pick(r, [20, 24, 28, 32, 36, 40])], [60, 80, pick(r, [20, 24, 28, 32, 36, 40])]];
    const bars = classes.map(c => ({ lo: c[0], hi: c[1], freq: c[2], fd: c[2] / (c[1] - c[0]) }));
    const ti = pick(r, [2, 3, 4]), tb = bars[ti], sub = 10, est = tb.fd * sub;
    const rows = bars.map(b => b.lo + ' \\le t < ' + b.hi + ' & ' + b.freq).join(' \\\\ ');
    const table = '\\begin{array}{c|c} \\text{Time (min)} & \\text{Frequency} \\\\ \\hline ' + rows + ' \\end{array}';
    return mk({
      prompt: 'The table shows the times taken by a group of students. Find the frequency density of the ' + tb.lo + ' ≤ t < ' + tb.hi + ' class, and use it to estimate how many students took between ' + tb.lo + ' and ' + (tb.lo + sub) + ' minutes.',
      tex: table, answerTex: '\\text{FD} = ' + fmt(tb.fd, 2) + ', \\qquad \\text{estimate} = ' + fmt(est, 2) + ' \\text{ students}', difficulty: 2, calc: false,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), q1 = int(r, 18, 42), iqr = int(r, 8, 20), q3 = q1 + iqr;
    const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
    const med = q1 + int(r, Math.ceil(iqr * 0.3), Math.floor(iqr * 0.7));
    // Level 1 (warm up): find the IQR and the upper fence
    if (level === 1) {
      return mk({
        prompt: 'For a data set, $Q_1 = ' + q1 + '$ and $Q_3 = ' + q3 + '$. Find the interquartile range and the upper fence $Q_3 + 1.5 \\times \\text{IQR}$.',
        tex: 'Q_1 = ' + q1 + ', \\qquad Q_3 = ' + q3,
        answerTex: '\\text{IQR} = ' + iqr + ', \\qquad \\text{upper fence} = ' + fmt(uf, 1), difficulty: 1, calc: false,
        steps: [
          step('Find the interquartile range', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
          step('Find 1.5 × IQR', '1.5 \\times ' + iqr + ' = ' + fmt(1.5 * iqr, 1)),
          step('Upper fence', 'Q_3 + 1.5 \\times \\text{IQR} = ' + q3 + ' + ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(uf, 1)),
        ],
      });
    }
    const min = Math.max(Math.ceil(lf + 1), q1 - int(r, 3, Math.max(4, Math.floor(iqr * 0.8))));
    const max = Math.floor(uf) + int(r, 1, 9);
    // Level 3 (challenge): both fences, justify each outlier, then a reverse question
    if (level === 3) {
      const maxOut = Math.floor(uf) + int(r, 3, 9);
      return mk({
        prompt: 'An outlier is a value below $Q_1 - 1.5 \\times \\text{IQR}$ or above $Q_3 + 1.5 \\times \\text{IQR}$. A data set has the summary below. (a) Show that the maximum is an outlier and that the minimum is not an outlier. (b) The maximum is replaced by an integer value that is not an outlier. Find the greatest possible value of this integer.',
        tex: 'Q_1 = ' + q1 + ', \\quad Q_2 = ' + med + ', \\quad Q_3 = ' + q3 + ', \\quad \\min = ' + min + ', \\quad \\max = ' + maxOut,
        answerTex: '\\text{upper fence} = ' + fmt(uf, 1) + ', \\quad \\text{lower fence} = ' + fmt(lf, 1) + '; \\quad ' + maxOut + ' > ' + fmt(uf, 1) + ' \\text{ and } ' + min + ' > ' + fmt(lf, 1) + '; \\quad \\text{greatest value} = ' + Math.floor(uf),
        difficulty: 3, calc: false,
        steps: [
          step('Find the interquartile range', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
          step('Find 1.5 × IQR', '1.5 \\times ' + iqr + ' = ' + fmt(1.5 * iqr, 1)),
          step('Find both fences', '\\text{lower fence} = ' + q1 + ' - ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(lf, 1) + ', \\qquad \\text{upper fence} = ' + q3 + ' + ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(uf, 1)),
          step('Compare the maximum with the upper fence', maxOut + ' > ' + fmt(uf, 1) + ' \\;\\Rightarrow\\; ' + maxOut + ' \\text{ is an outlier}'),
          step('Compare the minimum with the lower fence', min + ' > ' + fmt(lf, 1) + ' \\;\\Rightarrow\\; ' + min + ' \\text{ is not an outlier}'),
          step('The greatest integer that is not an outlier is the largest integer not above the upper fence', Math.floor(uf) + ' \\le ' + fmt(uf, 1) + ' \\;\\Rightarrow\\; \\text{greatest value} = ' + Math.floor(uf)),
        ],
        solutionGraph: { type: 'box', min, q1, med, q3, max: Math.floor(uf), outliers: [maxOut], xlabel: 'Data value', aria: 'Box plot with an outlier marked' },
      });
    }
    // Level 2 (standard): decide whether the maximum is an outlier
    return mk({
      prompt: 'An outlier is a value below $Q_1 - 1.5 \\times \\text{IQR}$ or above $Q_3 + 1.5 \\times \\text{IQR}$. Find the upper fence $Q_3 + 1.5 \\times \\text{IQR}$ and decide whether the maximum is an outlier.',
      tex: 'Q_1 = ' + q1 + ', \\quad Q_2 = ' + med + ', \\quad Q_3 = ' + q3 + ', \\quad \\min = ' + min + ', \\quad \\max = ' + max,
      answerTex: '\\text{upper fence} = ' + fmt(uf, 1) + '; \\quad \\text{yes, } ' + max + ' \\text{ is an outlier}', difficulty: 2, calc: false,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // Level 1 (warm up): find the regression line when Sxx and Sxy are given directly
    if (level === 1) {
      const n = pick(r, [5, 8, 10]), xbar = pick(r, [2, 3, 4, 5]), ybar = pick(r, [8, 10, 12, 14, 16]);
      const b0 = pick(r, [0.4, 0.5, 0.8, 1, 1.2, -0.4, -0.5, -0.8]), Sxx = pick(r, [20, 25, 40, 50]);
      const SxyS = Math.round(b0 * Sxx * 100) / 100, b = SxyS / Sxx, a = ybar - b * xbar;
      const bS = sig(b, 3), aS = sig(a, 3);
      const eq = regEqTex(aS, bS);
      return mk({
        prompt: 'For ' + n + ' pairs of data, the summary statistics are shown. Find the equation of the regression line of $y$ on $x$ in the form $y = a + bx$. Give $a$ and $b$ to 3 significant figures.',
        tex: '\\begin{array}{l} n = ' + n + ', \\quad \\bar{x} = ' + xbar + ', \\quad \\bar{y} = ' + ybar + ' \\\\ S_{xx} = ' + Sxx + ', \\quad S_{xy} = ' + SxyS + ' \\end{array}',
        answerTex: eq, difficulty: 1, calc: false,
        steps: [
          step('Use the gradient formula', 'b = \\frac{S_{xy}}{S_{xx}} = \\frac{' + SxyS + '}{' + Sxx + '} = ' + bS),
          step('Use a = ȳ − b x̄', 'a = ' + ybar + ' - (' + bS + ')(' + xbar + ') = ' + aS),
          step('Write the regression line', eq),
        ],
      });
    }
    // Generate paired data for levels 2 and 3
    const n = pick(r, [5, 6]), xsAll = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n).sort((a, b) => a - b);
    const a0 = int(r, 10, 20), b0 = pick(r, [1, 2, -1, -2]), xs = xsAll, ys = xs.map(x => Math.max(1, a0 + b0 * x + int(r, -3, 3)));
    const Sx = xs.reduce((a, b) => a + b, 0), Sy = ys.reduce((a, b) => a + b, 0);
    const Sxx2 = xs.reduce((a, b) => a + b * b, 0), Syy2 = ys.reduce((a, b) => a + b * b, 0);
    const Sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
    const Sxx = Sxx2 - Sx * Sx / n, Syy = Syy2 - Sy * Sy / n, SxyS = Sxy - Sx * Sy / n;
    const xbar = Sx / n, ybar = Sy / n, b = SxyS / Sxx, a = ybar - b * xbar;
    const rval = SxyS / Math.sqrt(Sxx * Syy);
    const summary = 'n = ' + n + ', \\quad \\sum x = ' + Sx + ', \\quad \\sum y = ' + Sy + ' \\\\ \\sum x^{2} = ' + Sxx2 + ', \\quad \\sum y^{2} = ' + Syy2 + ', \\quad \\sum xy = ' + Sxy;
    const bS = sig(b, 3), aS = sig(Number(stepNum(ybar)) - Number(stepNum(b)) * Number(stepNum(xbar)), 3);
    const eq = regEqTex(aS, bS);
    const graph = {
      type: 'plot', xmin: Math.min.apply(null, xs) - 1, xmax: Math.max.apply(null, xs) + 1, ymin: Math.min.apply(null, ys) - 3, ymax: Math.max.apply(null, ys) + 3, aria: 'Scatter diagram with regression line', xlabel: 'x', ylabel: 'y',
      points: xs.map((x, i) => ({ x, y: ys[i], cls: 2 })), curves: [{ fn: x => a + b * x, cls: 1, label: eq, dash: false }],
    };
    // Level 3 (challenge): find r, find the regression line and use it to predict
    if (level === 3) {
      const x0 = pick(r, xs), pred = Number(aS) + Number(bS) * x0;
      const rS = sig(rval, 3), predS = sig(pred, 3);
      const mult = b < 0 ? ' - ' + sig(-b, 3) : ' + ' + bS;
      return mk({
        prompt: 'The summary statistics for ' + n + ' pairs of data are shown. (a) Find Pearson\'s product moment correlation coefficient $r$, to 3 significant figures. (b) Find the equation of the regression line of $y$ on $x$ in the form $y = a + bx$, with $a$ and $b$ to 3 significant figures. (c) Use your line to estimate $y$ when $x = ' + x0 + '$.',
        tex: '\\begin{array}{l} ' + summary + ' \\end{array}',
        answerTex: 'r = ' + rS + ', \\qquad ' + eq + ', \\qquad y \\approx ' + predS + ' \\text{ when } x = ' + x0,
        difficulty: 3,
        steps: [
          step('Find Sxx', 'S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + stepNum(Sxx)),
          step('Find Syy', 'S_{yy} = \\sum y^{2} - \\frac{(\\sum y)^{2}}{n} = ' + Syy2 + ' - \\frac{' + Sy + '^{2}}{' + n + '} = ' + stepNum(Syy)),
          step('Find Sxy', 'S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + stepNum(SxyS)),
          step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + stepNum(SxyS) + '}{\\sqrt{' + stepNum(Sxx) + ' \\times ' + stepNum(Syy) + '}} = ' + rS),
          step('Find the gradient and the means', 'b = \\frac{S_{xy}}{S_{xx}} = \\frac{' + stepNum(SxyS) + '}{' + stepNum(Sxx) + '} = ' + bS + ', \\qquad \\bar{x} = ' + stepNum(xbar) + ', \\quad \\bar{y} = ' + stepNum(ybar)),
          step('Find the intercept a = ȳ − b x̄', 'a = ' + stepNum(ybar) + ' - (' + stepNum(b) + ')(' + stepNum(xbar) + ') = ' + aS),
          step('Write the regression line', eq),
          step('Substitute x = ' + x0, 'y \\approx ' + aS + mult + ' \\times ' + x0 + ' = ' + predS),
        ],
        solutionGraph: graph,
      });
    }
    // Level 2 (standard): regression line or PMCC from raw summary statistics
    const kind = wpick(r, [['reg', 3], ['pmcc', 1]]);
    if (kind === 'reg') {
      return mk({
        prompt: 'For a sample of paired data, the summary statistics are shown. Find the equation of the regression line of $y$ on $x$ in the form $y = a + bx$. Give $a$ and $b$ to 3 significant figures.',
        tex: '\\begin{array}{l} ' + summary + ' \\end{array}', answerTex: eq, difficulty: 2,
        steps: [
          step('Find the means', '\\bar{x} = \\frac{' + Sx + '}{' + n + '} = ' + stepNum(xbar) + ', \\qquad \\bar{y} = \\frac{' + Sy + '}{' + n + '} = ' + stepNum(ybar)),
          step('Find Sxx and Sxy', 'S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + stepNum(Sxx)),
          step('', 'S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + stepNum(SxyS)),
          step('Gradient b = Sxy / Sxx', 'b = \\frac{' + stepNum(SxyS) + '}{' + stepNum(Sxx) + '} = ' + bS),
          step('Intercept a = ȳ − b x̄', 'a = ' + stepNum(ybar) + ' - (' + stepNum(b) + ')(' + stepNum(xbar) + ') = ' + aS),
          step('Write the regression line', eq),
        ],
        solutionGraph: graph,
      });
    }
    return mk({
      prompt: "Find Pearson's product moment correlation coefficient $r$ for the paired data summarised below. Give your answer to 3 significant figures.",
      tex: '\\begin{array}{l} ' + summary + ' \\end{array}', answerTex: 'r = ' + sig(rval, 3), difficulty: 2,
      steps: [
        step('Find Sxx, Syy and Sxy', 'S_{xx} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + stepNum(Sxx)),
        step('', 'S_{yy} = ' + Syy2 + ' - \\frac{' + Sy + '^{2}}{' + n + '} = ' + stepNum(Syy)),
        step('', 'S_{xy} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + stepNum(SxyS)),
        step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + stepNum(SxyS) + '}{\\sqrt{' + stepNum(Sxx) + ' \\times ' + stepNum(Syy) + '}} = ' + sig(rval, 3)),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), fracs = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5]];
    // Level 1 (warm up): P(A ∪ B) for independent events
    if (level === 1) {
      const p = pick(r, fracs), q = pick(r, fracs);
      const P = rat(p[0], p[1]), Q = rat(q[0], q[1]), PQ = ratMul(P, Q);
      const uni = ratAdd(ratAdd(P, Q), ratNeg(PQ));
      return mk({
        prompt: 'Events A and B are independent. Find $P(A \\cup B)$.',
        tex: 'P(A) = ' + ratTex(P) + ', \\qquad P(B) = ' + ratTex(Q), answerTex: 'P(A \\cup B) = ' + ratTex(uni), difficulty: 1, calc: false,
        steps: [
          step('For independent events, multiply to find the intersection', 'P(A \\cap B) = P(A)P(B) = ' + ratTex(P) + ' \\times ' + ratTex(Q) + ' = ' + ratTex(PQ)),
          step('Use the addition rule', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
          step('Substitute', '= ' + ratTex(P) + ' + ' + ratTex(Q) + ' - ' + ratTex(PQ) + ' = ' + ratTex(uni)),
        ],
      });
    }
    // Level 3 (challenge): establish independence from P(A ∪ B)
    if (level === 3) {
      const indep = r() < 0.5;
      const k = pick(r, [[3, 4], [5, 4], [2, 3], [4, 3]]);
      const P2 = pick(r, [[1, 2], [1, 4], [3, 4], [2, 3]]), Q2 = pick(r, [[1, 3], [1, 5], [2, 5], [3, 5]]);
      const PP = rat(P2[0], P2[1]), QQ = rat(Q2[0], Q2[1]);
      const b2 = indep ? ratMul(PP, QQ) : ratMul(ratMul(PP, QQ), rat(k[0], k[1]));
      const u2 = ratAdd(ratAdd(PP, QQ), ratNeg(b2));
      const prod2 = ratMul(PP, QQ), indep2 = ratVal(b2) === ratVal(prod2);
      return mk({
        prompt: 'Events A and B are such that $P(A) = ' + ratTex(PP) + '$, $P(B) = ' + ratTex(QQ) + '$ and $P(A \\cup B) = ' + ratTex(u2) + '$. (a) Find $P(A \\cap B)$. (b) Determine whether A and B are independent. Give a reason for your answer.',
        tex: 'P(A) = ' + ratTex(PP) + ', \\qquad P(B) = ' + ratTex(QQ) + ', \\qquad P(A \\cup B) = ' + ratTex(u2),
        answerTex: 'P(A \\cap B) = ' + ratTex(b2) + '; \\quad ' + (indep2 ? '\\text{independent}' : '\\text{not independent}') + ' \\; (P(A)P(B) = ' + ratTex(prod2) + ')',
        difficulty: 3, calc: false,
        steps: [
          step('Use the addition rule', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
          step('Rearrange to find the intersection', 'P(A \\cap B) = ' + ratTex(PP) + ' + ' + ratTex(QQ) + ' - ' + ratTex(u2) + ' = ' + ratTex(b2)),
          step('For independent events, P(A ∩ B) would equal P(A) × P(B)', 'P(A)P(B) = ' + ratTex(PP) + ' \\times ' + ratTex(QQ) + ' = ' + ratTex(prod2)),
          step('Compare the two values', ratTex(b2) + (indep2 ? ' = ' : ' \\ne ') + ratTex(prod2)),
          step('Conclude', indep2 ? '\\text{So } P(A \\cap B) = P(A)P(B) \\text{ and A, B are independent}' : '\\text{So } P(A \\cap B) \\ne P(A)P(B) \\text{ and A, B are not independent}'),
        ],
      });
    }
    // Level 2 (standard): conditional probability or set notation
    const kind = wpick(r, [['conditional', 2], ['sets', 2]]);
    if (kind === 'conditional') {
      const pb = pick(r, [[1, 2], [2, 5], [3, 5], [3, 4], [4, 5], [5, 8]]);
      const PB = rat(pb[0], pb[1]);
      const pcList = [[1, 2], [1, 3], [2, 3], [2, 5], [3, 5], [3, 4]].filter(x => rat(x[0], x[1]).n / rat(x[0], x[1]).d < PB.n / PB.d);
      const pc = pick(r, pcList);
      const PAB = rat(pc[0], pc[1]), ans = rat(PAB.n * PB.d, PAB.d * PB.n);
      return mk({
        prompt: 'Find the conditional probability $P(A \\mid B)$.',
        tex: 'P(B) = ' + ratTex(PB) + ', \\qquad P(A \\cap B) = ' + ratTex(PAB), answerTex: 'P(A \\mid B) = ' + ratTex(ans), difficulty: 2, calc: false,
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
      tex: '', answerTex: 'P(M \\cup P) = ' + ratTex(ans), difficulty: 2, calc: false, altAnswers: ans.d !== N ? ['\\frac{' + uni + '}{' + N + '}'] : undefined,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), red = int(r, 3, 9), blue = int(r, 3, 9), n = red + blue;
    // Level 1 (warm up): both counters are red
    if (level === 1) {
      const num = red * (red - 1), den = n * (n - 1), ans = rat(num, den);
      return mk({
        prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. Find the probability that both counters are red.',
        tex: '', answerTex: ratTex(ans), difficulty: 1, calc: false, altAnswers: ans.d !== den ? ['\\frac{' + num + '}{' + den + '}'] : undefined,
        steps: [
          step('The first counter must be red', 'P(\\text{first red}) = \\frac{' + red + '}{' + n + '}'),
          step('Then one fewer red and one fewer counter remain', 'P(\\text{second red} \\mid \\text{first red}) = \\frac{' + (red - 1) + '}{' + (n - 1) + '}'),
          step('Multiply along the branch', 'P(\\text{both red}) = \\frac{' + red + '}{' + n + '} \\times \\frac{' + (red - 1) + '}{' + (n - 1) + '} = ' + ratTex(ans)),
        ],
      });
    }
    // Level 3 (challenge): three counters, at least one red, using the complement
    if (level === 3) {
      const num = n * (n - 1) * (n - 2), blueWays = blue * (blue - 1) * (blue - 2), ans = rat(num - blueWays, num);
      return mk({
        prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Three counters are taken at random without replacement. Find the probability that at least one counter is red.',
        tex: '', answerTex: ratTex(ans), difficulty: 3, calc: false, altAnswers: ans.d !== num ? ['\\frac{' + (num - blueWays) + '}{' + num + '}'] : undefined,
        steps: [
          step('Use the complement: P(at least one red) = 1 − P(no red)', 'P(\\text{at least one red}) = 1 - P(\\text{all three blue})'),
          step('Find P(all three blue) by multiplying along the branch', 'P(BBB) = \\frac{' + blue + '}{' + n + '} \\times \\frac{' + (blue - 1) + '}{' + (n - 1) + '} \\times \\frac{' + (blue - 2) + '}{' + (n - 2) + '}'),
          step('Multiply the fractions', 'P(BBB) = \\frac{' + blueWays + '}{' + num + '}'),
          step('Subtract from 1', 'P(\\text{at least one red}) = 1 - \\frac{' + blueWays + '}{' + num + '} = \\frac{' + (num - blueWays) + '}{' + num + '} = ' + ratTex(ans)),
        ],
      });
    }
    // Level 2 (standard): exactly one counter is red
    const num = 2 * red * blue, den = n * (n - 1), ans = rat(num, den);
    return mk({
      prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. Find the probability that exactly one counter is red.',
      tex: '', answerTex: ratTex(ans), difficulty: 2, calc: false, altAnswers: ans.d !== den ? ['\\frac{' + num + '}{' + den + '}'] : undefined,
      steps: [
        step('Exactly one red can happen as RB or BR', 'P(RB) = \\frac{' + red + '}{' + n + '} \\times \\frac{' + blue + '}{' + (n - 1) + '}'),
        step('', 'P(BR) = \\frac{' + blue + '}{' + n + '} \\times \\frac{' + red + '}{' + (n - 1) + '}'),
        step('Add the two probabilities', 'P(\\text{exactly one red}) = \\frac{' + red * blue + '}{' + den + '} + \\frac{' + red * blue + '}{' + den + '} = \\frac{' + num + '}{' + den + '} = ' + ratTex(ans)),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed); let w;
    do { w = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4), 1]; w[3] = 10 - w[0] - w[1] - w[2]; } while (w[3] < 1 || w[3] > 4);
    const P = w.map(v => rat(v, 10));
    const mu = ratAdd(ratAdd(P[1], ratMul(P[2], rat(2))), ratMul(P[3], rat(3)));
    const e2 = ratAdd(ratAdd(P[1], ratMul(P[2], rat(4))), ratMul(P[3], rat(9)));
    const vr = ratAdd(e2, ratNeg(ratMul(mu, mu)));
    // Level 1 (warm up): find the missing probability k
    if (level === 1) {
      const u = pick(r, [1, 2, 3]);
      const pTex = P.map((p, i) => i === u ? 'k' : ratTex(p));
      const others = P.reduce((acc, p, i) => i === u ? acc : ratAdd(acc, p), rat(0));
      const ans = ratAdd(rat(1), ratNeg(others));
      const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + pTex.join(' & ');
      return mk({
        prompt: 'The random variable $X$ has the probability distribution shown, where $k$ is a constant. Find the value of $k$.',
        tex: '\\begin{array}{c|cccc} ' + row + ' \\\\ \\end{array}',
        answerTex: 'k = ' + ratTex(ans), difficulty: 1, calc: false,
        steps: [
          step('The probabilities must add to 1', pTex.join(' + ') + ' = 1'),
          step('Sum the known probabilities', others ? ratTex(others) : '0'),
          step('Subtract from 1', 'k = 1 - ' + (others ? ratTex(others) : '0') + ' = ' + ratTex(ans)),
        ],
      });
    }
    // Level 3 (challenge): recover k from E(X), then find Var(X)
    if (level === 3) {
      const u = pick(r, [1, 2]);
      const pTex = P.map((p, i) => i === u ? 'k' : ratTex(p));
      const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + pTex.join(' & ');
      const muS = ratTex(mu);
      const e2Terms = [1, 2, 3].map(i => ratMul(P[i], rat(i * i)));
      const e2S = ratAdd(ratAdd(e2Terms[0], e2Terms[1]), e2Terms[2]);
      const kCoeff = u, constant = [1, 2, 3].reduce((acc, i) => i === u ? acc : ratAdd(acc, ratMul(P[i], rat(u))), rat(0));
      const knownInE = [1, 2, 3].reduce((acc, i) => i === u ? acc : ratAdd(acc, ratMul(P[i], rat(i))), rat(0));
      return mk({
        prompt: 'The random variable $X$ has the probability distribution shown, where $k$ is a constant. Given that $E(X) = ' + muS + '$, find the value of $k$ and the value of $\\operatorname{Var}(X)$.',
        tex: '\\begin{array}{c|cccc} ' + row + ' \\end{array}',
        answerTex: 'k = ' + ratTex(P[u]) + ', \\qquad \\operatorname{Var}(X) = ' + ratTex(vr), difficulty: 3, calc: false,
        steps: [
          step('Write E(X) in terms of k', 'E(X) = ' + (knownInE ? ratTex(knownInE) : '0') + ' + ' + u + 'k = ' + muS),
          step('Solve for k', u + 'k = ' + ratTex(ratAdd(mu, ratNeg(knownInE))) + ' \\;\\Rightarrow\\; k = ' + ratTex(P[u])),
          step('Find E(X²) using the value of k', 'E(X^{2}) = ' + ratTex(e2S)),
          step('Use Var(X) = E(X²) − [E(X)]²', '\\operatorname{Var}(X) = ' + ratTex(e2S) + ' - \\left(' + muS + '\\right)^{2} = ' + ratTex(vr)),
        ],
      });
    }
    // Level 2 (standard): find E(X) and Var(X)
    const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + P.map(p => ratTex(p)).join(' & ') + ' \\\\ \\hline xP(X=x) & 0 & ' + ratTex(P[1]) + ' & ' + ratTex(ratMul(P[2], rat(2))) + ' & ' + ratTex(ratMul(P[3], rat(3)));
    return mk({
      prompt: 'The random variable $X$ has the probability distribution shown. Find $E(X)$ and $\\operatorname{Var}(X)$.',
      tex: '\\begin{array}{c|cccc} ' + row + ' \\\\ \\end{array}', answerTex: 'E(X) = ' + ratTex(mu) + ', \\qquad \\operatorname{Var}(X) = ' + ratTex(vr), difficulty: 2, calc: false,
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), n = int(r, 5, 10), p = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]);
    // Level 1 (warm up): mean and variance
    if (level === 1) {
      const mean = n * p, vr = n * p * (1 - p);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Write down the mean and the variance of $X$.',
        tex: '', answerTex: 'E(X) = ' + fmt(mean, 3) + ', \\qquad \\operatorname{Var}(X) = ' + fmt(vr, 3), difficulty: 1, calc: false,
        steps: [
          step('For X ~ B(n, p), the mean is np', 'E(X) = np = ' + n + ' \\times ' + p + ' = ' + fmt(mean, 3)),
          step('The variance is np(1 − p)', '\\operatorname{Var}(X) = np(1 - p) = ' + n + ' \\times ' + p + ' \\times ' + fmt(1 - p, 2) + ' = ' + fmt(vr, 3)),
        ],
      });
    }
    // Level 3 (challenge): smallest sample size so P(at least one) > T
    if (level === 3) {
      const p0 = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), T = pick(r, [0.9, 0.95, 0.99]);
      let m = 1; while (1 - Math.pow(1 - p0, m) <= T + 1e-12 && m < 500) m++;
      const rhs = Math.log(1 - T), lhs = Math.log(1 - p0), ratio = rhs / lhs;
      const rhsS = fixed(rhs, 4), lhsS = fixed(lhs, 4), ratioS = fixed(ratio, 4);
      return mk({
        prompt: 'In a large population, a proportion $' + p0 + '$ of people have a certain characteristic. A random sample of $n$ people is taken. The probability that at least one person in the sample has the characteristic is greater than $' + T + '$. Find the smallest possible value of $n$.',
        tex: '', answerTex: 'n = ' + m, difficulty: 3,
        steps: [
          step('Use the complement', 'P(\\text{at least one}) = 1 - P(\\text{none})'),
          step('The probability that none has the characteristic is (1 − p)ⁿ', 'P(\\text{none}) = (' + fmt(1 - p0, 2) + ')^{n}'),
          step('Form the inequality', '1 - (' + fmt(1 - p0, 2) + ')^{n} > ' + T + ' \\;\\Rightarrow\\; (' + fmt(1 - p0, 2) + ')^{n} < ' + fmt(1 - T, 2)),
          step('Take logarithms (ln of a number below 1 is negative, so reverse the inequality)', 'n \\ln(' + fmt(1 - p0, 2) + ') < \\ln(' + fmt(1 - T, 2) + ') \\;\\Rightarrow\\; n > \\frac{' + rhsS + '}{' + lhsS + '} = ' + ratioS),
          step('n must be a whole number, so round up', 'n = ' + m),
        ],
      });
    }
    // Level 2 (standard): P(X = k) or a cumulative probability
    const kind = wpick(r, [['prob', 3], ['cum', 3]]);
    if (kind === 'cum') {
      const upper = r() < 0.5;
      let k = 0, prob = 0;
      do { k = int(r, 0, n); prob = upper ? binomCdf(n, p, k) : 1 - binomCdf(n, p, k - 1); } while (prob < 0.05 || prob > 0.95);
      const ansS = sig(prob, 3);
      const comp = upper ? 'P(X \\le ' + k + ')' : 'P(X \\ge ' + k + ')';
      const sumExpr = upper ? '\\sum_{r=0}^{' + k + '}' : '\\sum_{r=' + k + '}^{' + n + '}';
      const terms = [];
      if (upper) { for (let i = 0; i <= k; i++) terms.push(fmt(binomPmf(n, p, i), 6)); }
      else { for (let i = k; i <= n; i++) terms.push(fmt(binomPmf(n, p, i), 6)); }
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
    const k = int(r, 1, n - 1), C = nCr(n, k), prob = binomPmf(n, p, k), ansS = sig(prob, 3);
    return mk({
      prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Find $P(X = ' + k + ')$. Give your answer to 3 significant figures.',
      tex: '', answerTex: 'P(X = ' + k + ') \\approx ' + ansS, difficulty: 2,
      steps: [
        step('Use the binomial probability formula', 'P(X = k) = \\binom{n}{k}p^{k}(1 - p)^{n - k}'),
        step('Substitute n = ' + n + ', p = ' + p + ', k = ' + k, 'P(X = ' + k + ') = \\binom{' + n + '}{' + k + '}(' + p + ')^{' + k + '}(' + fmt(1 - p, 2) + ')^{' + (n - k) + '}'),
        step('Evaluate', '= ' + C + ' \\times ' + plainDec(Math.pow(p, k), 10) + ' \\times ' + plainDec(Math.pow(1 - p, n - k), 10) + ' \\approx ' + ansS),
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), mu = int(r, 4, 20) * 5, sd = pick(r, [2, 4, 5, 6, 8, 10, 12, 15]), sigma2 = sd * sd;
    const pdf = x => Math.exp(-((x - mu) * (x - mu)) / (2 * sigma2)) / (sd * Math.sqrt(2 * Math.PI));
    const base = { xmin: mu - 4 * sd, xmax: mu + 4 * sd, ymin: 0, ymax: pdf(mu) * 1.25 };
    const makeGraph = (a, b) => ({
      type: 'plot', xmin: base.xmin, xmax: base.xmax, ymin: 0, ymax: base.ymax, aria: 'Normal curve with shaded probability region', xlabel: 'x', ylabel: 'Probability density',
      curves: [{ fn: pdf, cls: 1, label: 'X ~ N(' + mu + ', ' + sigma2 + ')' }],
      shaded: [{ fn: pdf, a, b, cls: 's1', label: '' }], vlines: [{ x: a, label: '' }].concat(b !== undefined ? [{ x: b, label: '' }] : []),
    });
    // Level 1 (warm up): standardise a single value
    if (level === 1) {
      const z = pick(r, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), a = mu + z * sd;
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find the standardised value (z-score) of $x = ' + fmt(a, 2) + '$.',
        tex: '', answerTex: 'z = ' + z, difficulty: 1, calc: false,
        steps: [
          step('Standardise using z = (x − μ) / σ', 'z = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '}'),
          step('Evaluate', 'z = ' + z),
        ],
      });
    }
    // Level 3 (challenge): find μ and σ from two given probabilities
    if (level === 3) {
      const pairs = [[0.05, 0.9, -1.645, 1.282], [0.1, 0.9, -1.282, 1.282], [0.1, 0.8, -1.282, 0.842], [0.25, 0.75, -0.674, 0.674]];
      const pr = pick(r, pairs), p1 = pr[0], p2 = pr[1], z1 = pr[2], z2 = pr[3];
      const aR = Number((mu + z1 * sd).toFixed(1)), bR = Number((mu + z2 * sd).toFixed(1));
      const sdAns = (bR - aR) / (z2 - z1), muAns = aR - z1 * sdAns;
      const muS = sig(muAns, 3), sdS = sig(sdAns, 3);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(\\mu, \\sigma^{2})$. It is given that $P(X < ' + aR + ') = ' + p1 + '$ and $P(X < ' + bR + ') = ' + p2 + '$. You may use $z = ' + z1 + '$ when $\\Phi(z) = ' + p1 + '$, and $z = ' + z2 + '$ when $\\Phi(z) = ' + p2 + '$. Find the values of $\\mu$ and $\\sigma$, giving each to 3 significant figures.',
        tex: '', answerTex: '\\mu = ' + muS + ', \\qquad \\sigma = ' + sdS, difficulty: 3,
        steps: [
          step('Standardise the first probability', '\\frac{' + aR + ' - \\mu}{\\sigma} = ' + z1 + ' \\;\\Rightarrow\\; ' + aR + ' = \\mu ' + (z1 < 0 ? '- ' + (-z1) + '\\sigma' : '+ ' + z1 + '\\sigma')),
          step('Standardise the second probability', '\\frac{' + bR + ' - \\mu}{\\sigma} = ' + z2 + ' \\;\\Rightarrow\\; ' + bR + ' = \\mu + ' + z2 + '\\sigma'),
          step('Subtract to eliminate μ', bR + ' - ' + aR + ' = (' + z2 + ' - (' + z1 + '))\\sigma \\;\\Rightarrow\\; ' + fmt(bR - aR, 2) + ' = ' + fmt(z2 - z1, 3) + '\\sigma'),
          step('Solve for σ', '\\sigma = \\frac{' + fmt(bR - aR, 2) + '}{' + fmt(z2 - z1, 3) + '} = ' + sdS + ' \\; (3 \\text{ s.f.})'),
          step('Substitute back to find μ', '\\mu \\approx ' + aR + ' - (' + z1 + ')(' + fmt(sdAns, 4) + ') = ' + muS + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    // Level 2 (standard): P(X < a), P(a < X < b) or an inverse normal problem
    const kind = wpick(r, [['less', 2], ['between', 2], ['inverse', 1]]);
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), n = pick(r, [12, 15, 18, 20, 24]), p0 = 1 / 6, alpha = 0.05;
    let c = 1; while (c <= n && supTail(n, p0, c) > alpha) c++;
    const tailC = supTail(n, p0, c), tailPrev = supTail(n, p0, c - 1);
    const reject = r() < 0.5;
    // Level 1 (warm up): state the conclusion from a given critical region
    if (level === 1) {
      const xobs = reject ? Math.min(n, c + int(r, 0, 2)) : Math.max(0, c - 1 - int(r, 0, Math.min(3, c - 1)));
      const decision = reject ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
      const concl = reject ? 'There is sufficient evidence that the die is biased towards six.' : 'There is insufficient evidence that the die is biased towards six.';
      return mk({
        prompt: 'A die is rolled ' + n + ' times and a six appears ' + xobs + ' times. To test whether the die is biased towards six at the 5% significance level, the critical region is $X \\ge ' + c + '$, where $X$ is the number of sixes. State the conclusion of the test.',
        tex: '', answerTex: decision + '; \\quad \\text{' + concl + '}', difficulty: 1, calc: false,
        steps: [
          step('State the hypotheses', 'H_0: p = \\frac{1}{6}, \\qquad H_1: p > \\frac{1}{6}'),
          step('Compare the observed value with the critical region', 'X \\ge ' + c + ', \\quad x = ' + xobs + ' \\;\\Rightarrow\\; ' + decision),
          step('Conclusion in context', txt(concl)),
        ],
      });
    }
    // Level 2 (standard): find the critical region
    if (level === 2) {
      const nn = pick(r, [12, 15, 18, 20]);
      let cc = 1; while (cc <= nn && supTail(nn, p0, cc) > alpha) cc++;
      const tc = supTail(nn, p0, cc), tp = supTail(nn, p0, cc - 1);
      return mk({
        prompt: 'A die is rolled ' + nn + ' times. To test at the 5% significance level whether the die is biased towards six, the number of sixes $X$ is modelled by $X \\sim \\mathrm{B}\\left(' + nn + ', \\frac{1}{6}\\right)$ under $H_0$. Find the critical region for this one-tailed test.',
        tex: '', answerTex: 'X \\ge ' + cc, difficulty: 2,
        steps: [
          step('State the hypotheses', 'H_0: p = \\frac{1}{6}, \\qquad H_1: p > \\frac{1}{6}'),
          step('The test is one-tailed, so find the smallest c with P(X ≥ c) ≤ 0.05', 'P(X \\ge ' + cc + ') = ' + fixed(tc, 4) + ' \\le 0.05, \\quad P(X \\ge ' + (cc - 1) + ') = ' + fixed(tp, 4) + ' > 0.05'),
          step('Write the critical region', 'X \\ge ' + cc),
        ],
      });
    }
    // Level 3 (challenge): carry out the full test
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
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // Level 1 (warm up): calculate r from Sxx, Syy and Sxy
    if (level === 1) {
      const Sxx = pick(r, [24, 30, 36, 40, 48, 60, 80]), Syy = pick(r, [20, 28, 32, 45, 50, 72, 90]);
      const sign = pick(r, [1, 1, -1]), mag = pick(r, [0.55, 0.7, 0.85, 0.92, 0.98]);
      const SxyS = Math.round(sign * mag * Math.sqrt(Sxx * Syy) * 10) / 10;
      const rval = SxyS / Math.sqrt(Sxx * Syy);
      return mk({
        prompt: 'For a sample of paired data, $S_{xx} = ' + Sxx + '$, $S_{yy} = ' + Syy + '$ and $S_{xy} = ' + SxyS + '$. Find Pearson\'s product moment correlation coefficient $r$, to 3 significant figures.',
        tex: 'S_{xx} = ' + Sxx + ', \\qquad S_{yy} = ' + Syy + ', \\qquad S_{xy} = ' + SxyS,
        answerTex: 'r = ' + sig(rval, 3), difficulty: 1,
        steps: [
          step('Use the formula for r', 'r = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}'),
          step('Substitute and evaluate', 'r = \\frac{' + SxyS + '}{\\sqrt{' + Sxx + ' \\times ' + Syy + '}} = ' + sig(rval, 3)),
        ],
      });
    }
    const cvOne = { 8: 0.6215, 9: 0.5822, 10: 0.5494, 11: 0.5214, 12: 0.4973 };
    const cvTwo = { 8: 0.7067, 9: 0.6664, 10: 0.6319, 11: 0.6021, 12: 0.5760 };
    // Level 2 (standard): test a given value of r
    if (level === 2) {
      const n = pick(r, [8, 9, 10, 11, 12]);
      const kind = pick(r, ['positive', 'negative', 'two']);
      const cv = kind === 'two' ? cvTwo[n] : cvOne[n], cvS = fixed(cv, 4);
      const reject = r() < 0.5;
      const gap = reject ? int(r, 6, 14) / 100 : int(r, 6, 18) / 100;
      let mag, rval;
      if (kind === 'two') {
        mag = reject ? Math.min(0.98, cv + gap) : Math.max(0.05, cv - gap);
        rval = pick(r, [1, -1]) * mag;
      } else {
        mag = reject ? Math.min(0.99, cv + gap) : Math.max(0.02, cv - gap);
        rval = kind === 'negative' ? -mag : mag;
      }
      const rS = sig(rval, 3), isRej = kind === 'two' ? Math.abs(rval) > cv : kind === 'positive' ? rval > cv : rval < -cv;
      const phrase = kind === 'two' ? 'whether the correlation between the two variables is non-zero' : 'whether there is a ' + kind + ' correlation between the two variables';
      const cvLine = kind === 'two' ? 'The critical value for a two-tailed test at the 5% significance level is $\\pm ' + cvS + '$.' : 'The critical value for a one-tailed test at the 5% significance level is $' + cvS + '$.';
      const hyp = kind === 'positive' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho > 0' : kind === 'negative' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho < 0' : 'H_0: \\rho = 0, \\qquad H_1: \\rho \\ne 0';
      const crit = kind === 'positive' ? 'r > ' + cvS : kind === 'negative' ? 'r < -' + cvS : '|r| > ' + cvS;
      const compare = kind === 'positive' ? 'r = ' + rS + (isRej ? ' > ' : ' < ') + cvS : kind === 'negative' ? 'r = ' + rS + (isRej ? ' < -' : ' > -') + cvS : '|r| = ' + sig(Math.abs(rval), 3) + (isRej ? ' > ' : ' < ') + cvS;
      const decision = isRej ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
      const corrWord = kind === 'two' ? 'a non-zero correlation' : 'a ' + kind + ' correlation';
      const conclusion = isRej
        ? 'There is sufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.'
        : 'There is insufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.';
      return mk({
        prompt: 'A sample of ' + n + ' pairs of data gives Pearson\'s product moment correlation coefficient $r = ' + rS + '$. Test at the 5% significance level ' + phrase + '. ' + cvLine,
        tex: 'n = ' + n + ', \\qquad r = ' + rS, answerTex: 'r = ' + rS + '; \\quad ' + decision, difficulty: 2, calc: false,
        steps: [
          step('State the hypotheses', hyp),
          step('The critical region is', crit),
          step('Compare the test statistic with the critical region', compare + ' \\;\\Rightarrow\\; ' + decision),
          step('Conclusion in context', txt(conclusion)),
        ],
      });
    }
    // Level 3 (challenge): calculate r from summary statistics and carry out the test
    const n = pick(r, [8, 9, 10, 11, 12]);
    const kind = wpick(r, [['positive', 2], ['negative', 2], ['two', 2]]);
    const reject = r() < 0.5;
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
        step('Find Sxx', 'S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ' + Sxx2 + ' - \\frac{' + Sx + '^{2}}{' + n + '} = ' + stepNum(Sxx)),
        step('Find Syy', 'S_{yy} = \\sum y^{2} - \\frac{(\\sum y)^{2}}{n} = ' + Syy2 + ' - \\frac{' + Sy + '^{2}}{' + n + '} = ' + stepNum(Syy)),
        step('Find Sxy', 'S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ' + Sxy + ' - \\frac{' + Sx + ' \\times ' + Sy + '}{' + n + '} = ' + stepNum(SxyS)),
        step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + stepNum(SxyS) + '}{\\sqrt{' + stepNum(Sxx) + ' \\times ' + stepNum(Syy) + '}} = ' + rS),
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
// Sampling methods (definitions, evaluation and sampling calculations)
// =====================================================================
topic({
  id: 'sampling-methods', area: 'stats', group: 'Data & sampling', order: 40,
  name: 'Sampling methods', blurb: 'Name sampling methods and describe their strengths and weaknesses.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // Level 1 (warm up): name the sampling method
    if (level === 1) {
      const pool = [
        { prompt: 'A researcher divides the population into groups (for example, year groups) and takes a random sample from each group, in proportion to the size of the group. Name this sampling method.', answerTex: '\\text{Stratified sampling}', steps: ['The population is split into strata.', 'A random sample is taken from every stratum.', 'The sample sizes match the proportions in the population.'] },
        { prompt: 'A researcher chooses a random starting point on a list and then selects every 10th name. Name this sampling method.', answerTex: '\\text{Systematic sampling}', steps: ['Choose a random starting point.', 'Select every kth member of the ordered list.', 'Here k = 10.'] },
        { prompt: 'A researcher selects the people who are easiest to reach, for example shoppers outside a supermarket. Name this sampling method.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the members are easy to reach.', 'This method is quick but is likely to be biased.'] },
        { prompt: 'A sample is built to match the proportions of known groups in the population, but the members of each group are chosen non-randomly. Name this sampling method.', answerTex: '\\text{Quota sampling}', steps: ['The population is divided into groups with a fixed quota for each group.', 'The interviewer chooses members within each quota.', 'It is not a random method.'] },
        { prompt: 'Each member of the population has an equal chance of being selected, and the sample is chosen using random numbers. Name this sampling method.', answerTex: '\\text{Simple random sampling}', steps: ['Give every member of the population a unique number.', 'Use a random number generator to choose the sample.', 'Every member has an equal chance of selection.'] },
        { prompt: 'A researcher asks the first 20 students who arrive at a library to complete a survey. Name this sampling method.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the students are easy to reach.', 'It is quick, but students who arrive early may not represent all students.'] },
      ];
      const it = pick(r, pool);
      return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 1, calc: false });
    }
    // Level 2 (standard): advantage or disadvantage of a method
    if (level === 2) {
      const pool = [
        { prompt: 'Give one disadvantage of a systematic sample.', answerTex: '\\text{A repeating pattern in the list can bias the sample.}', steps: ['If the list is ordered in a way that repeats with the same period as the sampling interval,', 'the sample may over-represent or miss a particular group.'] },
        { prompt: 'Give one advantage of a stratified sample over a simple random sample.', answerTex: '\\text{It guarantees that every group is represented in proportion.}', steps: ['The population is split into strata.', 'A random sample is taken from each stratum in proportion to its size.', 'This can give more representative results than a simple random sample.'] },
        { prompt: 'Give one disadvantage of opportunity sampling.', answerTex: '\\text{The sample may be biased and is unlikely to be representative.}', steps: ['Opportunity sampling chooses the people who are easiest to reach.', 'The sample may over-represent some groups and miss others.', 'Results may not generalise to the whole population.'] },
        { prompt: 'Give one advantage of systematic sampling over simple random sampling.', answerTex: '\\text{It is quick and easy to carry out once the list is ordered.}', steps: ['Choose a random starting point and then every kth member.', 'This is faster than giving every member a random number.', 'The sample is spread evenly through the list.'] },
        { prompt: 'Give one disadvantage of a stratified sample.', answerTex: '\\text{The population must be divided into strata, which takes time and information that may not be available.}', steps: ['The researcher needs to know the size of each stratum in the population.', 'The population must be divided into groups before sampling.', 'This takes extra time and may not be possible.'] },
        { prompt: 'Give one advantage of a simple random sample.', answerTex: '\\text{Every member has an equal chance of being selected, so it is free from researcher bias.}', steps: ['Every member of the population is given a unique number.', 'A random number generator selects the sample.', 'Every member has an equal chance of being chosen, which removes selection bias.'] },
      ];
      const it = pick(r, pool);
      return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 2, calc: false });
    }
    // Level 3 (challenge): scenario with a calculation or an evaluation
    const pool = [
      {
        prompt: 'A college has 720 students on an alphabetical list. A systematic sample of 60 students is needed. (a) State the sampling interval. (b) Describe how the sample should be chosen.',
        answerTex: '\\text{interval } k = 12; \\text{ choose a random start from 1 to 12, then select every 12th name}',
        steps: ['Sampling interval = population size ÷ sample size = 720 ÷ 60 = 12.', 'Choose a random starting point from 1 to 12.', 'Select that student and then every 12th name on the list.', 'This gives 60 students spread evenly through the list.'],
      },
      {
        prompt: 'A school has 300 students in Year 1 and 500 students in Year 2. A stratified sample of 80 students is needed. (a) State how many Year 1 students should be in the sample. (b) Give one advantage of using a stratified sample here.',
        answerTex: '\\text{Year 1: } 30 \\text{ students; stratified sampling guarantees both year groups are represented in proportion}',
        steps: ['Total number of students = 300 + 500 = 800.', 'Proportion in Year 1 = 300 ÷ 800 = 0.375.', 'Number of Year 1 students = 0.375 × 80 = 30.', 'A stratified sample guarantees that both year groups are represented in the correct proportions.'],
      },
      {
        prompt: 'A researcher wants to find the average daily screen time of students at a college. They survey only students in the college canteen at lunchtime. (a) Name this sampling method. (b) Give one reason why the results may be biased.',
        answerTex: '\\text{Opportunity (convenience) sampling; students in the canteen at lunchtime may not represent all students}',
        steps: ['The sample is chosen because the students are easy to reach, so this is opportunity (convenience) sampling.', 'Students who use the canteen at lunchtime may differ from students who do not.', 'So the sample is unlikely to be representative of all students at the college.'],
      },
      {
        prompt: 'A market researcher is told to interview 50 men and 50 women in a shopping centre. (a) Name this sampling method. (b) State one difference between this method and a stratified sample.',
        answerTex: '\\text{Quota sampling; in quota sampling members are chosen non-randomly, whereas a stratified sample is chosen randomly within each group}',
        steps: ['The researcher has a fixed quota for each group, so this is quota sampling.', 'In quota sampling the interviewer chooses members within each quota non-randomly.', 'In a stratified sample, a random sample is taken from each group.'],
      },
      {
        prompt: 'A hospital has 400 staff. A simple random sample of 25 staff is needed. Describe how this sample could be selected.',
        answerTex: '\\text{Give each member of staff a unique number from 1 to 400, then use a random number generator to select 25 different numbers}',
        steps: ['Give each member of staff a unique number from 1 to 400.', 'Use a random number generator to produce numbers between 1 and 400.', 'Select the staff with the first 25 different numbers produced, ignoring any repeats.'],
      },
    ];
    const it = pick(r, pool);
    return mk({ prompt: it.prompt, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 3, calc: false });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
