# Shell 91 KJV Word Study and mobile accessibility

Shell 91 builds from accepted Shell 90 documentation commit `102a64bde8445d0b444b487a9e2666685d2b3ca1` and hosted runtime `b938c105a2f7a8c0225a72a3c4542e019db138df`. The [Shell 90 report](shell-90-word-study.md) and [draft PR #131](https://github.com/whodax/god4-website/pull/131) record its three physical Android and TalkBack passes.

## Mobile accessibility

**Word Study Close.** At narrow widths the floating Close used the inline Close's horizontal coordinate. Once the inline control scrolled out of view, the fixed duplicate occupied the same band as the first visible original-language row. Hit testing identified the floating control as the element above both Greek and Hebrew words. The collision was therefore present for touch and pointer selection before a word received focus. Shell 91 reserves 68 CSS pixels on the physical right of the original-language token area at narrower widths. Hebrew still flows right to left within the remaining space. The English word and phrase controls already have space beside the inline Close. At wide widths, the floating control uses the space outside the panel when it fits. The floating position follows the panel boundary. Closing still returns focus to the English selection.

**Reader recovery.** A normal Reader gesture moves the chapter's passage container. Fullscreen uses the Reader view itself. The failing normal-mode test scrolled the window, so the gesture changed page position while the chapter pane's scroll offset stayed fixed. The recovery handler correctly had no passage movement to act on. Pointing the fixture at the passage container made the original 320px normal and fullscreen dark-mode assertions pass against Shell 90 before any Reader runtime changes. The updated fixture asserts actual movement on the active reading surface, tests the accessible name, and checks passage position in the same surface so that a wider inline Options panel can occupy its normal document space.

## Verified KJV coverage

| Measure | Shell 90 | Shell 91 | Change |
| --- | ---: | ---: | ---: |
| Verified eligible occurrences, of 763,715 | 210,067 | 210,971 | +904 |
| Old Testament verified, of 587,409 | 38,932 | 39,787 | +855 |
| New Testament verified, of 176,306 | 171,135 | 171,184 | +49 |
| Eligible New Testament occurrences open | 5,171 | 5,122 | -49 |
| Fully aligned New Testament verses | 7,018 | 7,041 | +23 |
| Partially aligned New Testament verses | 881 | 858 | -23 |
| Unaligned New Testament verses | 58 | 58 | 0 |
| Old Testament verses with an aligned occurrence | 9,641 | 9,824 | +183 |
| Fully aligned KJV chapters | 30 | 35 | +5 |
| Linked passage definitions | 1,309 | 1,691 | +382 |
| Verified occurrences of the KJV 500, of 626,626 | 168,550 | 169,337 | +787 |
| Linked passage definitions within the KJV 500 | 1,137 | 1,211 | +74 |

3 John is now complete. Ephesians, James, 2 John and Jude remain complete. New complete chapters are Mark 11, 2 Thessalonians 1, 1 John 4, 1 John 5 and 3 John 1. The [66-book coverage inventory](shell-91-coverage.json) and [New Testament residual ledger](shell-91-kjv-pending.json) record the chapter and verse totals. The 27,054 supplied-word exclusions, exact installed English and punctuation are preserved.

The Old Testament gains include 15 independently positioned Aramaic groups covering 19 eligible English words and 836 other Hebrew-aligned words. Numbers gained 122, Psalms 109, Job 55, 1 Kings 54 and Proverbs 52. The eight other Reader editions, Ethiopian collection and 33 protected WEB passages were preserved.

## Evidence and manuscript handling

- The importer verifies exact KJV English tag spans independently of the native-position check. The native position must survive an ordered witness match, morphology checks and the enclosing native anchors. ULT supplies an independent whole English scope and native position. Berean provides an additional scope when available. If one external scope is used, protected verse-level polarity and question guards still apply. Both sources are required for scope-sensitive cases. Explicit bilingual gloss equivalences are bounded to a complete term or phrase, with competing positions and repeated English spans withheld.
- The Greek pass retains whole English tags and their native position ownership. It permits a complete unchanged clause at the same position when another clause differs. The only new annotation-label equivalences are pinned parts of speech for exact particles such as the prepositional use of *over against*. The rules retain lexical identity and surface checks. Reviewed grammatical groups in 3 John 1:3 and 1:6 connect a supplied-in-English possessive/relative rendering and a conditional participle to their existing native anchors without asserting a standalone lexical equivalent.
- The variant path validates the exact English verse, existing Greek transcript and complete pinned Scrivener transcript independently. In 3 John 1:11, the second *but* has an explicit Scrivener conjunction at source token 16. In 2 Thessalonians 1:8 the Scrivener continuation supplies *Christ*, and in 3:6 Scrivener's singular form supports *he received*. Existing group and witness objects are retained. The alternate tokens carry source labels and source positions separate from their display indexes.
- Definitions require exact selected spelling, an already verified occurrence, the right native identity and morphology, and a book or passage cue where the English sense varies. Examples include tax collectors in Jesus' parable, *begat* in family records, and worship-related incense. These entries use the Scripture context source label and leave general fallback entries available. Historical senses were checked against Webster for [smite](https://webstersdictionary1828.com/Dictionary/smite), [hallow](https://webstersdictionary1828.com/Dictionary/hallow) and [incense](https://webstersdictionary1828.com/Dictionary/incense).

The [publication manifest](shell-91-alignment-publication.json) records the CrossWire, Scrivener, ULT, UHB, UGNT and Berean pins. See the [data notice](../data/word-study/alignment/kjv-convergence/NOTICE.md) and [Scrivener verse comparison](https://www.biblegateway.com/passage/?search=3+John+1&version=TR1894%3BNKJV%3BKJV). Use the existing extension importer in `convergence` mode with those six pinned sources, a fresh chapter output directory, and a manifest path. The published set has 281 index/chapter artifacts, 343,539 raw bytes and 171,042 bytes summed gzip. It supplies 470 groups in 400 verses. Screening recorded 76,768 already-covered events, 4,815 ownership or English overlaps, and 198 ambiguous events. These events can include multiple proposals for a verse. Data are requested after word selection, and 12 protected catalog indexes leave the existing 40 chapter or variant entries available offline.

## Remaining work

All 916 New Testament residual verses are itemized. The 58 verses with no alignment still include 32 English or supplied-boundary mismatches, 23 ordered Greek witness differences, two missing-position records and one incomplete witness. 1 John has one unresolved verse, 2:5. The earlier candidate position for the second *him* conflicts with the clause structure. The book remains open pending a review of the prior ownership and the first *him* and *of*. 2 Thessalonians has two remaining eligible words, *have* in 3:2 and the second *and* in 3:12. The independent grammatical adjudication for Titus 1:1 and Philemon 1:9 remains open. The eligible Old Testament corpus has 547,622 unresolved occurrences. The five Reader-wide forms without verified KJV occurrences remain open in the same seven passages documented in Shell 90. Within the KJV 500, 457,289 eligible word occurrences still need alignment.

## Verification

The runtime coverage sweep compared the other eight Reader editions at book and chapter granularity, preserved their priority-form records and verified the Ethiopian inventory. The import preserves older groups and witnesses when adding a chapter, and published files are checked byte for byte against source and output hashes.

All 555 unit checks and the asset validator passed. Two imports produced identical 281-file outputs and publication manifests. Manifest SHA-256 is `b1de591ae3d80d9faa8c0244f5e571240f4fdf5b3a245348639979d354d6e0e8`. All eight previously failing 320px hit tests passed in normal and fullscreen modes. Every token still has its center and corners checked in the viewport. Real touch actions exercise the first and last tokens of each row under the existing test deadline.

The 101-case mobile run reported 98 passes. The two 430px normal Reader cases compared viewport position across an inline Options expansion. Measuring the passage relative to its scrolling pane corrected the test, and both cases passed on replay. The 390px fullscreen Isaiah case timed out during setup in that run and passed its recheck under the unchanged deadline. The 31-case focused run reported all passes, including the three rechecks, 11 Shell 90-to-91 upgrade scenarios, the alternate conjunction and full offline reload, two enlarged-text orientations, cache capacity, Ethiopian controls, and normal Reader recovery across viewport changes and reload. The local runner stalled during teardown in both runs after emitting every per-case result. The processes were stopped after the recorded results.

The homepage measured 290,674 decoded startup JavaScript bytes against the 290,914-byte budget. Browser tests verified the KJV catalog had zero requests before word selection.

Cloudflare built the [Shell 91 preview](https://13b9beb7.god4-us.pages.dev/#companion) from runtime commit `e250fcebe670abc8a3cfb548ae95785e78bade77`. The hosted homepage, worker, companion stylesheet, index and 3 John chapter returned HTTP 200. The worker and CSS matched the local runtime after normalizing line endings, and the two JSON checksums matched exactly. Hosted Chromium timed out before the initial navigation response. Interactive checks passed against the same local runtime.

## Hosted Android and TalkBack acceptance

The project owner reported all three checks passed on November 28, 2026, on [the hosted Shell 91 runtime](https://13b9beb7.god4-us.pages.dev/#companion) at commit `e250fcebe670abc8a3cfb548ae95785e78bade77`.

| Check | Result |
| --- | --- |
| Floating Close button in KJV Isaiah 1 | Pass |
| Normal Reader Show Controls | Pass |
| Second *but* in KJV 3 John 1:11 | Pass |

### Checklist used for acceptance

- **Touchscreen**: At a narrow phone width, open KJV Word Study in Isaiah 1. Scroll until Close floats. Select a Hebrew word near the right of a row and confirm its definition or details open. Use Close and confirm it returns to the passage.
- **Touchscreen**: In the normal Reader, open and close Options. Swipe within the passage, tap **Show Controls**, and confirm the controls return without losing the reading position.
- **Android TalkBack**: In KJV 3 John 1:11, open Word Study on the second *but*. Confirm the highlighted Greek conjunction is announced with its Scrivener source. Close Word Study and verify focus returns to the selected English word.
- **GOD4.us microphone**: No new microphone behavior is included.
