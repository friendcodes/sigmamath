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
  'assets/app.js',
];

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Keep the standalone build in sync with the actual app entry point.
html = html
  .replace(/<link rel="preconnect"[^>]*>\s*/g, '')
  .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/g, '')
  .replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/cap-widget@[^"]*"[^>]*><\/script>\s*/g, '')
  .replace(/<script>\s*window\.SIGMAMATH_CONFIG\s*=\s*\{[\s\S]*?\};\s*<\/script>\s*/g, '<script>window.SIGMAMATH_CONFIG = { capEndpoint: "", reportEndpoint: "" };</script>\n');

// Inline every first-party stylesheet and script. Fail closed if index.html changes.
for (const file of cssFiles) {
  const name = path.basename(file);
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  const tag = '<link rel="stylesheet" href="' + file + '">';
  if (!html.includes(tag)) throw new Error('Missing stylesheet reference in index.html: ' + file);
  html = html.replace(tag, () => '<style data-inline-source="' + file + '">\n' + content + '\n</style>');
}
for (const file of jsFiles) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  const tag = '<script src="' + file + '"></script>';
  if (!html.includes(tag)) throw new Error('Missing script reference in index.html: ' + file);
  html = html.replace(tag, () => '<script data-inline-source="' + file + '">\n' + content + '\n</script>');
}

html = html
  .replace(/<title>[^<]*<\/title>/, '<title>SigmaMath iPad Edition</title>')
  .replace(/<button[^>]*data-act="report"[^>]*>[\s\S]*?<\/button>/g, '')
  .replace(/<button[^>]*class="foot-link"[^>]*data-act="report"[^>]*>[\s\S]*?<\/button>/g, '')
  .replace(/<!-- problem report modal,[\s\S]*?(?=<!-- numworks calculator popup)/g, '')
  .replace(/<meta name="sigmamath-offline-version"[^>]*>\s*/g, '')
  .replace('</head>', '<meta name="sigmamath-offline-version" content="' + sourceSha + '">\n</head>');

const offlineTools = String.raw`
<style id="sigmamath-offline-tools-style">
  #sigmamath-offline-tools{position:fixed;z-index:100000;right:12px;bottom:12px;font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#241d3b}
  #sm-settings-open{width:42px;height:42px;border:1px solid #d8d3e6;border-radius:50%;background:#fff;color:#392b68;box-shadow:0 2px 12px #0002;font-size:20px;cursor:pointer}
  #sm-settings-dialog{display:none;position:fixed;inset:0;z-index:100001;background:#17132966;align-items:flex-end;justify-content:flex-end;padding:16px}
  #sm-settings-dialog.open{display:flex}
  #sm-settings-dialog .sm-card{width:min(440px,100%);max-height:min(80vh,620px);overflow:auto;border-radius:18px;background:#fff;color:#241d3b;box-shadow:0 12px 48px #0004;padding:18px}
  #sm-settings-dialog .sm-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;font-size:18px;font-weight:750}
  #sm-settings-dialog .sm-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
  #sm-settings-dialog button,#sm-settings-dialog a{appearance:none;border:1px solid #d8d3e6;border-radius:10px;padding:9px 12px;background:#f7f5fc;color:#302653;font:inherit;font-weight:650;text-decoration:none;cursor:pointer}
  #sm-settings-dialog .sm-update{background:#392b68;color:#fff;border-color:#392b68}
  #sm-settings-dialog .sm-status{display:block;margin-top:12px;padding:10px;border-radius:9px;background:#f4f2f8;color:#625b70;font-size:12px}
  #sm-settings-dialog input{display:none}
  #sm-settings-dialog button:focus-visible,#sm-settings-dialog a:focus-visible,#sm-settings-open:focus-visible{outline:3px solid #9b87ef;outline-offset:3px}
  [data-act="report"],.report-open-btn,#reportModal{display:none!important}
  @media(max-width:520px){#sm-settings-dialog{padding:8px}#sm-settings-dialog .sm-card{max-height:85vh}}
</style>
<div id="sigmamath-offline-tools" aria-label="Offline edition settings">
  <button type="button" id="sm-settings-open" aria-label="Settings" title="Settings">⚙</button>
  <div id="sm-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="sm-settings-title">
    <section class="sm-card">
      <div class="sm-title"><span id="sm-settings-title">Settings</span><button type="button" id="sm-settings-close" aria-label="Close settings">✕</button></div>
      <p>Progress is saved on this device.</p>
      <div class="sm-actions">
        <button type="button" id="sm-backup">Back up progress</button>
        <button type="button" id="sm-restore">Restore backup</button>
        <a id="sm-download-update" class="sm-update" hidden href="https://github.com/friendcodes/sigmamath/raw/refs/heads/ipad-offline/SigmaMath-Offline.html">Download update</a>
      </div>
      <input id="sm-restore-file" type="file" accept="application/json,.json">
      <span class="sm-status" id="sm-offline-status" role="status" aria-live="polite">Update status will appear here.</span>
    </section>
  </div>
</div>
<script id="sigmamath-offline-tools">
(function () {
  'use strict';
  var STORE_KEY = 'alevel_maths_v1';
  var VERSION = '__VERSION__';
  var VERSION_URL = 'https://raw.githubusercontent.com/friendcodes/sigmamath/ipad-offline/SigmaMath-Offline.html';
  var DOWNLOAD_URL = 'https://github.com/friendcodes/sigmamath/raw/refs/heads/ipad-offline/SigmaMath-Offline.html';
  var status = document.getElementById('sm-offline-status');
  var update = document.getElementById('sm-download-update');
  var fileInput = document.getElementById('sm-restore-file');
  var dialog = document.getElementById('sm-settings-dialog');
  function setStatus(text) { status.textContent = text; }
  document.getElementById('sm-settings-open').addEventListener('click', function () { dialog.classList.add('open'); document.getElementById('sm-settings-close').focus(); });
  document.getElementById('sm-settings-close').addEventListener('click', function () { dialog.classList.remove('open'); document.getElementById('sm-settings-open').focus(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.classList.remove('open'); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') dialog.classList.remove('open'); });
  function readProgress() {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) throw new Error('No saved progress was found in this browser.');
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
  document.getElementById('sm-backup').addEventListener('click', function () {
    try {
      var backup = { app: 'SigmaMath', format: 1, exportedAt: new Date().toISOString(), progress: readProgress() };
      downloadBlob(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }), 'sigmamath-progress-backup.json');
      setStatus('Progress backup created. Keep this file somewhere safe.');
    } catch (error) { setStatus(error.message || 'Could not create a progress backup.'); }
  });
  document.getElementById('sm-restore').addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var data = parsed && parsed.app === 'SigmaMath' && parsed.progress ? parsed.progress : parsed;
        if (!data || typeof data !== 'object' || Array.isArray(data) || !('stats' in data || 'mastery' in data || 'revisit' in data || 'filters' in data)) throw new Error('This file does not look like a SigmaMath progress backup.');
        localStorage.setItem(STORE_KEY, JSON.stringify(data));
        setStatus('Progress restored. Reloading SigmaMath…'); location.reload();
      } catch (error) { setStatus(error.message || 'Could not restore this backup.'); }
    };
    reader.onerror = function () { setStatus('Could not read that backup file.'); };
    reader.readAsText(file); fileInput.value = '';
  });
  window.addEventListener('load', function () {
    fetch(VERSION_URL + '?version-check=' + Date.now(), { cache: 'no-store' })
      .then(function (response) { if (!response.ok) throw new Error('Update check unavailable'); return response.text(); })
      .then(function (html) {
        var match = html.match(/name="sigmamath-offline-version" content="([^"]+)"/);
        if (match && match[1] && match[1] !== VERSION) {
          update.hidden = false;
          update.href = DOWNLOAD_URL;
          setStatus('A newer iPad edition is available. Back up progress, download the update, then replace the old HTML file in OneDrive.');
        } else { setStatus('This iPad edition is up to date.'); }
      })
      .catch(function () { setStatus('Could not check for updates. The offline app still works; connect to the internet to check again.'); });
  });
})();
</script>`.replace('__VERSION__', sourceSha);

const whiteboard = fs.readFileSync(path.join(root, 'scripts/ipad-whiteboard.html'), 'utf8');
html = html.replace('</body>', offlineTools + '\n' + whiteboard + '\n</body>');

// Build-time assertions: the result must be a genuinely single-file app.
for (const file of [...cssFiles, ...jsFiles]) {
  if (html.includes('<script src="' + file + '"></script>') || html.includes('<link rel="stylesheet" href="' + file + '">')) {
    throw new Error('External app asset was not inlined: ' + file);
  }
}
if (/https:\/\/cdn\.jsdelivr\.net\/npm\/cap-widget/i.test(html)) throw new Error('CAPTCHA widget was not removed.');
if (/capEndpoint:\s*["'][^"']+["']|reportEndpoint:\s*["'][^"']+["']/.test(html)) throw new Error('Report/CAPTCHA endpoint remains configured.');
if (!html.includes('name="sigmamath-offline-version"') || !html.includes('sm-backup') || !html.includes('sm-restore')) {
  throw new Error('Offline version or progress backup tools are missing.');
}
if (html.includes('id="reportModal"')) throw new Error('Report modal was not removed from the offline edition.');
if (!html.includes('id="sm-whiteboard"') || !html.includes('sm-wb-clear') || !html.includes('sm-wb-undo')) throw new Error('iPad whiteboard is missing.');

fs.writeFileSync(path.join(root, 'SigmaMath-Offline.html'), html);
console.log('Built single-file SigmaMath iPad edition for ' + sourceSha + ' (' + html.length + ' characters).');
