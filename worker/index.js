/**
 * Cloudflare Worker Entry Point for LUFU Website
 * - Routes /api/inquiry to the server-side inquiry handler (Formspree / Resend)
 * - Delegates all other requests to Cloudflare Static Assets (dist/)
 */

import { handleInquiryRequest } from "./inquiry.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === "/api/inquiry" || pathname === "/api/inquiry/") {
      return handleInquiryRequest(request, env);
    }

    if (pathname.startsWith("/api/")) {
      return new Response(
        JSON.stringify({ ok: false, code: "NOT_FOUND", error: "API route not found." }),
        {
          status: 404,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};
