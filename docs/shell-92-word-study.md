# Shell 92 KJV corpus completion

Shell 92 continues from the accepted Shell 91 hosted runtime `e250fcebe670abc8a3cfb548ae95785e78bade77` and documentation commit `b5d68ccea14bb2d1eb3e5e7d0c6f3fb16040b0fb`. The [Shell 91 report](shell-91-word-study.md#hosted-android-and-talkback-acceptance) and [draft PR #131](https://github.com/whodax/god4-website/pull/131) record the three November 28 physical Android and TalkBack passes.

## Verified KJV progress

| Measure | Shell 91 | Shell 92 | Change |
| --- | ---: | ---: | ---: |
| Verified eligible occurrences, of 763,715 | 210,971 | 214,006 | +3,035 |
| Verified New Testament occurrences, of 176,306 | 171,184 | 172,614 | +1,430 |
| Eligible New Testament occurrences still open | 5,122 | 3,692 | -1,430 |
| Fully aligned New Testament verses | 7,041 | 7,130 | +89 |
| Partially aligned New Testament verses | 858 | 809 | -49 |
| Completely unaligned New Testament verses | 58 | 18 | -40 |
| Verified Old Testament occurrences, of 587,409 | 39,787 | 41,392 | +1,605 |
| Old Testament verses with verified alignment | 9,824 | 10,026 | +202 |
| Fully aligned KJV chapters | 35 | 44 | +9 |
| Verified passage-specific definition occurrences | 1,691 | 1,995 | +304 |
| Verified priority-form occurrences, of 626,626 | 169,337 | 171,486 | +2,149 |
| Linked definitions within the 500 priority forms | 1,211 | 1,430 | +219 |

1 John and 2 Thessalonians are now complete. The nine newly complete chapters are Matthew 3, 4 and 19, John 3, 1 Corinthians 13 and 16, Galatians 1, 2 Thessalonians 3 and 1 John 2. All five previously complete books retain full coverage. All 27,054 supplied-word exclusions are preserved. See the [66-book inventory](shell-92-coverage.json) and [New Testament residual ledger](shell-92-kjv-pending.json).

## Greek correspondence

- Historical KJV spellings had prevented whole-verse comparison even when every difference was visibly editorial. The new projection recognizes specific equivalents such as *Cesarea* and *Caesarea*, *Judea* and *Judæa*, and *cannot* and *can not*. The full normalized verse must agree, including punctuation and supplied markers. Each emitted range maps back to complete words in the unchanged installed text. A word inside a normalized compound is ineligible unless the full group can be carried safely. The native position, inflection and spelling checks still apply.
- When the tagged Greek and installed witness differ, the existing ordered crosswalk checks shared positions. A second path tries the independently positioned unfoldingWord Greek annotation when the CrossWire English tag and the complete English scope of the annotation agree uniquely. Ordered native matches must preserve scope, identity, spelling and morphology. No entry is inferred from a Strong's identifier alone. The existing same-verse, cross-verse and Scrivener source rules remain active.
- The Shell 91 ledger contains 916 incomplete verses. The new import attempted 915. Acts 8:37 uses a dedicated manuscript variant, and its two unresolved words remain outside the general import. Of the 58 verses with zero coverage, 32 are now complete and eight are partially aligned. Of the prior 858 partial verses, 57 are now complete. The remaining 18 unaligned verses contain 14 ordered witness differences, three English or supplied-boundary differences, and one missing position record.
- At 1 John 2:5 the two *him* occurrences refer to different Greek words. The first corresponds to the demonstrative at zero-based native position 9. The final *him* corresponds to the personal pronoun at position 20, formerly attached to *we*. The demonstrative at position 16 is part of *hereby* with its preposition. The first-person plural verb at position 21 expresses *we are*. The genitive phrase at positions 12 and 13 expresses *of God*. The repair verifies exact English and native witness hashes and checks the five old group signatures before replacing them. It preserves every other group and all original token objects. [Independent Greek and English clause comparison](https://www.knowing-jesus.com/interlinear/1-john/2/5).
- In 2 Thessalonians 3:2 the English *have* expresses possession in the Greek genitive construction with *all*. The second *and* in 3:12 expresses the relationship between the participle rendered *they work* and the finite verb rendered *eat*. Both are labeled grammatical correspondences. The first *and* in 3:12 retains its own conjunction. [3:2 clause and morphology](https://concordy.org/2th/3/2) · [3:12 Greek witness comparison](https://www.openbible.com/text/2_thessalonians/3-12.htm).

## Hebrew, Aramaic and definitions

The original OT methods required an entire English gloss to match across independently positioned sources. That works well for repeated exact expressions and yields progressively fewer candidates after those matches enter the corpus. Shell 92 also checks the lexical phrase within a native-owned noun or finite verb tag. It can recover the exact lexical wording when a permitted English article, preposition or subject expression appears only around one source's gloss. Only the common lexical portion becomes selectable. Repeated phrases, alternate owners, negated or quoted single-source verses, and any incompatible native morphology remain excluded. The import preserves the exact English tag, native position and whole-word boundaries. The Old Testament gains include 45 Aramaic-aligned occurrences. The largest book gains were Psalms (237), Numbers (196), 1 Kings (104), Proverbs (94) and Job (91).

CrossWire supplies KJV English scope. The ULT v92 alignment and its pinned UHB or UGNT witness independently position words, and the Berean source adds separate scope where available. STEP's tagged KJV is the same CrossWire line of evidence. MACULA's Hebrew annotation incorporates OSHB morphology and Westminster syntax. It can assist grammatical research and does not establish KJV English ownership independently. [CrossWire provenance](https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=KJV) · [MACULA source and licenses](https://github.com/Clear-Bible/macula-hebrew/blob/main/LICENSE.md). The [data notice](../data/word-study/alignment/kjv-corpus-completion/NOTICE.md) and [publication manifest](shell-92-alignment-publication.json) preserve source pins and licensing.

Definitions distinguish such senses as *faith* in a discussion of being put right with God, *gospel* in a kingdom announcement, and *offerings* in the burnt-offering construction. Existing KJV contextual rules run first. Each new definition is guarded by the selected English span, verified native identity and morphology, and specific contextual cues. General definitions and grammatical explanations keep their own labels.

## Remaining evidence

The 827 incomplete New Testament verses are itemized in the residual ledger. Philemon 1:9 *Yet* expresses discourse contrast, and Titus 1:1 *is* expands an attributive expression. They remain eligible and await independent grammatical adjudication. The next closest books are 1 Thessalonians with 20 unresolved occurrences, Galatians with 28, 2 Peter with 32, and Philippians with 34. [Titus 1 clause analysis](https://cblte.mcmasterdivinity.ca/wp-content/uploads/2021/10/Zumaeta-The-Structure-and-Message-of-Titus-in-Light-of-a-Linguistic-Thematic-Analysis.pdf).

All seven rare priority occurrences were checked against the pinned English tags and native-source availability. Leviticus 25:5 *its* is internal to one volunteer-growth expression, and Numbers 36:11 *brothers'* is grouped with a construct phrase whose tag does not isolate its own position. Isaiah 49:1 *listen* and Isaiah 56:10 *loving* lack aligned ULT verse records at the required references. The two Proverbs instances of *loving* use distinct native lexical entries, and neither they nor *news* in Proverbs 25:25 produced an independently positioned matching scope under the current guards. The results remain open for all five forms.

## Verification

The runtime audit reproduced all 66 KJV books and confirmed exact preservation of the other eight Reader editions, the Ethiopian collection and the protected WEB material. The new catalog publishes 531 index and chapter files, 1,007,330 bytes raw and 433,546 bytes summed gzip. The chapter data remains lazy. Thirteen catalog indexes preserve space for 40 chapter or witness artifacts in the same offline cache. Use the existing six pinned source arguments and the extension importer mode `corpus-completion` with a fresh output directory.

The second import reproduced all 531 published artifacts byte for byte. The publication manifest SHA-256 is `906c0175e469a5add360352418281601ca4ee324cd63a8621b92d2d8bc06e260`. Measured startup JavaScript was 290,674 decoded bytes against the 290,914-byte budget. The browser recorded zero alignment requests before selection.

All 561 unit tests passed, and asset validation passed for all nine Reader editions. The first focused browser run recorded 40 passes and one failure. The Word Study runtime changed on disk during that run, so the old-tab upgrade check compared two different alignment asset hashes. The rerun against the fixed runtime recorded passes for all 11 Shell 91-to-92 upgrade cases, including the old-tab case and all three viewport sizes. Both runs recorded every case result before the Windows runner stalled during server teardown and was interrupted. The focused cases covered corrected Greek ownership and offline reload, exact historical English display, Close and Reader recovery, translation isolation and Ethiopian reading.

Cloudflare deployed runtime commit `83230d405f9600209d065a6a28beb2b6fca98cdd` to the [Shell 92 preview](https://cfc52d25.god4-us.pages.dev/#companion). Hosted HTTP checks returned 200 and verified the service worker, alignment runtime, catalog index and both completion-book chapter payloads against the local build. Hosted Chromium timed out on initial navigation from this environment. Physical acceptance for the three cases below is pending.

## Physical acceptance for Shell 92 changes

- **Touchscreen**. In KJV 1 John 2:5, select the first and then the final *him*. Confirm each highlights a different Greek word. Select *hereby* and confirm two Greek words highlight.
- **Android TalkBack and offline**. Load that verse online, open Word Study on the final *him*, close and verify focus returns, then reload offline and check the same word.
- **Touchscreen**. In KJV Matthew 16:13, select *Caesarea*. Confirm the original-language highlight appears and the displayed spelling remains *Caesarea*.
