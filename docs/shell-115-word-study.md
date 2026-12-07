# Shell 115 KJV whole-book completion

Shell 115 completes 2 Kings, Leviticus and 1 Kings: 74 chapters, 2,394 verses and 69,936 eligible Reader occurrences. The delivered runtime audit reports zero unresolved eligible occurrences and an explanation for every eligible occurrence. The accepted baseline is runtime `0ca5a0d80a5b44f83b7ef540ab25e862713ea662` and documentation `ad2faecdd332352b7cadaea95b74988f7de08eed`.

Both Shell 114 physical Android checks passed, as [recorded by the owner in PR #131](https://github.com/whodax/god4-website/pull/131#issuecomment-7466929411). They are accepted and are not requested again. Shells 111–113 remain accepted; Shell 109 retains its separately identified physical-acceptance status in the earlier record.

## Delivered coverage

| Book | Chapters | Verses | Eligible | Literal | Implicit or interpretive | Unresolved | Lexical definitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2 Kings | 25 | 719 | 22,765 | 22,190 | 575 | 0 | 10,951 |
| Leviticus | 27 | 859 | 23,463 | 22,728 | 735 | 0 | 10,148 |
| 1 Kings | 22 | 816 | 23,708 | 23,125 | 583 | 0 | 11,570 |
| Total | 74 | 2,394 | 69,936 | 68,043 | 1,893 | 0 | 32,669 |

Lexical definitions are a subset of contextual explanations. English construction expansions and unsupported literal identifications receive explicit notes without invented gold. Engineering completion measures adjudicated occurrence coverage and reproducible source consistency; it does not establish independent linguistic approval. [Ranked 39-book inventory](shell-115-kjv-ranked-inventory.json) · [Publication and correction guards](shell-115-kjv-book-publication.json)

The Old Testament now has 29 completed books, 386 chapters and 10,130 verses. Across the full OT, 399,060 occurrences have literal positions, 8,734 have implicit explanations, and 179,615 remain unresolved outside the completed books. All 312 chapter shards from the previously completed 26 books retain their accepted checksums. The other 36 ranked inventory rows are unchanged. The New Testament retains 176,225 literal correspondences and 81 implicit explanations, covering 176,306 eligible occurrences. All nine Reader translations and the standalone 86-book Ethiopian collection are preserved. [Preservation evidence](shell-115-preservation.json)

Scripture, Reader code, design, typography, colors, narration and the Shell 114 generated speech/plan scripts are unchanged. The existing local diagnostic modification to `tests/word-study-kjv-scopes.spec.js` retains SHA-256 `22b971c99df353e129950476e93f34f2389b56a30dc1e586361926f16257e85e` and is excluded from commits.

## Source and occurrence review

The source ledger pins the installed MorphHB written witness, OET ordered correspondence, MACULA morphology/glosses and the independent JPS 1917 English comparison. Sources sharing Hebrew ancestry are supporting evidence, not independent human verdicts. Public-domain Strong explanation fields supply the specifically reviewed lexical senses where positioned comparison glosses are unavailable; TWOT metadata is excluded. [Pinned sources, hashes, comparison coverage and reading records](shell-115-kjv-book-sources.json)

The preparation tool corrects the Leviticus 6, 2 Kings 11–12, 1 Kings 4–5 and 1 Kings 22 numbering boundaries. KJV 1 Kings 22:43 combines two Hebrew verses; incomplete comparison witnesses are not forced into a full-verse match. A new unit regression covers these boundaries. Exact verse/native fingerprints and the existing publication integrity checks remain in force.

Forty-four traditional-reading records have exact English scopes, written-source tuples, verse lengths and pinned source references. They append separately labeled readings while preserving the installed written witness. Examples include Leviticus 11:21 possession, the feminine object in 2 Kings 9:33, Tadmor in 1 Kings 9:18 and the two reordered pronouns in 1 Kings 17:15. KJV Abana and Syrians retain the matching written readings rather than being redirected to different marginal names.

The occurrence audit examined 173 repeated-content candidate groups. Corrections separate repeated words by their actual clauses; 55 dependent grammatical corrections separately verify articles, suffixes, verb participants and construct relations. The broader editorial ledger includes adjacent phrase and contextual corrections. [Occurrence decisions](shell-115-repeated-occurrences.json) · [Dependent grammar evidence](shell-115-dependent-grammar.json)

Interpretive differences remain explicit. Leviticus animal names and Azazel retain uncertainty notes; the skin-condition terminology does not assert a modern medical diagnosis. The subject of the KJV penalty interpretation in Leviticus 19:20 is explained without false pronoun gold. KJV linen yarn versus Que, wheel component labels, and the 1 Kings 22:38 armour reading retain their source differences. Jozachar in 2 Kings 12:21 is explained against the different installed name without inventing a correspondence.

[Seventy-four reproducible chapter packets](shell-115-review-packets.json) include every passage, English ordinal, source position, contextual explanation, written witness and correction. The [independent linguistic review process](linguistic-review/README.md) continues to require qualified Hebrew, Aramaic and Greek review, representative completed-book samples, repeated-word and alternate-reading checks, traceable evidence, reviewer/date records and reproducible corrections. **Independent qualified human linguistic review is outstanding and remains a production-release requirement; continued development is permitted.** No independent human approval is claimed. The **73 historical regression failures remain tracked in [Issue #132](https://github.com/whodax/god4-website/issues/132)**; selected regression results do not close that backlog.

## Startup, offline behavior and deployment capacity

The Shell 114 whitespace compaction remains unchanged and reproducible, retaining its 8,350-byte saving. The canonical 22-script startup remains 282,532 decoded bytes by the fixed-budget check, leaving 8,382 bytes below the unchanged **290,914-byte ceiling**. Alignment remains lazy; new correspondence data and the guarded reading registry do not enter eager startup JavaScript. Hosted startup downloads and selection timings will be recorded in the closeout evidence below.

The allowlisted build contains **15,890 deployable static assets**, plus two control files, for **15,892 output files**. There are **4,110** static-asset slots below the 20,000-file Free limit. The largest asset is 4,761,720 bytes, below the 25 MiB per-file limit. The three completed books add data to existing chapter paths, leaving the deployable asset count unchanged. [Build counts and forecasts](shell-115-capacity.json) · [Cloudflare Pages limits, checked December 6, 2026](https://developers.cloudflare.com/pages/platform/limits/)

The conditional all-nine-translation materialized-chapter scenario is **13,320 assets**, leaving **6,680 slots**. It assumes one final representation per translation chapter plus one index per edition, with ancillary assets constant. It is a file-count scenario, not implemented additional coverage, a payload forecast or a packaging migration. No hosting upgrade is included. Chapter lazy loading, offline granularity, bounded caches and the existing measured memory LRU/persistent FIFO decisions are preserved.

The service-worker revision advances to `compact-reader-115`; the accepted Shell 114 runtime is added as an immutable upgrade fixture. Narration sources, compact generation, source attribution and required public documentation remain preserved.

## Shell 111 hardening

The original eight Runable dispositions remain tracked with their evidence and limitations in [the Shell 111 report](shell-111-engineering.md#runable-disposition-and-remaining-work): capacity partially confirmed; the independent linguistic-review gap confirmed and outstanding; development-file exposure confirmed and corrected in development previews, with secret leakage unsubstantiated by the redacted history audit; source duplication/overlap partially confirmed with guarded precedence; FIFO confirmed with only demonstrated cache changes retained; machine-change reviewability confirmed and addressed; SEO/accessibility partially confirmed with clean Scripture routes deferred; and the startup ceiling confirmed and maintained. The static allowlist, API routing, required notices, preview noindex and source/translation witness isolation remain intact.

Cloudflare MCP authorization remains deferred. Existing skills/configuration are preserved. Wrangler refreshed its existing session normally after an expired access token; no new authorization, permission expansion, beta CLI installation or hosting change occurred. Before deployment, production remained `bce66f94-ae16-4e66-a514-125c663652e9` on main and the shared build-output default was the original empty value; the versioned configuration remains `./dist`.

## Consolidated verification and preview

The final 616 unit tests pass with zero failures or skips. Publication replay reproduces all 388 files; the ranked inventory verifies every eligible occurrence in the three books. All 74 review packets reproduce, all nine translation metadata sets validate, and the catalog route check passes. Browser, hosted-response and performance closeout evidence is being collected before the development preview is delivered.

## Two new physical Android checks

Only these two new checks are requested after the final verified Shell 115 preview is published:

1. **Touchscreen — Leviticus 11:21, “have.”** Open KJV, tap “have,” confirm its contextual explanation and separately labeled traditional Hebrew reading, reverse-select the gold Hebrew token, and close with focus returning to “have.” Retain KJV, reload offline, and repeat that selection.
2. **TalkBack — 1 Kings 13:2, the three occurrences of “altar.”** Activate them in order. Confirm distinct native positions 2, 6 and 7, reverse-select each gold token, and close Word Study with focus returning to the selected English occurrence.

Shell 114’s two passed checks are not repeated. Automated Chromium evidence is not physical Android acceptance.

## Next ranked work

The verified next smallest unfinished books are 1 Samuel (24,173 eligible), 2 Chronicles (25,194), Deuteronomy (27,420), Exodus (31,539) and Numbers. No additional book is expanded during Shell 115. Keep PR #131 open, draft and unmerged; production deployment remains unauthorized.
