# Shell 116 — implementation checkpoint; incomplete

Shell 116 is **not complete and has not been published**. The accepted runtime remains Shell 115, `2713fc4b68e45dc693cbd6ff71ef46a0bb012949`, with documentation `407147c112f740328d6bc760f7d2fea8d628cc4b`. No zero-unresolved claim is made for the new books. [Machine-readable checkpoint](shell-116-checkpoint.json)

Both Shell 115 physical Android checks passed, as [recorded by the owner in PR #131](https://github.com/whodax/god4-website/pull/131#issuecomment-7485319637). They are accepted and will not be repeated. No new physical test is requested at this checkpoint.

## Scope and evidence

The accepted runtime audit independently confirms 1 Samuel: 810 verses, 24,173 eligible occurrences and 13,111 unresolved; 2 Chronicles: 822 verses, 25,194 eligible and 11,904 unresolved; Deuteronomy: 959 verses, 27,420 eligible and 15,322 unresolved. Combined scope is 101 chapters, 2,591 verses, 76,787 eligible occurrences and 40,337 unresolved at the accepted baseline.

Unpublished research packets now cover every verse and eligible occurrence, including exact English offsets, the installed Hebrew tuples, pinned OET positioned correspondence and MACULA syntax/gloss evidence where the complete witness matches. The original MorphHB files are pinned to revision `3d15126fb1ef74867fc1434be1942e837932691f`; their hashes are in the checkpoint. The existing pinned public-domain JPS 1917 archive supplies an additional English comparison. Shared source ancestry is not independent human verification.

The source-coordinate preparation tool now handles:

- 1 Samuel 21:1–15 → Hebrew 21:2–16; 23:29 → 24:1; 24:1–22 → 24:2–23.
- The combined 1 Samuel 20:42 witness: 22 tokens from Hebrew 20:42 and five from 21:1. Each OET segment must independently match its entire ordered native witness before combination.
- 2 Chronicles 2:1 → 1:18; 2:2–18 → 2:1–17; 14:1 → 13:23; 14:2–15 → 14:1–14.
- Deuteronomy 12:32 → 13:1; 13:1–18 → 13:2–19; 22:30 → 23:1; 23:1–25 → 23:2–26; 29:1 → 28:69; 29:2–29 → 29:1–28.

These boundaries also agree with [SBL Handbook Appendix E, printed pages 171–172](https://bpb-us-w2.wpmucdn.com/voices.uchicago.edu/dist/2/96/files/2016/06/the-sbl-handbook-of-stylesblhs-2f93p03.pdf#page=184). The Reader references and Scripture text are unchanged. All ten focused publication/preparation unit tests pass with no skips, including the new boundary cases; actual preparation verified the combined witness against pinned source files.

## Remaining adjudication

The research process has screened 133 marginal-reading records and prepared 42 candidate guarded readings. They remain outside the live runtime. Unresolved proposals remain: **1 Samuel 1,270; 2 Chronicles 1,057; Deuteronomy 1,614 — 3,941 total**. All other proposals also require final occurrence, contextual-definition and publication review before their counts can be described as delivered coverage. [Exact open occurrences](shell-116-open-review.json)

The process distinguishes directly positioned lexical evidence, complete phrase transfers, dependent morphology and editorial decisions. Candidate methods and counts do not establish linguistic accuracy. No general fallback explanation is used to declare these remaining occurrences complete. Particular review cases include the named David where 1 Samuel 20:18 uses a pronoun, distinct repeated names and relatives, the Mahalath daughter/son reading in 2 Chronicles 11:18, and the difficult Deuteronomy 33:2 fire/law reading. The current drafts and source evidence are retained in the ignored `.shell-111/shell116` research directory.

The 1 Samuel 2:3 traditional “by him” reading also needs a lexical-identifier decision: MorphHB supplies preposition/pronoun morphology while retaining lemma number 3808, normally the negative. Copying that identifier into a live alternate without review could cause misleading dictionary results. Its actual Hebrew form and source line are preserved in the candidate evidence; no replacement identifier has been invented.

## Preservation and pending verification

The accepted alignment runtime was restored byte for byte after preparing the candidate registry. No chapter data, service worker, Reader translation, Ethiopian Scripture, eager startup script, style, narration file or deployment configuration has been changed. The existing local diagnostic modification retains SHA-256 `22b971c99df353e129950476e93f34f2389b56a30dc1e586361926f16257e85e` and is excluded from commits.

The startup ceiling remains 290,914 decoded JavaScript bytes. Accepted Shell 115 measured canonical startup is 282,532 bytes; no new Shell 116 hosted measurement or deployable-asset capacity claim is made. Consolidated corpus regression, complete publication replay, final 39-book inventory, cache upgrade/offline/accessibility/performance verification, capacity recount and a Wrangler development preview remain pending completion of the book review. No Cloudflare settings or production deployment have been modified in Shell 116.

The compact-runtime reproducibility check passes with its accepted 8,350-byte saving unchanged. Asset validation passes: 36 references, 22 script syntax checks, three manifest icons, the service worker and metadata for all nine translations. These focused checks do not substitute for the outstanding consolidated and hosted verification. GitHub verification found PR #131 open, draft and unmerged at the accepted documentation head before this checkpoint.

Independent qualified human linguistic review and the 73 historical regression failures remain outstanding **production-release requirements** in [Issue #132](https://github.com/whodax/god4-website/issues/132), with continued development permitted. No independent human approval is claimed. PR #131 must remain open, draft and unmerged; no production deployment is authorized.
