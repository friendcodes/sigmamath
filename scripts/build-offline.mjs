import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceSha = process.env.SOURCE_SHA || 'development';
const cssFiles = ['assets/katex.css', 'assets/styles.css'];
const jsFiles = [
  'assets/katex.js',
  'assets/core.js',
  'assets/graph.js',
  'assets/topics-algebra.js',
  'assets/topics-calculus.js',
  'assets/topics-stats.js',
  'assets/lds.js',
  'assets/topics-mechanics.js',
  'assets/legacy.js',
  'assets/engine.js',
  'assets/problem.js',
  'assets/answer-check.js',
  'assets/mistake-detector.js',
  'assets/mistake-topics.js',
  'assets/tmua-papers-data.js',
  'assets/tmua-bank-data.js',
  'assets/tmua-real-templates.js',
  'assets/tmua.js',
  'assets/whiteboard.js',
  'assets/app.js',
];

// Self-hosted variable fonts (SIL Open Font Licence, see scripts/fonts/OFL-*.txt).
// Embedding them keeps headings and body text identical to the live site when offline.
const fontFiles = [
  { family: 'Fraunces', style: 'normal', weight: '500 900', file: 'scripts/fonts/fraunces.woff2' },
  { family: 'Fraunces', style: 'italic', weight: '500 900', file: 'scripts/fonts/fraunces-italic.woff2' },
  { family: 'Outfit', style: 'normal', weight: '300 800', file: 'scripts/fonts/outfit.woff2' },
];
const fontCss = fontFiles.map((font) => {
  const full = path.join(root, font.file);
  if (!fs.existsSync(full)) throw new Error('Missing embedded font file: ' + font.file);
  const base64 = fs.readFileSync(full).toString('base64');
  return '@font-face{font-family:"' + font.family + '";font-style:' + font.style + ';font-weight:' + font.weight + ';font-display:swap;src:url(data:font/woff2;base64,' + base64 + ') format("woff2");}';
}).join('\n');

// Embed every TMUA question image as a data URI so the offline file has no external image files.
const paperDataFiles = ['assets/tmua-papers-data.js', 'assets/tmua-bank-data.js'];
const paperImagePaths = paperDataFiles.flatMap((file) =>
  [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/"img":\s*"([^"]+)"/g)].map((match) => match[1]));
if (!paperImagePaths.length) throw new Error('No TMUA paper images found in ' + paperDataFiles.join(', ') + '.');
const paperImageMap = {};
for (const rel of paperImagePaths) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) throw new Error('Missing TMUA paper image: ' + rel);
  const ext = path.extname(rel).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/webp';
  paperImageMap[rel] = 'data:' + mime + ';base64,' + fs.readFileSync(full).toString('base64');
}
const paperImagesScript = '<script data-inline-source="assets/tmua-papers">\n' +
  '(function(root){root.MC=root.MC||{};root.MC.paperImages=' + JSON.stringify(paperImageMap) + ';})(typeof window!=="undefined"?window:globalThis);\n' +
  '</script>';

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Keep the standalone build in sync with the actual app entry point.
html = html
  .replace(/<link rel="preconnect"[^>]*>\s*/g, '')
  .replace(/<link rel="preload"[^>]*>\s*/g, '')
  .replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/cap-widget@[^"]*"[^>]*><\/script>\s*/g, '')
  .replace(/<script>\s*window\.SIGMAMATH_CONFIG\s*=\s*\{[\s\S]*?\};\s*<\/script>\s*/g, '<script>window.SIGMAMATH_CONFIG = { capEndpoint: "", reportEndpoint: "" };</script>\n')
  .replace('</head>', '<style data-inline-source="scripts/fonts" id="sigmamath-offline-fonts">\n' + fontCss + '\n</style>\n</head>');

// Inline every first-party stylesheet and script. Fail closed if index.html changes.
for (const file of cssFiles) {
  const name = path.basename(file);
  let content = fs.readFileSync(path.join(root, file), 'utf8');
  if (file === 'assets/styles.css') {
    // Use the embedded base64 fonts above instead of the live site's relative font URLs.
    content = content.replace(/\/\* sigmamath-fonts:start \*\/[\s\S]*?\/\* sigmamath-fonts:end \*\//, '/* fonts embedded in sigmamath-offline-fonts */');
  }
  const tag = '<link rel="stylesheet" href="' + file + '">';
  if (!html.includes(tag)) throw new Error('Missing stylesheet reference in index.html: ' + file);
  html = html.replace(tag, () => '<style data-inline-source="' + file + '">\n' + content + '\n</style>');
}
for (const file of jsFiles) {
  let content = fs.readFileSync(path.join(root, file), 'utf8');
  if (file === 'assets/app.js') {
    // The offline edition has no report form, so never load the third-party widget.
    content = content.replace(/let capLoading = null;\nfunction ensureCapLoaded\(\) \{[\s\S]*?\n\}\n/, 'function ensureCapLoaded() {}\n');
  }
  const tag = '<script src="' + file + '"></script>';
  if (!html.includes(tag)) throw new Error('Missing script reference in index.html: ' + file);
  let inline = '<script data-inline-source="' + file + '">\n' + content + '\n</script>';
  // Load the embedded image map right after the paper data, before tmua.js reads it.
  if (file === paperDataFiles[paperDataFiles.length - 1]) inline += '\n' + paperImagesScript;
  html = html.replace(tag, () => inline);
}

html = html
  .replace(/<title>[^<]*<\/title>/, '<title>SigmaMath iPad Edition</title>')
  .replace(/<button[^>]*data-act="report"[^>]*>[\s\S]*?<\/button>/g, '')
  .replace(/<button[^>]*class="foot-link"[^>]*data-act="report"[^>]*>[\s\S]*?<\/button>/g, '')
  .replace(/<!-- problem report modal,[\s\S]*?(?=<!-- numworks calculator popup)/g, '')
  .replace(/<meta name="sigmamath-offline-version"[^>]*>\s*/g, '')
  .replace('</head>', '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="SigmaMath">\n<meta name="sigmamath-offline-version" content="' + sourceSha + '">\n</head>');

const offlineTools = String.raw`
<style id="sigmamath-offline-tools-style">
  #sm-settings-open.sm-settings-fab{position:fixed;right:14px;bottom:14px;z-index:9999}
  body.sm-settings-open{overflow:hidden}
  #sm-settings-modal{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:16px}
  #sm-settings-modal[hidden]{display:none}
  .sm-settings-backdrop{position:absolute;inset:0;background:rgba(10,7,24,.66);backdrop-filter:blur(3px)}
  .sm-settings-dialog{position:relative;z-index:1;display:flex;flex-direction:column;width:min(96vw,560px);max-height:min(94vh,860px);background:var(--surface);border:2px solid var(--ink-border);border-radius:24px;box-shadow:8px 8px 0 var(--card-shadow);overflow:hidden;color:var(--ink);font-family:var(--sans)}
  .sm-settings-dialog:focus{outline:none}
  .sm-settings-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 16px 12px 20px;border-bottom:2px solid var(--line)}
  .sm-settings-title-wrap{display:flex;align-items:flex-start;gap:11px;min-width:0}
  .sm-settings-mark{flex:none;width:34px;height:34px;border-radius:12px;display:grid;place-items:center;background:var(--pure-soft);color:var(--pure-ink);border:2px solid var(--pure-mid);font-family:var(--display);font-size:1.05rem;font-weight:900}
  .sm-settings-title{margin:0;font-family:var(--display);font-size:1.25rem;font-weight:900;line-height:1.2;color:var(--ink)}
  .sm-settings-sub{margin:3px 0 0;font-size:.86rem;line-height:1.45;color:var(--muted);overflow-wrap:anywhere}
  .sm-settings-close{width:36px;height:36px;border-radius:11px;box-shadow:2px 2px 0 var(--shadow-ink);flex:none}
  .sm-settings-btn svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round}
  .sm-settings-dialog a.btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .sm-settings-close svg{width:17px;height:17px}
  .sm-settings-body{padding:16px 20px 20px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:13px}
  .sm-settings-section{border:1.5px solid var(--line);border-radius:16px;background:var(--surface-2);padding:13px 14px}
  .sm-settings-section h3{margin:0 0 4px;font:800 .95rem var(--sans);color:var(--ink)}
  .sm-settings-section p{margin:0;color:var(--muted);font-size:.83rem;line-height:1.45}
  .sm-settings-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px}
  .sm-settings-actions .btn{min-height:40px}
  .sm-settings-status{display:block;margin-top:10px;padding:9px 11px;border-radius:11px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink-2);font-size:.8rem;line-height:1.45}
  .sm-settings-status.ok{border-color:var(--good-line);background:var(--good-soft);color:var(--good)}
  .sm-settings-status.err{border-color:var(--practice-line);background:var(--practice-soft);color:var(--practice-ink)}
  .sm-settings-meta{display:flex;flex-wrap:wrap;gap:6px 10px;margin-top:9px;font-size:.76rem;color:var(--muted)}
  .sm-settings-meta code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.74rem;background:var(--surface);border:1px solid var(--line-strong);border-radius:7px;padding:2px 6px;color:var(--ink-2);overflow-wrap:anywhere}
  .sm-settings-file{display:none}
  [data-act="report"],.report-open-btn,#reportModal,.calc-open-btn,#calcModal{display:none!important}
  @media(max-width:760px){
    #sm-settings-modal{padding:0;align-items:flex-end}
    .sm-settings-dialog{width:100%;max-height:94vh;border-radius:22px 22px 0 0;border-bottom:0;box-shadow:none;padding-bottom:env(safe-area-inset-bottom)}
    .sm-settings-head{padding:14px 12px 12px 16px}
    .sm-settings-body{padding:14px 14px 18px}
    .sm-settings-actions .btn{flex:1 1 auto;min-height:46px}
  }
</style>
<div id="sm-settings-modal" hidden>
  <div class="sm-settings-backdrop" data-sm-settings-close></div>
  <section class="sm-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="sm-settings-title" aria-describedby="sm-settings-desc" tabindex="-1">
    <header class="sm-settings-head">
      <div class="sm-settings-title-wrap">
        <span class="sm-settings-mark" aria-hidden="true">⚙</span>
        <div>
          <h2 class="sm-settings-title" id="sm-settings-title">Settings</h2>
          <p class="sm-settings-sub" id="sm-settings-desc">Offline iPad edition. Your progress and whiteboard stay on this device.</p>
        </div>
      </div>
      <button type="button" class="icon-btn sm-settings-close" id="sm-settings-close" aria-label="Close settings" title="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </header>
    <div class="sm-settings-body">
      <section class="sm-settings-section">
        <h3>Progress</h3>
        <p>Practice progress is saved in this browser. Back it up before you replace the HTML file or clear browser data.</p>
        <div class="sm-settings-actions">
          <button type="button" class="btn primary" id="sm-backup">Back up progress</button>
          <button type="button" class="btn ghost" id="sm-restore">Restore backup</button>
        </div>
        <input id="sm-restore-file" class="sm-settings-file" type="file" accept="application/json,.json">
        <span class="sm-settings-status" id="sm-progress-status" role="status" aria-live="polite">No backup or restore action yet.</span>
      </section>
      <section class="sm-settings-section">
        <h3>Whiteboard</h3>
        <p>Open the whiteboard from any question header. It fills the screen, shows the current question in the middle of the board behind your ink, and includes pen, highlighter, erasers, shapes, text, graph paper, zoom, pictures with paste, crop and resize, and undo.</p>
        <div class="sm-settings-actions">
          <button type="button" class="btn ghost" id="sm-open-whiteboard">Open whiteboard</button>
          <button type="button" class="btn ghost" id="sm-clear-whiteboard">Clear whiteboard</button>
        </div>
        <span class="sm-settings-status" id="sm-wb-status" role="status" aria-live="polite">Whiteboard drawings are saved on this device.</span>
      </section>
      <section class="sm-settings-section">
        <h3>Updates</h3>
        <p>This page works fully offline. When you are online, it can check for a newer iPad edition.</p>
        <div class="sm-settings-actions">
          <button type="button" class="btn ghost" id="sm-check-update">Check for updates</button>
          <a id="sm-download-update" class="btn primary" hidden href="https://github.com/friendcodes/sigmamath/raw/refs/heads/ipad-offline/SigmaMath-Offline.html">Download update</a>
        </div>
        <span class="sm-settings-status" id="sm-offline-status" role="status" aria-live="polite">Update check has not run yet.</span>
        <div class="sm-settings-meta"><span>Version <code id="sm-version-label">__VERSION__</code></span><span>Single-file offline build</span></div>
      </section>
    </div>
  </section>
</div>
<script id="sigmamath-offline-tools">
(function () {
  'use strict';
  var STORE_KEY = 'alevel_maths_v1';
  var VERSION = '__VERSION__';
  var VERSION_URL = 'https://raw.githubusercontent.com/friendcodes/sigmamath/ipad-offline/SigmaMath-Offline.html';
  var DOWNLOAD_URL = 'https://github.com/friendcodes/sigmamath/raw/refs/heads/ipad-offline/SigmaMath-Offline.html';
  var modal = document.getElementById('sm-settings-modal');
  var dialog = modal ? modal.querySelector('.sm-settings-dialog') : null;
  var closeBtn = document.getElementById('sm-settings-close');
  var progressStatus = document.getElementById('sm-progress-status');
  var wbStatus = document.getElementById('sm-wb-status');
  var updateStatus = document.getElementById('sm-offline-status');
  var updateLink = document.getElementById('sm-download-update');
  var fileInput = document.getElementById('sm-restore-file');
  var trigger = null;
  var lastFocus = null;

  function setStatus(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove('ok', 'err');
    if (kind) el.classList.add(kind);
  }

  function ensureSettingsButton() {
    if (document.getElementById('sm-settings-open')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sm-settings-open';
    btn.className = 'icon-btn sm-settings-btn';
    btn.setAttribute('aria-label', 'Settings and offline tools');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'sm-settings-modal');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('title', 'Settings');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var wrap = document.querySelector('.topbar-right');
    if (wrap) {
      var themeBtn = wrap.querySelector('#themeBtn');
      if (themeBtn) wrap.insertBefore(btn, themeBtn); else wrap.appendChild(btn);
    } else {
      btn.classList.add('sm-settings-fab');
      document.body.appendChild(btn);
    }
    btn.addEventListener('click', openSettings);
  }

  function openSettings() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    modal.removeAttribute('aria-hidden');
    document.body.classList.add('sm-settings-open');
    var triggerBtn = document.getElementById('sm-settings-open');
    if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'true');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeSettings() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sm-settings-open');
    var triggerBtn = document.getElementById('sm-settings-open');
    if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'false');
    var back = lastFocus && document.contains(lastFocus) ? lastFocus : triggerBtn;
    if (back && back.focus) back.focus({ preventScroll: true });
  }

  function trapDialogFocus(event) {
    if (event.key !== 'Tab' || !dialog || modal.hidden) return;
    var nodes = Array.prototype.slice.call(dialog.querySelectorAll('button:not([disabled]):not([hidden]),a[href]:not([hidden]),input:not([disabled]):not([hidden]),[tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function readProgress() {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) throw new Error('No saved progress was found in this browser yet.');
    var data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Saved progress is not valid.');
    return data;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = filename; link.style.display = 'none';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function checkForUpdates() {
    if (!updateStatus) return;
    if (navigator.onLine === false) {
      setStatus(updateStatus, 'You are offline. The app and whiteboard work fully offline. Connect to the internet to check for updates.', 'err');
      return;
    }
    setStatus(updateStatus, 'Checking for updates…', '');
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;
    fetch(VERSION_URL + '?version-check=' + Date.now(), { cache: 'no-store', signal: controller ? controller.signal : undefined })
      .then(function (response) { if (!response.ok) throw new Error('Update check unavailable'); return response.text(); })
      .then(function (text) {
        if (timer) clearTimeout(timer);
        var match = text.match(/name="sigmamath-offline-version" content="([^"]+)"/);
        if (match && match[1] && match[1] !== VERSION) {
          if (updateLink) { updateLink.hidden = false; updateLink.href = DOWNLOAD_URL; }
          setStatus(updateStatus, 'A newer iPad edition is available. Back up progress, download the update, then replace the old HTML file in OneDrive.', 'ok');
        } else {
          if (updateLink) updateLink.hidden = true;
          setStatus(updateStatus, 'This iPad edition is up to date.', 'ok');
        }
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        setStatus(updateStatus, 'Could not check for updates. The offline app still works; connect to the internet and try again.', 'err');
      });
  }

  ensureSettingsButton();
  if (closeBtn) closeBtn.addEventListener('click', closeSettings);
  if (modal) {
    modal.setAttribute('aria-hidden', 'true');
    modal.addEventListener('click', function (event) {
      if (event.target === modal || event.target.hasAttribute('data-sm-settings-close')) closeSettings();
    });
    modal.addEventListener('keydown', trapDialogFocus);
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modal && !modal.hidden) closeSettings();
  });

  var backupBtn = document.getElementById('sm-backup');
  if (backupBtn) backupBtn.addEventListener('click', function () {
    try {
      var backup = { app: 'SigmaMath', format: 1, exportedAt: new Date().toISOString(), progress: readProgress() };
      downloadBlob(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }), 'sigmamath-progress-backup.json');
      setStatus(progressStatus, 'Progress backup created. Keep this file somewhere safe.', 'ok');
    } catch (error) { setStatus(progressStatus, error.message || 'Could not create a progress backup.', 'err'); }
  });
  var restoreBtn = document.getElementById('sm-restore');
  if (restoreBtn && fileInput) restoreBtn.addEventListener('click', function () { fileInput.click(); });
  if (fileInput) fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var data = parsed && parsed.app === 'SigmaMath' && parsed.progress ? parsed.progress : parsed;
        if (!data || typeof data !== 'object' || Array.isArray(data) || !('stats' in data || 'mastery' in data || 'revisit' in data || 'filters' in data)) throw new Error('This file does not look like a SigmaMath progress backup.');
        localStorage.setItem(STORE_KEY, JSON.stringify(data));
        setStatus(progressStatus, 'Progress restored. Reloading SigmaMath…', 'ok');
        location.reload();
      } catch (error) { setStatus(progressStatus, error.message || 'Could not restore this backup.', 'err'); }
    };
    reader.onerror = function () { setStatus(progressStatus, 'Could not read that backup file.', 'err'); };
    reader.readAsText(file); fileInput.value = '';
  });

  var openWb = document.getElementById('sm-open-whiteboard');
  if (openWb) openWb.addEventListener('click', function () {
    var wb = window.SigmaMathWhiteboard;
    var opened = false;
    if (wb && typeof wb.open === 'function') {
      try { opened = wb.open(); } catch (error) { opened = false; }
    }
    if (opened) {
      setStatus(wbStatus, 'Whiteboard opened.', 'ok');
      closeSettings();
    } else {
      setStatus(wbStatus, 'Open a practice question first, then tap Whiteboard in the question header.', 'err');
    }
  });
  var clearWb = document.getElementById('sm-clear-whiteboard');
  if (clearWb) clearWb.addEventListener('click', function () {
    if (window.SigmaMathWhiteboard && typeof window.SigmaMathWhiteboard.clear === 'function') {
      window.SigmaMathWhiteboard.clear();
      setStatus(wbStatus, 'Whiteboard cleared. Use Undo on the whiteboard if this was a mistake.', 'ok');
    } else {
      setStatus(wbStatus, 'The whiteboard is not ready yet.', 'err');
    }
  });
  var checkBtn = document.getElementById('sm-check-update');
  if (checkBtn) checkBtn.addEventListener('click', checkForUpdates);
  window.addEventListener('load', function () {
    // No network request on load: the offline edition stays fully local until the user asks to check for updates.
    if (navigator.onLine === false) setStatus(updateStatus, 'You are offline. The app and whiteboard work fully offline.', '');
  });
})();
</script>`.replaceAll('__VERSION__', () => sourceSha);

html = html.replace('</body>', offlineTools + '\n</body>');

// Build-time assertions: the result must be a genuinely single-file app.
for (const file of [...cssFiles, ...jsFiles]) {
  if (html.includes('<script src="' + file + '"></script>') || html.includes('<link rel="stylesheet" href="' + file + '">')) {
    throw new Error('External app asset was not inlined: ' + file);
  }
}
if (/<script[^>]+\bsrc\s*=/i.test(html)) throw new Error('An external script tag remains in the offline edition.');
if (/<link[^>]+\brel\s*=\s*["']stylesheet["']/i.test(html)) throw new Error('An external stylesheet remains in the offline edition.');
if (/https:\/\/cdn\.jsdelivr\.net\/npm\/cap-widget/i.test(html)) throw new Error('CAPTCHA widget was not removed.');
if (/capEndpoint:\s*["'][^"']+["']|reportEndpoint:\s*["'][^"']+["']/.test(html)) throw new Error('Report/CAPTCHA endpoint remains configured.');
if (!html.includes('name="sigmamath-offline-version"') || !html.includes('sm-backup') || !html.includes('sm-restore')) {
  throw new Error('Offline version or progress backup tools are missing.');
}
if (html.includes('id="reportModal"')) throw new Error('Report modal was not removed from the offline edition.');
if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html)) throw new Error('A Google Fonts request remains in the offline edition.');
if (!html.includes('data-inline-source="scripts/fonts"') || !html.includes('data:font/woff2;base64,')) throw new Error('Embedded offline fonts are missing.');
if (!/<meta name="mobile-web-app-capable" content="yes">/.test(html)) throw new Error('Mobile web app meta tag is missing.');
if (!html.includes('root.MC.paperImages=') || !html.includes('data:image/webp;base64,')) throw new Error('Embedded TMUA paper images are missing.');
if (!html.includes('tmuaZoomModal') || !html.includes('data-tmua-zoom')) throw new Error('TMUA image lightbox is missing.');
if (!html.includes("wrap.id = 'swb'") || !html.includes('swb-clear') || !html.includes('swb-undo') || !html.includes('swb-redo')) throw new Error('Shared whiteboard is missing.');
if (!html.includes("['highlighter',") || !html.includes('data-paper="graph"') || !html.includes('swb-zoom-in') || !html.includes('swb-image') || !html.includes('swb-crop')) {
  throw new Error('Shared whiteboard tools are incomplete.');
}
if (html.includes('id="sm-whiteboard"') || html.includes('sm-wb-tools')) throw new Error('Old whiteboard code remains in the offline edition.');
if (!html.includes('id="sm-settings-modal"') || !html.includes('sm-settings-dialog')) throw new Error('Offline settings dialog is missing.');
function isHtmlWhitespace(character) {
  return character === ' ' || character === '\t' || character === '\n' || character === '\r' || character === '\f';
}

function isTagNameBoundary(character, allowSlash) {
  return character === '>' || (allowSlash && character === '/') || isHtmlWhitespace(character);
}

function stripRawTextElements(source, tagName) {
  const lowerSource = source.toLowerCase();
  const openingPrefix = '<' + tagName;
  const closingPrefix = '</' + tagName;
  let cursor = 0;
  let output = '';

  while (cursor < source.length) {
    const opening = lowerSource.indexOf(openingPrefix, cursor);
    if (opening === -1) {
      output += source.slice(cursor);
      break;
    }

    const openingBoundary = lowerSource[opening + openingPrefix.length];
    if (openingBoundary && !/[\s/>]/.test(openingBoundary)) {
      output += source.slice(cursor, opening + openingPrefix.length);
      cursor = opening + openingPrefix.length;
      continue;
    }

    const openingEnd = source.indexOf('>', opening + openingPrefix.length);
    if (openingEnd === -1) throw new Error('Malformed <' + tagName + '> element in offline HTML.');

    const closing = lowerSource.indexOf(closingPrefix, openingEnd + 1);
    if (closing === -1) throw new Error('Unclosed <' + tagName + '> element in offline HTML.');
    const closingBoundary = lowerSource[closing + closingPrefix.length];
    if (closingBoundary && !/[\s>]/.test(closingBoundary)) {
      output += source.slice(cursor, openingEnd + 1);
      cursor = openingEnd + 1;
      continue;
    }

    const closingEnd = source.indexOf('>', closing + closingPrefix.length);
    if (closingEnd === -1) throw new Error('Malformed closing </' + tagName + '> element in offline HTML.');
    output += source.slice(cursor, opening);
    cursor = closingEnd + 1;
  }

  return output;
}

const markupOnly = stripRawTextElements(stripRawTextElements(html, 'script'), 'style');
if (/<iframe[^>]+src=/i.test(markupOnly)) throw new Error('An external iframe remains in the offline edition.');
if (/<(?:img|source|video|audio)[^>]+src=["']https?:/i.test(markupOnly)) throw new Error('An external media request remains in the offline edition.');
if (/<link[^>]+href=["']https?:\/\/(?!github\.com)/i.test(markupOnly) && !/rel=["']noopener["']/.test(markupOnly)) throw new Error('An external resource link remains in the offline edition.');

// Every embedded image key must match a path used in the paper data, so no TMUA image can point to a missing file.
for (const rel of paperImagePaths) {
  if (!paperImageMap[rel] || !paperImageMap[rel].startsWith('data:image/')) throw new Error('TMUA paper image was not embedded: ' + rel);
}

fs.writeFileSync(path.join(root, 'SigmaMath-Offline.html'), html);
console.log('Built single-file SigmaMath iPad edition for ' + sourceSha + ' (' + html.length + ' characters, ' + paperImagePaths.length + ' embedded TMUA images).');
