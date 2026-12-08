# Shell 112 KJV Word Study

Shell 112 completes Zechariah, Ezra and Nehemiah. Every eligible KJV word in all 37 chapters and 897 verses has a passage-specific explanation, with zero unresolved occurrences. Twenty Old Testament books now meet the whole-book completion criteria. [Ranked 39-book inventory](shell-112-kjv-ranked-inventory.json)

| Rank | Book | Chapters | Verses | Eligible and explained | Literal | Implicit | Lexical definitions | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 17 | Zechariah | 14/14 | 211 | 6,224 | 6,025 | 199 | 4,488 | 0 |
| 18 | Ezra | 10/10 | 280 | 7,208 | 7,123 | 85 | 5,458 | 0 |
| 19 | Nehemiah | 13/13 | 406 | 10,127 | 10,026 | 101 | 7,513 | 0 |
| | **Total** | **37/37** | **897** | **23,559** | **23,174** | **385** | **17,459** | **0** |

Old Testament literal alignment reached 310,753 of 587,409 eligible occurrences (52.90%), a net gain of 11,313 over Shell 111. The Old Testament now has 6,243 implicit explanations, 108,856 lexical definitions (up 15,262) and 270,413 unresolved occurrences across 19 unfinished books. The 20 completed books cover 141 chapters and 2,838 verses. The release publishes 20,744 new or updated passage-specific explanations across the three books, including grammar, and reviews 217 inherited ownership groups. There are 11,498 newly aligned positions before taking account of the earlier literal scopes reclassified as implicit. The KJV as a whole has 486,978 literal correspondences. New Testament adjudication remains complete, with 176,225 literal positions and 81 implicit explanations of 176,306 eligible words. [Occurrence and correction ledger](shell-112-kjv-book-publication.json) · [New Testament inventory](shell-99-kjv-nt-adjudication-status.json)

## Linguistic review

- **Zechariah.** The source-coordinate bridge maps KJV 1:18–21 and 2:1–13 to their Masoretic chapter 2 positions. The review explains the visions in their passages, including the craftsmen of 1:20, the vineyard expression of 11:2 and the difficult day-of-the-LORD wording in 14:6. In 11:2, selecting “vintage” points to the traditional Hebrew noun for the grape harvest, with the written form retained beside it. [Exact readings and source versions](shell-112-kjv-book-sources.json)
- **Ezra.** Hebrew covers 213 verses and Aramaic covers 67. Aramaic runs from 4:8 to 6:18 and from 7:12 to 7:26, with the changes back to Hebrew checked at 6:19 and 7:27. Ezra 4:20 gives the three payments distinct Aramaic owners. In the census lists, names and number components were checked in sequence, including repeated names and totals. The review labels the traditional Aramaic readings at 4:9, 5:12 and 6:17 and the traditional plural Hebrew verb behind “had taken” at 10:44. [Exact readings and source versions](shell-112-kjv-book-sources.json)
- **Nehemiah.** The review reconciles KJV/Masoretic numbering in chapters 4, 7, 9 and 10. The installed Leningrad-based chapter omits the KJV horses-and-mules verse at 7:68. The KJV route uses a separately identified Hebrew reading with nine positions, corroborated by JPS 1917 and published translator notes. The audit checks the next verse against its own witness and keeps the variant within the KJV. In 4:23, the Vulgate helps explain the KJV undressing and washing clause. The installed Hebrew is difficult and mentions a weapon and water. The five English words in that clause have contextual explanations and zero gold owners. [Separate witness and interpretive sources](shell-112-kjv-book-sources.json)

The 29 labeled traditional readings use exact source positions and keep the corresponding written forms available. Nehemiah 7:68 is a separately sourced whole verse with a verse-level source label. JPS 1917 supplies independent English comparison. OET, MACULA and the morphology release share some ancestry in their Hebrew source. The review uses this evidence with exact KJV wording, ordered native surface, morphology and language, including correction records where the inherited ownership conflicted with the passage evidence. Test and compiler validation establish reproducibility and runtime ownership. Independent qualified human linguistic review and 73 adjudicated historical regression failures remain production-release requirements. [Source ledger](shell-112-kjv-book-sources.json) · [Issue #132](https://github.com/whodax/god4-website/issues/132)

## Reproduction and preservation

The immutable compiler base is Shell 105 commit `67ac6e4907069a02a2204a27614042b2c2cf8090`. Put its `alignment.js`, `kjv-reviewed`, `kjv-context` and `kjv-catalog-route` at the snapshot root. Prepare packets with the pinned OET and MACULA directories and the same immutable review snapshot. The order below is the eligible KJV word-count order. [Packet preparation](../tools/prepare-kjv-book-review.js) · [Published review inputs](../tools/word-study-book-reviews)

```powershell
$snapshot = 'path/to/shell-105-snapshot'
$books = 'obadiah','haggai','nahum','jonah','habakkuk','zephaniah','malachi','joel','song-of-solomon','ruth','micah','lamentations','amos','hosea','ecclesiastes','esther','zechariah','ezra','nehemiah','daniel'
$reviews = $books | ForEach-Object { "tools/word-study-book-reviews/$_.json" }
node tools/publish-kjv-book-review.js --check $snapshot data/word-study/alignment docs/shell-112-kjv-book-publication.json $reviews
node tools/audit-kjv-book-completion.js docs/shell-112-kjv-book-publication.json docs/shell-112-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
node tools/audit-word-study-corpus.js shell-112-live-audit.json
```

The publisher reproduced all 143 generated files, including the 104 chapter shards from the 17 earlier books. The preservation comparison checks all nine Reader editions and the separate 86-book Ethiopian collection. All Scripture text and supplied-word data matched Shell 111. Runtime changes are limited to 37 reviewed chapter shards, two indexes, one attribution notice, the Nehemiah 7:68 native asset, two lazy modules and the worker revision. The Word Study cache policy and the versioned Pages allowlist stay in place. [Preservation evidence](shell-112-preservation.json)

## Automated verification

| Check | Result | Exit code |
|---|---|---:|
| Static assets and runtime build | Nine Reader editions, 22 startup scripts, PWA worker and icons. The Pages build has 15,890 static assets and 4,110 free slots. | 0 |
| Source and corpus replay | Three prepared packets reproduced byte for byte. The 20-book publication reproduced all 143 generated assets. The live audit passed for nine Reader editions and the separate Ethiopian collection. | 0 |
| Unit regression | 611 tests passed serially. The initial parallel run exposed the obsolete KJV omission assertion and a VM startup timeout in an importer test. | 1 initially, 0 serially |
| Chromium | 634 of 637 passed in the first consolidated run. All 68 historical asset contracts and all 11 Shell 111-to-112 upgrade checks passed, including at 320px. | 1 initially |
| Material browser replays | Nehemiah 7:68 and Ezra 6:5 passed their corrected assertions. Psalm 24:10 retained the same first-occurrence and two-token checks. One additional WEB replay expired at page load before selection. | 1 for the combined replay, which also contained the Numbers case below |

The consolidated run exposed two expectations tied to superseded content. The Nehemiah fallback check now uses WEB, where this independently supplied KJV witness must stay unavailable. The Ezra browser check verifies that the last “of” belongs to the Aramaic construct for “in the house of” and that the separate divine noun owns “God.” Both tests verify their exact scopes with their original assertion deadlines. The narrow 320px upgrade also passed an isolated replay after an initial timeout, and subsequently passed in the consolidated run.

The unchanged Numbers 31:12 offline case remains intermittent locally. The first consolidated run failed. Two of three subsequent exact replays and three of four dedicated traced runs passed. A failed trace placed about 4.2 seconds between the cached dictionary provider response and the controller request, and the alignment script request began after the five-second assertion deadline. A diagnostic run on each of the accepted and new runtimes verified Hebrew position 20, the Moab definition, cached chapter data and offline focus return. The script scheduling delay remains unexplained. Existing assertion deadlines and the Numbers runtime data were preserved. [Local verification record](shell-112-local-verification.json)

The canonical startup uses 290,674 decoded JavaScript bytes, 240 below the 290,914-byte limit. The Windows local server also served the checked-out CRLF form, so its raw transfer decoded to 296,416 bytes before canonical normalization. The two modified Word Study modules load outside document startup.

## Development preview

Cloudflare Pages published runtime `a85f42d95949043dc5d86176297cd237213c7820` on the development branch. All 15,889 checked responses matched the canonical runtime manifest byte for byte. The homepage returned `noindex`. Development source paths returned the custom 404 page, and the API retained its expected GET response. [Verified development preview](https://02b54e50.god4-us.pages.dev/#companion) · [Hosted checksum and browser evidence](shell-112-hosted-verification.json)

All nine hosted Chromium checks passed, with exit code 0. They cover the four new interactions, startup and font failure, keyboard access, persistent cache retention and the retained Daniel and Numbers offline reads. Actual hosted startup measured 290,674 decoded script bytes across 22 requests. Nehemiah 7:68 and Numbers 31:12 both passed a complete offline reload. Wrangler confirmed the same production deployment ID before and after preview publication.

## Targeted Android acceptance

The owner confirmed both Shell 112 Android checks passed for runtime a85f42d95949043dc5d86176297cd237213c7820. This records the touchscreen check for Ezra 4:20 and the TalkBack check for Nehemiah 7:68. The owner confirmed both Shell 111 Android passes on December 4, 2026. [Recorded Shell 111 acceptance](shell-111-engineering.md#physical-android-acceptance)

1. **Touchscreen, KJV Ezra 4:20.** Tap “toll” and confirm the definition describes a tax or levy and the Aramaic token is gold. Tap that token and confirm only “and toll” is highlighted in English. Close Word Study, then tap “custom” and confirm it explains a customs charge and highlights a different Aramaic token.
2. **TalkBack, KJV Nehemiah 7:68.** Open “mules.” Confirm the definition refers to the returning community and TalkBack identifies Hebrew token 6 as an alternate reading from the Hebrew witness published by Chabad.org. Activate the Hebrew token and confirm Word Study highlights “their mules.” Close and confirm focus returns to “mules.”
