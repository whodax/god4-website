# Shell 102 KJV Word Study

Shell 102 starts from the accepted Shell 101 runtime at 5546dd284538294d6cc13348e799351cf05542bb. The project owner confirmed both Shell 101 device checks on December 1, 2026. The touchscreen check covered KJV 1 Chronicles 24:14 and offline reload. The TalkBack check covered KJV Ezra 7:12 and Numbers 20:16. [Shell 101 acceptance record](shell-101-word-study.md#targeted-physical-acceptance), [draft PR #131](https://github.com/whodax/god4-website/pull/131)

## Old Testament correspondence

The consolidated publication adds 32,215 verified Old Testament occurrences across all 39 books, including 31,781 Hebrew and 434 Aramaic. Old Testament literal alignment rises to 239,760 of 587,409 eligible occurrences (40.82%), and the KJV literal total rises to 415,985. The separate Old Testament inventory records direct, shared or grammatical, multi-token or compound, alternate or adjacent witness, implicit, and unresolved occurrences by book and chapter. [66-book inventory](shell-102-kjv-inventory.json), [Old Testament adjudication inventory](shell-102-kjv-ot-adjudication.json), [exact source positions](shell-102-kjv-ot-evidence.json)

| Published method | Occurrences |
| --- | ---: |
| Exact lexical scope and ordered native position | 26,376 |
| Historical or inflected expression at a verified position | 749 |
| Shared conjunction | 1,679 |
| Finite subject | 1,216 |
| Bound preposition | 794 |
| Explicit native article | 667 |
| Possessive suffix | 401 |
| Pronominal object | 126 |
| Construct link | 142 |
| Multi-token compound | 43 |
| Untagged exact scope with two positioned witnesses | 20 |
| Independently positioned particle | 2 |
| **Total** | **32,215** |

The first pass added 18,950 literal alignments. The next pass added 11,249, including scopes at verified verse edges. The final anchored check added 2,016. The two rechecks withheld 19 further words because their computed correspondence depended entirely on anchors newly added in Shell 102. Each pass used a frozen earlier catalog. It could use a new position from a preceding pass only under the documented source and anchor checks. The publisher preserves exact prior English scopes, native positions, source labels, witness identities and earlier notes. [Publication hashes and method totals](shell-102-kjv-review-publication.json)

The ordered comparison uses exact KJV span boundaries from CrossWire and compares those spans with independently positioned readers or human alignments, such as ULT and the Clear.Bible Berean revision. A bounded computed ASV claim must be an unavoidable match across the optimal orderings and have independently accepted native positions on both sides or two accepted positions at the observed verse edge. The edge rule requires a complete source target index and agreement across both English windows and the native witness scope. A repeated identifier can support several candidates only when the independently positioned English evidence distinguishes their exact occurrence. The comparison withholds intersecting English or native scopes, preserves supplied-word exclusions, and carries forward all 247 Shell 101 disputed comparisons. [Protected discrepancy ledger](shell-101-kjv-comparison-disputes.json), [source and licensing notice](../data/word-study/alignment/kjv-reviewed/NOTICE.md)

Genesis 1:6 records separate owners for the first and last occurrences of *waters*. The first uses Hebrew token 6, and the last uses token 11. Genesis 1:3 keeps *Let there be* together as the KJV rendering of the Hebrew jussive. The Aramaic conjunction in Ezra 4:13 belongs with *the walls*, preserving the existing noun and article when the native token reverses the highlight.

### Implicit renderings

Shell 102 adds 794 explanations, bringing the documented Old Testament total to 796. The new entries explain 52 English indefinite articles before independently verified nouns and 742 definite articles before construct phrases whose named complements supply definiteness. For example, Genesis 4:16 explains *the* in *the land of Nod* through the verified Hebrew construct noun and the name *Nod*. Genesis 47:26 explains *a* in *a law*. These exact selections have no gold owner. The original literal denominator includes all 796 occurrences. [Implicit-rendering ledger](shell-102-kjv-ot-implicit.json)

### Sources and editorial review

STEP TAHOT, the OpenBible.info ASV projection, the Berean interlinear, unfoldingWord ULT/UHB, and the Clear.Bible WLCM–BSB manual alignment use the same accepted revision pins as Shell 101. The Berean interlinear and Clear.Bible annotations share one English translation while supplying differently produced position evidence. The underlying Hebrew witnesses also share ancestry. STEP glosses are distinguished from continuous English translations. Open Scriptures supplies the documented Hebrew and Aramaic morphology categories. [Shell 101 input pins](shell-101-word-study.md#reproduction-and-preservation), [Open Scriptures morphology codes](https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html)

The target-specific review records 49 verified literal cases, 12 literal exclusions, eight implicit cases and four implicit exclusions. It checks both legitimate scopes and nearby competing owners. For example, the initial implementation separated *Let there* from *be* at Genesis 1:3. The released rule requires that complete expression and its exact jussive position. The article review also excludes *an* in *an everlasting* and *a* in *a strong* because the next English word is adjectival. The 73 targeted cases do not estimate precision for the complete corpus. [Editorial evidence](shell-102-kjv-ot-evaluation.json)

An exploratory review of 1,327 structured Brown–Driver–Briggs verse citations yielded no additional publishable correspondence. A lexicon citation can support a sense, while the KJV application still needs independently positioned English at an exact Hebrew or Aramaic owner. The structured references often leave a wider citation scope or use different verse numbering. The experiment used Open Scriptures HebrewLexicon revision 21c9add13bc727d3a951361778e97e3ff7afd1ce. [Open Scriptures lexicon documentation](https://hb.openscriptures.org/HomeFiles/Lexicon.html)

The 50,000-occurrence objective was pursued through wider gaps, actual verse edges, exact KJV scope, independently positioned anchors, inflected English, and grammatical links. These passes did not establish enough additional exact correspondence to reach that objective. Remaining cases include freer clause rearrangement, multi-identifier tags without independently confirmed internal partitions, and repeated words that the witnesses do not distinguish locally.

## Contextual definitions

The live audit verifies 8,250 additional passage-specific lexical definitions, bringing the KJV total to 33,054. Of the additions, 4,937 apply to previously aligned occurrences and 3,313 apply to new alignments. The Old Testament adds 6,832 and the New Testament adds 1,418. All 24,804 previous lexical definitions and all 3,828 previous grammar explanations retain their wording and source labels. There are 4,495 separately counted grammar explanations after 667 additions.

The 500 most frequent word forms now have 326,224 alignments, up by 21,243, and 30,698 linked lexical definitions, up by 7,490. A total of 382,931 aligned KJV words still await passage-specific lexical definitions. The 10,000-definition objective was pursued with constituency, speech, role, location, ritual, historical English, and numeral rules. The remaining candidates include expressions where the preceding or following words leave the sense or referent ambiguous. [Priority-form and definition evidence](shell-102-kjv-inventory.json)

Each added rule checks the selected printed word, its verified original-language owner, compatible morphology, and the enclosing phrase or construction. For example, Genesis 1:16 treats *two* as the count in *two great lights*. The numeral rule requires a separately aligned noun for what is counted. Other frames distinguish bringing or taking from location, authority, and ritual contexts. Webster’s historical entry for *meat* supports its older sense of food in *meat offering*. The earlier, narrower rules keep priority. Old Testament implicit renderings and general dictionary lookups remain outside the linked lexical totals. [Contextual classification source](../js/word-study/alignment.js), [Webster entry data](../data/word-study/me.json)

## Corpus preservation

The original 763,715-occurrence KJV denominator remains intact, with 27,054 supplied words kept outside that denominator. Seventeen books and 205 chapters retain complete literal alignment. The 39-book Old Testament inventory distinguishes 74,066 direct occurrences, 165,579 shared or grammatical occurrences, 115 multi-token or compound occurrences, and 796 established implicit renderings. It reports 346,853 unresolved eligible occurrences and zero verified alternate or adjacent Old Testament occurrences under these classifications. [Old Testament scope inventory](shell-102-kjv-ot-adjudication.json)

The live comparison preserved all 176,225 literal Greek alignments, 81 implicit explanations, and zero pending occurrences across 27 books. The 104 Greek review shards match Shell 101 byte for byte. The comparison preserved 45,648 previously published groups and 49 stored notes across 16,447 verses and 1,033 review chapters. The other eight Reader translation inventories, layout and startup assets, accepted WEB evaluation positions, original-language witnesses, and standalone Ethiopian collection passed preservation checks. [New Testament disposition ledger](shell-99-kjv-nt-adjudication-status.json), [27-book New Testament source inventory](shell-99-kjv-nt-review.json)

## Reproduction

The evidence auditor uses Shell 101's pinned STEP directory, Berean TSV, ASV per-book USX, CrossWire OSIS, Scrivener JSON and notice, Clear.Bible directory, ULT v92 and UHB v3.0.0 in that order. Keep Shell 101's review catalog, combined route and alignment module in a separate baseline. Use separate compiler snapshots so a source comparison never reads the current pass as its own evidence.

~~~text
node tools/audit-kjv-ot-sequence.js <pinned inputs> <initial evidence> all <Shell 101 baseline> --clauses
node tools/publish-kjv-ot-sequence.js <Shell 101 baseline> <initial evidence> <initial manifest> --snapshot <first snapshot>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <edge evidence> all <first snapshot> --clauses --clause-edges
node tools/merge-kjv-ot-clause-evidence.js <two-pass evidence> initial=<initial evidence> edges=<edge evidence>
node tools/publish-kjv-ot-sequence.js <Shell 101 baseline> <two-pass evidence> <second manifest> --snapshot <second snapshot>
node tools/audit-kjv-ot-sequence.js <pinned inputs> <anchor evidence> all <second snapshot> --clauses --clause-edges
node tools/merge-kjv-ot-clause-evidence.js <final evidence> initial=<initial evidence> edges=<edge evidence> anchors=<anchor evidence>
node tools/publish-kjv-ot-sequence.js <Shell 101 baseline> <final evidence> <verified manifest> --check
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-102-corpus.js <Shell 101 baseline> <verified manifest> <final evidence> --check
~~~

The three source files and merged evidence reproduced exactly. SHA-256 values are below.

| Evidence | SHA-256 |
| --- | --- |
| Initial comparison | ac06dd8d9f1247444f0d9ba91a94858c1ae9dfca080d8bb057a3eea8f6216343 |
| Edge and anchored comparison | 7a146edea8b88ead3d693567cb825a1974d2ba4ba56fd904efaafe857a4078e2 |
| Final anchored comparison | 350c502a5dee2fb7629ba9a8797f627d8c18211603f4a670b213ce8b2e81ad91 |
| Consolidated evidence | f7941d56a291c218f29a53a04ccf55190e807968794a415d7c1620a14dbc4ad5 |
| Runtime publication manifest | c6d3ce55050ed7ac80938ef24919a39a51881391e6a439db5f73b26141fcaf1a |

## Local verification

| Check | Result | Exit |
| --- | --- | ---: |
| Frozen runtime and earlier scopes | 14,700 pinned runtime assets. All 104 Greek shards, prior rows and the existing local diagnostic match their accepted bytes. | 0 |
| Independent source replay | Three full Old Testament passes and the combined inputs match exactly | 0 |
| Compiler and positional editorial replay | 1,034 runtime files and 73 editorial cases match | 0 |
| Live KJV corpus and other editions | All 66 KJV books, eight other Reader editions and the Ethiopian inventory checked | 0 |
| New Testament preservation replay | 508 prior dispositions, 27 books and the historical closeout tags match | 0 |
| Asset, service worker, Ethiopian education and reading-plan checks | Passed | 0 |
| Node unit regression | 590 passed | 0 |
| Initial focused Chromium run | One of five passed. Four test selectors required an offset before the Reader assigned it. | 1 |
| Corrected focused Chromium run | Five of five passed with exact offsets asserted after activation | 0 |
| Corrected historic upgrade replay | Four of four passed from caches 43 and 101 | 0 |
| Consolidated one-worker Chromium regression | 742 of 744 passed. Two canonical-offset fixtures held obsolete availability expectations. | 1 |
| Corrected canonical-offset replay | Five of five passed on the same frozen runtime | 0 |
| Cold-load Chromium benchmark | Twelve interleaved samples completed at the original gold assertion deadline | 0 |

The consolidated browser suite covered the accepted Word Study and related Reader regressions, legacy cached Word Study from caches 78–97, and cross-tab and offline migration scenarios from caches 43–45 and 98–101. Its two failures were Isaiah 53:5 and Genesis 35:18. The existing tests expected alignment to be unavailable for *healed* and *Benjamin*. Shell 102 verifies Hebrew token 10, the passive *nirpa*, and Hebrew token 13, the proper name *Benjamin*, respectively. The corrected cases require the exact form and position, gold and reverse highlighting, and focus return. They retain the earlier Scripture text, punctuation and supplied-word assertions. All five cases in that fixture family passed at the original deadlines.

The wider Chromium attempt was interrupted after 196 completed cases and seven cache-fixture failures. Those fixtures still used the Shell 101 active cache name. The repeat with the shared active-cache name reached case 198 and exposed a separate historical upgrade fixture constant for the current version and a stale exact alignment-module digest. That run was interrupted after 13 observed fixture failures. Both interrupted sessions returned 1. The tests now use one current-cache version pin, a checked Shell 102 module digest, and the original historic versions. The four targeted recovery cases exited 0, including the Shell 101 cross-tab upgrade and cached Word Study replay. All browser assertion deadlines were retained.

The preflight catalog command omitted its required write flag and exited 1. The explicit build and check both passed. The first implicit inventory comparison omitted the verified-English context flag and exited 1. The corrected audit confirms the exact printed text and offsets before supplying the same flag the Reader uses. Every published explanation was available without a gold owner. The first New Testament comparison omitted the historical checkpoint argument. It reproduced all 508 statuses, and the corrected invocation also reproduced the checkpoint tags and complete accepted inventory.

## Performance and offline behavior

Startup Chromium loaded 22 scripts totaling 290,674 decoded bytes, within the 290,914-byte budget. Both cold profiles made zero alignment requests before selection and ten afterward. The combined route measured 67,887 decoded bytes, eight more than Shell 101. The lazy alignment module grew from 316,240 to 369,520 decoded bytes with the additional contextual rules. The constrained profile used 120 ms latency and 800,000 bytes per second download throughput. [Benchmark traces](shell-102-kjv-benchmark.json)

| Cold selection | Shell 101 alignment bytes | Shell 102 alignment bytes | Shell 101 / 102 median to gold |
| --- | ---: | ---: | ---: |
| 2 Corinthians 8:14, *now* | 185,240 | 185,248 | 175.5 / 208.4 ms |
| Exodus 7:1, *LORD*, constrained | 248,046 | 252,443 | 2,855.1 / 2,855.8 ms |

The ordinary profile’s measured median increased by 32.9 ms, with overlapping ranges across three samples per build. The constrained median differed by 0.7 ms with the larger Exodus review chapter. These are local observations at that sample size. The browser suite passed nonblocking native-language loading, focus protection, translation isolation, offline first use and reload, historic cache upgrades, and the 52-asset precache and 59-entry Word Study cache policy.

## Hosted verification

Cloudflare Pages reported success for runtime commit 323789876263272ed75aa35d547cbf7f86161376. All 1,042 hosted files matched that commit, and the homepage returned a noindex X-Robots-Tag. The checksum verifier and the eight-case one-worker Chromium replay both exited 0. The replay included repeat resolution and offline reload, the complete jussive phrase, Aramaic reverse scope and focus return, an English article without gold highlighting, a passage-specific numeral definition, and retained New Testament witness and offline behavior. [Development preview](https://51dc04f4.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/143481623405), [complete hosted verification record](shell-102-hosted-verification.json)

## Targeted physical acceptance

The project owner confirmed both Shell 102 device checks passed on December 2, 2026.

1. **Passed · Android touchscreen, KJV Genesis 1:6.** Tap the first and last *waters*. Verify Hebrew token 6 and token 11 respectively. Tap token 11 to highlight only the last occurrence of *waters*. Close Word Study, reload offline with KJV retained, and repeat.
2. **Passed · Android TalkBack, KJV Ezra 4:13 and Genesis 4:16.** In Ezra, activate the *and* before *the walls*. Verify Aramaic token 10 is announced, activating it highlights *and the walls*, and closing returns focus to *and*. In Genesis, activate *the* in *the land of Nod*. Verify the definiteness explanation is available and no original token turns gold.
