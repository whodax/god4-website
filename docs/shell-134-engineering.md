# Shell 134 Catholic Word Study completion

[Verified Cloudflare development preview](https://8380fe5d.god4-us.pages.dev/) · [Runtime 12d98a54](https://github.com/whodax/god4-website/commit/12d98a54af9ed8b58351b1adbc0ba19ba28899e8) · [Draft PR #131](https://github.com/whodax/god4-website/pull/131)

The owner confirmed both Shell 133 Android checks in PR #131. Shell 134 carries that acceptance forward. Its own two checks are pending.

## Catholic coverage

| Book | Chapters | Verses | Newly resolved | Latin literal | Implicit | Interpretive | Unresolved |
|---|---:|---:|---:|---:|---:|---:|---:|
| Judith | 16 | 345 | 9,427 | 9,409 | 1 | 17 | 0 |
| Wisdom | 19 | 439 | 10,605 | 10,580 | 13 | 12 | 0 |
| 2 Maccabees | 15 | 558 | 16,160 | 16,132 | 22 | 6 | 0 |
| **Total** | **50** | **1,342** | **36,192** | **36,121** | **36** | **35** | **0** |

Douay–Rheims now has **12 of 73 complete books**, **77,663 resolved occurrences** and **812,124 unresolved** of 889,787 eligible. The new chapters contain 4,269 contextual decisions. Across the integrated inventory, 105 Catholic chapter packages contain 10,140 contextual decisions and 10,043 distinct explanations. Grammatical comments are part of the explanation text, so these figures count explanatory units. [Ranked Catholic inventory](shell-134-catholic-inventory.json)

A local checkpoint contains the first 24 verses of 1 Maccabees and Sirach, with 568 and 449 eligible occurrences staged respectively. Those 1,017 occurrences are outside the deployed index and completion totals. The Sirach source slice starts at the numbered verse after the translator's prologue. Latin Sirach 29:35 lacks a same-numbered installed Reader address, so that boundary still needs adjudication before completing the book.

## Witness evidence and boundaries

- Judith 1:2–3 assigns the tower description to the corresponding Latin verse. The Reader and the Clementine assign seventy and thirty cubits to different dimensions. Those measurements receive an interpretive explanation with no Latin gold.
- In Judith 4:5–16, the shift starts where the Reader combines material from two Clementine verses. In Reader 4:16, “visit” has a bidirectional link to “visitaret” from Clementine 4:17. The compiler can draw from a Latin-only address and still rejects a token claimed by two Reader verses. [Pinned source boundaries](../tools/dra-vulgate-reference-overrides.json)
- Wisdom 16:19 explains the English “fruits” alongside Clementine “nationem,” meaning a nation or people. That English word has no Latin gold. Wisdom 16:20 links “angels” to “angelorum.”
- 2 Maccabees keeps the installed Scripture text, including apparent transcription artifacts. The explanations identify readings such as the Latin “panes” behind the printed “leaves” in 1:8 and the incomplete cavalry number in 11:11. The explanation for 2:6 leaves the stray final words unlinked. Latin remains labeled as a translation witness. [Witness attribution](../data/word-study/chapter-packages/catholic/NOTICE.md)

## Verification and capacity

- Passed 95 unit checks, 28 local browser cases and 15 hosted browser cases. These exercised labeled and isolated witnesses, productive forward and reverse gold, keyboard focus restoration, rejection of altered data, local cache upgrade across tabs, offline reload and retained narration and Ethiopian Reader behavior. Asset validation confirmed nine translation manifests. All 105 Catholic bodies and their index reproduced byte for byte. All 55 prior Catholic chapter bodies and 1,415 verse rows stayed identical, and 2,424 legacy Catholic selection fingerprints matched.
- The KJV audit matched all 31,102 verses and 763,715 eligible occurrences. The retained compact audit matched 1,194 packages, including 756,967 occurrence comparisons. The Reader Scripture files and the Ethiopian collection are unchanged. The owner's local diagnostic file retained its original SHA-256. [KJV resolver parity](shell-134-kjv-resolver-parity.json) · [Retained compact package parity](shell-134-retained-package-parity.json)
- Hosted startup downloaded 282,532 decoded JavaScript bytes at 390 × 300 and 284,340 at 390 × 844 with zero eager alignment requests. The ceiling is 290,914 bytes. The 2 Maccabees 12 sample reached gold in 536 ms cold and 142 ms warm. The interaction fetched one index at 5,353 encoded bytes and one chapter at 16,726 encoded bytes. The chapter decoded to 50,576 bytes. The largest Catholic chapter remains Daniel 3 at 107,376 decoded bytes.
- The build took 63.6 seconds and produced 17,380 files, including three deployment controls. All 17,377 hosted static assets matched the Cloudflare manifest and exact response bodies, and all 1,023 compatibility redirects passed. The preview has indexing protection. The TTS endpoint returned its expected JSON response and development files returned the custom 404 body.
- There are 2,620 files of headroom under the 20,000-file guard after counting controls. The projection of one package per installed Catholic chapter is 18,609 files with the rest of the build held constant. Wrangler 4.113.0 published to the development branch. The production deployment ID matched before and after, and the shared build output is empty with the versioned configuration at ./dist. The checkout flag reflects local files outside the build inputs. All deployed static content matched the committed runtime inputs. [Verification results](shell-134-verification.json) · [Manifest reconciliation](shell-134-manifest-reconciliation.json) · [Hosted body verification](shell-134-hosted-verification.json) · [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

The compile and staging checks caught range and coverage gaps during authoring, including the missed 2 Maccabees 4:50. The strict compilation and consolidated browser runs passed after corrections. Cloudflare's initial read returned 401 on the expired cached token. The established Wrangler session refreshed it, and the read and manifest reconciliation then passed.

## Deadline and release requirements

February 18, 2027 remains the working deadline. As of December 21, the remaining 812,124 occurrences require about 13,765 verified runtime resolutions per calendar day over 59 days, or roughly 22.4 batches the size of Shell 134. The integrated batch establishes completed volume. A resumed development session spans an idle interval, and the milestone does not establish a sustainable daily rate across all remaining books and difficult witness boundaries.

Independent qualified human linguistic review remains outstanding. Issue #132 retains the 73 historical regression cases, the five Shell 122 first-run failures with unknown causes, and the separate Shell 123 and Shell 126 diagnostics as production-release requirements. [Issue #132](https://github.com/whodax/god4-website/issues/132)

## Shell 134 Android acceptance

1. With TalkBack, open Douay–Rheims Judith 4:16 and select “visit.” Confirm that TalkBack identifies the Latin translation witness. Select “visitaret,” verify the witness reference JDT 4 17 and reverse English highlighting, then close Word Study and confirm focus returns to “visit.”
2. In Android Chrome, retain Douay–Rheims and open Wisdom 16:20 on “angels.” Select “angelorum” to verify reverse highlighting. Go offline and reload after the chapter has been opened, then confirm the same interaction works. In Wisdom 16:19, confirm “fruits” explains “nationem” without Latin gold.
