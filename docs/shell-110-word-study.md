# Shell 110 KJV Word Study

Shell 110 completes Ecclesiastes, Esther and Daniel. Every one of the 21,939 eligible words across 34 chapters and 746 verses has a contextual definition or grammatical explanation. All three books have zero unresolved eligible occurrences. Seventeen Old Testament books now meet the whole-book criteria. [Ranked 39-book inventory](shell-110-kjv-ranked-inventory.json)

| Rank | Book | Chapters | Verses | Eligible words explained | Literal | Implicit | Lexical definitions | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 15 | Ecclesiastes | 12/12 | 222 | 5,224 | 5,197 | 27 | 3,837 | 0 |
| 16 | Esther | 10/10 | 167 | 5,469 | 5,459 | 10 | 4,430 | 0 |
| 20 | Daniel | 12/12 | 357 | 11,246 | 11,225 | 21 | 9,343 | 0 |
| | **Total** | **34/34** | **746** | **21,939** | **21,881** | **58** | **17,610** | **0** |

Old Testament literal coverage increased by 12,661, to 299,440 of 587,409 eligible occurrences (50.98%). The corpus has 6,044 implicit explanations, 281,925 unresolved occurrences in 22 unfinished books, and 93,594 lexical definitions, up 16,196. The 17 completed books account for 104 chapters and 1,941 verses. New Testament adjudication remains complete at 176,225 literal correspondences and 81 implicit explanations out of 176,306 eligible occurrences. The combined KJV literal count is 475,665. [Publication and correction ledger](shell-110-kjv-book-publication.json), [New Testament adjudication](shell-99-kjv-nt-adjudication-status.json)

Comparison against Shell 109 found 20,273 newly explained words, including 7,585 that already had literal owners. It verified 1,651 earlier explanations verbatim. Fifteen earlier explanations were recomputed for corrected owners. The review corrected 154 exact legacy groups, affecting 195 previously aligned positions, and reinstated ten previously withheld scopes after checking the local wording and native positions. There were 12,662 newly aligned positions, comprising 8,366 Hebrew and 4,296 Aramaic. One previously aligned Esther position received an implicit explanation after removal of its unsupported owner. [Publication and correction ledger](shell-110-kjv-book-publication.json)

## Linguistic review

- **Ecclesiastes.** The review explains “vanity” in the setting of each passage, qualifies the rare entertainment expression in 2:8, and records the written and traditional readings in 5:1, 6:10, 9:4 and 12:6. In 9:4, selecting “joined” points to the traditional Hebrew verb meaning to be associated with the living. The earlier definition of “second” at 4:15 retains its UBS wording and attribution after new context made a numeral fallback available. [Sources and exact witnesses](shell-110-kjv-book-sources.json)
- **Esther.** The review assigns the two six-month periods in 2:12 to separate Hebrew positions and explains the court furnishings, royal orders and mounted couriers. The precise animal identifications in 8:10 and 8:14 are contested. The gold scope is the corresponding native expression as a whole. The traditional plural behind “and took” in 9:27 has its own gold scope and source label. The pinned morphology edition marks this form as an editorial qere adaptation. [Sources and exact witnesses](shell-110-kjv-book-sources.json)
- **Daniel.** The Reader has 157 Hebrew-only verses, 199 Aramaic-only verses and one mixed verse. Daniel 2:4 has Hebrew positions 0–3, with the Aramaic reply starting at position 4. Hebrew resumes at 8:1. The review reconciles WLC versification in chapters 4–6 and separates repeated words such as the two MENE tokens in 5:25. Daniel 5:8 identifies the Aramaic reading that explicitly expresses “thereof.” In 11:10, the traditional plural sons, singular conflict verb and masculine possessive for fortress each have a distinct English scope and original-language target. [Sources and exact witnesses](shell-110-kjv-book-sources.json)

The 16 labeled traditional readings preserve the written token alongside the independently verified reading. The review separately records interpretive uncertainty in passages such as the court diversions in Daniel 6:18, the time expression in 8:14, the possible flight or weariness in 9:21, and the wing image in 9:27. The explanations describe the KJV sense and its exact source locus where supported. Implicit words carry an explanation only. [Source versions, checksums and translator notes](shell-110-kjv-book-sources.json)

## Reproduction and preservation

The review pins each exact KJV verse and the ordered native surface, lexical identifier, morphology and language. It uses OET and MACULA with Cherith for positioned evidence, with independent checks against JPS 1917 and published translator notes. OET and MACULA share some native source ancestry. The Daniel preparation script resolves KJV coordinates into the Masoretic coordinates before checking the full ordered token witness. It verified positioned OET evidence in all 357 Daniel verses. The Ecclesiastes 5:1 review uses the installed witness and JPS 4:17 because the prepared packet has no positioned OET or MACULA match for that verse. [Sources and input checksums](shell-110-kjv-book-sources.json), [Authored occurrence decisions](../tools/word-study-book-reviews)

Use the immutable Shell 105 snapshot at commit 67ac6e4907069a02a2204a27614042b2c2cf8090, with alignment.js, kjv-reviewed, kjv-context and kjv-catalog-route at the snapshot root. The review inputs below are ordered by eligible word count. The publisher accepts the requested ordered subset of Old Testament books. [Input preparation](../tools/prepare-kjv-book-review.js), [Publisher](../tools/publish-kjv-book-review.js), [Runtime completion audit](../tools/audit-kjv-book-completion.js)

```text
node tools/prepare-kjv-book-review.js <book-id> <pinned OET directory> <pinned MACULA directory> <Shell 105 snapshot> <new packet file>
node tools/publish-kjv-book-review.js --check <Shell 105 snapshot> data/word-study/alignment <replay publication> tools/word-study-book-reviews/obadiah.json tools/word-study-book-reviews/haggai.json tools/word-study-book-reviews/nahum.json tools/word-study-book-reviews/jonah.json tools/word-study-book-reviews/habakkuk.json tools/word-study-book-reviews/zephaniah.json tools/word-study-book-reviews/malachi.json tools/word-study-book-reviews/joel.json tools/word-study-book-reviews/song-of-solomon.json tools/word-study-book-reviews/ruth.json tools/word-study-book-reviews/micah.json tools/word-study-book-reviews/lamentations.json tools/word-study-book-reviews/amos.json tools/word-study-book-reviews/hosea.json tools/word-study-book-reviews/ecclesiastes.json tools/word-study-book-reviews/esther.json tools/word-study-book-reviews/daniel.json
node tools/audit-kjv-book-completion.js docs/shell-110-kjv-book-publication.json docs/shell-110-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
```

The comparison checked 15,881 runtime assets. The 40 changes comprise 34 reviewed chapter shards, two indexes, the attribution notice, the Word Study alignment module and controller, and the service-worker revision. All 70 previously completed chapter shards reproduce byte for byte. The Scripture and supplied-word data for all nine Reader translations, the New Testament review assets and the 86-book standalone Ethiopian collection match the baseline. The pre-existing local browser diagnostic was kept outside publication. [Shell 109 baseline and pending owner checks](shell-109-word-study.md)

## Verification

| Check | Result | Exit code |
|---|---|---:|
| Static assets | Nine Bible metadata sets, 22 script syntax checks, PWA icons and service worker | 0 |
| Deterministic publication and corpus replay | 104 reviewed chapter shards and two indexes. Verified 746 newly reviewed verses and all KJV chapter counts. | 0 |
| Baseline comparison | Exact native sequence, Scripture text, eligible words, owners and definitions compared for all 746 passages | 0 |
| Alternate and language guards | All 16 alternate readings, 112 negative mutations, and Daniel’s language assignment in all 357 verses | 0 |
| Node regression | 604 tests passed | 0 |
| Focused Chromium | 16 cases passed on one worker, including the Shell 109 cache upgrade and retained Daniel offline interaction | 0 |
| Accepted definition and implicit article replay | Initial test expected different wording for “an half.” The runtime retained the accepted explanation. The replay checks its exact wording, zero gold ownership and focus return. | 1 initially, 0 on replay |
| Consolidated Chromium | Verified all 870 cases across 40 files on one worker, including 169 cache-upgrade cases. The initial run passed 868 in 39.3m and 2 passed in isolated replay. | 1 initially, 0 on replay |

The Shell 43 test at 390px initially received current asset hashes before accepting the waiting update. The exact replay passed. Three additional instrumented runs also passed and confirmed that all 15 requested shell assets came from the active worker and matched the retained Shell 43 bytes while the Shell 110 worker waited. The initial hash mismatch did not recur, so its cause remains unconfirmed. The Daniel 2:44 test originally expected only “destroyed.” The verified third-person future passive Aramaic token owns “shall … be destroyed,” while the independent negative and duration tokens own “never.” The replay verifies the exact three-token reverse scope with keyboard focus return. The runtime remained frozen during both replays.

- installed cache 43 › installed shell 43 waits for acceptance and preserves offline data across tabs at 390px
- new Aramaic lexical ownership and its reverse highlight are keyboard reachable

The Daniel offline case warms the reviewed chapter online, verifies the service-worker cache entry and reloads offline. It then verifies all three separate alternate selections and focus return. Chromium measured 22 startup scripts and 290,674 decoded JavaScript bytes, 240 below the 290,914-byte budget. The catalog route is 111,616 decoded bytes and the Word Study alignment module and controller load on demand.

## Hosted verification

Cloudflare Pages published runtime commit `209b4290e245d20ea1980323079078c56339bc14` on the development branch. All 2,223 hosted files matched their exact Git blobs. The homepage returned the `noindex` X-Robots-Tag. All 31 hosted Chromium cases passed on one worker, including the new whole-book interactions, retained offline use, delayed definitions and focus checks, exact Greek witness labels, Aramaic gold ownership and the constrained Exodus 7:1 selection. The checksum and browser checks both exited 0. [Development preview](https://1a409434.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/145325675471), [Hosted verification record](shell-110-hosted-verification.json)

## Targeted Android acceptance

Both Shell 110 checks below passed, as confirmed by the owner in the Shell 111 instruction on December 4, 2026, for runtime `209b4290e245d20ea1980323079078c56339bc14` and preview `https://1a409434.god4-us.pages.dev`. These are physical usability acceptance results, not independent linguistic approval. Shell 109 physical acceptance remains separately pending; no Shell 109 confirmation has been supplied.

1. **Touchscreen, KJV Daniel 2:4.** Tap “Syriack” and confirm it explains the name for Aramaic and highlights the last Hebrew token of the introduction. Close Word Study and tap the second “king,” in “O king.” Confirm the first Aramaic token is gold. Tap that token to highlight only “O king,” then close and confirm focus returns to the second “king.”
2. **TalkBack, KJV Daniel 5:8.** Activate “interpretation.” Confirm the explanation refers to the meaning of the inscription and TalkBack identifies Aramaic token 10 as an alternate reading from the Westminster Leningrad Codex. Activate that token to highlight “the interpretation thereof,” then close and confirm focus returns to “interpretation.”
