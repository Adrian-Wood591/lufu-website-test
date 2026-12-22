/**
 * Cloudflare Pages Functions compatibility wrapper.
 * Primary deployment uses Cloudflare Workers via worker/index.js + wrangler.jsonc.
 */
import { handleInquiryRequest } from "../../worker/inquiry.js";

export async function onRequest({ request, env }) {
  return handleInquiryRequest(request, env);
}
