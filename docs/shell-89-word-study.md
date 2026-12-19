# Shell 89 KJV Word Study

Shell 89 completes 2 John and adds verified Hebrew and Aramaic links throughout the KJV Old Testament. The accepted Shell 88 hosted runtime is `5b5e57321e59c41f91f76b74a38dbfa6dbb41863`. The engineering documentation baseline is `ec19fe84ebd8f723c65482fef7dfe0ef82816767`. [Shell 88 hosted Android and TalkBack results](shell-88-word-study.md).

## Coverage

| KJV scope | Eligible words | Verified Shell 88 | Verified Shell 89 | Added | Shell 89 coverage |
| --- | ---: | ---: | ---: | ---: | ---: |
| New Testament | 176,306 | 170,671 | 170,881 | 210 | 96.92% |
| Old Testament | 587,409 | 12,954 | 36,419 | 23,465 | 6.20% |
| All 66 books | 763,715 | 183,625 | 207,300 | 23,675 | 27.14% |
| 500 KJV priority forms | 626,626 | 148,765 | 166,408 | 17,643 | 26.56% |

| KJV scope | Displayed verses | Fully aligned, before → after | Partially aligned, before → after | Unaligned, before → after | Eligible words remaining |
| --- | ---: | ---: | ---: | ---: | ---: |
| New Testament | 7,957 | 6,885 → 6,887 | 1,001 → 1,012 | 71 → 58 | 5,425 |
| Old Testament | 23,145 | 55 → 57 | 3,119 → 9,339 | 19,971 → 13,749 | 550,990 |
| All 66 books | 31,102 | 6,940 → 6,944 | 4,120 → 10,351 | 20,042 → 13,807 | 556,415 |

Fully aligned books are Ephesians, James, 2 John and Jude. The number of fully aligned chapters rose from 27 to 28, with the addition of 2 John 1. Two more Old Testament verses are complete in 1 Chronicles 6 and 23. The [coverage inventory](shell-89-coverage.json) accounts for all 66 books and every chapter. The [NT pending ledger](shell-89-kjv-pending.json) records all 1,070 incomplete verses, remaining span coordinates, and the strict CrossWire result where available. The 27,054 marked supplied occurrences remain outside the eligible denominator.

## Old Testament import

CrossWire furnishes the installed KJV English tag scope, checked against the exact Reader spelling, nearby word frame and supplied text boundaries. The Berean publisher's positional interlinear must independently attach the same unique English phrase to a unique original token. Both the interlinear witness and unfoldingWord Hebrew Bible must map through mandatory ordered anchors into the installed witness. The English group, native spelling, lexical identity, language, position and supported morphology must agree. The immediately enclosing native positions also have to remain consecutive. Strong's identifiers alone cannot establish a position. Repeated English phrases or repeated native identities, competing owners, changed negation and unsupported supplied words prevent publication.

The Old Testament lanes published groups in 6,186 Hebrew and 73 Aramaic verses, across all 39 KJV Old Testament books. The English tags available through STEPBible's KJV module come from the same CrossWire distribution. That module and the computed CrossWire-based alignments in kitcosby/bible-project do not provide independent KJV phrase evidence. OSHB positions and morphology remain useful witness evidence. The largest gains were in 1 Chronicles (+2,359 words), 2 Chronicles (+1,989), Genesis (+1,881), Jeremiah (+1,669), Ezekiel (+1,641) and Isaiah (+1,411). The next route to complete Old Testament chapters and books is edition-specific KJV English scope evidence paired with positions and a documented linguistic review process. [STEPBible KJV provenance](https://www.stepbible.org/version.jsp?version=KJV) · [Computed dataset provenance](https://github.com/kitcosby/bible-project) · [OSHB morphology and license](https://hb.openscriptures.org/).

## New Testament import and completion

The sparse Greek pass validates exact KJV English frames and ordered Greek spelling, lexical identity and morphology. It treats missing or contested positions as holes, and requires an intact, unique native frame around each accepted group. It recovered sufficient evidence for 13 formerly unaligned verses to gain coverage. The newly added original token positions do not replace the installed witnesses. The import preserves the earlier labeled Robinson Textus Receptus, Scrivener 1894 and manuscript-specific override paths.

- In 2 John 1:5, the first-person KJV clause *I wrote* renders the installed participle γράφων. The comparative *though* shares the existing *as* link to ὡς. The rule pins the installed participle and its position, including the distinction from CrossWire’s finite form. [Cambridge Greek Testament](https://www.bibliaplus.org/en/commentaries/236/cambridge-greek-testament-for-schools-and-colleges-commentary/2-john/1) · [NET note on the comparative clause](https://study.bible.org/byverse/2%2BJohn%2B1%3A5?side=studies).
- In 2 John 1:8, one ἵνα governs the two coordinated clauses. The second *that* shares the first conjunction’s grammatical scope. The full English frame, first *that* ownership and installed Greek witness are pinned. Both occurrences preserve their own English coordinates. Robertson discusses the same purpose construction in a witness whose subjunctives differ in person. The importer uses only the installed KJV witness coordinates. [Robertson’s Word Pictures](https://truthaccordingtoscripture.com/commentaries/rwp/2-john-1.php).
- Philemon 1:9 *Yet* remains eligible and unresolved. A published analysis places the concessive force in the participle ἔχων in verse 8. A reviewer must adjudicate the scope of the English contrast and whether it warrants a cross-verse grammatical link. [Philemon 8–21 commentary](https://www.evangel.edu/wp-content/uploads/2023/08/Philemon-The-Power-of-Grace-A-Commentary-on-Philemon-8-21-by-Anissa-Martin.pdf).
- Titus 1:1 *is* remains eligible and unresolved. The Greek article and prepositional phrase modifies *truth*. Robertson and the Cambridge commentary differ on the semantic force of the preposition, while both parse the underlying phrase without an overt copula. An independent reviewer must adjudicate the English copula’s grammatical coverage before eligibility changes. [Robertson](https://ccel.org/ccel/robertson_at/word.xx.i.html) · [Cambridge Greek Testament](https://www.truthaccordingtoscripture.com/commentaries/cgt/titus-1.php).
- In 1 John 2:23, the remaining nine words belong to the historically marked second clause. The installed witness ends at token position 8, ἔχει. After the matching first clause, Scrivener 1894 supplies positions 9–16 in the same verse, from ὁ to the second ἔχει. GOD4.us displays nested brackets around the English clause, and only the inner *but* is marked supplied. A nearby unclaimed position in 2:24 is insufficient evidence. Publishing a supplement requires an explicit same-verse alternate-witness path that preserves the first clause’s witness and a verified map of the second clause, including the historically supplied connective. [History of the English brackets](https://rsc.byu.edu/study-faith/chapters-verses-punctuation-spelling-italics-king-james-version) · [Scrivener and Stephanus comparison](https://dbts.edu/2020/09/24/which-textus-receptus-a-critique-of-confessional-bibliology/).

Of the 58 unaligned NT verses, 32 have English or supplied-boundary differences, 23 have ordered Greek witness differences, two are missing positions, and one has an incomplete sequence. Among the 1,012 partially aligned verses, 406 still have witness differences, 293 have unresolved morphology, 206 have a position-compatible source with English gaps or disputed group ownership, 93 have English boundary differences, ten are missing positions, and four have incomplete native sequences. The pending ledger separates those cohorts and provides the individual reference and exact unresolved spans for book completion. After Philemon and Titus, the nearest incomplete books are 2 Thessalonians (5 verses, 12 words), 3 John (6 verses, 15 words), and 1 John (8 verses, 24 words). Published sources corroborate the 2 John analysis. Fresh independent linguistic review of either those decisions or the wider generated corpus is pending.

## Contextual English

The KJV has 1,298 linked passage-definition occurrences, up from 1,137. Its 500 most frequent forms all have some verified coverage. Together they have 1,131 linked definitions, up from 992. New rules cover archaic forms such as *succour*, *nephews*, *let*, *meet*, and *leasing*, and ritual and material terms such as *meat offering*, *ephah*, *hin*, and *tabernacle*. A rule is displayed only when the selected English occurrence, passage or local frame, native lexical identity and morphology agree. Definitions such as *families*, *conversation*, *prevent* and *scrip* remain available where their verified passage conditions hold. [Historical KJV usage](https://byustudies.byu.edu/online-book/essential-tools-for-understanding-the-new-testament/a-king-james-vocabulary-lesson).

The five Reader-wide forms still lacking a verified KJV match are *its* at Leviticus 25:5, *brothers* in the plural possessive at Numbers 36:11, *listen* at Isaiah 49:1, *loving* at Proverbs 5:19, Proverbs 22:1 and Isaiah 56:10, and *news* at Proverbs 25:25. These need group-level evidence distinguishing reflexive or pronominal expressions, the possessive and its construct chain, separate imperative forms, and the different senses of *loving*.

## Reproducibility and preservation

The [publication manifest](shell-89-alignment-publication.json) pins CrossWire, Scrivener, ULT v92, UHB v3.0.0, UGNT v0.34, Berean, and every output file. Run `node tools/import-word-study-extensions.js <crosswire-osis> <scrivener-json> <scrivener-notice> <ult-directory> <uhb-directory> <ugnt-directory> <berean-tsv> <fresh-output-directory> <manifest> expansion` with the pinned inputs. A fresh second run produced an identical manifest at SHA-256 `aa681855073200ad4e6d029ae694833f736b28bf2603a7a2c4a0f8bda766ac97`. See the [dataset notice](../data/word-study/alignment/kjv-expansion/NOTICE.md) for attribution and distribution terms.

The new catalog contains 12,874 accepted groups in 6,275 verses, including 6,235 verses newly containing a group. Candidate filtering skipped 39,295 already-covered groups, withheld 1,650 overlapping groups and rejected 198 ambiguous groups. These counters are screening events. Existing KJV group and witness objects remain in place when the new catalog adds a group. The eight other Reader editions retained identical corpus and priority inventories. The standalone Ethiopian inventory and all 33 protected WEB passages were preserved.

The data adds 5,710,604 raw bytes across 894 chapter files plus the index. The sum of gzip sizes is 1,834,010 bytes. The index is 23,254 bytes raw and 6,463 bytes gzip, with a maximum raw chapter size of 46,046 bytes. These are lazy requests. The index is consulted after KJV word selection and chapter data is fetched only for an indexed chapter. The runtime cache protects ten catalog indexes and leaves room for 40 chapter or variant entries when all ten indexes are cached.

## Verification

The complete unit run passed 544 checks. The final focused replay passed five cases, including a new negative test that distinguishes the sanctuary from Korah’s dwelling. Asset validation checked 36 local references, syntax for 22 JavaScript files, the PWA worker and manifest icons, and the generated metadata for all nine editions. The corpus audit reproduced the coverage inventory and checked previous KJV group and witness object identity on every supplemented verse.

The initial Chromium run passed 61 of 62 targeted cases, including all 11 Shell 88-to-89 upgrade cases. The Shell 64 asset comparison attempted to read current assets missing from its in-memory fixture. The corrected check reads fixture-only assets from disk and passed with the original exact byte assertions. The Shell 88 pin passed again against the final runtime after the sanctuary sense guard.

The preservation run passed 95 of 97 cases, including the Ethiopian chapter navigation and simulated Read Aloud cases. Both failing cases passed on targeted replay. Genesis 14:8 had an outdated unaligned expectation. Its corrected test verifies the new *of Siddim* group and still requires the marked *is* to remain unlinked. A later offset sweep found that the 1 John 2:23 check could assert against the panel before the original-language results appeared. The fixture now waits for those results and verifies that *Whosoever* retains its existing link, while *but* and the final *also* remain unlinked. The corrupt Textus Receptus fixture failed to show its fallback original-language panel in the initial run. The revised fixture serves a deliberately corrupted response from a pinned JSON file and verifies that the browser received it before checking the fallback.

The cache replay passed Genesis 14:8, the Genesis 1:4 offline reload, and cache eviction followed by offline recall. Intermediate replays failed to show the Hebrew highlight within the test deadline. The trace showed that online Reader initialization, translation switching, and the theme toggle consumed most of the 20-second budget. The final fixture starts with a saved KJV passage and dark preference, verifies service-worker control and all required cache entries, and tests the full offline reload and highlight. It passed three consecutive runs within the original deadline (5.7, 13.1, and 4.8 seconds).

The homepage audit measured 290,674 decoded startup JavaScript bytes, within the 290,914-byte budget. The KJV browser cases observed zero alignment requests before word selection. Browser runs used one worker and the configured test deadlines.

One offset replay spent 17.3 seconds in shared Reader setup before its first word selection. The focused offset fixtures now open the saved KJV passage directly and keep the same 20-second deadline, canonical text checks, alignment assertions, and focus-return checks. All five offset cases passed on the final replay.

Cloudflare built the [Shell 89 preview](https://3885ef7f.god4-us.pages.dev/#companion) from runtime commit `35a45705272025da237bcbb69c4b1694e5202305`. The hosted homepage and worker returned HTTP 200. The worker identified Shell 89, and the served 2 John chapter matched the published SHA-256. Hosted Chromium navigation timed out even when waiting only for the initial response. Interactive browser checks passed against the local candidate. The three reported hosted Android and TalkBack checks passed.

## Physical acceptance

The owner confirmed all three hosted Android and TalkBack checks in [draft PR #131](https://github.com/whodax/god4-website/pull/131). Recorded November 28, 2026 for runtime `35a45705272025da237bcbb69c4b1694e5202305`.

| KJV passage | Selection | Android and TalkBack |
| --- | --- | --- |
| Genesis 1:4 | darkness | Pass |
| 2 John 1:8 | second “that” | Pass |
| Leviticus 8:10 | tabernacle | Pass |
