# Shell 139 Catholic Word Study

Local engineering checkpoint from Shell 138 commit `7e9742df`. [Ranked inventory](shell-139-catholic-inventory.json) · [Previous inventory](shell-138-catholic-inventory.json)

| Book | Chapters | Verses | Prior | Newly resolved | Latin linked | Implicit | Interpretive | Remaining |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Proverbs | 31 | 915 | 34 | 15,646 | 15,629 | 2 | 49 | 0 |
| Joshua | 24 | 658 | 33 | 17,807 | 17,761 | 1 | 78 | 0 |
| Judges | 21 | 618 | 14 | 18,588 | 18,545 | 3 | 54 | 0 |
| Job | 42 | 1,070 | 23 | 18,597 | 18,564 | 3 | 53 | 0 |
| **Total** | **118** | **3,261** | **104** | **70,638** | **70,499** | **9** | **234** | **0** |

The three classification columns cover all 70,742 eligible positions in these books. The installed resolver now covers 349,005 of 889,787 positions across 54 complete books and partial coverage elsewhere. The 19 unfinished books have 540,782 gaps. John, 1 Chronicles and 2 Samuel lead the remaining inventory. February 18, 2027 remains the working deadline.

## Witness evidence

The strict compiler checked the pinned Clementine manifest and English and Latin verse hashes for all four books. No new verse overrides were required. All four have Latin coverage. Across the full edition, 58,899 eligible positions still lack provider witness coverage. Availability alone cannot establish a link.

Gold represents the recorded phrase span, which can include reordered words. The 243 implicit or interpretive positions receive explanations without Latin gold. Review priorities include “beep” in Proverbs 6:20, “Null” in Joshua 24:29, “beard” in Judges 16:2 and “to cut them off” in Judges 20:32. The Reader wording stays intact. The additional Latin call in Judges 7:18 and boundary statement in 11:18 remain visible without English links. Independent linguistic review must assess these judgments and the phrase boundaries.

Job 12:3 and 31:40 retain additional Latin words without assigning them to English. Job 37:22 reads “Cold” where the Latin has *aurum* (gold). Job 42:11 prints “fold” where *auream* describes a golden earring. Neither divergent reading receives gold. The accepted English text is unchanged.

Source sections and token accessible names lead with the language, witness role and edition. Hebrew and Aramaic run right to left. Greek and Latin run left to right. The Clementine label is “Latin — Translation Witness”. A presentation fixture distinguishes Septuagint Greek from original-language Greek and unclassified evidence. It adds no Septuagint alignment. Latin evidence supplies no Hebrew or Greek correspondence.

## Local verification

- The full audit retained all 278,367 earlier English selections by address, span and text. The 104 within scope now use package results. The Job comparison retained all 330,408 positions at the three-book checkpoint and changed results only for the 23 earlier Job positions. Outside these books all prior selection records matched exactly.
- All 445 earlier package entries matched the previous index. All 563 packages passed byte and SHA-256 checks and appear in the runtime manifest. The manifest selects 17,835 assets and three control files, leaving 2,162 files under the conservative guard.
- Witness checkpoint evidence includes 147 passing unit tests, asset and nine-edition metadata validation, 57 initial browser cases, 24 targeted follow-ups and three historical cases. Narrow 200% layout checks passed in three cases. Recorded mobile startup peaked at 289,016 decoded JavaScript bytes with zero eager alignment requests. These measurements precede the data-only additions.
- Seven book-specific Chromium cases passed offline after chapter loading. The initial Job 37:22 run disconnected during Catholic index retrieval because Hebrew appeared first. A targeted retry passed after the test explicitly waited for Latin before disconnecting. The original trace is retained locally. They exercise reverse links, witness names, excluded readings and focus return. These checks cover retained chapters within a session. Physical speech, installed offline reload and hosted behavior remain unverified for this checkpoint.

## Pending gates

No preview or production publication. [PR #131](https://github.com/whodax/god4-website/pull/131) remains draft. [Issue #132](https://github.com/whodax/god4-website/issues/132#issuecomment-8164583092) records the authorized four-book assignment. No independent qualified approvals. Preserve all 73 historical regression cases, the five unexplained Shell 122 first-run failures, separate Shell 123 and 126 diagnostics and every prior release blocker. Physical acceptance for Shells 136–138 awaits owner confirmation.

After a verified development preview, check TalkBack at Proverbs 6:20 for the Latin designation before *præcepta*, reverse highlighting, no gold on “beep” and focus return. Then retain Judges 7:18, reload offline and check that “blow” links to *clangite* while *conclamate* remains unlinked.
