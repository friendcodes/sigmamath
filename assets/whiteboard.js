/* SigmaMath whiteboard. Shared by the website and the iPad offline edition.
   One full-screen board with the current question shown in the middle, behind
   your ink, like a picture on the board. Supports pen, highlighter, erasers,
   shapes, text, zoom and pan (Pan tool, right-click drag, middle-click drag,
   wheel, or two-finger touch), graph paper, and images (add, paste, drag and
   drop, move, resize and crop). */
(function (root) {
'use strict';

var STORE_KEY = 'sigmamath_whiteboard_v3';
var LEGACY_WEB_KEY = 'sigmamath_web_whiteboard_v1';
var LEGACY_IPAD_KEY = 'sigmamath_ipad_whiteboard_v2';
var LEGACY_IPAD_V1_KEY = 'sigmamath_ipad_whiteboard_v1';
var MAX_UNDO = 40;
var MIN_ZOOM = 0.4;
var MAX_ZOOM = 4;
var HANDLE = 14;
var COLOURS = ['#20223a', '#d93025', '#1a73e8', '#12805c', '#7c3aed', '#ea7a17', '#f2c200'];
var COLOUR_NAMES = ['Ink black', 'Red', 'Blue', 'Green', 'Purple', 'Orange', 'Yellow'];
var TOOLS = [
  ['select', 'Select', 'Select, move, resize and crop pictures'],
  ['pen', 'Pen', 'Pen'],
  ['highlighter', 'Highlight', 'Highlighter'],
  ['eraser-pixel', 'Erase', 'Pixel eraser'],
  ['eraser-stroke', 'Clear stroke', 'Whole stroke eraser'],
  ['line', 'Line', 'Line'],
  ['arrow', 'Arrow', 'Arrow'],
  ['rect', 'Box', 'Rectangle'],
  ['ellipse', 'Circle', 'Ellipse'],
  ['text', 'Text', 'Text'],
  ['pan', 'Pan', 'Pan the board']
];

var store = { version: 3, boards: {} };
var boardKey = 'board';
var items = [];
var paper = 'plain';
var gridSize = 38;
var view = { x: 0, y: 0, scale: 1 };
var tool = 'pen';
var colour = '#20223a';
var width = 4;
var eraserSize = 24;
var undoStack = [];
var redoStack = [];
var active = null;
var pointer = null;
var selected = null;
var cropMode = false;
var cropRect = null;
var touches = {};
var gesture = null;
var imgCache = {};
var dom = null, cv = null, g = null, stage = null, qPane = null, qBody = null, textRow = null, textInput = null;
var saveTimer = 0, drawQueued = false;
var questionAvailable = false;
var questionShown = false;

function uid() { return 'w' + Math.random().toString(36).slice(2, 10); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function dims() { var r = cv.getBoundingClientRect(); return { w: r.width, h: r.height }; }
function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function dpr() { return Math.max(1, Math.min(3, window.devicePixelRatio || 1)); }
function toScreen(p) {
  var d = dims();
  return { x: p.x * d.w * view.scale + view.x, y: p.y * d.h * view.scale + view.y };
}
function screenToN(x, y) {
  var d = dims();
  return { x: (x - view.x) / Math.max(1, d.w * view.scale), y: (y - view.y) / Math.max(1, d.h * view.scale) };
}

/* ---------- question lookup ---------- */
function currentCard() {
  var sels = ['#questionHost .qcard', '#revisitCardHost .qcard', '#testQuestionHost .qcard', '#problemHost .qcard', '#tmuaHost #tmuaCard', '#tmuaHost .qcard'];
  for (var i = 0; i < sels.length; i++) {
    var els = document.querySelectorAll(sels[i]);
    for (var j = 0; j < els.length; j++) {
      if (els[j].offsetParent !== null) return els[j];
    }
  }
  return null;
}
function keyForCard(card) {
  if (!card) return 'board';
  var boardKey = card.getAttribute && card.getAttribute('data-board-key');
  if (boardKey) return boardKey;
  var code = card.querySelector('.qcode');
  var name = code && code.textContent ? code.textContent.trim() : '';
  if (!name) {
    var topic = card.querySelector('.pill-topic');
    name = topic ? topic.textContent.trim() : '';
  }
  return name || 'question';
}

/* ---------- persistence ---------- */
function cleanItems(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(function (it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type === 'ink' || it.type === 'highlight') {
      return Array.isArray(it.points) && it.points.length > 0 && it.points.every(function (p) { return p && isFinite(+p.x) && isFinite(+p.y); });
    }
    if (it.type === 'shape') {
      return typeof it.shape === 'string' && isFinite(+it.x1) && isFinite(+it.y1) && isFinite(+it.x2) && isFinite(+it.y2);
    }
    if (it.type === 'text') return typeof it.text === 'string' && isFinite(+it.x) && isFinite(+it.y);
    if (it.type === 'image') {
      return typeof it.src === 'string' && it.src.indexOf('data:image') === 0 &&
        isFinite(+it.x) && isFinite(+it.y) && isFinite(+it.w) && isFinite(+it.h) && +it.w > 0 && +it.h > 0;
    }
    return false;
  });
}
function cleanBoard(b) {
  if (!b || typeof b !== 'object') return null;
  var cleaned = cleanItems(b.items);
  var paperMode = b.paper === 'graph' ? 'graph' : 'plain';
  if (!cleaned.length && paperMode === 'plain') return null;
  return { items: cleaned, paper: paperMode, grid: clamp(Number(b.grid) || 38, 12, 120) };
}
function migrateLegacy() {
  var web = null;
  try { web = JSON.parse(localStorage.getItem(LEGACY_WEB_KEY) || 'null'); } catch (e) { web = null; }
  if (web && typeof web === 'object' && web.boards && typeof web.boards === 'object') {
    Object.keys(web.boards).forEach(function (k) {
      var b = cleanBoard(web.boards[k]);
      if (b) store.boards[k] = b;
    });
    if (Object.keys(store.boards).length) return;
  }
  var ipad = null;
  try { ipad = JSON.parse(localStorage.getItem(LEGACY_IPAD_KEY) || 'null'); } catch (e) { ipad = null; }
  if (ipad && typeof ipad === 'object' && !Array.isArray(ipad)) {
    var shared = cleanBoard({ items: ipad.items, paper: ipad.bg === 'graph' ? 'graph' : 'plain', grid: 38 });
    if (shared) store.boards.__shared__ = shared;
    if (Object.keys(store.boards).length) return;
  }
  var old = null;
  try { old = JSON.parse(localStorage.getItem(LEGACY_IPAD_V1_KEY) || 'null'); } catch (e) { old = null; }
  if (Array.isArray(old)) {
    var strokes = old.filter(function (s) { return s && Array.isArray(s.points) && s.points.length; }).map(function (s) {
      return {
        id: uid(), type: 'ink', colour: s.colour || '#20223a', width: clamp(Number(s.width) || 4, 1, 40),
        points: s.points.map(function (p) { return { x: Number(p.x) || 0, y: Number(p.y) || 0 }; })
      };
    });
    if (strokes.length) store.boards.__shared__ = { items: strokes, paper: 'plain', grid: 38 };
  }
}
function loadStore() {
  store = { version: 3, boards: {} };
  var raw = null;
  try { raw = localStorage.getItem(STORE_KEY); } catch (e) { raw = null; }
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.boards && typeof parsed.boards === 'object') {
        Object.keys(parsed.boards).forEach(function (k) {
          var b = cleanBoard(parsed.boards[k]);
          if (b) store.boards[k] = b;
        });
        return;
      }
    } catch (e) { /* ignore corrupt data and try the old keys */ }
  }
  migrateLegacy();
}
function currentBoard() {
  if (!store.boards[boardKey]) store.boards[boardKey] = { items: [], paper: 'plain', grid: 38 };
  var b = store.boards[boardKey];
  if (!Array.isArray(b.items)) b.items = [];
  b.paper = b.paper === 'graph' ? 'graph' : 'plain';
  b.grid = clamp(Number(b.grid) || 38, 12, 120);
  return b;
}
function saveNow() {
  var b = currentBoard();
  b.items = items;
  b.paper = paper;
  b.grid = gridSize;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    setStatus('Saved');
  } catch (e) {
    setStatus('Not saved: browser storage is full. Delete a picture to save again.');
  }
}
function queueSave() {
  setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () { saveTimer = 0; saveNow(); }, 250);
}
function setStatus(msg) {
  var el = dom && dom.querySelector('#swb-status');
  if (el) el.textContent = msg || '';
}

/* ---------- images ---------- */
function getImage(src, onload) {
  var img = imgCache[src];
  if (img && img.complete) return img;
  if (!img) {
    img = new Image();
    img.src = src;
    imgCache[src] = img;
    img.addEventListener('load', function () { queueDraw(); });
  }
  if (onload) img.onload = onload;
  return img;
}

/* ---------- drawing ---------- */
function drawGrid(w, h) {
  var step = gridSize * view.scale;
  while (step < 8) step *= 2;
  var ox = view.x, oy = view.y;
  var startX = ox - Math.ceil(ox / step) * step;
  var startY = oy - Math.ceil(oy / step) * step;
  g.lineWidth = 1;
  for (var x = startX; x <= w + step; x += step) {
    var major = Math.round((x - ox) / step) % 5 === 0;
    g.strokeStyle = major ? '#c8d7f3' : '#e2eafb';
    g.beginPath(); g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, h); g.stroke();
  }
  for (var y = startY; y <= h + step; y += step) {
    var majorY = Math.round((y - oy) / step) % 5 === 0;
    g.strokeStyle = majorY ? '#c8d7f3' : '#e2eafb';
    g.beginPath(); g.moveTo(0, Math.round(y) + 0.5); g.lineTo(w, Math.round(y) + 0.5); g.stroke();
  }
  g.strokeStyle = '#8fa8da'; g.lineWidth = 2;
  if (ox >= 0 && ox <= w) { g.beginPath(); g.moveTo(Math.round(ox) + 0.5, 0); g.lineTo(Math.round(ox) + 0.5, h); g.stroke(); }
  if (oy >= 0 && oy <= h) { g.beginPath(); g.moveTo(0, Math.round(oy) + 0.5); g.lineTo(w, Math.round(oy) + 0.5); g.stroke(); }
}
function paint(it) {
  if (!it) return;
  var d = dims();
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = it.colour || '#20223a'; g.fillStyle = it.colour || '#20223a';
  if (it.type === 'image') {
    var img = getImage(it.src);
    if (!img.complete || !img.naturalWidth) { g.restore(); return; }
    var c = it.crop && isFinite(it.crop.x) && isFinite(it.crop.w) ? it.crop : { x: 0, y: 0, w: 1, h: 1 };
    if (!(c.w > 0) || !(c.h > 0)) c = { x: 0, y: 0, w: 1, h: 1 };
    var p = toScreen({ x: it.x, y: it.y });
    var iw = it.w * d.w * view.scale, ih = it.h * d.h * view.scale;
    try {
      g.drawImage(img, c.x * img.naturalWidth, c.y * img.naturalHeight, c.w * img.naturalWidth, c.h * img.naturalHeight, p.x, p.y, iw, ih);
    } catch (e) { /* image is not ready yet */ }
  } else if (it.type === 'text') {
    var tp = toScreen({ x: it.x, y: it.y });
    g.font = '700 ' + Math.max(10, (it.size || 24) * view.scale) + 'px "Outfit","Trebuchet MS","Segoe UI",sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText(it.text || '', tp.x, tp.y);
  } else if (it.type === 'shape') {
    var a = toScreen({ x: it.x1, y: it.y1 }), b = toScreen({ x: it.x2, y: it.y2 });
    g.lineWidth = Math.max(0.8, (it.width || 3) * view.scale);
    if (it.shape === 'line' || it.shape === 'arrow') {
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      if (it.shape === 'arrow') {
        var ang = Math.atan2(b.y - a.y, b.x - a.x), head = Math.max(10, g.lineWidth * 3.2);
        g.beginPath(); g.moveTo(b.x, b.y);
        g.lineTo(b.x - head * Math.cos(ang - 0.42), b.y - head * Math.sin(ang - 0.42));
        g.lineTo(b.x - head * Math.cos(ang + 0.42), b.y - head * Math.sin(ang + 0.42));
        g.closePath(); g.fill();
      }
    } else if (it.shape === 'rect') {
      g.beginPath(); g.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)); g.stroke();
    } else if (it.shape === 'ellipse') {
      g.beginPath();
      g.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.max(0.5, Math.abs(b.x - a.x) / 2), Math.max(0.5, Math.abs(b.y - a.y) / 2), 0, 0, Math.PI * 2);
      g.stroke();
    }
  } else {
    var pts = (it.points || []).map(function (pt) { return toScreen(pt); });
    if (!pts.length) { g.restore(); return; }
    var lw = Math.max(0.8, (it.width || 4) * view.scale);
    if (it.type === 'highlight') {
      g.globalAlpha = clamp(it.alpha === undefined ? 0.32 : it.alpha, 0.08, 0.7);
      lw = Math.max(8, lw * 2.6);
    }
    g.lineWidth = lw;
    if (pts.length === 1) {
      g.beginPath(); g.arc(pts[0].x, pts[0].y, Math.max(lw / 2, 0.5), 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) {
        var mid = { x: (pts[i - 1].x + pts[i].x) / 2, y: (pts[i - 1].y + pts[i].y) / 2 };
        if (i === 1) g.lineTo(pts[i].x, pts[i].y);
        else g.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, mid.x, mid.y);
      }
      g.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      g.stroke();
    }
  }
  g.restore();
}
function itemRect(it) {
  var d = dims();
  return {
    x: it.x * d.w * view.scale + view.x, y: it.y * d.h * view.scale + view.y,
    w: it.w * d.w * view.scale, h: it.h * d.h * view.scale
  };
}
function handlePoints(it) {
  var r = itemRect(it);
  return {
    nw: { x: r.x, y: r.y }, ne: { x: r.x + r.w, y: r.y },
    sw: { x: r.x, y: r.y + r.h }, se: { x: r.x + r.w, y: r.y + r.h }, rect: r
  };
}
function drawSelection() {
  if (!selected) return;
  var hp = handlePoints(selected);
  g.save();
  g.strokeStyle = '#6a4bf2'; g.lineWidth = 2; g.setLineDash([6, 4]);
  g.strokeRect(hp.rect.x, hp.rect.y, hp.rect.w, hp.rect.h);
  g.setLineDash([]);
  g.fillStyle = '#fff';
  ['nw', 'ne', 'sw', 'se'].forEach(function (k) {
    g.fillRect(hp[k].x - HANDLE / 2, hp[k].y - HANDLE / 2, HANDLE, HANDLE);
    g.strokeRect(hp[k].x - HANDLE / 2, hp[k].y - HANDLE / 2, HANDLE, HANDLE);
  });
  g.restore();
}
function draw() {
  if (!cv || !g || !dom || dom.hidden) return;
  var d = dims();
  if (!d.w || !d.h) return;
  var ratio = dpr();
  var w = Math.round(d.w * ratio), h = Math.round(d.h * ratio);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, d.w, d.h);
  if (paper === 'graph') drawGrid(d.w, d.h);
  for (var i = 0; i < items.length; i++) paint(items[i]);
  if (active) paint(active);
  if (selected && tool === 'select') drawSelection();
  if (cropRect) {
    g.save(); g.strokeStyle = '#d93025'; g.lineWidth = 2; g.setLineDash([5, 3]);
    g.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h); g.restore();
  }
}
function queueDraw() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(function () { drawQueued = false; draw(); });
}

/* ---------- history ---------- */
function snapshot() {
  undoStack.push(JSON.stringify(items));
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  redoStack = [];
  updateHistoryButtons();
}
function ensureSnapshot() {
  if (!pointer || pointer.snapped) return;
  pointer.snapped = true;
  snapshot();
}
function dropSnapshot() {
  if (!pointer || !pointer.snapped) return;
  pointer.snapped = false;
  undoStack.pop();
  updateHistoryButtons();
}
function undo() {
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(items));
  items = JSON.parse(undoStack.pop());
  var b = currentBoard(); b.items = items;
  selected = null; cropMode = false; updateControls();
  draw(); queueSave(); updateHistoryButtons();
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(items));
  items = JSON.parse(redoStack.pop());
  var b = currentBoard(); b.items = items;
  selected = null; cropMode = false; updateControls();
  draw(); queueSave(); updateHistoryButtons();
}
function updateHistoryButtons() {
  if (!dom) return;
  dom.querySelector('#swb-undo').disabled = !undoStack.length;
  dom.querySelector('#swb-redo').disabled = !redoStack.length;
}

/* ---------- hit testing ---------- */
function inside(p, it) {
  var r = itemRect(it);
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}
function topImage(p) {
  for (var i = items.length - 1; i >= 0; i--) {
    if (items[i].type === 'image' && inside(p, items[i])) return items[i];
  }
  return null;
}
function hitHandle(it, p) {
  var hp = handlePoints(it);
  var keys = ['nw', 'ne', 'sw', 'se'];
  for (var i = 0; i < keys.length; i++) {
    if (Math.abs(p.x - hp[keys[i]].x) <= HANDLE && Math.abs(p.y - hp[keys[i]].y) <= HANDLE) return keys[i];
  }
  return null;
}
function segDist(p, a, b) {
  var dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  if (!l) return Math.hypot(p.x - a.x, p.y - a.y);
  var t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
function lineWidthFor(it) {
  var w = (it.width || 4) * view.scale;
  if (it.type === 'highlight') w = Math.max(8, w * 2.6);
  return w;
}
function itemDistance(item, p) {
  if (item.type === 'shape') {
    return segDist(p, toScreen({ x: item.x1, y: item.y1 }), toScreen({ x: item.x2, y: item.y2 }));
  }
  if (item.type === 'text') {
    var tp = toScreen({ x: item.x, y: item.y });
    var fs = Math.max(10, (item.size || 24) * view.scale);
    var wdt = Math.max(12, String(item.text || '').length * fs * 0.55);
    if (p.x >= tp.x && p.x <= tp.x + wdt && p.y >= tp.y && p.y <= tp.y + fs) return 0;
    return Math.min(segDist(p, tp, { x: tp.x + wdt, y: tp.y }), segDist(p, { x: tp.x, y: tp.y + fs }, { x: tp.x + wdt, y: tp.y + fs }));
  }
  if (item.type === 'image') return Infinity;
  var pts = (item.points || []).map(function (pt) { return toScreen(pt); });
  if (!pts.length) return Infinity;
  if (pts.length === 1) return Math.hypot(p.x - pts[0].x, p.y - pts[0].y);
  var best = Infinity;
  for (var i = 1; i < pts.length; i++) best = Math.min(best, segDist(p, pts[i - 1], pts[i]));
  return best;
}
function erasePixel(pathScreen, radius) {
  var next = [], changed = false;
  items.forEach(function (item) {
    if (item.type === 'ink' || item.type === 'highlight') {
      var parts = [], run = [], pts = item.points || [];
      function flush() { if (run.length) { parts.push(run); run = []; } }
      for (var i = 0; i < pts.length; i++) {
        var sp = toScreen(pts[i]), hit = false;
        for (var j = 0; j < pathScreen.length; j++) {
          var d = j === 0 ? Math.hypot(sp.x - pathScreen[j].x, sp.y - pathScreen[j].y) : segDist(sp, pathScreen[j - 1], pathScreen[j]);
          if (d <= radius) { hit = true; break; }
        }
        if (hit) { changed = true; flush(); } else { run.push(pts[i]); }
      }
      flush();
      parts.forEach(function (runPts) {
        next.push({ id: uid(), type: item.type, colour: item.colour, width: item.width, alpha: item.alpha, points: runPts });
      });
    } else {
      var hitAny = false;
      for (var k = 0; k < pathScreen.length; k++) {
        if (itemDistance(item, pathScreen[k]) <= radius + lineWidthFor(item) / 2) { hitAny = true; break; }
      }
      if (hitAny) changed = true; else next.push(item);
    }
  });
  if (changed) { items.length = 0; Array.prototype.push.apply(items, next); }
  return changed;
}
function eraseStroke(pathScreen, radius) {
  var out = [], changed = false;
  items.forEach(function (item) {
    var hit = false;
    for (var k = 0; k < pathScreen.length && !hit; k++) {
      if (itemDistance(item, pathScreen[k]) <= radius + lineWidthFor(item) / 2) hit = true;
    }
    if (hit) changed = true; else out.push(item);
  });
  if (changed) { items.length = 0; Array.prototype.push.apply(items, out); }
  return changed;
}
function applyCrop() {
  if (!selected || !cropRect) return;
  var r = itemRect(selected), it = selected, d = dims();
  var x0 = clamp(Math.min(cropRect.x, cropRect.x + cropRect.w), r.x, r.x + r.w);
  var y0 = clamp(Math.min(cropRect.y, cropRect.y + cropRect.h), r.y, r.y + r.h);
  var x1 = clamp(Math.max(cropRect.x, cropRect.x + cropRect.w), r.x, r.x + r.w);
  var y1 = clamp(Math.max(cropRect.y, cropRect.y + cropRect.h), r.y, r.y + r.h);
  if (x1 - x0 < 8 || y1 - y0 < 8) { cropRect = null; cropMode = false; updateControls(); return; }
  var fx = (x0 - r.x) / r.w, fy = (y0 - r.y) / r.h, fw = (x1 - x0) / r.w, fh = (y1 - y0) / r.h;
  snapshot();
  var c = it.crop && isFinite(it.crop.x) && isFinite(it.crop.w) ? it.crop : { x: 0, y: 0, w: 1, h: 1 };
  it.crop = { x: clamp(c.x + fx * c.w, 0, 1), y: clamp(c.y + fy * c.h, 0, 1), w: clamp(fw * c.w, 0.001, 1), h: clamp(fh * c.h, 0.001, 1) };
  var p0 = screenToN(x0, y0), p1 = screenToN(x1, y1);
  it.x = p0.x; it.y = p0.y; it.w = p1.x - p0.x; it.h = p1.y - p0.y;
  if (!(d.w > 0) || !(d.h > 0)) { cropRect = null; cropMode = false; return; }
  cropRect = null; cropMode = false;
  updateControls(); draw(); queueSave();
}

/* ---------- images in ---------- */
function addImage(src) {
  var img = getImage(src, function () { queueDraw(); });
  function place() {
    var d = dims();
    var nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
    var ratio = nw / nh;
    var boxW = d.w * 0.7, boxH = d.h * 0.7;
    var drawW = boxW, drawH = drawW / ratio;
    if (drawH > boxH) { drawH = boxH; drawW = drawH * ratio; }
    if (!drawW || !drawH) { drawW = d.w * 0.5; drawH = d.h * 0.5; }
    var it = {
      id: uid(), type: 'image', src: src,
      x: (1 - drawW / d.w) / 2, y: (1 - drawH / d.h) / 2,
      w: drawW / d.w, h: drawH / d.h, crop: { x: 0, y: 0, w: 1, h: 1 }
    };
    snapshot();
    items.push(it);
    selected = it; setTool('select');
    updateControls(); draw(); queueSave();
  }
  if (img.complete && img.naturalWidth) place();
  else img.onload = function () { place(); draw(); };
}
function readFiles(files) {
  Array.prototype.forEach.call(files || [], function (file) {
    if (!file || !/^image\//.test(file.type)) return;
    var reader = new FileReader();
    reader.onload = function () { addImage(String(reader.result)); };
    reader.readAsDataURL(file);
  });
}

/* ---------- pointer input ---------- */
function cancelActive() {
  if (pointer && pointer.snapped) { pointer.snapped = false; undoStack.pop(); updateHistoryButtons(); }
  active = null; pointer = null; cropRect = null;
  if (cv) cv.style.cursor = tool === 'pan' ? 'grab' : tool === 'text' ? 'text' : tool === 'select' ? 'default' : 'crosshair';
  queueDraw();
}
function onDown(e) {
  if (!dom || dom.hidden) return;
  if (e.pointerType === 'touch') {
    if (e.preventDefault) e.preventDefault();
    touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(touches).length === 2) { cancelActive(); startGesture(); return; }
    if (gesture) return;
  } else if (e.button !== undefined && e.button !== 0 && e.button !== 1 && e.button !== 2) return;
  var p = pos(e);
  pointer = { id: e.pointerId, start: p, mode: '', snapped: false, button: e.button || 0 };
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  if (tool === 'pan' || e.button === 1 || e.button === 2) {
    pointer.mode = 'pan'; pointer.vx = view.x; pointer.vy = view.y;
    cv.style.cursor = 'grabbing';
    if (e.preventDefault) e.preventDefault();
    return;
  }
  if (tool === 'select') {
    if (cropMode && selected && inside(p, selected)) {
      pointer.mode = 'crop';
      cropRect = { x: p.x, y: p.y, w: 0, h: 0 };
      draw(); return;
    }
    var handle = selected ? hitHandle(selected, p) : null;
    if (handle) {
      pointer.mode = 'resize'; pointer.handle = handle; pointer.item = selected;
      pointer.box = { x: selected.x, y: selected.y, w: selected.w, h: selected.h };
      return;
    }
    var it = topImage(p);
    if (it) {
      if (selected !== it) { selected = it; updateControls(); }
      pointer.mode = 'move'; pointer.item = it;
      pointer.box = { x: it.x, y: it.y };
      draw(); return;
    }
    selected = null; cropMode = false; pointer = null; updateControls(); draw(); return;
  }
  if (tool === 'text') {
    var txt = textInput ? textInput.value.trim() : '';
    if (!txt) { if (textInput) setTimeout(function () { textInput.focus({ preventScroll: true }); }, 0); pointer = null; return; }
    var tp = screenToN(p.x, p.y);
    snapshot();
    items.push({ id: uid(), type: 'text', text: txt, colour: colour, size: Math.round(20 + width * 1.4), x: tp.x, y: tp.y });
    if (textInput) textInput.value = '';
    pointer = null; queueSave(); draw(); return;
  }
  if (tool === 'eraser-pixel' || tool === 'eraser-stroke') {
    pointer.mode = 'erase'; pointer.path = [p];
    if (tool === 'eraser-pixel') { ensureSnapshot(); erasePixel(pointer.path, eraserSize / 2); draw(); }
    return;
  }
  pointer.mode = 'draw';
  var n = screenToN(p.x, p.y);
  if (tool === 'line' || tool === 'arrow' || tool === 'rect' || tool === 'ellipse') {
    active = { id: uid(), type: 'shape', shape: tool, colour: colour, width: width, x1: n.x, y1: n.y, x2: n.x, y2: n.y };
  } else {
    active = {
      id: uid(), type: tool === 'highlighter' ? 'highlight' : 'ink', colour: colour, width: width,
      alpha: tool === 'highlighter' ? 0.32 : 1, points: [n]
    };
  }
  draw();
}
function onMove(e) {
  if (e.pointerType === 'touch') {
    if (touches[e.pointerId]) touches[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (gesture) { updateGesture(); return; }
  }
  if (!pointer || pointer.id !== e.pointerId) return;
  var p = pos(e);
  if (pointer.mode === 'pan') {
    if (e.preventDefault) e.preventDefault();
    view.x = pointer.vx + (p.x - pointer.start.x);
    view.y = pointer.vy + (p.y - pointer.start.y);
    queueDraw(); return;
  }
  if (pointer.mode === 'draw' && active) {
    if (e.preventDefault) e.preventDefault();
    var n = screenToN(p.x, p.y);
    if (active.type === 'shape') { active.x2 = n.x; active.y2 = n.y; }
    else {
      var evs = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      if (evs && evs.length) {
        for (var ci = 0; ci < evs.length; ci++) { var cp = pos(evs[ci]); active.points.push(screenToN(cp.x, cp.y)); }
      } else active.points.push(n);
    }
    queueDraw(); return;
  }
  if (pointer.mode === 'erase') {
    if (e.preventDefault) e.preventDefault();
    ensureSnapshot();
    pointer.path.push(p);
    if (tool === 'eraser-pixel') erasePixel(pointer.path, eraserSize / 2);
    else eraseStroke(pointer.path, eraserSize / 2);
    queueDraw(); return;
  }
  if (pointer.mode === 'crop') {
    cropRect = {
      x: Math.min(pointer.start.x, p.x), y: Math.min(pointer.start.y, p.y),
      w: Math.abs(p.x - pointer.start.x), h: Math.abs(p.y - pointer.start.y)
    };
    queueDraw(); return;
  }
  if (pointer.mode === 'move' && pointer.item) {
    var d = dims(), it = pointer.item;
    var dx = p.x - pointer.start.x, dy = p.y - pointer.start.y;
    if (!dx && !dy) return;
    ensureSnapshot();
    it.x = clamp(pointer.box.x + dx / Math.max(1, d.w * view.scale), -it.w + 0.05, 0.95);
    it.y = clamp(pointer.box.y + dy / Math.max(1, d.h * view.scale), -it.h + 0.05, 0.95);
    queueDraw(); return;
  }
  if (pointer.mode === 'resize' && pointer.item) {
    var dd = dims(), item = pointer.item, b = pointer.box;
    var ddx = (p.x - pointer.start.x) / Math.max(1, dd.w * view.scale);
    var ddy = (p.y - pointer.start.y) / Math.max(1, dd.h * view.scale);
    if (!ddx && !ddy) return;
    var left = b.x, top = b.y, right = b.x + b.w, bottom = b.y + b.h;
    if (pointer.handle.indexOf('w') >= 0) left += ddx;
    if (pointer.handle.indexOf('e') >= 0) right += ddx;
    if (pointer.handle.indexOf('n') >= 0) top += ddy;
    if (pointer.handle.indexOf('s') >= 0) bottom += ddy;
    if (right - left > 0.04 && bottom - top > 0.04) {
      ensureSnapshot();
      item.x = left; item.y = top; item.w = right - left; item.h = bottom - top;
    }
    queueDraw(); return;
  }
}
function onUp(e) {
  if (e.pointerType === 'touch') {
    if (touches[e.pointerId]) delete touches[e.pointerId];
    if (Object.keys(touches).length < 2) gesture = null;
  }
  if (!pointer || pointer.id !== e.pointerId) { if (dom && !dom.hidden) queueDraw(); return; }
  var mode = pointer.mode;
  if (mode === 'draw' && active) {
    var valid = true;
    if (active.type === 'shape') valid = Math.hypot(active.x2 - active.x1, active.y2 - active.y1) >= 0.004;
    else if (active.type === 'ink' || active.type === 'highlight') valid = active.points.length > 0;
    if (valid) { snapshot(); items.push(active); queueSave(); }
    active = null;
  } else if (mode === 'erase') {
    if (!pointer.snapped) dropSnapshot();
    else queueSave();
  } else if (mode === 'crop') {
    applyCrop();
  } else if (mode === 'move' || mode === 'resize') {
    if (pointer.snapped) queueSave();
  }
  pointer = null;
  updateHistoryButtons();
  updateControls();
  cv.style.cursor = tool === 'pan' ? 'grab' : tool === 'text' ? 'text' : tool === 'select' ? 'default' : 'crosshair';
  draw();
}
function startGesture() {
  var ids = Object.keys(touches);
  if (ids.length !== 2) { gesture = null; return; }
  var a = touches[ids[0]], b = touches[ids[1]];
  var rect = cv.getBoundingClientRect();
  var cx = (a.x + b.x) / 2 - rect.left, cy = (a.y + b.y) / 2 - rect.top;
  var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
  gesture = {
    d: dist, startScale: view.scale,
    wx: (cx - view.x) / Math.max(1, rect.width * view.scale),
    wy: (cy - view.y) / Math.max(1, rect.height * view.scale)
  };
}
function updateGesture() {
  var ids = Object.keys(touches);
  if (ids.length !== 2 || !gesture) return;
  var a = touches[ids[0]], b = touches[ids[1]];
  var rect = cv.getBoundingClientRect();
  var cx = (a.x + b.x) / 2 - rect.left, cy = (a.y + b.y) / 2 - rect.top;
  var dist = Math.hypot(a.x - b.x, a.y - b.y);
  var next = clamp(gesture.startScale * (dist / gesture.d), MIN_ZOOM, MAX_ZOOM);
  view.scale = next;
  view.x = cx - gesture.wx * rect.width * next;
  view.y = cy - gesture.wy * rect.height * next;
  updateZoomUI(); queueDraw();
}

/* ---------- view ---------- */
function setZoom(next, cx, cy) {
  next = clamp(next, MIN_ZOOM, MAX_ZOOM);
  var rect = cv.getBoundingClientRect();
  if (!rect.width || !rect.height) { view.scale = next; updateZoomUI(); return; }
  var px = cx === undefined ? rect.width / 2 : cx, py = cy === undefined ? rect.height / 2 : cy;
  var wx = (px - view.x) / Math.max(1, rect.width * view.scale);
  var wy = (py - view.y) / Math.max(1, rect.height * view.scale);
  view.scale = next;
  view.x = px - wx * rect.width * next;
  view.y = py - wy * rect.height * next;
  updateZoomUI(); queueDraw();
}
function resetView() { view.x = 0; view.y = 0; view.scale = 1; updateZoomUI(); queueDraw(); }
function updateZoomUI() {
  var el = dom && dom.querySelector('#swb-zoom-value');
  if (el) el.textContent = Math.round(view.scale * 100) + '%';
}

/* ---------- toolbar ---------- */
function updateControls() {
  if (!dom) return;
  var hasImg = !!selected && tool === 'select';
  var cropBtn = dom.querySelector('#swb-crop');
  var delBtn = dom.querySelector('#swb-delete');
  var size = dom.querySelector('#swb-size');
  var erase = dom.querySelector('#swb-eraser');
  var gridWrap = dom.querySelector('#swb-grid-wrap');
  if (cropBtn) { cropBtn.disabled = !hasImg; cropBtn.setAttribute('aria-pressed', String(!!cropMode && hasImg)); }
  if (delBtn) delBtn.disabled = !hasImg;
  var sizeOff = tool === 'eraser-pixel' || tool === 'eraser-stroke' || tool === 'text' || tool === 'select' || tool === 'pan';
  if (size) { size.disabled = sizeOff; if (size.closest) { var sl = size.closest('.swb-size'); if (sl) sl.hidden = sizeOff; } }
  var eraseOff = tool !== 'eraser-pixel' && tool !== 'eraser-stroke';
  if (erase) { erase.disabled = eraseOff; if (erase.closest) { var el = erase.closest('.swb-size'); if (el) el.hidden = eraseOff; } }
  if (gridWrap) gridWrap.hidden = paper !== 'graph';
  if (textRow) textRow.hidden = tool !== 'text';
}
function setTool(next) {
  tool = next;
  active = null;
  if (tool !== 'select') { selected = null; cropMode = false; }
  if (dom) {
    dom.querySelectorAll('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tool') === tool)); });
    if (cv) cv.style.cursor = tool === 'pan' ? 'grab' : tool === 'text' ? 'text' : tool === 'select' ? 'default' : 'crosshair';
    if (textRow && textInput) {
      textRow.hidden = tool !== 'text';
      if (tool === 'text') setTimeout(function () { textInput.focus({ preventScroll: true }); }, 0);
    }
  }
  updateControls();
  queueDraw();
}
function setColour(c) {
  colour = c;
  if (dom) dom.querySelectorAll('[data-colour]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-colour') === c)); });
}
function setPaper(next) {
  paper = next === 'graph' ? 'graph' : 'plain';
  if (dom) dom.querySelectorAll('[data-paper]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-paper') === paper)); });
  updateControls();
  queueDraw(); queueSave();
}
function setGridSize(v) {
  gridSize = clamp(Number(v) || 38, 12, 120);
  queueDraw(); queueSave();
}
function clearBoard(force) {
  var btn = dom && dom.querySelector('#swb-clear');
  if (!force && btn) {
    if (btn.getAttribute('data-armed') !== '1') {
      btn.setAttribute('data-armed', '1'); btn.textContent = 'Tap again to clear';
      setTimeout(function () {
        if (btn.getAttribute('data-armed') === '1') { btn.setAttribute('data-armed', ''); btn.textContent = 'Clear'; }
      }, 2600);
      return false;
    }
    btn.setAttribute('data-armed', ''); btn.textContent = 'Clear';
  }
  if (!items.length) return false;
  snapshot();
  items = [];
  var b = currentBoard(); b.items = items;
  selected = null; cropMode = false; cropRect = null;
  updateControls(); draw(); queueSave();
  return true;
}

/* ---------- question sheet (shown in the middle of the board, behind the ink) ---------- */
function updateQuestionUI() {
  var show = !!(questionAvailable && questionShown);
  if (qPane) qPane.hidden = !show;
  if (dom) {
    var btn = dom.querySelector('#swb-question-toggle');
    if (btn) {
      btn.hidden = !questionAvailable;
      btn.setAttribute('aria-pressed', String(show));
    }
  }
  if (show) requestAnimationFrame(fitQuestionSheet);
  queueDraw();
}
function fitQuestionSheet() {
  if (!qPane || !qBody || qPane.hidden) return;
  var d = dims();
  if (!d.w || !d.h) return;
  qBody.style.transform = 'none';
  var availW = Math.max(140, d.w - 28);
  var availH = Math.max(140, d.h - 28);
  qBody.style.width = Math.min(840, Math.max(240, d.w - 36)) + 'px';
  var iw = qBody.offsetWidth || 1;
  var ih = qBody.offsetHeight || 1;
  var k = Math.min(1, availW / iw, availH / ih);
  if (!isFinite(k) || k <= 0) k = 1;
  qBody.style.transform = 'scale(' + k.toFixed(4) + ')';
}
function renderQuestionPane(card) {
  if (!qBody || !qPane) return;
  qBody.innerHTML = '';
  qBody.style.transform = '';
  qBody.style.width = '';
  questionAvailable = false;
  if (!card) { updateQuestionUI(); return; }
  var clone = card.cloneNode(true);
  if (clone.removeAttribute) clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
  var drop = ['.q-watermark', '.qcard-head', '.qactions', '.qparts-actions', '.qpart-head', '.qpart-tools',
    '.qpart-actions', '.answer-box', '.answer-row', '.answer-fields', '.answer-tools', '.answer-panel', '.mark-panel',
    '.hint-box', '.example-box', '.mistake-box', '.solution', '.kbd-hints', '.graph-tools', '.qpart-answer',
    '.tmua-card-top', '.tmua-timer-bar', '.tmua-paused', '.tmua-hint-list', '.tmua-solution', '.tmua-solution-gate',
    '.mc-feedback', '.tmua-actions', '.tmua-card-pos', '.tmua-img-opts', '.tmua-img-prompt', 'figcaption'];
  drop.forEach(function (sel) { clone.querySelectorAll(sel).forEach(function (el) { el.remove(); }); });
  // Keep a question image that sits inside a zoom button, then remove the buttons.
  clone.querySelectorAll('button').forEach(function (el) {
    if (el.querySelector('img')) {
      while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
    }
    el.remove();
  });
  clone.querySelectorAll('input,select,textarea,script,noscript').forEach(function (el) { el.remove(); });
  qBody.appendChild(clone);
  qBody.querySelectorAll('img').forEach(function (img) {
    img.removeAttribute('loading');
    if (!img.complete) img.addEventListener('load', fitQuestionSheet);
  });
  questionAvailable = qBody.textContent.trim().length > 0 || !!qBody.querySelector('svg,img,canvas');
  updateQuestionUI();
}

/* ---------- DOM ---------- */
function build() {
  var wrap = document.createElement('div');
  wrap.className = 'swb';
  wrap.id = 'swb';
  wrap.hidden = true;
  var toolBtns = TOOLS.map(function (t) {
    return '<button type="button" class="swb-btn" data-tool="' + t[0] + '" aria-pressed="' + (t[0] === 'pen') + '" title="' + t[2] + '">' + t[1] + '</button>';
  }).join('');
  var colourBtns = COLOURS.map(function (c, i) {
    return '<button type="button" class="swb-colour" data-colour="' + c + '" style="background:' + c + '" aria-label="' + COLOUR_NAMES[i] + '" aria-pressed="' + (c === colour) + '"></button>';
  }).join('');
  wrap.innerHTML =
    '<div class="swb-bar">' +
      '<div class="swb-brand"><strong>Whiteboard</strong><span class="swb-status" id="swb-status" role="status" aria-live="polite"></span></div>' +
      '<div class="swb-group" role="group" aria-label="Tools">' + toolBtns + '</div>' +
      '<div class="swb-group" role="group" aria-label="Colours">' + colourBtns +
        '<label class="swb-size">Size <input id="swb-size" type="range" min="1" max="24" value="' + width + '" aria-label="Pen thickness"></label>' +
        '<label class="swb-size">Eraser <input id="swb-eraser" type="range" min="8" max="72" value="' + eraserSize + '" aria-label="Eraser size"></label>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="Pictures">' +
        '<button type="button" class="swb-btn" id="swb-image" title="Add a picture">Add image</button>' +
        '<button type="button" class="swb-btn" id="swb-crop" disabled aria-pressed="false" title="Choose Crop, then drag a box on the selected picture">Crop</button>' +
        '<button type="button" class="swb-btn" id="swb-delete" disabled title="Delete the selected picture">Delete</button>' +
        '<input type="file" id="swb-file" accept="image/*" multiple hidden>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="Paper">' +
        '<span class="swb-paper-switch">' +
          '<button type="button" data-paper="plain" aria-pressed="true">Plain</button>' +
          '<button type="button" data-paper="graph" aria-pressed="false">Grid</button>' +
        '</span>' +
        '<label class="swb-size" id="swb-grid-wrap" hidden>Grid <input id="swb-grid" type="range" min="12" max="120" value="' + gridSize + '" aria-label="Graph paper grid size"></label>' +
        '<button type="button" class="swb-btn" id="swb-zoom-out" aria-label="Zoom out" title="Zoom out">−</button>' +
        '<span class="swb-zoom-val" id="swb-zoom-value" aria-live="polite">100%</span>' +
        '<button type="button" class="swb-btn" id="swb-zoom-in" aria-label="Zoom in" title="Zoom in">+</button>' +
        '<button type="button" class="swb-btn" id="swb-zoom-reset" title="Reset zoom and position">Reset view</button>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="History">' +
        '<button type="button" class="swb-btn" id="swb-undo" title="Undo" disabled>Undo</button>' +
        '<button type="button" class="swb-btn" id="swb-redo" title="Redo" disabled>Redo</button>' +
        '<button type="button" class="swb-btn" id="swb-clear" title="Clear this board">Clear</button>' +
      '</div>' +
      '<div class="swb-group swb-group-end">' +
        '<button type="button" class="swb-btn" id="swb-question-toggle" aria-pressed="false" title="Show or hide the question" hidden>Question</button>' +
        '<button type="button" class="swb-btn swb-close" id="swb-close" title="Close (Esc)">Close</button>' +
      '</div>' +
    '</div>' +
    '<div class="swb-text-row" id="swb-text-row" hidden><input id="swb-text" type="text" maxlength="120" placeholder="Type a label, then click the board to place it" aria-label="Text to place on the board"><button type="button" class="swb-btn" id="swb-text-cancel">Cancel</button></div>' +
    '<div class="swb-main" id="swb-main">' +
      '<div class="swb-stage" id="swb-stage">' +
        '<div class="swb-qsheet" id="swb-question" aria-label="Current question" hidden>' +
          '<div class="swb-qsheet-inner" id="swb-question-body"></div>' +
        '</div>' +
        '<canvas id="swb-canvas" aria-label="Drawing surface"></canvas>' +
        '<div class="swb-hint">Paste a picture with Ctrl+V, or drag an image here.</div>' +
      '</div>' +
    '</div>' +
    '<p class="swb-foot">Right-click drag (or middle-click drag) moves the board. Use Select to move, resize and crop pictures. Two fingers pan and pinch-zoom on a touch screen. Your work is saved on this device.</p>';
  document.body.appendChild(wrap);
  dom = wrap;
  cv = wrap.querySelector('#swb-canvas');
  g = cv.getContext('2d');
  stage = wrap.querySelector('#swb-stage');
  qPane = wrap.querySelector('#swb-question');
  qBody = wrap.querySelector('#swb-question-body');
  textRow = wrap.querySelector('#swb-text-row');
  textInput = wrap.querySelector('#swb-text');
  bind();
}
function bind() {
  dom.addEventListener('click', function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    var toolBtn = t.closest('[data-tool]');
    if (toolBtn) { setTool(toolBtn.getAttribute('data-tool')); return; }
    var colourBtn = t.closest('[data-colour]');
    if (colourBtn) { setColour(colourBtn.getAttribute('data-colour')); return; }
    var paperBtn = t.closest('[data-paper]');
    if (paperBtn) { setPaper(paperBtn.getAttribute('data-paper')); return; }
    var id = t.id;
    if (id === 'swb-undo') undo();
    else if (id === 'swb-redo') redo();
    else if (id === 'swb-clear') clearBoard(false);
    else if (id === 'swb-close') close();
    else if (id === 'swb-image') dom.querySelector('#swb-file').click();
    else if (id === 'swb-crop') { cropMode = !cropMode; cropRect = null; updateControls(); draw(); setStatus(cropMode ? 'Drag a box over the selected picture to crop it.' : 'Saved'); }
    else if (id === 'swb-delete') {
      if (selected) {
        snapshot();
        items = items.filter(function (it) { return it !== selected; });
        var b = currentBoard(); b.items = items;
        selected = null; cropMode = false; updateControls(); draw(); queueSave();
      }
    } else if (id === 'swb-zoom-in') setZoom(view.scale * 1.2);
    else if (id === 'swb-zoom-out') setZoom(view.scale / 1.2);
    else if (id === 'swb-zoom-reset') resetView();
    else if (id === 'swb-text-cancel') { if (textInput) textInput.value = ''; setTool('pen'); }
    else if (id === 'swb-question-toggle') { questionShown = !questionShown; updateQuestionUI(); }
  });
  dom.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'swb-file') { readFiles(t.files); t.value = ''; return; }
    if (t.id === 'swb-size') width = Number(t.value) || 4;
    if (t.id === 'swb-eraser') eraserSize = Number(t.value) || 24;
    if (t.id === 'swb-grid') setGridSize(t.value);
  });
  dom.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'swb-size') width = Number(t.value) || 4;
    if (t.id === 'swb-eraser') eraserSize = Number(t.value) || 24;
    if (t.id === 'swb-grid') setGridSize(t.value);
  });
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  window.addEventListener('pointerup', function (e) { if (pointer && pointer.id === e.pointerId) onUp(e); });
  window.addEventListener('pointercancel', function (e) { if (pointer && pointer.id === e.pointerId) onUp(e); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      var rect = cv.getBoundingClientRect();
      setZoom(view.scale * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX - rect.left, e.clientY - rect.top);
      return;
    }
    view.x -= e.deltaX;
    view.y -= e.deltaY;
    queueDraw();
  }, { passive: false });
  ['dragenter', 'dragover'].forEach(function (name) {
    stage.addEventListener(name, function (e) { e.preventDefault(); stage.classList.add('drop'); });
  });
  ['dragleave', 'drop'].forEach(function (name) {
    stage.addEventListener(name, function (e) { e.preventDefault(); stage.classList.remove('drop'); });
  });
  stage.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) readFiles(e.dataTransfer.files);
  });
  document.addEventListener('paste', function (e) {
    if (!dom || dom.hidden || !e.clipboardData) return;
    var files = [];
    Array.prototype.forEach.call(e.clipboardData.items || [], function (item) {
      if (item.kind === 'file' && /^image\//.test(item.type)) { var f = item.getAsFile(); if (f) files.push(f); }
    });
    if (files.length) { e.preventDefault(); readFiles(files); }
  });
  document.addEventListener('keydown', function (e) {
    if (!dom || dom.hidden) return;
    var meta = e.metaKey || e.ctrlKey;
    if (meta && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (meta && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); return; }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (cropMode) { cropMode = false; cropRect = null; updateControls(); draw(); return; }
      if (selected) { selected = null; updateControls(); draw(); return; }
      close();
    }
  });
  if (textInput) {
    textInput.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') { textInput.value = ''; setTool('pen'); }
    });
  }
  window.addEventListener('resize', function () {
    if (!dom || dom.hidden) return;
    fitQuestionSheet();
    queueDraw();
  });
  if (typeof ResizeObserver !== 'undefined') {
    try { new ResizeObserver(function () { if (dom && !dom.hidden) { fitQuestionSheet(); queueDraw(); } }).observe(stage); } catch (e) { /* ignore */ }
  }
}

/* ---------- open / close ---------- */
function syncControls() {
  if (!dom) return;
  dom.querySelectorAll('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tool') === tool)); });
  dom.querySelectorAll('[data-colour]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-colour') === colour)); });
  dom.querySelectorAll('[data-paper]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-paper') === paper)); });
  dom.querySelector('#swb-grid-wrap').hidden = paper !== 'graph';
  dom.querySelector('#swb-grid').value = String(gridSize);
  dom.querySelector('#swb-size').value = String(width);
  dom.querySelector('#swb-eraser').value = String(eraserSize);
  var clearBtn = dom.querySelector('#swb-clear');
  if (clearBtn) { clearBtn.setAttribute('data-armed', ''); clearBtn.textContent = 'Clear'; }
  updateZoomUI();
  updateHistoryButtons();
  updateControls();
}
function open() {
  if (!dom) build();
  var card = currentCard();
  boardKey = keyForCard(card);
  if (!store.boards[boardKey] && store.boards.__shared__) {
    store.boards[boardKey] = store.boards.__shared__;
    delete store.boards.__shared__;
  }
  var b = currentBoard();
  items = b.items;
  paper = b.paper;
  gridSize = b.grid;
  undoStack = []; redoStack = [];
  active = null; pointer = null; selected = null; cropMode = false; cropRect = null;
  touches = {}; gesture = null;
  view.x = 0; view.y = 0; view.scale = 1;
  cancelSaveTimer();
  questionShown = true;
  renderQuestionPane(card);
  updateQuestionUI();
  dom.hidden = false;
  document.body.classList.add('swb-open');
  syncControls();
  setTool('pen');
  setStatus('Saved');
  requestAnimationFrame(function () { resizeCanvas(); fitQuestionSheet(); draw(); });
  setTimeout(function () { if (dom && !dom.hidden) { resizeCanvas(); fitQuestionSheet(); draw(); } }, 60);
  return true;
}
function cancelSaveTimer() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = 0; } }
function resizeCanvas() {
  if (!dom || dom.hidden) return;
  var d = dims();
  if (!d.w || !d.h) return;
  var ratio = dpr();
  cv.width = Math.max(1, Math.round(d.w * ratio));
  cv.height = Math.max(1, Math.round(d.h * ratio));
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function close() {
  if (!dom || dom.hidden) return;
  cancelSaveTimer();
  saveNow();
  dom.hidden = true;
  document.body.classList.remove('swb-open');
  selected = null; cropMode = false; active = null; pointer = null;
  if (root.SigmaWhiteboard && typeof root.SigmaWhiteboard.onClose === 'function') {
    try { root.SigmaWhiteboard.onClose(); } catch (e) { /* ignore */ }
  }
}
function toggle() {
  if (!dom || dom.hidden) open(); else close();
}
function clearAll() {
  if (!dom) return false;
  var changed = clearBoard(true);
  return changed;
}
function savedCount() {
  return Object.keys(store.boards).reduce(function (n, k) {
    var b = store.boards[k];
    return n + (b && Array.isArray(b.items) ? b.items.length : 0);
  }, 0);
}

loadStore();

root.SigmaWhiteboard = {
  open: open,
  close: close,
  toggle: toggle,
  isOpen: function () { return !!(dom && !dom.hidden); },
  clear: clearAll,
  saved: savedCount,
  onClose: null
};
/* Older offline settings code uses this name. */
root.SigmaMathWhiteboard = root.SigmaWhiteboard;
})(typeof window !== 'undefined' ? window : globalThis);
