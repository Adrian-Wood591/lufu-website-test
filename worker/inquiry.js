/**
 * LUFU Inquiry API Handler (Cloudflare Workers & Pages Functions compatible)
 *
 * Runtime Environment Variables / Secrets (configure in Cloudflare Dashboard -> Worker -> Settings -> Variables and Secrets):
 *   - INQUIRY_PROVIDER      (required, Text)    Explicit provider: "formspree" or "resend"
 *   - FORMSPREE_ENDPOINT    (required for formspree, Secret) e.g. https://formspree.io/f/xxxxxxxx
 *   - RESEND_API_KEY        (required for resend, Secret)    e.g. re_xxxxxxxxxxxx
 *   - INQUIRY_TO_EMAIL      (required for resend, Text)      e.g. sales@lufumachinery.com
 *   - INQUIRY_FROM_EMAIL    (optional for resend, Text)      e.g. "LUFU Website <inquiry@lufumachinery.com>"
 *   - TURNSTILE_SECRET_KEY  (optional, Secret)  Cloudflare Turnstile secret for bot protection
 */

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanStr(val, maxLen = 1000) {
  return String(val ?? "").trim().slice(0, maxLen);
}

async function verifyTurnstile(token, secretKey, remoteIp, verifyUrl) {
  const endpoint = verifyUrl || "https://challenges.cloudflare.com/turnstile/v0/siteverify";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
        remoteip: remoteIp || "",
      }),
    });
    if (!res.ok) {
      return { ok: false, code: "TURNSTILE_ERROR", status: 502 };
    }
    const json = await res.json();
    if (!json || json.success !== true) {
      return { ok: false, code: "TURNSTILE_FAILED", status: 403 };
    }
    return { ok: true };
  } catch {
    return { ok: false, code: "TURNSTILE_ERROR", status: 502 };
  }
}

async function sendViaFormspree(payload, env, request) {
  const endpoint = cleanStr(env.FORMSPREE_ENDPOINT, 500);
  if (!endpoint || !/^https?:\/\//i.test(endpoint)) {
    return jsonResponse(
      { ok: false, code: "PROVIDER_NOT_CONFIGURED", error: "Formspree endpoint is not configured." },
      503
    );
  }

  const subject = `[LUFU Inquiry] ${payload.type} — ${payload.name} (${payload.country})`;
  const body = {
    _subject: subject,
    _replyto: payload.email,
    name: payload.name,
    company: payload.company || "-",
    country: payload.country,
    email: payload.email,
    phone: payload.phone || "-",
    variety: payload.variety || "-",
    type: payload.type,
    stage: payload.stage || "-",
    capacity: payload.capacity || "-",
    equipment: payload.equipment || "-",
    message: payload.message,
    lang: payload.lang,
    sourcePage: payload.sourcePage,
  };

  const forwardHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const origin = request?.headers?.get("Origin");
  const referer = request?.headers?.get("Referer");
  const userAgent = request?.headers?.get("User-Agent");
  const acceptLang = request?.headers?.get("Accept-Language");
  if (origin) forwardHeaders["Origin"] = origin;
  if (referer) forwardHeaders["Referer"] = referer;
  if (userAgent) forwardHeaders["User-Agent"] = userAgent;
  if (acceptLang) forwardHeaders["Accept-Language"] = acceptLang;

  let res;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: forwardHeaders,
      body: JSON.stringify(body),
    });
  } catch {
    return jsonResponse(
      { ok: false, code: "DELIVERY_FAILED", error: "Unable to reach inquiry delivery service." },
      502
    );
  }

  if (!res.ok) {
    return jsonResponse(
      { ok: false, code: "DELIVERY_FAILED", error: "Inquiry delivery service rejected the submission." },
      502
    );
  }

  return jsonResponse({ ok: true, provider: "formspree" }, 200);
}

async function sendViaResend(payload, env) {
  const apiKey = cleanStr(env.RESEND_API_KEY, 300);
  const toEmail = cleanStr(env.INQUIRY_TO_EMAIL, 300);
  if (!apiKey || !toEmail) {
    return jsonResponse(
      { ok: false, code: "PROVIDER_NOT_CONFIGURED", error: "Resend email settings are not configured." },
      503
    );
  }

  const resendEndpoint = cleanStr(env.RESEND_API_URL, 500) || "https://api.resend.com/emails";
  const fromEmail = cleanStr(env.INQUIRY_FROM_EMAIL, 300) || "LUFU Website <onboarding@resend.dev>";
  const subject = `[LUFU Inquiry] ${payload.type} — ${payload.name} (${payload.country})`;

  const rows = [
    ["Full Name", payload.name],
    ["Company / Farm", payload.company || "—"],
    ["Country / Region", payload.country],
    ["Business Email", payload.email],
    ["WhatsApp / Phone", payload.phone || "—"],
    ["Mushroom Variety", payload.variety || "—"],
    ["Inquiry Type", payload.type],
    ["Project Stage", payload.stage || "—"],
    ["Estimated Capacity", payload.capacity || "—"],
    ["Equipment of Interest", payload.equipment || "—"],
    ["Language / Source", `${payload.lang} · ${payload.sourcePage}`],
  ];

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#233b2e">
      <div style="background:#316859;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0">
        <h2 style="margin:0;font-size:18px">New LUFU Website Inquiry</h2>
      </div>
      <div style="border:1px solid #d9e5dc;border-top:none;padding:20px 24px;border-radius:0 0 12px 12px">
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          ${rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:8px 10px;border-bottom:1px solid #edf3ee;font-weight:700;width:38%;color:#316859">${escHtml(k)}</td><td style="padding:8px 10px;border-bottom:1px solid #edf3ee">${escHtml(v)}</td></tr>`
            )
            .join("")}
        </table>
        <div style="margin-top:18px;padding:14px 16px;background:#f2fbee;border-radius:10px">
          <div style="font-weight:700;color:#316859;margin-bottom:6px">Project Description / Message</div>
          <div style="white-space:pre-wrap;line-height:1.6">${escHtml(payload.message)}</div>
        </div>
      </div>
    </div>
  `;

  let resendRes;
  try {
    resendRes = await fetch(resendEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject,
        html: htmlBody,
      }),
    });
  } catch {
    return jsonResponse(
      { ok: false, code: "DELIVERY_FAILED", error: "Unable to reach email delivery service." },
      502
    );
  }

  if (!resendRes.ok) {
    return jsonResponse(
      { ok: false, code: "DELIVERY_FAILED", error: "Email delivery failed." },
      502
    );
  }

  // Best-effort auto-reply receipt to the buyer (non-blocking)
  try {
    await fetch(resendEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [payload.email],
        subject: "We received your inquiry — LUFU Mushroom Farming Equipment",
        html: `<p>Dear ${escHtml(payload.name)},</p><p>Thank you for contacting LUFU. We have received your inquiry regarding <strong>${escHtml(payload.type)}</strong> and our technical team will respond to your email shortly.</p><p>Best regards,<br>LUFU Team</p>`,
      }),
    });
  } catch {
    // Non-blocking
  }

  return jsonResponse({ ok: true, provider: "resend" }, 200);
}

export async function handleInquiryRequest(request, env = {}) {
  if (request.method !== "POST") {
    return jsonResponse(
      { ok: false, code: "METHOD_NOT_ALLOWED", error: "Only POST requests are supported." },
      405,
      { Allow: "POST" }
    );
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, code: "INVALID_JSON", error: "Invalid JSON payload." },
      400
    );
  }

  if (!data || typeof data !== "object") {
    return jsonResponse(
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      400
    );
  }

  // 1. Honeypot anti-spam check (silently accept bots without forwarding)
  if (cleanStr(data.website, 200) !== "") {
    return jsonResponse({ ok: true, accepted: true }, 200);
  }

  // 2. Sanitize & validate required fields
  const rawMessage = String(data.message ?? "").trim();
  if (rawMessage.length > 10000) {
    return jsonResponse(
      { ok: false, code: "PAYLOAD_TOO_LARGE", error: "Message is too long (max 10,000 characters)." },
      422
    );
  }

  const payload = {
    name: cleanStr(data.name, 200),
    company: cleanStr(data.company, 200),
    country: cleanStr(data.country, 120),
    email: cleanStr(data.email, 254),
    phone: cleanStr(data.phone, 100),
    variety: cleanStr(data.variety, 200),
    type: cleanStr(data.type, 200),
    stage: cleanStr(data.stage, 200),
    capacity: cleanStr(data.capacity, 200),
    equipment: cleanStr(data.equipment, 300),
    message: rawMessage,
    lang: cleanStr(data.lang, 16) || "en",
    sourcePage: cleanStr(data.sourcePage, 300) || "/contact/",
    privacyConsent: data.privacyConsent === true,
    turnstileToken: cleanStr(data.turnstileToken, 4096),
  };

  const missing = [];
  if (!payload.name) missing.push("name");
  if (!payload.country) missing.push("country");
  if (!payload.email) missing.push("email");
  if (!payload.type) missing.push("type");
  if (!payload.message) missing.push("message");
  if (!payload.privacyConsent) missing.push("privacyConsent");

  if (missing.length > 0) {
    return jsonResponse(
      { ok: false, code: "MISSING_FIELDS", fields: missing, error: "Please complete all required fields." },
      422
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return jsonResponse(
      { ok: false, code: "INVALID_EMAIL", error: "Please enter a valid business email address." },
      422
    );
  }

  // 3. Server-side Cloudflare Turnstile verification (active whenever TURNSTILE_SECRET_KEY is configured)
  const turnstileSecret = cleanStr(env.TURNSTILE_SECRET_KEY, 300);
  if (turnstileSecret) {
    if (!payload.turnstileToken) {
      return jsonResponse(
        { ok: false, code: "TURNSTILE_REQUIRED", error: "Security verification is required." },
        422
      );
    }
    const remoteIp = request.headers.get("CF-Connecting-IP") || "";
    const verify = await verifyTurnstile(
      payload.turnstileToken,
      turnstileSecret,
      remoteIp,
      cleanStr(env.TURNSTILE_VERIFY_URL, 500)
    );
    if (!verify.ok) {
      return jsonResponse(
        {
          ok: false,
          code: verify.code,
          error:
            verify.code === "TURNSTILE_FAILED"
              ? "Security verification failed. Please retry."
              : "Unable to verify security check. Please retry.",
        },
        verify.status
      );
    }
  }

  // 4. Explicit provider routing (prevents accidental double-sending)
  const provider = cleanStr(env.INQUIRY_PROVIDER, 40).toLowerCase();
  if (provider === "formspree") {
    return sendViaFormspree(payload, env, request);
  }
  if (provider === "resend") {
    return sendViaResend(payload, env);
  }

  return jsonResponse(
    {
      ok: false,
      code: "PROVIDER_NOT_CONFIGURED",
      error: "Inquiry provider is not configured. Set INQUIRY_PROVIDER to 'formspree' or 'resend'.",
    },
    503
  );
}
