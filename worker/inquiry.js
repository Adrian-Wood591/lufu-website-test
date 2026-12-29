/**
 * LUFU Dynamic Inquiry API Handler (Cloudflare Workers & Pages Functions compatible)
 * Supports two differentiated B2B inquiry types:
 *   - "equipment": Individual Equipment Buyers
 *   - "project":   Mushroom Production Project Customers
 *
 * Runtime Environment Variables / Secrets (unchanged):
 *   - INQUIRY_PROVIDER      (required, Text)    Explicit provider: "formspree" or "resend"
 *   - FORMSPREE_ENDPOINT    (required for formspree, Secret)
 *   - RESEND_API_KEY        (required for resend, Secret)
 *   - INQUIRY_TO_EMAIL      (required for resend, Text)
 *   - INQUIRY_FROM_EMAIL    (optional for resend, Text)
 *   - TURNSTILE_SECRET_KEY  (optional, Secret)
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

function cleanArray(val, maxItems = 20, maxItemLen = 160) {
  if (!Array.isArray(val)) return [];
  return val
    .map((v) => cleanStr(v, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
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
    if (!res.ok) return { ok: false, code: "TURNSTILE_ERROR", status: 502 };
    const json = await res.json();
    if (!json || json.success !== true) return { ok: false, code: "TURNSTILE_FAILED", status: 403 };
    return { ok: true };
  } catch {
    return { ok: false, code: "TURNSTILE_ERROR", status: 502 };
  }
}

export function buildNotificationSubject(payload) {
  if (payload.inquiryType === "project") {
    return `[LUFU] New Project Inquiry — ${payload.projectType} / ${payload.country}`;
  }
  return `[LUFU] New Equipment Inquiry — ${payload.equipment} / ${payload.country}`;
}

export function buildNotificationHtml(payload) {
  const isProject = payload.inquiryType === "project";
  const customerRows = [
    ["Full Name", payload.name],
    ["Company Name", payload.company || "—"],
    ["Work Email", payload.email],
    ["Country / Region", payload.country],
    ["WhatsApp / Phone", payload.phone || "—"],
  ];

  const reqTitle = isProject ? "2. Project Requirements" : "2. Equipment Requirements";
  const reqRows = isProject
    ? [
        ["Project Type", payload.projectType],
        ["Mushroom Species", payload.species.join(", ")],
        [
          "Target Production Capacity",
          payload.targetCapacity
            ? `${payload.targetCapacity}${payload.capacityUnit ? ` (${payload.capacityUnit})` : ""}`
            : payload.capacityUnit || "—",
        ],
        ["Scope of Supply", payload.scopeOfSupply.length > 0 ? payload.scopeOfSupply.join(", ") : "—"],
        ["Preferred Automation Level", payload.automationLevel || "—"],
        ["Expected Project Timeline", payload.timeline || "—"],
      ]
    : [
        ["Equipment of Interest", payload.equipment],
        ["Mushroom Species", payload.species || "—"],
        ["Required Capacity", payload.requiredCapacity || "—"],
        ["Equipment Quantity", payload.quantity ? String(payload.quantity) : "—"],
      ];

  const sourceRows = [
    ["Inquiry Type", isProject ? "Project Inquiry" : "Equipment Inquiry"],
    ["Website Language", payload.lang],
    ["Source Page", payload.sourcePage],
    ["Referring Page", payload.referringPage || "Direct / Not provided"],
  ];

  const renderTable = (rows) => `
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 10px;border-bottom:1px solid #edf3ee;font-weight:700;width:38%;color:#465947;vertical-align:top">${escHtml(k)}</td><td style="padding:8px 10px;border-bottom:1px solid #edf3ee;color:#1f2d23">${escHtml(v)}</td></tr>`
        )
        .join("")}
    </table>
  `;

  return `
    <div style="font-family:Arial,sans-serif;max-width:660px;margin:0 auto;color:#1f2d23">
      <div style="background:#465947;color:#fff;padding:20px 24px;border-radius:10px 10px 0 0">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.85;margin-bottom:4px">LUFU Official Website</div>
        <h2 style="margin:0;font-size:18px">${escHtml(buildNotificationSubject(payload))}</h2>
      </div>
      <div style="border:1px solid #d9e3db;border-top:none;padding:22px 24px;border-radius:0 0 10px 10px;background:#fff">
        <h3 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.6px;color:#465947">1. Customer Information</h3>
        ${renderTable(customerRows)}

        <h3 style="margin:22px 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.6px;color:#465947">${reqTitle}</h3>
        ${renderTable(reqRows)}

        <h3 style="margin:22px 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.6px;color:#465947">3. Additional Information</h3>
        <div style="padding:14px 16px;background:#f5f8f5;border:1px solid #e2eae3;border-radius:8px;white-space:pre-wrap;line-height:1.65;font-size:14px">${escHtml(payload.message || "None provided.")}</div>

        <h3 style="margin:22px 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.6px;color:#465947">4. Inquiry Source and Referring Page</h3>
        ${renderTable(sourceRows)}
      </div>
    </div>
  `;
}

async function sendViaFormspree(payload, env, request) {
  const endpoint = cleanStr(env.FORMSPREE_ENDPOINT, 500);
  if (!endpoint || !/^https?:\/\//i.test(endpoint)) {
    return jsonResponse(
      { ok: false, code: "PROVIDER_NOT_CONFIGURED", error: "Formspree endpoint is not configured." },
      503
    );
  }

  const subject = buildNotificationSubject(payload);
  const body =
    payload.inquiryType === "project"
      ? {
          _subject: subject,
          _replyto: payload.email,
          inquiryType: "Project Inquiry",
          name: payload.name,
          company: payload.company || "-",
          email: payload.email,
          country: payload.country,
          phone: payload.phone || "-",
          projectType: payload.projectType,
          mushroomSpecies: payload.species.join(", "),
          targetCapacity: payload.targetCapacity
            ? `${payload.targetCapacity}${payload.capacityUnit ? ` (${payload.capacityUnit})` : ""}`
            : payload.capacityUnit || "-",
          scopeOfSupply: payload.scopeOfSupply.join(", ") || "-",
          automationLevel: payload.automationLevel || "-",
          timeline: payload.timeline || "-",
          additionalRequirements: payload.message || "-",
          lang: payload.lang,
          sourcePage: payload.sourcePage,
          referringPage: payload.referringPage || "-",
        }
      : {
          _subject: subject,
          _replyto: payload.email,
          inquiryType: "Equipment Inquiry",
          name: payload.name,
          company: payload.company || "-",
          email: payload.email,
          country: payload.country,
          phone: payload.phone || "-",
          equipmentOfInterest: payload.equipment,
          mushroomSpecies: payload.species || "-",
          requiredCapacity: payload.requiredCapacity || "-",
          quantity: payload.quantity ? String(payload.quantity) : "-",
          additionalRequirements: payload.message || "-",
          lang: payload.lang,
          sourcePage: payload.sourcePage,
          referringPage: payload.referringPage || "-",
        };

  const forwardHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  for (const h of ["Origin", "Referer", "User-Agent", "Accept-Language"]) {
    const v = request?.headers?.get(h);
    if (v) forwardHeaders[h] = v;
  }

  let res;
  try {
    res = await fetch(endpoint, { method: "POST", headers: forwardHeaders, body: JSON.stringify(body) });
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

  return jsonResponse({ ok: true, provider: "formspree", inquiryType: payload.inquiryType }, 200);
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
  const subject = buildNotificationSubject(payload);
  const htmlBody = buildNotificationHtml(payload);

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
  const inquiryLabel =
    payload.inquiryType === "project"
      ? `Project Inquiry (${payload.projectType})`
      : `Equipment Inquiry (${payload.equipment})`;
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
        subject: "We received your inquiry — LUFU Mushroom Production Equipment",
        html: `<p>Dear ${escHtml(payload.name)},</p><p>Thank you for contacting LUFU. We have received your <strong>${escHtml(inquiryLabel)}</strong> and our technical team will respond shortly.</p><p>Best regards,<br>LUFU Team</p>`,
      }),
    });
  } catch {
    // Non-blocking
  }

  return jsonResponse({ ok: true, provider: "resend", inquiryType: payload.inquiryType }, 200);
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
    return jsonResponse({ ok: false, code: "INVALID_JSON", error: "Invalid JSON payload." }, 400);
  }

  if (!data || typeof data !== "object") {
    return jsonResponse({ ok: false, code: "INVALID_JSON", error: "Invalid request payload." }, 400);
  }

  // 1. Honeypot anti-spam check
  if (cleanStr(data.website, 200) !== "") {
    return jsonResponse({ ok: true, accepted: true }, 200);
  }

  // 2. Determine inquiryType ("equipment" | "project"), with graceful legacy fallback
  const rawType = cleanStr(data.inquiryType || data.type, 80).toLowerCase();
  const inquiryType =
    rawType === "project" || rawType.includes("project") || rawType.includes("turnkey")
      ? "project"
      : rawType === "equipment" || rawType.includes("equipment")
        ? "equipment"
        : "";

  if (!inquiryType) {
    return jsonResponse(
      { ok: false, code: "MISSING_FIELDS", fields: ["inquiryType"], error: "Please select an inquiry type." },
      422
    );
  }

  const rawMessage = String(data.message ?? "").trim();
  if (rawMessage.length > 10000) {
    return jsonResponse(
      { ok: false, code: "PAYLOAD_TOO_LARGE", error: "Message is too long (max 10,000 characters)." },
      422
    );
  }

  // Common fields
  const base = {
    inquiryType,
    name: cleanStr(data.name, 200),
    company: cleanStr(data.company, 200),
    email: cleanStr(data.email, 254),
    country: cleanStr(data.country, 120),
    phone: cleanStr(data.phone, 100),
    message: rawMessage,
    lang: cleanStr(data.lang, 16) || "en",
    sourcePage: cleanStr(data.sourcePage, 400) || "/contact/",
    referringPage: cleanStr(data.referringPage || request?.headers?.get("Referer"), 500),
    privacyConsent: data.privacyConsent === true,
    turnstileToken: cleanStr(data.turnstileToken, 4096),
  };

  const missing = [];
  if (!base.name) missing.push("name");
  if (!base.email) missing.push("email");
  if (!base.country) missing.push("country");
  if (!base.privacyConsent) missing.push("privacyConsent");

  let payload;
  if (inquiryType === "equipment") {
    const rawQty = data.quantity !== undefined && data.quantity !== null && String(data.quantity).trim() !== ""
      ? Number(data.quantity)
      : null;
    if (rawQty !== null && (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 9999)) {
      return jsonResponse(
        { ok: false, code: "INVALID_QUANTITY", fields: ["quantity"], error: "Equipment quantity must be a whole number between 1 and 9,999." },
        422
      );
    }
    const equipment = cleanStr(data.equipment, 300);
    if (!equipment) missing.push("equipment");

    payload = {
      ...base,
      equipment,
      species: cleanStr(data.species || data.variety, 160),
      requiredCapacity: cleanStr(data.requiredCapacity || data.capacity, 200),
      quantity: rawQty,
    };
  } else {
    const projectType = cleanStr(data.projectType, 200);
    const speciesList = Array.isArray(data.species)
      ? cleanArray(data.species, 15, 120)
      : cleanStr(data.species || data.variety, 200)
        ? [cleanStr(data.species || data.variety, 200)]
        : [];
    if (!projectType) missing.push("projectType");
    if (speciesList.length === 0) missing.push("species");

    payload = {
      ...base,
      projectType,
      species: speciesList,
      targetCapacity: cleanStr(data.targetCapacity || data.capacity, 200),
      capacityUnit: cleanStr(data.capacityUnit, 80),
      scopeOfSupply: cleanArray(data.scopeOfSupply, 15, 160),
      automationLevel: cleanStr(data.automationLevel, 160),
      timeline: cleanStr(data.timeline, 160),
    };
  }

  if (missing.length > 0) {
    return jsonResponse(
      { ok: false, code: "MISSING_FIELDS", fields: missing, error: "Please complete all required fields." },
      422
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return jsonResponse(
      { ok: false, code: "INVALID_EMAIL", error: "Please enter a valid work email address." },
      422
    );
  }

  // 3. Server-side Cloudflare Turnstile verification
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

  // 4. Explicit provider routing (unchanged)
  const provider = cleanStr(env.INQUIRY_PROVIDER, 40).toLowerCase();
  if (provider === "formspree") return sendViaFormspree(payload, env, request);
  if (provider === "resend") return sendViaResend(payload, env);

  return jsonResponse(
    {
      ok: false,
      code: "PROVIDER_NOT_CONFIGURED",
      error: "Inquiry provider is not configured. Set INQUIRY_PROVIDER to 'formspree' or 'resend'.",
    },
    503
  );
}
