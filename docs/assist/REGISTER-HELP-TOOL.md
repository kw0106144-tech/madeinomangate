# «report_register_problem» — the assistants' tool for «I wanted to register but could not» (owner decision 2026-11-28)

When somebody tells Reem (visitors) or Salem (partner members) that he wanted to register (or to finish a registration, open an
account, subscribe) but could not, the platform's own inbox (info@madeinomangate.com) gets an instant alert with what he said, the contact
he gave and the time (functions/_lib/mail-center.js `registerHelpTool`). The same alert is also raised by the site's own forms when a
contact / RFQ message says so (functions/api/inquiries/[[path]].js), so it works even before this tool is attached.

**Made in Oman Gate: NOT applied in Anam yet.** Nothing is created in Anam from this repository; the owner creates the personas after
the site is live (their avatars need the public picture URLs img/reem.jpg and img/salem.jpg). Then:
- `report_register_problem` = a tool to create in Anam for Reem once the owner creates her persona (no id yet);
- `salem_register_problem` = a tool to create for Salem (no id yet) (the same endpoint, `persona` fixed to `salem`, header
  `X-Salem-Tool`), attached to Salem once his persona exists;
- create both WITHOUT their secret header (nobody types a secret): until the owner runs `POST /api/reem/web/connect` (it now
  writes these two tools too, server to Anam, with `X-Reem-Tool` / `X-Salem-Tool`), their alerts arrive marked «unverified call»
  and are capped as described below;
- the prompt lines below are in `docs/reem/system-prompt.md` and `docs/salem/system-prompt.md` (the prompts to paste into the personas). The definitions match `registerTools()` in
  functions/api/reem/web/connect.js.

## Endpoint

`POST https://www.madeinomangate.com/api/assist/register-help` (JSON; Anam may wrap the arguments in `arguments`)

| field | | |
|---|---|---|
| `what` | required | What the customer said about the problem, in his words (≤ 1,500 characters) |
| `name`, `company` | optional | As he said them |
| `email`, `phone` | optional | The contact he gave for the team to call him back (checked: an invalid one is dropped) |
| `persona` | optional | `reem` (default) or `salem` |
| `lang` | optional | `ar` (default) or `en`: the language of the answer's `text` |

Answer: always `200 {ok, text, code}`; `text` is one sentence the assistant can say as it is (`ok:true` → the team has it).
Headers: `X-Reem-Tool` (Reem's tool secret, the same one `/api/reem/web/connect` writes into her web tools) or `X-Salem-Tool`
mark the alert as verified. Without a header the call is still taken (it can only send the owner a capped alert: 60 a day, the same
words and contact once a day; 8 calls an hour from one network), and the alert says «unverified call».

## Tool definition (Anam SERVER_WEBHOOK)

```json
{
  "name": "report_register_problem",
  "type": "SERVER_WEBHOOK",
  "description": "Tell the platform's team AT ONCE when the customer says he wanted to register, finish his registration, open an account or subscribe but could not (an error, a page that does not open or freezes, a form that will not send, a code that did not arrive, payment or upload trouble, or he simply did not manage). Put his own words in `what`. Ask for ONE contact first if he has not given any (e-mail or mobile) and pass it. Call it once per problem. After it answers, say its `text` and offer to finish the registration with him now.",
  "config": {
    "url": "https://www.madeinomangate.com/api/assist/register-help",
    "method": "POST",
    "awaitResponse": true,
    "headers": { "X-Reem-Tool": "<set server to Anam by /api/reem/web/connect, never typed>" },
    "parameters": {
      "type": "object",
      "required": ["what"],
      "properties": {
        "what": { "type": "string", "description": "What the customer said about the problem, in his words (one or two sentences)" },
        "name": { "type": "string", "description": "His name, if he said it" },
        "company": { "type": "string", "description": "His company, if he said it" },
        "email": { "type": "string", "description": "The e-mail he gave for the team to contact him" },
        "phone": { "type": "string", "description": "The mobile number he gave for the team to contact him" },
        "persona": { "type": "string", "enum": ["reem", "salem"], "description": "Who is calling the tool" },
        "lang": { "type": "string", "enum": ["ar", "en"], "description": "The language you are speaking now" }
      }
    }
  }
}
```

For Salem, the same tool with `"persona": "salem"` as the default in his instruction and the header `X-Salem-Tool` (his tool secret).
If the header cannot be set server-side, attach the tool without it: it still works (unverified).

## Lines to add to the system prompts

Reem (docs/reem/system-prompt.md, rules about registration):

> - If he says he tried to register (or to finish, pay, upload a document, get the code) and could not: say sorry in one short sentence,
>   ask for ONE contact if he gave none («عطني إيميلك أو رقمك عشان الفريق يتواصل معك»), then call report_register_problem with his own words
>   in `what`, in that same reply. Say its `text`, then offer to finish the registration with him now step by step. Never promise a time
>   the team will call; never say it was sent unless the tool said ok.

Salem (his Lab prompt):

> - If the member says something on the platform did not let him register, renew, upgrade or add his company's data: call
>   report_register_problem (persona "salem") with his words, say its `text`, and continue the call.
