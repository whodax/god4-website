# Shell 103 KJV Word Study

Shell 103 builds on accepted runtime `323789876263272ed75aa35d547cbf7f86161376`. The project owner confirmed both Shell 102 Android checks on December 2, 2026. The Shell 102 report and draft PR record the passes. [Shell 102 acceptance](shell-102-word-study.md#targeted-physical-acceptance), [draft PR #131](https://github.com/whodax/god4-website/pull/131)

## Old Testament correspondence

The live Reader audit verifies 19,841 additional literal occurrences across all 39 Old Testament books, including 19,662 Hebrew and 179 Aramaic. Ezekiel added 1,493, Jeremiah 1,455 and Isaiah 1,322. The Old Testament rises from 239,760 to 259,601 of 587,409 eligible occurrences (44.19%). The whole KJV has 435,826 literal correspondences. The corpus retains 763,715 eligible words, 27,054 excluded supplied words, 17 completely aligned books and 205 completely aligned chapters. [All 66 books and chapter inventories](shell-103-kjv-inventory.json), [Old Testament dispositions](shell-103-kjv-ot-adjudication.json)

| Literal method | Added occurrences |
| --- | ---: |
| Independently positioned lexical scope with matched Cherith sense | 3,977 |
| Exact source subspan inside a verified constituent | 2,798 |
| Repeat disambiguated by positions and grammatical role | 1,574 |
| Exact KJV lexical tag and independent Cherith rendering | 964 |
| Untagged or independently positioned constituent | 386 |
| Exact partition inside a mixed English tag | 32 |
| Whole phrase or whole compound with separate ownership label | 106 |
| Independently positioned particles | 9 |
| Conjunctions, articles, prepositions, construct links, pronouns and auxiliaries | 8,096 |
| Accepted clause method replayed against the syntax snapshot | 1,899 |
| **Total** | **19,841** |

MACULA contributes independently annotated phrase structure, grammatical roles, and Cherith English attached to the native morphemes. The auditor checks exact native consonants verse by verse, then checks each used token's full installed morphology and native position. The baseline matching admitted 19,510 verses. Repeated native forms require a role or positional difference supported within the passage. The two Berean data sets count as one English translation tradition. ASV projection is computed. CrossWire identifies the actual tagged KJV boundaries. The underlying Hebrew sources share Westminster Leningrad ancestry. [Occurrence and provenance ledger](shell-103-kjv-ot-evidence.json), [full publisher checksums](shell-103-kjv-review-publication.json)

In Psalm 24:10 the first *King of glory* maps to the two native positions as a unit. Ezra 6:5 treats the last *house of God* the same way in Aramaic. Gold on either member represents the complete English and native phrase. Reverse highlighting selects the same complete English phrase. Compound numeral and demonym groups carry that same distinction. The Reader does not assign a separate lexical sense to an English word solely from whole-phrase ownership. [Targeted examples and positions](shell-103-kjv-ot-evaluation.json)

### Implicit renderings

Shell 103 establishes 4,005 further English renderings without individual native owners. The total reaches 4,801. The additions include 3,634 articles in the KJV title *the LORD*, 193 other definite articles, 177 indefinite articles before verified nouns, and the presentational *there* in Job 1:14. The Job clause gives the messenger as its subject, and the Reader shows the explanation with the Hebrew records visible and no gold token for *there*. [Implicit-rendering ledger](shell-103-kjv-ot-implicit.json)

The Old Testament inventory records 78,033 direct, 181,346 shared or grammatical, and 222 multi-token or compound occurrences. It records 323,007 unresolved eligible words after accounting for the implicit explanations. All implicit cases remain in the original literal denominator. The protected ledger retains 247 earlier source discrepancies and the exact 19 occurrences withheld from the Shell 102 circular-anchor passes. [Source discrepancies](shell-101-kjv-comparison-disputes.json), [withheld coordinates](shell-102-kjv-circular-anchor-withheld.json)

### Editorial evaluation and limits

The review selected the lowest deterministic SHA-256 position from each combination of four Old Testament divisions and four literal scope categories, plus one implicit case from each division. All 20 held-out cases passed a separate inspection of the printed span, native form and supporting English evidence. The compiler checks 21 literal positives, nine competing scopes, five implicit positives and four implicit exclusions, including that held-out sample. The sample covers the consolidated pilot and provides no estimate of overall precision. The later finite auxiliary pass separately requires the installed verb, the same explicit English auxiliary in Cherith, and the exact CrossWire English construction. [Editorial records](shell-103-kjv-ot-evaluation.json)

The 50,000-alignment objective produced 19,841 verified occurrences. The passes tested narrower exact subspans, complete reordered and nominal constituents, parsed attachments, exact Cherith renderings, mature anchored alignment, and finite auxiliary structure. An additional exact word-boundary comparison recovered zero verses with a verified alternative token division and supplied no correspondences. Remaining work includes unresolved freer clause rearrangement, several possible repeated positions, unproved partitions in mixed tags, and English grammatical expansions whose source does not distinguish a literal owner. OpenHebrewBible's direct KJV correspondence carries a noncommercial restriction. A separate recent computed KJV project derives its KJV links from CrossWire Strong-tag sharing and did not supply independent positional evidence for this release. [OpenHebrewBible licensing](https://github.com/eliranwong/OpenHebrewBible), [computed project methodology](https://github.com/kitcosby/bible-project)

## Contextual definitions

The Reader verifies 6,924 new linked lexical definitions across both Testaments, including 4,823 for previously aligned words and 2,101 for newly aligned words. The total is 39,978. The Old Testament added 6,284 and the New Testament added 640. The highest-frequency 500 KJV forms have 342,217 literal alignments and 37,371 linked lexical definitions, up by 15,993 and 6,673 respectively. The remaining 395,848 aligned KJV occurrences lack a linked lexical definition. [Definition and priority-form counts](shell-103-kjv-inventory.json)

The new rules cover historical vocabulary, named participants, ritual language, speech frames, figurative and theological senses, and context-specific relationships between separately aligned words. Rules require compatible morphology, exact English scope and the corresponding native owner. Established lexical explanations take priority, followed by the established grammar explanations. The audit preserves the wording and source of all 33,054 prior lexical definitions and all 4,495 prior grammar explanations. It reports 1,424 additional grammar explanations separately, including 832 finite auxiliaries. The 15,000 lexical objective produced 6,924 verified additions. General Word Study dictionary entries remain outside this count. [Runtime rules](../js/word-study/alignment.js), [Webster source entries](../data/word-study/me.json)

## Reproduction and preservation

Use the accepted Shell 102 `alignment.js`, `kjv-reviewed` and `kjv-catalog-route` directories as an immutable baseline. Use the same nine pinned STEP, Berean, ASV, CrossWire OSIS, Scrivener, notice, Clear.Bible, ULT and UHB inputs described in the Shell 101 and 102 reports. Take the MACULA source from revision `47db250bd55d0d8577f2a94fba114ef16c35b23c`. The archive SHA-256 is `d9aa0b7d6a989c40cc7a66d778d82d161fa818655ceaf8ddf2fb09edd250051d`. The extractor checks that archive and emits a separately checked SHA-256 for each of 39 books across 930 source XML chapters. The projected index includes the permitted Cherith `gloss` field. [MACULA source and terms](https://github.com/Clear-Bible/macula-hebrew/blob/47db250bd55d0d8577f2a94fba114ef16c35b23c/LICENSE.md), [per-book syntax pins](shell-103-kjv-syntax-sources.json), [existing input pins](shell-101-word-study.md#reproduction-and-preservation), [baseline workflow](shell-102-word-study.md#reproduction)

~~~text
python tools/extract-kjv-ot-syntax.py <MACULA archive> <syntax directory>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <initial> all <Shell 102 baseline> <syntax directory> --syntax
node tools/publish-kjv-ot-sequence.js <Shell 102 baseline> <initial> <manifest A> --snapshot <snapshot A>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <constituents> all <snapshot A> <syntax directory> --syntax --syntax-constituents
node tools/audit-kjv-ot-sequence.js <pinned inputs> <clause-recheck> all <snapshot A> --clauses --clause-edges
node tools/merge-kjv-ot-syntax-evidence.js <pilot> syntax=<initial> constituents=<constituents> clause-recheck=<clause-recheck>
node tools/publish-kjv-ot-sequence.js <Shell 102 baseline> <pilot> <manifest B> --snapshot <snapshot B>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <finite> all <snapshot B> <syntax directory> --syntax --syntax-constituents --syntax-finite
node tools/audit-kjv-ot-sequence.js <pinned inputs> <retokenized> all <snapshot B> <syntax directory> --syntax --syntax-constituents --syntax-finite --syntax-retokenized
node tools/merge-kjv-ot-syntax-evidence.js <final> syntax=<initial> constituents=<constituents> clause-recheck=<clause-recheck> finite=<finite> retokenized=<retokenized>
node tools/publish-kjv-ot-sequence.js <Shell 102 baseline> <final> <published manifest> --check
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-102-corpus.js <Shell 102 baseline> <published manifest> <final> --check
~~~

| Frozen pass | Literal groups | Literal words | Implicit | Withheld literal words |
| --- | ---: | ---: | ---: | ---: |
| Syntax | 14,156 | 14,447 | 3,353 | 0 |
| Additional constituents | 2,350 | 2,453 | 245 | 1,462 |
| Clause recheck | 1,651 | 1,899 | 200 | 1,254 |
| Finite recheck | 1,036 | 1,042 | 207 | 2,155 |
| Exact word-boundary recheck | 0 | 0 | 0 | 0 |

Withheld counts in the later passes include duplicate scopes, protected comparisons and candidates reliant on new anchors without sufficient independent position evidence. The finite pass also withheld 135 proposed implicit notes. All five source passes replayed with fresh frozen catalogs and the final evidence matched byte for byte. Its SHA-256 is `d9da8a72ac35c31e6dfc47bb3b2182ca69a77357d0175a2e3aaad17fdfbc1efe`. [Pass hashes](shell-103-kjv-ot-evidence.json), [attributions](../data/word-study/alignment/kjv-reviewed/NOTICE.md)

The live audit checks the original KJV wording and supplied words, and all eight other Reader editions and the standalone Ethiopian collection. A separate row comparison preserved 74,754 existing groups and 843 existing stored notes across 18,578 verses and 1,033 chapters, with identical text, witnesses, source labels and offsets. The prior runtime freeze covers 14,700 assets. It preserves all 104 Greek shards, and the Greek evidence replay shows 176,225 literal New Testament occurrences across 27 adjudicated books, 81 implicit explanations and zero pending. Accepted WEB data and the Word Study diagnostic retain their pinned bytes. [New Testament disposition ledger](shell-99-kjv-nt-adjudication-status.json), [New Testament source inventory](shell-99-kjv-nt-review.json)

## Local verification

| Check | Result | Exit |
| --- | --- | ---: |
| Frozen runtime | 14,700 asset hashes checked, including 104 unchanged Greek shards and the local diagnostic | 0 |
| Source reproduction | Five independent passes and consolidated evidence match using newly built evidence snapshots | 0 |
| Runtime compiler and combined catalog | 1,034 compiler files, all 39 positional editorial assertions, and the combined route | 0 |
| Live corpus, other editions and notes | 66 book and chapter inventories, all prior definitions and grammar explanations, other editions, Ethiopian data, and all 4,005 new notes without gold owners | 0 |
| New Testament preservation replay | 508 historical dispositions, 27 books and the Shell 99 checkpoint match | 0 |
| Asset, Ethiopian education and reading plans | Passed all three checks | 0 |
| Node unit regression | 591 passed | 0 |
| Initial focused Chromium | The Shell 102 cache upgrade passed. The three new selectors waited for offsets that the Reader assigns at activation. | 1 |
| Corrected focused Chromium | All three cases activate the expected word first and verify exact offsets, gold behavior and focus at the original deadlines. | 0 |
| Consolidated Chromium | 756 of 759 passed in one worker, including all four new Shell 103 browser cases. | 1 |
| First canonical and Bible-wide replay | Seven of eight passed. The Revelation readiness assertion encountered both Greek gold tokens. | 1 |
| Final canonical and Bible-wide replay | All eight passed, including exact supplied-word exclusions, Hebrew and Greek reverse highlighting, and focus return. | 0 |
| Isolated cache 94 replay | All three attempts passed at the original deadline, including cache retention and offline *Dibon* highlighting. | 0 |
| Performance Chromium | 18 interleaved cold and retained runs, including measurement after an offline reload | 0 |

The first live comparison found a precedence conflict for *all* in Exodus 4:30. New definition rules now run after earlier contextual and grammar rules. The preserved earlier wording and source labels were rechecked across the full live corpus. Both the selector fix and the definition precedence correction ran before the corresponding final verification. No test weakened its assertion deadline.

The consolidated suite exercised the accepted Reader and Word Study suite, cache upgrades from caches 43–45 and 98–102, and retained Word Study from caches 78–97. Genesis 1:2 previously expected no owner for the opening *And*. The corrected fixture asserts offset zero, Hebrew token 1 and the reverse scope *And the earth*. At Revelation 22:21 the original test sometimes activated a provisional native button while alignment was pending. That activation invokes the intentional focus protection. The replay confirmed that the opening *The* has two gold tokens. The final fixture waits for both exact positions and then checks reverse highlighting of *The grace* and focus return. In the cache 94 case, the update button stayed hidden through its original 5,000 ms assertion. The failure occurred before the offline reload and *Dibon* selection. It did not recur in three serial isolated replays with fresh workers. No specific cause was established for that single timing failure.

## Performance and offline behavior

Startup launches 22 scripts totaling 290,674 decoded bytes. The budget is 290,914 decoded bytes. Both cold profiles make zero alignment requests before selection and ten afterward. The lazy module grew from 369,515 decoded bytes in this baseline replay to 419,673. The browser benchmark uses fresh contexts for cold runs, interleaves three samples per build, and applies 120 ms latency and 800,000 bytes per second to the constrained condition. [Benchmarks and request traces](shell-103-kjv-benchmark.json)

| Selection profile | Shell 102 alignment bytes | Shell 103 alignment bytes | Shell 102 / 103 median to gold |
| --- | ---: | ---: | ---: |
| Ordinary cold, 2 Corinthians 8:14 *now* | 185,248 | 185,256 | 216.1 / 227.8 ms |
| Constrained cold, Exodus 7:1 *LORD* | 252,443 | 255,670 | 2,890.4 / 3,008.0 ms |
| Warm, Exodus 7:1 *LORD* | | | 11.9 / 8.1 ms |
| Offline reload with KJV retained, Exodus 7:1 *LORD* | | | 220.1 / 163.9 ms |

In the ordinary run, original-language buttons appeared at median 168.0 ms in Shell 103, before the median gold highlight at 227.8 ms. The constrained median was 117.6 ms slower on this run as the lazy module and review chapter grew. Warm and offline timings describe the same selected occurrence. Three samples per condition limit generalization from any of those differences. The existing cache capacity and combined route with selective fallback remain in use.

## Hosted verification

Cloudflare Pages reported success for runtime commit `ce01857e52ba30c4d1ac8698b35b9084402461ac`. All 1,042 hosted files match the exact Git blobs. The homepage includes the noindex X-Robots-Tag. Seven Chromium cases passed with one worker, covering Hebrew and Aramaic whole-phrase ownership, the Job implicit subject, the finite auxiliary, and preserved New Testament routing, offline behavior and witness labels. The HTTP and browser checks exited 0. [Development preview](https://24ac3126.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/143547770841), [hosted verification record](shell-103-hosted-verification.json)

## Targeted physical acceptance

Both checks await project-owner confirmation on the Shell 103 development preview.

1. **Android touchscreen, KJV Psalm 24:10.** Tap the first *glory*. Confirm Hebrew tokens 4 and 5 turn gold. Tap either token and confirm the first *King of glory* highlights as one phrase. Close Word Study and check focus returns to *glory*.
2. **Android TalkBack, KJV Job 1:14.** Activate *there*. Confirm the explanation says it introduces the subject after the verb and provides no gold owner. Close Word Study and confirm TalkBack returns to *there*.
