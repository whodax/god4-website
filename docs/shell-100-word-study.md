# Shell 100 KJV Word Study

Shell 100 extends the work across all 39 Old Testament books. The comparison baseline is the approved Shell 99 runtime at [d364792](https://github.com/whodax/god4-website/commit/d36479292499e08c58141fd6a94d0cdf18da4643). The project owner confirmed the Shell 99 Genesis 2:24 touchscreen and offline check, Matthew 5:47 TalkBack check, and Revelation 21:1 TalkBack check on December 1, 2026. [Shell 99 physical acceptance record](shell-99-kjv-adjudication.md#physical-acceptance)

## Verified corpus

| Measure | Shell 99 | Shell 100 | Change |
| --- | ---: | ---: | ---: |
| KJV literal alignments of 763,715 eligible occurrences | 330,461 | 343,663 | +13,202 |
| Old Testament literal alignments of 587,409 | 154,236 (26.26%) | 167,438 (28.50%) | +13,202 |
| New Testament literal alignments of 176,306 | 176,225 (99.95%) | 176,225 (99.95%) | 0 |
| KJV passage-specific lexical definitions | 17,829 | 19,796 | +1,967 |
| Explicit grammar explanations | 2,705 | 2,705 | 0 |
| Literal alignments within the 500 most frequent KJV forms | 264,458 | 273,362 | +8,904 |
| Lexical definitions within those forms | 16,514 | 18,370 | +1,856 |
| Completely aligned KJV books | 17 | 17 | 0 |
| Completely aligned KJV chapters | 205 | 205 | 0 |
| Excluded supplied occurrences | 27,054 | 27,054 | 0 |

The Old Testament gains cover 13,093 Hebrew and 109 Aramaic occurrences. The Pentateuch adds 3,543, the historical books add 4,435, poetry and wisdom add 1,680, and the prophets add 3,544. The 66-book inventory gives the totals and gain for each book, the results for all 1,189 chapters, and the occurrence counts for all 500 priority forms. [66-book inventory](shell-100-kjv-inventory.json), [scope evidence and exact coordinates](shell-100-kjv-ot-evidence.json)

The 27 New Testament books retain their accepted adjudication of the 508 original gaps. Of those, 427 have verified literal correspondences and 81 have implicit-rendering explanations with no individual gold owner. The ledger matches the accepted audit exactly with zero pending. All 104 published Greek chapter shards match the accepted SHA-256 values. [New Testament ledger](shell-99-kjv-nt-adjudication-status.json), [27-book review and source inventory](shell-99-kjv-nt-review.json)

## Alignment method and evidence

CrossWire identifies candidate KJV phrases in the marked English. Complete typography comparison, or an ordered match with immediate exact boundaries, projects those phrases into the installed Reader text. At least two positioned English sources must then agree on the whole phrase or its ordered lexical core. Strong’s identity narrows which native position can be considered. The positioned witnesses still have to establish the spelling, morphology, and native ownership independently. A repeated native identifier within the verse, competing scope, overlap with an accepted group, or supplied Reader wording excludes the proposal.

Whole phrases retain grammatical boundary words only when their proposed ownership is supported by the Hebrew or Aramaic morphology. For example, a finite ending can render the subject in Deuteronomy 18:1 *they shall eat*, and a possessive suffix can render *my* in Ruth 3:10 *my daughter*. Numbers 20:16 retains *cried* at the first Hebrew token and excludes *when* from that group. Psalm 105:1 retains *give thanks* together at one Hebrew token. The historic equivalence list is explicit and limited to forms verified in the donor text, such as *spake* and *spoke*, and *builded* and *built*. The engine rechecks the complete Reader native fingerprint and canonical English text before it exposes a new group.

The published set comprises 9,680 lexical-core groups covering 10,170 occurrences and 2,294 whole-scope groups covering 3,032 occurrences. The four-source method reproduced 56,330 comparisons against accepted ownership with zero disagreements after repeated-identifier and grammatical-boundary restrictions. The separate editorial set tested 28 positive Hebrew and Aramaic groups and seven exclusions across all four Old Testament sections. It checks exact English scope, morphology and native position, including examples that require unfoldingWord evidence. All 35 passed before the compilation wrote runtime data. The editorial set passed 28 of 28 positive checks and seven of seven exclusions. Its targeted examples support a precision measurement for those tested cases. [Editorial evaluation](shell-100-kjv-ot-evaluation.json), [compiler checksum manifest](shell-100-kjv-review-publication.json)

### Source provenance and licensing

| Foundation | Evidence used |
| --- | --- |
| STEP Bible TAHOT | Positioned Hebrew and Aramaic glosses and morphological features. Compatible feature notation is decoded before agreement. |
| Berean interlinear | Explicit English and ordered native positions, with compatible morphology required for each used group. |
| OpenBible.info ASV | Its full ordered morpheme surfaces, language and morphology must match the Reader. The computed ASV English projection requires an independently produced English alignment to corroborate it. |
| unfoldingWord ULT v92 and UHB v3.0.0 | ULT occurrence milestones are resolved against the complete UHB witness, including native form, order, identity and morphology. With one other positioned English source, this supports 869 published groups and 1,017 occurrences. |
| CrossWire KJV | The marked KJV text anchors English phrase scope and identifies candidate lexical identity. The other sources supply native position. |

STEP and the published ASV interlinear annotations carry CC BY 4.0. The ASV foundation incorporates MACULA Hebrew, Open Scriptures Hebrew Bible and Cherith glosses. STEP and UHB also incorporate work from the Open Scriptures Hebrew Bible. Independently positioned English evidence establishes translation agreement. These Hebrew foundations share ancestry and do not represent independently transcribed manuscripts. The Berean Bible publishers released their data to the public domain. The derived groups using unfoldingWord evidence carry CC BY-SA 4.0 and have their own marker in the published shards. [Distribution and attribution notice](../data/word-study/alignment/kjv-reviewed/NOTICE.md), [STEP revision](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c), [ASV revision and license](https://github.com/openbibleinfo/American-Standard-Version-Bible/tree/b6580247af63991b406f02f612f73deca85235ff), [Berean terms](https://berean.bible/terms.htm), [ULT and UHB pins](../tools/web-alignment-sources.json), [CrossWire and Scrivener source record](../data/word-study/alignment/kjv-scrivener/NOTICE.md)

Open Hebrew Bible provides a research lead under CC BY-NC 4.0. The Translator’s Hebrew Bible credits that source for the KJV word records and provides separately licensed thought-unit metadata. Those materials did not supply published scope. The computed KJV/YLT research data also remains outside the release. Its proposals require exact independent English and native evidence. [Open Hebrew Bible license](https://github.com/eliranwong/OpenHebrewBible#license), [Translator’s Hebrew Bible licensing](https://hebrewbible.dev/license/), [KJV/YLT project](https://github.com/kitcosby/bible-project)

## Contextual definitions and preservation

The audit counted 238 new lexical definitions on previously aligned words and 1,729 on newly aligned words. The Old Testament adds 1,924 and the New Testament adds 43. The contextual rules require a verified native owner, language and compatible part of speech, the precise word span, and a qualifying English frame or passage. These rules distinguish *visit* as holding wrongdoing to account, *bear* as carrying guilt or bearing testimony, *rise* as returning to life, and *set* as giving a direction or erecting an object. The English distinctions were checked against the installed historical Webster dictionary. The expression *sworn* uses the oath sense in Webster, with separate proof that the passage describes a promised commitment. At Psalm 105:1 the contextual definition identifies the thanksgiving and the call to tell what the LORD has done. General dictionary fallbacks remain separate from the passage-specific counts. [Contextual rules](../js/word-study/alignment.js), [historical dictionary provider](../js/word-study/dictionary-provider.js)

The exact audit preserved all 17,829 previously linked lexical definitions and all 2,705 previously linked grammar explanations. WEB, ASV, YLT, Darby, Webster, RV, Geneva and Douay-Rheims matched their accepted totals, book and chapter inventories, and priority-form results. The standalone Ethiopian Scripture inventory also matched. The accepted 33 WEB evaluation controls and seven rare-form correspondences retain their published source assets. A row-level comparison also preserved 5,102 previous groups across 4,050 verses in 858 scoped-review chapters. Reader Scripture text and source-language base witnesses remain the accepted assets. The published KJV groups use the existing alignment and reverse-highlighting paths. [Rare-form evidence](shell-95-word-study.md), [WEB evaluation cohort](shell-81-word-study.md)

## Reproduction

Use the pinned Shell 99 source packets described in its engineering report. Extract the accepted alignment implementation and the two catalog directories from the accepted runtime commit into a separate baseline directory. Supply the Shell 99 Greek baseline evidence and final OT source comparison to the compiler. The Shell 100 comparison reads the accepted catalog snapshot and writes research evidence to the requested output file.

~~~text
node tools/audit-kjv-ot-phrase-correspondence.js <STEP> <Berean TSV> <ASV USX directory> <CrossWire> <Scrivener> <Scrivener notice> <phrase evidence JSON> <Shell 99 catalog snapshot> <ULT v92> <UHB v3.0.0>
node tools/publish-kjv-scoped-review.js <Shell 99 Greek evidence> <Shell 99 OT evidence> <checksum JSON> --check <phrase evidence JSON>
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-100-corpus.js <full audit JSON> <phrase evidence JSON> --check
~~~

For the full audit, call the exported `run` from `tools/audit-word-study-corpus.js` with `definitionBaseline` set to the accepted `alignment.js` source, `definitionBaselineStage` set to 100, and `definitionBaselineCatalog` pointing to the same baseline directory with its `kjv-reviewed` and `kjv-catalog-route` subdirectories. The audit uses the actual Reader tokenization and alignment engines. The pinned four-source comparison reproduced evidence SHA-256 `2c2397aa5f85a992e6ac27076a1c946c3080136936713d6f93fc6c59e6ddbd3d`. [Shell 99 reproducibility and input pins](shell-99-kjv-adjudication.md#reproducibility), [ASV per-book pins](../tools/kjv-asv-source-sha256.json), [ULT v92 content pin](../tools/web-alignment-v92-source.json)

## Local verification

| Check | Result | Exit code |
| --- | --- | ---: |
| Full corpus, priorities, prior definitions and edition preservation | Passed | 0 |
| New Testament occurrence and evidence audit | All 508 dispositions match with zero pending | 0 |
| Pinned source replay | The same 11,974 groups and evidence SHA-256 | 0 |
| Scope publication reproduction | All 997 outputs and their SHA-256 checksums match | 0 |
| Routing, asset validation and inventory reproduction | Passed | 0 |
| Node unit suite | 590 passed | 0 |
| Cold Chrome benchmark | All 12 isolated measurements completed | 0 |
| Serial Word Study and installed-cache browser regression | 466 of 467 passed | 1 |
| Exact isolated replay of the remaining browser case | Two of two passed | 0 |

The focused browser run verified both new Reader interactions and the warmed Shell 99 upgrade. Its exact-assets test failed because it assumed the controller must change after Shell 99. The fixture now requires the accepted controller bytes to match and the changed alignment implementation to match its new pinned checksum. The original run exited 1 with three passing and one failing. The corrected Shell 99 asset fixture passed in the consolidated run.

The consolidated run’s first Shell 78 offline fixture reached the selection with the expected cache hashes, then reported exact alignment unavailable. A three-case replay recorded two passes and a failure at a different step, where the update button remained hidden past its existing five-second assertion. That replay exited 1. Three further traced runs with additional diagnostics passed the original cache, update, alignment source and gold assertions with exit 0. Two exact, traced replays after the serial suite also passed with exit 0. The original alignment failure did not recur in either traced series. Its cause remains unconfirmed. The browser test deadlines and runtime assets stayed fixed through those replays. The runtime freeze rechecked all 14,663 retained asset hashes without a mismatch.

## Loading and offline behavior

The existing packed catalog route grew by 94 decoded bytes, to 67,801 bytes. Shell 100 uses the Shell 100 service-worker cache name and keeps the existing 52 precache assets and 59-entry Word Study policy. The two route and review indexes remain separate from those 59 entries.

The homepage loaded 22 startup scripts totaling **290,674 decoded bytes**, under the 290,914-byte limit. Both benchmark profiles made zero alignment requests before selection. The isolated benchmark used three interleaved cold samples per build, the same Chrome viewport and the same five-second gold assertion. Its record also preserves the initial screening samples. For Exodus, Chrome used 120 ms latency and 800,000 bytes per second download throughput. [Benchmark samples](shell-100-kjv-benchmark.json), [benchmark runner](../tools/benchmark-shell-100-word-study.js), [Chrome DevTools network reference](https://developer.chrome.com/docs/devtools/network/reference/)

| Cold profile | Shell 99 requests and decoded alignment bytes | Shell 100 requests and decoded alignment bytes | Shell 99 / 100 median to gold |
| --- | ---: | ---: | ---: |
| 2 Corinthians 8:14, *now* | 10 / 185,068 | 10 / 185,162 | 189.6 / 189.5 ms |
| Exodus 7:1, *LORD*, constrained | 9 / 226,581 | 10 / 240,356 | 2,845.2 / 2,873.4 ms |

The additional Exodus request loads the reviewed chapter that now contributes OT correspondence at that location. The KJV route and data policy otherwise follow the accepted loading design. These observations are local Chrome timings from the stated profiles.

## Hosted verification

Cloudflare Pages built runtime [566244ff](https://github.com/whodax/god4-website/commit/566244ff4aebbca153157b6f3d6f0efd8e2a4cbb) from the existing feature branch. All 1,005 checked hosted files matched the Git blobs, including the route, review shards, Word Study scripts and worker. The preview homepage returned a noindex header. The checksum process exited 0. [Verified Cloudflare preview](https://f10572ec.god4-us.pages.dev/#companion), [Cloudflare Pages build check](https://github.com/whodax/god4-website/runs/142970962377), [hosted verification record](shell-100-hosted-verification.json)

Hosted Chromium passed all seven cases with one worker and exit 0. The cases covered the new Psalm 105:1 Hebrew scope, thanksgiving definition and offline reload, the new Ezra 5:8 Aramaic position and focus return, and retained behavior for implicit English, manuscript variants, adjacent-verse gold and the combined route.

## Targeted physical acceptance

The project owner confirmed both Shell 100 checks passed on December 1, 2026, on runtime 566244ff4aebbca153157b6f3d6f0efd8e2a4cbb. Psalm 105:1 passed on Android touchscreen, including the offline reload. Ezra 5:8 passed with Android TalkBack.

1. **Android touchscreen, Psalm 105:1.** On KJV, tap *give*. Verify one gold Hebrew token and the thanksgiving definition. Tap the Hebrew token and verify that *give* and *thanks* both highlight. Close Word Study, then reload offline with KJV retained and repeat using *thanks*.
2. **Android TalkBack, Ezra 5:8.** On KJV, activate *went*. Verify the gold token is announced as Aramaic token 5. Activate the original token to highlight *went*, then use Close Word Study and verify focus returns to *went*.

## Remaining coverage

The Old Testament has 419,971 eligible occurrences without verified literal alignment. Repeated native identities, wider clause-level rearrangement, many-to-many scope beyond the proven spans, and implicit renderings without individual owners remain open. The multi-identifier trial required agreement on each individual partition of contiguous Hebrew or Aramaic positions. It returned no additional publishable scopes. Most Catholic and Ethiopian passages continue to use their accepted edition behavior. Across KJV, 323,867 aligned occurrences still lack a passage-specific lexical definition.
