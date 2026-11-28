# Shell 90 KJV Word Study

Shell 90 starts from the accepted Shell 89 runtime `35a45705272025da237bcbb69c4b1694e5202305` and draft PR documentation head `790d68b8ba093cb586a1f08c5392e4c04b918a05`. The [Shell 89 report](shell-89-word-study.md) records the three confirmed hosted Android and TalkBack passes from November 28, 2026.

## Coverage

| Measure | Shell 89 | Shell 90 | Change |
| --- | ---: | ---: | ---: |
| KJV verified eligible occurrences, of 763,715 | 207,300 (27.14%) | 210,067 (27.51%) | +2,767 |
| Old Testament verified, of 587,409 | 36,419 (6.20%) | 38,932 (6.63%) | +2,513 |
| New Testament verified, of 176,306 | 170,881 (96.92%) | 171,135 (97.07%) | +254 |
| New Testament eligible occurrences still open | 5,425 | 5,171 | −254 |
| New Testament fully aligned verses | 6,887 | 7,018 | +131 |
| New Testament partially aligned verses | 1,012 | 881 | −131 |
| New Testament unaligned verses | 58 | 58 | 0 |
| Old Testament fully aligned verses | 57 | 66 | +9 |
| Old Testament partially aligned verses | 9,339 | 9,575 | +236 |
| Old Testament unaligned verses | 13,749 | 13,504 | −245 |
| Fully aligned KJV chapters | 28 | 30 | +2 |
| KJV linked contextual definitions | 1,298 | 1,309 | +11 |
| Verified occurrences of the KJV 500, of 626,626 | 166,408 (26.56%) | 168,550 (26.90%) | +2,142 |
| Linked contextual definitions within the KJV 500 | 1,131 | 1,137 | +6 |

John 20 and 1 John 3 are newly complete. Ephesians, James, 2 John and Jude remain complete. The [66-book inventory](shell-90-coverage.json) includes chapter totals. The [New Testament ledger](shell-90-kjv-pending.json) records each incomplete reference and unresolved eligible English span. Coverage keeps the installed eligibility denominator, 27,054 supplied-word exclusions and previous source assignments. All 500 KJV-specific priority forms still have verified occurrences. The distinct Reader-wide forms *its*, *brothers*, *listen*, *loving* and *news* have seven eligible KJV occurrences collectively and remain open.

## Evidence and import

- The Hebrew path checks the exact installed KJV wording and CrossWire OSIS tag scope against positioned unfoldingWord v92 phrase alignments. It requires ordered Hebrew anchors and exact morphology, identity and witness compatibility through the existing position crosswalk. Multi-token groups require a contiguous native frame and individually supported ordered identities. Scope drift, ambiguous English spans and competing ownership are withheld. Psalms gained 565 occurrences, Numbers 227, Deuteronomy 166, Proverbs 139 and Joshua 133.
- The Greek path recognizes constrained tagging equivalences for the exact forms of *before*, *in the sight of* and *began*. The rules keep spelling, person and number guards and use the established ordered CrossWire and witness validation. Passage syntax rules use exact verse checksums, explicit English spans and reviewed grammatical scope.
- The KJV second clause in 1 John 2:23 has nine newly verified eligible words. The chapter JSON carries eight separately labeled Scrivener 1894 tokens. The first clause retains its installed witness and alignment. The original typography and brackets remain, and the inner supplied *but* has no forced token link. Selecting *acknowledgeth* highlights its full Greek group and gives a passage-specific sense. The existing shared and cross-verse paths keep their existing ownership rules.
- Contextual definitions are gated by the selected English span and native identity and morphology. New examples include *acknowledgeth* in 1 John 2:23, *church* in 3 John and Hebrew instruction and statutes vocabulary in Psalm 119. General dictionary definitions and grammar notes use their existing labels.

The importer emitted 1,411 groups in 1,064 verses, 245 newly containing verified groups and 819 improved. Its counters recorded 63,455 already-covered candidates, 2,717 overlaps and 198 ambiguous candidate events. These are screening events and can include multiple proposals for the same passage. The input and output checksums and source licenses are recorded in the [publication manifest](shell-90-alignment-publication.json) and [data notice](../data/word-study/alignment/kjv-advancement/NOTICE.md). Scrivener is pinned to `2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32`. See the [published Greek position and parsing comparison](https://biblehub.com/interlinear/1_john/2-23.htm).

For reproducibility, run the existing extension importer with the pinned CrossWire OSIS, Scrivener JSON and notice, ULT v92, UHB v3.0.0, UGNT v0.34, and Berean TSV in that order, followed by an empty output directory, manifest output path, and `advancement`. Two runs produced identical manifests with SHA-256 `8cedc26687dbbd2c7ae1af622592cf6531fe9e93e6ad518b252acdb13db5a53b`. The manifest pins the 497 artifacts. The SHA test independently checks every installed artifact against it.

The additive catalog contains 496 chapter files and a 6,739-byte index. Total size is 831,227 bytes raw and 371,313 bytes summed gzip. The largest chapter is 15,168 bytes raw. Index and chapter requests occur on KJV word selection. The runtime cache protects eleven indexes and has room for 40 chapter or variant entries when all indexes are cached.

## Remaining evidence

The 58 completely unaligned New Testament verses still require reconciliation of 32 English or supplied-word scopes, 23 ordered Greek witness differences, two missing position records and one incomplete witness. Incomplete aligned verses require further local decisions on source order, clause ownership and grammatical scope. Philemon 1:9 *Yet* and Titus 1:1 *is* await independent grammatical adjudication. 2 Thessalonians has five incomplete verses and ten open occurrences, including the person and number mismatch at 3:6. 3 John has three incomplete verses and ten open occurrences, including the conditional phrasing at 1:6 and adversative clause at 1:11. 1 John has four incomplete verses and eleven open occurrences. The existing pronoun ownership in 1 John 2:5 warrants review alongside the two unaligned spans there. The ledger keeps these cases open. Source work and engineering validation for this milestone did not include fresh independent external linguistic adjudication.

The rare-form leads are *its* (Leviticus 25:5), *brothers’* (Numbers 36:11), *listen* (Isaiah 49:1), *loving* (Proverbs 5:19, Proverbs 22:1 and Isaiah 56:10) and *news* (Proverbs 25:25). The first two fall inside compound English scopes and cannot be isolated from the existing CrossWire tags. The remaining tags are research leads. Each case needs corroborated native positions and exact phrase scope before it can enter the verified inventory.

The Old Testament still has 548,477 open eligible occurrences. Continue on whole chapters where KJV scope and native positions can both be supported. The 500 KJV priority forms have 458,076 open occurrences. The other Reader editions, the Ethiopian collection and all 33 protected WEB passages retain their prior data and inventory counts.

## Verification

The accepted-coverage regression compared all nine Reader editions at book and chapter granularity and verified the Ethiopian inventory. The runtime sweep also checked existing KJV group and witness identity before counting new results. The initial focused Chromium run passed its 20 tests, including 11 Shell 89-to-90 upgrade cases, cache eviction, supplied-word exclusions and exact punctuation, and the alternate clause. The measured homepage decoded startup JavaScript was 290,674 bytes against a 290,914-byte budget. The full sequential unit suite passed 549 checks. Asset validation passed for all nine translations, 36 asset references, 22 JavaScript files, the PWA worker and three manifest icons. The broader preservation run passed 100 of 101 cases. The failing fixture expected the panel to render three English controls. The panel correctly rendered the grouped phrase in two controls. The corrected fixture verifies the exact panel phrase and all three individually highlighted Reader words. It passed on replay, including both Greek highlights, focus return, zero early catalog requests and offline reload. A separate replay confirmed the Hebrew phrase and right-to-left token direction in Numbers 1:20.

The initial supplemental scroll run was interrupted after five cases. Three desktop fixtures assumed that the first Tab after Close skipped the English phrase controls. The corrected fixture verifies focus on every intervening phrase before the first native token. All three desktop cases passed across the replays. In the 28-case reflow run, 20 passed, including all 18 Close-control cases. Eight 320px pointer hit tests failed because the floating Close control covers some original-language tokens. The same eight cases failed at the same geometry assertion when the browser loaded Shell 89’s accepted Word Study code and the unchanged layout. This existing accessibility issue remains open. The additional 320px dark-theme checks passed Reader header geometry and fullscreen controls. The normal-mode recovery assertion could not find Show Reader controls and failed in both Shell 90 and the Shell 89 baseline replay.

Cloudflare built the [Shell 90 preview](https://0bf4ab2e.god4-us.pages.dev/#companion) from runtime commit `b938c105a2f7a8c0225a72a3c4542e019db138df`. The hosted homepage, worker and both changed test chapters returned HTTP 200. The worker identified Shell 90 and the hosted 1 John 2 and Numbers 1 artifacts matched the published checksums. The hosted Chromium smoke timed out before the initial navigation response. Interactive checks passed against the same runtime locally.

## Physical acceptance for Shell 90

The project owner reported all three physical Android and TalkBack checks passed on the hosted Shell 90 preview on November 28, 2026.

| Check | Result |
| --- | --- |
| KJV 1 John 2:23 — acknowledgeth | Pass |
| KJV 1 John 2:23 — TalkBack and offline | Pass |
| KJV Numbers 1:20 — and upward | Pass |

### Acceptance checklist

- **Touchscreen**: In KJV 1 John 2:23 select *acknowledgeth*, then select a highlighted Greek token. Confirm both sides highlight the verified group and the witness label identifies Scrivener 1894. Select *Whosoever* and verify the original first-clause mapping.
- **Android TalkBack**: Open the same alternate clause and listen for its source label. Close Word Study and verify focus returns to the selected English word. After opening the chapter online, reload offline and check the alternate clause again.
- **Touchscreen**: In KJV Numbers 1:20, select *upward*. Confirm both words in *and upward* highlight with the single Hebrew token and are readable in right-to-left order.
- **GOD4.us microphone**: No microphone acceptance case for this milestone.
