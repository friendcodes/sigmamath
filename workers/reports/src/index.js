
import { generateChallenge, validateChallenge } from "capjs-core";

const ALLOWED_ORIGINS = new Set([
  "https://sigmamath.me",
  "https://math.learnuk.org",
  "https://sigmamath.us.ci",
  "https://sigmamath-preview.cinderallem.workers.dev",
]);

const REPORT_TYPES = {
  "incorrect-question": "Incorrect question",
  "incorrect-answer": "Incorrect answer",
  typo: "Typo or wording",
  "makes-no-sense": "Question does not make sense",
  "wrong-solution": "Wrong worked solution",
  other: "Something else",
};

const MAX_BODY = 64 * 1024;
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT = 20;

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function json(data, status = 200, origin = null) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}

async function readJson(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY) throw new Error("Request too large");

  const raw = await request.text();
  if (raw.length > MAX_BODY) throw new Error("Request too large");

  return JSON.parse(raw);
}

function cleanLine(value, max = 300) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanDetails(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 1500);
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function consumeNonce(db, signature, ttlMs) {
  const result = await db.prepare(
    "INSERT OR IGNORE INTO cap_nonces (signature, expires_at) VALUES (?, ?)"
  ).bind(signature, Date.now() + Math.max(1, ttlMs)).run();

  return result.meta.changes === 1;
}

async function consumeCapToken(db, token) {
  if (typeof token !== "string") return false;

  const separator = token.indexOf(":");
  if (separator < 1) return false;

  const prefix = token.slice(0, separator);
  const secret = token.slice(separator + 1);
  if (!secret) return false;

  const tokenKey = `${prefix}:${await sha256(secret)}`;

  const result = await db.prepare(
    "DELETE FROM cap_tokens WHERE token_key = ? AND expires_at > ?"
  ).bind(tokenKey, Date.now()).run();

  return result.meta.changes === 1;
}

async function checkRateLimit(db, ip) {
  const ipHash = await sha256(ip || "unknown");
  const now = Date.now();
  const cutoff = now - RATE_WINDOW;

  await db.prepare(`
    INSERT INTO report_rate_limits (ip_hash, window_start, hits)
    VALUES (?, ?, 1)
    ON CONFLICT(ip_hash) DO UPDATE SET
      hits = CASE
        WHEN report_rate_limits.window_start <= ? THEN 1
        ELSE report_rate_limits.hits + 1
      END,
      window_start = CASE
        WHEN report_rate_limits.window_start <= ? THEN ?
        ELSE report_rate_limits.window_start
      END
  `).bind(ipHash, now, cutoff, cutoff, now).run();

  const row = await db.prepare(
    "SELECT hits FROM report_rate_limits WHERE ip_hash = ?"
  ).bind(ipHash).first();

  return (row?.hits ?? 0) <= RATE_LIMIT;
}

async function sendReportEmail(env, report) {
  if (!env.RESEND_API_KEY || !env.REPORT_EMAIL_TO) return false;

  const text = [
    "New SigmaMath problem report",
    "",
    `Category: ${report.typeLabel}`,
    `Details: ${report.details || "(none)"}`,
    `Question code: ${report.code || "(none)"}`,
    `Topic: ${report.topic || "(none)"}`,
    `Difficulty: ${report.difficulty || "(none)"}`,
    `Page: ${report.page || "(not provided)"}`,
    `Report ID: ${report.id}`,
    `Received: ${report.receivedAt}`,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.REPORT_EMAIL_FROM || "SigmaMath Reports <onboarding@resend.dev>",
      to: [env.REPORT_EMAIL_TO],
      subject: `SigmaMath report: ${report.typeLabel}`,
      text,
    }),
  });

  if (!response.ok) {
    console.error("Resend delivery failed:", response.status);
    return false;
  }

  return true;
}

async function handleChallenge(request, env, origin) {
  if (!env.CAP_SECRET || env.CAP_SECRET.length < 16) {
    return json({ error: "CAPTCHA is not configured" }, 503, origin);
  }

  try {
    const challenge = await generateChallenge(env.CAP_SECRET, {
      format: 2,
      protocols: ["hashwx", "instrumentation"],
      scope: "report",
    });

    return json(challenge, 200, origin);
  } catch (error) {
    console.error("Challenge generation failed:", error);
    return json({ error: "Could not create CAPTCHA challenge" }, 500, origin);
  }
}

async function handleRedeem(request, env, origin) {
  try {
    const body = await readJson(request);
    const result = await validateChallenge(env.CAP_SECRET, body, {
      scope: "report",
      consumeNonce: (signature, ttlMs) =>
        consumeNonce(env.sigmamath_reports, signature, ttlMs),
    });

    if (!result?.success || !result.token || !result.tokenKey) {
      return json({ success: false }, 400, origin);
    }

    await env.sigmamath_reports.prepare(`
      INSERT OR REPLACE INTO cap_tokens (token_key, expires_at)
      VALUES (?, ?)
    `).bind(result.tokenKey, result.expires).run();

    return json({
      success: true,
      token: result.token,
      expires: result.expires,
    }, 200, origin);
  } catch (error) {
    console.error("CAPTCHA redemption failed:", error);
    return json({ success: false, error: "CAPTCHA verification failed" }, 400, origin);
  }
}

async function handleReport(request, env, origin) {
  const db = env.sigmamath_reports;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";

  try {
    if (!(await checkRateLimit(db, ip))) {
      return json({ error: "Too many reports. Please try again later." }, 429, origin);
    }

    const body = await readJson(request);
    const type = cleanLine(body.type, 60);

    if (!Object.hasOwn(REPORT_TYPES, type)) {
      return json({ error: "Invalid report category" }, 400, origin);
    }

    const details = cleanDetails(body.details);
    if (type === "other" && !details) {
      return json({ error: "Please provide details for this report" }, 400, origin);
    }

    if (!env.CAP_SECRET || env.CAP_SECRET.length < 16) {
      return json({ error: "CAPTCHA is not configured" }, 503, origin);
    }

    if (!(await consumeCapToken(db, body["cap-token"]))) {
      return json({ error: "CAPTCHA verification expired. Please try again." }, 400, origin);
    }

    const report = {
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      type,
      typeLabel: REPORT_TYPES[type],
      details,
      code: cleanLine(body.code, 200),
      topic: cleanLine(body.topic, 200),
      difficulty: cleanLine(body.difficulty, 100),
      page: cleanLine(body.page, 1000),
    };

    const description = [
      `Category: ${report.typeLabel}`,
      `Details: ${report.details || "(none)"}`,
      `Question code: ${report.code || "(none)"}`,
      `Topic: ${report.topic || "(none)"}`,
      `Difficulty: ${report.difficulty || "(none)"}`,
    ].join("\n");

    await db.prepare(`
      INSERT INTO reports (id, category, description, page_url)
      VALUES (?, ?, ?, ?)
    `).bind(report.id, report.type, description, report.page).run();

    // Email delivery is best-effort: the report is already safely stored.
    try {
      await sendReportEmail(env, report);
    } catch (error) {
      console.error("Report email failed:", error);
    }

    return json({ ok: true, id: report.id }, 200, origin);
  } catch (error) {
    console.error("Report submission failed:", error);
    const status = error.message === "Request too large" ? 413 : 400;
    return json({ error: "Could not submit report" }, status, origin);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: "Origin not allowed" }, 403, null);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        ok: true,
        capConfigured: Boolean(env.CAP_SECRET && env.CAP_SECRET.length >= 16),
        reportChannels: [
          ...(env.RESEND_API_KEY && env.REPORT_EMAIL_TO ? ["email"] : []),
        ],
      }, 200, origin);
    }

    if (url.pathname === "/cap/challenge" && request.method === "POST") {
      return handleChallenge(request, env, origin);
    }

    if (url.pathname === "/cap/redeem" && request.method === "POST") {
      return handleRedeem(request, env, origin);
    }

    if (url.pathname === "/api/report" && request.method === "POST") {
      return handleReport(request, env, origin);
    }

    return json({ error: "Not found" }, 404, origin);
  },
};
