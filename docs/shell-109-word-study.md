# Shell 109 KJV Word Study

Shell 109 completes Lamentations, Amos and Hosea in ascending order by eligible KJV word count. All 28 chapters, 497 verses and 12,295 eligible word occurrences have a passage-specific explanation and a reviewed disposition. Fourteen Old Testament books now meet the whole-book criteria. [Ranked 39-book inventory](shell-109-kjv-ranked-inventory.json)

| Rank | Book | Complete chapters | Reviewed verses | Eligible words explained | Literal | Implicit | Lexical definitions | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 12 | Lamentations | 5/5 | 154 | 3,254 | 3,223 | 31 | 2,458 | 0 |
| 13 | Amos | 9/9 | 146 | 4,088 | 4,032 | 56 | 3,065 | 0 |
| 14 | Hosea | 14/14 | 197 | 4,953 | 4,894 | 59 | 3,478 | 0 |
| | **Total** | **28/28** | **497** | **12,295** | **12,149** | **146** | **9,001** | **0** |

The Old Testament adds 6,701 net literal Hebrew correspondences and 33 implicit explanations. Literal coverage rises from 280,078 to 286,779 of 587,409 eligible words, or 48.82%. There are 6,017 implicit renderings and 294,613 unresolved occurrences in the 25 unfinished books. Seventy chapters and 1,195 verses are fully reviewed in the 14 completed books. The lexical definition count for the Old Testament is 77,398, up 8,060. The New Testament retains its complete adjudication of 176,306 eligible words, with 176,225 literal correspondences and 81 implicit renderings. The KJV total is 463,004 literal correspondences. [Publication and correction ledger](shell-109-kjv-book-publication.json), [New Testament adjudication](shell-99-kjv-nt-adjudication-status.json)

The baseline comparison checked every eligible position in the three books. It found 11,187 newly available explanations, including 4,453 for previously aligned words. It retained 1,105 earlier explanations verbatim. Three existing definitions were recomputed for corrected native owners in Hosea 1:2, 4:18 and 12:6. The ledger documents 35 corrected legacy groups affecting 45 positions. There are 6,702 newly aligned positions and one existing position reclassified as implicit in Hosea 1:10. The English article before “living God” now receives an explanation without a gold owner, which accounts for the difference between the gross and net additions. [Correction and occurrence records](shell-109-kjv-book-publication.json)

## Linguistic evidence

- **Lamentations.** The two occurrences of “gold” in 4:1 resolve to the first and second gold nouns. In 2:2, “and … not” resolves to the traditional conjunction and negator, distinct from the separate verb for showing mercy. Eight traditional readings in the book have their own gold ownership and source label. [Textual and editorial evidence](shell-109-kjv-book-sources.json)
- **Amos.** In 4:8, the plural “cities” identifies the thirsty towns and the singular “city” identifies the destination. In 8:8, “drowned” uses the separately labeled traditional reading for sinking. The first “flood” has a contextual explanation for the KJV's river comparison and no gold highlight because the installed position reads “light.” The later “flood” has the exact native owner for the Nile comparison. The review explains the wordplay on Lo-debar and Karnaim in 6:13 and distinguishes the KJV’s building-line interpretation in 7:7 from the underlying rare metal term. [Textual and editorial evidence](shell-109-kjv-book-sources.json)
- **Hosea.** The symbolic names in chapters 1 and 2 are scoped independently of the repeated phrases that explain them. Hosea 5:5 distinguishes the two occurrences of “Israel.” Hosea 12:6 now assigns each “thy God” to its own occurrence. The review uses separate KJV and Hebrew/JPS coordinates at the three versification shifts. The explanations qualify difficult expressions, including “Give ye” in 4:18, “two furrows” in 10:10 and “I will be” in 13:10 and 13:14. [Textual and editorial evidence](shell-109-kjv-book-sources.json)

Each review pins the exact KJV verse and ordered Hebrew witness, including surface form, lexical identifier, morphology and language. OET and MACULA with Cherith contribute positioned comparisons and have some shared source ancestry. JPS 1917 and published translator notes provide independent editorial comparison. The publisher checks repeated words by clause and validates exact English and native positions for six previously withheld scopes. Implicit renderings carry no gold ownership. Accepted contextual explanations are preserved where they still apply. [Source versions and checksums](shell-109-kjv-book-sources.json), [Authored decisions](../tools/word-study-book-reviews)

## Reproduction and preservation

Replay the first 14 ranked book reviews using the immutable Shell 105 snapshot, with its alignment.js, kjv-reviewed, kjv-context and kjv-catalog-route at the snapshot root. The 42 accepted whole-book review chapters reproduce byte for byte. The runtime comparison against Shell 108 checked 15,881 assets and found exactly 33 changes comprising the 28 target chapter shards, two indexes, attribution notice, lazy alignment module and service-worker revision. The accepted Scripture and supplied-word bytes for all nine Reader translations, 104 Greek review shards, preceding contextual files and the 86-book Ethiopian collection were preserved. The existing local diagnostic edit was kept outside publication. [Accepted Shell 108 report and Android results](shell-108-word-study.md), [Publisher](../tools/publish-kjv-book-review.js), [Runtime audit](../tools/audit-kjv-book-completion.js)

```text
node tools/prepare-kjv-book-review.js <book-id> <pinned OET directory> <pinned MACULA directory> <Shell 105 snapshot> <new packet file>
node tools/publish-kjv-book-review.js --check <Shell 105 snapshot> data/word-study/alignment <replay publication> tools/word-study-book-reviews/obadiah.json tools/word-study-book-reviews/haggai.json tools/word-study-book-reviews/nahum.json tools/word-study-book-reviews/jonah.json tools/word-study-book-reviews/habakkuk.json tools/word-study-book-reviews/zephaniah.json tools/word-study-book-reviews/malachi.json tools/word-study-book-reviews/joel.json tools/word-study-book-reviews/song-of-solomon.json tools/word-study-book-reviews/ruth.json tools/word-study-book-reviews/micah.json tools/word-study-book-reviews/lamentations.json tools/word-study-book-reviews/amos.json tools/word-study-book-reviews/hosea.json
node tools/audit-kjv-book-completion.js docs/shell-109-kjv-book-publication.json docs/shell-109-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
```

## Verification

| Check | Result | Exit code |
|---|---|---:|
| Static assets | Verified nine Reader metadata sets, 22 script syntax checks, PWA icons and the service worker | 0 |
| Publication and runtime replay | Reproduced 70 review chapters and two indexes. Reverified all 12,295 new word dispositions and explanations. | 0 |
| Baseline comparison | Verified every eligible position in the three books against prior Scripture, owners, explanations and the recorded corrections | 0 |
| Alternate witness guards | Accepted all nine exact readings and rejected 36 variants with mismatched translation, witness length, English offsets or Hebrew morphology | 0 |
| Complete corpus audit | Verified nine Reader editions, 86 Ethiopian books and all KJV chapter counts | 0 |
| Node regression | 602 tests passed | 0 |
| Initial focused Chromium | All 11 Shell 108 cache-upgrade cases passed. Four of five new cases passed. The Amos offline test attempted its first Word Study load after disconnecting. | 1 |
| Focused Chromium replay | All five new cases passed on one worker with the same assertion deadlines, including the verified online-to-offline transition in Amos 8:8 | 0 |
| Consolidated Chromium | All 853 cases across 40 files passed on one worker in 42.5m, including 158 cache-upgrade cases and all five new book cases | 0 |

Retaining a Bible translation saves the Scripture payload. The service worker caches Word Study chapter data separately after an online lookup. The corrected Amos test verifies that cache entry before going offline and replays all three interactions after a full reload. It checks the alternate reading, the first “flood” explanation with no gold owner, the second “flood” with its native owner, and focus return. The runtime needed no correction.

Chromium measured 22 startup scripts and 290,674 decoded JavaScript bytes, 240 bytes below the 290,914-byte limit. The combined catalog route is 111,616 decoded bytes. The Word Study alignment module loads on demand.

## Hosted verification

Cloudflare Pages published runtime commit `103f930ed34f8cd1433c1ff91a1cafb405c73699` on the development branch. All 2,223 hosted files matched their exact Git blobs. The homepage returned the `noindex` X-Robots-Tag. All 25 hosted Chromium cases passed on one worker, including the new whole-book interactions, retained offline use, delayed definitions and focus checks, exact Greek witness labels, Aramaic gold ownership and the constrained Exodus 7:1 selection. The checksum and browser checks both exited 0. [Development preview](https://8d132cf1.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/144916204833), [Hosted verification record](shell-109-hosted-verification.json)

## Targeted Android acceptance

Both Shell 108 checks already passed owner acceptance. The following two Shell 109 checks are pending owner confirmation. [Shell 108 owner acceptance](shell-108-word-study.md#targeted-android-acceptance)

1. **Touchscreen, KJV Lamentations 4:1.** Tap the first “gold,” then close Word Study and tap the second “gold.” Confirm the Hebrew highlight changes and the second explanation identifies the second line. Tap the second Hebrew highlight and confirm only the second instance of “the … gold” is highlighted. Close Word Study and confirm focus returns to the second “gold.”
2. **TalkBack, KJV Amos 8:8.** Activate the first “flood.” Confirm the river comparison is explained and no Hebrew word receives gold highlighting. Close Word Study, activate “drowned,” and confirm TalkBack identifies Hebrew token 14 as an alternate reading from the Westminster Leningrad Codex. Activate it to highlight “and drowned,” then close Word Study and confirm focus returns to “drowned.”
