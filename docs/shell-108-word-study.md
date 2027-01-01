# Shell 108 KJV Word Study

Shell 108 completes Joel, Song of Solomon, Ruth and Micah in ascending order by eligible KJV word count. All 22 chapters, 380 verses and 9,964 eligible word occurrences have an explanation and a reviewed disposition. Eleven Old Testament books now meet the whole-book criteria. Lamentations is next in the ranked inventory. [Ranked 39-book inventory](shell-108-kjv-ranked-inventory.json)

| Rank | Book | Complete chapters | Reviewed verses | Eligible words explained | Literal | Implicit | Lexical definitions | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 8 | Joel | 3/3 | 73 | 1,990 | 1,942 | 48 | 1,605 | 0 |
| 9 | Song of Solomon | 8/8 | 117 | 2,453 | 2,437 | 16 | 2,035 | 0 |
| 10 | Ruth | 4/4 | 85 | 2,485 | 2,441 | 44 | 1,800 | 0 |
| 11 | Micah | 7/7 | 105 | 3,036 | 2,989 | 47 | 2,180 | 0 |
| | **Total** | **22/22** | **380** | **9,964** | **9,809** | **155** | **7,620** | **0** |

The Old Testament gains 5,383 literal Hebrew correspondences and 89 implicit-rendering explanations. The four reviewed books use Hebrew. Old Testament literal coverage rises from 274,695 to 280,078 of 587,409 eligible words, or 47.68%. There are 5,984 implicit renderings and 301,347 unresolved occurrences across the 28 unfinished books. The ranked inventory records 42 fully completed chapters and 698 reviewed verses in the 11 completed books, and 69,338 lexical definitions across the Old Testament, up 6,898 from Shell 107. The accepted New Testament retains 176,225 literal correspondences and 81 implicit renderings across 176,306 eligible words, with adjudication complete in all 27 books. The complete KJV now has 456,303 literal correspondences. [Publication and corrections](shell-108-kjv-book-publication.json), [New Testament adjudication](shell-99-kjv-nt-adjudication-status.json)

A runtime comparison at every eligible position in the four books found 9,119 newly available explanations, including 3,647 for previously aligned words and 89 for new implicit renderings. It verified 842 earlier explanations verbatim. Three prior meanings were recomputed from corrected Hebrew ownership, for “said” in Ruth 2:21, the second “name” in Ruth 4:17 and the first “day” in Song of Solomon 3:11. Thirty-seven bounded corrections affect 42 previously aligned English positions. Every corrected position retains supported gold ownership. [Publication and corrections](shell-108-kjv-book-publication.json)

## Linguistic evidence

- **Joel.** The locust sequence, threshing terms and agricultural images are reviewed in their own clauses. Joel 3:1 uses the traditional causative reading in Hebrew Joel 4:1 for “I shall bring again.” Word Study identifies that reading separately from the installed written form. The precise species behind the locust terms and the reading of several rare agricultural terms remain uncertain. The explanations retain those distinctions without choosing a species unsupported by the sources. [Pinned Hebrew and editorial sources](shell-108-kjv-book-sources.json)
- **Song of Solomon.** Each of the four calls to “return” in 6:13 has its own exact Hebrew token. Two uses of “voice” in 2:14 were reassigned to their respective clauses. The explanation for “most vehement” in 8:6 gives the force of the KJV’s intensifier reading. The underlying expression also admits a divine-name reading. [Source references](shell-108-kjv-book-sources.json)
- **Ruth.** The two purchase verbs in 4:5 point to different positions. “Thou must buy” uses the second-person traditional reading. Ruth 3:15 now points “and she went” to the feminine Hebrew manuscript reading, which the Syriac and Vulgate also support. The traditional additions in 3:5 and 3:17 have exact locations before the following installed words. The Ram and Boaz entries in 4:19 and 4:21 resolve previously withheld scopes by using the marked object of the first verb and the conjunctive subject of the second clause. [Textual and editorial evidence](shell-108-kjv-book-sources.json)
- **Micah.** “Roll thyself” in 1:10 uses the second-person traditional reading. “Dust” retains a separate native owner and explains the echo of Aphrah. The review accounts for the chapter 5 verse-number shift between KJV and the Hebrew and JPS editions. Micah 1:11, 2:4, 2:6, 6:14 and 7:12 retain qualifications where the exact historical referent or interpretation is uncertain. [Hebrew verse mapping and translator notes](shell-108-kjv-book-sources.json)

Each decision pins the exact KJV verse and ordered Hebrew witness, including surface form, lexical identifier, morphology and language. OET and MACULA with Cherith contribute positioned comparisons. JPS 1917 contributes an independent edited English comparison. OET and MACULA have some shared source ancestry. Repeated words, alternate readings and changed groups also require local morphological and clause-level evidence. The publisher checks the earlier withheld scope, the exact Hebrew witness and the independently reviewed replacement scope for three resolved disputes. New implicit renderings have no gold owner. The runtime confirms both directions at every literal occurrence. The new alternate records preserve the installed forms in place and use distinct source labels. [Pinned source versions and checksums](shell-108-kjv-book-sources.json), [Authored decisions](../tools/word-study-book-reviews)

## Reproduction and preservation

Use the immutable Shell 105 build inputs with alignment.js, kjv-reviewed, kjv-context and kjv-catalog-route at the snapshot root. Replay the first eleven book reviews in ranked order. The 20 previously accepted review chapters reproduced byte for byte. The preservation check compared 15,881 runtime assets with Shell 107. Twenty-seven changed, comprising 22 review chapters, two indexes, the attribution notice, the lazy alignment module and the service-worker revision. All Scripture and supplied-word files for the nine translations, all 104 Greek review shards, the earlier contextual chapter files, and the 86-book Ethiopian collection retained their accepted bytes. The local Word Study diagnostic edit was preserved outside the publication. [Shell 107 baseline report](shell-107-word-study.md), [Publisher](../tools/publish-kjv-book-review.js), [Runtime audit](../tools/audit-kjv-book-completion.js)

```text
node tools/prepare-kjv-book-review.js <book-id> <pinned OET directory> <pinned MACULA directory> <Shell 105 snapshot> <new packet file>
node tools/publish-kjv-book-review.js --check <Shell 105 snapshot> data/word-study/alignment <replay publication> tools/word-study-book-reviews/obadiah.json tools/word-study-book-reviews/haggai.json tools/word-study-book-reviews/nahum.json tools/word-study-book-reviews/jonah.json tools/word-study-book-reviews/habakkuk.json tools/word-study-book-reviews/zephaniah.json tools/word-study-book-reviews/malachi.json tools/word-study-book-reviews/joel.json tools/word-study-book-reviews/song-of-solomon.json tools/word-study-book-reviews/ruth.json tools/word-study-book-reviews/micah.json
node tools/audit-kjv-book-completion.js docs/shell-108-kjv-book-publication.json docs/shell-108-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
```

## Verification

| Check | Result | Exit code |
|---|---|---:|
| Static assets | Verified nine Reader metadata sets, 22 script syntax checks, PWA icons and the service worker | 0 |
| Publication and runtime replay | Reproduced 42 review chapters and two indexes. Reverified all 9,964 new word dispositions and explanations. | 0 |
| Comparison with the accepted baseline | Checked all previous owners and explanations in the four books against the recorded corrections | 0 |
| Focused Chromium | Five new book cases and 11 installed Shell 107 cache cases passed on one worker, including offline Ruth | 0 |
| Node regression | 602 passed | 0 |
| Alternate witness guards | All 11 exact readings accepted. Non-KJV selection, changed Hebrew morphology, shifted English offsets and truncated Hebrew were rejected. | 0 |
| Complete corpus audit | Verified all nine Reader translations and 86 Ethiopian books. Every KJV chapter matched the Scripture, supplied-word and alignment counts. | 0 |
| Consolidated Chromium | All 837 cases in 40 files passed on one worker in 42.5m, including all 11 installed Shell 107 cases | 0 |

Chromium measured 22 startup scripts and 290,674 decoded JavaScript bytes, 240 bytes below the 290,914-byte limit. The combined catalog route is 111,612 decoded bytes. Word Study still loads the alignment module on demand. The focused Chromium suite verified that the exact as-read and alternate purchase verbs in Ruth 4:5 work after reloading retained KJV data offline.

## Hosted verification

Cloudflare Pages published runtime commit `be5e599ec6ba6a91713176f4ea9ca6bd23401d36` on the development branch. All 2,223 hosted files matched their exact Git blobs. The homepage returned the `noindex` X-Robots-Tag. All 20 hosted Chromium cases passed on one worker, including the new whole-book interactions, retained offline use, delayed definition and focus checks, exact Greek witness labels, Aramaic gold ownership, and the constrained Exodus 7:1 selection. The checksum and browser checks both exited 0. [Development preview](https://2c0b9870.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/144761805850), [Hosted verification record](shell-108-hosted-verification.json)

## Targeted Android acceptance

The project owner confirmed both Shell 108 checks passed on the development preview for runtime `be5e599ec6ba6a91713176f4ea9ca6bd23401d36`. [Shell 107 owner acceptance](shell-107-word-study.md#targeted-android-acceptance)

1. **Passed. Touchscreen, KJV Song of Solomon 6:13.** Tap the first and fourth “return.” Confirm each has its own gold Hebrew word and the fourth definition identifies the fourth call. Tap that Hebrew word and confirm only the fourth “return” lights up. Close Word Study and confirm focus returns to that word.
2. **Passed. TalkBack, KJV Ruth 4:5.** Activate “buy” after “thou must.” Confirm TalkBack announces Hebrew token 13 as an alternate reading from the Westminster Leningrad Codex. Activate the token and confirm “thou must buy” is highlighted. Close Word Study and confirm focus returns to “buy.”
