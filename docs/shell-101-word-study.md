# Shell 101 KJV Word Study

The baseline is the accepted [Shell 100 runtime](https://github.com/whodax/god4-website/commit/566244ff4aebbca153157b6f3d6f0efd8e2a4cbb). The project owner confirmed the Psalm 105:1 Android touchscreen and offline check and the Ezra 5:8 TalkBack check on December 1, 2026. Both results are recorded in the engineering report and in draft PR #131. [Shell 100 physical acceptance](shell-100-word-study.md#targeted-physical-acceptance), [draft PR #131](https://github.com/whodax/god4-website/pull/131)

## Corpus results

Shell 101 adds **40,107 verified Old Testament occurrences** across all 39 books, including 39,720 Hebrew and 387 Aramaic occurrences. Old Testament literal coverage rises from 167,438 to **207,545 of 587,409 (35.33%)**. The KJV total is **383,770 of 763,715** eligible occurrences. The supplied-word exclusions remain at 27,054. Complete literal alignment is recorded for 17 KJV books and 205 chapters. Old Testament verses with an alignment rose from 21,940 to 22,382, and fully aligned Old Testament verses rose from 171 to 225. [66-book inventory](shell-101-kjv-inventory.json), [exact position evidence](shell-101-kjv-ot-evidence.json)

The 27 New Testament books remain fully adjudicated under the accepted method. Of 176,306 eligible occurrences, 176,225 have literal correspondences and 81 retain an implicit-rendering explanation without a gold owner. The replay found zero pending. All 104 Greek review shards matched Shell 100. [New Testament ledger](shell-99-kjv-nt-adjudication-status.json), [New Testament book and source inventory](shell-99-kjv-nt-review.json)

## Alignment development

Shell 94 used independently positioned ULT or Berean English to confirm complete KJV tags and expanded the decoding of native stems, affixes, number and construct state. At the time, only 43,401 Old Testament occurrences were aligned. Much of that recovery was still available at the easiest stable coordinates. Shell 100 started with more than three times as many accepted alignments and screened for two local donor renderings, withholding every verse-level repeated identity. Shell 101 extends those methods with local English sequence windows, manual Berean alignment, independently corroborated grammatical constructions and exact positional anchors. [Shell 94 morphology research](shell-94-word-study.md#hebrew-and-aramaic-position-evidence), [Shell 100 scope methodology](shell-100-word-study.md#alignment-method-and-evidence)

| Verified method | Added occurrences |
| --- | ---: |
| Exact English sequence with matched scope and position evidence | 22,291 |
| Exact tagged lexical scope with an independently positioned donor | 6,488 |
| Repeated native identity resolved by compatible ordered context | 1,482 |
| Shared grammar attached to an already verified owner | 6,670 |
| Explicit article, possessive suffix or preposition with a verified head | 1,654 |
| Construct noun with an independently verified adjacent complement | 3 |
| Complete shared compound scope | 19 |
| Historical equivalent with two supporting donor families and compatible native form | 1,478 |
| Individually positioned negative particle | 1 |
| Exact phrase with corroborated position despite a missing tag | 21 |
| **Total** | **40,107** |

The additions span 10,459 Pentateuch, 13,447 historical, 5,244 poetry and wisdom, and 10,957 prophetic occurrences. The initial positioned sequence accepted 38,949 occurrences. A second pass used newly available neighboring groups to constrain source positions and added 1,137. The second pass required either two English donor families or an explicit bound morpheme or construct. The fallback with missing English tags added 21. It requires at least two independently positioned donor families, including a human alignment, and verified neighboring ownership on both sides. Repeated candidates require a single additional anchored interpretation from the permitted evidence. Competing scopes and collisions with accepted positions are withheld. The compiler verifies exact English offsets and the installed spelling, language, lexical identity and morphology before applying a new group.

The method recognizes genuine multi-token correspondences. The English ordinal *sixteenth* in 1 Chronicles 24:14 selects the Hebrew words for six and ten. Its English article remains outside the group. *Chronicles* in 1 Kings 15:31 selects the construct expression literally meaning “words of the days.” In Ezra 7:12 the first *of* in *king of kings* uses the Aramaic construct noun for the first *king*, while the plural *kings* retains its own position. These cases preserve reverse highlighting and the existing accepted owners.

Two Old Testament translations are recorded as implicit. The emphatic *O* in Psalm 105:1 belongs to the English summons, and *when* in Numbers 20:16 frames the crying as the occasion on which God heard. The literal denominator still includes these positions. The Reader displays the explanations without a gold owner. [Exact implicit notes](shell-101-kjv-ot-implicit.json)

The editorial comparison passed all 41 positive scopes and seven exclusions using the installed passage, native form and grammar, and the positioned witnesses. It spans ordinary, repeated, attached, historical, untagged and compound uses. The initial source comparison agreed with 97,746 accepted spans and recorded 247 discrepancies. The compiler withholds new proposals when their English or native positions intersect those discrepancies. The 48 editorial checks measure observed precision in the targeted cases. [Linguistic evaluation](shell-101-kjv-ot-evaluation.json), [publication checksums](shell-101-kjv-review-publication.json)

## Sources and limitations

The compiler uses the pinned STEP TAHOT, Berean interlinear, OpenBible.info ASV and unfoldingWord ULT/UHB sources from Shell 100. It adds the pinned Clear.Bible WLCM–BSB manual position annotations by BiblioNexus. The manually aligned BSB text and the Berean interlinear share an English translation, and the method treats them as one English evidence family when it needs translation independence. The independently positioned groups reuse related Westminster and Open Scriptures traditions for the native text. The ASV is a computed English alignment. It requires corroboration from exact KJV lexical scope and accepted local anchors, or from independently positioned English evidence. [Distribution notice](../data/word-study/alignment/kjv-reviewed/NOTICE.md), [Clear.Bible source](https://github.com/Clear-Bible/Alignments), [Clear.Bible pins](../tools/clear-bible-shell80-sources.json), [ASV publishing and source credits](https://www.openbible.info/labs/asv-interlinear/), [Open Scriptures Hebrew morphology](https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html)

STEP, ASV and Clear.Bible alignment evidence is credited under CC BY 4.0. The Berean data is public domain. Reviewed groups that use unfoldingWord are marked for CC BY-SA 4.0 attribution. The exact published spans contain the installed Reader text and positions. The Open Hebrew Bible source remained excluded from publication because its KJV alignment layer is noncommercial and Strong’s-based. The KJV/YLT bridge and BibleWordBridge are useful research leads, but their computed links and shared inputs were insufficient as independent publication evidence. The Masoretic English Tanakh is public-domain English derived from Berean. Its verse translation supplies no independently positioned word evidence for this pass. [Open Hebrew Bible license](https://hebrewbible.dev/license/), [KJV/YLT project](https://github.com/kitcosby/bible-project), [BibleWordBridge provenance](https://www.biblewordbridge.com/about), [Masoretic English Tanakh preface](https://ebible.org/pdf/engmet/engmet_all.pdf#page=4)

The remaining **379,864** Old Testament eligibility positions include correspondences that need a wider syntactic unit, unresolved repeated positions, and English wording without an independently supported scope. The 50,000-occurrence objective was pursued through three source passes, a manual alignment foundation, historical equivalents, compound groups and direct morphology. A further expansion would need evidence that can distinguish more competing clause-level scopes and support broader historical lexical contrasts. The compiler withholds proposed overlaps and the residual glossary excludes unreliable changes such as treating *came* and *went* as interchangeable.

## Contextual definitions

The audit verified **5,008 new lexical definitions**, raising the corpus total from **19,796 to 24,804**. Of the additions, **2,862** apply to previously aligned occurrences and **2,146** to newly aligned occurrences. The Old Testament gains 4,472 and the New Testament gains 536. The 500 most frequent KJV forms now account for 304,981 aligned occurrences and 23,208 linked lexical definitions, gains of 31,619 and 4,838. All 2,705 earlier grammar explanations were preserved and 1,123 new grammar explanations remain separately counted. The lexical classification applies after the accepted definitions. It checks the exact Reader selection and an authoritative native owner with compatible morphology. Reusable frames distinguish direct speech, royal and parental roles, words indicating a named destination or quoted listener, ritual service, kinds of family relationship, time and measurable duration, physical locations, and figures of speech. The quantifier classifier also requires an independently aligned noun head, so its wording can name the group or object actually quantified in the passage.

The Webster senses for *without*, *vail*, *corn*, *morrow*, *host*, *sword* and other period English forms inform review. The glossary maps historical renderings by native morphology and reserves frame conditions for words with multiple modern senses. At Genesis 25:30, for example, *said* on its verified Hebrew owner explains that Esau spoke to Jacob. At Jeremiah 27:11, *saith* renders the native construct noun marking a declaration attributed to the LORD. The 10,000-definition objective was pursued by first ranking aligned occurrences without contextual senses, then building reusable construction and scope classifiers for high-frequency forms. Remaining cases include ambiguous referents, speech without a confirmed role, and words whose surrounding structure has yet to support a specific meaning. Across KJV, 358,966 aligned occurrences still need a passage-specific lexical definition. The corpus inventory records separate lexical definitions and grammar counts. Implicit notes and general dictionary results are accounted for separately. [Context rules](../js/word-study/alignment.js), [historical correspondence table](../tools/word-study-kjv-ot-glosses.js), [Webster dictionary provider](../js/word-study/dictionary-provider.js)

## Reproduction and preservation

The compiler reads the accepted Shell 100 checksums and writes 1,034 publication outputs for Shell 101. Preserve the accepted alignment source and catalog folders from Shell 100 in a separate baseline directory. Use the pinned STEP directory, Berean TSV, ASV per-book USX, CrossWire OSIS, Scrivener JSON and notice, Clear.Bible files, ULT v92 and UHB v3.0.0. The audit takes those inputs in that order. The four canonical Old Testament sections can be selected with pentateuch, history, wisdom or prophets. Use all for release evidence.

~~~text
node tools/audit-kjv-ot-sequence.js <pinned inputs> <initial evidence> all <Shell 100 catalog snapshot>
node tools/publish-kjv-ot-sequence.js <Shell 100 snapshot> <initial evidence> <first-pass manifest> --snapshot <fresh snapshot>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <anchored recheck> all <first-pass snapshot>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <independent phrase evidence> all <Shell 100 snapshot> --direct-agreement
node tools/merge-kjv-ot-sequence-evidence.js <initial evidence> <anchored recheck> <consolidated evidence> <independent phrase evidence>
node tools/publish-kjv-ot-sequence.js <Shell 100 snapshot> <consolidated evidence> <manifest> --check
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-101-corpus.js <live audit> <manifest> <consolidated evidence> --check
~~~

The three source passes and final manifest reproduced these SHA-256 values.

| Evidence | SHA-256 |
| --- | --- |
| Initial comparison | `1a372aa94a8767cbd7ed80ba97cb8c1cf30499e86407182736f08b559414e206` |
| Anchored recheck | `ee91109fbd9dc483c408424536d73755a4b6f03e0663f25032b26b46645f9302` |
| Independent phrase comparison | `a839f7cafa6d07d5457eb8c58a04236709cc73543e846fbf2ff0c55d85d51ff0` |
| Final publication manifest | `a88efb57ba3daec550377d19057f640177638edb2016b70c695ff70c0618d707` |

For the full corpus preservation audit, use the exported run function in the corpus auditor with the accepted Shell 100 alignment source as definitionBaseline, definitionBaselineStage 101, and definitionBaselineCatalog referring to the accepted catalog snapshot. The intermediate compiler snapshot writes to a separate directory. The frozen regression checkout uses check-only commands against runtime assets. [Shell 100 reproduction and input pins](shell-100-word-study.md#reproduction), [review compiler](../tools/publish-kjv-ot-sequence.js)

The runtime comparison preserved all 19,796 accepted KJV lexical definitions, including their text and source labels. The eight other Reader translations match their accepted book, chapter and priority inventories. The Ethiopian collection also matches. The 33 WEB evaluation coordinates, rare-form assets, source-language witness assets and exact wording remain in their accepted files. A row-level comparison preserved 17,076 previous groups across 10,070 verses and 996 reviewed chapters.

## Verification and performance

The combined route is 67,879 decoded bytes, 78 more than Shell 100. Startup loaded 22 scripts totaling 290,674 decoded bytes against the 290,914-byte budget. The service worker uses a fresh shell cache name and retains 52 static precache entries and the 59-entry Word Study data policy. Both benchmark profiles made zero alignment requests before selection. Each build had three interleaved cold measurements at the same viewport and gold assertion deadline. Constrained Exodus used 120 ms latency and 800,000 bytes per second download throughput. [Benchmark evidence](shell-101-kjv-benchmark.json)

| Cold selection | Shell 100 requests and bytes | Shell 101 requests and bytes | Shell 100 / 101 median to gold |
| --- | ---: | ---: | ---: |
| 2 Corinthians 8:14, *now* | 10 / 185,162 | 10 / 185,240 | 174.9 / 157.7 ms |
| Exodus 7:1, *LORD*, constrained | 10 / 240,356 | 10 / 248,046 | 2,878.6 / 2,801.6 ms |

Exodus downloads more data for the enlarged review chapter. The local samples describe this measured workload.

| Local check | Result | Exit code |
| --- | --- | ---: |
| Full corpus and earlier definition comparison | All 66 KJV books, eight other translations and the Ethiopian inventory checked | 0 |
| New Testament disposition replay | All 508 occurrence outcomes reproduced | 0 |
| Editorial scope and exclusion cases | 48 passed | 0 |
| Independent source, anchored recheck and final publication replay | All three evidence runs and 1,034 publication outputs reproduced exactly | 0 |
| Runtime freeze check | All 14,700 pinned assets match | 0 |
| Unit regression | 590 passed | 0 |
| Asset and service worker validation | Passed | 0 |
| Cold Chromium benchmark | 12 measurements completed | 0 |
| Shell 78 offline upgrade, isolated with traces | Three of three passed | 0 |
| Serial browser regression | 635 of 636 passed | 1 |
| Exact scope fixture replay | Six of six passed | 0 |

The serial run exposed an outdated reverse-highlight assertion at Ezra 5:8. The Shell 100 fixture expected *went* alone. Shell 101 verifies that the first-person plural Aramaic perfect at token 5 also renders *we*. The pre-existing English span and Aramaic owner are preserved. The corrected test requires the exact reverse scope *we went*, then selects *we* independently and verifies token 5 and focus return. The corrected case and all five related scope cases passed on the same frozen runtime and at their original deadlines.

The oldest-cache replays used the historical worker and warmed WEB Numbers 32:3 data, accepted the Shell 101 worker, switched offline, and verified the cached payload, alignment source and gold assertion. They retained the original assertion deadlines. The Shell 100 symptom did not recur in those traced runs. Its original cause remains unconfirmed. The same oldest-cache case also passed in the 636-case serial run.

## Hosted verification

Cloudflare Pages reported success for runtime commit `5546dd284538294d6cc13348e799351cf05542bb`. All 1,042 checked hosted files matched their Git blobs, including the 1,034 publication outputs and eight runtime and catalog support files. The preview homepage returned the `X-Robots-Tag` directive `noindex`. The checksum verifier exited 0. [Development preview](https://4ed965b5.god4-us.pages.dev/#companion), [Cloudflare preview check](https://github.com/whodax/god4-website/runs/143128028923), [complete hosted verification record](shell-101-hosted-verification.json)

The one-worker hosted Chromium run passed all eight cases and exited 0. It covered shared Hebrew highlighting and offline reload, exact Aramaic construct scope and reverse highlighting, right-to-left presentation, an Old Testament implicit rendering, a new definition on an existing alignment, and preservation of the New Testament implicit, offline and manuscript-witness behaviors.

## Targeted physical acceptance

The project owner confirmed both device checks passed on December 1, 2026.

1. **Passed · Android touchscreen, KJV 1 Chronicles 24:14.** Select *sixteenth*. Verify that two Hebrew tokens turn gold and selecting either returns to *sixteenth*. Close Word Study and repeat after an offline reload with KJV retained.
2. **Passed · Android TalkBack, KJV Ezra 7:12 and Numbers 20:16.** Activate the first *of* in *king of kings*. Verify Aramaic token 2 is announced. Activate it and verify reverse highlighting of *king of*, then close Word Study and verify focus returns to *of*. In Numbers 20:16, activate *when* and verify that it explains the temporal relationship without a gold token.
