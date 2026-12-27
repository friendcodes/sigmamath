/* online whiteboard: freeform canvas with images, paste, crop and resize */
(function (root) {
'use strict';
var KEY = 'sigmamath_web_whiteboard_v1';
var MAX_UNDO = 40;
var uidN = 0;
var state = { version: 1, boards: {} };
var boardKey = 'board';
var items = [];
var paper = 'plain', gridSize = 38;
var tool = 'pen', inkColour = '#20223a', inkWidth = 4;
var undoStack = [], redoStack = [];
var active = null, pointer = null, selected = null;
var cropMode = false, cropRect = null, cropStart = null;
var imgCache = {};
var dom = null, cv = null, g = null, stage = null, textRow = null, textInput = null;
var saveTimer = 0;
var HANDLE = 14;

function uid() { return 'w' + (++uidN) + Math.random().toString(36).slice(2, 6); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function dims() { var r = cv.getBoundingClientRect(); return { w: r.width, h: r.height }; }
function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function npos(p) { var d = dims(); return { x: p.x / Math.max(1, d.w), y: p.y / Math.max(1, d.h) }; }
function dpr() { return Math.max(1, Math.min(3, window.devicePixelRatio || 1)); }

/* ---------- persistence ---------- */
function loadStore() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
  if (!raw) return;
  try {
    var parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.boards && typeof parsed.boards === 'object') {
      state = { version: 1, boards: parsed.boards };
    }
  } catch (e) { /* ignore corrupt data */ }
}
function currentBoard() {
  if (!state.boards[boardKey]) state.boards[boardKey] = { items: [], paper: 'plain', grid: 38 };
  var b = state.boards[boardKey];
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
    localStorage.setItem(KEY, JSON.stringify(state));
    setStatus('Saved');
  } catch (e) {
    setStatus('Not saved: browser storage is full. Delete an image to save again.');
  }
}
function queueSave() {
  setStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 260);
}
function setStatus(msg) {
  var el = dom && dom.querySelector('#swb-status');
  if (el) el.textContent = msg || '';
}

/* ---------- images ---------- */
function getImage(src, onload) {
  if (imgCache[src] && imgCache[src].complete) return imgCache[src];
  var img = new Image();
  img.onload = function () { if (onload) onload(); };
  img.src = src;
  imgCache[src] = img;
  return img;
}

/* ---------- drawing ---------- */
function drawGrid(w, h) {
  g.lineWidth = 1;
  var step = gridSize;
  var total = Math.ceil(gridSize * 5);
  for (var x = 0; x <= w; x += step) {
    var major = Math.round(x / step) % 5 === 0;
    g.strokeStyle = major ? '#c8d7f3' : '#e4ebfa';
    g.beginPath(); g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, h); g.stroke();
  }
  for (var y = 0; y <= h; y += step) {
    var majorY = Math.round(y / step) % 5 === 0;
    g.strokeStyle = majorY ? '#c8d7f3' : '#e4ebfa';
    g.beginPath(); g.moveTo(0, Math.round(y) + 0.5); g.lineTo(w, Math.round(y) + 0.5); g.stroke();
  }
  if (total <= 0) return;
}
function paint(it) {
  if (!it) return;
  var d = dims(), W = d.w, H = d.h;
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = it.colour || '#20223a'; g.fillStyle = it.colour || '#20223a';
  if (it.type === 'image') {
    var img = getImage(it.src, draw);
    if (!img.complete) { g.restore(); return; }
    var sx = (it.crop ? it.crop.x : 0) * img.naturalWidth;
    var sy = (it.crop ? it.crop.y : 0) * img.naturalHeight;
    var sw = (it.crop ? it.crop.w : 1) * img.naturalWidth;
    var sh = (it.crop ? it.crop.h : 1) * img.naturalHeight;
    try { g.drawImage(img, sx, sy, sw, sh, it.x * W, it.y * H, it.w * W, it.h * H); } catch (e) { /* not loaded */ }
  } else if (it.type === 'text') {
    g.font = '700 ' + (it.size || 24) + 'px "Outfit","Trebuchet MS","Segoe UI",sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText(it.text || '', it.x * W, it.y * H);
  } else if (it.type === 'shape') {
    var ax = it.x1 * W, ay = it.y1 * H, bx = it.x2 * W, by = it.y2 * H;
    g.lineWidth = it.width || 3;
    if (it.shape === 'line' || it.shape === 'arrow') {
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      if (it.shape === 'arrow') {
        var ang = Math.atan2(by - ay, bx - ax), head = Math.max(10, (it.width || 3) * 3.2);
        g.beginPath(); g.moveTo(bx, by);
        g.lineTo(bx - head * Math.cos(ang - 0.42), by - head * Math.sin(ang - 0.42));
        g.lineTo(bx - head * Math.cos(ang + 0.42), by - head * Math.sin(ang + 0.42));
        g.closePath(); g.fill();
      }
    } else if (it.shape === 'rect') {
      g.beginPath(); g.rect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay)); g.stroke();
    } else if (it.shape === 'ellipse') {
      g.beginPath(); g.ellipse((ax + bx) / 2, (ay + by) / 2, Math.max(0.5, Math.abs(bx - ax) / 2), Math.max(0.5, Math.abs(by - ay) / 2), 0, 0, Math.PI * 2); g.stroke();
    }
  } else {
    var pts = (it.points || []).map(function (p) { return { x: p.x * W, y: p.y * H }; });
    if (!pts.length) { g.restore(); return; }
    g.lineWidth = it.type === 'highlight' ? Math.max(8, (it.width || 4) * 2.6) : (it.width || 4);
    if (it.type === 'highlight') g.globalAlpha = 0.3;
    if (pts.length === 1) {
      g.beginPath(); g.arc(pts[0].x, pts[0].y, Math.max(g.lineWidth / 2, 0.5), 0, Math.PI * 2); g.fill();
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
function handlePoints(it, d) {
  var x = it.x * d.w, y = it.y * d.h, w = it.w * d.w, h = it.h * d.h;
  return { nw: { x: x, y: y }, ne: { x: x + w, y: y }, sw: { x: x, y: y + h }, se: { x: x + w, y: y + h }, rect: { x: x, y: y, w: w, h: h } };
}
function drawSelection() {
  if (!selected) return;
  var d = dims(), hp = handlePoints(selected, d);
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
  if (!cv || !g) return;
  var d = dims();
  if (!d.w || !d.h) return;
  var ratio = dpr();
  var w = Math.round(d.w * ratio), h = Math.round(d.h * ratio);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, d.w, d.h);
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, d.w, d.h);
  if (paper === 'graph') drawGrid(d.w, d.h);
  items.forEach(paint);
  if (active) paint(active);
  if (selected) drawSelection();
  if (cropRect) {
    g.save(); g.strokeStyle = '#d93025'; g.lineWidth = 2; g.setLineDash([5, 3]);
    g.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h); g.restore();
  }
}

/* ---------- history ---------- */
function snapshot() {
  undoStack.push(JSON.stringify(items));
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  redoStack = [];
  updateHistoryButtons();
}
function undo() {
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(items));
  items = JSON.parse(undoStack.pop());
  selected = null; cropMode = false; updateControls();
  draw(); queueSave(); updateHistoryButtons();
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(items));
  items = JSON.parse(redoStack.pop());
  selected = null; cropMode = false; updateControls();
  draw(); queueSave(); updateHistoryButtons();
}
function updateHistoryButtons() {
  if (!dom) return;
  dom.querySelector('#swb-undo').disabled = !undoStack.length;
  dom.querySelector('#swb-redo').disabled = !redoStack.length;
}

/* ---------- hit testing ---------- */
function inside(p, it, d) {
  var x = it.x * d.w, y = it.y * d.h, w = it.w * d.w, h = it.h * d.h;
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}
function topImage(p) {
  var d = dims();
  for (var i = items.length - 1; i >= 0; i--) if (items[i].type === 'image' && inside(p, items[i], d)) return items[i];
  return null;
}
function hitHandle(it, p) {
  var hp = handlePoints(it, dims());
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

/* ---------- editing ---------- */
function splitItem(it, pts) {
  return { id: uid(), type: it.type, colour: it.colour, width: it.width, points: pts.slice() };
}
function eraseAt(p) {
  var d = dims(), R = 20, out = [];
  items.forEach(function (it) {
    if (it.type === 'ink' || it.type === 'highlight') {
      var pts = (it.points || []).map(function (q) { return { x: q.x * d.w, y: q.y * d.h }; });
      var run = [], hitAny = false;
      for (var i = 0; i < pts.length; i++) {
        var near = i === 0 ? Math.hypot(pts[0].x - p.x, pts[0].y - p.y) <= R : segDist(p, pts[i - 1], pts[i]) <= R;
        if (near) {
          hitAny = true;
          if (run.length) { out.push(splitItem(it, run)); run = []; }
        } else run.push(it.points[i]);
      }
      if (run.length) out.push(splitItem(it, run));
      if (!hitAny) out.push(it);
    } else if (it.type === 'image' || it.type === 'text') {
      if (!inside(p, it, d)) out.push(it);
    } else if (it.type === 'shape') {
      var a = { x: it.x1 * d.w, y: it.y1 * d.h }, b = { x: it.x2 * d.w, y: it.y2 * d.h };
      if (segDist(p, a, b) > R) out.push(it);
    } else out.push(it);
  });
  items = out;
  if (selected && items.indexOf(selected) < 0) { selected = null; updateControls(); }
}
function addImage(src) {
  var img = getImage(src, function () { draw(); });
  function place() {
    var d = dims();
    var nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
    var ratio = nw / nh;
    var boxW = d.w * 0.7, boxH = d.h * 0.7;
    var drawW = boxW, drawH = drawW / ratio;
    if (drawH > boxH) { drawH = boxH; drawW = drawH * ratio; }
    if (!drawW || !drawH) { drawW = d.w * 0.5; drawH = d.h * 0.5; }
    var it = { id: uid(), type: 'image', src: src, x: (1 - drawW / d.w) / 2, y: (1 - drawH / d.h) / 2, w: drawW / d.w, h: drawH / d.h, crop: { x: 0, y: 0, w: 1, h: 1 } };
    snapshot();
    items.push(it);
    selected = it; tool = 'select'; setTool('select');
    updateControls(); draw(); queueSave();
  }
  if (img.complete) place(); else img.onload = function () { place(); draw(); };
}
function readFiles(files) {
  Array.prototype.forEach.call(files || [], function (file) {
    if (!file || !/^image\//.test(file.type)) return;
    var reader = new FileReader();
    reader.onload = function () { addImage(String(reader.result)); };
    reader.readAsDataURL(file);
  });
}
function applyCrop() {
  if (!selected || !cropRect) return;
  var d = dims(), it = selected;
  var ix = it.x * d.w, iy = it.y * d.h, iw = it.w * d.w, ih = it.h * d.h;
  var x0 = clamp(Math.min(cropRect.x, cropRect.x + cropRect.w), ix, ix + iw);
  var y0 = clamp(Math.min(cropRect.y, cropRect.y + cropRect.h), iy, iy + ih);
  var x1 = clamp(Math.max(cropRect.x, cropRect.x + cropRect.w), ix, ix + iw);
  var y1 = clamp(Math.max(cropRect.y, cropRect.y + cropRect.h), iy, iy + ih);
  if (x1 - x0 < 8 || y1 - y0 < 8) { cropRect = null; cropMode = false; updateControls(); return; }
  var fx = (x0 - ix) / iw, fy = (y0 - iy) / ih, fw = (x1 - x0) / iw, fh = (y1 - y0) / ih;
  var c = it.crop || { x: 0, y: 0, w: 1, h: 1 };
  it.crop = { x: c.x + fx * c.w, y: c.y + fy * c.h, w: fw * c.w, h: fh * c.h };
  it.x = x0 / d.w; it.y = y0 / d.h; it.w = (x1 - x0) / d.w; it.h = (y1 - y0) / d.h;
  cropRect = null; cropMode = false;
  updateControls(); draw(); queueSave();
}

/* ---------- pointer ---------- */
function onDown(e) {
  if (e.button !== undefined && e.button !== 0) return;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  var p = pos(e);
  pointer = { id: e.pointerId, start: p, mode: '' };
  if (tool === 'select') {
    if (cropMode && selected && inside(p, selected, dims())) {
      cropStart = p; cropRect = { x: p.x, y: p.y, w: 0, h: 0 };
      pointer.mode = 'crop'; draw(); return;
    }
    var handle = selected ? hitHandle(selected, p) : null;
    if (handle) {
      snapshot();
      pointer.mode = 'resize'; pointer.handle = handle; pointer.item = selected;
      pointer.box = { x: selected.x, y: selected.y, w: selected.w, h: selected.h };
      return;
    }
    var it = topImage(p);
    if (it) {
      if (selected !== it) { selected = it; updateControls(); }
      snapshot();
      pointer.mode = 'move'; pointer.item = it;
      pointer.box = { x: it.x, y: it.y };
      draw(); return;
    }
    selected = null; cropMode = false; updateControls(); draw(); return;
  }
  if (tool === 'eraser') { snapshot(); pointer.mode = 'erase'; eraseAt(p); draw(); return; }
  if (tool === 'text') {
    var txt = textInput ? textInput.value.trim() : '';
    if (!txt) { if (textInput) textInput.focus(); return; }
    var d = dims();
    snapshot();
    items.push({ id: uid(), type: 'text', text: txt, colour: inkColour, size: Math.max(18, Math.round(d.h / 28)), x: p.x / d.w, y: p.y / d.h });
    if (textInput) textInput.value = '';
    draw(); queueSave(); return;
  }
  snapshot();
  pointer.mode = 'draw';
  var n = npos(p);
  if (tool === 'line' || tool === 'arrow' || tool === 'rect' || tool === 'ellipse') {
    active = { id: uid(), type: 'shape', shape: tool, colour: inkColour, width: inkWidth, x1: n.x, y1: n.y, x2: n.x, y2: n.y };
  } else {
    active = { id: uid(), type: tool === 'highlighter' ? 'highlight' : 'ink', colour: inkColour, width: tool === 'highlighter' ? Math.max(8, inkWidth * 2) : inkWidth, points: [n] };
  }
  draw();
}
function onMove(e) {
  if (!pointer || pointer.id !== e.pointerId) return;
  var p = pos(e);
  if (pointer.mode === 'draw' && active) {
    var n = npos(p);
    if (active.type === 'shape') { active.x2 = n.x; active.y2 = n.y; }
    else active.points.push(n);
    draw(); return;
  }
  if (pointer.mode === 'erase') { eraseAt(p); draw(); return; }
  if (pointer.mode === 'crop') {
    cropRect = { x: Math.min(pointer.start.x, p.x), y: Math.min(pointer.start.y, p.y), w: Math.abs(p.x - pointer.start.x), h: Math.abs(p.y - pointer.start.y) };
    draw(); return;
  }
  if (pointer.mode === 'move' && pointer.item) {
    var d = dims();
    pointer.item.x = clamp(pointer.box.x + (p.x - pointer.start.x) / d.w, -pointer.item.w + 0.05, 1 - 0.05);
    pointer.item.y = clamp(pointer.box.y + (p.y - pointer.start.y) / d.h, -pointer.item.h + 0.05, 1 - 0.05);
    draw(); return;
  }
  if (pointer.mode === 'resize' && pointer.item) {
    var dd = dims(), it = pointer.item, b = pointer.box;
    var dx = (p.x - pointer.start.x) / dd.w, dy = (p.y - pointer.start.y) / dd.h;
    var left = b.x, top = b.y, right = b.x + b.w, bottom = b.y + b.h;
    if (pointer.handle.indexOf('w') >= 0) left += dx;
    if (pointer.handle.indexOf('e') >= 0) right += dx;
    if (pointer.handle.indexOf('n') >= 0) top += dy;
    if (pointer.handle.indexOf('s') >= 0) bottom += dy;
    if (right - left > 0.04 && bottom - top > 0.04) { it.x = left; it.y = top; it.w = right - left; it.h = bottom - top; }
    draw(); return;
  }
}
function onUp(e) {
  if (!pointer || pointer.id !== e.pointerId) return;
  var mode = pointer.mode;
  if (mode === 'draw' && active) {
    if (active.type === 'shape' && Math.hypot(active.x2 - active.x1, active.y2 - active.y1) < 0.004) undoStack.pop();
    else items.push(active);
    active = null;
    queueSave();
  } else if (mode === 'crop') {
    applyCrop();
  } else if (mode === 'move' || mode === 'resize') {
    queueSave();
  }
  pointer = null;
  updateHistoryButtons();
  updateControls();
  draw();
}

/* ---------- toolbar ---------- */
function setTool(next) {
  tool = next;
  active = null;
  if (tool !== 'select') { selected = null; cropMode = false; }
  if (dom) {
    dom.querySelectorAll('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tool') === tool)); });
    if (textRow) textRow.hidden = tool !== 'text';
    if (textInput && tool === 'text') setTimeout(function () { textInput.focus(); }, 0);
  }
  updateControls();
  draw();
}
function setColour(c) {
  inkColour = c;
  if (dom) dom.querySelectorAll('[data-colour]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-colour') === c)); });
  if (selected && (selected.type === 'ink' || selected.type === 'highlight' || selected.type === 'shape' || selected.type === 'text')) { selected.colour = c; draw(); queueSave(); }
}
function setPaper(next) {
  paper = next === 'graph' ? 'graph' : 'plain';
  if (dom) {
    dom.querySelectorAll('[data-paper]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-paper') === paper)); });
    var gridWrap = dom.querySelector('#swb-grid-wrap');
    if (gridWrap) gridWrap.hidden = paper !== 'graph';
  }
  draw(); queueSave();
}
function setGridSize(v) {
  gridSize = clamp(Number(v) || 38, 12, 120);
  draw(); queueSave();
}
function updateControls() {
  if (!dom) return;
  var hasImg = !!selected;
  var cropBtn = dom.querySelector('#swb-crop');
  var delBtn = dom.querySelector('#swb-delete');
  var size = dom.querySelector('#swb-size');
  if (cropBtn) cropBtn.disabled = !hasImg;
  if (delBtn) delBtn.disabled = !hasImg;
  if (cropBtn) cropBtn.setAttribute('aria-pressed', String(!!cropMode && !!hasImg));
  if (size) size.disabled = tool === 'eraser' || tool === 'text' || tool === 'select';
}
function clearBoard() {
  if (!items.length) return;
  if (!confirm('Clear the whiteboard? You can undo this.')) return;
  snapshot();
  items = []; selected = null; cropMode = false;
  updateControls(); draw(); queueSave();
}

/* ---------- build ---------- */
function build() {
  var wrap = document.createElement('div');
  wrap.className = 'swb';
  wrap.id = 'swb';
  wrap.hidden = true;
  wrap.innerHTML =
    '<div class="swb-bar">' +
      '<div class="swb-brand"><strong>Whiteboard</strong><span class="swb-status" id="swb-status" role="status" aria-live="polite"></span></div>' +
      '<div class="swb-group" role="group" aria-label="Tools">' +
        '<button type="button" class="swb-btn" data-tool="pen" aria-pressed="true" title="Pen">Pen</button>' +
        '<button type="button" class="swb-btn" data-tool="highlighter" aria-pressed="false" title="Highlighter">Highlight</button>' +
        '<button type="button" class="swb-btn" data-tool="eraser" aria-pressed="false" title="Eraser">Erase</button>' +
        '<button type="button" class="swb-btn" data-tool="line" aria-pressed="false" title="Line">Line</button>' +
        '<button type="button" class="swb-btn" data-tool="arrow" aria-pressed="false" title="Arrow">Arrow</button>' +
        '<button type="button" class="swb-btn" data-tool="rect" aria-pressed="false" title="Rectangle">Box</button>' +
        '<button type="button" class="swb-btn" data-tool="ellipse" aria-pressed="false" title="Ellipse">Circle</button>' +
        '<button type="button" class="swb-btn" data-tool="text" aria-pressed="false" title="Text">Text</button>' +
        '<button type="button" class="swb-btn" data-tool="select" aria-pressed="false" title="Select and move images">Select</button>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="Colours">' +
        '<button type="button" class="swb-colour" data-colour="#20223a" style="background:#20223a" aria-label="Ink black" aria-pressed="true"></button>' +
        '<button type="button" class="swb-colour" data-colour="#d93025" style="background:#d93025" aria-label="Red" aria-pressed="false"></button>' +
        '<button type="button" class="swb-colour" data-colour="#1a73e8" style="background:#1a73e8" aria-label="Blue" aria-pressed="false"></button>' +
        '<button type="button" class="swb-colour" data-colour="#12805c" style="background:#12805c" aria-label="Green" aria-pressed="false"></button>' +
        '<button type="button" class="swb-colour" data-colour="#7c3aed" style="background:#7c3aed" aria-label="Purple" aria-pressed="false"></button>' +
        '<span class="swb-size"><label for="swb-size">Size</label><input id="swb-size" type="range" min="1" max="24" value="4"></span>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="Images">' +
        '<button type="button" class="swb-btn" id="swb-image" title="Add a picture">Add image</button>' +
        '<button type="button" class="swb-btn" id="swb-crop" disabled aria-pressed="false" title="Choose Crop, then drag a box on the picture">Crop</button>' +
        '<button type="button" class="swb-btn" id="swb-delete" disabled title="Delete the selected picture">Delete</button>' +
        '<input type="file" id="swb-file" accept="image/*" multiple hidden>' +
      '</div>' +
      '<div class="swb-group" role="group" aria-label="Paper">' +
        '<span class="swb-paper-switch">' +
          '<button type="button" data-paper="plain" aria-pressed="true">Plain</button>' +
          '<button type="button" data-paper="graph" aria-pressed="false">Grid</button>' +
        '</span>' +
        '<label class="swb-size" id="swb-grid-wrap" hidden>Grid <input id="swb-grid" type="range" min="16" max="90" value="38"></label>' +
      '</div>' +
      '<div class="swb-group">' +
        '<button type="button" class="swb-btn" id="swb-undo" title="Undo" disabled>Undo</button>' +
        '<button type="button" class="swb-btn" id="swb-redo" title="Redo" disabled>Redo</button>' +
        '<button type="button" class="swb-btn" id="swb-clear" title="Clear the board">Clear</button>' +
        '<button type="button" class="swb-btn swb-close" id="swb-close" title="Close (Esc)">Close</button>' +
      '</div>' +
    '</div>' +
    '<div class="swb-text-row" id="swb-text-row" hidden><input id="swb-text" type="text" maxlength="120" placeholder="Type a label, then click the board" aria-label="Text to place on the board"></div>' +
    '<div class="swb-stage" id="swb-stage"><canvas id="swb-canvas" aria-label="Drawing surface"></canvas><div class="swb-hint">Paste a picture with Ctrl+V, or drag an image here.</div></div>' +
    '<p class="swb-foot">Use Select to move, resize and crop pictures. Everything is saved on this device.</p>';
  document.body.appendChild(wrap);
  dom = wrap;
  cv = wrap.querySelector('#swb-canvas');
  g = cv.getContext('2d');
  stage = wrap.querySelector('#swb-stage');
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
    else if (id === 'swb-clear') clearBoard();
    else if (id === 'swb-close') close();
    else if (id === 'swb-image') dom.querySelector('#swb-file').click();
    else if (id === 'swb-crop') { cropMode = !cropMode; cropRect = null; updateControls(); draw(); setStatus(cropMode ? 'Drag a box over the selected picture to crop it.' : ''); }
    else if (id === 'swb-delete') {
      if (selected) { snapshot(); items = items.filter(function (it) { return it !== selected; }); selected = null; cropMode = false; updateControls(); draw(); queueSave(); }
    }
  });
  dom.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'swb-file') { readFiles(t.files); t.value = ''; return; }
    if (t.id === 'swb-size') { inkWidth = Number(t.value) || 4; }
    if (t.id === 'swb-grid') { setGridSize(t.value); }
  });
  dom.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'swb-size') { inkWidth = Number(t.value) || 4; }
    if (t.id === 'swb-grid') { setGridSize(t.value); }
  });
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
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
      close();
    }
  });
  window.addEventListener('resize', function () { if (dom && !dom.hidden) draw(); });
}
function boardKeyForPage() {
  var card = document.querySelector('#questionHost .qcard, #revisitCardHost .qcard, #testQuestionHost .qcard, #problemHost .qcard');
  var code = card && card.querySelector('.qcode');
  return code && code.textContent.trim() ? code.textContent.trim() : 'board';
}
function open() {
  if (!dom) build();
  boardKey = boardKeyForPage();
  var b = currentBoard();
  items = b.items;
  paper = b.paper;
  gridSize = b.grid;
  undoStack = []; redoStack = [];
  selected = null; active = null; cropMode = false; cropRect = null;
  dom.hidden = false;
  document.body.classList.add('swb-open');
  dom.querySelectorAll('[data-paper]').forEach(function (el) { el.setAttribute('aria-pressed', String(el.getAttribute('data-paper') === paper)); });
  dom.querySelector('#swb-grid-wrap').hidden = paper !== 'graph';
  dom.querySelector('#swb-grid').value = String(gridSize);
  dom.querySelector('#swb-size').value = String(inkWidth);
  updateHistoryButtons();
  updateControls();
  setTool('pen');
  setStatus('Saved');
  setTimeout(function () { draw(); }, 30);
}
function close() {
  if (!dom || dom.hidden) return;
  saveNow();
  dom.hidden = true;
  document.body.classList.remove('swb-open');
  selected = null; cropMode = false; active = null;
  if (typeof root.SigmaWhiteboard.onClose === 'function') { try { root.SigmaWhiteboard.onClose(); } catch (e) { /* ignore */ } }
}
function toggle() {
  if (!dom || dom.hidden) open(); else close();
}

loadStore();

root.SigmaWhiteboard = {
  open: open,
  close: close,
  toggle: toggle,
  isOpen: function () { return !!(dom && !dom.hidden); },
  onClose: null
};
})(typeof window !== 'undefined' ? window : globalThis);
