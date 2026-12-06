# Shell 114 KJV Word Study

Shell 114 completes Judges, 1 Chronicles and 2 Samuel: 74 chapters, 2,255 verses and 57,795 eligible occurrences. Every eligible occurrence has a contextual explanation; zero remain unresolved in the delivered runtime audit. The accepted baseline is runtime `640ed6814c960cf7acd7d73afc8e427b8d887fc1` and documentation `6718087ff2e08d920dfee8b799715b85536a56a4`. The owner confirmed physical Android acceptance for Shells 111, 112 and 113. Shell 109 remains separately identified in the earlier acceptance record.

## Coverage

| Book | Chapters | Verses | Eligible | Literal | Implicit or interpretive | Unresolved | Lexical definitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| Judges | 21 | 618 | 18,410 | 17,855 | 555 | 0 | 8,601 |
| 1 Chronicles | 29 | 942 | 19,465 | 18,953 | 512 | 0 | 9,924 |
| 2 Samuel | 24 | 695 | 19,920 | 19,623 | 297 | 0 | 9,851 |
| Total | 74 | 2,255 | 57,795 | 56,431 | 1,364 | 0 | 28,376 |

Lexical definitions are a subset of contextual explanations. Function words, grammar, supplied senses and interpretive differences receive explanations without inventing a literal correspondence. The compiler records 96 corrections to inherited groups and exact prior wording guards for changed contextual explanations. [Publication and correction ledger](shell-114-kjv-book-publication.json) · [Ranked inventory](shell-114-kjv-ranked-inventory.json)

The Old Testament now has 26 completed books, 312 chapters and 7,736 verses. Of 587,409 eligible OT occurrences, 365,015 have literal positions, 7,667 have implicit explanations and 214,727 remain unresolved outside completed books. The New Testament retains 176,225 literal correspondences plus 81 implicit explanations, covering all 176,306 eligible occurrences. All 238 previously completed chapter shards, all 36 other ranked book rows, all eight other Reader editions and the 86-book Ethiopian collection are preserved. Scripture, Reader design, typography and colors are unchanged. The original local modification to `tests/word-study-kjv-scopes.spec.js` remains unstaged and excluded from commits. [Preservation checks](shell-114-preservation.json)

## Source evidence and linguistic review

Each new verse has an exact KJV fingerprint, positioned native witness and occurrence decisions. The source ledger pins MorphHB, OET, MACULA and the independent JPS 1917 comparison. Shared Hebrew ancestry means agreement among machine-readable sources is supporting evidence, not an independent linguistic verdict. [Source versions and comparison coverage](shell-114-kjv-book-sources.json)

A browser-detected repeated-word error triggered a broader audit of 153 repeated-content groups. Source-backed corrections separate repeated names, nouns and verbs by clause, with 159 logged occurrence decisions plus the separately recorded first-son, grandchildren and grammar corrections. The 116 dependent grammatical decisions separately check conjunctions, possessors, articles, prepositions and verbal participants. One unnamed English subject is explained as implicit against the Hebrew passive construction. Legitimate shared predicates remain linked. [Repeated-occurrence evidence](shell-114-repeated-occurrences.json)

The preparation tool handles the Hebrew numbering boundaries in 1 Chronicles 6 and 12, including the two Hebrew verses combined in KJV 12:4, and the 2 Samuel 18:33–19 boundary. Exact native sequence guards apply before positioned evidence is accepted. Thirty-eight traditional readings have separate guarded identities; the written witness is never replaced. A different name or unsupported interpretive reading receives a contextual note without false gold. Examples include Riphath/Diphath, Vashni/“and the second,” the Judges 3:22 discharge expression and the copper or bronze sense behind “steel” in 2 Samuel 22:35.

[Seventy-four reproducible chapter review packets](shell-114-review-packets.json) cover every new passage, English ordinal, native position, witness fingerprint and correction. The existing [qualified reviewer process](linguistic-review/README.md) retains Hebrew, Aramaic and Greek sampling, repeated-word checks, alternate witnesses, signed decisions and correction records. Independent qualified human linguistic review remains an **outstanding production-release requirement**, and does **not block continued development**. No independent human approval is claimed. The 73 historical regression failures remain tracked in [Issue #132](https://github.com/whodax/god4-website/issues/132); selected regression passes do not resolve that backlog.

The existing parent compiler research folder failed a pinned checksum. A fresh ignored compiler base was reconstructed from immutable commit `67ac6e4907069a02a2204a27614042b2c2cf8090`; integrity checks were retained. Final publication replay reproduces all 314 files. The source and ownership audit distinguishes engineering consistency from linguistic accuracy.

## Startup headroom and capacity

Whitespace compaction of the narration and reading-plan scripts saves **8,350 decoded bytes**. Readable sources remain byte-for-byte equal to accepted Shell 113. Pinned esbuild 0.28.1 preserves identifiers, syntax and inline legal comments. Public module paths and lazy loading remain unchanged. Reproduction tests compare generated outputs and require at least 8,000 bytes of recovered headroom.

Canonical startup is **282,532 decoded JavaScript bytes across 22 requests**, leaving **8,382 bytes** below the unchanged **290,914-byte ceiling**. Native alignment remains deferred until selection. Browser measurements separately identify service-worker installation precaching and document startup.

The allowlisted deployment contains **15,890 static assets** and two control files, leaving **4,110** slots under the current 20,000-file Free limit. The conditional nine-translation materialized chapter scenario is 13,320 assets, leaving 6,680 slots; this is a file-count scenario, not implemented coverage or a payload guarantee. No packaging migration or paid upgrade is included. Chapter lazy loading and offline granularity remain intact. [Capacity and assumptions](shell-114-capacity.json) · [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

## Shell 111 hardening preserved

The eight Runable dispositions remain: (1) capacity partially confirmed; the old actual count was 16,455 rather than 16,451; (2) independent linguistic review gap confirmed and still pending; (3) public development-file exposure confirmed and corrected in previews, secret leakage unsubstantiated by the redacted history audit; (4) source overlap/configuration duplication partially confirmed, with explicit guarded precedence retained; (5) FIFO confirmed, demonstrated memory LRU retained while persistent FIFO remains; (6) machine-change reviewability gap confirmed and addressed; (7) SEO/accessibility findings partially confirmed, clean Scripture routes deferred; (8) startup budget confirmed and maintained with additional headroom. The [original evidence and limitations](shell-111-engineering.md#runable-disposition-and-remaining-work) remain authoritative. Hosted verification checks actual asset and rejection bodies, API routing, required notices and preview noindex.

## Verification and development preview

Final automated and hosted results are recorded in the companion verification reports when the verified runtime is published. Production remains on its existing deployment; PR #131 remains open and draft. Only the existing development branch is published through Wrangler. The versioned output remains `./dist`; the owner-approved original empty shared build-output default is restored after upload.

## Targeted Android acceptance

Only these two new physical checks are requested on the final Shell 114 preview:

1. **Touchscreen, KJV 1 Chronicles 6:26.** Tap “sons,” read its contextual explanation and confirm gold marks the separately labeled traditional Hebrew reading. Tap the gold Hebrew token to return gold to “sons,” then close and confirm focus returns there. Retain KJV offline, reload offline, and repeat the same selection.
2. **TalkBack, KJV 2 Samuel 18:33.** Activate all five occurrences of “son” in order. Confirm each reaches its own Hebrew token (zero-based positions 10, 12, 13, 21 and 22), reverse-select each token, and close Word Study with focus returning to the selected English occurrence.

## Next ranked work

After Shell 114 acceptance, the next smallest unfinished books are 2 Kings (22,765 eligible), Leviticus (23,463), 1 Kings (23,708), 1 Samuel (24,173) and 2 Chronicles (25,194). No additional book is expanded during Shell 114. [Verified ordering](shell-114-kjv-ranked-inventory.json)
