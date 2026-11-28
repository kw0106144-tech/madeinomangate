// THE one place for the names of the platform's two AI assistants (owner 2026-11-28: «ريم» the visitor and registration assistant,
// «سالم» the partner members' business advisor). Change a name here and nothing else:
//   - the site: deploy/build.sh (deploy/names.py) writes these values wherever the sources say @@ASSISTANT_AR@@, @@ASSISTANT_EN@@,
//     @@ADVISOR_AR@@, @@ADVISOR_EN@@ — pages, data/*.js, llms.txt, sitemaps, the search index of functions/_gen;
//   - the server: functions/_lib/names.js imports this file (mails, tool texts, alerts, the live-call session).
// The internal keys, file names and addresses (reem / salem: /reem, /salem, data/reem-call.js, /api/reem/…) stay as they are.
// anam_persona_id stays "" until the owner creates the personas in Anam after the site is live (nothing is created in Anam from this
// repository); while it is empty the live call answers 503 «reem_off» / «salem_off» and the page says the call is not available yet.
// The file is a JavaScript module whose value is plain JSON (deploy/names.py reads the object between the first "{" and the last "}").
export default {
  "assistant": {
    "key": "reem",
    "ar": "ريم",
    "en": "Reem",
    "role_ar": "مساعدة المنصة للزوار والتسجيل",
    "role_en": "the platform's assistant for visitors and registration",
    "anam_persona_id": ""
  },
  "advisor": {
    "key": "salem",
    "ar": "سالم",
    "en": "Salem",
    "role_ar": "مستشار الأعمال لأعضاء باقتي الشريك",
    "role_en": "the business advisor of the partner members",
    "anam_persona_id": ""
  }
}
