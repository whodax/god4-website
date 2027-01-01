# Shell 132 Catholic Word Study integration

Working completion deadline **February 18, 2027**. Development runtime [058f07ad](https://github.com/whodax/god4-website/commit/058f07ad83c5de006abd4ff33ff85addcb0bbcaf). Baseline [Shell 131](shell-131-catholic-completion.md).

## Coverage

The installed Douay–Rheims text still contains 73 books, 1,334 chapters, 35,811 verses and 889,787 eligible occurrences. Shell 132 staged 4,062 occurrences in 169 verses and 16 chapters, and resolved 4,060 previously unresolved occurrences in the Reader. Two occurrences in Obadiah already had Hebrew correspondences and gained separate Latin links. The corpus now has 6,484 resolved and 883,303 unresolved occurrences. [Ranked Catholic inventory](shell-132-catholic-inventory.json)

| Book | Occurrences with Catholic decisions | Unresolved eligible occurrences |
|---|---:|---:|
| 2 John | 305 | 0 |
| 3 John | 317 | 0 |
| Philemon | 456 | 0 |
| Jude | 618 | 0 |
| Obadiah | 670 | 0 |
| Baruch | 494 | 4,740 |
| Tobit | 642 | 6,380 |
| Esther | 154 | 8,548 |
| Daniel | 406 | 15,319 |

Baruch 5 and Tobit 14 are complete chapters within partially completed books. The sampled larger passages also include the reading in Baruch 1, the stars imagery in Baruch 3, Tobias's captivity in Tobit 1 and Raphael's declaration in Tobit 12. The first integrated batch fell below the 10,000–20,000 stretch target. All five complete books have zero unresolved occurrences under the installed Reader's eligibility rules.

The packages contain 1,251 bounded contextual decisions, including 1,249 distinct explanation strings. They cover 3,927 literal Latin correspondences, 127 implicit occurrences and 8 interpretive occurrences. Latin highlighting identifies the bounded translation unit, which can span several words. Contextual notes explain case, verbal form, scope or word order where those affect meaning. A separate automated count of grammatical claims is unavailable. Independent qualified linguistic approvals remain at zero.

## Witness and boundary decisions

One versioned, content-addressed file serves each integrated Catholic chapter. A second build reproduced all 16 chapter bodies and the index byte for byte. The runtime checks the edition, chapter, witness, exact English verse and span boundaries before admitting a body to the shared bounded cache. Latin uses its own accessible row and language label. Hebrew, Aramaic and Greek retain their independently sourced records. Reverse selection operates within the selected witness. Implicit and interpretive decisions carry no Latin token ownership. [Catholic package attribution and compiler links](../data/word-study/chapter-packages/catholic/NOTICE.md)

- Esther 10:3–7 traces the shift from Mardochai's standing to his explanation of the dream. Esther 11:1 verifies the joined publication and translation notice. Esther 11:2–3 remains unresolved across the chapter's internal split. The Latin places *vidit somnium* in 11:2, while the installed Reader expresses the dream in 11:3. Each witness needs its own verse boundary.
- Daniel 3:22–27 and 3:89–92 check both edges of the added furnace material. Daniel 13:1–3 covers the opening of Susanna. Daniel 14:1–4 covers the introduction of Bel. In Daniel 14:2, the Reader's “sixty” and the witness's *sex* (six) are recorded as different. The English number carries no Latin gold.
- Tobit 1:1 remains unresolved in this batch. The Reader says “on the right hand” where the pinned Latin reads *in sinistro*. The installed text and witness remain separate.
- Baruch 3:35 retains both visible spans of the Reader's split spelling of “cheerfulness” and relates that bounded expression to *cum jucunditate*.
- The legacy-control audit preserved all 2,424 prior Catholic selections and original witness fingerprints. It also checked the two pre-existing compact DRA chapters across 59 verses.

## Throughput and deadline

The first logged engineering window ran for about 18 minutes through authoring. Integration and the complete Catholic inventory audit after the pause took about one further minute. Those wall-clock windows exclude the gap between turns. Of the 4,060 verified new resolutions, 622 had already been staged in Shell 131. Shell 132 newly authored 3,438 resolutions during approximately 0.32 hours through local integration, about 10,900 per hour at the observed short-batch pace. This is one mixed authoring and integration sample. It omits hosted verification and independent review and includes three short books alongside selected difficult passages.

The remaining 883,303 occurrences require about 14,722 verified resolutions per calendar day over the original 60-day window. Within two engineering hours per day, the required sustained pace is about 7,361 per hour, including verification. Repeating the observed short-batch pace would require roughly 81 authoring and local-integration hours before hosted checks, complex unresolved boundaries or independent review. Sustained whole-book throughput over long-form narrative, poetry, prophecy and the remaining Catholic variants is still unmeasured. A forecast that promises completion by February 18 would be premature. The working deadline remains in place.

Baruch and Tobit provide the next full-size end-to-end measurement. The measurable alternative if throughput falls short is to review verified repeated expressions in larger parallel batches, time exception handling and verification separately, and get owner approval before changing the schedule. The weekly report uses complete books, net verified resolutions, remaining occurrences and the observed daily pace.

## Engineering verification

[Immutable Cloudflare development preview](https://98b01238.god4-us.pages.dev/) · [Measured verification](shell-132-verification.json)

- The 95 focused unit checks, 22 local browser checks and 9 hosted Catholic browser checks passed. The local run covered cache upgrade from the retained Shell 125 worker, translation retention, accessibility and narration controls. Hosted checks exercised bidirectional gold, mixed witnesses, keyboard focus, the Daniel number difference, offline reload and rejection of a changed chapter body.
- The first browser run passed 18 of 19 assertions. The failed assertion expected a phrase absent from the authored Ave explanation. The revised assertion verifies the actual explanation and the absence of Latin gold. Independently, the first full corpus integration incorrectly suppressed adjacent Latin coverage when an accepted Hebrew token shared a phrase. Splitting the two proper-name decisions and preserving both independently sourced rows raised Obadiah from seven unresolved occurrences to zero.
- The 66-book KJV comparison matched all 31,102 verses and 763,715 eligible occurrences. The preserved WEB data and Scripture assets are byte-identical in Git. The focused browser suite exercised retained and newly adjudicated WEB passages. [KJV resolver parity](shell-132-kjv-resolver-parity.json) The retained compact-package audit also matched all 1,194 WEB, KJV and DRA packages across 31,282 verses and 756,967 occurrence comparisons. Its legacy control excludes the separate Latin overlay. [Retained-package parity](shell-132-retained-package-parity.json)
- The preview downloaded 282,532 decoded startup JavaScript bytes at 390 × 300 and 284,340 bytes at 390 × 844, with zero eager alignment requests at either size. The ceiling remains 290,914 bytes. One hosted Philemon sample reached gold in 602 ms cold and 137 ms warm. It fetched the 1,125-byte encoded index and the 8,919-byte encoded chapter once. The decoded sizes were 3,266 and 25,980 bytes.
- The build took 48.5 seconds and produced 17,291 files, comprising 17,288 static assets and three deployment controls. All asset paths and hashes reconciled with the Cloudflare deployment manifest. All hosted bodies matched and all 1,023 compatibility redirects passed. The preview sends noindex and the TTS API route returned JSON. The original shared output default is empty, the Shell's versioned output remains at ./dist and the production deployment ID remained unchanged. [Manifest reconciliation](shell-132-manifest-reconciliation.json) · [Hosted verification](shell-132-hosted-verification.json) · [Redirect verification](shell-132-redirect-verification.json)
- The conservative ceiling leaves 2,709 files. A full 1,334-chapter Catholic collection under the same file model would bring the projected build to 18,609 files, leaving 1,391. This projection holds other asset counts constant and does not predict transfer or cache bytes. The 16 bodies total 241,315 decoded bytes and 84,721 bytes under local gzip. Jude is the largest current package at 34,454 decoded bytes.

The published preview uses the repository’s GitHub no-reply commit identity. The provenance rebuild changed 24 attribution files containing source links. All other artifact bytes were unchanged.

### Two physical acceptance checks

1. On Android Chrome, select Douay–Rheims and open Word Study for “Onesimus” in Philemon 1:10. Verify that selecting Onesimus in the English and then in the Latin row highlights in both directions. Retain Douay–Rheims, reload offline and repeat.
2. With TalkBack, open Douay–Rheims Obadiah 1:6 and select “Esau.” Confirm each witness is announced with its language. Select one witness token and verify its matching English occurrence. Dismiss Word Study and confirm focus returns to Esau.

Physical acceptance is pending.

The production gate remains open for qualified independent review, all 73 individually tracked historical regression cases, the five Shell 122 first-run failures with unconfirmed causes, and the separate Shell 123 and Shell 126 diagnostics. Those gates require their own evidence. [Issue #132](https://github.com/whodax/god4-website/issues/132) · [Draft PR #131](https://github.com/whodax/god4-website/pull/131)
