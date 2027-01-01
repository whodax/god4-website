# Shell 96 KJV Word Study alignment and contextual definitions

Shell 96 continues the accepted Shell 95 documentation commit `6fec269a91bd421a7c3b9c5191ba279b75a4e811` and hosted runtime `0ef2842bf05f22d2f9da90c68d3e183f23c9e3a9`. The project owner’s three Shell 95 Android and TalkBack passes are recorded in the Shell 95 report and draft PR #131. [Shell 95 physical acceptance](shell-95-word-study.md#physical-acceptance-results).

## Verified coverage

| Measure | Shell 95 | Shell 96 | Change |
| --- | ---: | ---: | ---: |
| Verified eligible KJV occurrences | 288,033 | 303,069 | +15,036 |
| New Testament verified of 176,306 | 175,348 | 175,617 | +269 |
| New Testament eligible occurrences remaining | 958 | 689 | −269 |
| Fully aligned New Testament verses | 7,499 | 7,598 | +99 |
| Partially aligned New Testament verses | 458 | 359 | −99 |
| Completely unaligned New Testament verses | 0 | 0 | 0 |
| Old Testament verified of 587,409 | 112,685 | 127,452 | +14,767 |
| Complete KJV books | 15 | 16 | +1 |
| Complete KJV chapters | 94 | 117 | +23 |
| Passage-specific definition occurrences | 6,780 | 7,961 | +1,181 |
| Verified occurrences of the 500 priority forms | 229,432 | 241,636 | +12,204 |
| Contextual definitions within the 500 priority forms | 5,920 | 7,088 | +1,168 |

Romans is fully aligned. Its 41 new occurrences bring the book to 9,124 verified eligible words. Acts gained 95 occurrences and has 95 remaining. Revelation gained 83 and has 124 remaining. Hebrews gained 28 and has five remaining. New Testament coverage reached **99.61%** and Old Testament coverage reached **21.70%**. Newly complete chapters are John 9, Acts 10, 14–16 and 18, Romans 1–4, 6–8, 10–11 and 16, Hebrews 3, 6–7, 11 and 13, and Revelation 15 and 22. [66-book inventory](shell-96-coverage.json), [New Testament residual ledger](shell-96-kjv-pending.json).

## New Testament investigation

The compiler revisited all 958 English occurrences from the Shell 95 ledger across 458 verses. The publication manifest retains their exact English offsets, original screening category, unused native positions, and resulting disposition. It records failed corroboration and arbitration where applicable. The final residual ledger records the exact English spans and still-unassigned local positions for the remaining verses. The two ledgers serve different purposes because a partially recovered verse can have a new screening status. [Occurrence review and publication manifest](shell-96-alignment-publication.json), [final residual ledger](shell-96-kjv-pending.json).

| Shell 95 screening category | Verses reviewed | Occurrences reviewed | Verified | Still open |
| --- | ---: | ---: | ---: | ---: |
| Ordered Greek witness differs | 225 | 516 | 166 | 350 |
| Position-compatible | 159 | 206 | 38 | 168 |
| KJV English or supplied-word boundaries differ | 32 | 155 | 36 | 119 |
| Morphology withheld | 27 | 49 | 13 | 36 |
| Missing position metadata | 11 | 22 | 6 | 16 |
| Incomplete Greek witness | 4 | 10 | 10 | 0 |

Independent exact positions resolved instances within all six categories. Two English occurrences in the former ordered-witness category had competing candidates and remain open after arbitration. The rest of the open occurrences need independent scope evidence. The rules encountered matching lemmas with different Greek forms, repeated forms with ambiguous order, and editorial spans that cannot be projected to the installed KJV boundaries. These checks distinguish recoverable position or metadata differences from genuinely different readings.

Greek screening now includes positioned Berean and STEP Bible scopes alongside unfoldingWord. Complete English scopes require matching native ownership and compatible morphology. Repeated English frames require independently positioned verification on both sides. The Greek witness matcher also locates complete, unique spelling, lexical and morphology tuples in both the installed witness and Scrivener. The offset from a previously verified Greek neighbor must agree in both. The grammatical subject rule requires a matching finite-person inflection, an established verb scope, and an independent English annotation that expresses the subject on the same token. It withholds candidates near an explicit native pronoun.

- **Romans 1:3–4, 1:9–10, and 3:25–26.** The KJV places *Jesus Christ our Lord*, *always in my prayers*, and *through the forbearance of God* before the installed Greek verse boundary. The panel displays each adjacent RP2018 reference and the original token position. Case, word order, and the verb that governs the phrase were checked in both verses. Romans 4:1 uses an accusative subject and infinitive for the English clause introduced by *that*. Romans 6:5 keeps the bracketed phrase excluded and links *of* to the verified genitive in *resurrection*. [Romans 1 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rom1.pdf), [Romans 3 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rom3.pdf), [Smyth on infinitives](https://grammars.alpheios.net/smyth/xhtml/body.1_div1.4_div2.21.html).
- **Hebrews 3, 9, 10, 11, 12 and 13.** The two occurrences of *more* in 3:3 have different comparative positions. The full expression *through all*, in Greek, supports *always* in 9:6 and *continually* in 13:15. Hebrews 9:8 shares the infinitive of *was … made manifest* with the English complementizer *that*. The paired duration words in 10:37 form one English phrase. The accusative duration in 11:23 is one native adjective. In 12:19, *any more* is part of the established verbal scope for adding further speech. The English connective *and* remains open at 2:3, 9:19, 10:37 and 12:1. *Also* in 9:16 remains open. The adjacent participles and predicates account for the clause relationships in those passages without furnishing separate native owners for those five words. [Hebrews 9 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/heb9.pdf), [Hebrews 10 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/heb10.pdf), [Smyth on circumstantial participles](https://grammars.alpheios.net/smyth/xhtml/body.1_div1.4_div2.22.html).
- **Acts 4:5–7.** Acts 4:6’s *were gathered together at Jerusalem* links to three positions in RP2018 Acts 4:5. In Acts 4:7, the accusative `αὐτούς` is the object *them*. The nominative plural participle owns *when they had set*. The two previously accepted English spans are preserved in the replacement groups, with one additional eligible word covered. Exact hashes and both former groups are required before applying the correction. Every other accepted group and native witness passed the audit. [Acts 4 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act4.pdf).
- **Acts 7:4, 9:33–35 and 11:28.** The installed text retains the ligatures in *Chaldæans* and *Æneas*. Complete display spans link to the native owner while the established Reader occurrence denominator is retained. *Saron* uses the exact alternate spelling and position in Scrivener. In 11:28 the preposition and article-noun phrase have separate positions, and *that there should* expresses the infinitive introducing the expected famine. [Acts 7 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act7.pdf), [Acts 9 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act9.pdf), [Acts 11 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act11.pdf).
- **Revelation 4:5, 9:16, 11:13, 15:3 and 18:2.** The thunder and voices scope retains both conjunctions and both nouns because the two witnesses order the nouns differently. *Hundred* participates in the complete numerical expression *two hundred thousand thousand*. In 11:13, *hour* uses Scrivener’s `ὥρᾳ`. RP2018 has a reading for *day* there. Scrivener separately supplies *of saints* in 15:3 and the second *is fallen* in 18:2. Existing alternate records retain their panel positions when the new witness token is appended. [Revelation 4 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rev4.pdf), [Revelation 9 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/rev9.pdf), [Scrivener pinned transcription](https://github.com/honza/textus-receptus/tree/2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32).
- **Philemon 1:9 and 2 Timothy 1:18.** *Yet* articulates a contrast already made by the surrounding appeal and *rather*. The local `δέ` belongs to the later phrase with *now*. In 2 Timothy, the English supplies a recipient for the verb *ministered*. The NET translators explicitly identify that recipient as implicit in Greek. These three occurrences remain eligible and unresolved. [Philemon 1 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/phm1.pdf), [NET 2 Timothy 1:18 translation note](https://classic.net.bible.org/verse.php/verse.php?book=2Ti&chapter=1&verse=18).

## Hebrew and Aramaic investigation

The STEP Bible TAHOT tables contain contextual English word glosses positioned in a Leningrad-based Hebrew source. Both native texts share the Leningrad tradition. Independent corroboration comes from STEP Bible’s English annotations. A candidate requires the same surface, lexical identity, morphology and forced native position, with an intact surrounding native frame. The independently positioned English scope must also match the tagged KJV construction. The compiler excludes bracketed English glosses and uncertain readings. Shell 96 pins all four TAHOT data files and both TAGNT files and records the CC BY 4.0 attribution. [STEP Bible source and provenance](https://github.com/STEPBible/STEPBible-Data), [data notice](../data/word-study/alignment/kjv-residual/NOTICE.md).

The Berean decoder accepts a conjunction followed by a fused preposition and article only when the resulting morphology exactly matches the installed code. The compiler also evaluates repeated frames with two verified flanks, independently agreeing reordered complete scopes, shared affix scopes, and construct-state complements with confirmed native positions. Disambiguation requires exact positions and surfaces in addition to Strong’s numbers. Reordered and bracketed repeated scopes supplied disagreement checks for recurring function words. Their standalone verified addition count was zero in this publication. [OSHB morphology codes](https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html), [Berean source tables](https://berean.bible/downloads.htm).

The runtime verified 14,678 new Hebrew and 89 new Aramaic occurrences. The manifest credits STEP Bible scopes for 14,603 occurrences, the compound and shared affix method for 230, and the separately confirmed construct method for one. Method credits can overlap. The decoder recovered 496 formerly unsupported Berean morphology records and left 23,823 with unresolved coding or linguistic differences. The scan reported 66,892 STEP Bible Hebrew or Aramaic surface matches with differing morphology, 12,439 complete-scope conflicts, 1,659 lexical conflicts in the newly screened frames, 2,536 construct candidates without the required complement evidence, 338 complete-scope position disagreements, 15 framed position disagreements, and 771 competing groups. These are screening events and some affect the same English occurrence. Earlier broad scans reported 14,639 without the required second source and 8,100 arbitration conflicts. Shell 96 tests the new paths against this population without treating the older event totals as recoverable English words. The OT still has 459,957 eligible occurrences without verified correspondence.

The review considered the public ASV interlinear’s documented LLM-assisted alignments and mixed data terms. Its review artifacts can point to passages worth examining. The published KJV groups use separately attributable positioned English and native evidence from the sources pinned in the manifest. [ASV project provenance and licensing](https://github.com/openbibleinfo/American-Standard-Version-Bible-Alignment-Data).

## Contextual definitions and priority forms

New definitions require the exact selected wording, contextual syntax, verified native owner and compatible morphology. The rules distinguish *hand* as physical action, power, custody or agency, and *face* as surface, attention or the physical face. They cover divine messages and titles, family descent, worship practices, life and death, and historical senses of *meat*, *quick* and *prevent*. Scripture-context results keep the existing source label and priority over general dictionary fallbacks. A grammatical attachment remains labeled as grammatical. [Webster on hand](https://webstersdictionary1828.com/Dictionary/hand), [Webster on face](https://webstersdictionary1828.com/Dictionary/face), [Webster’s 1828 scholarly edition](https://chdr.cah.ucf.edu/projects/noah-websters-dictionary-online/).

The audit matched all 6,780 accepted KJV definitions exactly. The 1,181 additions include 606 previously aligned words and 575 newly aligned words. Another 295,108 verified words still lack a passage-specific definition. All 500 priority forms retain a verified example. Of the 626,626 eligible priority occurrences, 241,636 are verified, 7,088 have contextual definitions and 384,990 remain open for alignment.

The seven previously reviewed rare forms, all supplied-word exclusions, and all 33 WEB evaluation controls remain protected. Shell 96 excludes those coordinates from its new catalog, so the dedicated KJV-only Proverbs decisions still come from Shell 95. The published catalog has only a KJV index and never serves another edition. The exact comparison covers all eight other Reader translations and the standalone Ethiopian collection. [Shell 95 rare-form evidence](shell-95-word-study.md), [full comparison inventory](shell-96-coverage.json).

## Reproduction

Use the exact source revisions and hashes in the manifest. The build checks every accepted Shell 95 artifact before publishing the new catalog. Point the final argument at the pinned STEP Bible repository’s `Translators Amalgamated OT+NT` directory.

```text
node tools/import-word-study-extensions.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md ULT-directory UHB-directory UGNT-directory BEREAN.tsv OUTPUT-DIRECTORY PUBLICATION.json residual-evidence STEP-directory
node tools/audit-kjv-shell-86-pending.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md RESIDUAL.json
```

The new catalog includes 882 JSON artifacts totaling 6,475,299 raw bytes and 2,052,925 summed gzip bytes. Its index is 24,183 raw bytes and 6,628 gzip bytes. All 17 protected indexes total 262,417 raw bytes and 65,982 summed gzip bytes. The largest new chapter is 1 Samuel 17 at 35,405 raw bytes and 8,816 gzip bytes. The service worker protects the index entries and retains capacity for 40 chapter or witness entries. The publication manifest SHA-256 is `a78da094aff99cc1e5436d0ef12d927a5d17e906e7e7d2bc153155d39db5411c`.

Three cold local Chromium runs measured 290,674 decoded startup JavaScript bytes across 22 scripts against the 290,914-byte budget. The Word Study loader became network-ready in 15.9, 19.3 and 16.1 ms. All three Romans runs made zero alignment requests before word selection. From keyboard selection to the gold token, the runs took 356.6, 365.4 and 373.5 ms. Each run requested 15 applicable catalog indexes and three shards, totaling 270,353 decoded bytes. Response JSON reads and parsing together took 61.3, 50.2 and 21.2 ms summed across requests. The browser’s used JavaScript heap grew by 2.42, 0.26 and 4.53 MB respectively during selection. Those values include the whole interaction and normal garbage-collection variation. They do not measure retained catalog memory in isolation. The new chapter data loads on demand. The cache test confirmed 17 protected indexes and 40 remaining entries. Warmed offline selection retained the adjacent source and English span.

## Regression and hosted preview

The nine-translation and Ethiopian inventory audit matched all eight other Reader editions and the standalone Ethiopian collection. It preserved all 6,780 accepted KJV definitions and verified that the Reader applied every newly published group. An early import rejected *at* in Acts 4:6 because the text search also found the sequence inside other words. The reviewed frame now requires *at Jerusalem*, and the importer verifies its full word boundary. The first corpus tally skipped verses with only the new catalog, so it underreported new OT coverage. The audit now includes the new index in its initial verse gate and matches the importer’s 15,036 additions. All 12,079 frozen runtime files matched their recorded checksums. Among the prior runtime assets, changes were limited to the service worker and the two lazy Word Study scripts. Playwright continued to own its static server.

| Check | Result | Process exit |
| --- | --- | --- |
| Full unit and static regression | 585 passed | 0 |
| Asset, service worker and translation metadata validation | Nine Reader translations validated | 0 |
| Independent import replay | All 882 artifacts and publication manifest reproduced byte-for-byte | 0 |
| Combined local Chromium regression | 90 passed | 0 |
| Repeated startup, first-use and offline checks | Six passed | 0 |
| Shell 95 installed cache upgrade | 11 passed at 320px, 390px and 1280px | 0 |
| Hosted HTTP verification | 887 files matched | 0 |
| Hosted Chromium | Five passed at 320px | 0 |

The first targeted browser process exited 1 after seven successes. The Daniel 2:3 fixture expected Aramaic, while the text at that location is Hebrew. The corrected fixture checks the two Hebrew positions and independently verifies Aramaic in Daniel 2:27. The first 1 Peter 1:15 check reached the general dictionary result before its five-second deadline. The isolated replay verified the installed Greek owner and the contextual definition, and it passed again in the 90-case suite. The final definition fixture checks new meanings contributed by Shell 96. The test deadlines were kept.

Cloudflare Pages built the exact draft-branch runtime `adb932eebf867bebf672861b13d72f5fd782c705`. The homepage returned `X-Robots-Tag: noindex`. HTTP verification matched the homepage, service worker, lazy Word Study scripts, catalog notice, and all 882 new JSON files against the runtime commit’s Git blobs. [Cloudflare preview](https://7cfb7735.god4-us.pages.dev/#companion), [hosted checksum record](shell-96-hosted-verification.json), [draft PR #131](https://github.com/whodax/god4-website/pull/131).

Hosted Chromium verified the adjacent Romans token and warmed offline highlighting, the Acts 4:7 ownership correction, the Scrivener label in Revelation 11:13, the Hebrew compound and repeated-word positions and separate Aramaic position, and the new definitions in Leviticus 7:11 and Ephesians 3:21.

## Targeted device checklist

1. **Android touchscreen.** In KJV Romans 3:25, tap *forbearance*. Confirm that the gold Greek token is token 3 at Romans 3:26. Tap the Greek token to highlight *forbearance* again. Close Word Study, confirm focus return, and repeat after warming KJV and reloading offline.
2. **Android touchscreen.** In KJV Genesis 1:5, tap *darkness*. Tap its Hebrew token and confirm that the complete phrase *and the darkness* highlights. In Daniel 2:27, tap *magicians* and confirm Aramaic token 13 in the right-to-left panel.
3. **Android TalkBack.** In KJV Acts 4:7, compare *they* and *them*. The first announces Greek token 2 and the second Greek token 3. In Revelation 11:13, *hour* announces token 5 with the Scrivener 1894 alternate-clause label. Verify the floating Close Word Study control and focus return.

## Physical acceptance results

The project owner confirmed all three hosted checks passed on November 29, 2026, on runtime `adb932eebf867bebf672861b13d72f5fd782c705`.

| Check | Input | Result |
| --- | --- | --- |
| KJV Romans 3:25 adjacent verse correspondence | Android touchscreen | Pass |
| KJV Genesis 1:5 and Daniel 2:27 | Android touchscreen | Pass |
| KJV Acts 4:7 and Revelation 11:13 | Android TalkBack | Pass |

The checklist used touchscreen and TalkBack. GOD4.us microphone testing was outside its scope.
