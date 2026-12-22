/**
 * LUFU Production Inquiry Endpoint (Cloudflare Pages Functions + Resend API)
 *
 * Configure these Environment Variables in Cloudflare Pages Dashboard (Settings -> Environment variables):
 *   - RESEND_API_KEY       (required, Secret)  e.g. re_xxxxxxxxxxxx
 *   - INQUIRY_TO_EMAIL     (required, Text)    e.g. sales@lufumachinery.com
 *   - INQUIRY_FROM_EMAIL   (optional, Text)    e.g. "LUFU Website <inquiry@lufumachinery.com>"
 *   - TURNSTILE_SECRET_KEY (optional, Secret)  Cloudflare Turnstile secret for bot protection
 */

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  // 1. Honeypot anti-spam check (silently accept bots without sending mail)
  if (data.website && String(data.website).trim() !== "") {
    return Response.json({ ok: true });
  }

  // 2. Validate required fields
  const required = ["name", "country", "email", "type", "message"];
  for (const field of required) {
    if (!data[field] || String(data[field]).trim() === "") {
      return Response.json({ ok: false, error: `Missing required field: ${field}` }, { status: 422 });
    }
  }
  const email = String(data.email).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Invalid business email address" }, { status: 422 });
  }
  if (!data.privacyConsent) {
    return Response.json({ ok: false, error: "Privacy policy consent is required" }, { status: 422 });
  }

  // 3. Optional Cloudflare Turnstile verification
  if (env.TURNSTILE_SECRET_KEY) {
    const token = String(data.turnstileToken || "").trim();
    if (!token) {
      return Response.json({ ok: false, error: "Bot verification token missing" }, { status: 422 });
    }
    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") || "",
      }),
    });
    const verifyJson = await verifyRes.json();
    if (!verifyJson.success) {
      return Response.json({ ok: false, error: "Bot verification failed. Please retry." }, { status: 403 });
    }
  }

  // 4. Check Resend configuration
  if (!env.RESEND_API_KEY || !env.INQUIRY_TO_EMAIL) {
    return Response.json(
      { ok: false, error: "Inquiry email service is not configured yet" },
      { status: 501 }
    );
  }

  const fromEmail = env.INQUIRY_FROM_EMAIL || "LUFU Website <onboarding@resend.dev>";
  const toEmail = env.INQUIRY_TO_EMAIL;
  const subject = `[LUFU Inquiry] ${data.type} — ${data.name} (${data.country})`;

  const rows = [
    ["Full Name", data.name],
    ["Company / Farm", data.company || "—"],
    ["Country / Region", data.country],
    ["Business Email", email],
    ["WhatsApp / Phone", data.phone || "—"],
    ["Mushroom Variety", data.variety || "—"],
    ["Inquiry Type", data.type],
    ["Project Stage", data.stage || "—"],
    ["Estimated Capacity", data.capacity || "—"],
    ["Equipment of Interest", data.equipment || "—"],
    ["Language / Source", `${data.lang || "en"} · ${data.sourcePage || "/contact/"}`],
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
          <div style="white-space:pre-wrap;line-height:1.6">${escHtml(data.message)}</div>
        </div>
      </div>
    </div>
  `;

  // 5. Send inquiry email to LUFU sales team via Resend
  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: email,
      subject,
      html: htmlBody,
    }),
  });

  if (!resendRes.ok) {
    const errText = await resendRes.text();
    return Response.json(
      { ok: false, error: "Email delivery failed", detail: errText.slice(0, 200) },
      { status: 502 }
    );
  }

  // 6. Send polite auto-reply receipt to the buyer (best-effort)
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: "We received your inquiry — LUFU Mushroom Farming Equipment",
        html: `<p>Dear ${escHtml(data.name)},</p><p>Thank you for contacting LUFU. We have received your inquiry regarding <strong>${escHtml(data.type)}</strong> and our technical team will respond to your email shortly.</p><p>Best regards,<br>LUFU Team</p>`,
      }),
    });
  } catch {
    // Non-blocking
  }

  return Response.json({ ok: true });
}
