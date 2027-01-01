# Shell 140 Catholic Word Study

[Development preview](https://c5a25045.god4-us.pages.dev/) · [Runtime 28a630e4](https://github.com/whodax/god4-website/commit/28a630e45a6c5292930810459bd734f56aea1a2c) · [Ranked inventory](shell-140-catholic-inventory.json) · [Verification](shell-140-verification.json)

## Coverage

The four books add 81,242 resolutions. The Reader now resolves 430,247 of 889,787 eligible positions with 58 of 73 Catholic books complete. The remaining 15 books have 459,540 gaps. Matthew, 2 Kings and Acts lead the ranked inventory. February 18, 2027 remains the working deadline.

| Book | Chapters | Verses | Previously resolved | New | Latin linked | Implicit | Interpretive | Remaining |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| John | 21 | 880 | 264 | 18,899 | 19,156 | 3 | 4 | 0 |
| 1 Chronicles | 29 | 940 | 0 | 19,991 | 19,918 | 10 | 63 | 0 |
| 2 Samuel | 24 | 695 | 44 | 20,660 | 20,642 | 6 | 56 | 0 |
| Leviticus | 27 | 858 | 7 | 21,692 | 21,630 | 9 | 60 | 0 |
| **Total** | **101** | **3,373** | **315** | **81,242** | **81,346** | **28** | **183** | **0** |

The classification columns cover all 81,557 positions in these books. The resolver audit retained every previous English selection by address, span and text. The 315 prior positions in these books now use the chapter packages. The other 348,690 selection records matched exactly. The previous 563 package entries and 14,598 verse rows remain intact. All 664 files matched their recorded sizes and SHA-256 hashes.

## Language and source evidence

The strict compiler used the pinned Clementine Vulgate Project witness and per-verse English and Latin digests. A separate comparison matched all 57,024 Latin tokens to the local witness by source address, index and spelling. Each occurred once. Of these, 127 remain unlinked. The 211 implicit or interpretive English positions receive explanations without invented gold. Linked groups include phrases and clauses. Individual tokens within a group do not imply one-to-one dictionary equivalence.

The [reference evidence](../tools/dra-vulgate-reference-overrides.json) covers nine adjacent verse pairs. John 11:57 has no standalone Latin verse in this witness. Its text comes from the end of JHN 11 56. Other divisions occur at John 5:18–19 and 14:12–13, 2 Samuel 18:30–31 and 19:17–18, and Leviticus 6:4–5, 6:21–22, 11:45–46 and 23:35–36. No Latin coverage gap remains in the assigned books. The full edition still has 56,089 positions without provider witness coverage.

The English wording is unchanged. John 15:9 has no English match for the closing Latin exhortation. At 1 Chronicles 15:28 the Reader prints “comet” where Latin names a horn. At 2 Samuel 8:18 “princes” differs from *sacerdotes* (priests). At Leviticus 23:11 “shed” differs from *fasciculum* (bundle). The disputed readings stay outside gold. These decisions and the scope of each phrase require independent linguistic review.

The existing interface identifies Clementine Vulgate as “Latin — Translation Witness”. Hebrew and Aramaic remain right to left, Greek and Latin left to right. Each accessible source name starts with language and witness designation. The Greek role fixture distinguishes original evidence, Septuagint translation and unknown provenance. Latin supplies no Hebrew or Greek link.

## Engineering evidence

- Asset validation passed for the PWA and all nine editions. The full unit run passed 940 of 941 cases initially. The older Tobit 1 comparison included the later Catholic overlay on only one side. The retained v2 test now uses the same legacy mode as the parity verifier. That test, a separate active overlay comparison and four new source ownership tests passed, covering 946 distinct cases across the runs.
- [KJV parity](shell-140-kjv-resolver-parity.json) matched all 31,102 verses against accepted results and browser resolution. [Retained WEB, KJV and DRA parity](shell-140-retained-package-parity.json) matched 1,194 packages, 31,282 verses and 756,967 occurrences with zero graph or explanation differences.
- Chromium passed 71 local and 21 hosted cases. The first hosted launcher lacked the preview URL, so its browser result was excluded. The reported hosted run explicitly asserted the immutable origin. Tests covered narrow layouts, language and role announcements in accessible names, focus return, reverse highlighting, exclusions, chapter reuse, retained offline reload and startup. Local preservation cases also exercised the older service worker upgrade, WEB, offline narration preferences and Ethiopian Read Aloud. No Reader, voice command, design or SEO code changed. The worker cache advanced to 140.
- At 390 pixels wide the maximum decoded startup JavaScript was 289,016 bytes locally and 284,340 bytes on the preview against a strict limit of 290,914, with zero eager alignment requests. [All 17,936 hosted static bodies](shell-140-hosted-verification.json) and [1,023 redirects](shell-140-redirect-verification.json) passed. Three control files bring the count to 17,939 of 20,000. All [24 notices and 89 targets](shell-140-notice-links.json) matched the public Git tree.
- The Git-triggered preview was skipped. Wrangler published one [development deployment](shell-140-deployment-provenance.json). The [manifest reconciliation](shell-140-manifest-reconciliation.json) matched every static hash and committed input. Wrangler recorded the dirty flag for local non-runtime files. The static manifest does not attest the Functions bundle. The preview returned noindex and passed route exposure checks. The temporary shared output directory was restored to the empty default. Production and the hosting plan remain unchanged.

## Acceptance and release gates

Owner confirmations are recorded in the corrected reports for [136](shell-136-engineering.md), [137](shell-137-engineering.md), [138](shell-138-engineering.md) and [139](shell-139-engineering.md). No earlier physical checks are requested again. [PR #131](https://github.com/whodax/god4-website/pull/131) stays open and draft. [Issue #132](https://github.com/whodax/god4-website/issues/132#issuecomment-8171407577) records this assignment.

Independent qualified linguistic approvals remain at zero for this milestone. The 73 historical regressions, five unexplained Shell 122 first-run failures, separate Shell 123 and Shell 126 diagnostics, outstanding physical acceptance and engineering and deployment integrity remain release gates. No production authorization is implied.

### Shell 140 Android acceptance passed

[Owner confirmation of both checks](https://github.com/whodax/god4-website/pull/131#issuecomment-8191388884). The following checks are retained for historical reference.

1. **TalkBack, Douay–Rheims, 2 Samuel 8:18.** Select “sons”. Focus *filii* and confirm TalkBack says “Latin — Translation Witness · Clementine Vulgate” before the word. Hebrew should have its own original-language label and no Latin-derived gold. Select *filii* to highlight the English phrase, then *sacerdotes* to confirm no English gold. Close and check focus returns to “sons”. Selecting “princes” should give an explanation without Latin gold.
2. **Offline, Douay–Rheims, John 11:57.** Retain the edition and open “tell” online. Turn on airplane mode, reload the preview and reopen “tell”. Only Latin *indicet* should be gold. Greek stays separately labeled. Select *indicet* and check the Latin source is JHN 11 56 and the English highlight returns to “he should tell”.
