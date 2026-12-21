import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const sourceSha = process.env.SOURCE_SHA || 'development';
const cssFiles = ['assets/katex.css','assets/styles.css'];
const jsFiles = ['assets/katex.js','assets/core.js','assets/graph.js','assets/topics-algebra.js','assets/topics-calculus.js','assets/topics-stats.js','assets/lds.js','assets/topics-mechanics.js','assets/legacy.js','assets/engine.js','assets/problem.js','assets/answer-check.js','assets/app.js'];
let html = fs.readFileSync(path.join(root,'index.html'),'utf8');
html = html.replace(/<link rel="preconnect"[^>]*>\s*/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/g,'');
for (const file of cssFiles) {
 const name=file.split('/').pop(), content=fs.readFileSync(path.join(root,file),'utf8');
 const old='<link rel="stylesheet" href="assets/'+name+'">';
 if (!html.includes(old)) throw new Error('Missing stylesheet '+file);
 html=html.replace(old,()=>'<style>\n'+content+'\n</style>');
}
for (const file of jsFiles) {
 const content=fs.readFileSync(path.join(root,file),'utf8');
 const old='<script src="'+file+'"></script>';
 if (!html.includes(old)) throw new Error('Missing script '+file);
 html=html.replace(old,() => '<script>\n/* '+file+' */\n'+content+'\n</script>');
}
html=html.replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/cap-widget@0\.1\.69" defer><\/script>\s*/g,'');
html=html.replace(/<script>\s*window\.SIGMAMATH_CONFIG = \{[\s\S]*?\};\s*<\/script>/g,'<script>window.SIGMAMATH_CONFIG = { capEndpoint: "", reportEndpoint: "" };</script>');
html=html.replace(/<title>[^<]*<\/title>/,'<title>SigmaMath Offline</title>');
html=html.replace('</head','<meta name="sigmamath-offline-version" content="'+sourceSha+'">\n</head');
const updater = `
(function () {
 var currentVersion = '__VERSION__';
 var latestUrl = 'https://raw.githubusercontent.com/friendcodes/sigmamath/ipad-offline/SigmaMath-Offline.html';
 function show(message) {
  var bar=document.getElementById('offline-update-bar');
  if(!bar){bar=document.createElement('div');bar.id='offline-update-bar';bar.style.cssText='position:fixed;z-index:99999;left:12px;right:12px;bottom:12px;padding:12px 14px;border-radius:14px;background:#211944;color:#fff;font:14px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;box-shadow:0 4px 24px #0004;display:flex;gap:12px;align-items:center;justify-content:space-between';document.body.appendChild(bar);}
  bar.replaceChildren();
  var label=document.createElement('span');label.textContent=message;bar.appendChild(label);
  var link=document.createElement('a');link.href='https://github.com/friendcodes/sigmamath/blob/ipad-offline/SigmaMath-Offline.html';link.textContent='Get update';link.style.cssText='color:#fff;font-weight:700;white-space:nowrap';link.target='_blank';link.rel='noopener';bar.appendChild(link);
 }
 window.addEventListener('load',function(){
  fetch(latestUrl+'?check='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('offline');return r.text();}).then(function(t){var m=t.match(/name="sigmamath-offline-version" content="([^"]+)"/);if(m&&m[1]!==currentVersion)show('A newer SigmaMath Offline version is available.');}).catch(function(){});
 });
})();
`;
html=html.replace('</body>','<script>\\n'+updater.replace('__VERSION__',sourceSha)+'\\n</script>\\n</body>');
html=html.replace('</head>','<style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.foot-link[data-act="report"],[data-act="report"]{display:none!important}</style>\\n</head>');
fs.writeFileSync(path.join(root,'SigmaMath-Offline.html'),html);
console.log('Built standalone edition for '+sourceSha);
