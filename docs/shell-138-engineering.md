# Shell 138 Catholic Word Study

[Development preview](https://5f02d9bb.god4-us.pages.dev/) · [Runtime 1ce66aab](https://github.com/whodax/god4-website/commit/1ce66aab8df325ce530b3716515e98abf0188c78) · [Ranked inventory](shell-138-catholic-inventory.json) · [Verification](shell-138-verification.json)

The three books add **37,086 resolutions**. All 1,486 verses have complete engineering coverage. The new packages contain 37,389 eligible positions, including 303 previously resolved. The linked and unlinked columns below describe the entire three-book set.

| Book | Chapters | Verses | Prior | Net gain | Latin linked | Implicit | Interpretive | Remaining |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Nehemiah | 13 | 404 | 20 | 10,443 | 10,414 | 0 | 49 | 0 |
| Revelation | 22 | 405 | 69 | 11,965 | 12,023 | 0 | 11 | 0 |
| Mark | 16 | 677 | 214 | 14,678 | 14,874 | 8 | 10 | 0 |
| **Total** | **51** | **1,486** | **303** | **37,086** | **37,311** | **8** | **70** | **0** |

Douay–Rheims now has **50 of 73 books complete**, with 278,367 of 889,787 eligible positions resolved. The remaining 23 books have 611,420 gaps. Proverbs leads with 15,646, followed by Joshua with 17,807 and Judges with 18,588. February 18, 2027 remains the working deadline. The arithmetic pace from December 28 is about 11,758 resolutions per calendar day over 52 days. Sustained throughput and independent review capacity remain unproven.

## Source evidence and limits

The [prior inventory](shell-137-catholic-inventory.json) lacked witness coverage for 78 Nehemiah verses, 18 Revelation verses and one Mark verse, affecting 2,365 eligible positions. The [pinned Clementine transcription](../tools/dra-vulgate-batch-pins.json) provides Latin for all requested verses. Across the full inventory 64,554 positions still lack witness coverage. The [source notice](../data/word-study/chapter-packages/catholic/NOTICE.md) identifies the English text and the Latin translation witness. Latin does not establish an original Hebrew or Greek reading.

[Four Reader mappings](../tools/dra-vulgate-reference-overrides.json) preserve the source addresses at two verse breaks. Token positions here start at zero.

- Revelation 9:10 ends with “And they had over them”, taking tokens 0–3 of REV 9 11. Reader 9:11 starts with *regem* at source position 4.
- Mark 6:27 ends at *in disco*. Reader 6:28 begins with *Et decollavit eum in carcere*, positions 9–13 of MRK 6 27, then continues with MRK 6 28. Both boundaries have regression tests for ordered, nonduplicated source tokens and local text offsets.

The 5,640 added decisions use contextual phrases. A highlight can cover multiple words. The 78 implicit or interpretive positions have no gold. Review examples include Nehemiah 6:11 “Bee” against *fugit*, Nehemiah 7:70 “drama” against *drachmas*, Revelation 9:13 “great” against *aurei*, Revelation 17:2 “whine” and Mark 13:21's repeated “here” against *illic*. Mark 8:6 leaves the additional Latin seating instruction outside the English links. Installed readings remain unchanged.

## Engineering verification

The final inventory audit found zero gaps in the three books. The compiler reproduced all 445 chapter bodies and the index. All 394 prior chapter bodies and their index entries matched, preserving 9,851 verse rows and 2,424 legacy selection fingerprints. The nine Reader editions passed metadata validation. The [KJV audit](shell-138-kjv-resolver-parity.json) found no accepted resolution or browser audit differences across 31,102 verses. [Compact package parity](shell-138-retained-package-parity.json) found no graph or explanation differences across 1,194 packages and 756,967 occurrences.

All 147 focused unit tests and 36 local browser cases passed, including keyboard and reverse selection, offline reload, focus return, upgrade, narration and Ethiopian controls. After phrase refinements a separate local Chromium case checked selections and focus return in all eight changed chapters. The final coverage audit included those refinements.

All 23 hosted browser tests passed with no retries. At 300 and 844 pixels, decoded startup JavaScript measured 282,532 and 284,340 hosted bytes and 287,208 and 289,016 local bytes. All measurements stayed below 290,914 bytes with zero eager alignment requests. Physical Android and TalkBack acceptance remains separate.

## Development deployment

The [single preview](shell-138-deployment-provenance.json) contains 17,717 static assets and three build controls. The conservative total of 17,720 leaves 2,280 files under the 20,000-file guard. [Manifest reconciliation](shell-138-manifest-reconciliation.json) matched all static paths, hashes and committed build inputs despite the explicit dirty checkout flag. Static hashes do not attest the Functions bundle. The [hosted response audit](shell-138-hosted-verification.json) matched all 17,717 asset bodies and confirmed noindex. All [1,023 compatibility redirects](shell-138-redirect-verification.json) passed. Seven additional development-only paths returned custom 404 responses.

The runtime was pushed before building. [All 24 notices](shell-138-notice-links.json) point to the public runtime revision and all 89 distinct targets exist in its Git tree. Automatic publication was skipped. The shared build output returned to its original empty setting and the production branch and canonical deployment ID matched before and after. No hosting plan changes.

## Release gates

[PR #131](https://github.com/whodax/god4-website/pull/131) stays open and draft. [Issue #132](https://github.com/whodax/god4-website/issues/132) remains open. Independent qualified linguistic review is pending, with zero new independent approvals. Preserve all 73 historical regression cases, the five unexplained Shell 122 first-run failures, separate Shell 123 and 126 diagnostics and all other production blockers.

## Shell 138 Android acceptance passed

[Owner confirmation of both checks](https://github.com/whodax/god4-website/pull/131#issuecomment-8158235787). The procedures below are retained as historical evidence.

1. In Android Chrome retain Douay–Rheims, open Mark 6:28 and select “beheaded”. Confirm only *decollavit* turns gold. Select it and check that “beheaded” highlights and the source reads MRK 6 27. Go offline, reload and repeat on the retained chapter.
2. With TalkBack at Revelation 9:13, select “altar” and confirm *altaris*. Select “great” and confirm the explanation about golden with no Latin gold. Close Word Study and confirm focus returns to “great”.
