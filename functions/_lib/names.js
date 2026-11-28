// The assistants' names for the server code (mails, tool texts, alerts, the live-call session): read from THE one config,
// config/assistants.mjs (owner 2026-11-28: «ريم» the visitor and registration assistant, «سالم» the partners' business advisor).
import CFG from "../../config/assistants.mjs";
const pick = (o, d) => Object.freeze({ key: String((o && o.key) || d), ar: String((o && o.ar) || ""), en: String((o && o.en) || ""),
  role_ar: String((o && o.role_ar) || ""), role_en: String((o && o.role_en) || ""), anam_persona_id: String((o && o.anam_persona_id) || "") });
export const NAMES = Object.freeze({ assistant: pick(CFG.assistant, "reem"), advisor: pick(CFG.advisor, "salem") });
