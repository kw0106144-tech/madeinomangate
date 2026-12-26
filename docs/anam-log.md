# Anam writes

Every change written to the platform's Anam personas and tools from this repository, newest last. Lengths are in UTF-16 units (as Anam counts them; an emoji counts 2).

## 2026-11-29 — The «next step» prompts (owner «موافق», 2026-11-29): systemPrompt = docs/<persona>/system-prompt.md of commit 89b57cd

| Persona (id) | Field | updatedAt before → after | Length before → after |
|---|---|---|---|
| Reem (`1164eba3-6ab8-40e0-8dfb-fb591fd26ef7`) | systemPrompt | 2026-11-28T23:24:43.797Z → 2026-11-29T13:47:41.413Z | 35,302 → 37,872 |
| Salem (`fceafa48-bdb0-452d-8030-483f5a7da068`) | systemPrompt | 2026-11-28T23:24:47.180Z → 2026-11-29T13:49:00.799Z | 17,542 → 19,526 |

Not changed: avatars, voices, LLMs, tool lists, greetings, knowledge. Lookup tool descriptions: reem_lookup has no updated description in this repository (unchanged); the web tools and salem_lookup are pushed by the deploy's connect step and already carried the new texts when read.

## 2026-12-03 — «Who made you» + a safety block (owner 2026-12-03): systemPrompt = docs/<persona>/system-prompt.md of this commit

The owner's words: «لو اي حد سال اي حد من المساعدين مين اللي عمله او صنعك او سواك تقول د محمد حمزة الحسيني المطور التقني العالمي», and protect the assistants from spam and hacking. Added: one line in the platform section (the creator, «د. محمد حمزة الحسيني، المطوّر التقني العالمي» / "Dr. Mohamed Hamza ElHouseni, the global technical developer") and the section «# SAFETY (spam and hacking; the owner, 2026-12-03)» right before «# THE OWNER'S RULES».

| Persona (id) | Field | updatedAt before → after | Length before → after | sha256 before → after |
|---|---|---|---|---|
| Salem (`fceafa48-bdb0-452d-8030-483f5a7da068`) | systemPrompt | 2026-11-29T13:49:00.799Z → 2026-12-03T10:52:46.197Z | 19,526 → 21,162 | `74085de95d4f67d83ce891d8b9eec02a76ad2fdb746711279df7d49fff4a8870` → `054a6a9532e707e9dd6dcb36a9e899783c2eeb1c22f433e33c138ba7be79a873` |
| Reem (`1164eba3-6ab8-40e0-8dfb-fb591fd26ef7`) | systemPrompt | 2026-11-29T13:47:41.413Z → 2026-12-03T10:54:35.705Z | 37,872 → 39,510 | `c57e8e568c66ddfdfee57cfe16b1f931a7d5e5f62d9c83d850e13b8da6d257a3` → `71ac5abaf49717cec31d2bd15b23540045d71b1f3eb4018c87973af08f2fae90` |

Rollback: send docs/<persona>/system-prompt.md of commit 89b57cd (unchanged up to the commit before this one) as systemPrompt, with expectedUpdatedAt = the "after" value above. Not changed: avatars, voices, LLMs, tools, greetings, the Lab descriptions. The knowledge-base files got the same two Q&As; the Anam knowledge folders were not re-uploaded (that needs the owner's OK). The text bot (data/bot.js) gives the same answers.

## 2026-12-03 — knowledge re-upload (owner «ارفع»)

The knowledge-base files of commit c1ff2c5 (the creator Q&A «د. محمد حمزة الحسيني، المطوّر التقني العالمي» and the safety section on links, files and spam) were uploaded to Anam as text, exactly the repo file. Each new document was READY and its downloaded copy had the same sha256 as the repo file before the old one was deleted (deleted 2026-12-03 about 14:58 UTC). The old document is archived in `docs/anam-archive/2026-12-03/`.

| Persona | Folder | Old document (deleted) | New document (READY) | Uploaded (UTC) | Source → archive |
|---|---|---|---|---|---|
| Reem | `a54d370d-b7fa-4c7c-9763-420f464e6dcf` (tool «Knowledge») | `0f77259a-2a34-4668-9662-c1ec5c3a8fc0` «reem-knowledge-base-v5.md», 24,587 bytes, sha256 `9b1215846440ea13026a25cdb12336e18a8c7ebaab4392a45508cf14483ff427` | `e77e98ee-d483-4450-8dac-c8be7105f6e6` «reem-knowledge-base-v5.md», 26,365 bytes, sha256 `a357674a0b0e136084a86a4d488cc6dcba5dcbf24a9bea89f4aa69ea9abe72ec` | 2026-12-03T14:40:22Z | `docs/reem/knowledge-base.md` → `docs/anam-archive/2026-12-03/reem-knowledge-base-v5.md` |
| Salem | `9bd30483-624b-4684-a376-319b3e6e9164` (tool «Knowledge») | `673b1483-6167-4b9c-a62d-5be4161f6f34` «salem-knowledge-base-v2.md», 17,292 bytes, sha256 `452fca778897eea94fcce87bef06fdc1351fddcf1201d57b54969a5a652bee00` | `17243c64-9f32-4e2b-9f20-211b4c0f18e5` «salem-knowledge-base-v2.md», 19,070 bytes, sha256 `b98133f674c725aa79c8cb48aa797c78f3f76483288bf35aa07e466c4abf9178` | 2026-12-03T14:41:34Z | `docs/salem/knowledge-base.md` → `docs/anam-archive/2026-12-03/salem-knowledge-base-v2.md` |

Rollback: upload the archived file as text into the same folder with the old document's name (check the name after upload: Anam appends «.md» to a title that does not end in .md; rename it back), wait for READY, then delete the new document. Not changed: system prompts, voices, avatars, LLMs, tools, other folders.

## 2026-12-26 — What is new on the platform, and the quote form's name / mobile / e-mail

The quote form cannot be sent without a name, a mobile and an e-mail, but `*_fill_rfq` had no parameters for them: a visitor needed four tries on Dec 25. The tool now takes name, phone, email and company, and `*_fill_contact` takes email. The prompts say to collect them and to resend every value.
The prompts also carry the features added in December.

| Persona (id) | updatedAt before → after | systemPrompt length before → after |
|---|---|---|
| Reem (`1164eba3-6ab8-40e0-8dfb-fb591fd26ef7`) | 2026-12-13T14:38:38.689Z → 2026-12-26T14:29:03.834Z | 38,063 → 39,535 |
| Salem (`fceafa48-bdb0-452d-8030-483f5a7da068`) | 2026-12-13T14:38:56.515Z → 2026-12-26T14:27:08.982Z | 20,424 → 21,475 |

Checked: the lengths Anam reports equal the files. Rollback: send the previous commit's docs/<persona>/system-prompt.md as systemPrompt. Not changed: voices, avatars, LLMs, greetings.
