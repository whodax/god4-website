# Shell 144 • Catholic Word Study

The working deadline remains February 18, 2027. [Shell 143 physical acceptance](shell-143-engineering.md) records both owner passes.

## Whole-book coverage

| Douay–Rheims | Chapters | Verses | Newly resolved | Latin literal | Implicit | Interpretive |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Isaiah | 66 | 1,292 | 37,525 | 37,186 | 19 | 320 |
| Ezekiel | 48 | 1,272 | 39,806 | 39,559 | 24 | 223 |
| Total | 114 | 2,564 | 77,331 | 76,745 | 43 | 543 |

The pinned Clementine Vulgate is **Latin — Translation Witness**. Each of its 51,564 source positions was accounted for once. Of these, 329 remain unlinked. The 43 implicit and 543 interpretive English positions carry no Latin gold. None of these decisions establishes Hebrew, Aramaic or Greek correspondence. Hebrew and Aramaic retain right-to-left presentation. Greek and Latin remain left to right, with translation witnesses distinguished from original-language evidence.

The [provider gap inventory](shell-144-witness-gaps.json) covers 38 Isaiah verses with 1,105 eligible positions and nine Ezekiel verses with 313. Clementine evidence covers the Reader addresses after reconciliation. Gaps in other providers remain documented independently. The [capacity forecast](shell-144-capacity.json) assumes one new file per chapter with other assets unchanged.

## Source boundaries and review notes

- Isaiah 3:18 includes *et lunulas* from Latin 3:19. The two words *debellare eam* at the start of 7:2 complete the preceding clause. At 5:4 an additional Latin question remains unlinked. The three acclamations in 6:3 and the repeated falls in 21:9 have separate ownership.
- Isaiah 45:26 initially had no same-numbered witness. Latin 45:23 divides after 12 tokens at *et non revertetur*. Its remaining nine tokens cover Reader 45:24, followed by Latin 45:24 and 45:25 for Reader 45:25 and 45:26. The compiler requires an exhaustive chain with no overlaps, gaps or conflicting final address. Reader 46:11 includes the appeal beginning *Audite me* from Latin 46:12. Reader 46:12 takes Latin 46:13.
- Ezekiel 4:14 begins with *Et dixi* from Latin 4:13. Each following interjection has a separate position. *Quid est* from 18:2 closes Reader 18:1. “Meaning” has no separate gold. In 27:8 “Arabians” cannot be verified against *Aradii*. In 28:13 *foramina* alone does not establish musical pipes.
- Ezekiel 36:26 distinguishes *cor novum*, *spiritum novum*, *cor lapideum* and *cor carneum*. At 37:9 the addressed spirit and the four winds are separate. The two occurrences of *Sancta sanctorum* in 42:13 refer to a place and sacred things respectively. Preserve the switch from rods in 42:16–19 to cubits in 42:20 for review. Damaged wording in 45:12 and 46:14 remains unchanged without speculative links.

## Engineering verification

Initial ownership checks caught overlapping Latin ranges at Isaiah 21:9 and Ezekiel 25:9. Corrected boundaries passed strict compilation and source comparison. Asset validation passed for nine Reader editions. All 969 unit tests passed. The first browser discovery stopped before execution because both Ezekiel tests shared a title. Adding chapter and verse made each test identifiable.

The first resolver export exceeded the V8 string limit while formatting the selection inventory. Compact JSON preserved its schema. The complete [resolver audit](shell-144-catholic-inventory.json) then confirmed 71 of 73 books complete and 801,905 of 889,787 eligible positions resolved. The remaining 87,882 are Jeremiah (43,111) and Psalms (44,771). Missing witness coverage fell from 46,804 to 45,386. All 724,574 previously accepted selections compared identically. All 1,018 earlier package entries and 29,354 verse rows remain in the 1,132-package collection. Every package passed size and SHA-256 checks.

[WEB parity](shell-144-retained-package-parity.json) found no graph or explanation differences across 1,194 packages, 31,282 verses and 756,967 occurrences. [KJV parity](shell-144-kjv-resolver-parity.json) found no accepted or browser differences in 31,102 verses.

The first full local browser run passed 85 of 87. The Judges 7:18 offline test timed out. Its trace showed 23.49 seconds creating the page before navigation within a 30-second budget. The underlying delay remains unexplained. The new Isaiah 45:26 test incorrectly expected Hebrew at a documented provider gap. It now verifies absence of unsupported Hebrew while checking the exact Latin address. Both Ezekiel cases verify independently labeled Hebrew. All four focused cases passed with unchanged timeouts, covering all 87 cases across runs. Six startup samples at 300 and 844 pixels measured 287,208 and 289,016 decoded JavaScript bytes respectively, with zero eager alignment requests.

## Verified development preview

[Open the single Wrangler preview](https://0b14267a.god4-us.pages.dev/) for [runtime 8c239d1d](https://github.com/whodax/god4-website/commit/8c239d1d7f8bb68c7a20fcf63df94961a1c8c28b). The Git push was skipped by Pages. Wrangler used the explicit dirty flag. The [manifest reconciliation](shell-144-manifest-reconciliation.json) confirmed zero runtime or build input changes and matched all 18,404 static assets. Three control files bring the conservative total to 18,407, leaving 1,593 under 20,000. The shared build output was restored to its empty default. Production remained unchanged.

All 19 [hosted browser checks](shell-144-verification.json) passed, including offline reload, witness separation, reverse selection and focus return. Startup measured 282,532 and 284,340 decoded bytes at 300 and 844 pixels, below 290,914 with zero eager alignment requests. [Hosted responses](shell-144-hosted-verification.json) matched the build with preview indexing disabled. All 1,023 [redirects](shell-144-redirect-verification.json) passed. Eight additional private or development paths returned the custom 404. [Notice checks](shell-144-notice-links.json) matched 24 files and 89 targets to the pushed tree.

## Android acceptance pending

1. **TalkBack, Douay–Rheims, Ezekiel 36:26.** Open “stony” and focus *lapideum*. Confirm TalkBack announces “Latin — Translation Witness · Clementine Vulgate” before the token at EZK 36:26. Only *cor lapideum* should be gold in Latin. Confirm Hebrew appears separately, right to left, with “Hebrew — Original Language” and its witness announced before its text. Select *lapideum* to highlight “the stony heart”, then close and confirm focus returns to “stony”.
2. **Offline, Douay–Rheims, Isaiah 45:26.** Retain the edition and open “justified” online. Enable airplane mode, reload and reopen the word. Confirm only *justificabitur* is gold at Latin ISA 45:25, with no inferred Hebrew. Select it to highlight “shall be justified”, then close and confirm focus returns to “justified”.

## Release gates

Independent qualified linguistic review remains outstanding. Retain all 73 historical regression cases, five unexplained Shell 122 first-run failures, the separate Shell 123 and Shell 126 diagnostics, the unexplained Shell 143 Job 37:22 and Shell 144 Judges 7:18 timeouts and all outstanding physical acceptance and deployment integrity requirements. PR #131 stays draft. Production release remains blocked.
