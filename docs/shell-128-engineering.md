# Shell 128 — WEB corpus alignment

Shell 128 adds **42,830 source-backed WEB occurrences across 61 books, 1,117 chapters and 15,886 verses**, with 20,155 contextual definitions and 22,675 grammatical explanations. The 50,000 lower bound and 100,000 stretch target remain unmet. No additional whole book reached zero unresolved occurrences. Ruth, Philemon, Obadiah and 2 John remain complete. WEB has 652,211 unresolved eligible occurrences after the increment. [Coverage inventory](shell-128-web-inventory.json)

The starting runtime was 188a8406ce22c1b45ffee56b1c861a55fbbe6045 and the starting documentation was 54d89a40da3c39e3d184f029af5c9e1650313c39. The owner confirmed both Shell 127 physical checks in PR #131. Shells 125 and 126 remain unconfirmed. [Shell 127 acceptance record](https://github.com/whodax/god4-website/pull/131#issuecomment-7874038690)

## Corpus evidence and throughput

The passage knowledge base extracts 95,177 candidate contextual senses across all 31,102 KJV verses. Each entry identifies the installed original-language witness and native position. Its reusable definitions carry evidence identifiers without WEB coordinates. The candidate engine independently identifies WEB expressions using corroborating source graphs and exact English boundaries. This separates a meaning that can be shared between translations from the evidence needed to give a particular WEB word gold ownership.

The full baseline audit accounted for 752,223 eligible occurrences. Of the 695,041 unresolved occurrences, 397,972 lacked positioned agreement, 229,501 lacked positioned agreement for a repeated expression, 57,265 lacked a qualified contextual sense or grammatical feature and 8,382 had fewer than two positioned sources in their verse. The remaining 1,921 were in smaller clusters including implicit explanations awaiting review, frozen holdout positions, capitalization restrictions, unavailable witnesses and source conflicts. The classification describes observed evidence gaps, which can change when a source is added. [Population audit](shell-128-unresolved-population.json)

The Old Testament yielded 42,224 additions and the New Testament 606. The larger return came from the pinned ASV/OET positional evidence, checked STEP glosses and entity references, and contextual reuse at a verified native position. The Greek adapter added candidates through exact English windows and native anchors, with a smaller qualified gain. Publication includes 144,345 further proposal exceptions in the qualification record as aggregate dispositions. The raw proposals and their unresolved research remain in local research storage. [Source evaluation](shell-128-source-evaluation.md) · [Productivity](shell-128-productivity.json) · [Provenance](shell-128-authoring-provenance.json)

The measured development pipeline produced about 2,110 qualified occurrences per aggregate process minute. This denominator adds durations from selected source scans, knowledge extraction, qualification and compilation, including overlapping commands. Total engineering effort, qualified human review time and future translation throughput remain unmeasured. The highest-yield rules are listed by counts in the productivity record. [Review packet](linguistic-review/shell-128-web.md)

The 33 original holdout cases remained outside authoring. Earlier controls, positive and negative rule tests, and comparison against the four complete WEB books screen the new rules for known ownership errors. The checks include a Hebrew construct head, repeated glosses, source role and witness differences, punctuation scope, supplied words, and the difference between a person, people and territory. Automated agreement and source hashes establish engineering behavior. Independent linguistic review of contextual meanings and hard cases remains required.

## Reproduction and review

Use the pinned source caches and the accepted Shell 127 Git revision. The corpus runs can be split by Testament. The qualification merge requires one shard for each of the 66 books and validates every input digest.

1. Run tools/build-passage-knowledge.cjs with a local research output directory.
2. Run tools/generate-web-candidates.cjs with the Shell 127 runtime pin, passage evidence, windows, frames and the two Testament filters in separate runs.
3. Use tools/augment-web-step-greek.cjs on the New Testament shard and qualify both shards with tools/qualify-web-passage-increment.cjs.
4. Merge the qualified results with tools/merge-web-qualification-batches.cjs. The compiler stages to local research by default. Its explicit publish option writes reviewed data for build and verification.
5. Build the compact packages, independently verify exact resolver parity and rebuild the allowlisted deployment artifact.

The same schema can support another translation after its text and witnesses are verified. A different edition requires separately detected English spans, a canon and versification check, scoped source provenance and positive and negative controls. The work in this milestone covers WEB.

## Production release

All 66 KJV books, the WEB acceptances and the production review history remain protected. Independent qualified review, the 73 individual historical regression cases, five Shell 122 unknown-cause failures, the separate Shell 123 diagnostic and Shell 126 first-run diagnostic remain open production requirements. The Shell 127 confirmed sequencing, missing-index and stale-fixture findings are preserved. [Production gates](shell-128-production-gates.json) · [Issue #132](https://github.com/whodax/god4-website/issues/132)

## Verified development preview

Runtime d1d028a24844e96825a8e8f457ee643e75049ee1. [Compact preview](https://f09626ea.god4-us.pages.dev/?study-packages=128) · [Legacy mode](https://f09626ea.god4-us.pages.dev/)

The allowlisted artifact has **17,270 static assets and 3 controls**, with **2,727 files** below the conservative Free-plan guard. Every static manifest hash and hosted response body matches its local bytes. All 1,023 old context URLs return exact projections of both source objects. The build can restore the separate files. [Capacity](shell-128-capacity.json) · [Manifest reconciliation](shell-128-manifest-reconciliation.json)

310 targeted unit cases, 50 local browser cases and 4 hosted browser cases passed. 1,194 compact packages have exact graph and explanation parity. All 31,102 KJV verse fingerprints and 57,182 prior WEB results reconcile. New retained WEB passages were tested offline, with upgrade and previous-generation recovery. [Verification](shell-128-verification.json)

Hosted startup used 282,532 to 284,340 decoded JavaScript bytes against the unchanged 290,914-byte limit, with zero eager alignment requests. Production remains at its prior deployment. The shared Cloudflare output default is restored to empty and the branch retains the versioned dist path. [Measurements](shell-128-hosted-performance.json) · [Cloudflare state](shell-128-cloudflare-state.json)

The compact catalog grew from 51.2 MB to 72.5 MB decoded, with the largest package still 553,646 bytes. Mixed-passage cache use measured 1,227,850 logical bytes in compact mode and 1,261,453 in legacy mode. Compact mode made three data requests for each test passage. Single cold samples took 884 ms for WEB and 907 ms for KJV, compared with 398 ms and 366 ms on Shell 127. Compact warm medians were 98 ms and 93 ms, compared with 87 ms and 64 ms on Shell 127. These are single-machine measurements and do not establish the cause of the slower samples. [Package build](shell-128-package-build.json) · [Hosted measurements](shell-128-hosted-performance.json)
