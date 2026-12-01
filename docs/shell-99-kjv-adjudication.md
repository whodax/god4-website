# Shell 99 KJV Word Study development record

Shell 99 builds on accepted runtime `5413e9aa01f80d93dc0cbd109abeba79159d5dd1`. The New Testament adjudication is complete under the documented evidence standard. KJV contextual definition work continues in both Testaments, and alignment development now concentrates on the Old Testament. [Shell 98 engineering report](shell-98-word-study.md)

## New Testament adjudication closeout

The independent review reconciled all **508 original occurrences** by verse and exact English offset. It verified 105 direct, 295 shared or grammatical, 25 alternate-witness and two adjacent-verse correspondences. It found no individual native owner for 81 supported implicit renderings. Those explanations leave gold inactive and remain in the literal denominator. There are **zero pending dispositions** under this methodology. Literal alignment is **176,225 of 176,306 (99.95%)**, and all 7,957 verses have at least one verified alignment. [Original gap cohort](shell-98-kjv-pending.json), [final occurrence ledger](shell-99-kjv-nt-adjudication-status.json), [27-book adjudication and source inventory](shell-99-kjv-nt-review.json)

The supplementary STEP TAGNT comparison checks the ordered Reader, Scrivener and next-verse positions independently of the original MACULA and Scrivener gate. It confirmed the ordered form and compatible morphology for 228 literal occurrences and supplied a unique corresponding surface for another 122. The final batch accounts for 208 of these ordered checks and 113 of the unique surfaces. The unique-surface checks rely on the other documented morphology evidence. The 77 without complete supplementary coverage retain their edition, local syntax or coordinated phrase evidence. The reviewed cases include the received-text naming clauses and participles, repeated conjunctions within lists, the single verb rendered by the eight English words about striking with palms in Matthew 26:67, and the adjacent conjunction at Acts 13:33. [Pinned TAGNT source](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c), [Scrivener transcription](https://byzantinetext.com/study/editions/scrivener/), [Matthew interlinear source](https://www.scripture4all.org/OnlineInterlinear/NTpdf/mat26.pdf)

The separate review of implicit syntax includes the unexpressed recipient in 2 Timothy 1:18, the interrogative expansion *of man* in Mark 4:41, the particle-free elapsed interval in Acts 5:7, and the additional emphasis in *both small and great* in Revelation 19:5. Positive verse alignments can still be studied while an implicit English occurrence remains unhighlighted. Parallel editions sometimes differ in spelling, parsing or verses, including the participle for standing in Matthew 24:15 and Mark 13:14. The ledger keeps the installed witness and its imported parsing separate from independent corroboration. [Mark 4 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/mar4.pdf), [Acts 5 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act5.pdf), [2 Timothy 1 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2ti1.pdf), [Revelation 19 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rev19.pdf)

## Old Testament acceleration

An additional 1,395 positioned Hebrew groups add **2,209 verified KJV occurrences in 36 books**. Old Testament coverage is now **154,236 of 587,409 (26.26%)**, leaving 433,173 eligible occurrences. The batch requires the ASV and STEP phrases to agree in place and wording, a forced ASV-to-KJV English position with matching enclosing boundaries, the complete ordered Berean native verse, and an exact positioned Berean English gloss with compatible owner morphology. All 104 previous New Testament chapter shards match byte for byte. Each previous Old Testament shard retains its existing witness, groups and notes. [Source preservation and per-book results](shell-99-kjv-ot-scope-review.json), [publication checksums](shell-99-kjv-review-publication.json), [Berean source and terms](https://berean.bible/terms.htm)

The 86 withheld pilot occurrences retain their recorded limitations. The Translator’s Hebrew Bible and Open Hebrew Bible remain useful research references, with the noncommercial KJV tag layer outside this publication. The public KJV and Young’s Literal alignment research repository provides candidate leads. Its alignment is computed, and its published gold-set evaluation does not establish the exact KJV scope required for direct import. [Translator’s Hebrew Bible attribution](https://hebrewbible.dev/license/), [KJV and YLT alignment research repository](https://github.com/kitcosby/bible-project)

For the expanded OT comparison, add `--berean <pinned-tsv>` to the ASV and STEP command below. The Berean SHA-256 is `aa2a9a0f004d015738cd1839c7c56c3be2549e0d4f4537090c2017268c223c60`. The publication check derives the 859 exact output files from this evidence. For NT, run the existing live Reader audit first and pass its report, the pinned STEP directory, an inventory output path, and the optional `--baseline-only` report as the four positional arguments to `tools/verify-kjv-nt-adjudication.js`. The baseline report identifies the 392 literal and 47 implicit additions in the final batch. Both NT tools exited 0 on the frozen runtime.

## Final local corpus and performance

The consolidated corpus has **330,461 verified KJV occurrences**, **17 complete books**, and **205 complete chapters**. The final pass added 545 passage-specific definitions, including 451 on previously aligned words. There are **17,829** lexical definitions overall. The audit matched the previous 17,284 lexical definitions and 2,705 grammar explanations exactly. The new constructions distinguish written authority and written records, dispatching a messenger, making a covenant, the narrative expression *came to pass*, inheriting a territory, a place set apart for worship, and healing. The definitions apply only when the selected KJV coordinates, published native owner, morphology and passage cues agree. [66-book corpus and definition inventory](shell-99-kjv-inventory.json)

Within the 500 most frequent word forms, coverage rose to **264,458 verified occurrences** and **16,514 contextual definitions**. The final pass added 1,843 verified priority occurrences and 527 priority definitions. The other eight Reader inventories and the standalone Ethiopian Scripture inventory match the accepted Shell 98 baseline exactly. [Priority and preservation inventory](shell-99-kjv-inventory.json)

Cold 2 Corinthians 8:14 retains **10 alignment requests and 185,068 decoded alignment bytes**, down from 20 requests and 304,423 bytes in Shell 98. The final constrained Exodus 7:1 median is **2,862.3 ms**, compared with 3,223.6 ms at the initial Shell 99 checkpoint. The previous consolidated sample measured 2,842.6 ms and its range overlaps the final sample. The routing index keeps the existing bit masks and catalog order, with a compact exact folder signature. Warm offline, delayed native and alignment loading, focus retention, and translation isolation are covered by regression. Startup stays at **290,674 decoded JavaScript bytes** over 22 scripts. [Final and preceding benchmark traces](shell-99-kjv-catalog-benchmark.json)

## Final local verification

The frozen runtime passed 218 serial browser cases across two runs, including all 63 original failures. The 191 core cases and 27 compact keyboard and reflow cases each exited 0. The Node suite passed 590 cases with exit 0. The corpus, asset, routing and publication checks also exited 0. All 14,525 frozen runtime hashes matched. Automated evidence covers the received-text alternate clause, exact adjacent verse, Hebrew and Aramaic ownership, an implicit rendering without gold, the three-source Hebrew addition, slow-route recovery, focus, the offline cache and the installed Shell 98 upgrade. [Browser reconciliation](shell-99-browser-reconciliation.json)

## Hosted verification

The immutable Cloudflare development preview serves runtime `d36479292499e08c58141fd6a94d0cdf18da4643`. The hosted checksum process matched all **867** Git blob responses and confirmed the homepage’s `noindex` header. The serial hosted browser run passed all **six** cases, including the new Hebrew correspondence, the implicit case, the alternate and adjacent Greek sources, warm offline replay, and recovery when the native Aramaic chapter arrives before the optional alignment script. Both processes exited 0. [Verified Cloudflare preview](https://e781a0d6.god4-us.pages.dev/#companion), [runtime commit](https://github.com/whodax/god4-website/commit/d36479292499e08c58141fd6a94d0cdf18da4643), [hosted verification record](shell-99-hosted-verification.json)

Run `node tools/verify-shell-99-preview.js <preview> <runtime-commit> <report-output>` to repeat the Git blob and preview header comparison. The verifier checks the homepage, service worker, Word Study scripts, route, source notice and all 859 review outputs.

## Physical acceptance

The project owner confirmed the three accepted Shell 98 interactions. The record covers the Exodus 7:1 touchscreen, the warmed 1 Corinthians 7:7 touchscreen and offline case, and the 2 Corinthians 6:11 TalkBack case. [Shell 98 physical acceptance record](shell-98-word-study.md#targeted-physical-acceptance)

Shell 99 acceptance is pending. Complete these checks on its verified development preview. [Shell 99 development preview](https://e781a0d6.god4-us.pages.dev/#companion)

1. **Android touchscreen and offline.** In KJV Genesis 2:24, open *man*. Confirm Hebrew token 4 is gold and the definition describes forming a new household. Tap that token and confirm *a man* highlights in the Reader. Close Word Study, then reopen the warmed passage offline and confirm the same result.
2. **Android TalkBack.** In KJV Matthew 5:47, open *brethren*. Confirm TalkBack identifies Greek token 5 as the Scrivener alternate clause. Select the token, activate **Close Word Study**, and confirm that focus returns to *brethren*.
3. **Android TalkBack.** In KJV Revelation 21:1, open *there*. Confirm the implicit-rendering explanation announces the understood English subject, with the Greek entries available and no gold highlighting for *there*. Close and confirm focus returns to *there*.

## Earlier consolidated checkpoint

The Reader corpus audit verified **328,252 KJV occurrences**. Since the first Shell 99 checkpoint it gained 392 Greek, 5,735 Hebrew and 24 Aramaic occurrences. Ezra gained 16 of the Aramaic occurrences and Daniel gained eight. The eligible denominator is 763,715, with 27,054 supplied words excluded. All 39 Old Testament books gained coverage, and the full-book and chapter inventory records every denominator, alignment count and definition count. [66-book and chapter inventory](shell-99-kjv-inventory.json), [publication checksums](shell-99-kjv-review-publication.json)

| Measure | Accepted Shell 98 | First Shell 99 checkpoint | Consolidated Shell 99 |
| --- | ---: | ---: | ---: |
| Verified KJV occurrences | 322,066 | 322,101 | 328,252 |
| NT verified of 176,306 eligible | 175,798 | 175,833 | 176,225 (99.95%) |
| OT verified of 587,409 eligible | 146,268 | 146,268 | 152,027 (25.88%) |
| Fully aligned books | 17 | 17 | 17 |
| Fully aligned chapters | 141 | 145 | 205 |
| Passage-specific lexical definitions | 16,209 | 16,390 | 17,284 |
| Grammar explanations for aligned occurrences | 2,593 | 2,597 | 2,705 |
| Verified occurrences within the 500 priority forms | 257,274 | 257,301 | 262,615 |
| Lexical definitions within the 500 priority forms | 15,031 | 15,204 | 15,987 |

The 894 lexical additions in this pass include 359 on previously aligned words and 535 on newly aligned words. The 500 priority forms account for 783 of the additions. The corpus audit matched all 16,390 lexical definitions and all 2,597 grammar explanations from the first checkpoint exactly. The eight other Reader editions had identical book and chapter metrics and priority results to the accepted Shell 98 inventory. The standalone Ethiopian Scripture inventory also matched in full. [Corpus and preservation evidence](shell-99-kjv-inventory.json)

The new lexical classifications distinguish the narrative expression *came to pass*, audible sound and an instruction to obey, someone’s judgment and physical sight, private speech and a spoken reply, agency and control, exclusion from a community, sanctuary courts, restraint from speaking, local worship sites, residents from another land, testimony, covenant blood and evening. The Reader checks the exact selected span, verified native owner, compatible morphology and a passage phrase or surrounding cue. Existing definitions retain precedence. Literal lexical meanings, explanations of aligned constructions and implicit English renderings are counted separately.

## Completed New Testament review

The 439 previously pending occurrences now have a reviewed Reader disposition. There are 392 new gold correspondences and 47 implicit-rendering explanations. Across the original 508 occurrences the ledger verifies 427 literal and 81 implicit outcomes. Each of the 81 remains in the eligible literal denominator. The audit recorded zero pending occurrences and zero fully unaligned New Testament verses. [Coordinate-level NT ledger](shell-99-kjv-nt-adjudication-status.json)

| Book | Direct | Shared or grammatical | Alternate | Adjacent | Implicit | Total reviewed in this pass |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Matthew | 10 | 80 | 3 | 0 | 1 | 94 |
| Mark | 27 | 60 | 3 | 0 | 7 | 97 |
| Luke | 24 | 54 | 0 | 0 | 10 | 88 |
| John | 7 | 30 | 2 | 0 | 8 | 47 |
| Acts | 8 | 29 | 1 | 2 | 13 | 53 |
| Revelation | 6 | 30 | 16 | 0 | 8 | 60 |
| **Total** | **82** | **283** | **25** | **2** | **47** | **439** |

The review compared KJV scope, ordered native text and grammatical roles in the installed Reader witness, parsed Scrivener and MACULA Greek SBLGNT. MACULA provides 5,461 forced local positions across 283 of the 284 ledger verses. Scrivener provides 5,937 forced positions and the edition-specific evidence where the SBLGNT differs. Scrivener *brethren* in Matthew 5:47 is token 5 in its own clause. In Acts 13:32 the words *how that* belong to the opening Greek conjunction at Scrivener Acts 13:33 token 1. John 13:6 restores separate owners for the recipient and the second occurrence of *Peter*. Acts 27:10 gives the opening *And* to the group that introduces Paul’s speech and reserves the later καί for *hurt and much damage*. The Reader only appends an alternate or adjacent token when the exact local witness and recorded English coordinates match. [Scrivener edition](https://byzantinetext.com/study/editions/scrivener/), [received-text collation](https://byzantinetext.com/wp-content/uploads/2022/04/collation-scrivener-rp-2018.pdf), [MACULA Greek revision](https://github.com/Clear-Bible/macula-greek/tree/8423afe47b9e8f24b7772e808af45c7159a6fe7e)

## Old Testament production scope

The full 39-book source comparison starts with the exact native order, language, morphology and independently positioned STEP English phrase. It publishes when an exact CrossWire KJV tag boundary corroborates the positioned ASV and STEP evidence, or when accepted native hosts on both sides corroborate a forced ASV English mapping or a unique adjoining English frame. The CrossWire comparison tolerates spelling differences only through forced ordered matching with enclosing neighbors. Shared morphology establishes native identity and position. The independently contributed English scopes establish correspondence. Supplied words, duplicated or ambiguous positions, alternate verse boundaries and conflicts with accepted owners are excluded from this publication. [ASV source and license](https://github.com/openbibleinfo/American-Standard-Version-Bible#license-interlinear-alignment), [STEP revision](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c), [Reader source notice](../data/word-study/alignment/kjv-reviewed/NOTICE.md)

All 480 original shortlisted occurrences have a recorded disposition. The publication includes 394 of them. An exact KJV tag boundary supports 18, forced ASV order and native anchors support 375, and a unique local English frame and native anchors support one. The remaining 86 lack exact KJV English boundary evidence despite the ASV and STEP candidate agreement. The record also identifies the three strongest conflicts between the source comparison and accepted positions at Genesis 3:7, Exodus 24:5 and Joshua 24:1. They remain outside this publication. The OT corpus retains 435,382 eligible occurrences without verified alignment. [Shortlist dispositions and per-book publication totals](shell-99-kjv-ot-scope-review.json)

## Catalog interaction benchmark

The same local Chrome instance ran three cold samples of each build in interleaved order, with a fresh context, the same 320px viewport, and the service worker blocked. A DOM observer measured from the activating key event to visible native tokens and gold. CDP applied 120 ms simulated latency and 800,000 bytes per second to the Exodus profile. The decoded bytes in the table cover alignment catalogs and shards. The benchmark file also records the lazy script and native data requests. [Benchmark samples and runtime hashes](shell-99-kjv-catalog-benchmark.json)

| Cold selection | Build | Alignment requests | Decoded alignment bytes | Median selection to gold |
| --- | --- | ---: | ---: | ---: |
| 2 Corinthians 8:14 *now* | Shell 98 | 20 | 304,423 | 243.7 ms |
| 2 Corinthians 8:14 *now* | First Shell 99 checkpoint | 10 | 223,143 | 187.5 ms |
| 2 Corinthians 8:14 *now* | Consolidated Shell 99 | 10 | 185,086 | 177.2 ms |
| Exodus 7:1 *LORD*, constrained | Shell 98 | 19 | 345,936 | 3,509.5 ms |
| Exodus 7:1 *LORD*, constrained | First Shell 99 checkpoint | 9 | 264,656 | 3,214.4 ms |
| Exodus 7:1 *LORD*, constrained | Consolidated Shell 99 | 9 | 226,599 | 2,842.6 ms |

The earlier slowdown was measured in separate runs by polling for the assertion. The matched DOM samples still overlap on the fast local profile and do not establish a consistent latency difference there. The constrained records show a concrete bottleneck. The first Shell 99 route starts after the native chapter returns, then the required chapters start one at a time. In the consolidated trace, the route overlaps the native load and the three routed chapters start together within 0.4 ms. The two-character routing encoding reduces the route to 67,725 decoded bytes, including the new scope layer. The two lazy scripts add 58,870 decoded bytes over Shell 98. Across the complete measured Word Study path, each profile still transfers 60,467 fewer decoded bytes than Shell 98. The generator compares the route with all 12 published catalogs and the individual indexes remain available for recovery. The post-correction benchmark exited 0. [Request timing and raw ranges](shell-99-kjv-catalog-benchmark.json)

The native-language panel can display before the optional alignment script finishes. The controller resumes only for the current selection and keeps an actively inspected native token in place. The service worker keeps the routing index and review index outside the existing 59-entry data budget, retains previously downloaded chapter data, and installs the Shell 99 static assets into a distinct cache. Hosted performance and physical acceptance remain outside this local verification.

## Consolidated reproduction and verification

Regenerate the NT comparison with `tools/audit-kjv-nt-adjudication.js` and the pinned inputs described in the checkpoint below. Use `--baseline-only` for the pre-publication evidence file, then run the same audit without that flag to verify the resolved Reader status. That final residual audit exited 0 with 284 verses and zero pending.

Pass all 39 files in the pinned ASV `usx-original-aligned` directory to `tools/audit-kjv-asv-ot-pilot.js` after the STEP directory and evidence output path. Follow the file list with `--kjv-source` and the CrossWire OSIS, Scrivener JSON, and Scrivener source notice. The pinned ZIP SHA-256 is `67d267ffb9613427db23330da930835a91b6aa1bfb5bd38f05086ee762987eda`. The file-level pins are in [the ASV source manifest](../tools/kjv-asv-source-sha256.json). The complete source comparison exited 0.

Run `node tools/publish-kjv-scoped-review.js <nt-baseline-evidence> <ot-evidence> <report-output> --check` and `node tools/build-kjv-catalog-route.js --check` to verify the 807 generated review files and combined routing index without changing runtime assets. Both commands exited 0. The complete corpus audit with the first Shell 99 runtime as its definition baseline also exited 0. [Publication checksums](shell-99-kjv-review-publication.json), [audited definitions, coverage and Reader preservation](shell-99-kjv-inventory.json)

The first focused browser run exited 1 with 16 of 17 passing. A diagnostic replay reached the correct Genesis 1:6 selection, fetched the reviewed shard and resolved the correct native set. The same-verse review object lacked its required `available` status, so the panel rejected the result before it rendered any native controls. The correction returns the same status contract as alternate and adjacent results. The original five-second assertion then passed for Hebrew in Genesis 1:6 and Aramaic in Daniel 2:25, including reverse scope and focus. The first installed Shell 98 fixture run used obsolete asset pins and failed at the old worker’s route line wrapping. All ten migration and recovery interactions passed. The exact asset and worker compatibility case passed in isolation after the fixture correction, with exit 0.

A separate browser replay verified the newly reviewed Hebrew scope in Genesis 1:6 and the implicit English subject marker in Revelation 21:1 on the installed worker, both online and after offline reload. It checked the exact gold and reverse English scope, the definition with no gold for the implicit rendering, focus return, and the two reviewed shards in Cache Storage. The replay exited 0. Static asset validation exited 0, covering 22 script syntax checks, the service worker, three manifest icons and the generated metadata for nine translations. The startup browser measured 22 scripts and **290,674 decoded bytes**, against the 290,914-byte budget.

The complete Node unit suite exited 0 with 590 passing. A broad browser attempt on port 4174 was interrupted with exit 1 after the authentication fixture exposed its fixed allowed origin on port 4173. The broader run used the repository’s standard port. The empty-verse matrix failed because the browser could not resolve Google Fonts and the local static server had no default favicon. The focused fixture now supplies both resources in the browser context and retains the empty-verse and console assertions. All 20 cases passed on replay, with exit 0.

The broad run on port 4173 exited 1 with 611 of 674 passing. Runtime hashes matched for all 14,473 files after that run. Aside from the empty-verse fixture, older tests still expected individual catalog index requests, legacy dictionary results even when modern sources were present, or the absence of alignments already in the accepted corpus. Their fixtures now check the combined route, exercise the actual legacy fallback, or assert the accepted owner and exact reverse scope. The compact-panel keyboard matrix isolates the unavailable-alignment layout it is intended to exercise. A 47-case replay with those layout and source corrections had 45 passing. The Genesis replay exposed a test assumption about how the panel splits a phrase into controls, and a Douay-Rheims viewport case reached its overall test deadline. The Genesis assertion now checks the actual Reader word controls in the full reverse scope.

The broad traces also showed a runtime issue on cold KJV selections. When the combined route exceeded its one-second deadline, the runtime aborted it and started all 12 legacy index requests at once. That request burst competed with the base chapter and manuscript-witness requests. Holding the combined response for 1.25 seconds reproduced the 12 requests in isolation, with exit 1. The route now uses the established JSON deadline and the individual indexes are requested only when the corresponding lookup needs the fallback. The controlled replay keeps the same gold assertion deadline. The direct missing-route case still verifies recovery through the old index.

After the routing correction, the focused browser regression passed 76 of 77 and exited 1. The remaining fixture fetched the intercepted route through a second connection before applying its delay. That fetch took 2.37 seconds in the trace, so the test exceeded the established runtime deadline and correctly entered fallback. The fixture now serves the exact frozen bytes after the intended 1.25-second delay. Three isolated repeats passed with exit 0, with gold, contextual meaning and focus return, and without individual legacy index requests. The original failing browser cases passed in the corrected fixture or an isolated replay. The final online and offline review replay also exited 0.

The final frozen runtime passed all 590 Node unit cases with exit 0. The corpus audit reproduced the complete inventory, all accepted definition comparisons and all other edition results exactly, with exit 0. The final NT ledger, the 807 review outputs, and the routing and asset checks all reproduced with exit 0. All 14,473 runtime hashes matched the final freeze after verification.

## First Shell 99 checkpoint history

The following records describe the earlier checkpoint and preserve its measurements and open questions at that time.

### New Testament evidence and Reader behavior

The [occurrence ledger](shell-99-kjv-nt-adjudication-status.json) retains all 508 original English coordinates in 284 verses. It records 23 direct correspondences, 12 shared or grammatical correspondences, and 34 established implicit renderings. Another 439 still await adjudication. The 473 occurrences still without a literal alignment include the 34 established implicit renderings.

The corpus audit rebuilt the exact Reader witnesses and accepted groups for each residual verse before collecting independent evidence. The separate evidence pass compared the order of accented and unaccented Greek forms using the same surface normalization as the Berean reviewer. A position enters the comparison when its surface and morphology match and the edge is forced across every maximum ordered match. The source inputs were the pinned Scrivener 1894 transcription and MACULA SBLGNT word-level syntax and morphology. MACULA covers 283 of the 284 remaining verses. Its SBLGNT source leaves out Matthew 23:14, which still needs edition-specific evidence. The evidence file contains 5,461 forced MACULA positions and 5,777 forced Scrivener positions. These numbers count usable positions in the review material. The 69 reviewed outcomes above count finalized English occurrences. [Scrivener source notice](../data/word-study/alignment/kjv-scrivener/NOTICE.md), [MACULA Greek revision](https://github.com/Clear-Bible/macula-greek/tree/8423afe47b9e8f24b7772e808af45c7159a6fe7e), [SBLGNT source](https://github.com/Faithlife/SBLGNT)

The Greek superlative and comparative review covers amount, number, degree and the KJV expression “a greater than.” For Matthew 6:25, the English *more* belongs to Greek token 24, πλεῖον. For John 16:25, both words in *no more* correspond to Greek token 10, οὐκέτι. In John 15:4, *no more* shares tokens 22 and 23, while *can* repeats the preceding idea of being able to bear fruit. In 1 Corinthians 6:5, *there is* shares token 7 with the established *Is it* group. The English word *that* introduces the second part of that question and has its own implicit-rendering explanation. [Matthew 6 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/mat6.pdf), [John 15 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/joh15.pdf), [John 16 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/joh16.pdf), [1 Corinthians 6 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co6.pdf)

The implicit-rendering explanations distinguish coordinated English clauses from Greek dependent clauses, the understood speaker or recipient, the opening contrast in Philemon, and the connectors in the KJV wording of 153 fish. They require the exact KJV text, selected span and ordered local Greek witness. Each renders with its own source label and leaves gold highlighting inactive for that English selection. The original-language entries remain available for the verse. [2 Timothy 1 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2ti1.pdf), [Philemon interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/phm1.pdf), [Hebrews 9 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/heb9.pdf), [John 21 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/joh21.pdf)

All residual occurrences in 1 Corinthians, 2 Timothy, Philemon and Hebrews now have a reviewed disposition. Their implicit occurrences remain in the established literal denominator. The open review is concentrated in Matthew, Mark, Luke, John, Acts and Revelation.

| Book | Occurrences awaiting adjudication |
| --- | ---: |
| Matthew | 94 |
| Mark | 97 |
| Luke | 88 |
| John | 47 |
| Acts | 53 |
| Revelation | 60 |

### Corpus and contextual definitions

| Measure | Shell 98 | Local development batch |
| --- | ---: | ---: |
| Verified KJV alignment occurrences | 322,066 | 322,101 |
| Verified New Testament occurrences of 176,306 | 175,798 | 175,833 |
| Verified Old Testament occurrences of 587,409 | 146,268 | 146,268 |
| Fully aligned books | 17 | 17 |
| Fully aligned chapters | 141 | 145 |
| Lexical contextual definitions | 16,209 | 16,390 |
| Explicit grammar explanations | 2,593 | 2,597 |
| Verified occurrences within the 500 priority forms | 257,274 | 257,301 |
| Lexical contextual definitions within the 500 priority forms | 15,031 | 15,204 |

Matthew 6 and 20 and John 16 and 17 reach full literal coverage. The 17 fully aligned books are Romans, 2 Corinthians, Galatians, Ephesians, Philippians, Colossians, 1 and 2 Thessalonians, 1 Timothy, Titus, James, 1 and 2 Peter, 1, 2 and 3 John, and Jude. The 35 verified alignment additions are Greek. The corpus retains the 763,715 eligible occurrences, including 176,306 in the New Testament, and all 27,054 supplied-word exclusions.

Reusable contextual constructions account for **150 definitions on previously aligned words**. There are **31 lexical definitions on newly aligned words** and four new grammar explanations for the existential clause and the negative comparison. The constructions distinguish ancestral and literal senses of *fathers*, the royal death formula *slept with his fathers*, temporal uses of *day*, sacrificial expressions, and the uses of *flesh* in marriage and in the promise of the Spirit. They require the selected English span, an established native owner, compatible morphology, and a qualifying phrase in the passage. Earlier definitions keep precedence. [Shell 98 contextual definition evidence](shell-98-word-study.md)

The full corpus audit against the Shell 98 runtime matched all 16,209 accepted KJV lexical definitions and all 2,593 accepted KJV grammar explanations exactly. Book and chapter inventories and priority-language results for the other eight Reader translations matched Shell 98, as did the standalone Ethiopian Scripture inventory.

### Old Testament source comparison

The pilot compares the original-order ASV USX source with STEP TAHOT. The first pass projects ASV morphemes to the existing Hebrew or Aramaic host using the complete, ordered Reader verse. It compares written surface forms, language and morphology. The assimilated article is allowed only where the Reader already represents it in an article-bearing preposition. Source-boundary variants, editorial words, multi-host scopes and ambiguous KJV matches are withheld. A second pass looks for the same positioned STEP phrase and the same unique KJV words outside supplied markup. [ASV publisher revision](https://github.com/openbibleinfo/American-Standard-Version-Bible/tree/b6580247af63991b406f02f612f73deca85235ff/usx-original-aligned), [STEP TAHOT revision](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c)

| Pilot book | Source verses used | Exact native verse | Accepted scopes confirmed | Conflicting scopes | Candidate words | Candidate words with an accepted anchor on both sides |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Genesis | 1,500 | 1,485 | 2,419 | 19 | 1,486 Hebrew | 415 Hebrew |
| Ruth | 85 | 76 | 85 | 2 | 98 Hebrew | 24 Hebrew |
| Daniel | 291 | 238 | 259 | 3 | 111 Hebrew and 17 Aramaic | 38 Hebrew and 3 Aramaic |

The stricter test also screens out repeated native lemma identifiers. It retained 1,117 accepted comparisons and one disagreement at Genesis 3:7. There, the source comparison places *and they knew* with the third-person plural verb וַיֵּדְעוּ. The accepted catalog links *and they* to the later independent pronoun הֵם in the clause about being naked. This reveals a clause-scope issue even with a shared text and flanking anchors. The pilot produced 480 shortlisted words and 1,712 initial candidates. All remain outside the runtime pending exact KJV scope review. [Genesis 3 original-order alignment](https://github.com/openbibleinfo/American-Standard-Version-Bible/blob/b6580247af63991b406f02f612f73deca85235ff/usx-original-aligned/01-GEN.usx)

The ASV source documents complete coverage of that edition, morpheme-level native positions and explicit language tags. It also documents that its English correspondence was generated by AI and that its original morphology uses sources already used in the Reader. The pilot treats the ASV English binding as a separate proposal and STEP phrase agreement as corroboration. The English ASV is public domain and the distributed alignment layer carries CC BY 4.0 attribution obligations. Open Hebrew Bible offers a KJV-to-BHS research lead under CC BY-NC 4.0, with Strong’s-based KJV tags. The Translator’s Hebrew Bible publishes MIT-licensed thought-unit metadata separately from the KJV word-tag layer it obtains through Open Hebrew Bible. The external OT inputs remain in the local research workspace. [ASV source and license](https://github.com/openbibleinfo/American-Standard-Version-Bible#license-interlinear-alignment), [Open Hebrew Bible license](https://github.com/eliranwong/OpenHebrewBible#license), [Translator’s Hebrew Bible provenance](https://hebrewbible.dev/license/)

### Catalog loading, offline behavior and measurements

KJV now requests one generated catalog route on eligible selection. The route preserves membership and application order for 11 existing KJV indexes. The original chapter and witness shards retain their exact payloads. For the replaced indexes, the routing data falls from 187,062 to 105,782 decoded bytes and from 49,774 to 29,645 bytes when gzipped individually. The original indexes remain available on route failure. The service worker retains the route separately from the existing 59-entry limit, so the route consumes no existing chapter slot.

Cold browser runs of *now* in 2 Corinthians 8:14 used seven indexes and three shards, totaling 223,143 decoded alignment bytes. Shell 98 recorded 17 indexes and three shards, totaling 304,423 bytes in the same interaction. Three samples reached gold in 505.3, 525.2 and 530.7 ms, versus 451.1–474.0 ms in the accepted Shell 98 local runs. These samples demonstrate a request and byte reduction. Any selection-latency improvement remains unverified. The new explanations and routing code add 43,827 decoded bytes to the two lazy Word Study scripts. Including those scripts, the measured request paths reduce the decoded payload by 37,453 bytes. The new route, adjacent Greek token, reverse highlight and focus return passed after reloading offline. A simulated missing route recovered through the individual indexes. [Shell 98 performance measurements](shell-98-word-study.md#automated-and-hosted-verification)

The homepage loaded 22 scripts totaling **290,674 decoded startup JavaScript bytes**, below the 290,914-byte budget. The browser recorded zero alignment data requests before selection. The development candidate uses the Shell 98 cache name for local testing. Installed-cache migration and hosted verification belong to the consolidated Shell 99 build.

### Automated verification

| Run | Result | Process exit code |
| --- | --- | ---: |
| Residual evidence and status audit | All 508 baseline coordinates reconciled with the Reader. | 0 |
| Full corpus and accepted-definition comparison | Nine Reader translations and the Ethiopian Scripture inventory checked. | 0 |
| ASV and STEP pilot | Genesis, Ruth and Daniel source checks completed. | 0 |
| Node unit suite | 590 passed, zero skipped. | 0 |
| Asset validation and routing build check | Passed. | 0 |
| Initial combined browser run with the unit suite active | 11 passed. The throttled Exodus 7:1 cold gold assertion expired. | 1 |
| Isolated Exodus 7:1 browser replay with traces | Three of three passed, using the original five-second assertion. | 0 |
| Serial focused browser suite with traces | 12 passed, including the throttled Exodus case. | 0 |

The failed Exodus capture shows the correct KJV verse and English selection with a dictionary result while the exact-alignment status still reported unavailable. The failing run did not retain a network trace. The isolated replays reached cold gold in 3,448.2–3,529.0 ms. The serial rerun reached it in 3,608.3 ms. Successful traces show the native chapter, combined index and scope-expansion shard completing. The cause of the initial timeout remains unconfirmed. The early catalog test initially activated *want* while expecting the established adjacent owner for *now*. The shared-adverb test initially expected one English panel control. The corrected fixtures verify the intended selected occurrence and both highlighted English controls. The runtime and assertion deadlines were identical during the Exodus replays.

### Reproducibility

`tools/audit-kjv-nt-adjudication.js` takes the pinned CrossWire KJV OSIS file, Scrivener JSON and notice, MACULA SBLGNT TSV, a local evidence filename and an optional compact status filename. The MACULA TSV is pinned to SHA-256 `7f71504fdee8659bdd9f85342e4103d645864c2851b8205915bb298f0c004cc5`. The full review packets can be regenerated from those inputs. The compact status ledger records only Reader coordinates and editorial dispositions.

`tools/audit-kjv-asv-ot-pilot.js` takes the pinned STEP directory, a local report filename and the three ASV source files. The exact file digests are declared in that tool. Daniel includes separate Hebrew and Aramaic position checks. The two audit tools leave Reader runtime files intact.

`node tools/build-kjv-catalog-route.js --check` compares the generated route with a fresh build from the 11 existing KJV indexes. The retained individual indexes provide the recovery path when the combined route fails or is absent in an older offline cache.
