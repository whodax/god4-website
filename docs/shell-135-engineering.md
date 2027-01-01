# Shell 135 Catholic Word Study completion

[Verified Cloudflare development preview](https://deecedbd.god4-us.pages.dev/) · [Runtime 65391d7](https://github.com/whodax/god4-website/commit/65391d776b94b7e18f1575c87f52281e4d0faab3)

Shell 135 carries forward both owner-confirmed Shell 134 Android checks from [draft PR #131](https://github.com/whodax/god4-website/pull/131).

## Catholic coverage

| Book | Chapters | Verses | Resolved | Latin literal | Implicit | Interpretive | Unresolved |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 Maccabees | 16 | 929 | 23,284 | 23,238 | 22 | 24 | 0 |
| Sirach | 51 | 1,591 | 30,868 | 30,761 | 25 | 82 | 0 |
| **Total** | **67** | **2,520** | **54,152** | **53,999** | **47** | **106** | **0** |

The integration includes the 1,017 occurrences inherited from Shell 134 and 53,135 additional occurrences adjudicated in Shell 135. The two books add 7,479 contextual explanation units. Douay–Rheims now has **14 of 73 complete books**, with **131,815 resolved** and **757,972 unresolved** of 889,787 eligible occurrences. [Ranked inventory](shell-135-catholic-inventory.json)

## Witness evidence

- 1 Maccabees 5:21 uses the Clementine opening of 5:22 for the name “Ptolemaidis,” which closes the earlier Reader sentence about the city gate. Reader 5:22 begins with the casualties. The packages retain the exact ranges of both witness verses.
- The Sirach package starts 1:1 after the translator’s prologue. Reader 29:16 joins the shield and spear clauses. Reader 29:17–34 then runs one verse behind the Clementine. In Reader 29:34, “lender” links to “fœneratoris” from Clementine 29:35.
- Sirach 33:2 begins with the wise man clause at the end of Clementine 33:1. Sirach 38:26 begins with the wisdom clause at the end of Clementine 38:25. Sirach 48:28 draws “for ever” from the close of Clementine 48:27. The compiler rejects overlap between the original-language positions assigned to adjacent Reader verses. [Pinned witness boundaries](../tools/dra-vulgate-reference-overrides.json)
- In 1 Maccabees 9:54 the Reader repeats a demolition phrase. Only the supported clause receives Latin gold. At Sirach 32:6 the Reader omits the Latin negative, so “pour” receives an interpretive explanation without gold. Latin remains labeled as the Clementine translation witness. Word Study can explain a phrase as a unit when its English and Latin grammar distribute meaning differently. [Witness attribution](../data/word-study/chapter-packages/catholic/NOTICE.md)

## Engineering verification

Strict compilation covered every installed verse in both books. All 172 Catholic chapter bodies and their index reproduced byte for byte, including all 105 accepted chapter bodies and 2,757 previously accepted verse rows. The audit also matched all 2,424 legacy Catholic selection fingerprints. The 95 unit checks and 30 local browser cases passed, including retained offline use, service worker upgrade across tabs, stale package rejection, keyboard focus, accessible witness labels, Ethiopian narration and mobile startup. Nine Reader translation manifests passed asset validation.

The KJV audit found zero differences across 31,102 verses and 763,715 eligible occurrences. The retained WEB, KJV and DRA compact-package audit compared 1,194 packages and 756,967 occurrences with zero graph or explanation differences. The owner's diagnostic file retained its original hash. [KJV resolver parity](shell-135-kjv-resolver-parity.json) · [Retained package parity](shell-135-retained-package-parity.json)

The authoring compiler caught missing eligible positions and seven skipped verse rows. Each was filled using the pinned source before strict compilation. The two new browser regressions passed on the first consolidated run.

## Preview, performance and capacity

Wrangler 4.113.0 published one development preview. All 17 hosted browser cases passed. Every one of the 17,444 static response bodies matched the deployment manifest and the local artifact. All 1,023 compatibility redirects passed. The preview is marked for search engines to exclude, the TTS route returned its expected JSON method response, and checked development and private-record paths returned the custom 404 page. [Hosted verification](shell-135-hosted-verification.json) · [Asset reconciliation](shell-135-manifest-reconciliation.json)

Hosted mobile startup downloaded 282,532 decoded JavaScript bytes at 390 × 300 and 284,340 at 390 × 844. Both sizes stay within the 290,914-byte ceiling with zero eager alignment requests. The 2 Maccabees 12 control reached gold in 473 ms cold and 194 ms warm with one index and one chapter request. The index transferred 8,506 encoded bytes and the chapter 16,726 encoded bytes. Daniel 3 remains the largest Catholic chapter at 107,376 decoded bytes. The build completed in 155.94 seconds while other verification jobs were running. [Verification results](shell-135-verification.json)

The output contains 17,447 files including three deployment controls, leaving 2,553 below the 20,000-file guard. Maintaining one package per Catholic chapter projects 18,609 files when all Catholic chapters are complete and other build inputs are held constant. The production deployment ID and branch matched before and after publication. Wrangler set the shared output to dist during upload, and the shared setting was restored to empty. The versioned output remains ./dist. The deployment reports the checkout as dirty because of excluded local files. Every deployed static byte reconciled to the committed runtime build. [Deployment provenance](shell-135-deployment-provenance.json) · [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

## Deadline and release requirements

February 18, 2027 remains the working deadline. With 757,972 eligible occurrences still outstanding across 59 unfinished books, the required rate as of December 21 is approximately 12,847 resolutions per calendar day over 59 days, or the equivalent of 14 Shell 135-sized batches. This milestone establishes verified integrated volume. It spans resumed sessions, and the elapsed window cannot establish active engineering time or a sustainable daily rate.

Qualified independent linguistic review remains outstanding. The resolver and coverage audits verify engineering integrity. Issue #132 retains all 73 historical regression cases, the five Shell 122 unknown-cause first-run failures, and the separate Shell 123 and Shell 126 diagnostics as release requirements. [Issue #132](https://github.com/whodax/god4-website/issues/132)

## Shell 135 Android acceptance

1. With TalkBack, open Douay–Rheims Sirach 29:34 and select “lender.” Confirm that TalkBack announces the Latin translation witness. Select “fœneratoris,” verify Clementine reference SIR 29 35 and the English highlight, then close Word Study and confirm focus returns to “lender.”
2. In Android Chrome, retain Douay–Rheims and open 1 Maccabees 5:21 on “Ptolemais.” Select “Ptolemaidis” and verify Clementine reference 1MA 5 22 and the English highlight. With the chapter opened once, go offline, reload and verify that the same interaction works.
