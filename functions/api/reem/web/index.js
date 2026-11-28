// POST /api/reem/web — Reem's web search (Anam tool "reem_web_search"); GET = is it switched on (booleans only, no secret).
// Contract and protections: functions/_lib/websearch.js. More specific than functions/api/[[path]].js, so Pages routes it here.
import { handleWebSearch, webSearchConfig, out } from "../../../_lib/websearch.js";

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === "GET") {
    const c = webSearchConfig(env);
    return out({ ok: true, websearch_ready: c.ready, tool_secret: !!String(env.ANAM_API_KEY || "").trim(), ...(c.ready ? {} : { reason: c.reason }) });
  }
  return handleWebSearch(request, env, context);
}
