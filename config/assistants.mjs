// THE one place for the names of the platform's two AI assistants (owner 2026-11-28: «ريم» the visitor and registration assistant,
// «سالم» the partner members' business advisor). Change a name here and nothing else:
//   - the site: deploy/build.sh (deploy/names.py) writes these values wherever the sources say @@ASSISTANT_AR@@, @@ASSISTANT_EN@@,
//     @@ADVISOR_AR@@, @@ADVISOR_EN@@ — pages, data/*.js, llms.txt, sitemaps, the search index of functions/_gen;
//   - the server: functions/_lib/names.js imports this file (mails, tool texts, alerts, the live-call session).
// The internal keys, file names and addresses (reem / salem: /reem, /salem, data/reem-call.js, /api/reem/…) stay as they are.
// anam_persona_id: the two Anam personas, created 2026-11-28 with the owner's approval («Reem — Made in Oman Gate», «Salem — Made in
// Oman Gate»: their own avatars from img/reem.jpg and img/salem.png, the prompts of docs/reem and docs/salem). Empty → the live call
// answers 503 «reem_off» / «salem_off» and the page says the call is not available yet; a Pages variable ANAM_PERSONA_REEM /
// ANAM_PERSONA_SALEM wins over this value (functions/_lib/session.js personaOf).
// The file is a JavaScript module whose value is plain JSON (deploy/names.py reads the object between the first "{" and the last "}").
export default {
  "assistant": {
    "key": "reem",
    "ar": "ريم",
    "en": "Reem",
    "role_ar": "مساعدة المنصة للزوار والتسجيل",
    "role_en": "the platform's assistant for visitors and registration",
    "anam_persona_id": "1164eba3-6ab8-40e0-8dfb-fb591fd26ef7"
  },
  "advisor": {
    "key": "salem",
    "ar": "سالم",
    "en": "Salem",
    "role_ar": "مستشار الأعمال لأعضاء باقتي الشريك",
    "role_en": "the business advisor of the partner members",
    "anam_persona_id": "fceafa48-bdb0-452d-8030-483f5a7da068"
  }
}
