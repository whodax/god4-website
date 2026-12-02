# Shell 104 KJV Word Study

## Scope and accepted baseline

Shell 104 classifies the complete Old Testament residual and adds eight reusable methods for verifying literal correspondence. It also publishes verse-linked Hebrew, Aramaic and Greek definitions as chapter data. The accepted Shell 103 runtime is `ce01857e52ba30c4d1ac8698b35b9084402461ac`. Both Shell 103 Android checks passed on December 2, 2026, and the acceptance record was updated on draft PR #131 and in commit `b1df1d66581562769160da37485fad04fdca804a`. [Shell 103 acceptance](shell-103-word-study.md#targeted-physical-acceptance)

The audit uses the same 763,715 eligible KJV occurrences, including 587,409 in the Old Testament and 176,306 in the New Testament. The New Testament ledger continues to cover all 27 books, with 176,225 literal correspondences, 81 implicit English explanations and zero awaiting adjudication. Each of the 104 Greek review shards is byte-identical to Shell 103. The two editions of the Berean annotation count as one English translation tradition and the Hebrew sources share Westminster Leningrad ancestry. [New Testament ledger](shell-99-kjv-nt-adjudication-status.json), [New Testament inventory](shell-99-kjv-nt-review.json)

## Old Testament residual inventory

The baseline has 259,601 literal correspondences and 4,801 implicit explanations. The inventory records each of the 323,007 unresolved eligible occurrences as an English start offset, length and evidence-flag mask at its exact chapter and verse. The flags overlap. They identify features of the available evidence and do not establish a linguistic disposition by themselves. For example, the missing-positioned-English flag records a failure of the current donor match. A separately glossed morpheme or a typed host can still resolve such a scope. Across the residual, `the` accounts for 29,254 occurrences, `and` for 24,562 and `of` for 15,793. [Exact residual inventory and flag definitions](shell-104-kjv-ot-residual.json)

| Baseline evidence flag | Occurrences | Literal additions | Implicit additions | Development opportunity |
| --- | ---: | ---: | ---: | --- |
| No matching positioned English signal | 226,249 | 2,458 | 148 | Search a separately positioned semantic or morphological source |
| Grammatical ownership | 206,256 | 3,654 | 336 | Verify affixes, agreement and the English scope of the host |
| Accepted host nearby | 162,010 | 3,863 | 336 | Use exact anchors within a bounded native constituent |
| Matching positioned English signal | 96,758 | 2,102 | 188 | Adjudicate native position, English extent and rival ownership |
| Witness or morphology mismatch | 68,014 | 320 | 72 | Remap forced positions before testing an exact local constituent |
| Repeated native identity | 65,296 | 794 | 42 | Require clause-local English and native evidence for position |
| Possible historical equivalent | 54,880 | 532 | 0 | Compare passage-linked semantic senses and independent renderings |
| Rearranged constituent | 24,268 | 282 | 39 | Validate original and translated scopes within their respective clauses |
| Possible implicit English rendering | 13,574 | 0 | 263 | Establish why English requires or supplies the word |
| Whole-phrase candidate | 10,882 | 111 | 9 | Verify the complete bilingual span and native coordinate set |
| Mixed tag | 4,667 | 0 | 0 | Resolve the complete group or establish independent internal boundaries |
| Nearby protected evidence | 173 | 1 | 0 | Check the exact earlier English spans and native positions |
| Conflicting proposed positions | 68 | 0 | 0 | Preserve the conflict pending independent positional evidence |

The protected comparison ledger retains 247 prior disagreements and the exact 19 occurrences withheld from Shell 102 circular-anchor passes. One baseline flag covers the *and* immediately before *the wall of* in 1 Kings 9:15 because a proposed native position touched the protected *wall of* comparison. The published *and* uses its exact conjunction at native index 15. The protected English offsets 138–145 and native index 16 remain excluded from publication. [Source disagreements](shell-101-kjv-comparison-disputes.json), [Withheld circular coordinates](shell-102-kjv-circular-anchor-withheld.json), [Detailed position proofs](shell-104-kjv-ot-evidence-detail.json)

## Literal correspondence and implicit explanations

The new methods verify **4,560 literal occurrences** across all 39 Old Testament books in 4,361 groups. Hebrew accounts for 4,535 and Aramaic for 25. Literal Old Testament coverage rises to 264,161 of 587,409, or 44.97%. The number of implicit explanations rises to 5,137. After 4,896 new linguistic dispositions, 318,111 eligible Old Testament occurrences remain unresolved. The KJV total reaches 440,386 literal correspondences.

The largest book gains are Genesis with 431, Exodus with 379, Deuteronomy with 314, Jeremiah with 289, Ezekiel with 283 and Isaiah with 249. The current audit records 77,026 direct, 186,913 shared or grammatical and 222 multi-token or compound Old Testament occurrences. The comprehensive KJV inventory lists 17 fully literally aligned books and 205 fully literally aligned chapters. [66-book and chapter inventory](shell-104-kjv-inventory.json), [Old Testament dispositions by book and chapter](shell-104-kjv-ot-adjudication.json)

| Published method | Groups | Literal occurrences |
| --- | ---: | ---: |
| Typed grammatical attachment | 2,714 | 2,714 |
| Bounded standalone construction | 710 | 710 |
| Complete TAHOT and Cherith gloss unit | 218 | 417 |
| STEP TIPNR named entity | 355 | 355 |
| UBS lexical position | 279 | 279 |
| Bounded shared construction | 68 | 68 |
| TAHOT and Cherith attachment | 13 | 13 |
| UBS repeated lexical position | 4 | 4 |

The publisher verifies exact eligible KJV offsets and original witness tuples, including language, morphology and zero-based token index, before it appends a row. Its anchor checks use the frozen Shell 103 runtime. Established whole phrases remain whole and may never establish a single-word lexical owner. The final compiler tests the preserved disagreement and withheld records even when a new source suggests a position.

- Typed attachments establish independent Cherith gloss agreement on a verified native host. They require an eligible English extent, an established lexical anchor and compatible syntax and morphology.
- Bounded constructions check complete matching English windows with verified native anchors. A fresh standalone owner requires at least two independent translation traditions, including a manually positioned donor. Shared owners require a verified host and an exact grammatical component in its original form. The native phrase may run in a different order from the KJV English.
- Complete TAHOT and Cherith units use identical independently authored English sequences at the same native word, an exact KJV tagged boundary or established host and compatible original-language morphology. The group retains every verified English component and a shared owner. Genuinely indivisible multi-token phrases retain the prior complete-scope behavior. The new closed multi-token method found no publishable groups.
- STEP TIPNR verifies independently classified proper names with the printed KJV name, an exact verse address and the native proper morphology and consonants. One example is Ezra 4:10 *Asnappar*, Aramaic index 4.
- UBS MARBLE and the Semantic Dictionary of Biblical Hebrew confirm verse-linked lexical sense at the exact morpheme. An independent positioned English rendering or Cherith gloss must support the sense at that same location. Repeated forms require an additional exact local anchor within the English clause and a compatible native constituent.

The publisher checked 262 articles in the KJV rendering *the LORD*, 73 indefinite articles and one infinitive marker across 29 books. In Job 33:32 the second *to* introduces English *justify*. The exact native infinitive already carries the action and the object suffix. Selecting *to* explains the English construction and leaves the existing native record visible without gold. The broader review considered auxiliaries, connector words, discourse markers and presentational constructions. It retained the accepted notes and withheld additional candidates where scope or native ownership remained ambiguous. [Literal coordinate ledger](shell-104-kjv-ot-evidence.json), [Implicit-rendering ledger](shell-104-kjv-ot-implicit.json), [39-book and chapter adjudication inventory](shell-104-kjv-ot-adjudication.json)

### Held-out linguistic review

The separate audit chose the lowest SHA-256 rank within each available Old Testament division and method, using the fixed seed `god4-104-blind-alignment-audit` followed by NUL, the book, chapter, verse, exact spans and native positions joined with colons. It also sampled by division and implicit-rendering kind. An editorial pass checked the English boundary, original form and morphology, and the independent English evidence in each case. The initial sample contained 31 literal cases and five implicit renderings. The final sample contained 30 literal cases and five implicit renderings. [Held-out sample and rejected candidates](shell-104-kjv-held-out.json)

This review found that the initial repeated-lemma method could use a nearby anchor across an English clause boundary. In Haggai 1:2 it assigned *say* after *This people* to the earlier reporting verb, singular index 1, while the printed subject concerns the later plural verb. Review of the whole repeated-lemma batch also identified Deuteronomy 2:2 and Ezekiel 39:17 as scope errors and two parallel *inner chamber* cases as requiring a verified phrase partition. The rebuilt rule tests exact local displacement, intervening English and punctuation. It withholds adjacent repetitions where the sources do not establish the internal partition. Of the 23 initial proposals, three passed the tighter method. One other occurrence passed when the new method resolved its competing donor scope. The compiler verifies 50 editorial controls, including negative assertions for the wrong positions. [Editorial assertions](shell-104-kjv-ot-evaluation.json)

The 50,000-alignment planning benchmark exceeded what the available evidence established. Most of the largest residual categories still lack independently reusable word positions. Testing bounded English structures, WLC-to-Reader morphology and tokenization, independently authored English gloss units, exact historical semantic matches and closed multi-token units found productive, narrower populations. The underlying text of many resources is related. Aquifer's computed text-alignment repository supplies an algorithm and examples rather than independent KJV English annotations. ETCBC BHSA and OpenHebrewBible's direct KJV edition use noncommercial terms. The Westminster data distributed by the Institute for Biblical Computing supplies useful native forms, with no positioned English KJV layer identified for these gaps. [Aquifer text alignment](https://github.com/BibleAquifer/text-align), [ETCBC terms](https://github.com/ETCBC/bhsa/blob/master/README.md), [OpenHebrewBible](https://github.com/eliranwong/OpenHebrewBible), [Westminster text and license](https://wlc.ibc.oarc.science/about)

## Contextual definitions

The live corpus verifies **14,312 new lexical definitions** and **54,290 total**, with 13,756 additions for previously aligned occurrences and 556 for newly aligned occurrences. The Old Testament gains 9,397 and the New Testament gains 4,915. The chapter catalog supplies 14,052 of the additions, including 10,555 from UBS and 3,497 from STEP. The existing contextual rules cover 260 more in the updated corpus. The 500 most frequent KJV forms now have 346,239 literal alignments and 44,780 linked lexical definitions. Those are gains of 4,022 and 7,409 respectively. The live audit preserves the 5,919 previous grammar explanations and separately counts 197 new ones, bringing that total to 6,116. Across both Testaments, 386,096 aligned occurrences still lack a linked lexical definition. [Live corpus and priority-form inventory](shell-104-kjv-inventory.json)

The separately produced chapter catalog requires a unique compatible owner, a precise KJV extent and an exact native record. For Hebrew and Aramaic, the verifier checks the MARBLE token and morpheme reference against the published dictionary reference, lemma and meaning and a forced MACULA position. Greek uses a forced MACULA SBLGNT position, matching morphology and a matching Louw–Nida sense. STEP entries must distinguish the participant or place at the exact verse. English entries with uncertainty or untranslated markers, conflicting senses, ambiguous proper-name identities or incompatible parts of speech are withheld. An exact contextual definition is selected for each linked English occurrence. Existing verified lexical wording, grammar wording and source labels retain precedence. A general dictionary lookup remains outside the corpus count.

The editorial sample spans 51 definitions across languages and parts of speech. Review narrowed the figurative harvest of Galatians 6:8, the way people speak in Isaiah 32:4, and the plain-English gloss in Revelation 1:10, where the word *day* itself gives no calendar identification. In Daniel, the STEP-based wording identifies Nebuchadnezzar as the king of Babylon. Genesis 38:12 *wife* demonstrates preserving the exact Hebrew highlight when the new definition loads independently. These samples detect specific failure modes. They cannot estimate corpus-wide precision. [Definition sources, sample and checksums](shell-104-kjv-context-publication.json), [Attribution and licenses](../data/word-study/alignment/kjv-context/NOTICE.md)

The 15,000-definition planning benchmark was 688 above the verified outcome. The main exclusions were ambiguous dictionary meanings, incomplete witness positions and uncertain English scope. The catalog deduplicates identical definitions within a chapter. The combined alignment route includes a compact filter of exact term locations, with no alignment traffic before selection. A positive filter answer can load a chapter. The definition is accepted only after matching the printed span, selected native index, Strong identity, language and morphology in that chapter. The panel renders native entries and gold before the optional fetch completes. Delayed results are applied only to the current open selection. Previously warmed chapter data uses the existing Word Study offline cache.

## Reproduction

Use the immutable Shell 103 `alignment.js`, `kjv-reviewed` and `kjv-catalog-route` baseline. Use the nine inputs in the inherited positional order for STEP, Berean, ASV, KJV OSIS, Scrivener data and notice, Clear.Bible, ULT and UHB. Use the same pinned MACULA Hebrew archive and per-book projection as Shell 103. The 43 UBS downloads were checked against the Git blobs at commit `b5ec693622d2a116eb3b0442e37b7e078275e16d` and the manifest pins each file by SHA-256. The TIPNR pin is SHA-256 `d595b9163d32a400bb0ef96b27a6de58335a63da840b82531fe9f5e1d16a318c` at STEP commit `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`. The MACULA Greek TSV is pinned to `7f71504fdee8659bdd9f85342e4103d645864c2851b8205915bb298f0c004cc5`. [Earlier input pins](shell-103-word-study.md#reproduction-and-preservation), [UBS source manifest](shell-104-kjv-ubs-sources.json), [Alignment attribution](../data/word-study/alignment/kjv-reviewed/NOTICE.md)

~~~text
node tools/audit-kjv-ot-sequence.js <pinned inputs> <residual census> all <Shell 103 baseline> <MACULA Hebrew> --syntax --residual-inventory
node tools/audit-kjv-ot-sequence.js <pinned inputs> <raw evidence> all <Shell 103 baseline> <MACULA Hebrew> <UBS data> <TIPNR TSV> --syntax --residual-grammar
node tools/publish-kjv-ot-sequence.js <Shell 103 baseline> <raw evidence> <stage manifest> --snapshot <new stage directory>
node tools/publish-kjv-ot-sequence.js <Shell 103 baseline> <raw evidence> <review manifest> --check
node tools/build-kjv-contextual-senses.js <UBS data> <MACULA Hebrew> <MACULA Greek TSV> <Shell 103 baseline> <stage directory> data/word-study/alignment/kjv-context <context manifest> all <TIPNR TSV> --check
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-102-corpus.js <Shell 103 baseline> <review manifest> <raw evidence> --check data/word-study/alignment/kjv-context
~~~

Use a separate output path for each verification manifest. The runtime files are read-only when running the checks. The literal publisher preserves all original verse strings, native witnesses, review rows and implicit records. The live audit asserts the earlier eight Reader editions and the standalone Ethiopian collection against the unchanged accepted inventory. [66-book and chapter inventory](shell-104-kjv-inventory.json), [Review asset checksums](shell-104-kjv-review-publication.json)

## Performance and offline behavior

The startup budget is 290,914 decoded JavaScript bytes. Startup still runs 22 scripts totaling 290,674 decoded bytes. Every benchmark sample made zero alignment requests before selection. The serial Chromium benchmark interleaved eight fresh contexts per build and workload, for 64 selections, with 120 ms latency and 800,000 bytes per second in the constrained case. The earlier concurrent attempt stopped at an original 5,000 ms assertion in the first constrained Shell 103 sample. That timeout did not recur during any of the 16 serial constrained selections. The concurrent attempt exited 1 and the serial run exited 0. [Complete benchmark measurements and traces](shell-104-kjv-benchmark.json)

| Selection | Shell 103 median to gold | Shell 104 median to gold | Alignment requests and decoded bytes |
| --- | ---: | ---: | --- |
| Ordinary cold, 2 Corinthians 8:14 *now* | 175.40 ms | 169.05 ms | 10 each, 185,256 → 207,121 bytes |
| Constrained cold, Exodus 7:1 *LORD* | 3,055.15 ms | 2,942.35 ms | 10 each, 255,670 → 278,147 bytes |
| Cold linked definition, Genesis 38:12 *wife* | 227.75 ms | 213.35 ms | 11 → 12, 255,987 → 279,711 bytes |
| Warm retained *wife* | 7.15 ms | 5.90 ms | KJV already retained |
| Offline reload, retained *wife* | 162.10 ms | 181.65 ms | Existing cached assets and definition chapter |

The lazy alignment script in this comparison is 419,666 decoded bytes for the Shell 103 Git blob and 423,526 for Shell 104. The chapter catalog holds 1,874,134 bytes across 1,103 chapter files and its index. The combined route adds 21,865 decoded bytes in the ordinary workload. It includes the filter used to avoid a contextual chapter fetch for most unlinked selections. Ordinary and constrained workloads made zero contextual chapter requests. The linked expression fetched one 1,466-byte chapter after the highlight. Its new definition appeared at 232.20 ms median cold, 7.80 ms warm and 197.30 ms after the offline reload. The measured median interval between gold and the new cold definition was 20.80 ms.

In the constrained Shell 104 trace, the original-language chapter and the lazy alignment script spent medians of 1,107 and 1,077 ms receiving bytes. Those transfers overlap. The route and reviewed chapter spent another 198 and 127 ms receiving bytes. The exact chapter review after prefetch took 0.80 ms median. The existing contextual rule lookup took 1.05 ms median. CDP recorded 8.35 ms median for alignment script evaluation and 0.11 ms for its specifically attributed compile event. Compilation may also occur in unassociated or nested V8 events. Gold followed the last alignment response by 12.80 ms median, including processing and rendering. The dominant measured cost under these network conditions is transfer and request sequencing. The two constrained ranges were 2,922–3,098 ms for Shell 103 and 2,918–2,952 ms for Shell 104. The ranges overlap, and eight samples per build cannot establish a general latency improvement. The unchanged cache capacity retains warmed contextual data alongside the ordinary Word Study resources.

## Local verification

The frozen runtime includes 15,805 hashed assets. It permits only the listed KJV review and context assets, combined route, Word Study controller and alignment engine, and service worker changes. The comparison preserves 93,947 earlier review groups and 4,848 earlier stored notes across 19,858 verses in 1,033 review chapters. Each earlier English string, native witness row, accepted position, source marker and explanatory note remains byte-equivalent in the replay. The release leaves the user's local Word Study diagnostic at its original SHA-256 and outside the commit.

The live audit preserves all 39,978 earlier KJV definitions and their source labels, the eight other Reader edition inventories, the standalone Ethiopian collection, original Scripture text and 27,054 supplied words. The unchanged runtime asset hashes cover design, typography, Reader controls, Compare, Search, Saved, Reading Plans, narration, voice commands and PWA entry points. [Inventory and preservation record](shell-104-kjv-inventory.json), [Earlier unchanged translation baseline](shell-98-coverage.json)

| Check | Result | Exit |
| --- | --- | ---: |
| Frozen runtime and earlier rows | 15,805 hashes, 104 unchanged Greek shards, all earlier review groups and notes, original diagnostic bytes | 0 |
| Residual census and exact source evidence | Fresh replay matched the census and detailed alignment evidence byte for byte | 0 |
| Review and context compilation | 1,034 review files, 1,104 contextual files, 50 editorial controls and the combined route matched | 0 |
| Live corpus and preservation | All 66 books and chapters reconciled with the unchanged eligible denominators, other editions and Ethiopian results | 0 |
| New Testament replay | All 508 baseline dispositions and the 27-book checkpoint matched the Shell 103 ledgers byte for byte | 0 |
| Asset, Ethiopian education and reading plan checks | Translation metadata, static assets, Ethiopian education and 260 contiguous plan chapters passed | 0 |
| Node unit regression | All 591 passed on the final runtime | 0 |
| Initial focused Chromium | Twelve passed. Three new assertions used the zero-based data index in a one-based accessibility label. | 1 |
| Focused Chromium retry | A shared static server port blocked one invocation, and the attempted cross-process reuse timed out before navigation. A dedicated port gave four passes at the unchanged deadlines. | 1, 1, 0 |
| Consolidated Chromium | All 774 cases passed on one worker in 35.9 minutes, including the new cases and the historical cache 94 offline replay | 0 |
| Supplemental Chromium | 201 of 202 cases passed. The ordinary read-aloud fixture failed on the final message after crossing a chapter. | 1 |
| Ordinary read-aloud comparison and fixture replay | The original assertion failed in isolated tests on Shell 104 and the accepted Shell 103 preview. An instrumented comparison verified actual playback in both. The corrected fixture passed three times. | 1, 1, 0, 0 |
| Search and delegated Plan controls | Three cases passed after correcting the initial test-file pattern | 1, 0 |
| Serial performance Chromium | All 64 sampled cold selections passed, including warmed and offline checks on the retained profile | 0 |

The separate held-out audit stopped the initial consolidated run before the repeated-lemma correction. Final browser testing used the corrected frozen assets. The focused tests assert the zero-based DOM index and the separate one-based screen-reader token label.

The ordinary read-aloud fixture expected the chapter transition message to remain on screen. Both runtimes wrote *Continuing with Matthew 10* and then immediately displayed the device-voice fallback message as playback started. The instrumented comparison verified the queued chapter introduction and first two WEB verses with no active Plan. One isolated run of the old fixture advanced from John 9 because the fixture had not confirmed the starting book. The corrected test waits for the actual Matthew 9 heading, observes the transient message, and checks the subsequent fallback status, exact queued utterance and playback state. The runtime narration assets are unchanged.

## Prior cache timing record

Shell 103's cache 94 update prompt stayed hidden through one original 5,000 ms assertion. The failure happened before offline Word Study. Three serial isolated replays passed at the original deadline, with no specific cause established for the first delay. [Shell 103 local verification](shell-103-word-study.md#local-verification)

## Hosted verification

Cloudflare Pages reported success for runtime commit `f800e7eb6af117c33d6619a2566fdb03700956bf`. All 2,147 hosted files matched the exact Git blobs, including the review shards, combined route and all contextual chapter files. The homepage returned the `noindex` X-Robots-Tag. Seven hosted Chromium cases passed on one worker. They cover the delayed definition and close race, exact Hebrew, Greek and Aramaic ownership, the new implicit infinitive, and preserved adjacent and alternate Greek evidence and offline Word Study. The checksum and browser checks both exited 0. [Development preview](https://595f3e68.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/143732467895), [Hosted verification record](shell-104-hosted-verification.json)

## Targeted physical acceptance

Both checks are pending project owner confirmation on the Shell 104 development preview.

1. **Android touchscreen, KJV Genesis 38:12.** Tap *wife*. Confirm that the Hebrew word is gold and the panel gives the spouse definition. Tap the gold Hebrew word to highlight *wife*, then close Word Study and confirm focus returns to *wife*.
2. **Android TalkBack, KJV Job 33:32.** Open Word Study for the second *to*, immediately before *justify*. Confirm the panel explains its infinitive role and has no aligned native token. Activate **Close Word Study** and confirm TalkBack returns to the selected *to*.
