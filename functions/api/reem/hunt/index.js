// POST /api/reem/hunt — Reem's opportunity hunt (Anam tool "reem_web_hunt"). Contract: functions/_lib/webhunt.js.
import { handleHunt } from "../../../_lib/webhunt.js";

export const onRequest = context => handleHunt(context.request, context.env, context);
