// /api/salem/* — Salem, the partner members' business-development advisor. Router and contract: functions/_lib/salem-api.js.
// More specific than functions/api/[[path]].js, so Pages routes these paths here first.
import { handleSalem } from "../../_lib/salem-api.js";
export const onRequest = ({ request, env }) => handleSalem(request, env);
