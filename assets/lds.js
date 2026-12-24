/* large data set (edexcel): question styles made from the lds sumary stats */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, sig, int, pick, wpick, txt } = U;

function tableTex(headers, rows) {
  return '\\begin{array}{' + headers.map(() => 'c').join('|') + '} ' + headers.join(' & ') + ' \\\\ \\hline ' +
    rows.map(r => r.map(c => String(c).replace(/\|/g, '\\vert ')).join(' & ')).join(' \\\\ ') + ' \\end{array}';
}

const LDS_UK = ['Camborne', 'Heathrow', 'Hurn', 'Leeming', 'Leuchars'];
const LDS_ALL = LDS_UK.concat(['Beijing', 'Jacksonville', 'Perth']);

// summary stats from the edexcel large data set (may to oct, 1987 and 2015)
// t (temperature) = [q1, q2, q3, iqr, min, max, mean, sd]
// r (rainfall)    = [q1, q2, q3, iqr, max, mean, sd]
// v (visibility)  = [q1, q2, q3, iqr, min, max, mean, sd]
// p (pressure)    = [q1, q2, q3, iqr, min, max, mean, sd]
const LDS_STATS = {
  'Camborne|1987': { t: [10.6625, 13.775, 15.625, 4.9625, 7.3, 18.85, 13.2655, 2.7954], r: [0, 0.5, 3.725, 3.725, 36.4, 3.1308, 5.6444], v: [1400, 2350, 3475, 2075, 0, 6300, 2470.11, 1378.81], p: [1011.178, 1016.825, 1021.719, 10.541, 980.55, 1035.675, 1015.913, 8.576] },
  'Heathrow|1987': { t: [11.9375, 14.525, 16.925, 4.9875, 6.8, 23.5, 14.59, 3.5767], r: [0, 0.6, 3.75, 3.75, 53.1, 3.0732, 6.3049], v: [1200, 1900, 2500, 1300, 300, 4200, 1902.72, 895.55], p: [1010.878, 1016.054, 1020.57, 9.6917, 980.854, 1033.138, 1014.77, 8.4945] },
  'Hurn|1987': { t: [10.75, 14.1, 16.3, 5.55, 5.1, 20.5, 13.6552, 3.5974], r: [0, 0.2, 2.2, 2.2, 28.5, 2.4391, 5.0598], v: [1000, 1900, 2500, 1500, 300, 3700, 1813.59, 876.14], p: [1011.022, 1016.423, 1020.836, 9.8146, 980.387, 1033.375, 1015.229, 8.3739] },
  'Leeming|1987': { t: [9.6625, 12.7, 14.85, 5.1875, 3.95, 21.45, 12.4842, 3.6102], r: [0, 0.6, 2.4, 2.4, 31.7, 2.4381, 4.7065], v: [1100, 2200, 3500, 2400, 100, 6100, 2380.43, 1486.28], p: [1008.311, 1014.706, 1019.483, 11.172, 980.025, 1033.458, 1013.49, 9.6715] },
  'Leuchars|1987': { t: [8.95, 11.525, 13.975, 5.025, 4.4, 19.05, 11.4769, 3.3056], r: [0, 0.55, 3.825, 3.825, 31.8, 2.713, 4.6388], v: [1925, 3100, 4000, 2075, 300, 6300, 3038.04, 1416.67], p: [1007.145, 1013.708, 1018.888, 11.7427, 975.804, 1033.013, 1012.358, 10.2896] },
  'Beijing|1987': { t: [18.9875, 22.6, 24.83125, 5.84375, 2.875, 30.75, 21.5211, 5.1963], r: [0, 0, 0.175, 0.175, 62, 3.0418, 9.0932], p: [1004.819, 1009.038, 1015.119, 10.3, 996.225, 1032.25, 1010.185, 7.4763] },
  'Jacksonville|1987': { t: [22.975, 25.85, 27.45, 4.475, 13.2125, 30.8625, 24.8104, 3.7892], r: [0, 0, 1, 1, 41, 2.8, 7.1999], p: [1015.4375, 1017.3375, 1019.756, 4.31875, 1005.7875, 1026.15, 1017.435, 3.234] },
  'Perth|1987': { t: [13.625, 14.8567, 16.8792, 3.2542, 8.8, 24.46, 15.2058, 2.7575], r: [0, 0, 3, 3, 104, 3.9685, 10.8554], p: [1016.667, 1020.883, 1025.31, 8.6433, 1004.58, 1031.367, 1020.656, 5.7249] },
  // 2015
  'Camborne|2015': { t: [12.1125, 13.7, 15.2375, 3.125, 9.6, 19.6, 13.6481, 2.0713], r: [0, 0.4, 3.6, 3.6, 34.4, 3.4367, 6.3783], v: [1200, 1700, 2300, 1100, 300, 4100, 1794.57, 812.92], p: [1011.486, 1017.741, 1021.882, 10.3958, 989.938, 1033.879, 1016.896, 8.3616] },
  'Heathrow|2015': { t: [13.2125, 15.275, 18.0875, 4.875, 8, 28.7, 15.6342, 3.1556], r: [0, 0.2, 2.6, 2.6, 51.6, 2.4977, 6.2565], v: [2100, 2600, 3200, 1100, 600, 4300, 2629.35, 767.44], p: [1011.804, 1017.344, 1021.625, 9.8208, 988.721, 1036.425, 1016.444, 8.1398] },
  'Hurn|2015': { t: [12.1, 13.9, 16.45, 4.35, 6.3, 24, 14.0938, 2.9386], r: [0, 0.2, 2.1, 2.1, 25.8, 2.6756, 5.3917], v: [1900, 2300, 2700, 800, 900, 3700, 2293.48, 616.32], p: [1012.619, 1017.829, 1021.723, 9.1042, 987.929, 1034.929, 1016.671, 8.0101] },
  'Leeming|2015': { t: [10.3375, 12.5, 14.8, 4.4625, 3.95, 22.55, 12.7269, 3.1361], r: [0, 0.4, 2, 2, 26.2, 2.5176, 4.8674], v: [1500, 2100, 2600, 1100, 200, 3600, 1996.74, 782.94], p: [1009.999, 1015.892, 1020.647, 10.6479, 989.017, 1038.154, 1015.085, 9.3212] },
  'Leuchars|2015': { t: [10.0125, 12.15, 14.1, 4.0875, 3.75, 19.2, 12.1533, 2.8323], r: [0.2, 0.4, 2.55, 2.35, 22.6, 2.3487, 4.0206], v: [2300, 3200, 3875, 1575, 200, 4800, 3028.8, 1050.62], p: [1006.664, 1013.735, 1018.909, 12.2458, 988.713, 1036.571, 1013.459, 9.7174] },
  'Beijing|2015': { t: [19.38125, 23.5375, 26.6031, 7.2219, 7.625, 32.4875, 22.5736, 5.2024], r: [0, 0, 0.775, 0.775, 48.7, 2.138, 6.3466], p: [1004.941, 1009.369, 1015.156, 10.2156, 994.2125, 1031.588, 1009.955, 7.2114] },
  'Jacksonville|2015': { t: [23.25625, 25.4125, 26.8125, 3.55625, 15.15, 31.2167, 24.8339, 2.7005], r: [0, 0, 6, 6, 79.6, 5.8701, 12.3182], p: [1013.884, 1016.219, 1019.056, 5.1719, 1001.68, 1026.7, 1016.421, 4.0045] },
  'Perth|2015': { t: [12.8906, 14.9625, 17.2453, 4.3547, 8.18125, 25.1438, 15.2239, 3.3471], r: [0, 0, 4.15, 4.15, 102, 5.262, 12.4508], p: [1017.67, 1021.6, 1025.866, 8.1953, 1007.263, 1033.644, 1021.528, 5.403] },
};

function ldsSummary(key, vk) {
  const a = LDS_STATS[key] && LDS_STATS[key][vk];
  if (!a) return null;
  if (vk === 'r') return { q1: a[0], med: a[1], q3: a[2], iqr: a[3], min: 0, max: a[4], mean: a[5], sd: a[6] };
  return { q1: a[0], med: a[1], q3: a[2], iqr: a[3], min: a[4], max: a[5], mean: a[6], sd: a[7] };
}
function ldsVarName(vk) {
  return { t: 'daily mean temperature', r: 'daily total rainfall', v: 'daily mean visibility', p: 'daily mean pressure' }[vk];
}
function ldsPlainUnit(vk) {
  return { t: '°C', r: 'mm', v: 'dam', p: 'hPa' }[vk];
}
function ldsGroups(classes) {
  let n = 0, S = 0, S2 = 0;
  classes.forEach(c => {
    const f = c[2], mid = c.length > 3 ? c[3] : (c[0] + c[1]) / 2;
    n += f; S += mid * f; S2 += mid * mid * f;
  });
  const mean = S / n;
  return { n, S, S2, mean, sd: Math.sqrt(S2 / n - mean * mean) };
}
function ldsQuartile(classes, p) {
  const total = classes.reduce((a, c) => a + c[2], 0);
  const target = p * total;
  let cum = 0;
  for (let i = 0; i < classes.length; i++) {
    const c = classes[i];
    if (cum + c[2] >= target) {
      const lo = c[0], width = c[1] - c[0];
      return { total, target, cum, lo, width, f: c[2], value: lo + (target - cum) / c[2] * width };
    }
    cum += c[2];
  }
  const last = classes[classes.length - 1];
  return { total, target, cum: total - last[2], lo: last[0], width: last[1] - last[0], f: last[2], value: last[1] };
}

const B = {};

// level 1: recall, data cleaning and simple one step questions
B.units = function (r) {
  const items = [
    ['Daily Mean Temperature', '{}^{\\circ}\\text{C}', '°C'],
    ['Daily Total Rainfall', '\\text{mm}', 'mm'],
    ['Daily Total Sunshine', '\\text{hours}', 'hours'],
    ['Daily Mean Windspeed', '\\text{knots (kn)}', 'knots (kn)'],
    ['Daily Maximum Gust', '\\text{knots (kn)}', 'knots (kn)'],
    ['Daily Maximum Relative Humidity', '\\%', '%'],
    ['Daily Mean Total Cloud', '\\text{oktas}', 'oktas'],
    ['Daily Mean Visibility', '\\text{decametres (dam)}', 'decametres (dam)'],
    ['Daily Mean Pressure', '\\text{hPa}', 'hPa'],
    ['Daily Mean Wind Direction', '\\text{degrees } ({}^{\\circ})', 'degrees (°)'],
  ];
  const it = pick(r, items);
  return mk({
    prompt: 'The Edexcel large data set records several weather variables. State the units used for the variable ' + it[0] + '.',
    tex: '', answerTex: it[1], difficulty: 1, calc: false,
    hint: 'Recall the units column of the large data set spreadsheet for ' + it[0] + '. Temperature uses °C, rainfall uses mm, visibility uses decametres and pressure uses hPa.',
    steps: [step('Model answer', txt('The units are ' + it[2] + '.'))],
  });
};

B.cleanTr = function (r) {
  if (r() < 0.5) {
    return mk({
      prompt: 'In the large data set, some values of Daily Total Rainfall are recorded as tr. (a) State what tr means. (b) State what value should be used in its place before calculating a mean.',
      tex: '', answerTex: '\\text{tr = trace; replace it with }0.05\\text{ mm (or }0\\text{)}', difficulty: 1, calc: false,
      hint: '“tr” is the code for a trace of rain, more than 0 and at most 0.05 mm. To use it in a calculation, replace it with a small number such as 0.05 or 0.',
      parts: [
        { hint: 'What does the abbreviation tr stand for in the large data set?', answerTex: '\\text{tr means trace (a very small amount of rain)}' },
        { hint: 'A mean needs numbers. Replace tr with a small numerical value that fits the recording rule (0 mm is also accepted).', answerTex: '0.05\\text{ mm}' },
      ],
      steps: [
        step('Explain tr', txt('tr stands for trace: a very small amount of rain, more than 0 and at most 0.05 mm.')),
        step('Clean the data', txt('Replace tr with 0.05 (or with 0) so that every rainfall value is a number.')),
      ],
    });
  }
  return mk({
    prompt: 'Dian uses the large data set to study Daily Total Rainfall. Write down how a daily rainfall value r with 0 < r ≤ 0.05 mm is recorded in the large data set.',
    tex: '', answerTex: '\\text{tr (trace)}', difficulty: 1, calc: false,
    hint: 'Look at the rainfall recording rule in the large data set: amounts above 0 and up to 0.05 mm are not written as a number. They get a two-letter code.',
    steps: [step('Model answer', txt('A value greater than 0 and at most 0.05 mm is recorded as tr (trace).'))],
  });
};

B.cleanData = function (r) {
  if (r() < 0.5) {
    return mk({
      prompt: 'Some cells in the large data set contain the entry n/a. State what n/a means and how this value should be treated when calculating statistics.',
      answerTex: txt('not available (not recorded); exclude the value from the calculations'), difficulty: 1, calc: false,
      hint: 'n/a stands for “not available”. Missing data must not be treated as zero; leave those entries out of any sum or count.',      steps: [step('Model answer', txt('n/a means not available: the value was not recorded. Do not use it as 0; leave it out of the calculations.'))],
    });
  }
  return mk({
    prompt: 'The entry for Daily Mean Wind Direction at Hurn on 27 September 1987 is 999. State, giving a reason, what should be done with this value.',
    answerTex: txt('ignore or remove it, because a wind direction must be between 0° and 360°'), difficulty: 1, calc: false,
    hint: 'Check whether 999 is a possible bearing in degrees. If it is not, it is a recording error, so remove it before calculating.',    steps: [
      step('Check the possible values', txt('Wind direction is measured in degrees from 0° to 360°, so 999 cannot be a valid direction.')),
      step('Decide what to do', txt('It is an error, so ignore or remove this value.')),
    ],
  });
};

B.visibility = function (r) {
  if (r() < 0.5) {
    return mk({
      prompt: 'Daily Mean Visibility is recorded in decametres to the nearest 100. The recorded value for a day is 0. State the range of distances in metres that this represents.',
      answerTex: '0\\text{ m to }500\\text{ m}', difficulty: 1, calc: false,
      hint: 'First convert 100 decametres to metres (1 dam = 10 m). Then find the distances that round to 0 when rounded to the nearest 100 dam, which is the nearest 1000 m.',      steps: [
        step('Convert the rounding unit', txt('100 decametres = 1000 m, so values are rounded to the nearest 1000 m.')),
        step('Find the range that rounds to 0', txt('Distances from 0 m up to but not including 500 m round to 0. So the range is 0 to 500 m.')),
      ],
    });
  }
  return mk({
    prompt: 'The Daily Mean Visibility for 1 October 2015 at Camborne is recorded as 1100. Give an interpretation of this value, including its units.',
    answerTex: '1100\\text{ dam} = 11\\,000\\text{ m} \\approx 11\\text{ km}', difficulty: 1, calc: false,
    hint: 'Daily Mean Visibility is in decametres, and 1 dam = 10 m. Multiply 1100 by 10 to convert to metres, then state what the value means in km.',    steps: [
      step('State the units', txt('Daily Mean Visibility is in decametres (dam) and 1 dam = 10 m.')),
      step('Convert to metres', '1100 \\times 10 = 11\\,000\\text{ m}'),
      step('Interpret', txt('On that day the mean visibility was about 11 km, recorded to the nearest 100 dam.')),
    ],
  });
};

B.facts = function (r) {
  const k = pick(r, ['months', 'locations', 'uk', 'overseas']);
  if (k === 'months') return mk({
    prompt: 'State the months of the year that are covered by the large data set.',
    answerTex: txt('May, June, July, August, September and October (6 months)'), difficulty: 1, calc: false,
    hint: 'The large data set covers the summer half of the year only, for 1987 and 2015. List the six consecutive months from May to October.',    steps: [step('Model answer', txt('The large data set covers May to October: 6 months in each of 1987 and 2015.'))],
  });
  if (k === 'locations') return mk({
    prompt: 'How many locations are in the large data set in each year? Name them.',
    answerTex: txt('8 locations: Camborne, Heathrow, Hurn, Leeming, Leuchars, Beijing, Jacksonville and Perth'), difficulty: 1, calc: false,
    hint: 'Count the five UK weather stations and the three overseas cities (one each in China, the USA and Australia). That gives the total of eight.',    steps: [step('Model answer', txt('There are 5 UK locations and 3 overseas locations, so 8 locations in total.'))],
  });
  if (k === 'uk') return mk({
    prompt: 'Name the locations in the large data set that are in the UK.',
    answerTex: txt('Camborne, Heathrow, Hurn, Leeming and Leuchars'), difficulty: 1, calc: false,
    hint: 'List the five UK weather stations. Do not include Beijing, Jacksonville or Perth, which are overseas.',    steps: [step('Model answer', txt('The UK locations are Camborne, Heathrow, Hurn, Leeming and Leuchars.'))],
  });
  return mk({
    prompt: 'Name the three locations in the large data set that are not in the UK. State one variable that is not recorded for these locations.',
    answerTex: txt('Beijing, Jacksonville and Perth; for example Daily Mean Visibility (also sunshine, gust, humidity, cloud and wind direction)'), difficulty: 1, calc: false,
        hint: 'Name the two overseas cities and the Australian city. The overseas data only include temperature, rainfall, pressure and windspeed, so pick a variable such as visibility, sunshine or humidity.', steps: [
      step('Name the overseas locations', txt('Beijing (China), Jacksonville (USA) and Perth (Australia).')),
      step('State a missing variable', txt('Daily Mean Visibility (and the other detailed weather variables) is not recorded for these locations.')),
    ],
  });
};

B.sampling = function (r) {
  if (r() < 0.5) return mk({
    prompt: 'A student selects the first value using a random number from 1 to 4 and then selects every third value after that. State the sampling technique used.',
    answerTex: txt('Systematic sampling'), difficulty: 1, calc: false,
    hint: 'There is a random starting point followed by a fixed interval of every third value. Name the method that uses a regular interval after a random start.',    steps: [step('Model answer', txt('A random start followed by a fixed interval (every 3rd value) is systematic sampling.'))],
  });
  return mk({
    prompt: 'A student plans to select values from the large data set until there are 25 values from each of the three windspeed categories light, moderate and fresh. State the sampling technique the student plans to use.',
    answerTex: txt('Quota sampling'), difficulty: 1, calc: false,
    hint: 'The student keeps sampling until each category reaches a fixed target of 25. The members inside each group are not chosen at random.',    steps: [step('Model answer', txt('The student keeps sampling until each group has a fixed quota, so this is quota sampling.'))],
  });
};

B.beaufort = function (r) {
  return mk({
    prompt: 'The large data set records Daily Mean Windspeed in knots and also Daily Mean Windspeed (Beaufort conversion). State the four categories used for the Beaufort conversion.',
    answerTex: txt('Light, Moderate, Fresh and Strong'), difficulty: 1, calc: false,
    hint: 'Recall the Beaufort conversion column in the large data set. It groups windspeed into four words: Light, Moderate, Fresh and Strong.',    steps: [step('Model answer', txt('The Beaufort conversion records the words Light, Moderate, Fresh and Strong.'))],
  });
};

// level 2: summary stats, coding, outliers, interpolation and interpretation
B.sdSummary = function (r) {
  const cases = [
    { loc: 'Heathrow', year: 2015, varName: 'daily mean temperature', unit: '^{\\circ}\\text{C}', sym: 't', n: 184, S1: 2876.7, S2: 46797.3 },
    { loc: 'Perth', year: 2015, varName: 'daily mean temperature', unit: '^{\\circ}\\text{C}', sym: 't', n: 184, S1: 2801.2, S2: 44695.4 },
    { loc: 'Camborne', year: 2015, varName: 'daily total rainfall for August', unit: '\\text{ mm}', sym: 'r', n: 31, S1: 174.9, S2: 3523.283 },
    { loc: 'Beijing', year: 2015, varName: 'daily mean temperature', unit: '^{\\circ}\\text{C}', sym: 't', n: 184, S1: 4153.6, Sxx: 4952.906 },
  ];
  const c = pick(r, cases);
  const mean = c.S1 / c.n;
  // work from the mean as printed, so the displayed arithmetic is exactly consistent
  const meanShown = Number(fmt(mean, 4));
  const variance = c.Sxx ? c.Sxx / c.n : c.S2 / c.n - meanShown * meanShown;
  const sd = Math.sqrt(variance);
  const dataTex = 'n = ' + c.n + ', \\quad \\sum ' + c.sym + ' = ' + c.S1 + ', \\quad ' + (c.Sxx ? 'S_{' + c.sym + c.sym + '} = ' + c.Sxx : '\\sum ' + c.sym + '^{2} = ' + c.S2);
  const steps = [
    step('Find the mean', '\\bar ' + c.sym + ' = \\frac{\\sum ' + c.sym + '}{n} = \\frac{' + c.S1 + '}{' + c.n + '} = ' + fmt(mean, 4)),
    c.Sxx
      ? step('Use Sxx and n to find the variance', '\\sigma^{2} = \\frac{S_{' + c.sym + c.sym + '}}{n} = \\frac{' + c.Sxx + '}{' + c.n + '} = ' + fmt(variance, 4))
      : step('Use the variance formula', '\\sigma^{2} = \\frac{\\sum ' + c.sym + '^{2}}{n} - \\bar ' + c.sym + '^{2} = \\frac{' + c.S2 + '}{' + c.n + '} - ' + fmt(mean, 4) + '^{2} = ' + fmt(variance, 4)),
    step('Take the square root and round to 3 significant figures', '\\sigma = ' + fmt(sd, 4) + ' \\approx ' + sig(sd, 3)),
  ];
  return mk({
    prompt: 'The large data set gives these summary statistics for the ' + c.varName + ' at ' + c.loc + ' in ' + c.year + '. Calculate the mean and the standard deviation. Give your answers to 3 significant figures.',
    hint: 'Find the mean from $\\bar{' + c.sym + '} = \\frac{\\sum ' + c.sym + '}{n}$. Then ' + (c.Sxx ? 'use $\\sigma^{2} = \\frac{S_{' + c.sym + c.sym + '}}{n}$' : 'use $\\sigma^{2} = \\frac{\\sum ' + c.sym + '^{2}}{n} - \\bar{' + c.sym + '}^{2}$') + ' and take the square root. Remember to round only at the end.',
    tex: dataTex,
    answerTex: '\\bar ' + c.sym + ' = ' + sig(mean, 3) + c.unit + ',\\quad \\sigma = ' + sig(sd, 3) + c.unit,
    difficulty: 2, calc: true, steps,
  });
};

B.outlierIQR = function (r) {
  const opts = [];
  LDS_ALL.forEach(loc => [1987, 2015].forEach(yr => ['t', 'r', 'v', 'p'].forEach(vk => {
    const s = ldsSummary(loc + '|' + yr, vk);
    if (s) opts.push({ loc, yr, vk, s });
  })));
  const o = pick(r, opts), s = o.s;
  const upper = s.q3 + 1.5 * s.iqr;
  const isOut = s.max > upper;
  const unit = ldsPlainUnit(o.vk);
  return mk({
    prompt: 'The large data set gives summary statistics for the ' + ldsVarName(o.vk) + ' at ' + o.loc + ' in ' + o.yr + '. An outlier is a value more than 1.5 × the interquartile range above Q3 or more than 1.5 × the interquartile range below Q1. (a) Calculate the upper boundary for outliers. (b) Determine whether the maximum value is an outlier. Show your working.',
    hint: 'The upper boundary is $Q_3 + 1.5 \\times \\text{IQR}$. Substitute the given values, then check whether the maximum is greater than this boundary.',
    tex: 'Q_1 = ' + s.q1 + ', \\quad Q_3 = ' + s.q3 + ', \\quad \\text{IQR} = ' + s.iqr + ', \\quad \\text{maximum} = ' + fmt(s.max, 3),
    answerTex: '\\text{Upper boundary} = ' + fmt(upper, 3) + '\\text{ ' + unit + '};\\quad ' + fmt(s.max, 3) + (isOut ? ' > ' : ' < ') + fmt(upper, 3) + '\\text{, so the maximum is ' + (isOut ? 'an outlier' : 'not an outlier') + '}',
    parts: [
      { hint: 'Use $Q_3 + 1.5 \\times \\text{IQR}$. The quartiles and the IQR are given.', answerTex: '\\text{upper boundary} = ' + fmt(upper, 3) + '\\text{ ' + unit + '}' },
      { hint: 'Compare the maximum with your upper boundary. If the maximum is above it, it is an outlier.', answerTex: txt('The maximum ' + fmt(s.max, 3) + (isOut ? ' is above ' : ' is below ') + fmt(upper, 3) + ', so it ' + (isOut ? 'is an outlier.' : 'is not an outlier.')) },
    ],
    difficulty: 2, calc: true,
    steps: [
      step('Write down the upper boundary', 'Q_3 + 1.5\\,\\text{IQR}'),
      step('Substitute the quartiles and the IQR', 'Q_3 + 1.5\\,\\text{IQR} = ' + s.q3 + ' + 1.5 \\times ' + s.iqr + ' = ' + fmt(upper, 3)),
      step('Compare the maximum with the boundary', fmt(s.max, 3) + (isOut ? ' > ' : ' < ') + fmt(upper, 3)),
      step('Conclusion', txt(isOut ? 'The maximum is above the upper boundary, so it is an outlier.' : 'The maximum is below the upper boundary, so it is not an outlier.')),
    ],
  });
};

B.outlierMean3sd = function (r) {
  if (r() < 0.5) {
    const n = 184, S1 = 2876.7, S2 = 46797.3;
    const mean = S1 / n, meanShown = Number(fmt(mean, 4));
    const sd = Math.sqrt(S2 / n - meanShown * meanShown);
    const lower = mean - 3 * sd, upper = mean + 3 * sd;
    return mk({
      prompt: 'Kathleen defines outliers as values more than 3 standard deviations from the mean. For the daily mean temperature at Heathrow in 2015, n = 184, Σt = 2876.7 and Σt² = 46797.3. The maximum value is 28.7 °C. (a) Calculate the outlier limits. (b) Show that 28.7 °C is an outlier.',
      tex: 'n = 184, \\quad \\sum t = 2876.7, \\quad \\sum t^{2} = 46797.3',
      answerTex: '\\bar t = ' + sig(mean, 3) + '^{\\circ}\\text{C},\\quad \\sigma = ' + sig(sd, 3) + '^{\\circ}\\text{C};\\quad \\text{limits } ' + sig(lower, 3) + '^{\\circ}\\text{C}\\text{ to }' + sig(upper, 3) + '^{\\circ}\\text{C};\\quad 28.7 > ' + sig(upper, 3),
      parts: [
        { hint: 'Find the mean $\\bar t = \\frac{\\sum t}{n}$ and $\\sigma = \\sqrt{\\frac{\\sum t^{2}}{n} - \\bar t^{2}}$. The limits are $\\bar t \\pm 3\\sigma$.', answerTex: '\\text{lower limit} = ' + sig(lower, 3) + '^\\circ\\text{C}, \\; \\text{upper limit} = ' + sig(upper, 3) + '^\\circ\\text{C}' },
        { hint: 'Compare 28.7 °C with your upper limit.', answerTex: '28.7 > ' + sig(upper, 3) + '\\text{, so } 28.7^\\circ\\text{C is an outlier}' },
      ],
      difficulty: 2, calc: true,
      steps: [
        step('Find the mean', '\\bar t = \\frac{2876.7}{184} = ' + fmt(mean, 4)),
        step('Find the standard deviation', '\\sigma = \\sqrt{\\frac{46797.3}{184} - ' + fmt(mean, 4) + '^{2}} = ' + fmt(sd, 4)),
        step('Find the limits mean ± 3σ', fmt(mean, 4) + ' \\pm 3 \\times ' + fmt(sd, 4) + '\\ \\Rightarrow\\ ' + sig(lower, 3) + '\\text{ to }' + sig(upper, 3)),
        step('Compare with the maximum', txt('28.7 °C is above the upper limit, so it is an outlier.')),
      ],
    });
  }
  const mean = 14.8, sd = 2.37;
  const lower = mean - 3 * sd, upper = mean + 3 * sd;
  return mk({
    prompt: 'The mean and standard deviation of the daily mean temperature at Perth in June 2015 are 14.8 °C and 2.37 °C. The minimum is 8.8 °C and the maximum is 18.5 °C. Using the limits mean ± 3 × standard deviation, show that there are no outliers.',
    tex: '\\text{mean} = 14.8^{\\circ}\\text{C}, \\quad \\sigma = 2.37^{\\circ}\\text{C}, \\quad \\text{range } 8.8^{\\circ}\\text{C} \\text{ to } 18.5^{\\circ}\\text{C}',
    answerTex: '\\text{limits } ' + sig(lower, 3) + '^{\\circ}\\text{C} \\text{ to } ' + sig(upper, 3) + '^{\\circ}\\text{C};\\quad 8.8 \\text{ and } 18.5 \\text{ lie inside}',
    difficulty: 2, calc: true,
    hint: 'Calculate $14.8 - 3 \\times 2.37$ and $14.8 + 3 \\times 2.37$ to get the two limits. Then check that both 8.8 and 18.5 lie between them.',
    steps: [
      step('Find the lower limit', '14.8 - 3 \\times 2.37 = ' + sig(lower, 3)),
      step('Find the upper limit', '14.8 + 3 \\times 2.37 = ' + sig(upper, 3)),
      step('Compare with the data', txt('The minimum 8.8 °C and the maximum 18.5 °C both lie between the limits, so there are no outliers.')),
    ],
  });
};

B.coding = function (r) {
  const kind = pick(r, ['pressure', 'visibility', 'fahrenheit']);
  if (kind === 'pressure') {
    const n = 30, S1 = 214, S2 = 5912, c0 = 1010;
    const my = S1 / n, sdy = Math.sqrt(S2 / n - my * my), mx = c0 + my;
    return mk({
      prompt: 'Stav codes the Daily Mean Pressure x, in hPa, using y = x − 1010. For 30 days at Hurn in September 2015 he finds Σy = 214 and Σy² = 5912. (a) State the units of x. (b) Find the mean Daily Mean Pressure. (c) Find the standard deviation of Daily Mean Pressure. Give the mean to 1 decimal place and the standard deviation to 3 significant figures.',
      tex: 'y = x - 1010, \\quad n = 30, \\quad \\sum y = 214, \\quad \\sum y^{2} = 5912',
      answerTex: '\\text{hPa};\\quad \\bar x = ' + fmt(mx, 1) + '\\text{ hPa},\\quad \\sigma_x = ' + sig(sdy, 3) + '\\text{ hPa}',
      parts: [
        { hint: 'Daily Mean Pressure is measured in hectopascals. What is the unit abbreviation?', answerTex: '\\text{units} = \\text{hPa}' },
        { hint: 'Find $\\bar y = \\frac{\\sum y}{n}$, then use $x = y + 1010$. Give the answer to 1 decimal place.', answerTex: '\\bar x = ' + fmt(mx, 1) + '\\text{ hPa}' },
        { hint: 'Find $\\sigma_y = \\sqrt{\\frac{\\sum y^{2}}{n} - \\bar y^{2}}$. Adding a constant does not change the standard deviation, so $\\sigma_x = \\sigma_y$.', answerTex: '\\sigma_x = ' + sig(sdy, 3) + '\\text{ hPa}' },
      ],
      difficulty: 2, calc: true,
      steps: [
        step('State the units', txt('Daily Mean Pressure is measured in hectopascals (hPa).')),
        step('Find the mean of y', '\\bar y = \\frac{214}{30} = ' + fmt(my, 4)),
        step('Use x = y + 1010 to find the mean of x', '\\bar x = ' + fmt(my, 4) + ' + 1010 = ' + fmt(mx, 4) + '\\text{ hPa}'),
        step('Find the standard deviation of y', '\\sigma_y = \\sqrt{\\frac{5912}{30} - ' + fmt(my, 4) + '^{2}} = ' + fmt(sdy, 4)),
        step('Adding a constant does not change the standard deviation', '\\sigma_x = \\sigma_y = ' + sig(sdy, 3) + '\\text{ hPa}'),
      ],
    });
  }
  if (kind === 'visibility') {
    return mk({
      prompt: 'Edward codes the Daily Mean Visibility v, in decametres, for 5 locations using y = v/100 − 20. He finds that the mean of y is 10.6 and the standard deviation of y is 12.6. (a) Show that the mean of v is 3060. (b) Find the standard deviation of v.',
      tex: 'y = \\frac{v}{100} - 20, \\quad \\bar y = 10.6, \\quad \\sigma_y = 12.6',
      answerTex: '\\bar v = 3060\\text{ dam},\\quad \\sigma_v = 1260\\text{ dam}',
      parts: [
        { hint: 'Make v the subject: $v = 100(y + 20)$. Then $\\bar v = 100\\bar y + 2000$.', answerTex: '\\bar v = 3060\\text{ dam}' },
        { hint: 'Subtracting a constant does not change the standard deviation. Multiplying by 100 scales it by 100.', answerTex: '\\sigma_v = 1260\\text{ dam}' },
      ],
      difficulty: 2, calc: true,
      steps: [
        step('Make v the subject', 'v = 100(y + 20) = 100y + 2000'),
        step('Find the mean of v', '\\bar v = 100 \\times 10.6 + 2000 = 3060\\text{ dam}'),
        step('Find the standard deviation of v', '\\sigma_v = 100 \\times \\sigma_y = 100 \\times 12.6 = 1260\\text{ dam}'),
      ],
    });
  }
  const meanF = 76.7, sdF = 4.86;
  const meanC = (meanF - 32) / 1.8, sdC = sdF / 1.8;
  return mk({
    prompt: 'Mason calculates the mean and standard deviation of the daily mean temperature in Jacksonville as 76.7 °F and 4.86 °F. Use C = (F − 32) / 1.8. Find, in degrees Celsius, (a) the mean, (b) the standard deviation.',
    tex: '\\text{mean} = 76.7^{\\circ}\\text{F}, \\quad \\sigma = 4.86^{\\circ}\\text{F}, \\quad C = \\frac{F - 32}{1.8}',
    answerTex: '\\text{mean} = ' + fmt(meanC, 2) + '^{\\circ}\\text{C},\\quad \\sigma = ' + fmt(sdC, 2) + '^{\\circ}\\text{C}',
    parts: [
      { hint: 'Substitute F = 76.7 into $C = \\frac{F - 32}{1.8}$.', answerTex: '\\text{mean} = ' + fmt(meanC, 2) + '^\\circ\\text{C}' },
      { hint: 'Subtracting 32 does not change the standard deviation. Dividing by 1.8 does.', answerTex: '\\sigma = ' + fmt(sdC, 2) + '^\\circ\\text{C}' },
    ],
    difficulty: 2, calc: true,
    steps: [
      step('Convert the mean', '\\frac{76.7 - 32}{1.8} = ' + fmt(meanC, 4) + '^{\\circ}\\text{C}'),
      step('Convert the standard deviation', txt('Subtracting 32 does not change the standard deviation. Dividing by 1.8 does.')),
      step('Divide the standard deviation by 1.8', '\\sigma_C = \\frac{4.86}{1.8} = ' + fmt(sdC, 2) + '^{\\circ}\\text{C}'),
    ],
  });
};

B.groupStats = function (r) {
  const cases = [
    { loc: 'Heathrow', when: 'in July', varName: 'daily total sunshine', sym: 'y', unit: '\\text{ hours}', classes: [[0, 5, 12], [5, 8, 6], [8, 11, 8], [11, 12, 3], [12, 14, 2]] },
    { loc: 'Jacksonville', when: 'in June 2015', varName: 'daily mean temperature', sym: 'x', unit: '^{\\circ}\\text{C}', classes: [[22, 24, 2], [24, 25, 5], [25, 26, 7], [26, 27, 4], [27, 28, 6], [28, 32, 6]] },
  ];
  const c = pick(r, cases);
  const g = ldsGroups(c.classes);
  const rows = c.classes.map(cl => [cl[0] + ' \\le ' + c.sym + ' < ' + cl[1], cl[2]]);
  return mk({
    prompt: 'The table shows the ' + c.varName + ' at ' + c.loc + ' ' + c.when + ' from the large data set. Use the class midpoints to estimate the mean and the standard deviation. Give your answers to 3 significant figures.',
    hint: 'Write down the midpoint of each class, then build columns for $f' + c.sym + '$ and $f' + c.sym + '^{2}$. Use $\\bar{' + c.sym + '} = \\frac{\\sum f' + c.sym + '}{n}$ and $\\sigma = \\sqrt{\\frac{\\sum f' + c.sym + '^{2}}{n} - \\bar{' + c.sym + '}^{2}}$.',
    tex: tableTex(['\\text{Class}', '\\text{Frequency}'], rows),
    answerTex: '\\bar ' + c.sym + ' = ' + sig(g.mean, 3) + c.unit + ',\\quad \\sigma = ' + sig(g.sd, 3) + c.unit,
    difficulty: 2, calc: true,
    steps: [
      step('Use the class midpoints', txt('Take the midpoint of each class interval as the value of every item in that class.')),
      step('Find Σfx and the total frequency', '\\sum f' + c.sym + ' = ' + fmt(g.S, 2) + ', \\quad n = ' + g.n),
      step('Estimate the mean', '\\bar ' + c.sym + ' = \\frac{' + fmt(g.S, 2) + '}{' + g.n + '} = ' + fmt(g.mean, 4)),
      step('Find Σfx²', '\\sum f' + c.sym + '^{2} = ' + fmt(g.S2, 2)),
      step('Estimate the standard deviation', '\\sigma = \\sqrt{\\frac{' + fmt(g.S2, 2) + '}{' + g.n + '} - ' + fmt(g.mean, 4) + '^{2}} = ' + fmt(g.sd, 4)),
    ],
  });
};

B.interpTable = function (r) {
  const cases = [
    { loc: 'Hurn', when: 'May to October 2015', varName: 'daily total rainfall', sym: 'r', unit: '\\text{ mm}', p: 0.75, qName: 'upper quartile', Q: 'Q_3', classes: [[0, 0.5, 121], [0.5, 1, 10], [1, 5, 24], [5, 10, 12], [10, 30, 17]] },
    { loc: 'Hurn', when: 'May to October 2015', varName: 'daily mean visibility', sym: 'x', unit: '\\text{ dam}', p: 0.25, qName: 'lower quartile', Q: 'Q_1', classes: [[400, 1200, 7], [1200, 2000, 24], [2000, 2400, 32], [2400, 2800, 40], [2800, 3200, 30], [3200, 3600, 26], [3600, 4400, 25]] },
  ];
  const c = pick(r, cases);
  const q = ldsQuartile(c.classes, c.p);
  const rows = c.classes.map(cl => [cl[0] + ' \\le ' + c.sym + ' < ' + cl[1], cl[2]]);
  const posCoef = c.p === 0.25 ? 'n' : '3n';
  return mk({
    prompt: 'The table summarises the ' + c.varName + ' for ' + c.loc + ' in ' + c.when + ' from the large data set. Use linear interpolation to estimate the ' + c.qName + '.',
    hint: 'Find the position of the ' + c.qName + ' at $\\frac{' + posCoef + '}{4}$ of the total frequency, use cumulative frequencies to find its class, then interpolate: $\\text{value} = \\text{lower boundary} + \\frac{\\text{position} - \\text{cumulative frequency before}}{\\text{class frequency}} \\times \\text{class width}$.',
    tex: tableTex(['\\text{' + c.varName + '}', '\\text{Frequency}'], rows),
    answerTex: c.Q + ' \\approx ' + fmt(q.value, 2) + c.unit,
    difficulty: 2, calc: true,
    steps: [
      step('Find the total frequency', 'n = ' + q.total),
      step('Find the position of the ' + c.qName, '\\frac{' + posCoef + '}{4} = \\frac{' + (c.p === 0.25 ? 1 : 3) + ' \\times ' + q.total + '}{4} = ' + fmt(q.target, 2)),
      step('Find the class containing this position', txt('The cumulative frequency before the class is ' + q.cum + ' and the class has frequency ' + q.f + '.')),
      step('Interpolate within the class', c.Q + ' \\approx ' + q.lo + ' + \\frac{' + fmt(q.target, 2) + ' - ' + q.cum + '}{' + q.f + '} \\times ' + q.width + ' = ' + fmt(q.value, 3)),
    ],
  });
};

B.compareLocs = function (r) {
  const year = pick(r, [1987, 2015]);
  const a = pick(r, LDS_UK);
  let b; do { b = pick(r, LDS_UK); } while (b === a);
  const sa = ldsSummary(a + '|' + year, 't'), sb = ldsSummary(b + '|' + year, 't');
  const warmer = sa.mean >= sb.mean ? a : b;
  const steadier = sa.sd <= sb.sd ? a : b;
  const rows = [
    ['\\text{Mean } (^{\\circ}\\text{C})', fmt(sa.mean, 2), fmt(sb.mean, 2)],
    ['\\text{Standard deviation } (^{\\circ}\\text{C})', fmt(sa.sd, 2), fmt(sb.sd, 2)],
  ];
  return mk({
    prompt: 'The table gives the mean and standard deviation of the daily mean temperature for ' + a + ' and ' + b + ' in ' + year + ' from the large data set. Compare the two locations in terms of average temperature and consistency.',
    hint: 'Compare the two means to decide which location is warmer on average. Compare the two standard deviations to decide which is more consistent: the smaller standard deviation means less variation.',
    tex: tableTex(['', a, b], rows),
    answerTex: txt(warmer + ' is warmer on average; ' + steadier + ' is more consistent (smaller standard deviation).'),
    difficulty: 2, calc: false,
    steps: [
      step('Compare the means', txt(a + ' has mean ' + fmt(sa.mean, 2) + ' °C and ' + b + ' has mean ' + fmt(sb.mean, 2) + ' °C, so ' + warmer + ' is warmer on average.')),
      step('Compare the standard deviations', txt(a + ' has standard deviation ' + fmt(sa.sd, 2) + ' °C and ' + b + ' has standard deviation ' + fmt(sb.sd, 2) + ' °C, so ' + steadier + ' is more consistent.')),
    ],
  });
};

B.interpret = function (r) {
  const k = pick(r, ['posCorr', 'negCorr', 'gradRain', 'gradPress']);
  if (k === 'posCorr') {
    const pts = [[62, 0.2], [68, 0.8], [72, 1.4], [75, 2.1], [79, 3.0], [82, 4.2], [85, 5.5], [88, 7.1], [91, 9.0], [94, 11.2]];
    return mk({
      prompt: 'A scatter diagram of daily total rainfall against daily maximum relative humidity for 10 days shows a positive correlation. Interpret this correlation in context.',
      answerTex: txt('As humidity increases, daily rainfall tends to increase.'), difficulty: 2, calc: false,
      hint: 'Positive correlation means that as one variable increases, the other tends to increase too. Name both variables in a sentence about this data set.',
      questionGraph: { type: 'plot', xmin: 58, xmax: 98, ymin: 0, ymax: 12.5, aria: 'Scatter diagram of daily total rainfall against daily maximum relative humidity', xlabel: 'Daily maximum relative humidity (%)', ylabel: 'Daily total rainfall (mm)', points: pts.map(p => ({ x: p[0], y: p[1], cls: 2 })) },
      steps: [step('Model answer', txt('A positive correlation means that as humidity increases, daily rainfall tends to increase.'))],
    });
  }
  if (k === 'negCorr') {
    const pts = [[60, 3600], [64, 3300], [68, 3100], [72, 2900], [76, 2600], [80, 2300], [84, 2000], [88, 1600], [92, 1300], [96, 900]];
    return mk({
      prompt: 'A scatter diagram of daily mean visibility against daily maximum relative humidity shows a negative correlation. Interpret this correlation in context.',
      answerTex: txt('As humidity increases, daily mean visibility tends to decrease.'), difficulty: 2, calc: false,
      hint: 'Negative correlation means that as one variable increases, the other tends to decrease. Name both variables in a sentence about this data set.',
      questionGraph: { type: 'plot', xmin: 58, xmax: 98, ymin: 500, ymax: 3800, aria: 'Scatter diagram of daily mean visibility against daily maximum relative humidity', xlabel: 'Daily maximum relative humidity (%)', ylabel: 'Daily mean visibility (dam)', points: pts.map(p => ({ x: p[0], y: p[1], cls: 2 })) },
      steps: [step('Model answer', txt('A negative correlation means that as humidity increases, daily mean visibility tends to decrease.'))],
    });
  }
  if (k === 'gradRain') return mk({
    prompt: 'The equation of the regression line of daily total rainfall r mm on daily maximum relative humidity h % is r = −12.8 + 0.15h. Give an interpretation of the gradient 0.15.',
    tex: 'r = -12.8 + 0.15h', answerTex: txt('For each 1% increase in humidity, daily rainfall increases by 0.15 mm on average.'), difficulty: 2, calc: false,
    hint: 'The gradient is the change in the y-variable (rainfall, r) for each 1 unit increase in the x-variable (humidity, h). State the direction, the size 0.15 and the units of both variables.',
    steps: [step('Model answer', txt('The gradient is the change in r for a 1 unit increase in h. Each 1% increase in humidity gives an increase of 0.15 mm in daily rainfall on average.'))],
  });
  return mk({
    prompt: 'The equation of the regression line of daily total rainfall w mm on daily mean pressure p hPa is w = 1023 − 0.223p. Give an interpretation of the gradient −0.223.',
    tex: 'w = 1023 - 0.223p', answerTex: txt('For each 1 hPa increase in pressure, daily rainfall decreases by 0.223 mm on average.'), difficulty: 2, calc: false,
    hint: 'The gradient −0.223 is negative, so it shows a decrease in rainfall w for each 1 hPa increase in pressure p. Include the units and say “on average”.',
    steps: [step('Model answer', txt('The gradient is negative, so each 1 hPa increase in pressure gives a decrease of 0.223 mm in daily rainfall on average.'))],
  });
};

B.qualitative = function (r) {
  return mk({
    prompt: 'Explain why it is not meaningful to look for a linear relationship between Daily Mean Windspeed (Beaufort conversion) and Daily Mean Air Temperature in the large data set.',
    answerTex: txt('The Beaufort windspeed is qualitative (categories Light, Moderate, Fresh, Strong), so it has no numerical value to correlate.'), difficulty: 2, calc: false,
    hint: 'Look at how the Beaufort windspeed is recorded: it uses words (Light, Moderate, Fresh, Strong), not numbers. Correlation needs numerical data.',
    steps: [
      step('Identify the type of variable', txt('The Beaufort conversion records windspeed as words: Light, Moderate, Fresh or Strong.')),
      step('Explain the problem', txt('Correlation and regression need numerical values. The Beaufort categories have no numerical value, so a linear relationship cannot be tested.')),
    ],
  });
};

// level 3: multi step and reasoning questions
B.outlierBoundary = function (r) {
  return mk({
    prompt: 'The Daily Mean Visibility for Leeming in 1987 has lower quartile 1000 dam and upper quartile x dam. The last 6 values of the ordered data are 3300, 3400, 3400, 3600, 3600 and 3700. An outlier is a value more than 1.5 × the interquartile range above the upper quartile. Luke believes that there are 5 outliers at the upper end of the data. Find the range of possible values for x.',
    tex: 'Q_1 = 1000, \\quad Q_3 = x, \\quad \\text{upper boundary} = x + 1.5(x - 1000)',
    answerTex: '1920 \\le x < 1960',
    difficulty: 3, calc: false,
    hint: 'Write the upper boundary as $x + 1.5(x - 1000) = 2.5x - 1500$. Five outliers at the top means 3300 is not an outlier but 3400 is, so $3300 \\le 2.5x - 1500 < 3400$. Solve this double inequality for $x$.',
    steps: [
      step('Write the upper boundary in terms of x', 'x + 1.5(x - 1000) = 2.5x - 1500'),
      step('Decide where the boundary must lie', txt('There are exactly 5 outliers at the upper end, so 3300 is not an outlier and 3400 is an outlier. The boundary lies between them.')),
      step('Form the inequality', '3300 \\le 2.5x - 1500 < 3400'),
      step('Solve for x', '4800 \\le 2.5x < 4900 \\quad \\Rightarrow \\quad 1920 \\le x < 1960'),
    ],
  });
};

B.SxxGrouped = function (r) {
  const rows = [['0', 7], ['0 < x \\le 1', 10], ['1 < x \\le 3', 2], ['3 < x \\le 7', 7], ['7 < x \\le 15', 4]];
  const classes = [[0, 0, 7, 0], [0, 1, 10, 0.5], [1, 3, 2, 2], [3, 7, 7, 5], [7, 15, 4, 11]];
  const g = ldsGroups(classes);
  const sxx = g.S2 - (g.S * g.S) / g.n;
  return mk({
    prompt: 'Maggie records the daily total rainfall x mm for 30 randomly selected days at Hurn in 2015. The table summarises her data. (a) Use class midpoints to estimate the mean daily total rainfall. (b) Show that the estimated value of Sxx is 411.4 to 1 decimal place.',
    tex: tableTex(['x', '\\text{Frequency}'], rows),
    answerTex: '\\bar x = ' + fmt(g.mean, 3) + '\\text{ mm},\\quad S_{xx} = ' + fmt(sxx, 1),
    parts: [
      { hint: 'Use the midpoint of each class. Find $\\sum fx$ and divide by $n = 30$.', answerTex: '\\bar x = ' + fmt(g.mean, 3) + '\\text{ mm}' },
      { hint: 'Use $S_{xx} = \\sum fx^{2} - \\frac{(\\sum fx)^{2}}{n}$, then round to 1 decimal place.', answerTex: 'S_{xx} = ' + fmt(sxx, 1) },
    ],
    difficulty: 3, calc: true,
    steps: [
      step('Choose the class midpoints', txt('Use 0 for the class x = 0, then 0.5, 2, 5 and 11 for the other classes.')),
      step('Find Σfx and Σfx²', '\\sum fx = ' + fmt(g.S, 2) + ', \\quad \\sum fx^{2} = ' + fmt(g.S2, 2) + ', \\quad n = ' + g.n),
      step('Estimate the mean', '\\bar x = \\frac{' + fmt(g.S, 2) + '}{' + g.n + '} = ' + fmt(g.mean, 4) + '\\text{ mm}'),
      step('Use Sxx = Σfx² − (Σfx)² / n', 'S_{xx} = ' + fmt(g.S2, 2) + ' - \\frac{' + fmt(g.S, 2) + '^{2}}{' + g.n + '} = ' + fmt(g.S2, 2) + ' - ' + fmt((g.S * g.S) / g.n, 3) + ' = ' + fmt(sxx, 4)),
      step('Round to 1 decimal place', 'S_{xx} = ' + fmt(sxx, 1)),
    ],
  });
};

B.hypCorr = function (r) {
  const cases = [
    { v1: 'daily mean windspeed', v2: 'daily mean temperature', n: 9, rr: 0.609, crit: 0.5822, level: '5%', h1: 'greater than zero' },
    { v1: 'daily total sunshine', v2: 'daily maximum relative humidity', n: 30, rr: -0.377, crit: -0.3061, level: '5%', h1: 'less than zero' },
    { v1: 'daily mean windspeed', v2: 'daily mean temperature', n: 9, rr: 0.609, crit: 0.7348, level: '1%', h1: 'greater than zero' },
  ];
  const c = pick(r, cases);
  const pos = c.h1 === 'greater than zero';
  const sign = pos ? '>' : '<';
  const reject = pos ? c.rr > c.crit : c.rr < c.crit;
  const cmp = pos ? (reject ? '>' : '<') : (reject ? '<' : '>');
  const decision = reject ? '\\text{reject }\\text{H}_0' : '\\text{do not reject }\\text{H}_0';
  const concl = reject ? 'there is evidence of a ' + (pos ? 'positive' : 'negative') + ' correlation' : 'there is not enough evidence of a ' + (pos ? 'positive' : 'negative') + ' correlation';
  return mk({
    prompt: 'A random sample of ' + c.n + ' days is taken from the large data set. The product moment correlation coefficient between ' + c.v1 + ' and ' + c.v2 + ' is r = ' + c.rr + '. The critical value for a one-tailed test at the ' + c.level + ' significance level, for testing whether the population correlation coefficient is ' + c.h1 + ', is ' + c.crit + '. State your hypotheses and carry out the test. Give your conclusion in context.',
    hint: 'State $H_0: \\rho = 0$ and $H_1: \\rho ' + sign + ' 0$. Compare $r = ' + c.rr + '$ with the critical value ' + c.crit + ' in the correct direction: reject $H_0$ only if $r$ is further into the tail than the critical value. Then write the conclusion in context.',
    tex: 'n = ' + c.n + ', \\quad r = ' + c.rr + ', \\quad \\text{critical value} = ' + c.crit,
    answerTex: '\\text{H}_0: \\rho = 0,\\quad \\text{H}_1: \\rho ' + sign + ' 0;\\quad ' + c.rr + ' ' + cmp + ' ' + c.crit + '\\ \\Rightarrow\\ ' + decision + '\\text{: }' + txt(concl),
    difficulty: 3, calc: false,
    steps: [
      step('State the hypotheses', '\\text{H}_0: \\rho = 0, \\quad \\text{H}_1: \\rho ' + sign + ' 0'),
      step('Compare r with the critical value', c.rr + (c.rr > c.crit ? ' > ' : ' < ') + c.crit),
      step('State the conclusion', txt((reject ? 'Reject H0. ' : 'Do not reject H0. ') + concl + '.')),
    ],
  });
};

B.modelCloud = function (r) {
  const p = 4 / 9;
  return mk({
    prompt: 'The large data set records daily mean total cloud cover C in oktas as whole numbers from 0 to 8. A student models C by a discrete uniform distribution on {0, 1, …, 8}. (a) Write down P(C = c) for c = 0, 1, …, 8. (b) Find P(C < 4). (c) In 2015 at Hurn, 31.5% of days had cloud cover of less than 50% (fewer than 4 oktas). Comment on the suitability of the model.',
    tex: 'C \\sim \\text{discrete uniform on } \\{0, 1, \\ldots, 8\\}',
    answerTex: 'P(C = c) = \\frac{1}{9};\\quad P(C < 4) = \\frac{4}{9} \\approx 0.444;\\quad \\text{model predicts }0.444\\text{ but data give }0.315\\text{, so not suitable}',
    parts: [
      { hint: 'There are 9 possible values that are equally likely. Each value has probability 1 ÷ 9.', answerTex: 'P(C = c) = \\frac{1}{9}' },
      { hint: 'Add the probabilities for c = 0, 1, 2 and 3.', answerTex: 'P(C < 4) = \\frac{4}{9} \\approx 0.444' },
      { hint: 'Compare the probability predicted by the model with the proportion in the data (31.5%).', answerTex: '\\text{model predicts }0.444\\text{ but data give }0.315\\text{, so not suitable}' },
    ],
    difficulty: 3, calc: true,
    steps: [
      step('Write down the probability for each value', txt('There are 9 possible values, so P(C = c) = 1/9 for each c.')),
      step('Find P(C < 4)', 'P(C < 4) = P(C = 0) + P(C = 1) + P(C = 2) + P(C = 3) = \\frac{4}{9} \\approx ' + fmt(p, 3)),
      step('Compare with the data', txt('The model predicts 44.4% but the data give 31.5%. The model overestimates the proportion, so it is not suitable.')),
    ],
  });
};

B.normalSun = function (r) {
  const mean = 6.6, sd = 3.7, n = 31;
  const prob = 1 - U.normCdf(1);
  const days = n * prob;
  return mk({
    prompt: 'At Heathrow in July, the daily total sunshine X hours is modelled by a normal distribution with mean 6.6 hours and standard deviation 3.7 hours. There are 31 days in July. Estimate the number of days in July when the daily total sunshine is more than 1 standard deviation above the mean.',
    hint: 'One standard deviation above the mean is $6.6 + 3.7$ hours, which corresponds to $z = 1$. Find $P(Z > 1) = 1 - \\Phi(1)$, then multiply by 31 days.',
    tex: 'X \\sim N(6.6, 3.7^{2}), \\quad n = 31',
    answerTex: '\\approx ' + Math.round(days) + '\\text{ days}',
    difficulty: 3, calc: true,
    steps: [
      step('Find the value 1 standard deviation above the mean', '6.6 + 3.7 = 10.3'),
      step('Find the probability', 'P(X > 10.3) = P(Z > 1) = ' + fmt(prob, 4)),
      step('Multiply by the number of days', '31 \\times ' + fmt(prob, 4) + ' = ' + fmt(days, 2) + ' \\approx ' + Math.round(days) + '\\text{ days}'),
    ],
  });
};

B.boxReason = function (r) {
  return mk({
    prompt: 'A diagram labelled "Large data set: Daily Total Rainfall - Hurn 1987" shows a box plot for the data, but a student thinks the diagram has been rotated through 180°. Using your knowledge of the large data set, explain why the student is correct.',
    answerTex: txt('Daily total rainfall has many zeros and low values with a few high outliers, so the box must sit at the low (left) end and the outliers must be at the high (right) end.'),
    difficulty: 3, calc: false,
    hint: 'Think about the shape of Daily Total Rainfall in the large data set: lots of zeros and small amounts, with a few large values. So the box should be low on the scale and the outliers should be high. Compare this with the diagram.',
    questionGraph: { type: 'box', min: 22, q1: 24, med: 28, q3: 29.5, max: 30, outliers: [1.5, 2.5, 4], xlabel: 'Daily total rainfall (mm)', aria: 'Box plot labelled Large data set: Daily Total Rainfall - Hurn 1987' },
    steps: [
      step('Describe the rainfall data', txt('Many days have zero or very little rain. Rain is right-skewed, with a few large values.')),
      step('Describe the correct box plot', txt('The box should be towards the low (left) end, the right whisker should be long, and any outliers should be at the high (right) end.')),
      step('Conclude', txt('The diagram shows the opposite, so it is the correct plot rotated through 180°.')),
    ],
  });
};

B.windMonth = function (r) {
  return mk({
    prompt: 'The daily mean windspeed at Camborne in 1987 has monthly means of 7.58, 8.26, 8.57, 8.57 and 11.57 kn for five of the months from May to October (not in month order). Using your knowledge of the large data set, suggest which month had a mean of 11.57 kn. Give a reason.',
    hint: 'October is the latest month in the large data set window (May to October). Think about how wind changes as autumn begins in the UK, and match that to the highest value 11.57 kn.',
    tex: '7.58, \\; 8.26, \\; 8.57, \\; 8.57, \\; 11.57',
    answerTex: txt('October; the autumn and winter months are windier at Camborne.'),
    difficulty: 3, calc: false,
    steps: [step('Model answer', txt('October is the last month covered and the weather becomes windier in autumn. So the highest mean, 11.57 kn, is likely to be October.'))],
  });
};

B.twoVarsNormal = function (r) {
  return mk({
    prompt: 'A student wants to model variables from the large data set using a normal distribution. State two variables from the large data set that are not suitable and give a reason for each.',
    answerTex: txt('Daily total rainfall: skewed with many zeros, so not symmetric. Daily mean windspeed (Beaufort conversion): qualitative, so it cannot be modelled by a normal distribution.'),
    difficulty: 3, calc: false,
    hint: 'A normal distribution needs numerical data with a roughly symmetric shape. Pick one strongly skewed variable (such as Daily Total Rainfall, which has many zeros) and one categorical variable (such as the Beaufort conversion).',
    steps: [
      step('Choose a skewed variable', txt('Daily total rainfall has many zeros and is strongly right-skewed, so it is not normal.')),
      step('Choose a variable that is not numerical', txt('Daily mean windspeed (Beaufort conversion) is qualitative (Light, Moderate, Fresh, Strong), so a normal model does not apply.')),
    ],
  });
};

B.sampleGap = function (r) {
  return mk({
    prompt: 'Sara selects the first value from the June and July 1987 data for Camborne using a random number from 1 to 4, then selects every third value after that. Explain why this process may not generate a sample of size 20.',
    answerTex: txt('Some days in the large data set have missing values (n/a), so there may not be 20 available values at every third position.'),
    difficulty: 2, calc: false,
    hint: 'Think about gaps in the large data set: some cells are recorded as n/a. If a selected every-third position falls on a missing value, it cannot be used, so the sample may end up with fewer than 20 values.',
    steps: [step('Model answer', txt('The large data set has gaps where values were not recorded. Selecting every third value can land on missing entries, so the sample may contain fewer than 20 values.'))],
  });
};

topic({
  id: 'large-data-set', area: 'stats', group: 'Data & sampling', order: 50,
  name: 'Large data set (Edexcel)', blurb: 'Use the Edexcel large data set: clean the data, find summary statistics, code values, check outliers and interpret results.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    const pools = {
      1: [['units', 4], ['cleanTr', 2], ['cleanData', 2], ['visibility', 2], ['facts', 2], ['sampling', 2], ['beaufort', 2]],
      2: [['sdSummary', 3], ['outlierIQR', 3], ['outlierMean3sd', 2], ['coding', 3], ['groupStats', 3], ['interpTable', 3], ['compareLocs', 2], ['interpret', 3], ['qualitative', 2], ['sampleGap', 2]],
      3: [['outlierBoundary', 2], ['SxxGrouped', 3], ['hypCorr', 3], ['modelCloud', 2], ['normalSun', 2], ['boxReason', 2], ['windMonth', 2], ['twoVarsNormal', 2]],
    };
    const name = wpick(r, pools[level]);
    return B[name](r);
  },
});
})(typeof window !== 'undefined' ? window : globalThis);
