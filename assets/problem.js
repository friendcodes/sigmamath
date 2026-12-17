/* A-Level Maths Practice: problem solving generator (mixed topics and new formats) */
(function (root) {
'use strict';
const MC = root.MC;

function rand(n) { return Math.floor(Math.random() * n); }
function pick(arr) { return arr[rand(arr.length)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function randomSeed() { return ((Math.random() * 0xFFFFFFFF) >>> 0) || 1; }

const FORMATS = [
  { id: 'all', name: 'All formats', blurb: 'Choose a format below, or leave it on All formats to mix them.' },
  { id: 'multipart', name: 'Two-topic problem', blurb: 'Two questions from different topics joined into one problem, with a part (a) and a part (b).' },
  { id: 'spot', name: 'Spot the mistake', blurb: 'A worked solution has one line changed so that it is wrong. Find the wrong line.' },
  { id: 'odd', name: 'Which answer is wrong?', blurb: 'Four short questions from different topics, each with a claimed answer. Exactly one claimed answer is wrong.' },
];
const FORMAT_IDS = ['multipart', 'spot', 'odd'];

function topicMeta(q) {
  const t = MC.topicById(q.topicId);
  return { id: q.topicId, name: q.topicName, area: q.area, year: t ? t.year : 1 };
}
function uniqueTopics(qs) {
  const seen = new Set(), out = [];
  qs.forEach(q => { if (!seen.has(q.topicId)) { seen.add(q.topicId); out.push(topicMeta(q)); } });
  return out;
}

// blank out the inside of \text{...} and \mathrm{...} so numbers in words are not changed
function maskText(tex) {
  return String(tex || '')
    .replace(/\\text\s*\{[^{}]*\}/g, m => ' '.repeat(m.length))
    .replace(/\\mathrm\s*\{[^{}]*\}/g, m => ' '.repeat(m.length));
}

// change one number in a LaTeX string so that the value is different
function mutateNumber(tex) {
  const src = String(tex || '');
  const masked = maskText(src);
  const re = /\d+(?:\.\d+)?/g;
  const spots = [];
  let m;
  while ((m = re.exec(masked))) spots.push({ index: m.index, text: m[0] });
  if (!spots.length) return null;
  const s = pick(spots);
  let rep;
  if (s.text.indexOf('.') >= 0) {
    const dec = s.text.split('.')[1].length;
    rep = (Number(s.text) + 1).toFixed(dec);
  } else {
    rep = String(parseInt(s.text, 10) + 1);
  }
  if (rep === s.text) return null;
  return src.slice(0, s.index) + rep + src.slice(s.index + s.text.length);
}

function standardTopics() { return MC.TOPICS.filter(t => !t.legacy); }
function genFromTopic(t, accept) {
  for (let i = 0; i < 30; i++) {
    let q;
    try { q = MC.generate(t.id, randomSeed()); } catch (e) { continue; }
    if (accept && !accept(q)) continue;
    return q;
  }
  return null;
}

function genMultipart(opts) {
  const accept = (opts && opts.accept) || (() => true);
  const topics = standardTopics();
  for (let attempt = 0; attempt < 80; attempt++) {
    const t1 = pick(topics);
    const otherArea = topics.filter(t => t.id !== t1.id && t.area !== t1.area);
    const otherAny = topics.filter(t => t.id !== t1.id);
    const t2 = pick(otherArea.length && Math.random() < 0.75 ? otherArea : otherAny);
    const q1 = genFromTopic(t1, accept);
    if (!q1) continue;
    const q2 = genFromTopic(t2, accept);
    if (!q2) continue;
    if (q1.prompt === q2.prompt && q1.tex === q2.tex) continue;
    return { format: 'multipart', title: 'Two-topic problem', topics: uniqueTopics([q1, q2]), parts: [q1, q2] };
  }
  return null;
}

const SKIP_LEAD = /^(let|write down|state|identify|look for|recall|note|in this|use the (identity|formula))/i;

function genSpot() {
  const topics = standardTopics();
  for (let i = 0; i < 220; i++) {
    const t = pick(topics);
    let q;
    try { q = MC.generate(t.id, randomSeed()); } catch (e) { continue; }
    const steps = q.steps || [];
    if (!q.answerTex || steps.length < 3) continue;
    const candidates = [];
    steps.forEach((st, idx) => {
      if (!st || !st.tex) return;
      if (!/=|\\le|\\ge|\\approx/.test(st.tex)) return;
      if (st.lead && SKIP_LEAD.test(st.lead)) return;
      if (!mutateNumber(st.tex)) return;
      candidates.push(idx);
    });
    if (!candidates.length) continue;
    const wi = pick(candidates);
    const bad = mutateNumber(steps[wi].tex);
    if (!bad || bad === steps[wi].tex) continue;
    const shown = steps.map((st, idx) => ({ lead: st.lead || '', tex: idx === wi ? bad : st.tex }));
    return {
      format: 'spot', title: 'Spot the mistake', topics: [topicMeta(q)], q,
      steps: shown, wrongIndex: wi, correctTex: steps[wi].tex,
    };
  }
  return null;
}

function genOdd() {
  const topics = shuffle(standardTopics());
  const chosen = [];
  for (let i = 0; i < topics.length && chosen.length < 4; i++) {
    const q = genFromTopic(topics[i], q => {
      if (!q.answerTex || q.answerTex.length > 80) return false;
      if (!/\d/.test(maskText(q.answerTex))) return false;
      const bad = mutateNumber(q.answerTex);
      return !!bad && bad !== q.answerTex;
    });
    if (q) chosen.push(q);
  }
  if (chosen.length < 4) return null;
  const wi = rand(4);
  const options = chosen.map((q, idx) => {
    if (idx !== wi) return { q, claimed: q.answerTex, wrong: false };
    let bad = null;
    for (let k = 0; k < 6 && !bad; k++) {
      const m = mutateNumber(q.answerTex);
      if (m && m !== q.answerTex) bad = m;
    }
    return { q, claimed: bad, wrong: true };
  });
  if (!options[wi].claimed) return null;
  return { format: 'odd', title: 'Which answer is wrong?', topics: uniqueTopics(chosen), options, wrongIndex: wi };
}

function generate(formatId, opts) {
  let fmt = formatId;
  if (!fmt || FORMAT_IDS.indexOf(fmt) < 0) fmt = pick(FORMAT_IDS);
  if (fmt === 'multipart') return genMultipart(opts);
  if (fmt === 'spot') return genSpot();
  if (fmt === 'odd') return genOdd();
  return null;
}

MC.problem = { FORMATS, generate, mutateNumber };
})(typeof window !== 'undefined' ? window : globalThis);
