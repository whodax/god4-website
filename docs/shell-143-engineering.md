# Shell 143 • Catholic Word Study

The working deadline remains February 18, 2027. [Shell 142 physical acceptance](shell-142-engineering.md) is recorded separately.

## Coverage

| Douay–Rheims | Chapters | Verses | Previous selections | Newly resolved | Latin literal | Implicit | Interpretive |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Numbers | 36 | 1,288 | 50 | 29,656 | 29,541 | 13 | 152 |
| Exodus | 40 | 1,211 | 35 | 30,486 | 30,406 | 11 | 104 |
| Genesis | 50 | 1,531 | 41 | 36,233 | 36,217 | 13 | 44 |

The last three columns include the 126 existing selections within these books. All 37 implicit and 300 interpretive selections lack Latin gold. The [capacity forecast](shell-143-capacity.json) assumes one file per additional chapter and no other asset changes. The final four books would add 316 files, reaching 18,609 with 1,391 to spare.

## Witness evidence

The pinned Clementine Vulgate is **Latin — Translation Witness**. These decisions establish no original-language correspondence. Hebrew and Aramaic remain right to left. Greek and Latin remain left to right, with Greek translations distinguished from original Greek. The [provider gap inventory](shell-143-witness-gaps.json) identifies 85 verses affecting 1,865 eligible positions. Latin evidence does not repair gaps in other witnesses. Surface comparison accounted for all 65,074 Latin positions exactly once and left 211 unlinked.

- Numbers 4:5 takes the last five tokens of Latin 4:4. Numbers 35:26 takes *fuerit inventus* from 35:27. At 24:14 the direction of the action differs, so the disputed clause has no Latin gold. Preserve the stated 22,000 at 3:39 and flag the component sum of 22,300 for review.
- Exodus 3:14 separates *Ego sum qui sum* from *Qui est*. At 14:19–20 *post eos* and *post tergum* belong to different English verses. The second phrase closes Latin 14:19. The kinship term at 6:20 and the disputed bowls in chapters 25 and 37 remain unlinked.
- Genesis 5:32 has no separate address in this Latin transcription. Latin 5:31 ends its first 13 tokens with *et mortuus est*. The next 11 begin *Noë vero* and end *Japheth*, accounting for the Reader’s next verse. Genesis 7:3 also uses the final ten tokens of 7:2. The feminine *ipsa* at 3:15 describes this witness alone. The transfer formula in 23:18 and the granary clause at 41:34 lack a safe same-verse match. “Silk” at 41:42 and “heels” at 49:17 remain unlinked.

## Engineering review

The initial address check found only 1,530 Genesis rows before the split at 5:31. Ownership checks caught duplicate English spans at Genesis 22:2, 41:54 and 48:1. Review separated the royal and Egyptian references in Exodus 18:10 and corrected phrase boundaries at Genesis 44:16 and the reversed donkey and vine references at 49:11. All three strict compilations passed after correction.

The [ranked inventory](shell-143-catholic-inventory.json) confirms 96,375 new resolutions across 4,030 verses. All three books have zero unresolved eligible selections. The total is 724,574 resolved and 165,213 remaining across 69 complete books and four unfinished books. The missing-witness count fell from 48,669 to 46,804. All 628,199 prior selection identities remain present. Only the 126 inside the assignment changed. All 892 previous package entries and 25,324 verse rows were preserved. The 1,018 indexed files passed size and SHA-256 comparison.

Asset validation and all 964 unit tests passed. The first Chromium run passed 83 of 84. Job 37:22 timed out during source-button setup after a 13.7-second Reader initialization while the resolver audit was active. The same test passed alone without changing the timeout or assertions. The cause remains unconfirmed. All six startup samples measured 287,208 or 289,016 decoded JavaScript bytes with zero eager alignment requests. The suite covers mobile layouts, retained offline reload, accessibility names, reverse selection, keyboard focus, witness separation, lazy loading, narration and cache upgrade.

[WEB parity](shell-143-retained-package-parity.json) covered 756,967 occurrences with no graph or explanation differences. [KJV parity](shell-143-kjv-resolver-parity.json) covered 31,102 verses with identical metrics.

## Development preview

[Single Wrangler preview](https://502e9884.god4-us.pages.dev/) from runtime `06215fdcde910b03237d72e87609c6ee7275371d`. Cloudflare skipped the Git trigger. The shared build output was restored to its empty default and production stayed unchanged.

- [Verification](shell-143-verification.json) records 19 hosted browser passes. Startup measured 282,532 bytes at 300px and 284,340 at 844px with no eager alignment requests. Physical TalkBack and device acceptance remain pending.
- [Hosted checks](shell-143-hosted-verification.json) matched all 18,290 static assets and confirmed noindex. Three controls bring the file count to 18,293, leaving 1,707 under the guard. All [1,023 redirects](shell-143-redirect-verification.json) passed. The extra exclusion check initially ran without its URL argument. With the preview URL supplied, all eight additional paths returned the custom 404.
- [Notice links](shell-143-notice-links.json) matched 89 targets across 24 notices at the runtime revision. [Deployment metadata](shell-143-deployment-provenance.json) records the explicit Wrangler dirty flag. [Manifest reconciliation](shell-143-manifest-reconciliation.json) confirmed all static hashes and committed build inputs. It does not independently attest the Functions bundle hash.

## Release gates

PR #131 remains open and draft. Independent qualified linguistic approvals remain at zero. Preserve all 73 historical regression cases, five unexplained Shell 122 first-run failures, separate Shell 123 and 126 diagnostics, outstanding physical acceptance and every engineering and deployment integrity gate.

## Android acceptance pending

1. **TalkBack, Douay–Rheims, Numbers 4:5.** Open “tabernacle” and focus *tabernaculum*. Confirm TalkBack announces “Latin — Translation Witness · Clementine Vulgate” before the token and identifies NUM 4:4. Only *tabernaculum fœderis* should be gold in Latin. Select *tabernaculum* to highlight the English phrase, then close and confirm focus returns to “tabernacle”.
2. **Offline, Douay–Rheims, Genesis 5:32.** Retain the edition and open “Sem” online. Enable airplane mode, reload and reopen “Sem”. Confirm only *Sem* is gold in Latin at GEN 5:31, with Hebrew separately labeled as original language and displayed right to left. Select Latin *Sem* to highlight English “Sem” alone, then close and confirm focus returns.
