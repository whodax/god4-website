# Shell 126 — translation-wide WEB authoring

**27,363 newly resolved engineering occurrences across 64 WEB books, including complete Obadiah and 2 John.** This meets the 25,000–50,000 target. It does not complete WEB or establish independent linguistic approval. WEB retains 717,726 unresolved eligible occurrences.

Runtime: `3a0b3a807d18797a046f634904f4d596e79383c1`. Baseline runtime: `db4e0c5d161d2bf6277c1aa02dc853863fdb8cc3`; documentation: `5e76f18039853a6392e1ddee0d92e1cf5397ec3c`. Accepted Ruth/Philemon data is preserved. Shell 125 physical acceptance was not supplied in this authorization and no pass was invented.

[Verified compact development preview](https://f7014d47.god4-us.pages.dev/?study-packages=126) · [Default legacy mode](https://f7014d47.god4-us.pages.dev/) · [Development branch alias](https://feature-word-study-genesis-a.god4-us.pages.dev/?study-packages=126). PR #131 remains open and draft. No production deployment, merge, paid hosting or next translation.

## Result and evidence

| Disposition | Occurrences |
|---|---:|
| New reusable-engine source-linked occurrences | 26,448 |
| Newly resolved explicit exception occurrences | 915 |
| New source-linked / implicit / interpretive dispositions | 27,276 / 73 / 14 |
| WEB corpus eligible / unresolved | 752,223 / 717,726 |
| WEB corpus source-linked / implicit / interpretive | 34,170 / 265 / 62 |
| Obadiah: eligible / unresolved | 621 / 0 |
| 2 John: eligible / unresolved | 296 / 0 |
| Qualified independent human approvals | 0 |

New work touches 1,171 chapters and 12,280 verses. Four WEB books now have complete engineering dispositions: Ruth, Philemon, Obadiah and 2 John. [The 66-book inventory](shell-126-web-inventory.json) distinguishes linked definitions, grammar explanations and unlinked dispositions. Source-linked includes justified phrase correspondences, not a claim of word-for-word translation.

## Reusable authoring contract

The [candidate engine](../tools/web-candidate-engine.cjs), [whole-corpus source runner](../tools/generate-web-candidates.cjs), [qualification rules](../tools/web-candidate-qualification.cjs), [exception ledger](../tools/web-engineering-adjudications.cjs) and [one compiler](../tools/compile-web-candidates.cjs) replace separate per-book authoring infrastructure. They use the established ULT/native, Clear.Bible, Berean and KJV research and positional importers. [Source evaluation and licensing](shell-126-source-catalog.md) precede new exception authoring.

KJV English ordinals are never transferred. The engine independently finds exact WEB expressions, requires agreement between two known positioned source graphs, checks English scope, authoritative installed native positions and matching native identity/morphology, and withholds conflicting or ambiguous assignments. Repeated expressions are not assigned to the first occurrence. Whole-witness checks run first; the established all-optimal ordered-position crosswalk supports substantially shared witnesses only through forced, consecutive native anchors. Unmatched alternate words remain excluded. Agreement is corroboration, not independent voting; sources can share ancestry.

Accepted KJV definitions are candidate context, not automatic semantic proof. Generic/tautological and archaic explanations, missing definitions, questionable part of speech, unsupported proper-name senses and absent function-word features are withheld. Bound article/conjunction/negative explanations name the actual native feature and local English context. Unexpressed articles or prepositions do not become manufactured literal links or automatic implicit dispositions. Bulk output adds no implicit classifications. Only explicit reviewed exceptions add implicit or interpretive explanations.

The source runner freezes the baseline resolver at Git runtime db4e0c5d, so newly compiled WEB results cannot consume themselves as evidence. All 66 candidate files reproduced exactly in the final replay. Input/native/English hashes, source pins, authoring hashes and proposal IDs preserve traceability. The original 33-case holdout is excluded from proposals and unchanged. Raw research, rejected proposals and source archives remain in ignored local research storage and outside deployment.

Reproduce from the established pinned research caches, without recreating custom book tooling:

```powershell
node tools/generate-web-candidates.cjs .. .shell-111/shell126/replay
node tools/evaluate-web-candidates.cjs .shell-111/shell126/replay .shell-111/shell126/evaluation
node tools/compile-web-candidates.cjs .shell-111/shell126/replay
node tools/build-word-study-chapter-packages-v2.cjs --report=docs/shell-126-package-build.json
node tools/verify-web-package-parity.cjs
node tools/audit-shell-126-web.cjs
```

The compiler stages locally by default; publication requires its explicit `--publish` option. A source/index/edition/text/native mismatch fails closed. Published chapters extend the existing reviewed-data schema; they do not alter the interface or English Scripture text. Package v1 and legacy data remain retained. Compact v2 is chapter-lazy and opt-in via `study-packages=126`; the default mode continues to use legacy representations.

## Evaluation, exceptions and review

There were 91,790 distinct nonconflicting proposed occurrences including prior coverage, and 73,059 definition-backed new candidates before qualification. Final rules qualify 26,485 occurrences; 37 are replaced by the explicit whole-book adjudication. The compiler publishes 26,448 bulk occurrences plus 915 new exception decisions. Qualification is 29.98% among newly proposed accepted/withheld occurrences; this is a rule acceptance rate, not linguistic precision. 61,869 generated exception occurrences remain withheld. The remaining corpus also includes occurrences with no supported candidate. [Exception reasons and processing evidence](shell-126-productivity.json) and [five unique source conflicts](shell-126-candidate-conflicts.json) are separate; six raw conflicting proposal memberships must not be reported as six distinct words.

The frozen evaluation has 276 book-stratified verses and 747 selected occurrences, including Hebrew, Aramaic, Greek, supplied words, repetitions, headings, scope and alternate witnesses. Forty-three occurrences qualify (22 Hebrew, 15 Aramaic, six Greek). The set was frozen after preliminary rule implementation and before release decisions; it is not pre-development blind linguistic gold. Its independent labels and independently measured error rate remain unavailable. [Frozen decisions](shell-126-frozen-results.json) preserve unsupported cases as such.

The accepted Ruth/Philemon comparison independently locates candidates against previously reviewed controls without using those controls as authoring input. Initial controls exposed unexpressed function-word assignments; tightening the native-feature gate leaves 205 comparisons: 198 exact and seven narrower headword subsets of accepted phrase groups, with no incompatible owner sets. This is an engineering control comparison used to improve the rules, not independent linguistic scoring. Initial 226-case/22-difference summary counts were observed during development; the temporary original control report was overwritten by its focused recheck, so no original-report hash is claimed.

New whole-book decisions explicitly cover every English occurrence. Obadiah addresses national Jacob/Esau, the difficult snare/friends clause, written gate versus WEB gates, possession ellipsis and mountain wording. 2 John preserves the installed us/you witness and marks the outgoing rendering in 1:7 interpretive against the installed incoming verb, without inventing a Greek verb. The lady/children referent remains a stated reviewer question. The [human review packet](linguistic-review/shell-126-web.md) and [occurrence-level CSV](linguistic-review/shell-126-new-occurrences.csv) list all 26,448 engine records and 917 explicit exception records; two Obadiah records preserve prior resolution and are flagged as such.

Confirmed new source findings: the public WEB USFM Strong tags for God and earth in Genesis 1:1 identify heavens, so that archive is excluded as ownership evidence. Installed 3 John lacks the greeting paragraph included under verse 14 in the inspected source archive; original cause is unconfirmed and Reader text remains unchanged. A KJV Jacob biography is unsuitable for the national referent in Amos 7:5; that reuse is withheld from new WEB output while the accepted KJV artifact is preserved for a separately evidenced correction. None of these findings is concealed by coverage totals.

## Consolidated verification and preservation

265 supported focused unit cases and 70 supported browser cases were verified across the consolidated and corrected runs. The consolidated unit suite passed 264/264. Six final hosted Shell 126 cases pass on the immutable preview. The initial browser matrix passed 67/70; a two-word elder assertion and old Moab provenance-label assertion were corrected. A real missing-index offline cache route was corrected and verified. The new route unit initially selected a different regex declaration in its fixture; that assertion was corrected and passed. These are not presented as a single 265/265 or 70/70 invocation. [Verification and initial findings](shell-126-verification.json) retain command results and limitations.

The first combined case also showed a warm KJV Jeremiah 10:11 selection symptom whose original cause remains unconfirmed. Subsequent standalone Jeremiah controls and the corrected combined case pass; that does not prove the initial cause. It remains a separate production diagnostic. All 73 historical regression cases, five Shell 122 unknown-cause first-run failures, the separate Shell 123 diagnostic and qualified independent review across all 66 KJV books and new WEB work remain outstanding in [the production gates](shell-126-production-gates.json). Focused pilot passes do not clear them.

All 66 KJV books and 31,102 verses match accepted resolution fingerprints, with zero accepted-resolution or browser/audit differences. KJV retains 763,715 eligible occurrences and zero unresolved engineering occurrences. Accepted Ruth/Philemon artifacts, nine Reader translation texts, Ethiopian Scripture, typography, design, narration, accessibility markup and owner diagnostics remain preserved. No eager alignment data was introduced. [Preservation evidence](shell-126-preservation.json) identifies protected paths and diagnostics.

All 1182 compact packages match resolver graphs and explanations across 31,143 verses and 753,931 occurrences; differences are zero. The unchanged package contract retains exact edition/native identity, text, definitions, supplied exclusions and bidirectional gold. Local browser checks include Hebrew/Aramaic/Greek, whole-book package/legacy equivalence, repeated dream positions, unlinked alternate readings, keyboard activation, focused heading, Escape focus return, DRA boundary and ASV isolation.

The installed-125→126 same-origin migration retains the prior package graph offline before new admission, admits new WEB data online, then exercises offline current and previous generations without erasing retained data. Logical Word Study cache bytes are 288,591 before and immediately after offline upgrade, 634,506 after new admission and during rollback. A compatible 126 client performs this recovery; unchanged 125 support for new-generation data is not asserted. Unchanged Shell 122 format support remains unsupported. Existing interrupted pointer/body, stale-tab, locking, quota, failed-install, multiple-tab and offline recovery checks remain preserved.

## Measurements and deployment

Startup remains 282532 / 284340 decoded JavaScript bytes for short/tall viewports, below the unchanged 290,914 ceiling. All four startup samples made zero eager alignment, original-language or package requests. [Full hosted timing](shell-126-hosted-performance.json) separates encoded downloads, decoded bytes, worker installation and interactions. Browser samples are laboratory measurements, not physical Android acceptance.

| New passage | Mode | Study requests | Encoded bytes | Decoded bytes | Cold ms (n=1) | Warm median ms (n=5) |
|---|---|---:|---:|---:|---:|---:|
| obadiah 1:10 | legacy | 10 | 109464 | 490599 | 933 | 36 |
| 2-john 1:4 | legacy | 9 | 96398 | 420176 | 915 | 29 |
| obadiah 1:10 | package | 3 | 99495 | 493182 | 398 | 97 |
| 2-john 1:4 | package | 3 | 83415 | 366215 | 375 | 64 |

The compact build took 317066 ms for 1,182 packages: 39,058,412 decoded bytes versus 85,440,158 uncompacted materialization bytes, gzip 9,601,896 and Brotli 7,449,965. Largest package is 553,646 decoded bytes; edition indexes total 228,077 decoded bytes. These compression totals are local codec measurements, not the sum of actual network downloads. Candidate replay took 158529 ms; qualified compilation took 24950 ms. Machine times exclude human research, reviewer effort and orchestration and are not an end-to-end productivity rate. Active authoring and independent reviewer times remain unmeasured. Usage observations are kept only through the existing private procedure.

Fresh control-workload logical cache: compact 1175638 bytes, legacy 1222643; prior Shell 125 compact 933928. New whole-book workload: compact 633387, legacy 564892. Corpus-wide indexes and new coverage can increase cache footprint. These are decoded logical bytes, not physical disk usage. The 32-entry / 4 MiB package admission limit is unchanged; indefinite warmed retention is not claimed. [Cache evidence](shell-126-cache-efficiency.json) separates fresh and migrated workloads.

Cloudflare hosts **18269 static assets**; two build controls make 18271 outputs under the conservative 20,000-file guard, leaving **1729**. The full deployment manifest and all static response bodies reconcile to the runtime artifact: 18269 path/hash matches and zero discrepancies. Public probes inspect actual 404/API response bodies and preview noindex. Development tools, tests, private records and raw research are excluded. Versioned output remains ./dist; shared build-output default is restored to empty and production deployment bce66f94-ae16-4e66-a514-125c663652e9 is unchanged. Whole-checkout commit_dirty=true is disclosed; deployed runtime/build inputs match the pinned commit exactly. No remote Functions-bundle hash attestation is claimed.

All-nine indefinite coexistence projects 27941 outputs and exceeds Free capacity. Conditional replacement projects 13326 outputs, leaving 6674; its assumptions and unimplemented retirement/recovery prerequisites are explicit in [capacity](shell-126-capacity.json). No legacy representation was retired. The global package build ID still changes body paths for otherwise unchanged graphs; bounded rollback storage and future replacement must remain under review.

The approach demonstrates useful corpus-wide engineering throughput and is suitable for continued WEB exception-led development. Full-production linguistic accuracy, reliable contextual reuse for the withheld classes, independent evaluation precision and end-to-end authoring acceleration remain unproved. Do not extrapolate this one milestone to effortless completion of the remaining translations.

## Two new physical Android checks

1. In the compact preview, use TalkBack/keyboard or touch to inspect WEB Obadiah 1:10 Jacob, 2 John 1:7 out, and both dream occurrences in Daniel 7:1. Jacob describes the people with justified gold; out explains the alternate reading without invented gold; the dreams distinguish native positions 6 and 13. Check reverse gold, accessible heading and close/focus return.
2. On the same-origin development branch alias, accept the update, retain WEB/KJV and warm Obadiah 1:10, 2 John 1:4, Ruth 2:12, Philemon 1:10 and KJV Jeremiah 10:11. Enable airplane mode and reload; definitions, gold and retained Reader state should remain usable. If a compatible previous generation is present, previous recovery intentionally restores prior coverage without deleting the current generation. Do not expect new coverage before its online admission.
