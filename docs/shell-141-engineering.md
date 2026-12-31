# Shell 141 Catholic Word Study

[Development preview](https://771803f3.god4-us.pages.dev/) · [Runtime](https://github.com/whodax/god4-website/commit/daffc94421e46d9bad74910e341a85fe2c0f67dc) · [Ranked inventory](shell-141-catholic-inventory.json) · [Verification](shell-141-verification.json)

[Both Shell 140 Android checks passed](shell-140-engineering.md#shell-140-android-acceptance-passed). [Issue #132](https://github.com/whodax/god4-website/issues/132#issuecomment-8191425697) records the assignment.

## Coverage

The Reader resolves 524,746 of 889,787 eligible positions across 62 complete books and 11 unfinished books. Of the 365,041 remaining gaps, Luke leads the ranked inventory by smallest unfinished count. The working deadline remains February 18, 2027.

| Book | Chapters | Verses | Prior | New | Latin linked | Implicit | Interpretive | Remaining |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Matthew | 28 | 1,070 | 124 | 23,178 | 23,286 | 3 | 13 | 0 |
| 2 Kings | 25 | 719 | 65 | 23,246 | 23,215 | 4 | 92 | 0 |
| Acts | 28 | 1,004 | 208 | 23,804 | 23,953 | 35 | 24 | 0 |
| 1 Kings | 22 | 817 | 59 | 24,271 | 24,253 | 7 | 70 | 0 |
| **Total** | **103** | **3,610** | **456** | **94,499** | **94,707** | **49** | **199** | **0** |

The classifications cover 94,955 eligible positions. All 430,247 previous English selections retained their addresses, spans and wording. The 456 selections within the assignment now use Catholic packages. The other 429,791 records matched exactly. All 664 earlier entries covering 17,971 verses stayed intact. All 767 packages matched their SHA-256 hashes and byte counts.

## Witness evidence

The [provider gap list](shell-141-witness-gaps.json) identifies 182 verses with 4,581 eligible positions. Matthew 17:14 accounts for 48. Acts 7:1–59, 14:1–27, 15:34 and 19:1–40 account for 3,020. The remaining 1,513 are in 1 Kings 22:1–54. No gap affected 2 Kings. The pinned Clementine Vulgate provides Latin text at every assigned address. The combined resolver now reports 51,508 positions without authoritative records, down from 56,089. The underlying original-language provider remains unchanged.

The [boundary decisions](../tools/dra-vulgate-reference-overrides.json) cover Matthew 1:5–6, 2:14–15, 9:23–24, 11:2–3, 11:16–17, 16:3–4 and 27:22–23, Acts 8:7–9, 13:30–31 and 23:25–26, 2 Kings 19:35–36 and 1 Kings 8:41–42. Reader 1 and 2 Kings use 1KI and 2KI. Latin *et recedens abiit* ends 2KI 19:35 and opens Reader 19:36. *Et brachium tuum* ends 1KI 8:41 and *extentum* begins 8:42. The Reader puts “everywhere” earlier, so *ubique* stays unlinked.

All 66,702 source tokens matched the pinned surfaces exactly once. Of these, 129 remain outside gold. Phrase links convey context and grammar without asserting individual dictionary equivalents. Examples requiring review include “leaves” in 2 Kings 4:42, “this” against *suum* in Acts 8:28, the duplicated meeting in Acts 10:25 and “blasphemed” against *Benedixit* in 1 Kings 21:10 and 13. The Reader text is unchanged.

Clementine Vulgate is labeled “Latin — Translation Witness.” Latin creates no original-language links. Hebrew and Aramaic read right to left, Greek and Latin left to right. Accessible names lead with language and witness role. Tests distinguish Greek original-language evidence, the Septuagint translation and uncertain provenance.

## Engineering evidence

The first strict compilation lacked the staged reference reconciliation file. Restoring the accepted evidence resolved the input failure. Span checks caught grouping errors in 2 Kings 16:7, 17:28 and 22:14, Acts 11:1 and 19:29, and 1 Kings 20:31. Corrected decisions passed strict compilation. The initial retention check expected 765 packages in error. The inventory independently confirms 664 plus 103 equals 767.

- All 950 unit tests and 77 local browser checks passed. [KJV](shell-141-kjv-resolver-parity.json) matched all 31,102 verses. [Retained package parity](shell-141-retained-package-parity.json) found zero graph or explanation differences across 1,194 packages, 31,282 verses and 756,967 occurrences.
- 22 hosted Chromium checks passed. Coverage includes witness isolation across the nine editions, accessible names, focus return, offline reload, reverse selection, excluded readings and lazy loading. Local tests also exercised WEB, Ethiopian Read Aloud, mobile cache upgrade and offline narration behavior. The service worker cache advanced to 141. Reader, speech, voice commands, styling and SEO code stayed unchanged.
- At 300 and 844 pixels, startup peaked at 289,016 decoded JavaScript bytes locally and 284,340 bytes on the preview. All samples recorded zero eager alignment requests. The ceiling is 290,914 bytes.
- [Hosted verification](shell-141-hosted-verification.json) matched 18,039 static assets. [All 1,023 redirects](shell-141-redirect-verification.json) passed. Three controls bring the build to 18,042 files, 103 above the previous build and 1,958 below the guard. [24 notices and 89 source targets](shell-141-notice-links.json) matched the public Git tree.
- Cloudflare skipped the Git build. Wrangler published [one development preview](shell-141-deployment-provenance.json). The explicit dirty flag accounts for local non-runtime files. [Manifest reconciliation](shell-141-manifest-reconciliation.json) verified every static hash and committed build input. This does not attest the Functions bundle. The shared output directory returned to its original empty default. Production remained unchanged.

## Release gates

[PR #131](https://github.com/whodax/god4-website/pull/131) remains open and draft. Independent qualified linguistic approvals for this work remain at zero. The 73 historical regressions, five unexplained Shell 122 first-run failures, separate Shell 123 and 126 diagnostics, outstanding physical acceptance and engineering and deployment integrity remain release gates.

## Shell 141 Android acceptance passed

[Owner confirmation](https://github.com/whodax/god4-website/pull/131#issuecomment-8227554010) records both checks below as passed, including TalkBack, distinct witness labels, reverse selection, exclusion of unsupported gold, retained offline reload and focus return.

1. **TalkBack, Douay–Rheims, 1 Kings 8:42.** Open “arm” and focus *brachium*. Confirm TalkBack announces “Latin — Translation Witness · Clementine Vulgate” before the word. Hebrew should have its own original-language label and no Latin-derived gold. Select *brachium* to highlight “And thy stretched out arm” and then *ubique* to clear English gold. Close and confirm focus returns to “arm”.
2. **Offline, Douay–Rheims, Matthew 9:24.** Retain the edition and open “said” online. Switch to airplane mode, reload and reopen “said”. Only *dicebat* from Latin Matthew 9:23 should be gold. Greek should remain separately labeled. Select *dicebat* to highlight “He said” and close to return focus to “said”.
