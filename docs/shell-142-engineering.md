# Shell 142 Catholic Word Study

[Shell 141 acceptance and assignment](https://github.com/whodax/god4-website/pull/131#issuecomment-8227554010) · [Issue #132](https://github.com/whodax/god4-website/issues/132#issuecomment-8227654877) · Working deadline February 18, 2027

## Coverage

The [ranked inventory](shell-142-catholic-inventory.json) records 66 complete books out of 73, 628,199 resolved selections and 261,588 remaining. All four assigned books have zero unresolved eligible selections. Of 103,812 selections covered here, 359 were previously resolved. The net gain is 103,453.

| Douay–Rheims | Chapters | Verses | Previously resolved | New | Literal | Implicit | Interpretive |
|---|---:|---:|---:|---:|---:|---:|---:|
| Luke | 24 | 1,151 | 310 | 25,220 | 25,493 | 7 | 30 |
| 1 Samuel | 31 | 811 | 31 | 25,354 | 25,280 | 16 | 89 |
| 2 Chronicles | 36 | 822 | 0 | 25,912 | 25,843 | 3 | 66 |
| Deuteronomy | 34 | 959 | 18 | 26,967 | 26,923 | 9 | 53 |

The 125 additions bring the index to 892 chapter packages. The prior 767 entries, 21,581 verse rows and 524,746 selection identities were retained. The resolver comparison found no changes to previous selections outside the assignment. The [forecast](shell-142-capacity.json) assumes one file per remaining chapter and no other growth. The final seven books would add 442 files for 18,609 including controls, leaving 1,391 under the guard.

## Witness limits

The pinned Clementine Vulgate supplies **Latin — Translation Witness**. These links establish no Hebrew, Aramaic or Greek correspondence. The [provider gaps](shell-142-witness-gaps.json) include Luke 17:36 and 94 verses in 1 Samuel 20, 23 and 24. Latin coverage of 2,839 selections reduces the outstanding count from 51,508 to 48,669. This does not create original-language evidence. Every one of 73,056 source positions was accounted for once. Of these, 166 remained unlinked. The 35 implicit and 238 interpretive English selections have no Latin gold.

- Luke 16:27 uses the opening of Latin 16:28 for the five brothers. The Reader’s “keft” at 17:35 stays unlinked.
- In 1 Samuel 24:14 the royal address uses the opening of Latin 24:15. The pursuit question remains separate. At 3:14 “Hell” does not establish a match to *Heli*.
- The cast oxen of 2 Chronicles 4:4 use the last four tokens of Latin 4:3. Keep the age reading at 22:2 for independent chronology review. At 32:22 “treasures” does not match *quietem*. The additional Isaiah reference at 32:32 receives no inferred English match.
- Deuteronomy 32:52 reverses the order of the grant and the entry prohibition. The two phrases remain distinct. “Amen” at 2:36 differs from *Arnon*, “stork” at 14:16 from *ibin* and “ford” at 26:10 from *Domini*. Uncertain animal identifications and damaged readings remain for review. Scripture wording is unchanged.

## Engineering evidence

The early scratch setup needed an explicit CommonJS extension. Ownership checks caught overlapping spans in Luke 7:2 and 2 Chronicles 13:6 before strict compilation. Review corrected Luke 1:5 and 8:54 and a reordered phrase in 2 Chronicles 30:12. The first Samuel browser assertion assumed Hebrew coverage at 24:14. That verse has Latin only. The corrected test checks that absence there and separately checks Hebrew identification and an unsupported Latin match at 3:14.

[Verification results](shell-142-verification.json) cover 958 passing unit tests and 81 local Chromium cases. The first browser run passed 80. The 2 Samuel 8:18 case timed out during page setup before application assertions while the audits ran. It passed alone with unchanged assertions and timeout. The underlying setup delay remains unexplained. Asset validation passed. [KJV parity](shell-142-kjv-resolver-parity.json) matched all 31,102 verses. [Retained package parity](shell-142-retained-package-parity.json) found zero graph or explanation differences across 1,194 packages, 31,282 verses and 756,967 selections.

All 20 hosted browser tests passed on [the single Wrangler preview](https://5a855464.god4-us.pages.dev/) at runtime `3ab012ab1aa6619fbfed0047d301058f86ee9e6e`. Coverage included accessible language and witness names, distinct original and translation Greek, Hebrew and Aramaic right-to-left text, Greek and Latin left-to-right text, reverse selection, focus return, chapter loading and offline reload. Local coverage included Ethiopian controls, narration, WEB and cache upgrade. The cache advanced to 142. Reader, voice commands, typography, styling and SEO code stayed unchanged.

Startup measured 287,208 and 289,016 decoded bytes locally and 282,532 and 284,340 hosted at 300 and 844 pixels respectively. No eager alignment requests occurred. [Hosted checks](shell-142-hosted-verification.json) matched all 18,164 static assets and confirmed noindex. Three controls bring the total to 18,167 with 1,833 slots free. All [1,023 redirects](shell-142-redirect-verification.json) passed. [Notice verification](shell-142-notice-links.json) checked 89 targets in 24 files.

[Wrangler metadata](shell-142-deployment-provenance.json) records the explicit dirty flag for local files outside the runtime. [Reconciliation](shell-142-manifest-reconciliation.json) verified committed build inputs and all static hashes. This does not attest the Functions bundle hash. Shared output returned to the empty default. Production stayed unchanged.

## Release gates

PR #131 stays open and draft. Independent qualified linguistic approvals remain at zero. Preserve the 73 historical regressions, five unexplained Shell 122 first-run failures, separate Shell 123 and 126 diagnostics, outstanding physical acceptance and all engineering and deployment integrity gates.

## Shell 142 Android acceptance passed

[Owner confirmation](https://github.com/whodax/god4-website/pull/131#issuecomment-8263341358) records both checks below as passed.

1. **TalkBack, Douay–Rheims, Deuteronomy 32:52.** Open “give” and focus *dabo*. Confirm TalkBack announces “Latin — Translation Witness · Clementine Vulgate” before the word. Select *dabo* and confirm the gift to Israel highlights. Select *ingredieris* and confirm gold moves to the entry prohibition. Close and confirm focus returns to “give”.
2. **Offline, Douay–Rheims, Luke 16:27.** Retain the edition and open “five” online. Enable airplane mode, reload and reopen “five”. Only *habeo enim quinque fratres* from Latin 16:28 should be gold. Greek should remain separately labeled as original language. Select *quinque* to highlight the English phrase containing “five”. Close and confirm focus returns to “five”.
