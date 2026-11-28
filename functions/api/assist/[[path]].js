// /api/assist/* — the assistants' tools that reach the platform's team (Reem, Salem). Router: functions/_lib/mail-api.js.
import { handleAssist } from "../../_lib/mail-api.js";
export const onRequest = ({ request, env }) => handleAssist(request, env);
