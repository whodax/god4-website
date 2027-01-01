# Shell 127 — WEB qualification and reversible asset consolidation

**22,685 new source-backed WEB occurrences; the 50,000 target was not met.** The shared corpus engine adds 7,987 contextual definitions and 14,698 grammar explanations across 62 books, 1,178 chapters and 11,438 verses. No new whole book is claimed. Ruth, Philemon, Obadiah and 2 John remain complete; their seven authored chapter files are unchanged. All 66 KJV books retain zero unresolved eligible occurrences.

Baseline runtime: `3a0b3a807d18797a046f634904f4d596e79383c1`; documentation: `c42601e8d6753b141137f08d92f2ca4d4a364350`. Shell 125 and 126 physical acceptance remains **unconfirmed**, as explicitly directed by the owner. Earlier accepted tests were not repeated as physical acceptance.

## Authoring result

| Measure | Result |
|---|---:|
| WEB eligible occurrences | 752,223 |
| Literal correspondences | 56,855 |
| Implicit / interpretive | 265 / 62 |
| Unresolved | 695,041 |
| Previously resolved results preserved exactly | 34,497 |
| Qualified independent human approvals | 0 |
| Additional complete books | 0 |

[Complete inventory](shell-127-web-inventory.json), [compilation](shell-127-compilation.json), [preservation](shell-127-web-preservation.json) and [human review packet](linguistic-review/shell-127-web.md) distinguish engineering verification from linguistic accuracy review. No English Scripture text, KJV correspondence, accepted WEB explanation or original-language witness is changed.

All 61,869 previously withheld cases have reproducible dispositions: 13,706 now qualify; 47 were already resolved by Shell 126's explicit adjudication; 48,116 remain withheld. The expanded candidate set has 58,568 unique new-proposal exception occurrences. These are different populations, not additive counts or a unique linguistic ambiguity estimate. [Exception reconciliation](shell-127-exception-disposition.json) retains source conflicts and missing contextual evidence.

The existing engine now supports exact enclosing English windows and positions forced in every optimal ordered English match. Two known positioned sources, substantially shared witnesses, distinct native anchors, unchanged scope and exact WEB spans remain required. Repeated-word ambiguities and actual textual variants are withheld. KJV English ordinals are never transferred. The incremental compiler freezes accepted Shell 126 data using Git objects, so new WEB output cannot become its own evidence.

Positioned UBS/MACULA/OET research supplies qualified contextual senses. Source-feature grammar explicitly checks person, number, gender, role, case or actual native prefixes. Broad divine descriptions, the unsuitable Aramaic calendar explanation and pronouns lacking a grammatical role were excluded after engineering review. The pipeline adds no bulk implicit or interpretive dispositions. The original holdout remains excluded and unsigned; accepted controls and the frozen sample do not constitute independent linguistic approval.

All 66 raw candidate files and all 66 qualified files reproduced exactly after publication to the local source tree. Stable source-contract fingerprints exclude elapsed-time measurements; provenance still records measured durations separately. Review packets expose exact new spans, native positions, witness identities, source ordinals and explanation changes. Uncertain research remains outside deployment.

```powershell
node tools/generate-web-candidates.cjs .. .shell-111/shell127/replay --windows --frames --shared-kjv-greek --greek-occurrences --baseline=3a0b3a807d18797a046f634904f4d596e79383c1
node tools/enrich-web-candidates.cjs .shell-111/shell127/replay .shell-111/shell127/qualified-replay
node tools/evaluate-web-increment.cjs .shell-111/shell127/qualified-replay
node tools/compile-web-increment.cjs .shell-111/shell127/qualified-replay
```

The compiler stages by default; `--publish` explicitly updates reviewed source files. Compact packages are rebuilt once the runtime input set is frozen. The 50,000 target and additional whole books remain unmet because the remaining evidence was not sufficient for safe publication. This milestone demonstrates reuse and verified new output, not a claimed end-to-end authoring speedup or approval for unattended translation completion.

## Reversible deployment consolidation

The runtime build combines 1,023 overlapping KJV review/context chapter objects at their existing reviewed URLs. Numeric review keys and contextual `senses`/`verses` are disjoint. Every original object has an exact verified projection in the combined body. Temporary internal redirects preserve all old context URLs for accepted clients. Source files remain versioned; `GOD4_ALIGNMENT_CONSOLIDATION=off` restores the separate artifact representation. The net saving is 1,022 output files after counting the new control file.

The 1,023 literal rules are within [Cloudflare's static redirect limits](https://developers.cloudflare.com/pages/configuration/redirects/). Only `/api/tts` is routed through Functions; data redirects remain static. The current client reuses a combined reviewed response for contextual lookup and falls back to retained separate context data. An actual Shell 126 browser client reads the combined HTTP responses, including redirects, without a correspondence change. No legacy WEB data or native witnesses are retired.

## Offline correction and verification limitations

The first new migration run failed on retained KJV Genesis 1:1 offline. Its native/review/context cache entries were present, but no KJV package index had been committed for this chapter outside the pilot. The client returned unavailable before invoking the independently verified legacy resolver. The correction allows that resolver when both package indexes are unavailable; explicit invalid edition/contract/provider indexes, invalid bodies and explicit previous-generation recovery still fail closed. The corrected multiple-tab upgrade/rollback test passes with retained Genesis, Philemon and new Leviticus coverage. An unchanged Shell 122 client still cannot read compact v2 packages.

An initial unit run had one package/legacy parity failure because it preceded rebuilding the packages after new Numbers coverage. The rebuilt parity fixture and corrected consolidated units pass. This confirmed sequencing failure is separate from the historical unknown-cause diagnostics. One superseded package build and an interrupted rebuild are retained in the local log; their costs are not omitted from engineering history.

Final artifact, browser, hosted-body, cache, performance and production-state evidence is recorded in the linked Shell 127 verification reports at closeout. Startup retains the 290,914-byte ceiling and zero eager alignment-data requests. File capacity counts all control files separately from the hosted static map. Hosting remains Free; no R2 or paid upgrade is introduced.

Independent qualified linguistic review, all 73 historical regression cases, the five Shell 122 unknown-cause failures, the separate Shell 123 diagnostic and Shell 126's unknown first-run selection failure remain production-release requirements. Passing focused tests does not clear them. PR #131 remains open and draft; no production deployment or merge is authorized. Private usage observations are maintained outside GitHub and deployments.

The cache-upgrade fixtures initially retained Shell 126's expected cache name and alignment digest after the worker advanced to 127. Five failures were recorded before stopping the remaining affected cases. Correcting these test expectations yielded 11/11 passes; this is fixture maintenance, not clearance of a historical runtime failure. The preceding 60 non-cache cases completed without reported failures. The expanded old-client offline compatibility check then passed separately.

Hosted mixed-passage cache measurements are 1,195,520 logical bytes in package mode and 1,240,881 in legacy mode. Package cache consumption is 19,882 bytes above Shell 126's 1,175,638-byte sample as coverage grows; no cross-milestone cache reduction is claimed. In the measured WEB control, compact loading used three data requests versus eleven, with cold interaction 398 ms versus 942 ms. Warm medians were 87 ms versus 63 ms, so warm speed did not improve. KJV cold measurements were 366 ms versus 388 ms, with warm medians 64 ms versus 55 ms. These are single-machine samples, not population benchmarks.

## Verified publication

Runtime: `188a8406ce22c1b45ffee56b1c861a55fbbe6045`. [Verified development preview](https://38d4a760.god4-us.pages.dev/?study-packages=127) · [Default legacy mode](https://38d4a760.god4-us.pages.dev/). PR #131 remains open and draft.

The artifact has **17,270 hosted static assets plus three control files**, leaving **2,727 output files** below the conservative guard. All 17,270 Cloudflare manifest hashes and actual response bodies match; all 1,023 redirected legacy context URLs return bodies with both original projections intact. The reversible separate-file build has 18,295 outputs. Indefinite nine-translation coexistence projects to 26,931 outputs and would exceed the guard; the conditional replacement model is 13,326 outputs, subject to a separately verified migration and recovery design. See [capacity](shell-127-capacity.json), [manifest reconciliation](shell-127-manifest-reconciliation.json) and [consolidated URL checks](shell-127-consolidation-hosted.json).

Final verification includes 302 focused units, 60 completed non-cache browser cases, 11 corrected cache-upgrade cases, the expanded old-client offline migration check, and three hosted startup/UI checks. All 1,194 packages have zero graph or explanation differences across 756,967 checked occurrences. All 31,102 KJV verse fingerprints and all 34,497 previously resolved WEB results are unchanged. See [verification](shell-127-verification.json) and [hosted performance](shell-127-hosted-performance.json).

Measured startup JavaScript: legacy/300: 282532; legacy/844: 284340; package/300: 282532; package/844: 284340 decoded bytes, with zero eager alignment requests. Cache figures are logical decoded CacheStorage bytes, not physical disk usage. The unchanged 290,914-byte ceiling is enforced. Production remains at the prior deployment; the shared build-output default is empty and versioned `./dist` remains in place.
