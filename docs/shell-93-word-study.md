# Shell 93 KJV positioned phrases and book completion

Shell 93 continues the accepted Shell 92 documentation commit `d71a3cb5fc7b1719c4d57f5347d8cc82b5283bf9` and hosted runtime `83230d405f9600209d065a6a28beb2b6fca98cdd`. The [Shell 92 report](shell-92-word-study.md) and [residual ledger](shell-92-kjv-pending.json) were read before implementation. Existing uncommitted Shell 93 work was preserved and extended. All three accepted Shell 92 physical Android and TalkBack results stand; they were not repeated. PR #131 remains a draft. Nothing is merged or deployed to production.

## Verified progress

| Measure | Shell 92 | Shell 93 | Change |
| --- | ---: | ---: | ---: |
| Verified eligible KJV occurrences, of 763,715 | 214,006 | 216,556 | +2,550 |
| Verified NT occurrences, of 176,306 | 172,614 | 173,155 | +541 |
| NT eligible occurrences still open | 3,692 | 3,151 | -541 |
| Fully aligned NT verses | 7,130 | 7,189 | +59 |
| Partially aligned NT verses | 809 | 768 | -41 |
| Completely unaligned NT verses | 18 | 0 | -18 |
| Verified OT occurrences, of 587,409 | 41,392 | 43,401 | +2,009 |
| Completely aligned KJV books | 7 | 11 | +4 |
| Completely aligned KJV chapters | 44 | 60 | +16 |
| Linked passage-specific definition occurrences | 1,995 | 2,077 | +82 |
| Verified occurrences of the 500 priority forms | 171,486 | 173,558 | +2,072 |
| Linked definitions within those priority forms | 1,430 | 1,502 | +72 |

1 Thessalonians, Galatians, 2 Peter and Philippians are now completely aligned. The 16 newly complete chapters are Galatians 2–6, Philippians 1–4, 1 Thessalonians 1, 2, 4 and 5, and 2 Peter 1–3. NT coverage is 98.21%; OT coverage is 7.39%. All 27,054 KJV supplied-word exclusions remain in place. See the [66-book inventory](shell-93-coverage.json), [NT residual ledger](shell-93-kjv-pending.json) and [publication manifest](shell-93-alignment-publication.json). Complete verse coverage is not complete word coverage: 3,151 eligible NT occurrences still need evidence.

## Greek evidence and corrections

The new layer retains all accepted token objects and groups except one explicitly guarded correction. It loads after the Shell 92 layer, only for KJV, and only after a word is selected. Every individual syntax entry pins the exact installed English and ordered native witness hashes. Shared grammatical correspondences require a previously aligned scope in the same explicitly identified English frame. They retain the grammatical label rather than claiming a separate lexical token.

- **1 Thessalonians 5:3:** the old group for *they shall* incorrectly owned native position 17, the feminine dative participle describing the pregnant woman. The correction gives *a woman* position 17 and moves *they shall* to position 21, the plural finite verb already translated *escape*. The exact old group must be present before it is removed. The unchanged *escape* group and every other accepted group retain their objects. All native token objects remain unchanged. The reverse highlight on the finite verb now includes *they shall escape*. [Independent Greek clause and morphology](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1th5.pdf).
- **Acts 8:37:** the dedicated installed manuscript variant remains intact. The second *and* expresses the relation between the answering participle at position 11 and the finite speech verb. *That* belongs to the English finite proposition corresponding to the Greek accusative-and-infinitive construction; it shares position 19 with *is*. Both are grammatical correspondences, checked against the dedicated variant hashes. No modern-text omission or alternate numbering is substituted. [Variant text](https://biblehub.com/text/acts/8-37.htm), [independent interlinear](https://biblehub.com/interlinear/acts/8-37.htm).
- **Revelation 7:4–8:** CrossWire uses abbreviated numerals and repeated sealing participles. The installed Greek spells out the numerals and has fewer sealing participles. Individual numeral, tribe and clause mappings are pinned to that exact installed witness. Revelation 7:4 is complete. Ten repeated *sealed* occurrences across 7:5–8 remain unaligned because their own same-verse participles are absent. They are not assigned another tribe's token. All supplied *were* exclusions remain intact. [Independent full chapter](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rev7.pdf).
- **Mark 14:17:** a CrossWire tag has two native positions and surfaces but only one morphology entry. Individual review assigns the evening construction to positions 1–2 and *he cometh* to position 3. This avoids inventing the missing morphology or attributing the evening participle to the coming verb. [Independent clause](https://www.scripture4all.org/OnlineInterlinear/NTpdf/mar14.pdf).
- **Romans 1:10 and Hebrews 7:21:** the first combines Greek *if* and *somehow* in one English scope, while the second has an opening English clause whose native words occur outside the installed verse. Reviewed local groups cover only supported same-verse positions. Hebrews' opening clause remains open. [Romans 1](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rom1.pdf), [Hebrews 7](https://www.scripture4all.org/OnlineInterlinear/NTpdf/heb7.pdf).

The general recovery path excludes tags without a finite verse-local coordinate and then evaluates the remaining explicitly numbered tags. It never shifts those coordinates. Surface, identity, morphology, forced ordered matching and enclosing native-frame checks continue to apply. Tags from a neighboring reference do not become owners of local tokens. This removes the previous whole-verse rejection caused by an unrelated unpositioned tag. Legitimate split groups are evaluated by the existing split-aware Greek crosswalk before the sparse fallback.

The new English projection combines the accepted historical spelling frame with the accepted clause projection. Its bounded additional equivalents include *what soever/whatsoever*, *Where unto/Whereunto*, *Where in/Wherein*, *evil doer/evildoer* and *Hymenaeus/Hymeneus*. Only complete original spans and complete installed words survive. Supplied boundaries and negation protections remain active. Scripture display text is never rewritten.

The 56 individual review cases retain their English/native hashes, exact positions, frames and independent chapter references in [the syntax evidence](../tools/word-study-kjv-anchored-syntax.json). This includes the participial, genitive, dative, substantival and infinitival expressions needed to finish the four priority books. A Strong's identifier alone never establishes ownership.

## Hebrew, Aramaic and contextual meanings

The new local-scope method requires a complete CrossWire English tag to agree with a complete, uniquely occurring independently annotated English phrase. The unfoldingWord annotation supplies native positions through the existing forced crosswalk, including native spelling, identity, morphology and surrounding-position checks. A source group extending outside the matched phrase, an uncovered English word, a repeated phrase, a nonauthoritative record or incompatible native ownership is rejected. A Strong's-only match cannot pass.

Earlier methods rejected an entire verse when any unrelated clause contained negation, a question or quotation. The local method checks the complete matched scope itself; an unrelated negative clause no longer blocks an otherwise exact position-supported match. Negative or conditional phrases themselves remain excluded. A second method accepts complete multi-token phrases only when ULT and Berean independently agree on the entire English scope and the same contiguous native set. Its identity comparison is a set comparison because English and native word order can differ within an inseparable phrase. Fifty of the newly verified OT occurrences are Aramaic. The OT gains are 2,009 occurrences, compared with 1,605 in Shell 92.

Definitions add guarded meanings for letter-specific *brethren*, *prevent*, *comfort* and *conversation*, selected ritual language, and archaic vocabulary. Narrative speech definitions require the selected *said*, the native Hebrew speech verb and an explicit address or direct-speech frame in that verse. Existing contextual rules retain precedence. Every new definition requires exact selected English, an already verified linked native token, the specified native identity and compatible morphology. The helper explicitly rejects the other eight translations.

CrossWire is the English-scope source; STEP's copy is not counted as independent evidence. ULT v92 with UHB/UGNT provides independent positioned annotation, and Berean adds a separate positional source where used. See the [data notice](../data/word-study/alignment/kjv-anchored/NOTICE.md) and publication manifest for attribution, source revisions, hashes and licenses.

## Runtime, preservation and Windows teardown

The new 399 index/chapter artifacts total 606,900 raw bytes and 287,560 summed gzip bytes. All remain lazy. The offline cache preserves all 14 catalog indexes and space for 40 chapter or witness artifacts under the shared 54-entry limit. The homepage, startup script list, translation libraries, typography, styles, Reader navigation, SEO and Ethiopian runtime assets have no implementation changes.

The full runtime audit matches Shell 92 for each of the eight other Reader editions and the complete Ethiopian collection. The accepted 33 WEB evaluation passages remain held out. All prior publication manifests remain unchanged.

The inherited Windows diagnostic recorded Playwright entering `taskkill /pid … /T /F` during web-server shutdown, where the run stalled after case results were reported. The server now exports a factory without listening on import. Playwright global setup owns the HTTP server in its own process and returns a teardown that closes the listener and all connections. This removes the shell-child process-tree teardown entirely. Browser run exit codes and completion summaries are required evidence; printing passing cases alone is insufficient.

## Automated verification

The initial full unit run passed 569 of 571 checks. The two failures caught a missing KJV-only guard in the inherited definition helper and 17 flattened chapter files created by the first publication-copy command. The helper was restricted to KJV, the stray publication files were removed, the coverage audit was regenerated, and all 571 checks passed on the corrected runtime. The 399-file inventory and the eight-edition equality assertion now pass. The unrelated data and runtime were preserved.

The first new-browser run passed five cases and timed out locating the late-chapter Acts word in the sixth. The test helper now verifies navigation, book and chapter explicitly and uses reduced motion. The isolated Acts replay passed, followed by all six new/cache cases passing together in 19.5 seconds. These cover bidirectional correction, focus return, full offline reload, the dedicated Acts variant, Revelation's withheld participle, Hebrew scope, definitions and catalog eviction.

Final checks:

| Check | Result |
| --- | --- |
| Unit and static tests | 571 passed |
| Asset and nine-translation manifest validation | Passed |
| Second independent import | All 399 artifacts and manifest reproduced byte for byte |
| New behavior and 14-index cache | 6 passed |
| Shell 92 → 93 upgrade | 11 passed, including all three viewport sizes and the old-tab cases |
| Translation, Ethiopian, RTL, variant and accessibility preservation | 26 passed |
| Browser startup JavaScript budget | Passed: 22 scripts, 290,674 decoded bytes against 290,914 |
| Frozen runtime hash inventory after regression | All 9,128 runtime files unchanged |

The publication manifest SHA-256 is `35a6193f72e605b852dd710b5569c89f5704b6cb2125bb2ef14fa35811f61d09`. Reproduce with `tools/import-word-study-extensions.js`, the same pinned CrossWire OSIS, Scrivener JSON and notice, ULT, UHB, UGNT and Berean arguments used in Shell 92, a fresh output directory, and mode `anchored-phrases`. No runtime asset is modified during the final regression runs.

The four final browser invocations reported 6, 11, 26 and 1 passing cases respectively, for 44 distinct passing cases. Each process exited normally with code 0, and the next run acquired the server port without manual cleanup. The startup measurement recorded zero new alignment requests before selection in the new-behavior case; the budget measurement recorded 21.6 ms for first-use Word Study network readiness. This verifies the Windows teardown correction across consecutive full browser lifecycles.

## Preview and targeted physical acceptance

Cloudflare successfully built runtime commit `093b792a78c4e84da8c476a3cb26f28ab8707138` at the [verified Shell 93 preview](https://ae00c2e9.god4-us.pages.dev/#companion). Read-only hosted HTTP verification returned 200 and byte-for-byte Git-blob matches for the homepage, service worker, both changed Word Study scripts and all 399 catalog/chapter files: 403 files matched. The preview homepage carries `X-Robots-Tag: noindex`. The [hosted verification record](shell-93-hosted-verification.json) records the exact checksums.

Hosted Chromium passed all three changed interactions at 320px in dark mode: 1 Thessalonians 5:3's woman/subject distinction, Acts 8:37's dedicated variant and grammatical *that*, and Revelation 7:6's numeral plus withheld participle. A hosted screenshot was inspected. These automated results do not substitute for physical TalkBack acceptance. PR #131 remains a draft; production is untouched.

The project owner confirmed these changed behaviors passed physical Android and TalkBack acceptance on November 29, 2026, using hosted runtime `093b792a78c4e84da8c476a3cb26f28ab8707138`:

1. **KJV 1 Thessalonians 5:3:** select *woman*, then the final *they*. The woman belongs to the participle; *they* belongs to the final escape verb. Tap that Greek verb and confirm *they shall escape* is highlighted. Check TalkBack, Close focus return and the same interaction after an offline reload.
2. **KJV Acts 8:37:** select the final *and* and then *that*. Both have grammatical correspondence, using the dedicated Textus Receptus verse. The Scripture wording must remain exact.
3. **KJV Revelation 7:6:** select *Aser* and the first *twelve*, then *sealed*. The name and numeral have gold native highlights. *Sealed* has no invented gold correspondence, and each supplied *were* retains its formatting and exclusion.

| Hosted acceptance check | Android touchscreen | Android TalkBack |
| --- | --- | --- |
| KJV 1 Thessalonians 5:3 — corrected Greek ownership | Pass | Pass |
| KJV Acts 8:37 — completed manuscript variant | Pass | Pass |
| KJV Revelation 7:6 — supported and unsupported correspondence | Pass | Pass |

These results were supplied by the project owner and were recorded at the start of Shell 94. The accepted physical tests were not repeated. No GOD4.us microphone test result is claimed.

## Remaining work

The new residual ledger contains 768 partially aligned NT verses and 3,151 eligible open occurrences. Its Shell 92 cohort accounts for every former partial or missing verse: 52 former partial verses and seven former missing verses became complete; all other members retain supported groups. Philemon 1:9 and Titus 1:1 still need independent grammatical adjudication. The ten repeated Revelation participles, cross-verse English clauses, differing inflections and the remaining long-tail NT words remain evidence tasks. OT coverage is still 7.39%, so exact local scopes, additional independently positioned gloss equivalences and passage-specific definitions remain priorities. All five rare priority forms recorded in Shell 92 remain open unless the inventory explicitly records a verified occurrence. Bible-wide completion is still outstanding.
