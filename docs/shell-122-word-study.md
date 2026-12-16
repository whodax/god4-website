# Shell 122 — final KJV whole-book completion

Continues owner-accepted Shell 121 runtime `a4145bba91d1a523126dcfc7582f20a3d99fbe33` and documentation `1a7742e2f670b7cd7a8c9058d193f1aac74a3607`. Both Shell 121 Android checks were owner-confirmed passed in PR #131 and were not repeated. Final runtime: 190971d4d720aca8c71c72c3ea8300082255c348. Initial verified candidate: bc12206e26635fe15088b9aad6198722d5d028a6.

## Completion and classification

| Scope | Chapters | Verses | Eligible | Literal/source-linked | Implicit/interpretive | Contextual definitions | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Jeremiah | 52 | 1,364 | 41,456 | 40,350 | 1,106 | 20,527 | 0 |
| Old Testament, 39 books | 929 | 23,145 | 587,409 | 573,197 | 14,212 | 319,802 | 0 |
| New Testament, 27 books | 260 | 7,957 | 176,306 | 176,225 | 81 | 12,981 | 0 |
| KJV, all 66 books | 1,189 | 31,102 | 763,715 | 749,422 | 14,293 | 332,783 | 0 |

Jeremiah resolves the 23,020 previously outstanding occurrences. “Literal” is the engineering inventory's source-correspondence classification, not a claim that every English word independently translates a Hebrew or Aramaic word. Implicit/interpretive explanations retain their explicit labels and do not manufacture gold links. The existing storage schema combines those two explanation types; this report does not invent a retrospective semantic split. Contextual definitions overlap coverage and must not be added to eligible counts.

The [ranked 39-book inventory](shell-122-kjv-ranked-inventory.json) and [66-book reconciliation](shell-122-kjv-66-book-reconciliation.md) provide per-book results. Definition counts include the actual lazy context catalog; the accepted NT files and baseline-compatible per-book corpus metrics are unchanged. The additional lazy-context counting mode measures existing definitions rather than introducing NT coverage.

## Source-backed adjudication

All 52 chapters were reviewed through the established pipeline. The pinned MorphHB revision is `3d15126fb1ef74867fc1434be1942e837932691f`. OET, MACULA/Cherith, written/traditional readings and targeted lexical evidence are recorded with revision/hash provenance in the [source ledger](shell-122-kjv-book-sources.json), [portable research checkpoint](shell-122-research-checkpoint.json) and [book specification](../tools/word-study-book-reviews/jeremiah.json).

All 1,364 primary verse-token tuples were checked against the pinned Hebrew/Aramaic source. Reader Jeremiah 9:1 corresponds to Hebrew 8:23; Reader 9:2–26 corresponds to Hebrew 9:1–25. The preparation pipeline now records these 26 source-reference adjustments without rewriting Scripture or borrowing tokens across verse boundaries. OET comparison covers 1,363 verses (39:13 absent); MACULA comparison covers 1,218. Comparison coverage is not represented as complete independent verification.

Jeremiah 10:11 retains all 15 Aramaic source tokens, with distinct repeated heavens/earth positions. Hebrew homonyms are not substituted. All 138 written/traditional cases have explicit dispositions; 62 selected traditional forms are separately guarded by edition, full primary tuple and selected-word evidence. Read-but-unwritten additions at 31:38 and 50:29 are anchored without replacing primary tokens. Repeated-word ownership and adjacent grammatical-head audits finish with no open flagged cases.

Representative qualifications include 15:11 “remnant” as an interpretive rendering without an invented noun link; 46:25 “multitude” alongside the Amon/No proper-name issue; 52:29 “carried away captive” understood from context without borrowing a preceding verse's verb; distinct written/traditional forms at 23:18 and the five “me” occurrences at 51:34; burden/oracle wordplay at 23:33–39; and qualified rare or disputed vocabulary at 43:12, 46:20, 48:9 and 48:34. These qualifications are preserved in passage-specific explanations.

The [occurrence audit](shell-122-occurrence-review.json) and [negative/disputed-case audit](shell-122-negative-review.json) record automated checks and editorial dispositions. They establish reproducible engineering evidence, not independent human linguistic approval.

## Human review and reviewability

Qualified independent human linguistic review remains an **outstanding production-release requirement**, not a blocker to continued development. No such approval is claimed. Reviewers should follow the [existing review procedure](linguistic-review/README.md), sample completed books and source languages, inspect repeated words, variants, contextual definitions and grammar, and record evidence-linked corrections and their verification.

There are [52 chapter review packets](linguistic-review/shell-122/), [52 chapter change reports and a complete book report](word-study-changes/shell-122/). They identify affected passages, English spans, original-language positions, source evidence, alignment changes and contextual explanation changes. Their [artifact verification](shell-122-review-artifact-verification.json) checks reproducible hashes against accepted and completed runtime revisions. The portable checkpoint preserves the research steps, decisions and compiler inputs; authentication helpers are excluded.

## Preservation and reproducibility

The compiler replay checks 931 outputs against the immutable established compiler base. All 877 previously completed OT chapter checksums are unchanged; all other 38 ranked OT rows, all 27 NT baseline-compatible book metrics, the other eight Reader edition metrics and the standalone 86-book Ethiopian collection are preserved. All 1,364 Jeremiah Scripture texts and primary witnesses match the accepted-runtime packet; the 1,254 previously present Jeremiah catalog rows are independently preserved.

Only separately guarded Jeremiah traditional-reading registry records were added to alignment configuration. All other alignment executable code, lazy context catalog, source witnesses, Reader/UI/CSS, typography, narration and source-selection architecture remain unchanged. The existing owner diagnostic modification remains local and excluded from commits. See [preservation evidence](shell-122-preservation.json).

## Engineering verification and preview

Final verified development preview: **[https://2e88dfb2.god4-us.pages.dev](https://2e88dfb2.god4-us.pages.dev)**. Published through existing Wrangler 4.113.0 to the existing development branch only.

- **639 unique unit cases verified**: 635 existing and four new. The initial full invocation had 638 passes and one new fixture failure: the Aramaic “say” lemma is at native position 1, not 0. After correcting the fixture, all four new cases passed. They passed again after the closeout wording correction. Runtime data were not changed to satisfy the fixture. See [unit evidence](shell-122-unit-verification.json).
- **928 selected local browser cases covered**: the initial matrix had 923 passes and five failures; all five passed focused reruns without runtime, assertion, timeout or cache-policy changes. These involved Acts 8:37, WEB Moab, Ephesians, Revelation 7:6 and a 320px accepted-worker upgrade hash check. Their nondeterministic cause remains unestablished and is retained as a diagnostic risk, separate from the 73 historical full-suite failures. No single 928/928 green invocation is claimed. See [local evidence](shell-122-local-verification.json).
- **136/136 hosted browser cases passed** on the initial candidate across Shells 114–122. Performance review exposed duplicated possessive gloss wording in the final verse. Nine contextual explanations at 52:34 were clarified using the existing pinned evidence, including the daily-ration idiom and passive provision verb. Seven existing scoped meanings were replaced and two existing fallback meanings received explicit contextual overrides. Every other compiled field, Scripture text, primary tuple and correspondence position is unchanged. The Jeremiah contextual-definition counter was rerun and remains 20,527. See the [correction record](shell-122-closeout-correction.json).
- **16/16 Jeremiah cases passed locally after the correction and 16/16 passed on the final preview**, covering Aramaic repeats, traditional additions, distinct repeated ownership, no invented gold, reverse highlighting, focus return and retained offline first/Aramaic/final verse reloads. [Initial hosted matrix](shell-122-hosted-browser-verification.json); [final focused hosted result](shell-122-closeout-browser-verification.json).
- The initial all-book deterministic replay passed for **931 outputs**. The closeout compiler stage regenerated 931 outputs from the immutable base, preserving all 877 accepted OT chapter hashes. Only the final chapter’s nine explanation records changed. Source-boundary checks, compact-runtime checks, catalog-route checks, asset validation, full corpus reconciliation, preservation comparisons and review-artifact hashes provide consolidated evidence.
- Final hosted verification matched **15,889/15,889 actual response bodies** against the build hashes, with **26 exposure/API probes passing**. Custom 404 bodies, API JSON behavior, source/license access and preview noindex were inspected; status codes alone were not treated as proof. [Hosted-body report](shell-122-hosted-verification.json).

Cold startup measured **282,532 decoded JavaScript bytes** in each of three short-viewport samples, retaining **8,382 bytes headroom**. Encoded script bodies measured 74,289–74,392 bytes and script transfers 80,889–80,992 bytes. The taller 390×844 viewport loaded 284,340 decoded bytes, retaining 6,574 bytes headroom. All four samples stayed under the unchanged **290,914-byte ceiling**, with **zero startup alignment requests**.

Final online word-selection samples took 257–914 ms; offline samples took 100–166 ms. They verified Jeremiah 1:1 and corrected 52:34, reverse gold and focus return. Service-worker installation requests were recorded separately. Skip-to-content navigation, 320px touch layout and required source attribution passed. These are single-machine Chromium laboratory samples, not physical Android approval, field Core Web Vitals or human linguistic sign-off. See [performance evidence](shell-122-performance-verification.json).



## Deployment capacity and isolation

The [actual build inventory](shell-122-capacity.json) contains **15,890 deployable static assets**, plus two deployment control files, leaving **4,110 of 20,000** free-tier asset slots. The largest asset is 4,761,720 bytes. Counted alignment JSON occupies 167,436,167 decoded bytes across 13,425 files; development tools, tests, research packets and engineering documentation are excluded from the deployable allowlist.

A conditional materialized chapter-package architecture for all nine editions projects **13,320 assets / 6,680 remaining slots**: 10,846 chapter packages, nine edition indexes and 2,465 other assets held constant. It would replace overlapping alignment JSON while preserving witness/source distinctions, lazy loading, chapter-level offline access and definitions. This is an architectural capacity estimate, **not implemented translation coverage or a measured future payload guarantee**. No paid hosting upgrade is authorized or performed.

Production remains at deployment bce66f94-ae16-4e66-a514-125c663652e9 on main. The original shared output default is restored to empty; the existing build command and root are preserved, while versioned Wrangler configuration retains ./dist. No MCP authorization retry, broader permissions, beta CLI, paid hosting upgrade, merge or production deployment occurred. See [before/after state evidence](shell-122-cloudflare-state.json).

## Runable findings carried forward from Issue #132

| Finding | Disposition | Evidence and action | Remaining dependency |
| --- | --- | --- | --- |
| Deployment capacity | Partially confirmed | Runtime allowlist measured: 15,890 assets; the former undifferentiated repository/file count is not the deployable count. Build excludes development files; conditional nine-edition packaging estimate above. | Monitor new runtime assets; packaging remains a separate measured implementation. |
| Linguistic accuracy/review | Confirmed review gap | Pinned sources, chapter packets, source-boundary checks, variant dispositions and zero-unresolved reconciliation are available. Engineering checks are distinguished from linguistic approval. | Qualified independent human review and traceable correction records before production release. |
| Deployment security | Confirmed historical development exposure, corrected; committed-secret allegation unsubstantiated by the retained audit | Shell 111 runtime allowlist and actual-response-body checks retained; sources/licenses and API behavior preserved. Carry forward the redacted complete-history audit without claiming a new full-history audit this Shell. | Production unchanged; new commits and allowlist must continue excluding secrets/private records. |
| Alignment-source architecture | Partially confirmed | Explicit guarded precedence and edition/witness isolation preserved; Jeremiah verse-boundary corrections and traditional-reading selection are source-backed. Other alignment executable code unchanged. | Continue source-specific evidence checks; do not combine witnesses to manufacture matches. |
| Offline caching | Confirmed policy tradeoff; no new policy change justified | Retain accepted memory LRU/persistent FIFO behavior and repeated-access, constrained-storage, offline reload and worker-upgrade regression checks. | Browser evidence is not a physical storage guarantee; two new Android checks pending. |
| Reviewability | Confirmed and addressed in development | Reproducible specification, research archive, 52 human-readable packets and 52 chapter change reports plus complete-book diff. | Independent reviewers must record approval or corrections; generated artifacts are not human sign-off. |
| SEO/accessibility | Partially confirmed | Existing robots/sitemap, skip navigation, font loading and required source attribution preserved and included in regression/hosted checks. Development preview remains noindex. | Hash-based Scripture routing/indexability requires a separate architectural milestone. |
| Startup/performance | Confirmed constraint retained | Unchanged 290,914-byte decoded JavaScript ceiling; actual cold-start downloads and online/offline selection measurements reported above. | Single-machine lab results; physical acceptance and field measurements remain distinct. |

The **73 historical full-suite regression failures** remain tracked in [Issue #132](https://github.com/whodax/god4-website/issues/132) as production-release requirements. This Shell's selected regression matrix and its first-run failures are reported separately, not silently reassigned to that historical count. The existing issue roadmap and review history are preserved.

## Physical acceptance still requested (maximum two)

1. Android touch: KJV Jeremiah 10:11, distinguish the first and second “heavens” (or “earth”), verify forward/reverse gold, retain KJV, reload offline and repeat.
2. Android TalkBack: Jeremiah 31:38 “come” identifies the read-but-unwritten traditional form; Jeremiah 15:11 “remnant” explains the interpretation without invented gold. Closing each panel returns focus.

These are new Shell 122 checks, not repetitions of accepted Shell 121 checks. PR #131 stays open and draft. No production deployment, merge, new translation, purchase or permission expansion is part of this milestone.
