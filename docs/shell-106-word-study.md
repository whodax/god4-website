# Shell 106 KJV Word Study

Shell 106 completes the three smallest Old Testament books by eligible KJV Reader word count. Obadiah, Haggai and Nahum now have a reviewed English-to-Hebrew disposition and a contextual definition or grammatical explanation for every eligible word in all 106 verses. Jonah is the next unfinished book at 1,289 eligible words. The inventory ranks all 39 books, with Song of Solomon ninth and Ruth tenth. [Ranked 39-book and chapter inventory](shell-106-kjv-ranked-inventory.json)

| Rank | Book | Completed chapters | Reviewed verses | Eligible words | Literal | Implicit | Explained | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Obadiah | 1/1 | 21/21 | 637 | 581 | 56 | 637 | 0 |
| 2 | Haggai | 2/2 | 38/38 | 1,082 | 995 | 87 | 1,082 | 0 |
| 3 | Nahum | 3/3 | 47/47 | 1,218 | 1,142 | 76 | 1,218 | 0 |
| | **Total** | **6/6** | **106/106** | **2,937** | **2,718** | **219** | **2,937** | **0** |

Literal coverage rose by 1,478 Hebrew occurrences. Another 187 English occurrences gained implicit-rendering explanations. The Old Testament now has 271,577 literal correspondences and 5,637 implicit explanations across 587,409 eligible positions. Literal coverage is 46.23%, with 310,195 unresolved occurrences across the remaining 36 books. The three completed books contain 1,366 contextual lexical definitions, with grammatical and implicit explanations covering the other 1,571 positions. The six completed chapters meet the stricter whole-book criteria. Earlier chapter-completion measures used a different criterion and remain available in the Shell 105 inventory. [Publication evidence](shell-106-kjv-book-publication.json), [Shell 105 inventory](shell-105-kjv-inventory.json)

The old and new runtimes were compared at every eligible position in the three books. The new runtime supplies 2,623 previously unavailable explanations, including 958 for earlier literal alignments, 1,478 for newly aligned words and 187 for new implicit renderings. It returns 313 prior definitions or explanations verbatim. One prior lexical definition changed when the first “saith” in Haggai 2:9 was reassigned from the later oracle formula to the first finite speech verb. The second “saith” now has a passage-specific explanation for the declaration closing the promise of peace. [Recorded corrections](shell-106-kjv-book-publication.json)

## Linguistic method

The review covers complete verses in ascending book order. An editorial row states the exact English occurrence or phrase, the ordered native token positions, the disposition and a passage-specific explanation. The compiler binds each authored row to a fingerprint of the installed Reader verse and its full ordered native witness. It rejects unreviewed eligible words, supplied words, altered witnesses, duplicate decisions, unsupported changes to prior ownership and new scopes intersecting protected discrepancy records. The publication replay records a separate per-verse fingerprint of exact English offsets, gold ownership and implicit dispositions. The runtime audit recomputes it and tests reverse ownership at each aligned occurrence. [Publisher](../tools/publish-kjv-book-review.js), [Runtime audit](../tools/audit-kjv-book-completion.js), [Occurrence-level editorial records](../tools/word-study-book-reviews)

The installed Hebrew text and morphology are checked against independently edited English renderings and positioned evidence from OET and Cherith. JPS 1917 supplies an independent English comparison. The NET translators’ notes and Hebrew grammar references inform cases where clause structure, historical idiom or textual variants matter. OET and MACULA share some underlying source ancestry. Their agreement alone carries less evidentiary weight in repeated forms and disputed phrases. KJV and source scope, exact Hebrew position, morphology and local grammar govern the final decision. The publisher preserves evidence for earlier groups and records 19 precisely bounded corrections affecting 20 previously aligned English occurrences. [Pinned sources and references](shell-106-kjv-book-sources.json)

The developmental browser pass was stopped after a source comparison found 65 newly available generic explanations ahead of the editorial text. The Nahum 3:12 generic wording omitted “holds” from the phrase it explained. The runtime now gives a reviewed entry precedence only when the exact KJV word offsets and all matched original positions agree. The final passage audit verified every eligible word and every delivered book-review explanation. The prior-source comparison found no lost accepted explanation.

- **Obadiah 1:19.** The Ephraim and Samaria field phrases have two native construct nouns. Exact local word order and the distinct place names establish separate Hebrew owners for the two occurrences of “fields.”
- **Haggai 1:1 and 2:9.** Date morphology and the complete parallel phrases distinguish the two occurrences of “month.” The first and second occurrences of “saith” in 2:9 close separate Hebrew clauses and use different lexical forms.
- **Nahum 2:7.** The Hebrew witness allows precise ownership for the KJV’s “Huzzab.” The explanation preserves the KJV designation and gives the attested passive-verbal reading. Historical identification remains uncertain. The checks account for the one-verse shift across the Hebrew chapter boundary and keep the KJV passage coordinates.
- **Obadiah 1:17.** The second English existential “there” introduces holiness and adds no native token. Word Study shows the explanation and the Hebrew panel with zero gold tokens for that selection.

## Reproduction

Use an immutable Shell 105 runtime snapshot with `alignment.js`, `kjv-reviewed`, `kjv-context` and `kjv-catalog-route` at its root. The compiler reads the installed Scripture and earlier catalog data, replays the committed editorial decisions, verifies the baseline review chapter hashes, and rebuilds the two route indexes and six chapter shards. The previous runtime module supports the old-to-new comparison independently of that replay.

The packet tool exports an entire book with exact English offsets, supplied words, accepted owners, known implicit renderings, protected scopes, and the two pinned sources’ positions. A shifted MACULA verse requires a unique full ordered match with at least four tokens and exact morphology. Other textual variants remain for manual review. The tool reproduced the 106 published witness fingerprints and generated the next-ranked Jonah packet for its 48 verses. [Packet tool](../tools/prepare-kjv-book-review.js), [Pinned inputs](shell-106-kjv-book-sources.json)

```text
node tools/prepare-kjv-book-review.js <book-id> <pinned OET directory> <pinned MACULA directory> <snapshot or -> <new packet file>
node tools/publish-kjv-book-review.js --check <Shell 105 snapshot> data/word-study/alignment <replay publication> tools/word-study-book-reviews/obadiah.json tools/word-study-book-reviews/haggai.json tools/word-study-book-reviews/nahum.json
node tools/audit-kjv-book-completion.js docs/shell-106-kjv-book-publication.json docs/shell-106-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
```

## Verification and preservation

The frozen-asset comparison checks the Reader Scripture files, supplied-word formatting, all nine translation assets, the standalone Ethiopian collection, all 104 Greek review shards and every previously published chapter-level contextual catalog file. The exact six reviewed chapters, their two data indexes, the attribution notice, the lazy alignment module and the service-worker revision are the changed runtime files. The New Testament retains 27 adjudicated books, 176,225 literal correspondences and 81 implicit explanations across 176,306 eligible positions. [New Testament adjudication](shell-99-kjv-nt-adjudication-status.json)

| Local check | Result | Exit code |
|---|---|---:|
| Node regression | 602 passed | 0 |
| Static validation | Nine Reader metadata sets, 22 JavaScript syntax checks, asset references, PWA icons and service worker | 0 |
| Book publication and runtime replay | Identical six review shards, two indexes, publication evidence and ranked inventory. Verified all 2,937 offsets, dispositions and meanings. | 0 |
| Prior runtime comparison | 313 explanations preserved verbatim, one corrected after native ownership changed, 19 documented group corrections and no loss of literal coverage | 0 |
| Complete corpus validation | Nine Reader editions and the 86-book Ethiopian inventory loaded. Every KJV chapter matched its expected word counts and alignment coverage. | 0 |
| Focused Chromium | Six passed on one worker, including retained KJV offline and installed Shell 105 asset compatibility | 0 |
| Consolidated Chromium, initial group | 266 passed. The run was stopped after two historical cache-upgrade timeouts. | 1 |
| Consolidated Chromium, exact remaining group | 532 passed, including both cache-upgrade replays and all 11 Shell 105 upgrade cases. One stale fixture and six timeouts were investigated. | 1 |
| Isolated Chromium replays | 18 of 18 passed on one worker, three per timed-out case, at the original deadlines | 0 |
| Corrected Exodus fixture and new repeated-name case | Both passed on each of the Shell 105 and 106 development previews | 0 |

Chromium measured 22 startup scripts and 290,674 decoded JavaScript bytes, 240 bytes below the 290,914-byte budget. The combined route remains 111,608 decoded bytes. New book explanations are delivered in the reviewed chapter shard, and the Haggai case verifies both exact owners and both explanations after an offline reload.

The initial focused run failed four new checks because the fixtures looked for verified offsets before opening Word Study. A fifth check used an incorrectly normalized asset digest. The fixtures now verify offsets after activation and use the normalized digest, with the same runtime assertions and deadlines.

The first consolidated run of the frozen runtime stopped after 266 cases passed and two historical Shell 45 cache-upgrade scenarios timed out at 60 seconds. The 1280 px case reached the post-upgrade offline reload. The 320 px case stopped at the speech verification. Those exact cases passed on one worker in 17.9 seconds and 16.4 seconds with the original deadlines. The serial run covered the exact complement of the 266 recorded passes from the same 805-case test list.

The serial run exposed a stale fallback fixture in Exodus 3:4. Both runtimes already give the two occurrences of “Moses” contextual definitions and Hebrew owners 12 and 13. The old assertion could pass while the generic dictionary result was still visible. The fallback case now selects the first “Moses” in Exodus 2:15 and checks for the generic definition, visible native entries and zero gold owners. A separate case verifies both Exodus 3:4 owners, reverse scopes and focus return. Both cases passed on the immutable Shell 105 and Shell 106 previews with the original deadlines. [Browser cases](../tests/word-study-alignment.spec.js), [Hosted verification record](shell-106-hosted-verification.json)

The six other serial failures concerned the delayed combined catalog route, the first online Haggai selection before its offline check, the Revelation 7:6 alternate clause, the Ephesians 3:21 duration definition, Clear.Bible offline retention, and the startup comparison. The captured traces show pending requests at the delayed-route and Haggai assertion deadlines. The Clear.Bible and startup cases reached the 30-second test deadline. The source of that host timing variation remains unconfirmed. All six passed three fresh, serial replays. The reconciled inventory covers 806 distinct browser cases, including the corrected fallback and the additional Exodus 3:4 regression.

## Hosted verification

Cloudflare Pages published runtime commit `be2169cb1b402f1d685119e337b60f4f368d86ca` on the development branch. All 2,223 hosted files matched their exact Git blobs. The homepage returned the `noindex` X-Robots-Tag. All 11 hosted Chromium cases passed on one worker, including the new whole-book interactions, retained offline use, delayed definition and focus checks, exact Greek witness labels, Aramaic gold ownership, and the constrained Exodus 7:1 selection. The checksum and browser checks both exited 0. [Development preview](https://f4206e66.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/144444785860), [Hosted verification record](shell-106-hosted-verification.json)

## Targeted Android acceptance

1. **Touchscreen, KJV Obadiah 1:19.** Tap each “fields” in turn. Confirm each highlights its own Hebrew token and names its region, Ephraim or Samaria. Tap the second gold token to highlight “the fields of,” then close and confirm focus returns to the second “fields.”
2. **TalkBack, KJV Haggai 2:9.** Activate the first “saith” and confirm the Hebrew entry announces token 9 and the explanation describes the first statement about the temple’s glory. Close and confirm TalkBack returns to that occurrence. Repeat with the second “saith” and confirm it announces token 16 with the prophetic declaration explanation.

The project owner confirmed both checks passed for the Shell 106 development preview, runtime `be2169cb1b402f1d685119e337b60f4f368d86ca`.

| Physical check | Owner-confirmed result |
|---|---|
| Android touchscreen, KJV Obadiah 1:19 | Passed |
| Android TalkBack, KJV Haggai 2:9 | Passed |

[Shell 105 acceptance record](shell-105-word-study.md#targeted-physical-acceptance)
