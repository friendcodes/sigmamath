/* stats topics: data, probability, distributions and hypothesis testing */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, ratVal, ratAdd, ratMul, ratNeg, int, pick, wpick, nCr, normCdf, binomPmf, binomCdf, txt } = U;

function dataList(arr) { return arr.join(', \\; '); }
function supTail(n, p, k) { if (k <= 0) return 1; if (k > n) return 0; return 1 - binomCdf(n, p, k - 1); }
function stepNum(x) { return String(Number(Number(x).toFixed(5))); }
// format to exactly 3 significant figures, keeping trailing zeros (e.g. 0.8 -> 0.800)
function sf3(x) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0.00';
  const s = Number(x).toPrecision(3);
  if (/e/i.test(s)) return String(Number(s));
  return s.indexOf('.') < 0 ? s + '.0' : s;
}
// 1st, 2nd, 3rd, 4th ... for whole numbers, plain 'th' otherwise
function ordinal(n) {
  if (!Number.isInteger(n)) return stepNum(n) + 'th';
  const a = Math.abs(n), mod100 = a % 100, mod10 = a % 10;
  const suf = (mod100 >= 11 && mod100 <= 13) ? 'th' : mod10 === 1 ? 'st' : mod10 === 2 ? 'nd' : mod10 === 3 ? 'rd' : 'th';
  return n + suf;
}
function plainDec(x, dp) { let s = fixed(x, dp); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s; }
function regEqTex(aS, bS) {
  const neg = bS.charAt(0) === '-', mag = neg ? bS.slice(1) : bS, body = mag === '1' ? 'x' : mag + 'x';
  if (aS === '0') return 'y = ' + (neg ? '-' : '') + body;
  return 'y = ' + aS + (neg ? ' - ' : ' + ') + body;
}
function tableTex(headers, rows) {
  return '\\begin{array}{' + headers.map(() => 'c').join('|') + '} ' + headers.join(' & ') + ' \\\\ \\hline ' +
    rows.map(r => r.map(c => String(c).replace(/\|/g, '\\vert ')).join(' & ')).join(' \\\\ ') + ' \\end{array}';
}
function freqStats(vals, freqs) {
  const n = freqs.reduce((a, b) => a + b, 0);
  const S = vals.reduce((a, v, i) => a + v * freqs[i], 0);
  const S2 = vals.reduce((a, v, i) => a + v * v * freqs[i], 0);
  const mean = S / n, sd = Math.sqrt(S2 / n - mean * mean);
  return { n, S, S2, mean, sd };
}
function histBars(classes) { return classes.map(c => ({ lo: c[0], hi: c[1], freq: c[2], fd: c[2] / (c[1] - c[0]) })); }

// data summary
topic({
  id: 'data-summary', area: 'stats', group: 'Data & sampling', order: 10,
  name: 'Mean, median & spread', blurb: 'Use summary statistics, coding and combined groups to find averages and spread.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        // unordered data in context, find median and iqr by position
        let arr; do { arr = []; for (let i = 0; i < 11; i++) arr.push(int(r, 6, 48)); } while (new Set(arr).size < 8);
        const sorted = arr.slice().sort((a, b) => a - b);
        const q1 = sorted[2], med = sorted[5], q3 = sorted[8], iqr = q3 - q1;
        const vals = arr.join(', ');
        return mk({
          prompt: 'Eleven runners recorded these times, in seconds, for a hill race: ' + vals + '. The data are not in order. Find the median and the interquartile range.',
          tex: '', answerTex: '\\text{median} = ' + med + '\\text{ s}, \\qquad \\text{IQR} = ' + iqr + '\\text{ s}', difficulty: 1, calc: false,
          hint: 'Put the 11 times in order first. The median is the 6th value. Split the remaining values into the lower five and the upper five: Q₁ is the 3rd value and Q₃ is the 9th value.',
          steps: [
            step('Put the data in order', 'x_1, x_2, \\ldots, x_{11} = ' + dataList(sorted)),
            step('Median is the 6th value', 'Q_2 = ' + med),
            step('Lower quartile is the median of the lower five values, the 3rd value', 'Q_1 = ' + q1),
            step('Upper quartile is the median of the upper five values, the 9th value', 'Q_3 = ' + q3),
            step('Subtract to find the IQR', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
          ],
          solutionGraph: { type: 'box', min: sorted[0], q1, med, q3, max: sorted[10], outliers: [], xlabel: 'Time (seconds)', aria: 'Box plot of race times' },
        });
      }
      // find the missing value from the mean, then the standard devation
      const base = []; for (let i = 0; i < 7; i++) base.push(int(r, 5, 30));
      const B = base.reduce((a, b) => a + b, 0), n = 8;
      let x = n * Math.ceil((B + 4) / n) - B; if (x > 42) x = n * Math.floor(42 / n) - B; if (x < 4) x += n;
      const all = base.concat([x]), S = B + x, mean = S / n, S2 = all.reduce((a, b) => a + b * b, 0), sd = Math.sqrt(S2 / n - mean * mean);
      return mk({
        prompt: 'A set of ' + n + ' measurements has mean ' + fmt(mean, 2) + '. Seven of the measurements are $' + dataList(base) + '$, and the eighth is $x$. Find $x$, then find the standard deviation of all ' + n + ' measurements to 3 significant figures.',
                  tex: '', answerTex: 'x = ' + x + ', \\qquad \\sigma = ' + sf3(sd), difficulty: 1, calc: true,
        hint: 'The mean is the total divided by ' + n + ', so the total is ' + n + ' × ' + fmt(mean, 2) + '. Subtract the sum of the seven known values to get $x$. Then use $\\sigma = \\sqrt{\\frac{\\sum x^{2}}{' + n + '} - \\bar{x}^{2}}$.',
        steps: [
          step('Use the mean to find the total', '\\sum x = ' + n + ' \\times ' + fmt(mean, 2) + ' = ' + S),
          step('Add the seven known values', '\\text{sum of known values} = ' + B),
          step('Subtract to find x', 'x = ' + S + ' - ' + B + ' = ' + x),
          step('Find the sum of squares of all eight values', '\\sum x^{2} = ' + S2),
          step('Use the standard deviation formula', '\\sigma = \\sqrt{\\frac{' + S2 + '}{' + n + '} - ' + fmt(mean, 4) + '^{2}} = ' + sf3(sd) + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        // coded summary stats where x = c + d y
        const c = pick(r, [10, 20, 30, 50]), d = pick(r, [2, 4, 5, 10]), n = pick(r, [8, 10, 12]);
        let ys = []; for (let i = 0; i < n; i++) ys.push(int(r, 2, 18)); ys.sort((a, b) => a - b);
        const S = ys.reduce((a, b) => a + b, 0), S2 = ys.reduce((a, b) => a + b * b, 0), my = S / n, sy = Math.sqrt(S2 / n - my * my);
        const mx = c + d * my, sx = d * sy;
        return mk({
          prompt: 'The masses, in grams, of ' + n + ' apples are coded using $y = \\frac{x - ' + c + '}{' + d + '}$. For the coded values, $\\sum y = ' + S + '$ and $\\sum y^{2} = ' + S2 + '$. Find the mean and the standard deviation of the original masses $x$. Give your answers to 3 significant figures.',
          tex: '', answerTex: '\\bar{x} = ' + sf3(mx) + '\\text{ g}, \\qquad \\sigma_x = ' + sf3(sx) + '\\text{ g}', difficulty: 2, calc: true,
          hint: 'First find $\\bar{y} = \\frac{\\sum y}{' + n + '}$ and $\\sigma_y = \\sqrt{\\frac{\\sum y^{2}}{' + n + '} - \\bar{y}^{2}}$. Then undo $y = \\frac{x - ' + c + '}{' + d + '}$: rearrange to $x = ' + c + ' + ' + d + 'y$, so $\\bar{x} = ' + c + ' + ' + d + '\\bar{y}$ and $\\sigma_x = ' + d + '\\sigma_y$.',
          steps: [
            step('Find the mean of the coded values', '\\bar{y} = \\frac{' + S + '}{' + n + '} = ' + stepNum(my)),
            step('Find the variance of the coded values', '\\sigma_y^{2} = \\frac{' + S2 + '}{' + n + '} - \\bar{y}^{2} = ' + stepNum(sy * sy) + ', \\qquad \\sigma_y = ' + sig(sy, 4)),
            step('Undo the coding: x = ' + c + ' + ' + d + 'y', '\\bar{x} = ' + c + ' + ' + d + '\\bar{y} = ' + sf3(mx)),
            step('Standard deviation is affected by the scale factor only', '\\sigma_x = ' + d + '\\sigma_y = ' + sf3(sx)),
          ],
        });
      }
      // frequency table, find mean and sd
      const xs = [1, 2, 3, 4, 5], fs = xs.map(() => int(r, 2, 14));
      const st = freqStats(xs, fs), meanS = sf3(st.mean), sdS = sf3(st.sd);
      return mk({
        prompt: 'A survey recorded the number of coffees bought by ' + st.n + ' students in one week, giving the frequency table shown. Find the mean and the standard deviation of the number of coffees. Give your answers to 3 significant figures.',
        hint: 'Make columns for $xf$ and $x^{2}f$ and add each column. Then $\\bar{x} = \\frac{\\sum xf}{' + st.n + '}$ and $\\sigma = \\sqrt{\\frac{\\sum x^{2}f}{' + st.n + '} - \\bar{x}^{2}}$.',
        tex: tableTex(['x', '0', '1', '2', '3', '4', '5'], [['\\text{Frequency}', 0].concat(fs)]),
        answerTex: '\\bar{x} = ' + meanS + ', \\qquad \\sigma = ' + sdS, difficulty: 2, calc: true,
        steps: [
          step('Find the total frequency', 'n = ' + st.n),
          step('Find Σxf and Σxf²', '\\sum xf = ' + st.S + ', \\qquad \\sum x^{2}f = ' + st.S2),
          step('Use the mean formula', '\\bar{x} = \\frac{\\sum xf}{n} = ' + meanS + ' \\; (3 \\text{ s.f.})'),
          step('Use the standard deviation formula', '\\sigma = \\sqrt{\\frac{\\sum x^{2}f}{n} - \\bar{x}^{2}} = ' + sdS + ' \\; (3 \\text{ s.f.})'),
        ],
        solutionGraph: { type: 'hist', bars: [0].concat(fs).map((f, i) => ({ lo: i - 0.5, hi: i + 0.5, fd: f })), xlabel: 'Number of coffees', ylabel: 'Frequency', aria: 'Bar chart of coffee purchases' },
      });
    }
    // challenge level, two question types
    if (r() < 0.5) {
      // combine two groups using raw sums of sqaures
      const n1 = pick(r, [12, 15, 18, 20]), n2 = pick(r, [10, 14, 16, 22]);
      const m1 = pick(r, [12, 15, 18, 20, 24]), m2 = pick(r, [18, 22, 26, 30, 34]);
      const s1 = pick(r, [2, 3, 4, 5]), s2 = pick(r, [3, 4, 5, 6]);
      const S1 = n1 * m1, S2 = n2 * m2, Q1 = n1 * (s1 * s1 + m1 * m1), Q2 = n2 * (s2 * s2 + m2 * m2);
      const N = n1 + n2, M = (S1 + S2) / N, V = (Q1 + Q2) / N - M * M, SD = Math.sqrt(V), mTex = ratTex(rat(S1 + S2, N));
      return mk({
        prompt: 'Group A has ' + n1 + ' students with mean score ' + m1 + ' and standard deviation ' + s1 + '. Group B has ' + n2 + ' students with mean score ' + m2 + ' and standard deviation ' + s2 + '. The two groups are combined. Find the mean and standard deviation of the combined group. Give the standard deviation to 3 significant figures.',
        tex: '', answerTex: '\\bar{x} = ' + mTex + ', \\qquad \\sigma = ' + sf3(SD), difficulty: 3, calc: true,
        hint: 'For each group find $\\sum x = n\\bar{x}$ and rebuild $\\sum x^{2}$ from $\\sigma^{2} = \\frac{\\sum x^{2}}{n} - \\bar{x}^{2}$, so $\\sum x^{2} = n(\\sigma^{2} + \\bar{x}^{2})$. Add the two groups, then use the same variance formula for all ' + (n1 + n2) + ' students.',
        steps: [
          step('Find the total of each group', '\\sum x_A = ' + n1 + ' \\times ' + m1 + ' = ' + S1 + ', \\qquad \\sum x_B = ' + n2 + ' \\times ' + m2 + ' = ' + S2),
          step('Combined mean', '\\bar{x} = \\frac{' + S1 + ' + ' + S2 + '}{' + N + '} = ' + mTex),
          step('Recover the sum of squares for each group from σ² = Σx²/n − x̄²', '\\sum x_A^{2} = ' + Q1 + ', \\qquad \\sum x_B^{2} = ' + Q2),
          step('Use the combined sum of squares', '\\sigma^{2} = \\frac{' + (Q1 + Q2) + '}{' + N + '} - \\bar{x}^{2} = ' + stepNum(V)),
          step('Take the square root', '\\sigma = ' + sf3(SD) + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    // remove one value, then find the new mean and sd. Build symmetric data so mean and sd are exact integers.
    const n = pick(r, [10, 12]), m0 = pick(r, [12, 14, 15, 16, 18]), s0 = pick(r, [2, 3, 4]);
    const offsetTable = {
      10: { 2: [3, 3, 1, 1, 0], 3: [5, 4, 2, 0, 0], 4: [6, 6, 2, 2, 0] },
      12: { 2: [4, 2, 2, 0, 0, 0], 3: [7, 2, 1, 0, 0, 0], 4: [8, 4, 4, 0, 0, 0] },
    };
    const offsets = offsetTable[n][s0];
    const raw = [];
    offsets.forEach(a => { raw.push(m0 + a, m0 - a); });
    const S = n * m0, Q = n * (s0 * s0 + m0 * m0);
    const rem = raw[int(r, 0, raw.length - 1)], N = n - 1, Snew = S - rem, Qnew = Q - rem * rem;
    const mNew = Snew / N, vNew = Qnew / N - mNew * mNew, sNew = Math.sqrt(Math.max(0, vNew));
    return mk({
      prompt: 'A set of ' + n + ' observations has mean ' + m0 + ' and standard deviation ' + s0 + '. One observation, equal to ' + rem + ', is removed from the set. Find the mean and standard deviation of the remaining ' + N + ' observations. Give your answers to 3 significant figures.',
      tex: '', answerTex: '\\bar{x}_{\\text{new}} = ' + sf3(mNew) + ', \\qquad \\sigma_{\\text{new}} = ' + sf3(sNew), difficulty: 3, calc: true,
      hint: 'Turn the given mean and standard deviation into totals: $\\sum x = ' + n + ' \\times ' + m0 + ' = ' + S + '$ and $\\sum x^{2} = ' + n + '(' + s0 + '^{2} + ' + m0 + '^{2}) = ' + Q + '$. Then subtract ' + rem + ' and ' + rem + '^{2} and divide by ' + N + '.',
      steps: [
        step('Find the original total and sum of squares', '\\sum x = ' + n + ' \\times ' + m0 + ' = ' + S + ', \\qquad \\sum x^{2} = ' + n + '\\left(' + s0 + '^{2} + ' + m0 + '^{2}\\right) = ' + Q),
        step('Remove the observation by subtracting ' + rem + ' and ' + rem + '²', '\\text{new total} = ' + Snew + ', \\qquad \\text{new sum of squares} = ' + Qnew),
        step('New mean', '\\bar{x}_{\\text{new}} = \\frac{' + Snew + '}{' + N + '} = ' + sf3(mNew)),
        step('New standard deviation', '\\sigma_{\\text{new}} = \\sqrt{\\frac{' + Qnew + '}{' + N + '} - \\bar{x}_{\\text{new}}^{2}} = ' + sf3(sNew)),
      ],
    });
  },
});

// histograms
topic({
  id: 'histograms', area: 'stats', group: 'Data & sampling', order: 20,
  name: 'Histograms', blurb: 'Interpret frequency density, recover frequencies and estimate values from grouped data.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const edges = [0, 10, 20, 30, 50, 70];
      const freqs = [pick(r, [10, 15, 20, 25]), pick(r, [12, 18, 24, 30]), pick(r, [18, 24, 30, 36]), pick(r, [24, 32, 40, 48]), pick(r, [18, 24, 30, 36])];
      const hidden = 1, total = freqs.reduce((a, b) => a + b, 0), known = total - freqs[hidden];
      const bars = histBars(edges.slice(0, -1).map((lo, i) => [lo, edges[i + 1], freqs[i]]));
      const tb = bars[3], est = tb.fd * 10;
      const rowLabels = ['\\text{Time } t \\text{ (min)}', ...edges.slice(0, -1).map((lo, i) => lo + ' \\le t < ' + edges[i + 1])];
      const rows = [['\\text{Frequency}', ...freqs.map((f, i) => i === hidden ? '?' : f)], ['\\text{Frequency density}', ...bars.map((b, i) => i === hidden ? '?' : fmt(b.fd, 3))]];
      return mk({
        prompt: 'The partially completed table shows the times taken by ' + total + ' runners to finish a course. One frequency and its frequency density are missing. Find the missing frequency and frequency density, then use the frequency density of the $30 \\le t < 50$ class to estimate how many runners took longer than 40 minutes.',
        tex: tableTex(rowLabels, rows),
        answerTex: '\\text{frequency} = ' + freqs[hidden] + ', \\quad \\text{FD} = ' + fmt(bars[hidden].fd, 3) + ', \\quad \\text{estimate} = ' + fmt(est, 2), difficulty: 1, calc: false,
        hint: 'The frequencies must add to ' + total + ', so the missing frequency is ' + total + ' minus the known frequencies. Frequency density is frequency ÷ class width. For the last part, use the frequency density of the $30 \\le t < 50$ class and multiply by the width 10 of the 40 to 50 interval.',
        steps: [
          step('The frequencies add to ' + total, 'f_{10 \\le t < 20} = ' + total + ' - ' + known + ' = ' + freqs[hidden]),
          step('Divide the missing frequency by the class width 10', '\\text{FD} = \\frac{' + freqs[hidden] + '}{10} = ' + fmt(bars[hidden].fd, 3)),
          step('For the 30 ≤ t < 50 class, divide its frequency by width 20', '\\text{FD} = \\frac{' + tb.freq + '}{20} = ' + fmt(tb.fd, 3)),
          step('The part from 40 to 50 minutes has width 10, so multiply FD by 10', '\\text{estimate} = ' + fmt(tb.fd, 3) + ' \\times 10 = ' + fmt(est, 2) + ' \\text{ runners}'),
        ],
        solutionGraph: { type: 'hist', bars: bars, xlabel: 'Time (minutes)', ylabel: 'Frequency density', aria: 'Histogram of runner times' },
      });
    }
    if (level === 2) {
      // given a histogram graph, recover frequencies, total and modal class
      const edges = [0, 5, 10, 20, 30, 40, 60];
      const fds = [2, 4, 5, 4, 3, 2];
      const bars = edges.slice(0, -1).map((lo, i) => ({ lo, hi: edges[i + 1], fd: fds[i], freq: fds[i] * (edges[i + 1] - lo) }));
      const total = bars.reduce((a, b) => a + b.freq, 0);
      const rangeIdx = pick(r, [[1, 3], [2, 4], [3, 5]]);
      const targetLo = edges[rangeIdx[0]], targetHi = edges[rangeIdx[1]];
      const estCount = bars.slice(rangeIdx[0], rangeIdx[1]).reduce((a, b) => a + b.freq, 0);
      const midMean = bars.reduce((a, b) => a + ((b.lo + b.hi) / 2) * b.freq, 0) / total;
      const graph = {
        type: 'hist', bars: bars.map(b => ({ lo: b.lo, hi: b.hi, fd: b.fd })), xlabel: 'Mass (kg)', ylabel: 'Frequency density', aria: 'Histogram of masses',
      };
      return mk({
        prompt: 'The histogram shows the masses of parcels at a sorting office. The vertical axis gives frequency density. (a) Find the total number of parcels. (b) Estimate how many parcels have mass from ' + targetLo + ' kg to ' + targetHi + ' kg. (c) Estimate the mean mass.',
        tex: '', questionGraph: graph,
        answerTex: '\\text{total} = ' + total + ', \\qquad ' + targetLo + ' \\le m < ' + targetHi + ': ' + estCount + ', \\qquad \\bar{m} \\approx ' + sf3(midMean) + '\\text{ kg}', difficulty: 2, calc: true,
        hint: 'Read each bar height and multiply by its class width to get frequency. For the mean, use the midpoint of each class, multiply by the frequency and divide the total by the number of parcels.',
        parts: [
          { hint: 'For each bar, frequency = frequency density × class width. Add the frequencies of all the bars.', answerTex: '\\text{total} = ' + total },
          { hint: 'Add the frequencies of the bars from ' + targetLo + ' kg to ' + targetHi + ' kg only.', answerTex: targetLo + ' \\le m < ' + targetHi + ': ' + estCount },
          { hint: 'Use the midpoint of each class for every parcel in that class. Multiply midpoint × frequency, add, then divide by the total.', answerTex: '\\bar{m} = ' + sf3(midMean) + '\\text{ kg}' },
        ],
        steps: [
          step('Frequency = frequency density × class width for each bar', bars.map(b => fmt(b.fd, 2) + '\\times ' + (b.hi - b.lo) + ' = ' + b.freq).join(', \\; ')),
          step('Add the frequencies to get the total', '\\text{total} = ' + bars.map(b => b.freq).join(' + ') + ' = ' + total),
          step('Add the frequencies over the intervals from ' + targetLo + ' to ' + targetHi, '\\text{estimate} = ' + bars.slice(rangeIdx[0], rangeIdx[1]).map(b => b.freq).join(' + ') + ' = ' + estCount),
          step('Use each class midpoint as the estimate for all values in the class', '\\bar{m} \\approx \\frac{' + bars.map(b => ((b.lo + b.hi) / 2) + '\\times ' + b.freq).join(' + ') + '}{' + total + '} = ' + sf3(midMean) + '\\text{ kg}'),
        ],
      });
    }
    // challenge level, pick between two types
    if (r() < 0.5) {
      // missing frequency, estimated mean and median by interpolation
      const edges = [0, 10, 20, 30, 40, 60, 80];
      const fs = [pick(r, [8, 12, 16]), pick(r, [14, 18, 22]), pick(r, [20, 24, 28]), pick(r, [16, 20, 24]), pick(r, [12, 16, 20]), pick(r, [6, 8, 10])];
      const bars = histBars(edges.slice(0, -1).map((lo, i) => [lo, edges[i + 1], fs[i]]));
      const total = fs.reduce((a, b) => a + b, 0), half = total / 2;
      let cum = 0, medClass = 0;
      for (let i = 0; i < fs.length; i++) { if (cum + fs[i] >= half) { medClass = i; break; } cum += fs[i]; }
      const mc = bars[medClass], medEst = mc.lo + ((half - cum) / mc.freq) * (mc.hi - mc.lo);
      const midMean = bars.reduce((a, b) => a + ((b.lo + b.hi) / 2) * b.freq, 0) / total;
      return mk({
        prompt: 'The table gives the waiting times, in minutes, of ' + total + ' patients at a clinic. (a) Estimate the mean waiting time. (b) Use linear interpolation to estimate the median waiting time.',
        tex: tableTex(['\\text{Waiting time } t', ...bars.map(b => b.lo + ' \\le t < ' + b.hi)], [['\\text{Frequency}', ...fs]]),
        answerTex: '\\bar{t} \\approx ' + sf3(midMean) + '\\text{ min}, \\qquad \\text{median} \\approx ' + sf3(medEst) + '\\text{ min}', difficulty: 3, calc: true,
        hint: 'For the mean, use the midpoint of each class: $\\bar{t} \\approx \\frac{\\sum ft}{' + total + '}$. For the median, find the class that contains the ' + ordinal(half) + ' value using cumulative frequencies, then interpolate linearly inside that class.',
        parts: [
          { hint: 'Use the midpoint of each class. Multiply midpoint × frequency, add, then divide by ' + total + '.', answerTex: '\\bar{t} = ' + sf3(midMean) + '\\text{ min}' },
          { hint: 'The median is the ' + ordinal(half) + ' value. Find its class from the cumulative frequencies, then interpolate inside that class.', answerTex: '\\text{median} = ' + sf3(medEst) + '\\text{ min}' },
        ],
        steps: [
          step('Use class midpoints to estimate the mean', '\\sum ft \\approx ' + bars.map((b, i) => ((b.lo + b.hi) / 2) + '\\times ' + fs[i]).join(' + ') + ' = ' + stepNum(bars.reduce((a, b) => a + ((b.lo + b.hi) / 2) * b.freq, 0))),
          step('Divide by the total frequency', '\\bar{t} \\approx ' + sf3(midMean)),
          step('The median is the ' + ordinal(half) + ' value. Find the class containing it', '\\text{cumulative frequencies: } ' + bars.map((b, i) => fs.slice(0, i + 1).reduce((a, c) => a + c, 0)).join(', ')),
          step('Interpolate inside ' + mc.lo + ' ≤ t < ' + mc.hi, '\\text{median} \\approx ' + mc.lo + ' + \\frac{' + stepNum(half) + ' - ' + cum + '}{' + mc.freq + '} \\times ' + (mc.hi - mc.lo) + ' = ' + sf3(medEst)),
        ],
        solutionGraph: { type: 'hist', bars: bars.map(b => ({ lo: b.lo, hi: b.hi, fd: b.fd })), xlabel: 'Waiting time (minutes)', ylabel: 'Frequency density', aria: 'Histogram of waiting times' },
      });
    }
    // work backwards from the estimated mean to find the missing frequency
    const edges = [0, 5, 10, 20, 30, 50];
    const mids = edges.slice(0, -1).map((lo, i) => (lo + edges[i + 1]) / 2);
    let fs, known, f5, meanTarget;
    do {
      fs = [pick(r, [10, 12, 14]), pick(r, [16, 18, 20]), pick(r, [24, 28, 32]), pick(r, [20, 24, 28]), 0];
      known = fs.slice(0, 4).reduce((a, b) => a + b, 0);
      meanTarget = pick(r, [14, 15, 16, 17, 18]);
      const midSum = fs.slice(0, 4).reduce((a, f, i) => a + mids[i] * f, 0);
      f5 = (meanTarget * known - midSum) / (40 - meanTarget);
    } while (!Number.isInteger(f5) || f5 < 4 || f5 > 40);
    fs[4] = f5;
    const bars = histBars(edges.slice(0, -1).map((lo, i) => [lo, edges[i + 1], fs[i]]));
    const total = known + f5, exactMean = meanTarget;
    const medianValue = medianFromBars(bars);
    let cum = 0, medCum = 0, medClass = bars[bars.length - 1];
    for (const b of bars) { if (cum + b.freq >= total / 2) { medClass = b; medCum = cum; break; } cum += b.freq; }
    return mk({
      prompt: 'The table shows the distances, in km, travelled to work by ' + total + ' employees. The frequency for the $30 \\le d < 50$ class is missing. The estimated mean, using class midpoints, is ' + stepNum(exactMean) + ' km. Find the missing frequency, then estimate the median distance.',
      tex: tableTex(['\\text{Distance } d', ...bars.map(b => b.lo + ' \\le d < ' + b.hi)], [['\\text{Frequency}', ...fs.map((f, i) => i === 4 ? '?' : f)]]),
      answerTex: 'f_{30 \\le d < 50} = ' + f5 + ', \\qquad \\text{median} \\approx ' + sf3(medianValue) + '\\text{ km}', difficulty: 3, calc: true,
      hint: 'Let the missing frequency be $f$. Use the given mean with class midpoints: $\\frac{\\sum fm + 40f}{' + known + ' + f} = ' + stepNum(exactMean) + '$. Solve for $f$, then interpolate at position $\\frac{' + total + '}{2}$ to estimate the median.',
      steps: [
        step('Let f be the missing frequency. Form the estimated mean equation', '\\frac{' + bars.slice(0, 4).map((b, i) => ((b.lo + b.hi) / 2) + '\\times ' + fs[i]).join(' + ') + ' + 40f}{' + known + ' + f} = ' + stepNum(exactMean)),
        step('Solve for f', 'f = ' + f5),
        step('Total frequency is ' + total + ', so the median is the ' + ordinal(total / 2) + ' value', '\\text{cumulative frequencies: } ' + bars.map((b, i) => fs.slice(0, i + 1).reduce((a, c) => a + c, 0)).join(', ')),
        step('Interpolate in the ' + medClass.lo + ' ≤ d < ' + medClass.hi + ' class', '\\text{median} \\approx ' + medClass.lo + ' + \\frac{' + stepNum(total / 2) + ' - ' + medCum + '}{' + medClass.freq + '} \\times ' + (medClass.hi - medClass.lo) + ' = ' + sf3(medianValue) + '\\text{ km}'),
      ],
      solutionGraph: { type: 'hist', bars: bars.map(b => ({ lo: b.lo, hi: b.hi, fd: b.fd })), xlabel: 'Distance (km)', ylabel: 'Frequency density', aria: 'Histogram of distances' },
    });
  },
});
function medianFromBars(bars) {
  const total = bars.reduce((a, b) => a + b.freq, 0), half = total / 2;
  let cum = 0;
  for (const b of bars) {
    if (cum + b.freq >= half) return b.lo + ((half - cum) / b.freq) * (b.hi - b.lo);
    cum += b.freq;
  }
  const last = bars[bars.length - 1]; return last.hi;
}

// box plots and outliers
topic({
  id: 'boxplots-outliers', area: 'stats', group: 'Data & sampling', order: 30,
  name: 'Box plots & outliers', blurb: 'Use quartiles, fences and outliers, and compare distributions.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const q1 = int(r, 30, 55), iqr = int(r, 6, 12), q3 = q1 + iqr, med = q1 + int(r, Math.ceil(iqr * 0.3), Math.floor(iqr * 0.7));
      const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
      const lowIsOut = r() < 0.6, highIsOut = r() < 0.6;
      const lowOut = lowIsOut ? Math.floor(lf) - int(r, 2, 7) : Math.ceil(lf);
      const max = highIsOut ? Math.floor(uf) + int(r, 1, 7) : Math.floor(uf);
      const innerMin = lowIsOut ? Math.min(q1 - 1, Math.ceil(lf) + int(r, 0, 4)) : lowOut;
      const innerMax = highIsOut ? Math.max(q3 + 1, Math.floor(uf) - int(r, 0, 4)) : max;
      const lowSym = lowOut < lf ? ' < ' : lowOut === lf ? ' = ' : ' > ';
      const highSym = max > uf ? ' > ' : max === uf ? ' = ' : ' < ';
      const outNums = [];
      if (lowIsOut) outNums.push(lowOut);
      if (highIsOut) outNums.push(max);
      return mk({
        prompt: 'The box plot summarises the weekly spend, in pounds, of a sample of customers (any outlying values are not plotted). An outlier is defined as a value below $Q_1 - 1.5\\,\\text{IQR}$ or above $Q_3 + 1.5\\,\\text{IQR}$. (a) Find the lower fence and the upper fence. (b) The smallest observation is $' + lowOut + '$ and the largest is $' + max + '$. Determine which of these two observations are outliers.',
        tex: '', questionGraph: { type: 'box', min: innerMin, q1, med, q3, max: innerMax, outliers: [], xlabel: 'Weekly spend (£)', aria: 'Box plot of weekly spend with outliers not plotted' },
        answerTex: '\\text{lower fence} = ' + fmt(lf, 1) + ', \\; \\text{upper fence} = ' + fmt(uf, 1) + '; \\quad ' + (outNums.length ? outNums.join(' \\text{ and } ') + ' \\text{ ' + (outNums.length > 1 ? 'are outliers' : 'is an outlier') + '}' : '\\text{no outliers}'), difficulty: 1, calc: false,
        parts: [
          { hint: 'Find IQR = Q₃ − Q₁ from the box. The fences are Q₁ − 1.5 × IQR and Q₃ + 1.5 × IQR.', answerTex: '\\text{lower fence} = ' + fmt(lf, 1) + ', \\quad \\text{upper fence} = ' + fmt(uf, 1) },
          { hint: 'Compare ' + lowOut + ' with the lower fence and ' + max + ' with the upper fence. A value outside the fences is an outlier.', answerTex: outNums.length ? '\\text{outliers}: ' + outNums.join(', ') : '\\text{no outliers}' },
        ],
        steps: [
          step('Find the interquartile range from the box', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
          step('Find 1.5 × IQR', '1.5 \\times ' + iqr + ' = ' + fmt(1.5 * iqr, 1)),
          step('Evaluate both fences', '\\text{lower} = ' + q1 + ' - ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(lf, 1) + ', \\qquad \\text{upper} = ' + q3 + ' + ' + fmt(1.5 * iqr, 1) + ' = ' + fmt(uf, 1)),
          step('Compare the extreme values with the fences', lowOut + lowSym + fmt(lf, 1) + ', \\qquad ' + max + highSym + fmt(uf, 1)),
          step('State the conclusion', (lowIsOut ? lowOut + ' \\text{ is an outlier (below the lower fence). } ' : '') + (highIsOut ? max + ' \\text{ is an outlier (above the upper fence).}' : (lowIsOut ? '' : '\\text{Neither value is an outlier.}'))),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        // outliers using the mean plus or minus 3 standard deviations
        const mean = pick(r, [60, 65, 70, 80]), sd = pick(r, [4, 5, 6]);
        const lo = mean - 3 * sd, hi = mean + 3 * sd;
        const vals = [mean - int(r, 4, 7) * sd, mean - int(r, 1, 2) * sd, mean + int(r, 1, 2) * sd, mean + int(r, 3, 4) * sd];
        vals.sort((a, b) => a - b);
        const out = vals.filter(v => v < lo || v > hi);
        return mk({
          prompt: 'A machine fills bags with an average mass of ' + mean + ' g and a standard deviation of ' + sd + ' g. A bag is classed as an outlier if its mass is more than 3 standard deviations from the mean. Four bags have masses ' + vals.join(' g, ') + ' g. Find the outlier limits and identify any outlying bags.',
          tex: '',           answerTex: '\\text{limits: } ' + fmt(lo, 1) + '\\text{ g and } ' + fmt(hi, 1) + '\\text{ g}; \\quad ' + (out.length ? '\\text{outliers: } ' + out.join(', ') + '\\text{ g}' : '\\text{no outliers}'), difficulty: 2, calc: false,
          hint: 'Find the outlier limits $\\bar{x} \\pm 3\\sigma$ by working out $3 \\times ' + sd + '$ and adding and subtracting it from ' + mean + '. Then compare each of the four masses, in grams, with the two limits.',
          steps: [
            step('Find 3 standard deviations', '3 \\times ' + sd + ' = ' + (3 * sd) + '\\text{ g}'),
            step('Lower and upper limits are mean ± 3 SD', fmt(lo, 1) + '\\text{ g} \\le m \\le ' + fmt(hi, 1) + '\\text{ g}'),
            step('Compare each mass with the limits', vals.map(v => v + (v < lo || v > hi ? ' \\text{ outlier}' : ' \\text{ not outlier}')).join(', \\; ')),
            step('State the outlying masses', out.length ? out.join(', ') + '\\text{ g}' : '\\text{None of the bags is an outlier.}'),
          ],
        });
      }
      // compare two box plots from summary stats
      const names = ['Class A', 'Class B'];
      const sets = names.map(() => { const q1 = int(r, 20, 40), iqr = int(r, 8, 16), med = q1 + int(r, Math.ceil(iqr * 0.25), Math.floor(iqr * 0.75)); return { q1, q3: q1 + iqr, med, iqr }; });
      const minA = sets[0].q1 - int(r, 4, 12), maxA = sets[0].q3 + int(r, 5, 14);
      const minB = sets[1].q1 - int(r, 2, 8), maxB = sets[1].q3 + int(r, 8, 18);
      const rangeA = maxA - minA, rangeB = maxB - minB;
      const upperA = sets[0].q3 + 1.5 * sets[0].iqr, upperB = sets[1].q3 + 1.5 * sets[1].iqr;
      const outA = maxA > upperA, outB = maxB > upperB;
      const bHigherMed = sets[1].med > sets[0].med, bHigherIqr = sets[1].iqr > sets[0].iqr;
      const medCmp = sets[1].med === sets[0].med ? 'Class A and Class B have the same median' : 'Class ' + (bHigherMed ? 'B' : 'A') + ' has the higher median (' + Math.max(sets[0].med, sets[1].med) + ' vs ' + Math.min(sets[0].med, sets[1].med) + ')';
      const spreadPart = sets[1].iqr === sets[0].iqr ? 'both classes have the same IQR (' + sets[0].iqr + '), so neither has more spread in the middle 50\\%' : 'Class ' + (bHigherIqr ? 'B' : 'A') + ' has the larger IQR (' + Math.max(sets[0].iqr, sets[1].iqr) + ' vs ' + Math.min(sets[0].iqr, sets[1].iqr) + '), so its middle 50\\% is more spread out';
      const compareTex = '\\text{' + medCmp + ', and ' + spreadPart + '}';
      const outNote = outA && outB ? 'A maximum and B maximum are outliers' : outA ? 'A maximum is an outlier' : outB ? 'B maximum is an outlier' : 'no outliers';
      return mk({
        prompt: 'Two classes sit the same test. Class A has minimum ' + minA + ', $Q_1 = ' + sets[0].q1 + '$, median ' + sets[0].med + ', $Q_3 = ' + sets[0].q3 + '$ and maximum ' + maxA + '. Class B has minimum ' + minB + ', $Q_1 = ' + sets[1].q1 + '$, median ' + sets[1].med + ', $Q_3 = ' + sets[1].q3 + '$ and maximum ' + maxB + '. (a) Find the range and IQR of each class. (b) Using the 1.5 × IQR rule, state which maximum, if any, is an outlier. (c) Compare the two classes in context.',
        tex: '', answerTex: '\\text{A: range } ' + rangeA + '\\text{, IQR } ' + sets[0].iqr + '; \\quad \\text{B: range } ' + rangeB + '\\text{, IQR } ' + sets[1].iqr + '; \\quad \\text{' + outNote + '} \\quad ' + compareTex, difficulty: 2, calc: false,
        parts: [
          { hint: 'Range = maximum − minimum. IQR = Q₃ − Q₁. Do this for each class separately.', answerTex: '\\text{A range} = ' + rangeA + ', \\; \\text{A IQR} = ' + sets[0].iqr + ', \\; \\text{B range} = ' + rangeB + ', \\; \\text{B IQR} = ' + sets[1].iqr },
          { hint: 'Find each upper fence Q₃ + 1.5 × IQR, then compare each maximum with its fence.', answerTex: '\\text{' + outNote + '}' },
          { hint: 'Compare the medians (a measure of average) and the IQRs (a measure of spread). Mention the context (test scores) and give values.', answerTex: compareTex },
        ],
        steps: [
          step('Range = maximum − minimum', 'A: ' + maxA + ' - ' + minA + ' = ' + rangeA + ', \\qquad B: ' + maxB + ' - ' + minB + ' = ' + rangeB),
          step('IQR = Q₃ − Q₁', 'A: ' + sets[0].iqr + ', \\qquad B: ' + sets[1].iqr),
          step('Find the upper fences', 'A: ' + sets[0].q3 + ' + 1.5(' + sets[0].iqr + ') = ' + fmt(upperA, 1) + ', \\qquad B: ' + sets[1].q3 + ' + 1.5(' + sets[1].iqr + ') = ' + fmt(upperB, 1)),
          step('Compare the maxima with the upper fences', 'A: ' + maxA + (maxA > upperA ? ' > ' : maxA === upperA ? ' = ' : ' < ') + fmt(upperA, 1) + ', \\qquad B: ' + maxB + (maxB > upperB ? ' > ' : maxB === upperB ? ' = ' : ' < ') + fmt(upperB, 1)),
          step('Compare median and spread in context', compareTex),
        ],
      });
    }
    // challenge level, two branches
    if (r() < 0.5) {
      // raw data, quartiles, outliers, then the mean once outliers are removed
      let arr; do { arr = []; for (let i = 0; i < 11; i++) arr.push(int(r, 30, 80)); } while (new Set(arr).size < 8);
      arr.sort((a, b) => a - b);
      const q1 = arr[2], med = arr[5], q3 = arr[8], iqr = q3 - q1;
      const lf = q1 - 1.5 * iqr, uf = q3 + 1.5 * iqr;
      const out = arr.filter(v => v < lf || v > uf);
      const kept = arr.filter(v => !(v < lf || v > uf));
      const meanK = kept.reduce((a, b) => a + b, 0) / kept.length;
      return mk({
        prompt: 'The daily takings, in pounds, of a shop over 11 days are: $' + dataList(arr) + '$. (a) Find the quartiles and the interquartile range. (b) Use the rule $Q_1 - 1.5\\,\\text{IQR}$ and $Q_3 + 1.5\\,\\text{IQR}$ to identify any outliers. (c) Remove any outliers and find the mean of the remaining data. Give the mean to 3 significant figures.',
        tex: '', answerTex: 'Q_1 = ' + fmt(q1, 2) + ', \\; Q_2 = ' + med + ', \\; Q_3 = ' + fmt(q3, 2) + ', \\; \\text{IQR} = ' + fmt(iqr, 2) + '; \\quad ' + (out.length ? '\\text{outlier(s): } ' + out.join(', ') : '\\text{no outliers}') + '; \\quad \\text{mean} = ' + sf3(meanK), difficulty: 3, calc: true,
        parts: [
          { hint: 'The data are already in order. Q₂ is the 6th value. Q₁ is the median of the lower five and Q₃ is the median of the upper five.', answerTex: 'Q_1 = ' + fmt(q1, 2) + ', \\; Q_2 = ' + med + ', \\; Q_3 = ' + fmt(q3, 2) + ', \\; \\text{IQR} = ' + fmt(iqr, 2) },
          { hint: 'Fences are Q₁ − 1.5 × IQR and Q₃ + 1.5 × IQR. Any value outside the fences is an outlier.', answerTex: out.length ? '\\text{outlier(s)} = ' + out.join(', ') : '\\text{no outliers}' },
          { hint: 'Remove the outliers, add the remaining values, then divide by how many are left.', answerTex: '\\text{mean} = ' + sf3(meanK) },
        ],
        steps: [
          step('The data are ordered. With n = 11, the median is the 6th value', 'Q_2 = ' + med),
          step('Q₁ is the median of the lower five values; Q₃ is the median of the upper five', 'Q_1 = ' + q1 + ', \\qquad Q_3 = ' + q3),
          step('IQR = Q₃ − Q₁', '\\text{IQR} = ' + fmt(q3, 2) + ' - ' + fmt(q1, 2) + ' = ' + fmt(iqr, 2)),
          step('Find both fences', '\\text{lower} = ' + fmt(lf, 2) + ', \\qquad \\text{upper} = ' + fmt(uf, 2)),
          step('Check each extreme value against the fences', out.length ? '\\text{Outlier(s): } ' + out.join(', ') : '\\text{No value lies outside the fences.}'),
          step('Find the mean of the remaining values', kept.length ? '\\bar{x} = \\frac{' + kept.join(' + ') + '}{' + kept.length + '} = ' + sf3(meanK) : 'All values removed.'),
        ],
        solutionGraph: { type: 'box', min: out.length ? kept[0] : arr[0], q1, med, q3, max: out.length ? kept[kept.length - 1] : arr[10], outliers: out, xlabel: 'Daily takings (£)', aria: 'Box plot of daily takings' },
      });
    }
    // reverse question, find the greatest non outlier maximum and the smallest range
    const q1 = int(r, 24, 44), iqr = int(r, 8, 16), q3 = q1 + iqr, med = q1 + Math.floor(iqr / 2);
    const uf = q3 + 1.5 * iqr;
    const greatestInt = Math.floor(q3 + 1.5 * iqr);
    const n = pick(r, [20, 21, 24]);
    return mk({
      prompt: 'A data set of ' + n + ' integer values has $Q_1 = ' + q1 + '$, median ' + med + ' and $Q_3 = ' + q3 + '$. (a) Find the lower fence and upper fence using the 1.5 × IQR rule. (b) A student says the maximum value cannot be an outlier because it is the largest value in the set. Explain why this is wrong and find the greatest integer maximum that is not an outlier. (c) Find the smallest possible range of the data set if it has no outliers.',
      tex: '', answerTex: '\\text{fences: } ' + fmt(q1 - 1.5 * iqr, 1) + ', \\; ' + fmt(uf, 1) + '; \\quad \\max_{\\text{non-outlier}} = ' + greatestInt + '; \\quad \\text{smallest range} = ' + iqr, difficulty: 3, calc: false,
      parts: [
        { hint: 'Find IQR = Q₃ − Q₁. The lower fence is Q₁ − 1.5 × IQR and the upper fence is Q₃ + 1.5 × IQR.', answerTex: '\\text{lower fence} = ' + fmt(q1 - 1.5 * iqr, 1) + ', \\quad \\text{upper fence} = ' + fmt(uf, 1) },
        { hint: 'An outlier is any value outside the fences, even the maximum. The greatest integer that is not an outlier is the largest integer that is not above the upper fence.', answerTex: '\\max = ' + greatestInt },
        { hint: 'To keep the range as small as possible, put the minimum as high as possible (at Q₁) and the maximum as low as possible (at Q₃).', answerTex: '\\text{smallest range} = ' + iqr },
      ],
      steps: [
        step('Find the IQR', '\\text{IQR} = Q_3 - Q_1 = ' + q3 + ' - ' + q1 + ' = ' + iqr),
        step('Evaluate both fences', '\\text{lower} = ' + q1 + ' - 1.5(' + iqr + ') = ' + fmt(q1 - 1.5 * iqr, 1) + ', \\qquad \\text{upper} = ' + q3 + ' + 1.5(' + iqr + ') = ' + fmt(uf, 1)),
        step('A maximum above the upper fence is an outlier; being the largest value does not stop this', '\\text{An outlier is any value outside the fences, including an extreme maximum.}'),
        step('Largest integer not above the upper fence', '\\max = ' + greatestInt),
        step('To make the range as small as possible, take the minimum as large as possible and the maximum as small as possible', '\\min \\le Q_1 \\text{ and } \\max \\ge Q_3, \\text{ and both lie inside the fences, so the smallest range is } Q_3 - Q_1 = ' + iqr),
      ],
      solutionGraph: { type: 'box', min: q1, q1, med, q3, max: q3, outliers: [], xlabel: 'Value', aria: 'Box plot with non-outlier extreme values' },
    });
  },
});

// regression and correlation
topic({
  id: 'regression-correlation', area: 'stats', group: 'Data & sampling', order: 40,
  name: 'Regression & correlation', blurb: 'Use raw data, summary statistics and logarithmic models to find regression lines and PMCC.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    function lineFromData(xs, ys) {
      const n = xs.length, Sx = xs.reduce((a, b) => a + b, 0), Sy = ys.reduce((a, b) => a + b, 0);
      const Sxx2 = xs.reduce((a, b) => a + b * b, 0), Syy2 = ys.reduce((a, b) => a + b * b, 0);
      const Sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
      const Sxx = Sxx2 - Sx * Sx / n, Syy = Syy2 - Sy * Sy / n, SxyS = Sxy - Sx * Sy / n;
      const xbar = Sx / n, ybar = Sy / n, b = SxyS / Sxx, a = ybar - b * xbar;
      return { n, Sx, Sy, Sxx2, Syy2, Sxy, Sxx, Syy, SxyS, xbar, ybar, b, a, r: SxyS / Math.sqrt(Sxx * Syy) };
    }
    if (level === 1) {
      const xs = [1, 2, 3, 4, 5], b0 = pick(r, [1.5, 2, 2.5, -1.5, -2]);
      const base = pick(r, [18, 20, 22, 24, 26]);
      const ys = xs.map(x => Math.round(base + b0 * x + int(r, -2, 2)));
      const st = lineFromData(xs, ys), eq = regEqTex(sf3(st.a), sf3(st.b));
      const gradTex = st.b === 0
        ? txt('on average each extra session does not change resting heart rate')
        : '\\text{each extra session ' + (st.b < 0 ? 'lowers' : 'raises') + ' resting heart rate by about } ' + sf3(Math.abs(st.b)) + '\\text{ bpm}';
      return mk({
        prompt: 'A fitness coach records the number of training sessions, $x$, and the resting heart rate, $y$ beats per minute, for five students: ' + xs.map((x, i) => '(' + x + ', ' + ys[i] + ')').join(', ') + '. Find the equation of the least-squares regression line of $y$ on $x$, giving the coefficients to 3 significant figures, and interpret the gradient in context.',
        tex: '', questionGraph: { type: 'plot', xmin: 0, xmax: 6.2, ymin: Math.min.apply(null, ys) - 4, ymax: Math.max.apply(null, ys) + 4, aria: 'Scatter diagram of training sessions and resting heart rate', xlabel: 'Training sessions (x)', ylabel: 'Resting heart rate (y)', points: xs.map((x, i) => ({ x, y: ys[i], cls: 2 })) },
        answerTex: eq + '; \\quad ' + gradTex, difficulty: 1, calc: true,
        hint: 'Find $\\sum x$, $\\sum y$, $\\sum x^{2}$ and $\\sum xy$. Then $S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{5}$, $S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{5}$, $b = \\frac{S_{xy}}{S_{xx}}$ and $a = \\bar{y} - b\\bar{x}$. The gradient is the change in heart rate for each extra session.',
        steps: [
          step('Find the sums', 'n = 5, \\; \\sum x = ' + st.Sx + ', \\; \\sum y = ' + st.Sy + ', \\; \\sum x^{2} = ' + st.Sxx2 + ', \\; \\sum xy = ' + st.Sxy),
          step('Find Sxx and Sxy', 'S_{xx} = ' + st.Sxx2 + ' - \\frac{' + st.Sx + '^{2}}{5} = ' + stepNum(st.Sxx) + ', \\qquad S_{xy} = ' + st.Sxy + ' - \\frac{' + st.Sx + ' \\times ' + st.Sy + '}{5} = ' + stepNum(st.SxyS)),
          step('Gradient b = Sxy / Sxx', 'b = ' + stepNum(st.b) + ' \\approx ' + sf3(st.b)),
          step('Intercept a = ȳ − b x̄', '\\bar{x} = ' + stepNum(st.xbar) + ', \\; \\bar{y} = ' + stepNum(st.ybar) + ', \\; a = ' + stepNum(st.a) + ' \\approx ' + sf3(st.a)),
          step('Write the line and interpret the gradient', eq + '; \\quad ' + gradTex),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        // summary stats, find r and the regression line then predict and critique extrapolation
        const n = pick(r, [8, 10, 12]), xbar = pick(r, [4, 5, 6]), ybar = pick(r, [20, 25, 30]);
        const Sxx = pick(r, [30, 40, 50, 60]), Syy = pick(r, [24, 36, 45, 50]);
        const targetR = pick(r, [0.72, 0.78, 0.84, 0.9, -0.76, -0.86]);
        const Sxy = Number((targetR * Math.sqrt(Sxx * Syy)).toFixed(2));
        const b = Sxy / Sxx, a = ybar - b * xbar, rval = Sxy / Math.sqrt(Sxx * Syy);
        const bRat = rat(Math.round(Sxy * 100), Sxx * 100), aRat = ratAdd(rat(ybar, 1), ratNeg(ratMul(bRat, rat(xbar, 1))));
        const x0 = xbar + pick(r, [2, 3]), xext = xbar + pick(r, [12, 15]);
        const eq = regEqTex(sf3(a), sf3(b));
        return mk({
          prompt: 'For ' + n + ' pairs of observations, $\\sum x = ' + stepNum(n * xbar) + '$, $\\sum y = ' + stepNum(n * ybar) + '$, $S_{xx} = ' + Sxx + '$, $S_{yy} = ' + Syy + '$ and $S_{xy} = ' + Sxy + '$. (a) Find Pearson\'s product moment correlation coefficient $r$. (b) Find the regression line of $y$ on $x$. (c) Estimate $y$ when $x = ' + x0 + '$, and explain why using the same line to predict $y$ at $x = ' + xext + '$ is unreliable.',
          tex: '', answerTex: 'r = ' + sf3(rval) + ', \\qquad ' + eq + ', \\qquad y(' + x0 + ') \\approx ' + sf3(a + b * x0) + '; \\; \\text{extrapolation may be unreliable}', difficulty: 2, calc: true,
          parts: [
            { hint: 'Use $r = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}$. All five values are given in the question.', answerTex: 'r = ' + sf3(rval) },
            { hint: 'The gradient is $b = \\frac{S_{xy}}{S_{xx}}$. Then $a = \\bar{y} - b\\bar{x}$. Work out $\\bar{x} = \\frac{\\sum x}{' + n + '}$ and $\\bar{y} = \\frac{\\sum y}{' + n + '}$ first.', answerTex: eq },
            { hint: 'Substitute x = ' + x0 + ' into your line. Then think about whether x = ' + xext + ' is inside the range of the data you used.', answerTex: 'y(' + x0 + ') = ' + sf3(a + b * x0) + '; \\; \\text{extrapolation may be unreliable}' },
          ],
          steps: [
            step('Use r = Sxy / √(Sxx Syy)', 'r = \\frac{' + Sxy + '}{\\sqrt{' + Sxx + ' \\times ' + Syy + '}} = ' + sf3(rval)),
            step('Find the gradient', 'b = \\frac{S_{xy}}{S_{xx}} = \\frac{' + Sxy + '}{' + Sxx + '} = ' + sf3(b)),
            step('Find the means and intercept', '\\bar{x} = ' + xbar + ', \\; \\bar{y} = ' + ybar + ', \\; a = ' + ybar + ' - \\left(' + ratTex(bRat) + '\\right)\\left(' + xbar + '\\right) = ' + ratTex(aRat) + ' \\approx ' + sf3(a)),
            step('Write the line and substitute x = ' + x0, eq + ', \\qquad y \\approx ' + sf3(a + b * x0)),
            step('Comment on x = ' + xext, txt('This value lies outside the range of the explanatory variable, so predicting there is extrapolation and may be unreliable.')),
          ],
        });
      }
      // log linear model, turn log10 y = a + bx into y = k b^x and predict
      const a10 = pick(r, [1.2, 1.4, 1.6, 1.8]), b10 = pick(r, [0.08, 0.1, 0.12, 0.15]);
      const k = Math.pow(10, a10), b = Math.pow(10, b10), x0 = pick(r, [3, 4, 5]);
      const yPred = k * Math.pow(b, x0);
      return mk({
        prompt: 'A scientist models the number of bacteria $y$ after $x$ hours using a relationship of the form $y = kb^{x}$. The data are plotted as $\\log_{10} y$ against $x$ and give a straight line with equation $\\log_{10} y = ' + a10 + ' + ' + b10 + 'x$. Find $k$ and $b$ to 3 significant figures, and predict $y$ when $x = ' + x0 + '$, giving your answer to 3 significant figures.',
        tex: '',         answerTex: 'k = ' + sf3(k) + ', \\qquad b = ' + sf3(b) + ', \\qquad y \\approx ' + sf3(yPred), difficulty: 2, calc: true,
        hint: 'Rewrite $\\log_{10} y = ' + a10 + ' + ' + b10 + 'x$ as $y = 10^{' + a10 + '}(10^{' + b10 + '})^{x}$ and compare with $y = kb^{x}$. So $k = 10^{' + a10 + '}$ and $b = 10^{' + b10 + '}$. Then substitute $x = ' + x0 + '$.',
        steps: [
          step('Exponentiate both sides', 'y = 10^{' + a10 + ' + ' + b10 + 'x} = 10^{' + a10 + '}\\left(10^{' + b10 + '}\\right)^{x}'),
          step('Compare with y = kbˣ', 'k = 10^{' + a10 + '} = ' + sf3(k) + ', \\qquad b = 10^{' + b10 + '} = ' + sf3(b)),
          step('Substitute x = ' + x0, 'y = 10^{' + a10 + '} \\times \\left(10^{' + b10 + '}\\right)^{' + x0 + '} \\approx ' + sf3(yPred)),
        ],
      });
    }
    // challenge level, two branches
    if (r() < 0.5) {
      // raw bivariate data, r, regression line and a reliability comment on the prediction
      const n = 6, xs = [1, 2, 3, 4, 5, 6], b0 = pick(r, [2.2, 2.5, -2.1, -2.4]);
      const base = pick(r, [30, 32, 34]);
      const ys = xs.map(x => Math.round(base + b0 * x + int(r, -3, 3)));
      const st = lineFromData(xs, ys), eq = regEqTex(sf3(st.a), sf3(st.b));
      const x0 = pick(r, [3.5, 4.5, 5.5]), pred = st.a + st.b * x0;
      return mk({
        prompt: 'A study records advertising spend, $x$ thousand pounds, and weekly sales, $y$ thousand pounds, for six weeks: ' + xs.map((x, i) => '(' + x + ', ' + ys[i] + ')').join(', ') + '. (a) Calculate Pearson\'s product moment correlation coefficient $r$. (b) Find the least-squares regression line of $y$ on $x$, giving coefficients to 3 significant figures. (c) Predict weekly sales for an advertising spend of £' + x0 + ' thousand and comment on whether the prediction is interpolation or extrapolation.',
        tex: '', questionGraph: { type: 'plot', xmin: 0.4, xmax: 6.6, ymin: Math.min.apply(null, ys) - 5, ymax: Math.max.apply(null, ys) + 5, aria: 'Scatter diagram of advertising spend and sales', xlabel: 'Advertising spend (x)', ylabel: 'Weekly sales (y)', points: xs.map((x, i) => ({ x, y: ys[i], cls: 2 })) },
        answerTex: 'r = ' + sf3(st.r) + ', \\qquad ' + eq + ', \\qquad y \\approx ' + sf3(pred) + '; \\quad \\text{interpolation}', difficulty: 3, calc: true,
        parts: [
          { hint: 'Find Σx, Σy, Σx², Σy² and Σxy. Then use $S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n}$ and similar for $S_{yy}$ and $S_{xy}$.', answerTex: 'r = ' + sf3(st.r) },
          { hint: 'Gradient $b = \\frac{S_{xy}}{S_{xx}}$, intercept $a = \\bar{y} - b\\bar{x}$. Give both to 3 significant figures.', answerTex: eq },
          { hint: 'Substitute x = ' + x0 + ' into the line. Check whether ' + x0 + ' is inside the observed x values (1 to 6).', answerTex: 'y = ' + sf3(pred) + '; \\quad \\text{interpolation}' },
        ],
        steps: [
          step('Find the sums', 'n = 6, \\; \\sum x = ' + st.Sx + ', \\; \\sum y = ' + st.Sy + ', \\; \\sum x^{2} = ' + st.Sxx2 + ', \\; \\sum y^{2} = ' + st.Syy2 + ', \\; \\sum xy = ' + st.Sxy),
          step('Compute Sxx, Syy and Sxy', 'S_{xx} = ' + stepNum(st.Sxx) + ', \\; S_{yy} = ' + stepNum(st.Syy) + ', \\; S_{xy} = ' + stepNum(st.SxyS)),
          step('Calculate r', 'r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}} = ' + sf3(st.r)),
          step('Find b and a', 'b = \\frac{S_{xy}}{S_{xx}} = ' + sf3(st.b) + ', \\qquad a = \\bar{y} - b\\bar{x} = ' + sf3(st.a)),
          step('Write the regression line and predict at x = ' + x0, eq + ', \\qquad y \\approx ' + sf3(pred)),
          step('Comment', txt(x0 + ' lies inside the observed range of x (1 to 6), so this is interpolation.')),
        ],
      });
    }
    // coded variables, use the stats for u and v to find the line for y on x
    const c = pick(r, [10, 20]), d = pick(r, [5, 10]), k = pick(r, [2, 5]);
    const n = pick(r, [10, 12]), xb = pick(r, [3, 4, 5]), yb = pick(r, [4, 5, 6]), Sxx = pick(r, [20, 25, 30, 40]), Syy = pick(r, [18, 24, 30]);
    const rr = pick(r, [0.8, 0.85, 0.9, -0.8, -0.85]);
    const Sxy = Number((rr * Math.sqrt(Sxx * Syy)).toFixed(2));
    const xbar = c + xb, ybar = d + k * yb, b = k * Sxy / Sxx, a = ybar - b * xbar, rval = Sxy / Math.sqrt(Sxx * Syy);
    const bRat = rat(Math.round(k * Sxy * 100), Sxx * 100), aRat = ratAdd(rat(ybar, 1), ratNeg(ratMul(bRat, rat(xbar, 1))));
    const x0 = xbar + pick(r, [1, 2]);
    return mk({
      prompt: 'Variables are coded as $u = x - ' + c + '$ and $v = \\frac{y - ' + d + '}{' + k + '}$. For ' + n + ' pairs, the coded summary statistics are $\\bar{u} = ' + xb + '$, $\\bar{v} = ' + yb + '$, $S_{uu} = ' + Sxx + '$, $S_{vv} = ' + Syy + '$ and $S_{uv} = ' + Sxy + '$. (a) Find $r$ for the original variables. (b) Find the regression line of $y$ on $x$. (c) Estimate $y$ when $x = ' + x0 + '$.' ,
      tex: '', answerTex: 'r = ' + sf3(rval) + ', \\qquad ' + regEqTex(sf3(a), sf3(b)) + ', \\qquad y \\approx ' + sf3(a + b * x0), difficulty: 3, calc: true,
      parts: [
        { hint: 'A shift and a positive scale change do not change r. Use $r = \\frac{S_{uv}}{\\sqrt{S_{uu} S_{vv}}}$.', answerTex: 'r = ' + sf3(rval) },
        { hint: 'The gradient is scaled by ' + k + ': $b = ' + k + ' \\times \\frac{S_{uv}}{S_{uu}}$. Undo the coding for the means: $\\bar{x} = ' + c + ' + \\bar{u}$ and $\\bar{y} = ' + d + ' + ' + k + '\\bar{v}$. Then $a = \\bar{y} - b\\bar{x}$.', answerTex: regEqTex(sf3(a), sf3(b)) },
        { hint: 'Substitute x = ' + x0 + ' into the regression line for y on x.', answerTex: 'y = ' + sf3(a + b * x0) },
      ],
      steps: [
        step('Coding does not change the correlation coefficient', 'r = \\frac{S_{uv}}{\\sqrt{S_{uu}S_{vv}}} = ' + sf3(rval)),
        step('Find the gradient: v = Sxy/Sxx gives dy/dx = k × Sxy/Sxx', 'b = ' + k + ' \\times \\frac{' + Sxy + '}{' + Sxx + '} = ' + ratTex(bRat) + ' \\approx ' + sf3(b)),
        step('Undo the coding for the means', '\\bar{x} = ' + c + ' + ' + xb + ' = ' + xbar + ', \\qquad \\bar{y} = ' + d + ' + ' + k + '(' + yb + ') = ' + ybar),
        step('Intercept and line', 'a = ' + ybar + ' - \\left(' + ratTex(bRat) + '\\right)\\left(' + xbar + '\\right) = ' + ratTex(aRat) + ' \\approx ' + sf3(a) + ', \\qquad ' + regEqTex(sf3(a), sf3(b))),
        step('Predict at x = ' + x0, 'y = ' + ratTex(aRat) + ' + \\left(' + ratTex(bRat) + '\\right)\\left(' + x0 + '\\right) \\approx ' + sf3(a + b * x0)),
      ],
    });
  },
});

// probability rules
topic({
  id: 'probability-rules', area: 'stats', group: 'Probability', order: 10,
  name: 'Probability rules', blurb: 'Use addition, independence, set notation and two-way tables in multi-step problems.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        let N = pick(r, [60, 80, 100]), both = pick(r, [8, 10, 12, 15]), a = both + pick(r, [16, 20, 24]), b = both + pick(r, [14, 18, 22]);
        const uni = a + b - both;
        if (uni >= N) N = Math.ceil((uni + 1) / 10) * 10;
        const neither = N - uni, indep = a * b === both * N;
        return mk({
          prompt: 'In a group of ' + N + ' students, ' + a + ' play football, ' + b + ' play tennis and ' + both + ' play both. A student is chosen at random. Find the probability that the student plays football or tennis (or both), and the probability that the student plays neither sport. Are the events “plays football” and “plays tennis” independent? Give a reason.',
          tex: '', answerTex: 'P(F \\cup T) = ' + ratTex(rat(uni, N)) + ', \\quad P(\\text{neither}) = ' + ratTex(rat(neither, N)) + '; \\quad \\text{' + (indep ? 'independent' : 'not independent') + '}', difficulty: 1, calc: false,
          hint: 'Use the addition rule: $n(F \\cup T) = ' + a + ' + ' + b + ' - ' + both + '$. Divide by ' + N + ' for $P(F \\cup T)$, then take 1 minus this for “neither”. Check independence by comparing $P(F)P(T)$ with $P(F \\cap T) = \\frac{' + both + '}{' + N + '}$.',
          steps: [
            step('Use n(F ∪ T) = n(F) + n(T) − n(F ∩ T)', '= ' + a + ' + ' + b + ' - ' + both + ' = ' + uni),
            step('Divide by the total', 'P(F \\cup T) = \\frac{' + uni + '}{' + N + '} = ' + ratTex(rat(uni, N))),
            step('Find the complement', 'P(\\text{neither}) = 1 - ' + ratTex(rat(uni, N)) + ' = ' + ratTex(rat(neither, N))),
            step('Check independence using P(F)P(T)', 'P(F)P(T) = \\frac{' + a + '}{' + N + '} \\times \\frac{' + b + '}{' + N + '} ' + (indep ? '= ' : '\\ne ') + '\\frac{' + both + '}{' + N + '} = P(F \\cap T), \\text{ so ' + (indep ? 'independent' : 'not independent') + '}'),
          ],
        });
      }
      const fp = pick(r, [[1, 2], [1, 3], [2, 5], [3, 5], [3, 4]]);
      const P = rat(fp[0], fp[1]);
      const f = pick(r, [[1, 3], [1, 4], [2, 5], [3, 5], [1, 2]]), Q = rat(f[0], f[1]);
      const both = ratMul(P, Q), uni = ratAdd(ratAdd(P, Q), ratNeg(both));
      const aOnly = ratAdd(P, ratNeg(both));
      return mk({
        prompt: 'The events $A$ and $B$ are independent, with $P(A) = ' + ratTex(P) + '$ and $P(B) = ' + ratTex(Q) + '$. (a) Find $P(A \\cap B)$ and $P(A \\cup B)$. (b) Find the probability that exactly one of $A$ and $B$ occurs.',
        tex: '', answerTex: 'P(A \\cap B) = ' + ratTex(both) + ', \\; P(A \\cup B) = ' + ratTex(uni) + ', \\; P(\\text{exactly one}) = ' + ratTex(ratAdd(aOnly, ratAdd(Q, ratNeg(both)))), difficulty: 1, calc: false,
        parts: [
          { hint: 'For independent events $P(A \\cap B) = P(A)P(B)$. Then use $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.', answerTex: 'P(A \\cap B) = ' + ratTex(both) + ', \\; P(A \\cup B) = ' + ratTex(uni) },
          { hint: 'Exactly one means $P(A) - P(A \\cap B)$ plus $P(B) - P(A \\cap B)$.', answerTex: 'P(\\text{exactly one}) = ' + ratTex(ratAdd(aOnly, ratAdd(Q, ratNeg(both)))) },
        ],
        steps: [
          step('For independent events, P(A ∩ B) = P(A)P(B)', '= ' + ratTex(P) + ' \\times ' + ratTex(Q) + ' = ' + ratTex(both)),
          step('Use the addition rule', 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ' + ratTex(uni)),
          step('Exactly one means (A and not B) or (B and not A)', 'P(A \\cap B\') + P(A\' \\cap B) = \\left(' + ratTex(P) + ' - ' + ratTex(both) + '\\right) + \\left(' + ratTex(Q) + ' - ' + ratTex(both) + '\\right) = ' + ratTex(ratAdd(aOnly, ratAdd(Q, ratNeg(both))))),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        // two way table with an unknown intersection count x
        let N, a, b, both;
        do {
          N = pick(r, [50, 60, 80, 100]); a = int(r, Math.ceil(N * 0.4), Math.floor(N * 0.7)); b = int(r, Math.ceil(N * 0.35), Math.floor(N * 0.6)); both = int(r, Math.ceil(N * 0.12), Math.floor(N * 0.3));
        } while (both >= Math.min(a, b) || a + b - both > N || a + b - both < 1);
        const uni = a + b - both;
        return mk({
          prompt: 'In a year group of ' + N + ' students, ' + a + ' study history (H), ' + b + ' study geography (G) and $x$ study both. It is given that $P(H \\cup G) = ' + ratTex(rat(uni, N)) + '$. (a) Find $x$. (b) Find $P(H \\mid G)$. (c) Find the probability that a student studies exactly one of history and geography.',
          tex: '', answerTex: 'x = ' + both + ', \\qquad P(H \\mid G) = ' + ratTex(rat(both, b)) + ', \\qquad P(\\text{exactly one}) = ' + ratTex(rat(a + b - 2 * both, N)), difficulty: 2, calc: false,
          parts: [
            { hint: 'Use $n(H \\cup G) = n(H) + n(G) - x$. Equate this to the number given by the probability.', answerTex: 'x = ' + both },
            { hint: 'Restrict to the ' + b + ' geography students. Of these, ' + both + ' also study history.', answerTex: 'P(H \\text{ given } G) = ' + ratTex(rat(both, b)) },
            { hint: 'Exactly one means history only or geography only. Add the two only regions, then divide by ' + N + '.', answerTex: 'P(\\text{exactly one}) = ' + ratTex(rat(a + b - 2 * both, N)) },
          ],
          steps: [
            step('Use the addition rule for sets', 'n(H \\cup G) = n(H) + n(G) - x = ' + a + ' + ' + b + ' - x = ' + uni + ' \\;\\Rightarrow\\; x = ' + both),
            step('Use the conditional probability formula', 'P(H \\mid G) = \\frac{P(H \\cap G)}{P(G)} = \\frac{' + both + '}{' + b + '} = ' + ratTex(rat(both, b))),
            step('Exactly one means H only or G only', 'n(\\text{exactly one}) = (' + a + ' - ' + both + ') + (' + b + ' - ' + both + ') = ' + (a + b - 2 * both) + ' \\;\\Rightarrow\\; P = ' + ratTex(rat(a + b - 2 * both, N))),
          ],
        });
      }
      // work back from the complement then test for independence
      const f1 = pick(r, [[2, 5], [1, 2], [3, 5], [3, 4]]), f2 = pick(r, [[1, 3], [2, 5], [1, 4], [3, 5]]);
      const P = rat(f1[0], f1[1]), Q = rat(f2[0], f2[1]);
      let both, uni, neither;
      do {
        both = ratMul(ratMul(P, Q), rat(pick(r, [1, 2, 3]), 1));
        uni = ratAdd(ratAdd(P, Q), ratNeg(both));
        neither = ratAdd(rat(1), ratNeg(uni));
      } while (ratVal(both) > Math.min(ratVal(P), ratVal(Q)) || ratVal(neither) < 0);
      return mk({
        prompt: 'Events $A$ and $B$ satisfy $P(A) = ' + ratTex(P) + '$, $P(B) = ' + ratTex(Q) + '$ and $P(A\' \\cap B\') = ' + ratTex(neither) + '$. (a) Find $P(A \\cup B)$ and $P(A \\cap B)$. (b) Determine whether $A$ and $B$ are independent, showing your reasoning.',
        tex: '', answerTex: 'P(A \\cup B) = ' + ratTex(uni) + ', \\; P(A \\cap B) = ' + ratTex(both) + '; \\quad ' + (ratVal(both) === ratVal(ratMul(P, Q)) ? '\\text{independent}' : '\\text{not independent}'), difficulty: 2, calc: false,
        parts: [
          { hint: 'Use $P(A \\cup B) = 1 - P(A\\prime \\cap B\\prime)$. Then use the addition rule to find $P(A \\cap B)$.', answerTex: 'P(A \\cup B) = ' + ratTex(uni) + ', \\; P(A \\cap B) = ' + ratTex(both) },
          { hint: 'Work out $P(A)P(B)$ and compare it with $P(A \\cap B)$. If they are equal, the events are independent.', answerTex: ratVal(both) === ratVal(ratMul(P, Q)) ? '\\text{independent}' : '\\text{not independent}' },
        ],
        steps: [
          step('Use P(A′ ∩ B′) = 1 − P(A ∪ B)', 'P(A \\cup B) = 1 - ' + ratTex(neither) + ' = ' + ratTex(uni)),
          step('Use the addition rule to find the intersection', 'P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + ratTex(both)),
          step('Compare with P(A)P(B)', 'P(A)P(B) = ' + ratTex(P) + ' \\times ' + ratTex(Q) + ' = ' + ratTex(ratMul(P, Q))),
          step('Conclude', ratTex(both) + (ratVal(both) === ratVal(ratMul(P, Q)) ? ' = ' : ' \\ne ') + ratTex(ratMul(P, Q)) + (ratVal(both) === ratVal(ratMul(P, Q)) ? ' \\;\\Rightarrow\\; \\text{independent}' : ' \\;\\Rightarrow\\; \\text{not independent}')),
        ],
      });
    }
    // challenge level, two branches
    if (r() < 0.5) {
      // quadratic independence problem, p(a) = 2p(b) and p(a union b) is given
      const opt = pick(r, [{ x: [1, 4], u: [5, 8], tex: '\\frac{1}{4}', utex: '\\frac{5}{8}' }, { x: [1, 3], u: [7, 9], tex: '\\frac{1}{3}', utex: '\\frac{7}{9}' }, { x: [2, 5], u: [22, 25], tex: '\\frac{2}{5}', utex: '\\frac{22}{25}' }]);
      const X = rat(opt.x[0], opt.x[1]), U = rat(opt.u[0], opt.u[1]), A = ratMul(rat(2), X), both = ratMul(A, X), other = ratAdd(rat(1), ratNeg(ratAdd(ratAdd(A, X), ratNeg(both))));
      return mk({
        prompt: 'Events $A$ and $B$ are independent. $P(A) = 2P(B)$ and $P(A \\cup B) = ' + opt.utex + '$. (a) Find $P(B)$ and $P(A)$. (b) Find the probability that neither $A$ nor $B$ occurs. (c) Show that $P(A \\mid B) = P(A)$.',
        tex: '', answerTex: 'P(B) = ' + opt.tex + ', \\; P(A) = ' + ratTex(A) + ', \\; P(A\' \\cap B\') = ' + ratTex(other) + '; \\; P(A \\mid B) = ' + ratTex(A) + ' = P(A)', difficulty: 3, calc: false,
        parts: [
          { hint: 'Let $P(B) = x$, so $P(A) = 2x$. For independent events $P(A \\cap B) = 2x^{2}$. Put this into $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$ and solve $2x^{2} - 3x + ' + opt.utex + ' = 0$.', answerTex: 'P(B) = ' + opt.tex + ', \\; P(A) = ' + ratTex(A) },
          { hint: 'Use the complement of the union: $P(A\\prime \\cap B\\prime) = 1 - P(A \\cup B)$.', answerTex: 'P(A\\prime \\cap B\\prime) = ' + ratTex(other) },
          { hint: 'Use $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$. For independent events $P(A \\cap B) = P(A)P(B)$, so the $P(B)$ cancels.', answerTex: 'P(A \\text{ given } B) = ' + ratTex(A) + ' = P(A)' },
        ],
        steps: [
          step('Let P(B) = x, so P(A) = 2x', '\\text{Because } A \\text{ and } B \\text{ are independent, } P(A \\cap B) = 2x^{2}'),
          step('Use the addition rule', '2x + x - 2x^{2} = ' + opt.utex + ' \\;\\Rightarrow\\; 2x^{2} - 3x + ' + opt.utex + ' = 0'),
          step('Solve the quadratic', 'x = ' + opt.tex + ' \\text{ or } x = ' + ratTex(ratAdd(rat(3, 2), ratNeg(X))) + ' \\text{ (rejected since } P(B) \\le 1), \\quad \\text{so } P(B) = ' + opt.tex + ', \\; P(A) = ' + ratTex(A)),
          step('Find the complement', 'P(A\' \\cap B\') = 1 - ' + opt.utex + ' = ' + ratTex(other)),
          step('Use conditional probability', 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{2x^{2}}{x} = 2x = P(A)'),
        ],
      });
    }
    // three set venn diagram style question in a survey context
    const N = 120, only = pick(r, [18, 22, 26]), bothAB = pick(r, [6, 8, 10]), bothBC = pick(r, [4, 6, 8]), t0 = pick(r, [3, 4, 5]);
    const none = N - (3 * only + bothAB + bothBC + t0);
    const nN = only + bothAB + t0, nB = only + bothAB + bothBC + t0, nP = only + bothBC + t0;
    const one = 3 * only, pBP = rat(bothBC + t0, nP);
    return mk({
      prompt: 'A survey of ' + N + ' people asked whether they read novels (N), biographies (B) or poetry (P). ' + nN + ' read novels, ' + nB + ' read biographies and ' + nP + ' read poetry. ' + bothAB + ' read novels and biographies only, ' + bothBC + ' read biographies and poetry only, nobody read novels and poetry only, and ' + none + ' read none of the three. (a) Draw a Venn diagram and find how many read all three genres. (b) Find the probability that a randomly chosen person reads exactly one genre. (c) A person is chosen from those who read poetry. Find the probability that they also read biographies.',
      tex: '', answerTex: '\\text{all three} = ' + t0 + ', \\quad P(\\text{exactly one}) = ' + ratTex(rat(one, N)) + ', \\quad P(B \\mid P) = ' + ratTex(pBP), difficulty: 3, calc: false,
      parts: [
        { hint: 'Let t be the number who read all three. The number who read at least one is ' + N + ' − ' + none + '. Use inclusion-exclusion to make an equation in t.', answerTex: '\\text{all three} = ' + t0 },
        { hint: 'Exactly one genre means the three only regions. Find one of them, then add the three equal parts and divide by ' + N + '.', answerTex: 'P(\\text{exactly one}) = ' + ratTex(rat(one, N)) },
        { hint: 'Only look at the poetry readers. Divide the number who read biographies and poetry by the total number who read poetry.', answerTex: 'P(B \\text{ given } P) = ' + ratTex(pBP) },
      ],
      steps: [
        step('Let t be the number who read all three. The number who read at least one is ' + N + ' minus ' + none, 'n(N \\cup B \\cup P) = ' + (N - none)),
        step('Use inclusion-exclusion', nN + ' + ' + nB + ' + ' + nP + ' - [(' + bothAB + ' + t) + (' + bothBC + ' + t) + t] + t = ' + (N - none)),
        step('Simplify and solve for t', (nN + nB + nP - bothAB - bothBC) + ' - 2t = ' + (N - none) + ' \\;\\Rightarrow\\; t = ' + t0),
        step('Exactly one genre means the three only regions', '\\text{only N} = ' + nN + ' - ' + bothAB + ' - ' + t0 + ' = ' + only + ', \\; \\text{similarly only B} = ' + only + ', \\; \\text{only P} = ' + only + ', \\quad P(\\text{exactly one}) = \\frac{' + one + '}{' + N + '} = ' + ratTex(rat(one, N))),
        step('Restrict to poetry readers and use conditional probability', 'P(B \\mid P) = \\frac{n(B \\cap P)}{n(P)} = \\frac{' + (bothBC + t0) + '}{' + nP + '}' + ((pBP.n === bothBC + t0 && pBP.d === nP) ? '' : ' = ' + ratTex(pBP))),
      ],
    });
  },
});

// conditional probability and tree diagrams
topic({
  id: 'conditional-probability', area: 'stats', group: 'Probability', order: 20,
  name: 'Tree diagrams', blurb: 'Use tree diagrams, without replacement and Bayes-style reasoning.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const red = int(r, 4, 9), blue = int(r, 4, 9), n = red + blue;
        const pRB = rat(2 * red * blue, n * (n - 1));
        const pSame = rat(red * (red - 1) + blue * (blue - 1), n * (n - 1));
        return mk({
          prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. (a) Find the probability that the counters are different colours. (b) Find the probability that they are the same colour. (c) Given that the first counter is red, find the probability that the second is also red.',
          tex: '', answerTex: '(a) ' + ratTex(pRB) + ', \\quad (b) ' + ratTex(pSame) + ', \\quad (c) ' + ratTex(rat(red - 1, n - 1)), difficulty: 1, calc: false,
          parts: [
            { hint: 'Different colours means red then blue, or blue then red. Multiply along each pair of branches and add.', answerTex: ratTex(pRB) },
            { hint: 'Same colour means red then red, or blue then blue. Remember there is one fewer counter for the second draw.', answerTex: ratTex(pSame) },
            { hint: 'After a red counter is taken, ' + (red - 1) + ' red counters remain out of ' + (n - 1) + ' counters.', answerTex: ratTex(rat(red - 1, n - 1)) },
          ],
          steps: [
            step('Different colours can be RB or BR', 'P(RB) + P(BR) = \\frac{' + red + '}{' + n + '}\\times\\frac{' + blue + '}{' + (n - 1) + '} + \\frac{' + blue + '}{' + n + '}\\times\\frac{' + red + '}{' + (n - 1) + '} = ' + ratTex(pRB)),
            step('Same colour means RR or BB', 'P(RR) + P(BB) = \\frac{' + red + '( ' + (red - 1) + ')}{' + n + '(' + (n - 1) + ')} + \\frac{' + blue + '(' + (blue - 1) + ')}{' + n + '(' + (n - 1) + ')} = ' + ratTex(pSame)),
            step('Given the first is red, one red and one counter have gone', 'P(\\text{second red} \\mid \\text{first red}) = \\frac{' + (red - 1) + '}{' + (n - 1) + '} = ' + ratTex(rat(red - 1, n - 1))),
          ],
        });
      }
      let total, both, maths, phys;
      do { total = pick(r, [40, 50, 60, 80]); both = pick(r, [6, 8, 10, 12]); maths = both + pick(r, [10, 12, 14, 16]); phys = both + pick(r, [8, 10, 12, 14]); } while (maths + phys - both > total);
      return mk({
        prompt: 'In a class of ' + total + ' students, ' + maths + ' passed maths, ' + phys + ' passed physics and ' + both + ' passed both. A student is chosen at random from the class. (a) Find the probability that the student passed physics given that they passed maths. (b) Find the probability that the student passed maths given that they passed physics.',
        tex: '', answerTex: '(a) ' + ratTex(rat(both, maths)) + ', \\qquad (b) ' + ratTex(rat(both, phys)), difficulty: 1, calc: false,
        parts: [
          { hint: 'Restrict to the students who passed maths. Divide the number who passed both by the number who passed maths.', answerTex: ratTex(rat(both, maths)) },
          { hint: 'Restrict to the students who passed physics. Divide the number who passed both by the number who passed physics.', answerTex: ratTex(rat(both, phys)) },
        ],
        steps: [
          step('Restrict to the students who passed maths', 'P(P \\mid M) = \\frac{n(P \\cap M)}{n(M)} = \\frac{' + both + '}{' + maths + '} = ' + ratTex(rat(both, maths))),
          step('Restrict to the students who passed physics', 'P(M \\mid P) = \\frac{n(M \\cap P)}{n(P)} = \\frac{' + both + '}{' + phys + '} = ' + ratTex(rat(both, phys))),
        ],
      });
    }
    if (level === 2) {
      if (r() < 0.5) {
        // bayes with counters, given the second is red
        const red = int(r, 5, 9), blue = int(r, 4, 8), n = red + blue;
        const pRR = rat(red * (red - 1), n * (n - 1)), pBR = rat(blue * red, n * (n - 1));
        const pSecondR = ratAdd(pRR, pBR), pFirstRGivenSecond = rat(pRR.n * pSecondR.d, pRR.d * pSecondR.n);
        return mk({
          prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Two counters are taken at random without replacement. (a) Find the probability that the second counter is red. (b) Given that the second counter is red, find the probability that the first counter was red.',
          tex: '', answerTex: '(a) ' + ratTex(pSecondR) + ', \\qquad (b) ' + ratTex(pFirstRGivenSecond), difficulty: 2, calc: false,
          parts: [
            { hint: 'The second counter is red in two ways: red then red, or blue then red. Add the two path probabilities.', answerTex: ratTex(pSecondR) },
            { hint: 'Use $P(\\text{first red} \\mid \\text{second red}) = \\frac{P(RR)}{P(\\text{second red})}$.', answerTex: ratTex(pFirstRGivenSecond) },
          ],
          steps: [
            step('The second counter is red via RR or BR', 'P(\\text{2nd red}) = \\frac{' + red + '}{' + n + '}\\times\\frac{' + (red - 1) + '}{' + (n - 1) + '} + \\frac{' + blue + '}{' + n + '}\\times\\frac{' + red + '}{' + (n - 1) + '} = ' + ratTex(pSecondR)),
            step('Use P(first red | second red) = P(RR) / P(second red)', 'P(RR) = ' + ratTex(pRR) + ', \\quad P(\\text{first red} \\mid \\text{second red}) = \\frac{' + ratTex(pRR) + '}{' + ratTex(pSecondR) + '} = ' + ratTex(pFirstRGivenSecond)),
          ],
        });
      }
      // two stage tree diagram with conditional probabilities given
      const f = pick(r, [[1, 5], [1, 4], [1, 3], [2, 5]]), a = rat(f[0], f[1]);
      const b1 = pick(r, [[1, 2], [2, 3], [3, 4], [3, 5]]), b2 = pick(r, [[1, 3], [1, 4], [2, 5], [1, 2]]);
      const B1 = rat(b1[0], b1[1]), B2 = rat(b2[0], b2[1]);
      const pB = ratAdd(ratMul(a, B1), ratMul(ratAdd(rat(1), ratNeg(a)), B2));
      const pAgB = rat(ratMul(a, B1).n * pB.d, ratMul(a, B1).d * pB.n);
      return mk({
        prompt: 'For a certain type of component, machine A makes $' + ratTex(a) + '$ of the output and machine B makes the rest. Of the components made by A, $' + ratTex(B1) + '$ are defective; of those made by B, $' + ratTex(B2) + '$ are defective. A component is chosen at random. (a) Find the probability that it is defective. (b) Given that it is defective, find the probability that it was made by machine A.',
        tex: '', answerTex: '(a) ' + ratTex(pB) + ', \\qquad (b) ' + ratTex(pAgB), difficulty: 2, calc: false,
        parts: [
          { hint: 'Use the law of total probability: P(defective) = P(A)P(D|A) + P(B)P(D|B). Machine B makes the rest of the output, so P(B) = 1 − P(A).', answerTex: ratTex(pB) },
          { hint: 'Use Bayes\' formula: P(A|D) = P(A and D) ÷ P(D). Divide your answer to part (a) into P(A)P(D|A).', answerTex: ratTex(pAgB) },
        ],
        solutionGraph: { type: 'tree', aria: 'Tree diagram for the two-stage component problem', nodes: [{ id: 'root', label: 'Start', x: 60, y: 180, cls: 1 }, { id: 'A', label: 'A', x: 220, y: 100, cls: 2 }, { id: 'B', label: 'B', x: 220, y: 260, cls: 2 }, { id: 'AD', label: 'D', x: 400, y: 60, cls: 3 }, { id: 'AG', label: 'G', x: 400, y: 140, cls: 3 }, { id: 'BD', label: 'D', x: 400, y: 220, cls: 3 }, { id: 'BG', label: 'G', x: 400, y: 300, cls: 3 }], edges: [{ from: 'root', to: 'A', label: ratTex(a) }, { from: 'root', to: 'B', label: ratTex(ratAdd(rat(1), ratNeg(a))) }, { from: 'A', to: 'AD', label: ratTex(B1) }, { from: 'A', to: 'AG', label: ratTex(ratAdd(rat(1), ratNeg(B1))) }, { from: 'B', to: 'BD', label: ratTex(B2) }, { from: 'B', to: 'BG', label: ratTex(ratAdd(rat(1), ratNeg(B2))) }] },
        steps: [
          step('Use the law of total probability', 'P(D) = P(A)P(D \\mid A) + P(B)P(D \\mid B) = ' + ratTex(a) + '\\times' + ratTex(B1) + ' + ' + ratTex(ratAdd(rat(1), ratNeg(a))) + '\\times' + ratTex(B2) + ' = ' + ratTex(pB)),
          step('Use Bayes\' formula', 'P(A \\mid D) = \\frac{P(A \\cap D)}{P(D)} = \\frac{' + ratTex(ratMul(a, B1)) + '}{' + ratTex(pB) + '} = ' + ratTex(pAgB)),
        ],
      });
    }
    // challenge level, two branches
    if (r() < 0.5) {
      // three draws without replacement
      const red = int(r, 5, 9), blue = int(r, 4, 8), n = red + blue;
      const p2 = rat(nCr(red, 2) * blue, nCr(n, 3)), p3 = rat(nCr(red, 3), nCr(n, 3));
      const pThird = rat(red - 2, n - 2);
      return mk({
        prompt: 'A bag contains ' + red + ' red and ' + blue + ' blue counters. Three counters are taken at random without replacement. (a) Find the probability that exactly two are red. (b) Find the probability that at least two are red. (c) Given that the first two counters were red, find the probability that the third is red.',
        tex: '', answerTex: '(a) ' + ratTex(p2) + ', \\quad (b) ' + ratTex(ratAdd(p2, p3)) + ', \\quad (c) ' + ratTex(pThird), difficulty: 3, calc: false,
        parts: [
          { hint: 'Choose 2 red from ' + red + ' and 1 blue from ' + blue + ', then divide by the number of ways to choose any 3 from ' + n + '.', answerTex: ratTex(p2) },
          { hint: 'At least two red means exactly 2 red or exactly 3 red. Add the two probabilities.', answerTex: ratTex(ratAdd(p2, p3)) },
          { hint: 'Two red counters have been removed, so count what is left in the bag.', answerTex: ratTex(pThird) },
        ],
        steps: [
          step('Count ways to choose 2 red from ' + red + ' and 1 blue from ' + blue, 'n(\\text{exactly 2 red}) = \\binom{' + red + '}{2}\\binom{' + blue + '}{1} = ' + (nCr(red, 2) * blue) + ', \\quad \\text{total} = \\binom{' + n + '}{3} = ' + nCr(n, 3)),
          step('Probability of exactly two red', 'P = \\frac{' + (nCr(red, 2) * blue) + '}{' + nCr(n, 3) + '} = ' + ratTex(p2)),
          step('Add the probability of three red', 'P(\\text{at least 2 red}) = ' + ratTex(p2) + ' + \\frac{\\binom{' + red + '}{3}}{\\binom{' + n + '}{3}} = ' + ratTex(ratAdd(p2, p3))),
          step('Condition on the first two being red', '\\text{Two red counters have gone, leaving } ' + (red - 2) + ' \\text{ red out of } ' + (n - 2) + '\\text{, so } P = ' + ratTex(pThird)),
        ],
      });
    }
    // two factories with different defect rates, bayes then a critique
    const pA = pick(r, [0.4, 0.45, 0.55, 0.6]), dA = pick(r, [0.02, 0.03, 0.04]), dB = pick(r, [0.05, 0.06, 0.08]);
    const pB = 1 - pA, pD = pA * dA + pB * dB, pAgD = pA * dA / pD, pBgD = pB * dB / pD;
    const aWins = pAgD > pBgD, aPct = sf3(pAgD * 100), bPct = sf3(pBgD * 100);
    const sharePlain = (aWins ? 'Factory A' : 'Factory B') + ' produces the larger share (' + (aWins ? aPct + '% vs ' + bPct : bPct + '% vs ' + aPct) + '%)';
    return mk({
      prompt: 'Factory A supplies ' + fmt(pA * 100, 0) + '% of a company\'s components and factory B supplies the rest. ' + fmt(dA * 100, 1) + '% of A\'s components are faulty, compared with ' + fmt(dB * 100, 1) + '% of B\'s. A component is chosen at random from the combined supply. (a) Find the probability that it is faulty. (b) Given that it is faulty, find the probability that it came from factory A. (c) Which factory supplies the larger share of the faulty components? Give a reason.',
      tex: '', answerTex: 'P(F) = ' + sig(pD, 4) + ', \\quad P(A \\mid F) = ' + sf3(pAgD) + '; \\quad ' + txt(sharePlain), difficulty: 3, calc: true,
      parts: [
        { hint: 'Use the law of total probability: P(F) = P(A)P(F|A) + P(B)P(F|B). Convert each percentage to a decimal first.', answerTex: 'P(F) = ' + sig(pD, 4) },
        { hint: 'Use Bayes\' formula: P(A|F) = P(A and F) ÷ P(F).', answerTex: 'P(A \\text{ given } F) = ' + sf3(pAgD) },
        { hint: 'Compare the share of faulty components from each factory, P(A|F) and P(B|F) = 1 − P(A|F).', answerTex: txt(sharePlain) },
      ],
      steps: [
        step('Use the law of total probability', 'P(F) = (' + fmt(pA, 3) + ')(' + fmt(dA, 3) + ') + (' + fmt(pB, 3) + ')(' + fmt(dB, 3) + ') = ' + sig(pD, 4)),
        step('Use Bayes\' formula', 'P(A \\mid F) = \\frac{' + fmt(pA * dA, 4) + '}{' + fmt(pD, 4) + '} = ' + sf3(pAgD)),
        step('Find the share from B as a check', 'P(B \\mid F) = \\frac{' + fmt(pB * dB, 4) + '}{' + fmt(pD, 4) + '} = ' + sf3(pBgD)),
        step('Compare the shares of faulty components', txt(sharePlain + ', so target ' + (aWins ? 'A' : 'B') + '.')),
      ],
    });
  },
});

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
    // warm up, find the missing probability k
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
        hint: 'The probabilities in the table must add to 1. Add the three known probabilities and subtract the total from 1 to find $k$.',
        steps: [
          step('The probabilities must add to 1', pTex.join(' + ') + ' = 1'),
          step('Sum the known probabilities', others ? ratTex(others) : '0'),
          step('Subtract from 1', 'k = 1 - ' + (others ? ratTex(others) : '0') + ' = ' + ratTex(ans)),
        ],
      });
    }
    // challenge, recover k from e(x) then find var(x)
    if (level === 3) {
      const u = pick(r, [1, 2]);
      const pTex = P.map((p, i) => i === u ? 'k' : ratTex(p));
      const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + pTex.join(' & ');
      const muS = ratTex(mu);
      const e2Terms = [1, 2, 3].map(i => ratMul(P[i], rat(i * i)));
      const e2S = ratAdd(ratAdd(e2Terms[0], e2Terms[1]), e2Terms[2]);
      const knownInE = [1, 2, 3].reduce((acc, i) => i === u ? acc : ratAdd(acc, ratMul(P[i], rat(i))), rat(0));
      return mk({
        prompt: 'The random variable $X$ has the probability distribution shown, where $k$ is a constant. Given that $E(X) = ' + muS + '$, find the value of $k$ and the value of $\\operatorname{Var}(X)$.',
        tex: '\\begin{array}{c|cccc} ' + row + ' \\end{array}',
        answerTex: 'k = ' + ratTex(P[u]) + ', \\qquad \\operatorname{Var}(X) = ' + ratTex(vr), difficulty: 3, calc: false,
        hint: 'Write $E(X) = \\sum xP(X=x)$ with $k$ in the $x = ' + u + '$ column, set it equal to ' + muS + ' and solve for $k$. Then find $E(X^{2})$ and use $\\operatorname{Var}(X) = E(X^{2}) - [E(X)]^{2}$.',
        steps: [
          step('Write E(X) in terms of k', 'E(X) = ' + (knownInE ? ratTex(knownInE) : '0') + ' + ' + u + 'k = ' + muS),
          step('Solve for k', u + 'k = ' + ratTex(ratAdd(mu, ratNeg(knownInE))) + ' \\;\\Rightarrow\\; k = ' + ratTex(P[u])),
          step('Find E(X²) using the value of k', 'E(X^{2}) = ' + ratTex(e2S)),
          step('Use Var(X) = E(X²) − [E(X)]²', '\\operatorname{Var}(X) = ' + ratTex(e2S) + ' - \\left(' + muS + '\\right)^{2} = ' + ratTex(vr)),
        ],
      });
    }
    // standard, find e(x) and var(x)
    const row = 'x & 0 & 1 & 2 & 3 \\\\ \\hline P(X = x) & ' + P.map(p => ratTex(p)).join(' & ') + ' \\\\ \\hline xP(X=x) & 0 & ' + ratTex(P[1]) + ' & ' + ratTex(ratMul(P[2], rat(2))) + ' & ' + ratTex(ratMul(P[3], rat(3)));
    return mk({
      prompt: 'The random variable $X$ has the probability distribution shown. Find $E(X)$ and $\\operatorname{Var}(X)$.',
      tex: '\\begin{array}{c|cccc} ' + row + ' \\\\ \\end{array}', answerTex: 'E(X) = ' + ratTex(mu) + ', \\qquad \\operatorname{Var}(X) = ' + ratTex(vr), difficulty: 2, calc: false,
      hint: 'Multiply each value of $x$ by its probability and add to get $E(X)$. Repeat with $x^{2}P(X=x)$ for $E(X^{2})$, then use $\\operatorname{Var}(X) = E(X^{2}) - [E(X)]^{2}$.',
      steps: [
        step('Check the probabilities add to 1', P.map(p => ratTex(p)).join(' + ') + ' = 1 \\;\\checkmark'),
        step('Expected value E(X) = Σ x P(X = x)', 'E(X) = 0 + 1\\left(' + ratTex(P[1]) + '\\right) + 2\\left(' + ratTex(P[2]) + '\\right) + 3\\left(' + ratTex(P[3]) + '\\right) = ' + ratTex(mu)),
        step('Find E(X²)', 'E(X^{2}) = 1^{2}\\left(' + ratTex(P[1]) + '\\right) + 2^{2}\\left(' + ratTex(P[2]) + '\\right) + 3^{2}\\left(' + ratTex(P[3]) + '\\right) = ' + ratTex(e2)),
        step('Use Var(X) = E(X²) − [E(X)]²', '\\operatorname{Var}(X) = ' + ratTex(e2) + ' - \\left(' + ratTex(mu) + '\\right)^{2} = ' + ratTex(vr)),
      ],
    });
  },
});
topic({
  id: 'binomial-distribution', area: 'stats', group: 'Distributions', order: 20,
  name: 'Binomial distribution', blurb: 'Calculate binomial probabilities, means and variances.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), n = int(r, 5, 10), p = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]);
    // warm up, mean and variance
    if (level === 1) {
      const mean = n * p, vr = n * p * (1 - p);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Write down the mean and the variance of $X$.',
        tex: '', answerTex: 'E(X) = ' + fmt(mean, 3) + ', \\qquad \\operatorname{Var}(X) = ' + fmt(vr, 3), difficulty: 1, calc: false,
        hint: 'For $X \\sim \\mathrm{B}(n, p)$ the mean is $np$ and the variance is $np(1-p)$. Use $n = ' + n + '$ and $p = ' + p + '$.',
        steps: [
          step('For X ~ B(n, p), the mean is np', 'E(X) = np = ' + n + ' \\times ' + p + ' = ' + fmt(mean, 3)),
          step('The variance is np(1 − p)', '\\operatorname{Var}(X) = np(1 - p) = ' + n + ' \\times ' + p + ' \\times ' + fmt(1 - p, 2) + ' = ' + fmt(vr, 3)),
        ],
      });
    }
    // challenge, smallest sample size so p(at least one) beats t
    if (level === 3) {
      const p0 = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), T = pick(r, [0.9, 0.95, 0.99]);
      let m = 1; while (1 - Math.pow(1 - p0, m) <= T + 1e-12 && m < 500) m++;
      const rhs = Math.log(1 - T), lhs = Math.log(1 - p0), ratio = rhs / lhs;
      const rhsS = fixed(rhs, 4), lhsS = fixed(lhs, 4), ratioS = fixed(ratio, 4);
      return mk({
        prompt: 'In a large population, a proportion $' + p0 + '$ of people have a certain characteristic. A random sample of $n$ people is taken. The probability that at least one person in the sample has the characteristic is greater than $' + T + '$. Find the smallest possible value of $n$.',
        tex: '', answerTex: 'n = ' + m, difficulty: 3,
        hint: 'Use the complement: $P(\\text{at least one}) = 1 - (' + fmt(1 - p0, 2) + ')^{n}$. Set this greater than ' + T + ', take logarithms of both sides and remember the inequality reverses because $\\ln(' + fmt(1 - p0, 2) + ') < 0$. Then round up to a whole number of people.',
        steps: [
          step('Use the complement', 'P(\\text{at least one}) = 1 - P(\\text{none})'),
          step('The probability that none has the characteristic is (1 − p)ⁿ', 'P(\\text{none}) = (' + fmt(1 - p0, 2) + ')^{n}'),
          step('Form the inequality', '1 - (' + fmt(1 - p0, 2) + ')^{n} > ' + T + ' \\;\\Rightarrow\\; (' + fmt(1 - p0, 2) + ')^{n} < ' + fmt(1 - T, 2)),
          step('Take logarithms (ln of a number below 1 is negative, so reverse the inequality)', 'n \\ln(' + fmt(1 - p0, 2) + ') < \\ln(' + fmt(1 - T, 2) + ') \\;\\Rightarrow\\; n > \\frac{' + rhsS + '}{' + lhsS + '} = ' + ratioS),
          step('n must be a whole number, so round up', 'n = ' + m),
        ],
      });
    }
    // standard, p(x = k) or a cumulative probability
    const kind = wpick(r, [['prob', 3], ['cum', 3]]);
    if (kind === 'cum') {
      const upper = r() < 0.5;
      let k = 0, prob = 0;
      do { k = int(r, 0, n); prob = upper ? binomCdf(n, p, k) : 1 - binomCdf(n, p, k - 1); } while (prob < 0.05 || prob > 0.95);
      const ansS = sf3(prob);
      const comp = upper ? 'P(X \\le ' + k + ')' : 'P(X \\ge ' + k + ')';
      const sumExpr = upper ? '\\sum_{r=0}^{' + k + '}' : '\\sum_{r=' + k + '}^{' + n + '}';
      const terms = [];
      if (upper) { for (let i = 0; i <= k; i++) terms.push(fmt(binomPmf(n, p, i), 6)); }
      else { for (let i = k; i <= n; i++) terms.push(fmt(binomPmf(n, p, i), 6)); }
      const termText = terms.join(' + ');
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Find $' + comp + '$. Give your answer to 3 significant figures.',
        tex: '', answerTex: comp + ' \\approx ' + ansS, difficulty: 2,
        hint: 'Use the binomial formula $P(X = r) = \\binom{' + n + '}{r}(' + p + ')^{r}(' + fmt(1 - p, 2) + ')^{' + n + '-r}$ and add the probabilities for ' + (upper ? 'r = 0 up to ' + k : 'r = ' + k + ' up to ' + n) + '. You can also use the complement if that has fewer terms.',
        steps: [
          step('Use the binomial probability formula for each value of r', 'P(X = r) = \\binom{' + n + '}{r}(' + p + ')^{r}(' + fmt(1 - p, 2) + ')^{' + n + '-r}'),
          step('Write the required probability as a sum', comp + ' = ' + sumExpr + ' \\binom{' + n + '}{r}(' + p + ')^{r}(' + fmt(1 - p, 2) + ')^{' + n + '-r}'),
          step('Evaluate the probabilities and add', comp + ' = ' + termText + ' \\approx ' + ansS),
        ],
      });
    }
    const k = int(r, 1, n - 1), C = nCr(n, k), prob = binomPmf(n, p, k), ansS = sf3(prob);
    return mk({
      prompt: 'The random variable $X \\sim \\mathrm{B}(' + n + ', ' + p + ')$. Find $P(X = ' + k + ')$. Give your answer to 3 significant figures.',
      tex: '', answerTex: 'P(X = ' + k + ') \\approx ' + ansS, difficulty: 2,
      hint: 'Substitute $n = ' + n + '$, $p = ' + p + '$ and $k = ' + k + '$ into $P(X = k) = \\binom{n}{k}p^{k}(1-p)^{n-k}$. Work out the binomial coefficient and both powers carefully.',
      steps: [
        step('Use the binomial probability formula', 'P(X = k) = \\binom{n}{k}p^{k}(1 - p)^{n - k}'),
        step('Substitute n = ' + n + ', p = ' + p + ', k = ' + k, 'P(X = ' + k + ') = \\binom{' + n + '}{' + k + '}(' + p + ')^{' + k + '}(' + fmt(1 - p, 2) + ')^{' + (n - k) + '}'),
        step('Evaluate', '= ' + C + ' \\times ' + plainDec(Math.pow(p, k), 10) + ' \\times ' + plainDec(Math.pow(1 - p, n - k), 10) + ' \\approx ' + ansS),
      ],
    });
  },
});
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
    // warm up, standardise a single value
    if (level === 1) {
      const z = pick(r, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), a = mu + z * sd;
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find the standardised value (z-score) of $x = ' + fmt(a, 2) + '$.',
        tex: '', answerTex: 'z = ' + z, difficulty: 1, calc: false,
        hint: 'Standardise using $z = \\frac{x - \\mu}{\\sigma}$ with $\\mu = ' + mu + '$ and $\\sigma = ' + sd + '$. Note that the variance is ' + sigma2 + ', so take its square root to get $\\sigma$.',
        steps: [
          step('Standardise using z = (x − μ) / σ', 'z = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '}'),
          step('Evaluate', 'z = ' + z),
        ],
      });
    }
    // challenge, find mu and sigma from two given probabilities
    if (level === 3) {
      const pairs = [[0.05, 0.9, -1.645, 1.282], [0.1, 0.9, -1.282, 1.282], [0.1, 0.8, -1.282, 0.842], [0.25, 0.75, -0.674, 0.674]];
      const pr = pick(r, pairs), p1 = pr[0], p2 = pr[1], z1 = pr[2], z2 = pr[3];
      const aR = Number((mu + z1 * sd).toFixed(1)), bR = Number((mu + z2 * sd).toFixed(1));
      const sdAns = (bR - aR) / (z2 - z1), muAns = aR - z1 * sdAns;
      const muS = sf3(muAns), sdS = sf3(sdAns);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(\\mu, \\sigma^{2})$. It is given that $P(X < ' + aR + ') = ' + p1 + '$ and $P(X < ' + bR + ') = ' + p2 + '$. You may use $z = ' + z1 + '$ when $\\Phi(z) = ' + p1 + '$, and $z = ' + z2 + '$ when $\\Phi(z) = ' + p2 + '$. Find the values of $\\mu$ and $\\sigma$, giving each to 3 significant figures.',
        tex: '', answerTex: '\\mu = ' + muS + ', \\qquad \\sigma = ' + sdS, difficulty: 3,
        hint: 'Write each probability as an equation: $' + aR + ' = \\mu + (' + z1 + ')\\sigma$ and $' + bR + ' = \\mu + (' + z2 + ')\\sigma$. Subtract the first equation from the second to eliminate $\\mu$, solve for $\\sigma$, then substitute back to find $\\mu$.',
        steps: [
          step('Standardise the first probability', '\\frac{' + aR + ' - \\mu}{\\sigma} = ' + z1 + ' \\;\\Rightarrow\\; ' + aR + ' = \\mu ' + (z1 < 0 ? '- ' + (-z1) + '\\sigma' : '+ ' + z1 + '\\sigma')),
          step('Standardise the second probability', '\\frac{' + bR + ' - \\mu}{\\sigma} = ' + z2 + ' \\;\\Rightarrow\\; ' + bR + ' = \\mu + ' + z2 + '\\sigma'),
          step('Subtract to eliminate μ', bR + ' - ' + aR + ' = (' + z2 + ' - (' + z1 + '))\\sigma \\;\\Rightarrow\\; ' + fmt(bR - aR, 2) + ' = ' + fmt(z2 - z1, 3) + '\\sigma'),
          step('Solve for σ', '\\sigma = \\frac{' + fmt(bR - aR, 2) + '}{' + fmt(z2 - z1, 3) + '} = ' + sdS + ' \\; (3 \\text{ s.f.})'),
          step('Substitute back to find μ', '\\mu \\approx ' + aR + ' - (' + z1 + ')(' + fmt(sdAns, 4) + ') = ' + muS + ' \\; (3 \\text{ s.f.})'),
        ],
      });
    }
    // standard, less than, between or inverse normal
    const kind = wpick(r, [['less', 2], ['between', 2], ['inverse', 1]]);
    if (kind === 'less') {
      const z = pick(r, [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), a = mu + z * sd, prob = normCdf(z), probS = sf3(prob);
      const sym = z < 0 ? [step('Use the symmetry of the normal curve', '\\Phi(-' + (-z) + ') = 1 - \\Phi(' + (-z) + ') = 1 - ' + fixed(normCdf(-z), 4) + ' = ' + fixed(prob, 4))] : [step('Read the cumulative probability', '\\Phi(' + z + ') = ' + fixed(prob, 4))];
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find $P(X < ' + fmt(a, 2) + ')$. Give your answer to 3 significant figures.',
        tex: '', answerTex: 'P(X < ' + fmt(a, 2) + ') \\approx ' + probS, difficulty: 2,
        hint: 'Standardise with $z = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '}$, then find $P(Z < ' + z + ') = \\Phi(' + z + ')$ from the normal table. If $z$ is negative, use $\\Phi(-k) = 1 - \\Phi(k)$.',
        steps: [
          step('Standardise: Z = (X − μ)/σ', 'z = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '} = ' + z),
          step('', '\\text{So } P(X < ' + fmt(a, 2) + ') = P(Z < ' + z + ') = \\Phi(' + z + ')'),
          ...sym,
          step('Answer to 3 significant figures', 'P(X < ' + fmt(a, 2) + ') \\approx ' + probS),
        ],
        solutionGraph: makeGraph(base.xmin, a),
      });
    }
    if (kind === 'between') {
      const k1 = pick(r, [0.5, 1, 1.5, 2]), k2 = pick(r, [0.5, 1, 1.5, 2]), a = mu - k1 * sd, b = mu + k2 * sd;
      const prob = normCdf(k2) - normCdf(-k1), probS = sf3(prob);
      return mk({
        prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. Find $P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ')$. Give your answer to 3 significant figures.',
        tex: '', answerTex: 'P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ') \\approx ' + probS, difficulty: 2,
        hint: 'Standardise both limits to get $z_1 = ' + (-k1) + '$ and $z_2 = ' + k2 + '$. Then the probability is $\\Phi(' + k2 + ') - \\Phi(' + (-k1) + ')$, using $\\Phi(-k) = 1 - \\Phi(k)$ for the negative limit.',
        steps: [
          step('Standardise both limits', 'z_1 = \\frac{' + fmt(a, 2) + ' - ' + mu + '}{' + sd + '} = ' + (-k1) + ', \\qquad z_2 = \\frac{' + fmt(b, 2) + ' - ' + mu + '}{' + sd + '} = ' + k2),
          step('Write as a difference of cumulative probabilities', 'P(' + (-k1) + ' < Z < ' + k2 + ') = \\Phi(' + k2 + ') - \\Phi(' + (-k1) + ')'),
          step('Use Φ(−k) = 1 − Φ(k)', '= \\Phi(' + k2 + ') - \\left[1 - \\Phi(' + k1 + ')\\right] = ' + fixed(normCdf(k2), 4) + ' + ' + fixed(normCdf(k1), 4) + ' - 1'),
          step('Evaluate to 3 significant figures', 'P(' + fmt(a, 2) + ' < X < ' + fmt(b, 2) + ') \\approx ' + probS),
        ],
        solutionGraph: makeGraph(a, b),
      });
    }
    const inv = pick(r, [[1.645, 0.95], [1.96, 0.975], [2.326, 0.99], [1.282, 0.9]]), z = inv[0], a = mu + z * sd, aS = sf3(a);
    return mk({
      prompt: 'The random variable $X \\sim \\mathrm{N}(' + mu + ', ' + sigma2 + ')$. It is given that $P(Z < ' + z + ') = ' + inv[1] + '$ for a standard normal variable $Z$. Find the value of $a$ such that $P(X < a) = ' + inv[1] + '$. Give your answer to 3 significant figures.',
      tex: '', answerTex: 'a = ' + aS, difficulty: 2,
      hint: 'The value $x = a$ corresponds to the given z-score, so $\\frac{a - ' + mu + '}{' + sd + '} = ' + z + '$. Rearrange to make $a$ the subject: $a = \\mu + z\\sigma$.',
      steps: [
        step('Standardise', 'P(X < a) = P\\left(Z < \\frac{a - ' + mu + '}{' + sd + '}\\right) = ' + inv[1]),
        step('Compare with the given probability', '\\frac{a - ' + mu + '}{' + sd + '} = ' + z),
        step('Solve for a', 'a = ' + mu + ' + ' + z + ' \\times ' + sd + ' = ' + aS + ' \\quad (3 \\text{ s.f.})'),
      ],
      solutionGraph: makeGraph(base.xmin, a),
    });
  },
});
topic({
  id: 'hypothesis-testing', area: 'stats', group: 'Hypothesis testing', order: 10,
  name: 'Hypothesis testing', blurb: 'Carry out a one-tailed binomial hypothesis test.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), n = pick(r, [12, 15, 18, 20, 24]), p0 = 1 / 6, alpha = 0.05;
    let c = 1; while (c <= n && supTail(n, p0, c) > alpha) c++;
    const tailC = supTail(n, p0, c), tailPrev = supTail(n, p0, c - 1);
    const reject = r() < 0.5;
    // warm up, state the conclusion from a given critical region
    if (level === 1) {
      const xobs = reject ? Math.min(n, c + int(r, 0, 2)) : Math.max(0, c - 1 - int(r, 0, Math.min(3, c - 1)));
      const decision = reject ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
      const concl = reject ? 'There is sufficient evidence that the die is biased towards six.' : 'There is insufficient evidence that the die is biased towards six.';
      return mk({
        prompt: 'A die is rolled ' + n + ' times and a six appears ' + xobs + ' times. To test whether the die is biased towards six at the 5% significance level, the critical region is $X \\ge ' + c + '$, where $X$ is the number of sixes. State the conclusion of the test.',
        tex: '', answerTex: decision + '; \\quad \\text{' + concl + '}', difficulty: 1, calc: false,
        hint: 'Compare the observed number of sixes, ' + xobs + ', with the critical region $X \\ge ' + c + '$. If the observed value is in the critical region, reject $H_0$; otherwise do not reject $H_0$. Write the conclusion in the context of the die.',
        steps: [
          step('State the hypotheses', 'H_0: p = \\frac{1}{6}, \\qquad H_1: p > \\frac{1}{6}'),
          step('Compare the observed value with the critical region', 'X \\ge ' + c + ', \\quad x = ' + xobs + ' \\;\\Rightarrow\\; ' + decision),
          step('Conclusion in context', txt(concl)),
        ],
      });
    }
    // standard, find the critical region
    if (level === 2) {
      const nn = pick(r, [12, 15, 18, 20]);
      let cc = 1; while (cc <= nn && supTail(nn, p0, cc) > alpha) cc++;
      const tc = supTail(nn, p0, cc), tp = supTail(nn, p0, cc - 1);
      return mk({
        prompt: 'A die is rolled ' + nn + ' times. To test at the 5% significance level whether the die is biased towards six, the number of sixes $X$ is modelled by $X \\sim \\mathrm{B}\\left(' + nn + ', \\frac{1}{6}\\right)$ under $H_0$. Find the critical region for this one-tailed test.',
        tex: '', answerTex: 'X \\ge ' + cc, difficulty: 2,
        hint: 'Under $H_0$, $X \\sim \\mathrm{B}\\left(' + nn + ', \\frac{1}{6}\\right)$ and the test is one-tailed ($H_1: p > \\frac{1}{6}$). Find the smallest value $c$ such that $P(X \\ge c) \\le 0.05$. The critical region is $X \\ge c$.',
        steps: [
          step('State the hypotheses', 'H_0: p = \\frac{1}{6}, \\qquad H_1: p > \\frac{1}{6}'),
          step('The test is one-tailed, so find the smallest c with P(X ≥ c) ≤ 0.05', 'P(X \\ge ' + cc + ') = ' + fixed(tc, 4) + ' \\le 0.05, \\quad P(X \\ge ' + (cc - 1) + ') = ' + fixed(tp, 4) + ' > 0.05'),
          step('Write the critical region', 'X \\ge ' + cc),
        ],
      });
    }
    // challenge, carry out the full test
    let xobs;
    if (reject) xobs = Math.min(n, c + int(r, 0, 2)); else xobs = Math.max(0, c - 1 - int(r, 0, Math.min(3, c - 1)));
    const decision = reject ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
    const concl = reject ? 'There is sufficient evidence that the die is biased towards six.' : 'There is insufficient evidence that the die is biased towards six.';
    return mk({
      prompt: 'A die is rolled ' + n + ' times and a six appears ' + xobs + ' times. A student claims the die is biased towards six. Test this claim at the 5% significance level.',
      tex: '', answerTex: 'X \\ge ' + c + '; \\quad x = ' + xobs + ' \\Rightarrow ' + decision, difficulty: 3,
      hint: 'Let $X$ be the number of sixes, so under $H_0$, $X \\sim \\mathrm{B}\\left(' + n + ', \\frac{1}{6}\\right)$. Find the smallest $c$ with $P(X \\ge c) \\le 0.05$ to get the critical region, then compare $x = ' + xobs + '$ with it and state the conclusion in context.',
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
topic({
  id: 'correlation-hypothesis', area: 'stats', group: 'Hypothesis testing', order: 20,
  name: 'Correlation hypothesis testing', blurb: 'Calculate the product moment correlation coefficient and carry out a hypothesis test for correlation.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // warm up, calculate r from sxx, syy and sxy
    if (level === 1) {
      const Sxx = pick(r, [24, 30, 36, 40, 48, 60, 80]), Syy = pick(r, [20, 28, 32, 45, 50, 72, 90]);
      const sign = pick(r, [1, 1, -1]), mag = pick(r, [0.55, 0.7, 0.85, 0.92, 0.98]);
      const SxyS = Math.round(sign * mag * Math.sqrt(Sxx * Syy) * 10) / 10;
      const rval = SxyS / Math.sqrt(Sxx * Syy);
      return mk({
        prompt: 'For a sample of paired data, $S_{xx} = ' + Sxx + '$, $S_{yy} = ' + Syy + '$ and $S_{xy} = ' + SxyS + '$. Find Pearson\'s product moment correlation coefficient $r$, to 3 significant figures.',
        tex: 'S_{xx} = ' + Sxx + ', \\qquad S_{yy} = ' + Syy + ', \\qquad S_{xy} = ' + SxyS,
        answerTex: 'r = ' + sf3(rval), difficulty: 1,
        hint: 'Substitute $S_{xx} = ' + Sxx + '$, $S_{yy} = ' + Syy + '$ and $S_{xy} = ' + SxyS + '$ into $r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}$. Check the sign matches the sign of $S_{xy}$.',
        steps: [
          step('Use the formula for r', 'r = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}'),
          step('Substitute and evaluate', 'r = \\frac{' + SxyS + '}{\\sqrt{' + Sxx + ' \\times ' + Syy + '}} = ' + sf3(rval)),
        ],
      });
    }
    const cvOne = { 8: 0.6215, 9: 0.5822, 10: 0.5494, 11: 0.5214, 12: 0.4973 };
    const cvTwo = { 8: 0.7067, 9: 0.6664, 10: 0.6319, 11: 0.6021, 12: 0.5760 };
    // standard, test a given value of r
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
      const rS = sf3(rval), isRej = kind === 'two' ? Math.abs(rval) > cv : kind === 'positive' ? rval > cv : rval < -cv;
      const phrase = kind === 'two' ? 'whether the correlation between the two variables is non-zero' : 'whether there is a ' + kind + ' correlation between the two variables';
      const cvLine = kind === 'two' ? 'The critical value for a two-tailed test at the 5% significance level is $\\pm ' + cvS + '$.' : 'The critical value for a one-tailed test at the 5% significance level is $' + cvS + '$.';
      const hyp = kind === 'positive' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho > 0' : kind === 'negative' ? 'H_0: \\rho = 0, \\qquad H_1: \\rho < 0' : 'H_0: \\rho = 0, \\qquad H_1: \\rho \\ne 0';
      const crit = kind === 'positive' ? 'r > ' + cvS : kind === 'negative' ? 'r < -' + cvS : '|r| > ' + cvS;
      const compare = kind === 'positive' ? 'r = ' + rS + (isRej ? ' > ' : ' < ') + cvS : kind === 'negative' ? 'r = ' + rS + (isRej ? ' < -' : ' > -') + cvS : '|r| = ' + sf3(Math.abs(rval)) + (isRej ? ' > ' : ' < ') + cvS;
      const decision = isRej ? '\\text{Reject } H_0' : '\\text{Do not reject } H_0';
      const corrWord = kind === 'two' ? 'a non-zero correlation' : 'a ' + kind + ' correlation';
      const conclusion = isRej
        ? 'There is sufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.'
        : 'There is insufficient evidence at the 5% level to conclude that there is ' + corrWord + ' between the two variables.';
      return mk({
        prompt: 'A sample of ' + n + ' pairs of data gives Pearson\'s product moment correlation coefficient $r = ' + rS + '$. Test at the 5% significance level ' + phrase + '. ' + cvLine,
        tex: 'n = ' + n + ', \\qquad r = ' + rS, answerTex: 'r = ' + rS + '; \\quad ' + decision, difficulty: 2, calc: false,
        hint: 'State $H_0: \\rho = 0$ and the correct one- or two-tailed $H_1$. Compare $r = ' + rS + '$ with the given critical value' + (kind === 'two' ? ' (compare $|r|$ with ' + cvS + ')' : '') + ', then write the conclusion in context.',
        steps: [
          step('State the hypotheses', hyp),
          step('The critical region is', crit),
          step('Compare the test statistic with the critical region', compare + ' \\;\\Rightarrow\\; ' + decision),
          step('Conclusion in context', txt(conclusion)),
        ],
      });
    }
    // challenge, calculate r from summary stats and carry out the test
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
    const rS = sf3(rval), rAbs = sf3(Math.abs(rval));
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
      hint: 'First work out $S_{xx}$, $S_{yy}$ and $S_{xy}$ from the summary statistics, then use $r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}}$. State the hypotheses, compare with the critical value' + (kind === 'two' ? ' (using $|r|$ for a two-tailed test)' : '') + ', then conclude in context.',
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
topic({
  id: 'sampling-methods', area: 'stats', group: 'Data & sampling', order: 40,
  name: 'Sampling methods', blurb: 'Name sampling methods and describe their strengths and weaknesses.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // warm up, name the sampling method
    if (level === 1) {
      const pool = [
        { prompt: 'A researcher divides the population into groups (for example, year groups) and takes a random sample from each group, in proportion to the size of the group. Name this sampling method.', hint: 'Look for the three features: the population is split into groups (strata), a random sample is taken from every group, and the sample sizes match the group sizes.', answerTex: '\\text{Stratified sampling}', steps: ['The population is split into strata.', 'A random sample is taken from every stratum.', 'The sample sizes match the proportions in the population.'] },
        { prompt: 'A researcher chooses a random starting point on a list and then selects every 10th name. Name this sampling method.', hint: 'The sample has a random starting point followed by a fixed interval (every 10th name). Name the method that uses a regular interval after a random start.', answerTex: '\\text{Systematic sampling}', steps: ['Choose a random starting point.', 'Select every kth member of the ordered list.', 'Here k = 10.'] },
        { prompt: 'A researcher selects the people who are easiest to reach, for example shoppers outside a supermarket. Name this sampling method.', hint: 'The people are chosen only because they are easy to reach, with no random selection.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the members are easy to reach.', 'This method is quick but is likely to be biased.'] },
        { prompt: 'A sample is built to match the proportions of known groups in the population, but the members of each group are chosen non-randomly. Name this sampling method.', hint: 'The sample matches known group proportions, but the members inside each group are chosen non-randomly. Name the method that uses fixed group targets.', answerTex: '\\text{Quota sampling}', steps: ['The population is divided into groups with a fixed quota for each group.', 'The interviewer chooses members within each quota.', 'It is not a random method.'] },
        { prompt: 'Each member of the population has an equal chance of being selected, and the sample is chosen using random numbers. Name this sampling method.', hint: 'Every member has an equal chance of being chosen, and the sample is picked using random numbers.', answerTex: '\\text{Simple random sampling}', steps: ['Give every member of the population a unique number.', 'Use a random number generator to choose the sample.', 'Every member has an equal chance of selection.'] },
        { prompt: 'A researcher asks the first 20 students who arrive at a library to complete a survey. Name this sampling method.', hint: 'The first 20 students to arrive are the easiest people to reach. No random selection is used.', answerTex: '\\text{Opportunity (convenience) sampling}', steps: ['The sample is chosen because the students are easy to reach.', 'It is quick, but students who arrive early may not represent all students.'] },
      ];
      const it = pick(r, pool);
      return mk({ prompt: it.prompt, hint: it.hint, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 1, calc: false });
    }
    // standard, an advantage or disadvantage of a method
    if (level === 2) {
      const pool = [
        { prompt: 'Give one disadvantage of a systematic sample.', hint: 'Think about what happens if the ordered list has a repeating pattern that matches the sampling interval.', answerTex: '\\text{A repeating pattern in the list can bias the sample.}', steps: ['If the list is ordered in a way that repeats with the same period as the sampling interval,', 'the sample may over-represent or miss a particular group.'] },
        { prompt: 'Give one advantage of a stratified sample over a simple random sample.', hint: 'Think about representation: every stratum appears in the sample in proportion to its size.', answerTex: '\\text{It guarantees that every group is represented in proportion.}', steps: ['The population is split into strata.', 'A random sample is taken from each stratum in proportion to its size.', 'This can give more representative results than a simple random sample.'] },
        { prompt: 'Give one disadvantage of opportunity sampling.', hint: 'Think about who is included and who is missed when the sample is the people who are easiest to reach.', answerTex: '\\text{The sample may be biased and is unlikely to be representative.}', steps: ['Opportunity sampling chooses the people who are easiest to reach.', 'The sample may over-represent some groups and miss others.', 'Results may not generalise to the whole population.'] },
        { prompt: 'Give one advantage of systematic sampling over simple random sampling.', hint: 'Compare the effort of numbering the whole population with the effort of taking every kth name after a random start.', answerTex: '\\text{It is quick and easy to carry out once the list is ordered.}', steps: ['Choose a random starting point and then every kth member.', 'This is faster than giving every member a random number.', 'The sample is spread evenly through the list.'] },
        { prompt: 'Give one disadvantage of a stratified sample.', hint: 'Think about what the researcher must know and do before any sampling can start.', answerTex: '\\text{The population must be divided into strata, which takes time and information that may not be available.}', steps: ['The researcher needs to know the size of each stratum in the population.', 'The population must be divided into groups before sampling.', 'This takes extra time and may not be possible.'] },
        { prompt: 'Give one advantage of a simple random sample.', hint: 'Think about equal chance of selection and freedom from researcher bias.', answerTex: '\\text{Every member has an equal chance of being selected, so it is free from researcher bias.}', steps: ['Every member of the population is given a unique number.', 'A random number generator selects the sample.', 'Every member has an equal chance of being chosen, which removes selection bias.'] },
      ];
      const it = pick(r, pool);
      return mk({ prompt: it.prompt, hint: it.hint, tex: '', answerTex: it.answerTex, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 2, calc: false });
    }
    // challenge, a scenario with a calculation or evaluation
    const pool = [
      {
        prompt: 'A college has 720 students on an alphabetical list. A systematic sample of 60 students is needed. (a) State the sampling interval. (b) Describe how the sample should be chosen.',
        answerTex: '\\text{interval } k = 12; \\text{ choose a random start from 1 to 12, then select every 12th name}',
        parts: [
          { hint: 'Divide the population size by the sample size.', answerTex: '\\text{interval } k = 12' },
          { hint: 'Describe a random start from 1 to 12, then taking every 12th name.', answerTex: '\\text{Choose a random start from 1 to 12, then select every 12th name}' },
        ],
        steps: ['Sampling interval = population size ÷ sample size = 720 ÷ 60 = 12.', 'Choose a random starting point from 1 to 12.', 'Select that student and then every 12th name on the list.', 'This gives 60 students spread evenly through the list.'],
      },
      {
        prompt: 'A school has 300 students in Year 1 and 500 students in Year 2. A stratified sample of 80 students is needed. (a) State how many Year 1 students should be in the sample. (b) Give one advantage of using a stratified sample here.',
        answerTex: '\\text{Year 1: } 30 \\text{ students; stratified sampling guarantees both year groups are represented in proportion}',
        parts: [
          { hint: 'Find the fraction of students in Year 1, then multiply by the sample size of 80.', answerTex: '\\text{Year 1} = 30' },
          { hint: 'Think about how a stratified sample is chosen: one random sample from each year group, in proportion.', answerTex: '\\text{Stratified sampling guarantees that both year groups are represented in proportion}' },
        ],
        steps: ['Total number of students = 300 + 500 = 800.', 'Proportion in Year 1 = 300 ÷ 800 = 0.375.', 'Number of Year 1 students = 0.375 × 80 = 30.', 'A stratified sample guarantees that both year groups are represented in the correct proportions.'],
      },
      {
        prompt: 'A researcher wants to find the average daily screen time of students at a college. They survey only students in the college canteen at lunchtime. (a) Name this sampling method. (b) Give one reason why the results may be biased.',
        answerTex: '\\text{Opportunity (convenience) sampling; students in the canteen at lunchtime may not represent all students}',
        parts: [
          { hint: 'The researcher asks whoever is easy to reach in one place, with no random selection.', answerTex: '\\text{Opportunity (convenience) sampling}' },
          { hint: 'Think about which students are missing from the canteen at lunchtime and how they might differ.', answerTex: '\\text{Students in the canteen at lunchtime may not represent all students}' },
        ],
        steps: ['The sample is chosen because the students are easy to reach, so this is opportunity (convenience) sampling.', 'Students who use the canteen at lunchtime may differ from students who do not.', 'So the sample is unlikely to be representative of all students at the college.'],
      },
      {
        prompt: 'A market researcher is told to interview 50 men and 50 women in a shopping centre. (a) Name this sampling method. (b) State one difference between this method and a stratified sample.',
        answerTex: '\\text{Quota sampling; in quota sampling members are chosen non-randomly, whereas a stratified sample is chosen randomly within each group}',
        parts: [
          { hint: 'The researcher has a target number for each group but no random selection.', answerTex: '\\text{Quota sampling}' },
          { hint: 'One method picks people inside each group non-randomly; the other picks them at random.', answerTex: '\\text{In quota sampling members are chosen non-randomly; in a stratified sample they are chosen randomly within each group}' },
        ],
        steps: ['The researcher has a fixed quota for each group, so this is quota sampling.', 'In quota sampling the interviewer chooses members within each quota non-randomly.', 'In a stratified sample, a random sample is taken from each group.'],
      },
      {
        prompt: 'A hospital has 400 staff. A simple random sample of 25 staff is needed. Describe how this sample could be selected.',
        hint: 'Give every member of staff a unique number from 1 to 400, then use a random number generator and ignore repeated numbers until 25 different staff are chosen.',
        answerTex: '\\text{Give each member of staff a unique number from 1 to 400, then use a random number generator to select 25 different numbers}',
        steps: ['Give each member of staff a unique number from 1 to 400.', 'Use a random number generator to produce numbers between 1 and 400.', 'Select the staff with the first 25 different numbers produced, ignoring any repeats.'],
      },
    ];
    const it = pick(r, pool);
    return mk({ prompt: it.prompt, hint: it.hint, tex: '', answerTex: it.answerTex, parts: it.parts, steps: it.steps.map((s, i) => step(i === 0 ? 'Model answer' : '', txt(s))), difficulty: 3, calc: false });
  },
});




})(typeof window !== 'undefined' ? window : globalThis);
