# Shell 124 — WEB Philemon, compact cache and recovery

**Engineering complete; two new physical Android checks remain. Full WEB rollout is not recommended yet.** WEB Philemon has zero unresolved eligible occurrences. Independent qualified linguistic review and the historical production gates remain outstanding.

Accepted Shell 123: runtime `48046121ce75d259111c9a6f803b1bb2c1603b00`, documentation `cb55cb9911fbbabc201cfb166146ce91dda51e24`. Both accepted Android/TalkBack checks passed per owner and were not repeated. [Authorized Shell 124 scope](https://github.com/whodax/god4-website/issues/132#issuecomment-7849692989).

Runtime: `8ad5012028683ae8c843757dcff162ec10e15371`.

**[Verified development preview](https://8a0cd4b4.god4-us.pages.dev/?study-packages=124)** · [Default legacy representation](https://8a0cd4b4.god4-us.pages.dev/) · [Development branch alias](https://feature-word-study-genesis-a.god4-us.pages.dev/?study-packages=124)

## Genuine new coverage and evidence

| WEB Philemon, all 25 verses | Occurrences |
|---|---:|
| Eligible / newly resolved | 445 |
| Source-linked | 406 |
| Explicit implicit grammar, without invented ownership | 38 |
| Interpretive textual reading, without gold | 1 |
| Unresolved | 0 |
| Linked contextual definitions | 224 |
| Linked grammar explanations | 182 |
| Additional unlinked explanations | 39 |

All word ordinals were authored against exact WEB text; the compiler derives its UTF-16 spans independently. No KJV English positions or ownership were transferred automatically. The existing native records, grammatical evidence and accepted research were reused. Authoring input pins reject changed English or Greek, including changes preserving token counts. Runtime verification binds full original-record fingerprints, not Strong's numbers alone.

Particular cases:

- **1:6:** WEB “us” retains the installed first-person plural *hemin*; KJV “you” is not copied.
- **1:7:** installed *charin*, G5485, is preserved. WEB “joy” is explicitly interpretive relative to that witness. Other editions have *charan*, G5479; no such record is invented. The [Greek edition comparison](https://www.greeklab.org/interlinear.php?book=Philemon&cap=1&verse=7) corroborates the distinction.
- **1:12:** the sending clause uses actual installed Greek **1:11 positions 10 and 11**. Adjacent reference and source positions remain visible; a full native-chapter fingerprint guards that boundary.
- Repeated “slave” in 1:16 and “Lord” in 1:20 retain distinct positions. Unexpressed articles, objects and expanded comparisons are explicitly explained without fabricated links.

The [25-verse human-review packet](linguistic-review/shell-124-web-philemon.md), [source notice](../data/word-study/alignment/web-reviewed/NOTICE.md), [authoring decisions](../tools/word-study-web-philemon-decisions.cjs) and [input pins](../tools/word-study-web-philemon-sources.json) preserve traceability. These are engineering adjudications, not independent linguistic approvals.

The [WEB inventory](shell-124-web-inventory.json) reconciles all 66 books: **752,223 eligible / 4,660 source-linked / 38 implicit / one interpretive / 747,524 unresolved**. Philemon is the single newly completed engineering book. Ruth coverage is unchanged; further expansion was deferred because independent accuracy scoring and full-scale migration retirement are not established.

The frozen 33-case holdout is unchanged and unsigned. Four explicit invalid counterproposals were rejected; one literal-ownership ambiguity is retained as an interpretive disposition. These curated examples do not provide a statistical acceptance/error rate. Seven verse-specific reviewer questions and all 25 verses still require qualified review. Instrumented development boundaries and compiler/verification durations are recorded; active human minutes and a historical acceleration factor were not measured. Account usage remains exclusively private, with subscription allowances and purchased balances separate. [Productivity](shell-124-productivity.json).

## Accepted KJV and functionality preservation

All **31,102 verses / 66 KJV books / 763,715 eligible occurrences / zero unresolved** match the accepted resolution fingerprints exactly. The preserved per-verse baseline also matches all 66 accepted Shell 123 book digests. No accepted KJV correspondence, native witness, Scripture text, Reader asset, design, typography, narration or accessibility markup was edited.

Nine Reader translations, the Ethiopian collection, local diagnostics and Shell 111 hardening are preserved. The owner diagnostic's exact raw hash remains unchanged and its local edits were excluded from commits. Version-1 package bodies and their index remain immutable; shipped notice links still undergo the existing commit-specific build rewrite. [Fingerprint link](shell-124-fingerprint-link.json) · [Full KJV parity](shell-124-kjv-resolver-parity.json) · [Preservation](shell-124-preservation.json).

## Compact format and safe recovery contract

Version 2 uses edition-specific indexes, repeated-string references and the full primary-record fingerprint instead of duplicating primary witness tuples. It reconstructs the exact alignment/meaning graph. Tests compare all **12 pilot chapters / 335 verses**, including KJV and DRA controls. The actual browser compares all 445 Philemon explanations. English spans, supplied-word exclusions, canon, witness identities and bidirectional gold are preserved.

Each chapter is deeply decoded once per four-entry memory cache; concurrent requests receive separate witness headers. Persistent commits use Web Locks, write the validated body first and index pointer last, and compare the pointer captured when the index request began. An older tab cannot replace a newer committed generation. Corrupt content and mismatched editions/text/witnesses fail closed.

Supported paths:

1. A compatible 124 reader upgrades from warmed 123 data offline and can recover the accepted version-1 snapshot.
2. Missing new-generation bodies can recover a previously committed, identity-verified version-2 generation.
3. `?study-packages=124&study-recovery=previous` selects a stored previous version-2 generation. With no previous generation, it does not fabricate one.

**This is package-generation recovery using a compatible reader. An unchanged Shell 122 or 123 client cannot interpret version 2 or the new Philemon adjudication layer. Transparent application-binary downgrade is not established.** Online legacy preparation supports old, already-known correspondences; it does not make an unchanged old client understand the new book data.

No legacy or version-1 cache is deleted. A failed/interrupted write retains its previous readable pointer. The bounded new cache has a conservative **32-entry / 4 MiB admission guard**. At the limit, storage failure or missing Web Locks, online study remains functional and existing data is preserved. A complete-edition eviction/retirement policy remains future work. The existing persistent legacy FIFO and four-entry package memory behavior are not advertised as a new global LRU policy. [Migration evidence](shell-124-migration.json) · [Versioned contract](../data/word-study/chapter-packages/v2/NOTICE.md).

## Cache, downloads and performance

| Identical mixed control workload | Logical cached response bytes |
|---|---:|
| Accepted 123, fresh version 1 | 1,074,765 |
| 124, fresh version 2 | 933,924 |
| Reduction | 140,841 / **13.1%** |
| Migrated 123 data retained alongside newly warmed version 2 | 1,395,214 |
| Migrated controls plus newly warmed Philemon | 1,609,890 |

Fresh-cache savings do **not** mean immediate savings for migrated users: the compatible transition deliberately retains old data. The same migrated control workload temporarily grows by **320,449 bytes**. Automatic retirement was not introduced merely to improve the reported number. Logical response bytes are distinct from physical disk usage or the browser's aggregate storage estimate.

A measured probe found six redundant writes across three warm reads; the correction reduces these to zero. Repeated whole-chapter decoding was also removed while testing simultaneous valid/mismatched witnesses. Local KJV warm median changed from a 120 ms sample before that correction to 48 ms afterward; these small samples are not a field speed-up guarantee.

Hosted cold samples observed WEB **9 → 3 data requests / 53,714 → 31,000 encoded bytes**, and KJV **8 → 3 / 121,582 → 51,106**. Version 1 already used three requests per sample; Shell 124's new improvement is primarily payload/cache efficiency and recovery, not another request-count reduction from version 1.

Hosted cold selection was **945 → 353 ms WEB / 857 → 375 ms KJV**. Warm medians were **42 → 51 ms WEB / 27 → 61 ms KJV** for legacy → version 2. Warm overhead remains a scaling tradeoff. Cold n=1, warm n=5 and offline n=3 per passage/mode on one machine do not establish statistical superiority. Complete interaction-resource totals, including lazy scripts, are retained separately from correspondence-data counts.

Startup remains **282,532 decoded JS bytes** at the short viewport and **284,340** at the taller viewport, leaving **8,382 / 6,574 bytes** under the unchanged **290,914-byte ceiling**. Both modes have **zero eager correspondence/package data requests**. Worker installation is recorded separately. Local raw-source startup is larger because the deployed build retains LF normalization. [Hosted measurements](shell-124-hosted-performance.json) · [Local measurements](shell-124-local-performance.json) · [Cache efficiency](shell-124-cache-efficiency.json).

## Actual capacity and deployment provenance

The build produced **15,925 files including two controls / 15,923 hosted static assets**. Wrangler's upload total and Cloudflare's complete deployment map agree. Remaining capacity is **4,075 under the unchanged conservative build guard / 4,077 static-asset slots**. The largest asset remains the 4,761,720-byte DRA Reader; all files meet the [current Cloudflare limits](https://developers.cloudflare.com/pages/platform/limits/).

A conditional complete replacement across all nine editions projects **13,326 outputs including controls / 6,674 guard margin**, retaining required source notices and the version-1 public notice. Indefinite full coexistence projects **26,765 outputs** and does not fit the present guard. No deletion, paid hosting, R2 or full WEB rollout was performed. Byte limits, edition parity, licensing and migration retirement still need proof before replacement. [Capacity and assumptions](shell-124-capacity.json).

The requested **[complete Shell 123 manifest](shell-123-manifest.json)** was retrieved with existing Wrangler authorization from deployment `bb5d475f-c69a-4851-9645-e496284a826b`: **15,904 hosted assets**, matching the immutable runtime selection.

The exact difference from **15,903 verified responses is `/404.html`**. The historical verifier explicitly excluded that file alongside its two control files. The exclusion's original intent is not established. Actual delivery redirects **308 from /404.html to /404**, then returns **HTTP 200 with the committed 403-byte body**. Unknown routes separately return the custom HTTP 404 response. This is a verification-accounting omission, not a missing uploaded asset. The original 123 verification record is unchanged; the companion reconciliation adds the missing body check.

For 124, **all 15,923 Cloudflare upload hashes** match `dist`, and all allowlisted runtime/build inputs match commit `8ad5012`. All hosted bodies are covered by the original 15,922-body batch plus the supplemental 404-page check; 39 exposure/API body probes pass. Future verification now includes the 404 asset normally.

Both deployments report **`commit_dirty: true`**. Shell 124 explicitly recorded that flag because the whole checkout contained owner diagnostics, local instructions and closeout work outside the deployment allowlist. The flag alone does not prove uncommitted runtime bytes. The complete remote map, versioned build, source-input comparison, artifact SHA-256 manifest, observed Wrangler **4.113.0** and installed CLI hash establish the static-asset provenance. An exact historical dirty-path list for 123 is not claimed. The static map does not contain the separate Functions bundle; its source and functional/exposure checks remain distinct evidence.

No credentials or raw environment data were saved in these public artifacts. Existing authorization was refreshed through a normal read-only Wrangler call; no new credentials, permission expansion or MCP authorization was requested. [Manifest reconciliation](shell-124-manifest-reconciliation.json) · [124 manifest](shell-124-manifest.json) · [Sanitized deployment metadata](shell-124-deployment-provenance.json).

## Verification and remaining requirements

Evidence covers **741 unique unit cases** across the 739-case broad and 105-case focused invocations; no single 741/741 invocation is claimed. The selected 54-case browser matrix initially passed 52 cases with two confirmed fixture failures; both corrected fixtures passed their focused replay. Two new warm-cache cases and subsequent cache/migration checks bring supported coverage to **56 unique cases**. No single 56/56 invocation is claimed. **15/15 hosted pilot cases passed** with retries disabled.

Initial failures, confirmed causes, corrections, raw-log fingerprints and limitations are retained in [verification](shell-124-verification.json). The substantive new stale-tab pointer bug was fixed. Test corrections addressed wrong attributes, incomplete cache-state waits, a stale immutable controller pin and a service-worker-bypassed mutation fixture. A supplemental manifest probe's incorrect HTTP-status assumption was corrected using observed redirects and response bodies. None of these establishes an original cause for the historical failures.

Production requirements remain open: **qualified independent review across all 66 KJV books; all 73 individually tracked historical cases; the five Shell 122 unknown-cause failures; and the separate Shell 123 DRA diagnostic**. WEB Philemon also needs qualified Greek review. Focused passing tests and physical acceptance do not clear linguistic or historical gates. [Per-case/per-book tracker](shell-124-production-gates.json).

Production remains unchanged. The original empty shared Cloudflare build-output default was restored; versioned `./dist` remains. PR #131 is open and draft. No merge or production deployment occurred. [Cloudflare state comparison](shell-124-cloudflare-state.json).

## Two new physical Android checks

1. **New Philemon study with TalkBack:** in WEB 1:10, check Onesimus forward/reverse gold, spoken explanation and focus return; in 1:7, “joy” must have its interpretive explanation without invented gold. In 1:12, “sending” must retain the actual 1:11 source address.
2. **Retained offline Philemon:** accept the current development PWA update, retain WEB, warm Philemon, then reload offline and repeat Onesimus selection. Confirm the new explanation, gold and retained Reader remain available. No accepted Shell 123 check is repeated.

## Reproduction

Use the pinned runtime artifact for byte-for-byte asset reconciliation; rebuilding from a later documentation commit changes generated notice links. Preserve the recorded Windows/Node/Wrangler and checkout line-ending settings when reproducing the artifact. The installed browser directory can be supplied through `PLAYWRIGHT_BROWSERS_PATH` when runner profiles differ.

```text
node tools/build-web-philemon-reviewed.cjs --check
node tools/build-word-study-chapter-packages-v2.cjs --check
node tools/audit-shell-124-web.cjs
node tools/freeze-shell-123-kjv-baseline.cjs
node tools/verify-shell-124-kjv-parity.cjs
node tools/report-shell-124-philemon.cjs
node --test tests/word-study-shell-124.unit.js
node node_modules/@playwright/test/cli.js test --config playwright.shell-124.config.cjs
node tools/reconcile-cloudflare-manifests.cjs
```

The baseline helper guards shared/KJV/Reader/native inputs, allowing only the new WEB-specific review folder outside the accepted KJV resolver. Its preserved per-verse baseline is checked against accepted Shell 123 book digests. The reconciliation tool reads saved manifests and sanitized metadata without authentication; it uses the already-installed Wrangler BLAKE3 dependency and does not install packages.
