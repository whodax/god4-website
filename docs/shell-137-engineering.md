# Shell 137 Catholic Word Study

[Development preview](https://018e4ca0.god4-us.pages.dev/) · [Runtime 29c30af7](https://github.com/whodax/god4-website/commit/29c30af7e8f4e3ba81c7011668062f23126e0c71) · [Ranked Catholic inventory](shell-137-catholic-inventory.json)

All eight requested books have zero unresolved eligible occurrences across 108 chapters and 2,340 verses. Of 56,322 eligible occurrences, 285 already had coverage. The net gain of **56,037** brings Douay–Rheims to **47 of 73 books** and **241,281 of 889,787 eligible occurrences**. The remaining 26 books contain 648,506 unresolved occurrences. Nehemiah leads the remaining inventory with 10,443, followed by Revelation, Mark and Proverbs.

| Book | Chapters | Verses | Prior | Net gain | Latin linked | Implicit | Interpretive |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hosea | 14 | 198 | 7 | 5,316 | 5,307 | 6 | 10 |
| Ecclesiastes | 12 | 222 | 5 | 5,545 | 5,546 | 0 | 4 |
| 2 Corinthians | 13 | 256 | 21 | 5,958 | 5,975 | 0 | 4 |
| Zechariah | 14 | 211 | 7 | 6,479 | 6,462 | 2 | 22 |
| Hebrews | 13 | 303 | 23 | 6,750 | 6,771 | 0 | 2 |
| Ezra | 10 | 280 | 34 | 7,305 | 7,303 | 0 | 36 |
| Romans | 16 | 433 | 106 | 9,335 | 9,433 | 1 | 7 |
| 1 Corinthians | 16 | 437 | 82 | 9,349 | 9,417 | 0 | 14 |
| **Total** | **108** | **2,340** | **285** | **56,037** | **56,214** | **9** | **99** |

## Evidence and uncertainties

The [public-domain English and Clementine sources](../data/word-study/chapter-packages/catholic/NOTICE.md) retain their distinct roles. The [pinned Latin transcription](../tools/dra-vulgate-batch-pins.json) supplies a translation witness. No new original-language claims follow from it. The batch adds 9,348 contextual decisions. Bidirectional links can cover whole phrases. The 108 implicit or interpretive occurrences carry explanations without Latin gold.

[Eight address overrides](../tools/dra-vulgate-reference-overrides.json) record the boundaries. Clementine 2 Corinthians 1 ends at verse 23. Reader 1:23 takes Latin tokens 0–14 through Corinthum and 1:24 takes 15–27 from non through statis. Both preserve 2CO 1 23. The compiler rejects overlap, an unexpected independent source verse or a changed end. Other adjustments assign sicut scriptum est to 2 Corinthians 8:15, novissime to Hebrews 1:1 and et a me to Ezra 7:20.

Examples for independent review include Hosea 10:5 (“king” versus Vaccas), the possessive vestæ at 2 Corinthians 1:24, the missing English negative in Zechariah 10:6, the differing river perspectives in Ezra 4 and Junias versus Juniam at Romans 16:7. The closing question at 1 Corinthians 12:16 differs in polarity. Apparent English transcription issues also occur in Ecclesiastes 2:22–23 and Hebrews 7:8. These readings remain visible in the installed text. No disputed reading was silently edited.

## Verification

All 394 chapter packages and the index matched compiler output. The previous 286 chapter bodies remained byte-identical, preserving 7,511 rows. All 2,424 legacy selection fingerprints matched. [KJV parity](shell-137-kjv-resolver-parity.json) · [Retained WEB parity](shell-137-retained-package-parity.json) · [Verification results](shell-137-verification.json)

All 145 focused unit tests passed. Asset validation covered nine Reader translations. The local browser suite passed 33 cases on the first run. The Hosea test used the displayed capitalization instead of the Reader's lowercase lookup key. The corrected test passed separately, completing 34 cases. Coverage includes keyboard selection, focus return, retention, offline reload, service worker upgrade, narration and Ethiopian Scripture controls. The 21 hosted browser cases passed. Decoded startup was 282,532 and 284,340 hosted bytes, and 287,208 and 289,016 local bytes at the two tested widths with zero eager alignment requests, below the 290,914-byte ceiling.

KJV retained all 31,102 verses with no accepted resolution or browser audit differences. WEB retained 1,194 packages covering 756,967 occurrences with zero graph or explanation differences.

The single [development deployment](shell-137-deployment-provenance.json) has 17,666 static assets plus three controls, leaving 2,331 files under the 20,000-file guard. The explicit dirty flag records the working checkout. [Manifest reconciliation](shell-137-manifest-reconciliation.json) found no committed runtime or build input differences. Every [hosted body](shell-137-hosted-verification.json) matched, all [1,023 redirects](shell-137-redirect-verification.json) passed and the preview supplied noindex. Production branch and deployment ID matched before and after publication. Shared build output was restored to empty, with versioned output at ./dist.

The runtime commit reached GitHub before the build. All [24 affected notices and 89 distinct targets](shell-137-notice-links.json) now use that public revision. The verified GitHub tree contains every target. The historical Shell 136 preview remains immutable. Documentation updates skip deployment.

## Release gates

February 18, 2027 remains the working deadline. The arithmetic requirement over 58 calendar days is about 11,181 resolutions per day. Sustained throughput remains unproven. Qualified independent linguistic review is pending. All 73 historical regression cases, five unexplained Shell 122 first-run failures and separate Shell 123 and 126 diagnostics remain release gates. [PR #131](https://github.com/whodax/god4-website/pull/131) remains open and draft. [Issue #132](https://github.com/whodax/god4-website/issues/132) remains open.

## Shell 137 Android acceptance passed

[Owner confirmation of both checks](https://github.com/whodax/god4-website/pull/131#issuecomment-8158064400). The procedures below are retained as historical evidence.

1. Retain Douay–Rheims in Android Chrome. At 2 Corinthians 1:24 select “helpers”, then “adjutores”. Confirm the English selection and 2CO 1 23. Go offline, reload and repeat.
2. With TalkBack at Hosea 10:5 select “Bethaven” and confirm the matching Latin place name. Select “king” and confirm the explanation about calves with no Latin highlight. Close Word Study and confirm focus returns to “king”.
