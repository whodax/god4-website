# Shell 133 Catholic Word Study whole-book completion

Working completion deadline **February 18, 2027**. Runtime [4f5f7727](https://github.com/whodax/god4-website/commit/4f5f772783d76f37a802408fb37e44eb5668ff21). Accepted baseline [Shell 132](shell-132-engineering.md). The owner has confirmed both Shell 132 physical Android checks in draft PR #131.

## Coverage

| Book | Chapters | Verses | Newly resolved | Latin literal | Implicit | Interpretive | Unresolved |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baruch | 6 | 213 | 4,740 | 5,210 | 15 | 9 | 0 |
| Tobit | 14 | 298 | 6,380 | 7,009 | 5 | 8 | 0 |
| Esther | 16 | 275 | 8,548 | 8,682 | 6 | 14 | 0 |
| Daniel | 14 | 531 | 15,319 | 15,698 | 12 | 15 | 0 |
| **Total** | **50** | **1,317** | **34,987** | **36,599** | **38** | **46** | **0** |

Literal, implicit and interpretive columns include qualifying occurrences integrated in earlier Shells. A literal link identifies an exact English span and a bounded Latin translation unit, sometimes a phrase with different word order. Implicit and interpretive decisions carry no Latin gold. The full installed Catholic inventory now has **9 of 73 complete books**, **41,471 resolved** and **848,316 unresolved** of **889,787 eligible occurrences** across 1,334 chapters and 35,811 verses. [Ranked Catholic inventory](shell-133-catholic-inventory.json)

The four books use the pinned Clementine Vulgate. The package compiler preserves the exact Reader text, Latin witness positions, contextual explanations and verified boundaries. The 55 integrated Catholic chapter bodies contain 5,871 contextual decisions and 5,774 distinct explanations. The same compile and package inputs reproduced every chapter and index byte. This count describes explanatory units in the packages. A method for separately counting every grammatical claim has yet to be established. [Witness attribution and compilers](../data/word-study/chapter-packages/catholic/NOTICE.md)

## Passage evidence

- Tobit 7:3–7 divides Raguel's conversation differently in English and Latin. The remap assigns each bounded Latin source position once and preserves its actual source verse. Tobit 7:4 identifies Nephtali from Clementine 7:3. Tobit 7:7 includes material from both Clementine 7:6 and 7:7.
- Esther 11:3 points to Clementine 11:2 for the dream. Esther 13:1 includes the royal letter introduction from Clementine 12:6. Exact slices preserve each token's original verse and ordinal while allocating separate panel positions. [Pinned source boundaries](../tools/dra-vulgate-reference-overrides.json)
- Tobit 1:1 explains the installed right-hand reading and the Clementine left-hand reading separately. Esther preserves the installed wording where an English printing diverges or contains an apparent error. Daniel 14:2 retains the accepted explanation for “sixty” and Clementine six. These differences carry no fabricated gold.
- Daniel's furnace addition, the Song of the Three, Susanna, and Bel and the Dragon were included in full. The recurring furnace refrains use matched Latin grammar and separately verified subjects. Daniel 5 records the inscription as transmitted by the Clementine. The Latin panel continues to identify its language as Latin. The 2,424 legacy Catholic selection fingerprints and all 169 previously integrated Catholic verse rows remain identical to their accepted inputs.

## Deadline and release requirements

February 18 stays the working goal. The remaining workload requires about **14,140 verified resolutions per calendar day** over 60 days. A complete DRA release would require roughly 24 batches comparable in size to Shell 133. The current milestone demonstrates the Latin-first process across complete narrative, prophecy and canticle chapters. A single milestone still leaves sustained throughput over the remaining genres, edition exceptions and independent review unmeasured. Weekly reporting continues against the working deadline.

Independent qualified linguistic approval remains outstanding. Issue #132 retains all 73 historical regression cases, the five original Shell 122 first-run failures of unconfirmed cause, and the separately tracked Shell 123 and Shell 126 diagnostics. New physical Android acceptance applies only to Shell 133. [Production release requirements](https://github.com/whodax/god4-website/issues/132)

## Engineering verification

[Immutable Cloudflare development preview](https://30df3427.god4-us.pages.dev/) · [Verification results](shell-133-verification.json)

- Passed 95 focused unit checks, 25 local browser cases across the first run and one targeted recheck, and all 12 cases on the hosted preview. Checks covered labeled witness isolation, exact and bidirectional gold, focus restoration, corrupted chapter rejection, the installed-worker upgrade across tabs, and offline reload of the new Daniel chapters. The first remap browser assertion used the English spelling “Nephtali” for a Latin token. It passed after the expected spelling was corrected to the pinned “Nephthali.”
- Asset validation passed after the committed runtime build. The early pre-commit build still listed replaced chapter paths, and concurrent early asset validation saw an incomplete dist directory. The final build and validation ran in sequence after the runtime commit.
- The KJV preservation audit matched every one of the 31,102 verses and 763,715 eligible occurrences. All 1,194 retained compact packages matched, covering 31,282 verses and 756,967 occurrence comparisons. Scripture files across the nine translations and Ethiopian collection are unchanged in Git. The existing local diagnostic file retains its original SHA-256. [KJV resolver parity](shell-133-kjv-resolver-parity.json) · [Retained package parity](shell-133-retained-package-parity.json)
- Hosted startup matched the prior preview at 282,532 decoded JavaScript bytes at 390 × 300 and 284,340 at 390 × 844. Both requested zero alignment data before Word Study. The ceiling remains 290,914 bytes. The largest chapter, Daniel 3, reached gold in 505 ms cold and 158 ms warm in one hosted sample. It downloaded one index and one chapter body at 2,973 and 28,157 encoded bytes respectively. The Daniel 3 body decodes to 107,376 bytes. The 55 Catholic chapter bodies total 1,619,979 decoded bytes and 525,525 bytes under local gzip.
- The committed build took 112.0 seconds on the Windows workspace and produced 17,330 files, including three deployment controls. All 17,327 static assets reconciled against Cloudflare hash and path records and matched the actual hosted response bodies. All 1,023 compatibility redirects passed. Preview indexing protection and the JSON TTS API response were verified. The new research inputs, tests and engineering inventory returned the custom 404 body. [Manifest reconciliation](shell-133-manifest-reconciliation.json) · [Hosted verification](shell-133-hosted-verification.json) · [Redirect verification](shell-133-redirect-verification.json)
- The 20,000-file guard leaves 2,670 files after including deployment controls. If every Catholic chapter gains one package and the rest of the build stays constant, the projected output is 18,609 files, leaving 1,391. The deployment uses the development branch via Wrangler 4.113.0, with the original empty shared output setting restored and the versioned output at ./dist. The production deployment ID was identical before and after. The checkout's dirty flag reflects local diagnostics and documentation outside the runtime inputs. The manifest attests static asset bytes. The TTS route test separately verifies current Functions routing. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/) · [Deployment provenance](shell-133-deployment-provenance.json)

## Physical acceptance

1. On Android Chrome, retain Douay–Rheims. In Daniel 3:68, open Word Study on “frosts” and select the Latin “pruina” to verify reverse English gold. Load Daniel 13:58, open “holm,” then go offline and reload. Confirm both warmed passages still resolve and keep their Latin gold.
2. With TalkBack, open Douay–Rheims Esther 11:3 and select “dream.” Confirm the Latin translation witness is announced. Select “somnium,” check the displayed witness reference EST 11 2 and reverse English gold, then dismiss Word Study and confirm focus returns to “dream.”

Shell 133 physical acceptance is pending. PR #131 is open and draft. [Draft PR #131](https://github.com/whodax/god4-website/pull/131)
