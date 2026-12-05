# Shell 107 KJV Word Study

Jonah, Habakkuk, Zephaniah and Malachi meet the whole-book completion criteria. All 212 verses and 5,952 eligible KJV words have a passage-specific definition or grammatical explanation. The runtime audit found zero unresolved occurrences and verified every literal correspondence in both directions. Seven of 39 Old Testament books are now complete under the whole-book criteria. Joel is next at 1,990 eligible words. [Ranked 39-book and chapter inventory](shell-107-kjv-ranked-inventory.json)

| Rank | Book | Chapters complete | Verses reviewed | Eligible words | Literal | Implicit | Lexical definitions | Unresolved |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 4 | Jonah | 4/4 | 48/48 | 1,289 | 1,230 | 59 | 869 | 0 |
| 5 | Habakkuk | 3/3 | 56/56 | 1,400 | 1,311 | 89 | 942 | 0 |
| 6 | Zephaniah | 3/3 | 53/53 | 1,555 | 1,457 | 98 | 1,088 | 0 |
| 7 | Malachi | 4/4 | 55/55 | 1,708 | 1,646 | 62 | 1,294 | 0 |
| | **Total** | **14/14** | **212/212** | **5,952** | **5,644** | **308** | **4,193** | **0** |

The review added 3,119 individually verified literal correspondences and corrected one previously aligned English article to implicit. The net gain is 3,118 literal correspondences and 258 implicit explanations, resolving all 3,376 outstanding occurrences in the four books. Old Testament coverage is now 274,695 literal and 5,895 implicit across 587,409 eligible occurrences, or 46.76% literal and 306,819 still unresolved outside the seven completed books. The New Testament retains 176,225 literal and 81 implicit across 176,306 eligible occurrences, giving the KJV 450,920 literal correspondences. [Publication ledger](shell-107-kjv-book-publication.json), [New Testament adjudication](shell-99-kjv-nt-adjudication-status.json)

The prior-runtime comparison found 5,368 newly available explanations, including 1,992 at previously aligned positions. It preserved 582 earlier explanations verbatim. The two older contextual explanations for “day” in Zephaniah 1:15 changed when the review established exact owners for the two occurrences. The publisher records 20 bounded group corrections affecting 22 previously aligned words. The indefinite article in “a day of wrath” is the one previous literal occurrence that now has an implicit explanation. [Publication ledger and corrections](shell-107-kjv-book-publication.json)

## Evidence and runtime behavior

The review follows ascending book order and binds every authored decision to the exact KJV verse and its installed ordered Hebrew surface, lexical identifier, morphology and language. OET Literal Version and MACULA with Cherith supply positioned comparisons. JPS 1917 supplies an independent English rendering. The NET translator notes, printed witnesses and Hebrew grammar inform difficult readings. OET and MACULA share source ancestry, so their agreement alone does not establish ownership for repeated words or disputed wording. The compiler rejects overlapping decisions, supplied English words, changed witnesses and undocumented changes to earlier ownership. The runtime audit independently recomputes the exact-offset and ownership fingerprint for each verse and verifies reverse selection along with each explanation. [Source pins and facsimile](shell-107-kjv-book-sources.json), [Occurrence reviews](../tools/word-study-book-reviews), [Compiler](../tools/publish-kjv-book-review.js), [Runtime inventory audit](../tools/audit-kjv-book-completion.js)

- **Jonah 1:3.** The three occurrences of “Tarshish” have separate Hebrew positions, and reverse selection stays with the appropriate clause. KJV Jonah 1:17 and 2:1–10 are checked against their shifted Hebrew and JPS coordinates.
- **Habakkuk 3:16.** The Hebrew verb for raiding accepts the KJV’s third-person suffix analysis, while the installed morphology marks the closely related first-person plural reading. The English addition “with his troops” describes the raid and has no separate Hebrew word. Its explanation leaves the Hebrew entries visible with zero gold tokens for that selection.
- **Zephaniah 3:15.** The printed Second Rabbinic Bible, volume III, folio 199 recto, has תִרְאִי, “you will see,” at source token 11. The installed Leningrad token תִֽירְאִ֥י means “you will fear.” The runtime retains the Leningrad form in its original position and labels the historical form as an alternate Hebrew reading. “Thou,” “shalt” and “see” share that alternate owner. The negation and surrounding words keep their own Hebrew positions. [Primary facsimile](https://archive.org/details/The_Second_Rabbinic_Bible_Vol_3/page/n395/mode/1up)
- **Malachi 4:2.** The visible KJV chapter remains 4. The underlying Hebrew and JPS comparison is 3:20. The phrase “the Sun” has the native sun noun as its shared owner after online selection and an offline reload.

The explanations distinguish remaining interpretation questions from exact correspondence. These include Habakkuk 1:9, the force of Habakkuk 2:15, and the difficult relationship and divorce clauses in Malachi 2:15–16. The explanations describe the KJV reading and qualify the interpretation where the sources diverge.

## Reproduction and preservation

Use an immutable snapshot of the Shell 105 runtime containing `alignment.js`, `kjv-reviewed`, `kjv-context` and `kjv-catalog-route`. The Shell 106 author files are replayed first in rank order. All six of their generated review shards match the accepted publication byte for byte. The four new author files follow in the same rank order. A separate comparison against accepted Shell 106 pinned 15,881 runtime assets. Twenty files changed, consisting of the 14 reviewed chapters, two route indexes, the attribution notice, the lazy alignment and Word Study controller modules, and the service-worker revision. The complete runtime audit loaded all nine Reader translations and all 86 books of the standalone Ethiopian collection. Every KJV chapter retained its eligible and supplied-word counts and matched the expected alignment inventory. All 104 Greek review shards and the earlier chapter-level contextual catalog are byte-identical. [Shell 106 publication](shell-106-kjv-book-publication.json), [Source pins](shell-107-kjv-book-sources.json)

```text
node tools/prepare-kjv-book-review.js <book-id> <pinned OET directory> <pinned MACULA directory> <Shell 105 snapshot> <new packet file>
node tools/publish-kjv-book-review.js --check <Shell 105 snapshot> data/word-study/alignment <replay publication> tools/word-study-book-reviews/obadiah.json tools/word-study-book-reviews/haggai.json tools/word-study-book-reviews/nahum.json tools/word-study-book-reviews/jonah.json tools/word-study-book-reviews/habakkuk.json tools/word-study-book-reviews/zephaniah.json tools/word-study-book-reviews/malachi.json
node tools/audit-kjv-book-completion.js docs/shell-107-kjv-book-publication.json docs/shell-107-kjv-ranked-inventory.json - data/word-study/alignment/kjv-context --check
node tools/build-kjv-catalog-route.js --check
```

## Verification

| Check | Result | Exit code |
|---|---|---:|
| Node regression | 602 passed | 0 |
| Static assets | Validated all nine Reader metadata sets, 22 startup scripts, PWA icons and the service worker | 0 |
| Publication replay and whole-book runtime audit | Identical generated review data and inventory. All 5,952 new book decisions verified. | 0 |
| Accepted-runtime comparison | Verified every earlier meaning and every previously published gold owner in the four books against the bounded corrections | 0 |
| Alternate witness validation | Accepted the pinned Zephaniah reading and rejected a different translation, changed Hebrew morphology and tampered English offsets | 0 |
| Complete corpus audit | All nine Reader editions and the separate 86-book Ethiopian collection loaded. Every KJV chapter matched its counts. | 0 |
| Focused Chromium | Four new cases passed on one worker, including bidirectional gold, exact alternate witness and offline Malachi | 0 |
| Consolidated Chromium | All 821 cases in 40 files passed on one worker in 35.6 minutes, including all 11 installed Shell 106 cases | 0 |

Chromium measured 22 startup scripts and 290,674 decoded JavaScript bytes, 240 bytes below the 290,914-byte limit. The combined catalog route is 111,608 decoded bytes. The alignment and alternate-reading code load with Word Study. The Malachi test confirms the reviewed definition and exact Hebrew owner after retained KJV data is loaded offline.

## Hosted verification

Cloudflare Pages published runtime commit `c6ad4bb7eb50a17c7b058d5be74b595952f6affe` on the development branch. All 2,223 hosted files matched their exact Git blobs. The homepage returned the `noindex` X-Robots-Tag. All 15 hosted Chromium cases passed on one worker, including the new whole-book interactions, retained offline use, delayed definition and focus checks, exact Greek witness labels, Aramaic gold ownership, and the constrained Exodus 7:1 selection. The checksum and browser checks both exited 0. [Development preview](https://cbd6cd48.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/144606914894), [Hosted verification record](shell-107-hosted-verification.json)

## Targeted Android acceptance

The project owner confirmed both checks passed on the Shell 107 preview, runtime `c6ad4bb7eb50a17c7b058d5be74b595952f6affe`. [Shell 106 acceptance record](shell-106-word-study.md#targeted-android-acceptance)

1. **Passed — touchscreen, KJV Jonah 1:3.** Tap all three occurrences of “Tarshish” in turn. Confirm each has its own gold Hebrew token. Tap the third gold token and confirm only the final “unto Tarshish” lights up. Close Word Study and confirm focus returns to the third “Tarshish.”
2. **Passed — TalkBack, KJV Zephaniah 3:15.** Activate “see.” Confirm TalkBack announces the distinct Hebrew entry as token 11, an alternate reading from the Second Rabbinic Bible. Activate that entry and confirm “thou,” “shalt” and “see” light up. Close Word Study and confirm focus returns to “see.”
