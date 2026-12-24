/* SigmaMath report backend: serves the static site, runs Cap challenges and forwards problem reports. */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generateChallenge, validateChallenge } from 'capjs-core';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SERVER_DIR, '..');
const CAP_SCOPE = 'report';
const MAX_BODY = 64 * 1024;

const REPORT_TYPES = {
  'incorrect-question': 'Incorrect question',
  'incorrect-answer': 'Incorrect answer',
  'typo': 'Typo or wording',
  'makes-no-sense': 'Question does not make sense',
  'wrong-solution': 'Wrong worked solution',
  'other': 'Something else',
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

// load server/.env without overriding real environment variables
function loadEnvFile(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return; }
  if (!text) return;
  text.split(/\r?\n/).forEach(line => {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m) return;
    let val = m[2];
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = val;
  });
}
loadEnvFile(path.join(SERVER_DIR, '.env'));

function capSecret() {
  const s = process.env.CAP_SECRET || '';
  return s.length >= 16 ? s : '';
}
function reportDir() {
  const dir = process.env.REPORT_DIR || './data';
  return path.resolve(SERVER_DIR, dir);
}

// one-time challenges and redeemed tokens. Single process only: use a shared store if you run more than one server.
const nonceStore = new Map();
const tokenStore = new Map();
function sweep(map) {
  const now = Date.now();
  for (const [k, exp] of map) if (exp <= now) map.delete(k);
}
function consumeNonce(sig, ttlMs) {
  sweep(nonceStore);
  if (nonceStore.has(sig)) return false;
  nonceStore.set(sig, Date.now() + Math.max(1, ttlMs));
  return true;
}
function consumeCapToken(token) {
  if (typeof token !== 'string' || token.length > 512) return false;
  const parts = token.split(':');
  if (parts.length < 2 || !parts[0] || !parts[1]) return false;
  const key = parts[0] + ':' + crypto.createHash('sha256').update(parts[1]).digest('hex');
  sweep(tokenStore);
  const expires = tokenStore.get(key);
  if (!expires || expires <= Date.now()) {
    tokenStore.delete(key);
    return false;
  }
  tokenStore.delete(key);
  return true;
}

// simple per-IP limit for reports
const reportHits = new Map();
function reportRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const limit = 20;
  const hits = (reportHits.get(ip) || []).filter(t => now - t < windowMs);
  if (hits.length >= limit) { reportHits.set(ip, hits); return true; }
  hits.push(now);
  reportHits.set(ip, hits);
  if (reportHits.size > 5000) {
    for (const [k, v] of reportHits) if (!v.some(t => now - t < windowMs)) reportHits.delete(k);
  }
  return false;
}

function sendJson(res, status, obj, headers) {
  if (res.headersSent) return;
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(headers || {}),
  });
  res.end(JSON.stringify(obj));
}
function sendText(res, status, text) {
  if (res.headersSent) return;
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(text);
}

function readJson(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    let failed = false;
    req.on('data', chunk => {
      if (failed) return;
      size += chunk.length;
      if (size > limit) {
        failed = true;
        // Stop reading but keep the socket open so the client still gets a 413 response.
        reject(Object.assign(new Error('Request body is too large.'), { status: 413, expose: true }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (failed) return;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) { resolve({}); return; }
      try {
        const obj = JSON.parse(raw);
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('not an object');
        resolve(obj);
      } catch (e) {
        reject(Object.assign(new Error('Request body is not valid JSON.'), { status: 400, expose: true }));
      }
    });
    req.on('error', err => { if (!failed) { failed = true; reject(err); } });
  });
}

function allowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return { allowed: true, origin: null };
  let parsed;
  try { parsed = new URL(origin); } catch (e) { return { allowed: false, origin: null }; }
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (parsed.host === host) return { allowed: true, origin };
  const list = String(process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (list.includes(origin)) return { allowed: true, origin };
  return { allowed: false, origin: null };
}
function applyCors(req, res) {
  const info = allowedOrigin(req);
  if (!info.allowed) return false;
  if (info.origin) {
    res.setHeader('Access-Control-Allow-Origin', info.origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  return true;
}

function cleanLine(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function cleanDetails(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);
}
function oneLine(s, max) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, max); }

function reportSummary(r) {
  return [
    'New SigmaMath problem report',
    'Type: ' + r.typeLabel,
    'Question code: ' + (r.code || 'general page'),
    'Topic: ' + (r.topic || 'not given'),
    'Difficulty: ' + (r.difficulty || 'not given'),
    'Page: ' + (r.page || 'not given'),
    'Report ID: ' + r.id,
    '',
    'Details:',
    r.details || '(no extra details)',
  ].join('\n');
}
function reportIssueTitle(r) {
  return '[Report] ' + r.typeLabel + ': ' + oneLine(r.code || 'general page', 80);
}
function reportIssueBody(r) {
  return [
    '### Problem report',
    '',
    '- **Type:** ' + r.typeLabel,
    '- **Question code:** ' + (r.code ? '`' + r.code + '`' : 'general page'),
    '- **Topic:** ' + (r.topic || 'not given'),
    '- **Difficulty:** ' + (r.difficulty || 'not given'),
    '- **Page:** ' + (r.page || 'not given'),
    '- **Report ID:** ' + r.id,
    '',
    '### Details',
    '',
    r.details || '_No extra details._',
  ].join('\n');
}

async function deliverReport(r) {
  const delivered = [];
  const failed = [];
  const summary = reportSummary(r);
  const tryChannel = async (name, fn) => {
    try { await fn(); delivered.push(name); }
    catch (err) {
      failed.push(name);
      console.error('[report] ' + name + ' delivery failed:', err && err.message ? err.message : err);
    }
  };
  const tasks = [];

  if (process.env.GITHUB_TOKEN) {
    const repo = process.env.GITHUB_REPO || 'friendcodes/sigmamath';
    tasks.push(tryChannel('github', async () => {
      const res = await fetch('https://api.github.com/repos/' + repo + '/issues', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'sigmamath-reports',
        },
        body: JSON.stringify({ title: reportIssueTitle(r), body: reportIssueBody(r), labels: ['bug'] }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error('GitHub responded ' + res.status);
    }));
  }
  if (process.env.REPORT_WEBHOOK_URL) {
    tasks.push(tryChannel('webhook', async () => {
      const res = await fetch(process.env.REPORT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: summary, content: summary, report: r }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error('Webhook responded ' + res.status);
    }));
  }
  if (process.env.RESEND_API_KEY && process.env.REPORT_EMAIL_TO) {
    tasks.push(tryChannel('email', async () => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.REPORT_EMAIL_FROM || 'SigmaMath Reports <onboarding@resend.dev>',
          to: [process.env.REPORT_EMAIL_TO],
          subject: reportIssueTitle(r),
          text: summary,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error('Resend responded ' + res.status);
    }));
  }

  await Promise.all(tasks);
  return { delivered, failed };
}

async function handleChallenge(req, res) {
  const secret = capSecret();
  if (!secret) return sendJson(res, 503, { error: 'The human check is not set up on this server yet.' });
  const opts = { format: 2, protocols: ['hashwx', 'instrumentation'], scope: CAP_SCOPE };
  const diff = Number(process.env.CAP_HASHWX_DIFFICULTY);
  if (Number.isFinite(diff) && diff > 0) opts.hashwxDifficulty = diff;
  try {
    const result = await generateChallenge(secret, opts);
    return sendJson(res, 200, result);
  } catch (err) {
    console.error('[cap] challenge failed:', err);
    return sendJson(res, 500, { error: 'Could not start the human check. Try again.' });
  }
}

async function handleRedeem(req, res) {
  const secret = capSecret();
  if (!secret) return sendJson(res, 503, { error: 'The human check is not set up on this server yet.' });
  const body = await readJson(req, MAX_BODY);
  let result;
  try {
    result = await validateChallenge(secret, body, { scope: CAP_SCOPE, consumeNonce });
  } catch (err) {
    console.error('[cap] redeem failed:', err);
    return sendJson(res, 500, { success: false, reason: 'server_error', error: 'Human check failed. Try again.' });
  }
  if (!result || !result.success) {
    return sendJson(res, 403, {
      success: false,
      reason: (result && result.reason) || 'invalid_solution',
      error: 'Human check failed. Try again.',
      ...(result && result.instr_error ? { instr_error: true } : {}),
    });
  }
  if (!result.tokenKey || !result.token || !result.expires) {
    return sendJson(res, 500, { success: false, reason: 'server_error', error: 'Human check failed. Try again.' });
  }
  tokenStore.set(result.tokenKey, result.expires);
  return sendJson(res, 200, { success: true, token: result.token, expires: result.expires });
}

async function handleReport(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  if (reportRateLimited(ip)) {
    return sendJson(res, 429, { error: 'Too many reports were sent from this connection. Wait a few minutes and try again.', code: 'rate_limited' });
  }
  const body = await readJson(req, MAX_BODY);

  const type = String(body.type || '');
  if (!Object.prototype.hasOwnProperty.call(REPORT_TYPES, type)) {
    return sendJson(res, 400, { error: 'Choose what is wrong before sending.', code: 'type' });
  }
  const details = cleanDetails(body.details, 1500);
  if (type === 'other' && !details) {
    return sendJson(res, 400, { error: 'Tell us a little about the problem before sending.', code: 'details' });
  }

  // Check the human check before any report is saved or delivered.
  const secret = capSecret();
  if (!secret) {
    return sendJson(res, 503, { error: 'Reporting is not available on this server yet. You can report the problem on GitHub instead.', code: 'not_configured' });
  }
  const token = body['cap-token'] || body.capToken || '';
  if (!consumeCapToken(token)) {
    return sendJson(res, 403, { error: 'The human check was not accepted. Complete it again, then send your report.', code: 'captcha' });
  }

  const code = cleanLine(body.code, 300).replace(/`/g, '');
  const topic = cleanLine(body.topic, 120).replace(/`/g, '');
  const difficulty = [1, 2, 3].includes(Number(body.difficulty)) ? Number(body.difficulty) : null;
  const page = cleanLine(body.page, 500).replace(/`/g, '');
  const report = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    type,
    typeLabel: REPORT_TYPES[type],
    details,
    code,
    topic,
    difficulty,
    page,
  };

  let persisted = false;
  const reportFile = path.join(reportDir(), 'reports.jsonl');
  try {
    await fsp.mkdir(path.dirname(reportFile), { recursive: true });
    await fsp.appendFile(reportFile, JSON.stringify(report) + '\n', { mode: 0o600 });
    persisted = true;
  } catch (err) {
    console.error('[report] could not save report:', err);
  }

  const delivery = await deliverReport(report);
  if (!persisted && !delivery.delivered.length) {
    return sendJson(res, 502, { error: 'The report could not be saved. Try again in a moment.', code: 'delivery' });
  }
  return sendJson(res, 200, { ok: true, id: report.id });
}

function health() {
  const channels = [];
  if (process.env.GITHUB_TOKEN) channels.push('github');
  if (process.env.REPORT_WEBHOOK_URL) channels.push('webhook');
  if (process.env.RESEND_API_KEY && process.env.REPORT_EMAIL_TO) channels.push('email');
  return { ok: true, capConfigured: !!capSecret(), reportChannels: channels };
}

async function serveStatic(req, res, pathname) {
  let rel;
  if (pathname === '/' || pathname === '/index.html') rel = 'index.html';
  else {
    const m = /^\/assets\/([A-Za-z0-9][A-Za-z0-9._-]*\.(?:js|css))$/.exec(pathname);
    if (!m) return sendText(res, 404, 'Not found');
    rel = 'assets/' + m[1];
  }
  const file = path.join(ROOT, rel);
  let data;
  try {
    data = await fsp.readFile(file);
  } catch (err) {
    return sendText(res, err && err.code === 'ENOENT' ? 404 : 500, err && err.code === 'ENOENT' ? 'Not found' : 'Could not read file');
  }
  const ext = path.extname(rel);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': data.length,
    'Cache-Control': 'no-cache',
  });
  if (req.method === 'HEAD') res.end();
  else res.end(data);
}

async function handleRequest(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  let url;
  try { url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost')); }
  catch (e) { return sendJson(res, 400, { error: 'Bad request.' }); }
  const pathname = url.pathname;
  try {
    if (pathname.startsWith('/cap/') || pathname === '/api/report' || pathname === '/health') {
      if (!applyCors(req, res)) return sendJson(res, 403, { error: 'Origin not allowed.' });
      if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
      if (pathname === '/health' && req.method === 'GET') return sendJson(res, 200, health());
      if (pathname === '/cap/challenge' && req.method === 'POST') return await handleChallenge(req, res);
      if (pathname === '/cap/redeem' && req.method === 'POST') return await handleRedeem(req, res);
      if (pathname === '/api/report' && req.method === 'POST') return await handleReport(req, res);
      return sendJson(res, 404, { error: 'Not found.' });
    }
    if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, pathname);
    return sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    console.error('[server] request failed:', err);
    if (!res.headersSent) {
      const status = err && err.status ? err.status : 500;
      sendJson(res, status, { error: err && err.expose ? err.message : 'Something went wrong. Try again.' });
    }
  }
}

export function createApp() {
  return http.createServer(handleRequest);
}

export async function start() {
  const port = Number(process.env.PORT) || 3000;
  const server = createApp();
  server.listen(port, '0.0.0.0', () => {
    console.log('SigmaMath server listening on http://localhost:' + port);
    if (!capSecret()) console.log('CAP_SECRET is not set: the report form stays disabled until you set it in server/.env.');
  });
  return server;
}

const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  start().catch(err => { console.error(err); process.exit(1); });
}
