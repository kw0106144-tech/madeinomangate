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
