# Shell 97 KJV contextual definitions and corpus alignment

Shell 97 continues the accepted Shell 96 documentation commit `28479d211e389ca470e46beec524776839d924b4` and hosted runtime `adb932eebf867bebf672861b13d72f5fd782c705`. The project owner confirmed all three Shell 96 touchscreen and TalkBack checks on November 29, 2026. [Shell 96 physical acceptance](shell-96-word-study.md#physical-acceptance-results).

## Verified coverage

| Measure | Shell 96 | Shell 97 | Change |
| --- | ---: | ---: | ---: |
| Verified KJV occurrences | 303,069 | 317,682 | +14,613 |
| Verified New Testament occurrences of 176,306 | 175,617 | 175,786 | +169 |
| Open New Testament occurrences | 689 | 520 | −169 |
| Fully aligned New Testament verses | 7,598 | 7,663 | +65 |
| Partially aligned New Testament verses | 359 | 294 | −65 |
| Completely unaligned New Testament verses | 0 | 0 | 0 |
| Verified Old Testament occurrences of 587,409 | 127,452 | 141,896 | +14,444 |
| Complete KJV books | 16 | 16 | 0 |
| Complete KJV chapters | 117 | 131 | +14 |
| Passage-specific definition occurrences | 7,961 | 12,075 | +4,114 |
| Verified occurrences within the 500 priority forms | 241,636 | 252,925 | +11,289 |
| Linked definitions within the 500 priority forms | 7,088 | 10,921 | +3,833 |

New Testament coverage is **99.71%**. Old Testament coverage is **24.16%**. Newly complete chapters are Acts 25, 1 Corinthians 1, 9, 12 and 15, 2 Corinthians 1, 2, 4, 5, 8, 10, 12 and 13, and Revelation 12. All 16 previously complete books retain their coverage. [66-book inventory](shell-97-coverage.json), [New Testament residual ledger](shell-97-kjv-pending.json).

### Complete books and chapters

The corpus audit confirms 74 complete chapters in these 16 complete books: Romans (16), Galatians (6), Ephesians (6), Philippians (4), Colossians (4), 1 Thessalonians (5), 2 Thessalonians (3), 1 Timothy (6), Titus (3), James (5), 1 Peter (5), 2 Peter (3), 1 John (5), 2 John (1), 3 John (1) and Jude (1).

| Book | Complete chapters in books with open alignment work |
| --- | --- |
| Matthew | 1, 3, 4, 8, 13, 15, 19, 28 |
| Mark | 11, 16 |
| Luke | 15, 17, 18, 20 |
| John | 2, 3, 9, 20 |
| Acts | 10, 14, 15, 16, 18, 22, 25 |
| 1 Corinthians | 1, 2, 8, 9, 12, 13, 15, 16 |
| 2 Corinthians | 1, 2, 3, 4, 5, 8, 10, 12, 13 |
| 2 Timothy | 2, 3, 4 |
| Hebrews | 1, 3, 4, 5, 6, 7, 8, 11, 13 |
| Revelation | 12, 15, 22 |

## Contextual definition development

Of the 4,114 new Scripture-context definitions, **2,924** apply to words that were already aligned in Shell 96 and **1,190** apply to newly aligned words. The new rules build on verified correspondence across the corpus. All 7,961 accepted definitions passed exact comparison. The Reader now provides passage-specific definitions for **3.80%** of its 317,682 verified KJV occurrences. Another **305,607** verified occurrences still need contextual definitions.

The rules combine the exact selected English token, an adjacent phrase or clause, and an authoritative native owner whose spelling and morphology were already validated at that position. Broader passage and book constraints resolve narrower distinctions when the surrounding phrase alone permits multiple senses. The conventions for definite, proper and common nouns remain separate from verbal morphology. The Reader gives established definitions precedence and uses its existing source and dictionary fallbacks when these new rules have insufficient evidence.

- *World* in *Saviour of the world* in John 4:42 refers to people collectively. *World to come* describes a coming age when the selected word belongs to `αἰών`. The collocation and Greek owner both govern the result. [John 4 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/joh4.pdf).
- *House* in *house of God* at 1 Chronicles 6:48 refers to a place of God’s presence or worship. The same Hebrew noun in *house of Saul* describes his family line. The ownership check also distinguishes *hand* as physical contact, custody or agency and *face* as bodily orientation, surface or presence. [Brown–Driver–Briggs](https://www.hebraisztika.hu/downloads/BDB.pdf), [Webster on hand](https://webstersdictionary1828.com/Dictionary/hand), [Webster on face](https://webstersdictionary1828.com/Dictionary/face).
- *Faith* can mean trust directed toward Christ, trust shown in seeking healing, or the teaching handed on to a community. *Walk* can describe literal motion or a manner of living. Patterns also distinguish God’s titles, names in historical narrative, cultic offerings, archaic intensifiers, law, judicial rulings, and the conduct described in the passage. [Webster on faith](https://1828.mshaffer.com/d/word/faith), [Webster on walk](https://m.egwwritings.org/en/book/1843.145114), [Webster on judgment](https://m.egwwritings.org/en/book/1843.571819), [Webster’s 1828 scholarly edition](https://chdr.cah.ucf.edu/projects/noah-websters-dictionary-online/).

The Reader separately labels **1,226 grammatical explanations** as Scripture grammar. These cover 684 personal-pronoun occurrences, 371 articles, 169 directional prepositions, and two words in the English third-person command *let him* in 1 Corinthians 14:28. Each explanation requires exact isolated ownership or a verified shared grammatical group. The lexical definition totals exclude those explanations.

All 500 priority forms retain a verified example. Of the 626,626 eligible priority occurrences, 252,925 are aligned, 10,921 have a linked contextual definition, and 373,701 still lack alignment. **4.32%** of aligned priority occurrences have a contextual definition. All 27,054 supplied-word exclusions, seven rare-form correspondences, 33 protected WEB coordinates, and two previously reviewed KJV-only Proverbs treatments retain their accepted behavior. [Complete inventory](shell-97-coverage.json), [Shell 95 rare-form evidence](shell-95-word-study.md).

## Old Testament development

The runtime verified **14,378 Hebrew** and **66 Aramaic** additions. The three new methods worked across the existing corpus:

| Method | Occurrences credited |
| --- | ---: |
| STEP Bible segmented English gloss or possessive scope | 8,529 |
| STEP Bible morphology notation with equivalent installed features | 5,833 |
| Agreeing independently positioned English phrase annotations | 863 |

Credits overlap when two methods support the same published occurrence. STEP Bible’s glosses provide independent English evidence. The installed witness and the STEP native text share the Leningrad tradition. The position and surface crosswalk verifies that the sources refer to the same word. The compiler requires exact native ownership and whole eligible KJV spans before publishing.

- The normalization models differences in how sources write the same native feature. STEP name subtypes map to the installed proper-name class. Its explicit construct-infinitive state maps to the construct form already encoded in OSHB. First-person notation preserves person and number. The whitelist also covers narrowly documented cases, including the subordinating conjunction *ki*, the Aramaic determined article suffix, and the lexical analyses of *tehom* and *Pharaoh*. The installed original-language records retain their full tags. [STEP Hebrew and Aramaic code reference](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Morphology%20codes), [OSHB morphology codes](https://hb.openscriptures.org/parsing/HebrewMorphologyCodes.html), [Brown–Driver–Briggs on tehom](https://biblehub.com/bdb/8415.htm).
- The gloss compiler retains the source’s expressed words and exact owner. When a STEP suffix gloss follows its noun in native order, the compiler moves that exact possessive to its position in the English phrase. It excludes marked source auxiliaries and checks that the KJV word is eligible. It validates positive frame agreement with positioned unfoldingWord and Berean where available. For example, *his brother* in Genesis 4:2 belongs to the one native possessive noun, and *wisdom* in Daniel 2:23 links to Aramaic token 8. [STEP Bible source and license](https://github.com/STEPBible/STEPBible-Data), [publication notice](../data/word-study/alignment/kjv-scopes/NOTICE.md).

The run decoded 39,817 notation matches and 3,824 subordinating-conjunction records. It normalized 43,007 segmented glosses and still withheld 33,101 STEP surface matches for morphology differences. The Berean scan reported 23,823 unsupported analyses. Other screening events include 2,911 complete-scope lexical conflicts, 27,120 positioned-frame lexical conflicts, 21,052 frames lacking second evidence, 1,860 uncorroborated affix scopes, 16 conflicting complete-scope positions, 528 conflicting framed positions, and 558 competing groups. The new consensus path screens more source frames than the prior run. Counts describe candidates, and multiple events can refer to one occurrence. Gender, number, person, stem, mood, construct and possessive disagreements still need evidence at the exact native position. **445,513 eligible OT occurrences remain.**

## New Testament development

The compiler reviewed all 689 occurrences across the 359 verses in the accepted residual ledger. The publication manifest retains exact English offsets, prior screening category, and the result for each candidate. [Occurrence review and publication manifest](shell-97-alignment-publication.json).

| Shell 96 screening category | Reviewed | Verified | Open |
| --- | ---: | ---: | ---: |
| Ordered Greek witness differs | 350 | 132 | 218 |
| Position-compatible | 168 | 22 | 146 |
| KJV English or supplied-word boundary difference | 119 | 1 | 118 |
| Morphology withheld | 36 | 10 | 26 |
| Missing position metadata | 16 | 4 | 12 |

- **2 Corinthians 1:6–7 and 8:13–14.** In the installed RP2018, the *stedfast hope* expression occurs in 1:6 and the *present time and abundance* expression occurs in 8:13. The KJV displays both in the next corresponding verses. Shared verse content remains local. The added groups retain exact adjacent native positions, including token 14 at 8:13 for *now* in 8:14. Scrivener and the interlinear confirm the clause wording and difference in boundaries. [2 Corinthians 1 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co1.pdf), [2 Corinthians 8 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co8.pdf).
- **1 Corinthians 7:34, 10:8 and 14:28.** The feminine substantival phrase owns the English *woman*, the complete native number owns *three and twenty*, and the second third-person imperative shares its native token with *let him*. These scopes preserve the established English rendering and boundaries. [1 Corinthians 7 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co7.pdf), [1 Corinthians 10 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co10.pdf), [1 Corinthians 14 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co14.pdf).
- **Acts and Revelation.** Acts 21:11 follows the independently verified ownership of *hands* and *feet* despite reversed native order. The complete number in Acts 27:37 covers *threescore and sixteen*. The pass also recovered independently positioned readings from Scrivener, including *angel* in Revelation 16:12 and *of the earth* in 16:14. The Reader retains separate source labels and existing witnesses. Acts has 63 words open and Revelation has 60. [Acts 21 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act21.pdf), [Acts 27 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/act27.pdf), [pinned Scrivener transcription](https://github.com/honza/textus-receptus/tree/2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32).

Eleven words remain in 1 Corinthians and five in 2 Corinthians. The remaining Hebrews connectives, Philemon’s *Yet*, and 2 Timothy’s *unto me* retain their accepted eligibility and unresolved status. The Shell 96 correction in Acts 4:7 stays intact. The Gospel residuals received the new evidence screening and remain open at their prior counts. [Final New Testament ledger](shell-97-kjv-pending.json).

## Reproduction and preservation

The build uses the pinned inputs in the publication manifest, checks every retained Shell 96 catalog file, and publishes only KJV groups. The English Bible files, supplied formatting and native witnesses retain their accepted bytes. The audit checked every newly published group and exact inventory and definition preservation across all nine Reader editions and the Ethiopian collection. The publication notice records source licensing and attribution.

```text
node tools/import-word-study-extensions.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md ULT-directory UHB-directory UGNT-directory BEREAN.tsv OUTPUT-DIRECTORY PUBLICATION.json corpus-evidence STEP-directory
node tools/audit-kjv-shell-86-pending.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md RESIDUAL.json
```

The final argument points to the pinned STEP Bible repository’s `Translators Amalgamated OT+NT` directory. The new 848 JSON artifacts total 7,031,784 raw bytes and 2,180,146 summed gzip bytes. The added index is 25,587 raw bytes and 6,752 gzip bytes, bringing all protected indexes to 288,004 raw bytes and 72,734 summed gzip bytes. The service worker protects 18 catalog indexes and retains room for 40 chapter and witness artifacts. The largest new chapter is Numbers 7 at 32,170 raw bytes and 5,124 gzip bytes. The publication manifest SHA-256 is `ddffb43faba0ccf6be5829a77bd1477cf252cb5eec0ef34ab9334f79283da8d3`.

## Automated verification

| Run | Result | Process exit |
| --- | --- | ---: |
| Unit tests | 589 passed | 0 |
| Asset and index validation | Passed | 0 |
| Corpus reproduction | 848 catalog files and the publication manifest matched byte for byte | 0 |
| Runtime integrity after browser verification | All 12,928 frozen file hashes matched | 0 |
| Original targeted browser run | 3 of 4 passed. The Genesis 4:2 gold-token assertion reached its 5-second deadline | 1 |
| Isolated Genesis 4:2 replay | 1 passed. The Genesis case also passed in the original 94-case run | 0 |
| Original local browser regression | 93 of 94 passed. The Leviticus 7:11 gold-token assertion reached its 5-second deadline | 1 |
| Exact Leviticus 7:11 replay | 1 passed with one worker and the original assertion deadline | 0 |
| Extended cold Leviticus 7:11 replay | 3 of 3 passed with one worker and the original assertion deadline | 0 |
| Full local browser rerun | 94 of 94 passed with one worker, including Leviticus 7:11 (5.4 minutes) | 0 |
| Startup and offline measurements | 6 passed | 0 |
| Upgrade and offline regression | 11 passed | 0 |
| Hosted checksums and robots header | 853 of 853 matched, homepage returned `X-Robots-Tag: noindex` | 0 |
| Original hosted browser regression | 4 passed | 0 |
| Hosted Leviticus 7:11 closeout | 1 passed. Cold loading to contextual definition took 1,294 ms | 0 |

In the original full run, the assertion after pressing Enter on *peace* timed out waiting for an aligned element. The locator found no aligned Hebrew token before the deadline. The published mapping assigns the selected English occurrence to Hebrew token 4 (H8002, `HTd/Ncmpa`). The exact fixture replay kept the 5-second assertion deadline and also passed its follow-up test of *world* in Ephesians 3:21.

```text
npx playwright test tests/word-study-kjv-residual.spec.js --grep "new KJV definitions follow the verified ritual and duration phrases" --workers=1
```

The three extended cold replays independently verified the KJV verse and selected word, the loading announcement followed by the definition, the Hebrew token's computed gold background, H8002 in the token details, both highlighting directions, and focus return after tapping **Close Word Study**. The definition appeared 605, 721 and 647 ms after the loading announcement. The original failure’s cause remains unconfirmed. The exact replay, three extended cold replays, hosted replay and clean rerun of the original suite give sufficient evidence to close this verification with the existing assertion deadline and runtime. The Windows rerun returned its process exit code after all tests finished.

The corpus audit matched the Shell 96 results for the other eight Reader editions and the Ethiopian collection. Browser coverage included Ethiopian Read Aloud, fullscreen, chapter controls, and picker focus, plus the shared Reader Word Study and offline paths. The upgrade suite covered 320, 390 and 1,280 px viewports, interrupted installation, offline use and multiple open tabs.

The full rerun matched all 94 original case titles. It used the existing local measurement instrumentation in `tests/word-study-kjv-scopes.spec.js`. The closeout commit contains the report and checksum record.

## Hosted verification and startup performance

The Cloudflare Pages preview serves runtime commit `560714a3b24eb4857553f2f00a06d125d639f4c9`. All 853 checked responses matched their Git blobs, including all 848 catalog JSON files and the checked runtime entry points. The four hosted browser cases exercised adjacent Greek alignment online and offline, the Genesis possessive scope, Daniel's right-to-left Aramaic panel, the 1 Corinthians grammatical explanation, and contextual definitions in John and 1 Chronicles. The hosted Leviticus replay independently passed the full loading, gold-token, definition, reverse-highlighting and close/focus sequence. [Runtime commit](https://github.com/whodax/god4-website/commit/560714a3b24eb4857553f2f00a06d125d639f4c9), [verified preview](https://ad7c893f.god4-us.pages.dev/#companion), [hosted checksum record](shell-97-hosted-verification.json).

Three cold measurements of KJV 2 Corinthians 8:14 recorded zero alignment requests before selection. First selection fetched 16 indexes and three shards, totaling 289,406 decoded bytes. Selection to gold took 380.7, 302.3 and 328.4 ms. The combined response JSON-read time was 71.6, 45.0 and 51.5 ms. The measured JavaScript heap grew by 2,420,444 to 2,475,100 bytes across the full interaction. Loader readiness took 17.2, 16.0 and 16.9 ms. Startup loaded 22 scripts totaling **290,674 decoded bytes**, 240 bytes below the 290,914-byte budget in all three runs.

After warming the resources, the Reader retained the adjacent Greek token, bidirectional highlighting and focus return offline. The catalog test verified that the cache protects all 18 indexes within its shared limit. These measurements were taken in desktop Chrome at the tested viewport and network conditions.

## Targeted device checklist

1. **Android touchscreen.** In KJV 2 Corinthians 8:14, tap *now*. Confirm the gold Greek token is token 14 at 2 Corinthians 8:13. Tap the token to highlight *now* again. Close Word Study, confirm focus return, then repeat with the chapter warmed and the Reader offline.
2. **Android touchscreen.** In KJV Genesis 4:2, tap *brother* and confirm that selecting the Hebrew token highlights *his brother*. In Daniel 2:23, tap *wisdom* and confirm Aramaic token 8 in the right-to-left panel.
3. **Android TalkBack.** In KJV 1 Corinthians 14:28, use the second *let* and confirm that the explanation identifies a third-person command and announces Scripture grammar. In John 4:42, select *world* and confirm the Scripture-context definition about people. Check the floating Close Word Study control and focus return.

## Physical acceptance results

The project owner confirmed all three Shell 97 hosted checks passed on November 30, 2026.

| Device check | Result |
| --- | --- |
| Android touchscreen, KJV 2 Corinthians 8:14 adjacent-verse correspondence | Passed |
| Android touchscreen, KJV Genesis 4:2 Hebrew possessive and Daniel 2:23 Aramaic alignment | Passed |
| Android TalkBack, KJV grammatical and contextual definitions | Passed |
