/* small svg graph renderer, no libraries needed */
(function (root) {
'use strict';
let uid = 0;
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function niceStep(range, target) {
  if (!(range > 0)) return 1;
  const raw = range / target, mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return m * mag;
}
function tickList(min, max, target, fixedStep) {
  const st = fixedStep > 0 ? fixedStep : niceStep(max - min, target), start = Math.ceil((min - 1e-9) / st) * st, out = [];
  for (let v = start; v <= max + 1e-9; v += st) out.push(Math.round(v / st) * st);
  return { list: out, step: st };
}
function tickLabel(v, st) {
  const s = String(st < 1 ? Number(v.toFixed(Math.max(0, Math.ceil(-Math.log10(st)) + 1))) : Number(v.toFixed(6)));
  return s.replace('-', '−');
}
function prettyLabel(s) {
  s = String(s == null ? '' : s);
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\[,;! ]/g, ' ');
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\operatorname\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2');
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\sqrt\s*([a-zA-Z0-9])/g, '√$1');
  s = s.replace(/\^\{2\}/g, '²').replace(/\^\{3\}/g, '³').replace(/\^\{4\}/g, '⁴').replace(/\^\{5\}/g, '⁵').replace(/\^\{-1\}/g, '⁻¹');
  s = s.replace(/\^\{([^{}]*)\}/g, '^($1)');
  s = s.replace(/\\leq?\b/g, '≤').replace(/\\geq?\b/g, '≥').replace(/\\neq\b|\\ne\b/g, '≠').replace(/\\approx/g, '≈').replace(/\\pm/g, '±').replace(/\\times/g, '×').replace(/\\cdot/g, '·');
  s = s.replace(/\\pi/g, 'π');
  s = s.replace(/\\(sin|cos|tan|ln|log|sec|cot|cosec)/g, '$1');
  s = s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  return s;
}
function legend(entries, xRight, yTop, maxW) {
  if (!entries.length) return '';
  const longest = entries.reduce((n, e) => Math.max(n, prettyLabel(e.label).length), 0);
  const w = Math.min(maxW || 400, Math.max(158, 56 + longest * 6.4));
  const h = 14 + entries.length * 19, x = xRight - w, y = yTop;
  let s = '<g class="g-legend"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/>';
  entries.forEach((e, i) => {
    const yy = y + 17 + i * 19;
    s += '<line x1="' + (x + 10) + '" y1="' + yy + '" x2="' + (x + 32) + '" y2="' + yy + '" class="g-stroke ' + (e.cls || 'c1') + '"' + (e.dash ? ' stroke-dasharray="6 4"' : '') + '/>';
    s += '<text x="' + (x + 40) + '" y="' + (yy + 4) + '" class="g-legend-t">' + esc(prettyLabel(e.label)) + '</text>';
  });
  return s + '</g>';
}
function renderPlot(sp) {
  const W = 720, H = 430, m = { l: 54, r: 26, t: 28, b: 46 };
  let xmin = sp.xmin, xmax = sp.xmax, ymin = sp.ymin, ymax = sp.ymax;
  if (!(xmax > xmin)) { const c = Number(xmin) || 0; xmin = c - 1; xmax = c + 1; }
  if (!(ymax > ymin)) { const c = Number(ymin) || 0; ymin = c - 1; ymax = c + 1; }
  const pw = W - m.l - m.r, ph = H - m.t - m.b, id = 'gclip' + (++uid);
  if ((sp.circles && sp.circles.length) || (sp.ellipses && sp.ellipses.length)) {
    const wantX = (ymax - ymin) * pw / ph;
    if (xmax - xmin < wantX) { const c = (xmin + xmax) / 2; xmin = c - wantX / 2; xmax = c + wantX / 2; }
    else { const wantY = (xmax - xmin) * ph / pw, c = (ymin + ymax) / 2; ymin = c - wantY / 2; ymax = c + wantY / 2; }
  }
  const X = x => m.l + (x - xmin) / (xmax - xmin) * pw;
  const Y = y => m.t + (ymax - y) / (ymax - ymin) * ph;
  const yRange = ymax - ymin;
  let s = '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sp.aria || 'Graph') + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<defs><clipPath id="' + id + '"><rect x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '"/></clipPath></defs>';
  s += '<rect class="g-bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="14"/>';
  const xt = tickList(xmin, xmax, 8, sp.gridStep), yt = tickList(ymin, ymax, 6, sp.gridStep);
  // background grid
  s += '<g class="g-grid">';
  xt.list.forEach(v => { s += '<line x1="' + X(v).toFixed(1) + '" y1="' + m.t + '" x2="' + X(v).toFixed(1) + '" y2="' + (m.t + ph) + '"/>'; });
  yt.list.forEach(v => { s += '<line x1="' + m.l + '" y1="' + Y(v).toFixed(1) + '" x2="' + (m.l + pw) + '" y2="' + Y(v).toFixed(1) + '"/>'; });
  s += '</g>';
  // numbers on the axes
  s += '<g class="g-ticks">';
  xt.list.forEach(v => { s += '<text x="' + X(v).toFixed(1) + '" y="' + (m.t + ph + 20) + '" text-anchor="middle">' + tickLabel(v, xt.step) + '</text>'; });
  yt.list.forEach(v => { s += '<text x="' + (m.l - 9) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + tickLabel(v, yt.step) + '</text>'; });
  s += '</g>';
  // draw the axes through zero when they fit
  if (ymin < 0 && ymax > 0) s += '<line class="g-axis" x1="' + m.l + '" y1="' + Y(0).toFixed(1) + '" x2="' + (m.l + pw) + '" y2="' + Y(0).toFixed(1) + '"/>';
  if (xmin < 0 && xmax > 0) s += '<line class="g-axis" x1="' + X(0).toFixed(1) + '" y1="' + m.t + '" x2="' + X(0).toFixed(1) + '" y2="' + (m.t + ph) + '"/>';
  if (sp.xlabel) s += '<text class="g-axislabel" x="' + (m.l + pw - 4) + '" y="' + (m.t + ph + 38) + '" text-anchor="end">' + esc(sp.xlabel) + '</text>';
  if (sp.ylabel) s += '<text class="g-axislabel" x="' + m.l + '" y="' + (m.t - 10) + '">' + esc(sp.ylabel) + '</text>';
  s += '<g clip-path="url(#' + id + ')">';
  // shaded area under or between curves
  (sp.shaded || []).forEach(sh => {
    const a = sh.a, b = sh.b, N = 70, base = sh.g || (() => 0);
    let top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const x = a + (b - a) * i / N;
      let y = sh.fn(x); const yb = base(x);
      if (!isFinite(y)) y = yb;
      top.push([X(x), Y(y)]); bot.push([X(x), Y(yb)]);
    }
    const pts = top.concat(bot.reverse()).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    s += '<polygon class="g-shade ' + (sh.cls || 's1') + '" points="' + pts + '"/>';
    if (sh.label) {
      const xm = (a + b) / 2, ym = sh.fn(xm), ybm = base(xm);
      s += '<text class="g-shade-t" x="' + X(xm).toFixed(1) + '" y="' + Y((ym + ybm) / 2 + (sh.labelDy || 0)).toFixed(1) + '" text-anchor="middle">' + esc(sh.label) + '</text>';
    }
  });
  // trapezium strips
  (sp.trapeziums || []).forEach(tp => {
    const a = tp.a, b = tp.b, n = tp.n, h = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const x0 = a + i * h, x1 = x0 + h, y0 = tp.fn(x0), y1 = tp.fn(x1);
      if (![y0, y1].every(isFinite)) continue;
      s += '<polygon class="g-trap" points="' + [X(x0), Y(0), X(x0), Y(y0), X(x1), Y(y1), X(x1), Y(0)].map((v, k) => v.toFixed(1)).join(',') + '"/>';
    }
  });
  // circles and ellipses
  (sp.circles || []).forEach(c => {
    s += '<ellipse class="g-curve c' + (c.cls || 1) + '" cx="' + X(c.x).toFixed(1) + '" cy="' + Y(c.y).toFixed(1) + '" rx="' + ((c.r) / (xmax - xmin) * pw).toFixed(1) + '" ry="' + ((c.r) / (ymax - ymin) * ph).toFixed(1) + '" fill="none"/>';
  });
  (sp.ellipses || []).forEach(e => {
    s += '<ellipse class="g-curve c' + (e.cls || 1) + '" cx="' + X(e.x).toFixed(1) + '" cy="' + Y(e.y).toFixed(1) + '" rx="' + (e.rx / (xmax - xmin) * pw).toFixed(1) + '" ry="' + (e.ry / (ymax - ymin) * ph).toFixed(1) + '" fill="none"/>';
  });
  // function curves
  (sp.curves || []).forEach(cv => {
    const a = cv.from !== undefined ? cv.from : xmin, b = cv.to !== undefined ? cv.to : xmax, N = cv.samples || 320;
    let d = '', pen = false, prevY = null;
    for (let i = 0; i <= N; i++) {
      const x = a + (b - a) * i / N, y = cv.fn(x);
      if (!isFinite(y) || Math.abs(y) > Math.max(Math.abs(ymin), Math.abs(ymax), yRange) * 30 + 100) { pen = false; prevY = null; continue; }
      if (prevY !== null && Math.abs(y - prevY) > yRange * 1.6) { pen = false; }
      const px = X(x).toFixed(1), py = Y(y).toFixed(1);
      d += (pen ? 'L' : 'M') + px + ' ' + py + ' ';
      pen = true; prevY = y;
    }
    s += '<path class="g-curve c' + (cv.cls || 1) + '" d="' + d.trim() + '"' + (cv.dash ? ' stroke-dasharray="7 5"' : '') + '/>';
  });
  // straight line bits
  (sp.segments || []).forEach(sg => {
    s += '<line class="g-line c' + (sg.cls || 2) + '" x1="' + X(sg.x1).toFixed(1) + '" y1="' + Y(sg.y1).toFixed(1) + '" x2="' + X(sg.x2).toFixed(1) + '" y2="' + Y(sg.y2).toFixed(1) + '"' + (sg.dash ? ' stroke-dasharray="7 5"' : '') + '/>';
  });
  // guide lines
  (sp.vlines || []).forEach(v => {
    s += '<line class="g-guide c' + (v.cls || 4) + '" x1="' + X(v.x).toFixed(1) + '" y1="' + m.t + '" x2="' + X(v.x).toFixed(1) + '" y2="' + (m.t + ph) + '" stroke-dasharray="4 4"/>';
    if (v.label) s += '<text class="g-point-t" x="' + (X(v.x) + 6).toFixed(1) + '" y="' + (m.t + 16) + '">' + esc(v.label) + '</text>';
  });
  (sp.hlines || []).forEach(v => {
    s += '<line class="g-guide c' + (v.cls || 4) + '" x1="' + m.l + '" y1="' + Y(v.y).toFixed(1) + '" x2="' + (m.l + pw) + '" y2="' + Y(v.y).toFixed(1) + '" stroke-dasharray="4 4"/>';
  });
  // plotted points
  (sp.points || []).forEach(pt => {
    s += '<circle class="g-point c' + (pt.cls || 2) + '" cx="' + X(pt.x).toFixed(1) + '" cy="' + Y(pt.y).toFixed(1) + '" r="5.5"/>';
    if (pt.label) {
      const anchor = (pt.x > (xmin + xmax) / 2 + (xmax - xmin) * 0.25) ? 'end' : 'start';
      const dx = anchor === 'end' ? -9 : 9;
      s += '<text class="g-point-t" x="' + (X(pt.x) + dx).toFixed(1) + '" y="' + (Y(pt.y) - 9).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(pt.label) + '</text>';
    }
  });
  s += '</g>';
  s += '<rect class="g-frame" x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '" fill="none"/>';
  const leg = (sp.curves || []).filter(c => c.label).map(c => ({ label: c.label, cls: 'c' + (c.cls || 1), dash: c.dash }));
  s += legend(leg.slice(0, 4), m.l + pw - 8, m.t + 8, pw - 16);
  s += '</svg>';
  return s;
}
function renderBox(sp) {
  const W = 720, H = 196, m = { l: 38, r: 34, t: 26, b: 46 };
  const vals = [sp.min, sp.q1, sp.med, sp.q3, sp.max].concat(sp.outliers || []);
  let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  const pad = Math.max(1, (hi - lo) * 0.12); lo -= pad; hi += pad;
  if (sp.xmin !== undefined) lo = sp.xmin; if (sp.xmax !== undefined) hi = sp.xmax;
  if (!(hi > lo)) { const c = Number(lo) || 0; lo = c - 1; hi = c + 1; }
  const pw = W - m.l - m.r, cy = m.t + 58;
  const X = v => m.l + (v - lo) / (hi - lo) * pw;
  const t = tickList(lo, hi, 8);
  let s = '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sp.aria || 'Box plot') + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect class="g-bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="14"/>';
  s += '<line class="g-axis" x1="' + m.l + '" y1="' + (cy + 44) + '" x2="' + (m.l + pw) + '" y2="' + (cy + 44) + '"/>';
  t.list.forEach(v => {
    s += '<line class="g-axis" x1="' + X(v).toFixed(1) + '" y1="' + (cy + 44) + '" x2="' + X(v).toFixed(1) + '" y2="' + (cy + 50) + '"/>';
    s += '<text class="g-tick" x="' + X(v).toFixed(1) + '" y="' + (cy + 68) + '" text-anchor="middle">' + tickLabel(v, t.step) + '</text>';
  });
  const x1 = X(sp.q1), x3 = X(sp.q3), xm = X(sp.med), xlo = X(sp.min), xhi = X(sp.max), bh = 25;
  s += '<line class="g-whisker" x1="' + xlo.toFixed(1) + '" y1="' + cy + '" x2="' + x1.toFixed(1) + '" y2="' + cy + '"/>';
  s += '<line class="g-whisker" x1="' + x3.toFixed(1) + '" y1="' + cy + '" x2="' + xhi.toFixed(1) + '" y2="' + cy + '"/>';
  s += '<line class="g-whisker" x1="' + xlo.toFixed(1) + '" y1="' + (cy - 15) + '" x2="' + xlo.toFixed(1) + '" y2="' + (cy + 15) + '"/>';
  s += '<line class="g-whisker" x1="' + xhi.toFixed(1) + '" y1="' + (cy - 15) + '" x2="' + xhi.toFixed(1) + '" y2="' + (cy + 15) + '"/>';
  s += '<rect class="g-box" x="' + x1.toFixed(1) + '" y="' + (cy - bh) + '" width="' + Math.max(1, x3 - x1).toFixed(1) + '" height="' + (2 * bh) + '" rx="3"/>';
  s += '<line class="g-median" x1="' + xm.toFixed(1) + '" y1="' + (cy - bh) + '" x2="' + xm.toFixed(1) + '" y2="' + (cy + bh) + '"/>';
  (sp.outliers || []).forEach(o => {
    s += '<circle class="g-outlier" cx="' + X(o).toFixed(1) + '" cy="' + cy + '" r="5"/><text class="g-point-t" x="' + X(o).toFixed(1) + '" y="' + (cy - 16) + '" text-anchor="middle">' + esc(String(o)) + '</text>';
  });
  if (sp.xlabel) s += '<text class="g-axislabel" x="' + (m.l + pw - 4) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(sp.xlabel) + '</text>';
  if (sp.labels) {
    s += '<text class="g-point-t" x="' + xlo.toFixed(1) + '" y="' + (cy - 24) + '" text-anchor="middle">' + esc(sp.labels.min || '') + '</text>';
    s += '<text class="g-point-t" x="' + xhi.toFixed(1) + '" y="' + (cy - 24) + '" text-anchor="middle">' + esc(sp.labels.max || '') + '</text>';
  }
  return s + '</svg>';
}
function renderHist(sp) {
  const W = 720, H = 400, m = { l: 58, r: 26, t: 26, b: 50 };
  const bars = sp.bars, xmin = bars[0].lo, xmax = bars[bars.length - 1].hi;
  const maxFd = Math.max.apply(null, bars.map(b => b.fd));
  const ymax = maxFd > 0 ? niceStep(maxFd * 1.15, 5) * Math.ceil(maxFd * 1.15 / niceStep(maxFd * 1.15, 5)) : 1;
  const pw = W - m.l - m.r, ph = H - m.t - m.b, xSpan = (xmax > xmin) ? (xmax - xmin) : 1;
  const X = x => m.l + (x - xmin) / xSpan * pw, Y = y => m.t + (ymax - y) / ymax * ph;
  const xt = tickList(xmin, xmax, 8, sp.gridStep), yt = tickList(0, ymax, 5);
  let s = '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sp.aria || 'Histogram') + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect class="g-bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="14"/><g class="g-grid">';
  yt.list.forEach(v => { s += '<line x1="' + m.l + '" y1="' + Y(v).toFixed(1) + '" x2="' + (m.l + pw) + '" y2="' + Y(v).toFixed(1) + '"/>'; });
  s += '</g>';
  bars.forEach(b => {
    const x = X(b.lo), y = Y(b.fd), w = X(b.hi) - X(b.lo), h = Y(0) - y;
    s += '<rect class="g-bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"><title>fd = ' + esc(String(b.fd)) + '</title></rect>';
    if (b.fd > 0) s += '<text class="g-point-t" x="' + (x + w / 2).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" text-anchor="middle">' + esc(String(b.fd)) + '</text>';
  });
  s += '<rect class="g-frame" x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '" fill="none"/><g class="g-ticks">';
  xt.list.forEach(v => { s += '<text x="' + X(v).toFixed(1) + '" y="' + (m.t + ph + 20) + '" text-anchor="middle">' + tickLabel(v, xt.step) + '</text>'; });
  yt.list.forEach(v => { s += '<text x="' + (m.l - 9) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + tickLabel(v, yt.step) + '</text>'; });
  s += '</g>';
  if (sp.xlabel) s += '<text class="g-axislabel" x="' + (m.l + pw - 4) + '" y="' + (H - 10) + '" text-anchor="end">' + esc(sp.xlabel) + '</text>';
  if (sp.ylabel) s += '<text class="g-axislabel" x="' + m.l + '" y="' + (m.t - 10) + '">' + esc(sp.ylabel) + '</text>';
  return s + '</svg>';
}
function renderTree(sp) {
  const W = 720, H = 360;
  const nodes = sp.nodes || [], edges = sp.edges || [];
  const byId = {};
  nodes.forEach(n => { byId[n.id] = n; });
  let s = '<svg class="graph-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sp.aria || 'Tree diagram') + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect class="g-bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="14"/>';
  edges.forEach(e => {
    const a = byId[e.from], b = byId[e.to];
    if (!a || !b) return;
    s += '<line class="g-line c' + (e.cls || 2) + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>';
    if (e.label) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      s += '<text class="g-point-t" x="' + mx + '" y="' + (my - 6) + '" text-anchor="middle">' + esc(prettyLabel(e.label)) + '</text>';
    }
  });
  nodes.forEach(n => {
    s += '<circle class="g-point c' + (n.cls || 2) + '" cx="' + n.x + '" cy="' + n.y + '" r="16"/>';
    if (n.label) s += '<text class="g-point-t" x="' + n.x + '" y="' + (n.y + 5) + '" text-anchor="middle">' + esc(prettyLabel(n.label)) + '</text>';
  });
  return s + '</svg>';
}
function render(spec) {
  if (!spec) return '';
  try {
    if (spec.type === 'box') return renderBox(spec);
    if (spec.type === 'hist') return renderHist(spec);
    if (spec.type === 'tree') return renderTree(spec);
    return renderPlot(spec);
  } catch (e) { return ''; }
}
root.MCGraph = { render, renderPlot, renderBox, renderHist, renderTree, niceStep };
})(typeof window !== 'undefined' ? window : globalThis);
