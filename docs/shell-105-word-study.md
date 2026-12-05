# Shell 105 KJV Word Study

## Accepted baseline

The accepted Shell 104 runtime is `f800e7eb6af117c33d6619a2566fdb03700956bf`. The project owner passed the Genesis 38:12 touchscreen check and the Job 33:32 TalkBack check. Both passes were recorded in the engineering report and draft PR #131 at documentation commit `2dbbd31b1af3862ea2142eb758da361ddc9889a0`. [Shell 104 physical acceptance](shell-104-word-study.md#targeted-physical-acceptance)

The accepted KJV inventory contains 440,386 literal alignments and 54,290 linked contextual lexical definitions. The Old Testament denominator is 587,409 eligible occurrences. It retains 264,161 literal correspondences and 5,137 implicit explanations, with 318,111 occurrences unresolved before this work. New Testament adjudication covers all 27 books, with 176,225 literal correspondences, 81 implicit explanations and zero pending across the same 176,306 eligible occurrences. [Accepted KJV inventory](shell-104-kjv-inventory.json), [New Testament record](shell-99-kjv-nt-adjudication-status.json)

## Verified corpus results

| Measure | Accepted Shell 104 | Shell 105 | Gain |
|---|---:|---:|---:|
| Old Testament literal correspondences | 264,161 | 270,099 | 5,938 |
| Old Testament literal coverage | 44.97% | 45.98% | 1.01 percentage points |
| Old Testament implicit explanations | 5,137 | 5,450 | 313 |
| Old Testament occurrences still unresolved | 318,111 | 311,860 | 6,251 fewer |
| New Testament literal correspondences | 176,225 | 176,225 | 0 |
| KJV literal correspondences | 440,386 | 446,324 | 5,938 |
| KJV contextual lexical definitions | 54,290 | 70,621 | 16,331 |
| KJV linked grammatical explanations | 6,116 | 6,592 | 476 |

The 5,938 literal additions across all 39 Old Testament books comprise 5,872 Hebrew and 66 Aramaic occurrences. There are 5,359 distinct English-to-native groups, including 1,128 occurrences in complete single-native-word units and six in two closed multi-token phrases. The live corpus added 16,226 Old Testament and 105 New Testament lexical definitions. Of the 16,331 gains, 14,969 belong to previously aligned words and 1,362 to newly aligned words. The chapter catalog contributes 15,965 new records. The other 366 gains come from existing contextual rules made available by newly verified correspondence. [66-book and chapter inventory](shell-105-kjv-inventory.json), [Publication checks and methods](shell-105-kjv-review-publication.json), [Position evidence](shell-105-kjv-ot-evidence-detail.json)

The 500 most frequent KJV forms cover 626,626 eligible positions. Their literal coverage rose from 346,239 to 350,957, and their linked lexical definitions rose from 44,780 to 57,566. The 27-book New Testament adjudication replay reproduced 176,225 literal occurrences, 81 implicit explanations and zero pending. The complete literal inventory includes 205 chapters and 17 books. The complete books are Romans, 2 Corinthians, Galatians, Ephesians, Philippians, Colossians, 1 and 2 Thessalonians, 1 Timothy, Titus, James, 1 and 2 Peter, 1–3 John and Jude. [Priority-form, book and chapter inventory](shell-105-kjv-inventory.json), [New Testament evidence](shell-99-kjv-nt-adjudication-status.json)

The residual ledger covers every one of the 318,111 English positions inherited from Shell 104. It records 5,938 verified, 313 implicit, 98 ambiguous and 311,762 unresolved. Ambiguous entries retain the competing scopes or positions. They remain part of the 311,860 unresolved Old Testament occurrences until resolved. The denominator excludes supplied words exactly as before. [Complete residual ledger](shell-105-kjv-ot-residual.json), [Old Testament adjudication by chapter](shell-105-kjv-ot-adjudication.json), [Implicit rendering evidence](shell-105-kjv-ot-implicit.json)

The development targets were 100,000 additional literal correspondences and 25,000 additional contextual definitions. Both were missed. The two sources improve discovery and reproducibility across all books. The Cambridge benchmark shows that broad statistical candidate supply is now available. Independent corroboration still limits publication when a translation splits an idiom, changes its grammar, uses a different witness, or provides no precise evidence for repeated words. The remaining high-volume evidence gap is exact English correspondence through a substantial manually positioned KJV source or independent verification of construction families.

An exact offset join to the Shell 104 flags found that 2,949 of the new literal correspondences had previously lacked a positioned English comparison. Among the remaining occurrences, 220,601 carried that flag, 199,350 carried a grammatical ownership flag and 63,937 carried a repeated-identity flag. These flags overlap and describe the evidence available at the Shell 104 baseline. [Shell 104 residual flags](shell-104-kjv-ot-residual.json), [Shell 105 disposition ledger](shell-105-kjv-ot-residual.json)

## A second source of positioned English

The Open English Translation Literal Version publishes explicit English word associations in ESFM and a related Hebrew word table. The input is release v0.2.0 at Git revision `dcf767e9aee5167d927b6565bf42972579e02def`. The fetch verified the Git blobs and SHA-256 for all 42 inputs, including 39 English books, the original-language word table, the release manifest and the applicable license. The matching pipeline reads the table once and loads one book's English wording and native index at a time. The English editing is distinct from Berean, Cherith and the unfoldingWord Literal Text. The underlying native data and some syntax annotations share Open Scriptures and MACULA ancestry. [Pinned inputs](shell-105-kjv-oet-sources.json), [Official license and terms](https://openenglishtranslation.bible/About/Licence/)

The parser separates independently rendered English from footnotes, untranslatable object markers, supplied English and local morphology. For each candidate verse it tests the full installed ordered native series, includes the Hebrew or Aramaic language, and requires exact native surface after removing cantillation while preserving vowels. It also checks original morphology, the source word ordinal, and the recorded lexical identifier where available. A shifted verse can be used only when a single complete ordered witness of four or more tokens proves the equivalent source verse. The accepted correspondence still uses the installed KJV verse and native coordinates.

The final adapter matched 22,532 verse witnesses, including 1,403 locally shifted source verse numbers. It retained 603,186 positioned source English terms and checked 293,938 Hebrew and 4,186 Aramaic native records. These figures describe source compatibility. English word boundaries, clause roles, idioms, transpositions and repeated forms still require separate correspondence proof. Review found that an incorrect lexical-bound comparison admitted grammatical words into the lexical route. The corrected classifier excludes function-only words and the construction test exercises the distinction. The compiler revalidated the final dataset against all 1,034 accepted review assets. [OET parser](../tools/word-study-kjv-ot-oet.js), [Projection engine](../tools/word-study-kjv-ot-projection.js)

The second new input is BCV Commons Compact Alignments for the Cambridge Paragraph Bible, a public-domain KJV edition. The pipeline reproduced the publisher's eight-character fingerprint for all 39 books and recorded the full SHA-256 digests for replay. It used the eBible USFM archive and 50 chapter responses from the HelloAO edition named by the BCV manifest. The whole-book fingerprint comparison includes case and uses the published tokenizer. It then checks every printed token against the Reader, applies the pinned English-versification map, excludes differing verses and joins only the exact installed MACULA word and morpheme. Of 23,138 mapped comparisons, 21,481 matched the Reader's English token sequence. The remaining 1,657 were excluded. There were 18,179 complete native verse matches and 92,204 candidate native-word spans after source checks. [BCV candidate data](https://huggingface.co/datasets/bcv-commons/compact-alignments), [eBible edition and license](https://ebible.org/Scriptures/details.php?id=engkjvcpb), [Input checksums and full fingerprints](shell-105-kjv-cpb-sources.json), [Candidate decoder](../tools/word-study-kjv-ot-cpb.js)

The Cambridge route published 584 corroborated occurrences. The aligner's confidence never authorizes an occurrence itself. The final pass excludes competing statistical spans, unpublished interior partitions, supplied Reader words and standalone particles of English phrasal verbs. A matching KJV editorial tag corroborates English extent. An independent positioned translation, an independent lexical and contextual sense, or a second independent translation is required under the corresponding gate. Two locally anchored independent translation families constrain repeated forms. The test against Daniel 3:6 rejected a proposal for the particle “down” alone because the complete English rendering is discontinuous around “not.”

Other candidates include HelloAO's KJV-plus-Berean interlinear, which documents a verse-local Strong's-number join, and the computed Young's Literal/KJV project, which describes its coverage as best effort. Neither provides a new independently verified KJV position. OpenHebrewBible's direct KJV alignment remains restricted to the stated noncommercial use. MACULA syntax and the morphologically aligned Hebrew–Greek–Finnish HELFI corpus offer additional grammatical and positional corroboration, with no independent KJV English column. [HelloAO data documentation](https://bible.helloao.org/docs/reference/datasets/), [Computed KJV/YLT methodology](https://github.com/kitcosby/bible-project), [OpenHebrewBible terms](https://github.com/eliranwong/OpenHebrewBible), [HELFI alignment paper](https://aclanthology.org/2020.lrec-1.522/)

### Verification rules

- Direct lexical projection requires the same scope and a compatible exact native position in OET and an independently authored gloss or English donor. A historical equivalent requires specific semantic corroboration. Repeated identities require a local lexical anchor within the same English clause and block loose ordering across punctuation.
- A typed grammatical attachment must fit the exact installed morph and a separately established KJV lexical host. For bounded clauses, two certified lexical anchors and both translation traditions constrain the same position. A standalone preposition requires the same governed nominal head and verified grammatical relation. Native constructs require the independently positioned English relationship plus two verified KJV constituent positions.
- A whole phrase requires closure in both independent positioned donor graphs, a complete native constituent, and an exact contiguous KJV scope. No one-to-one partition is inferred within a whole phrase.
- A complete single native word can carry a conjunction, article, preposition, subject or suffix together with its lexical head. Every printed English component must match the independently positioned unit and the verified native morphology.
- An implicit article or infinitive marker requires the exact English scope and morphology that explains the expansion. The runtime publishes the explanation alongside original-language records without gold for the selected English marker.
- The compiler excludes spans and positions from 247 protected discrepancies and 19 exact withheld occurrences. An unresolved word with competing evidence retains that disposition in the residual ledger.

## Contextual definitions

The positioned semantic pipeline joins primary MARBLE annotation and MACULA Greek's Louw–Nida code directly to a unique compatible UBS meaning when there is no conflicting occurrence reference. The secondary OET route compares the printed source scope and its edited contextual gloss with the eligible KJV word, previously verified single owner, part of speech and installed morphology. Definitions derived from named or grammatical families require an exact local contextual frame, such as descendants, territory, a legal obligation, or literal movement. Meanings that compete after these checks remain unclassified. Existing built-in and linked chapter definitions, source labels and grammar explanations take precedence. [Source rules](../tools/word-study-kjv-ubs-senses.js), [OET definition rules](../tools/word-study-kjv-oet-senses.js), [Catalog attribution](../data/word-study/alignment/kjv-context/NOTICE.md)

The final chapter catalog has 15,965 new entries in 1,179 chapters, with 15,686 Hebrew, 174 Aramaic and 105 Greek entries. This includes 5,426 Hebrew and Aramaic MARBLE positions, 7,636 UBS meanings corroborated by OET, 298 UBS verse-reference definitions newly available in the final catalog, 2,500 OET-based contextual wordings, 103 Greek Louw–Nida positions and two Greek positioned Berean glosses. Review found an animal sense applied to the younger men of Sodom and a liquid-motion sense applied to the redeemed people walking in Isaiah. Contextual rules now require concrete support for those senses or omit the entry. The live audit preserved all 54,290 accepted KJV lexical definitions, all 6,116 accepted grammatical explanations and the 14,052 earlier chapter-catalog entries. [Chapter catalog results and sampled definitions](shell-105-kjv-context-publication.json)

## Verification and preservation

An independent passage review used JPS 1917 and Sefaria's native text outside the candidate pipeline. The compiler asserted 11 positive literal cases, five literal exclusions, two implicit positives and two implicit exclusions. The sample explicitly checks two occurrences of the same Hebrew form, exact closed multi-token scope, Hebrew subject morphology, the separate attachment positions in parallel clauses, an Aramaic passive and a discontinuous English phrasal verb. This is a failure-mode sample. [Independent passage review](shell-105-kjv-held-out.json), [Compiler assertions](shell-105-kjv-ot-evaluation.json)

The corpus audit verified exact KJV text, eligible English offsets, prior ownership, supplied-word counts, review notes, every accepted Greek shard, all eight other Reader editions and the standalone Ethiopian collection. The accepted reviewed rows retain their wording, witnesses and all 93,947 previous groups. The device interactions use the original Reader, native-language controls and focus return. The retained KJV browser replay checks a new definition and its indexed Hebrew owner before and after an offline reload.

The startup budget is 290,914 decoded JavaScript bytes. Chromium measured 22 startup scripts and 290,674 decoded bytes, leaving 240 bytes of headroom. The combined on-demand route grew from 89,760 to 111,608 decoded bytes as the definition catalog expanded. The existing Romans cold-selection regression still used ten alignment requests and transferred 235,503 decoded alignment bytes, up from 213,655 in the same Shell 104 case. The 21,848-byte increase matches the route-index growth. Definition chapters still load selectively after native ownership is established. Local Chromium exercises cold and retained loading, the asynchronous definition race and historical cache upgrades.

| Local verification | Result | Exit code |
|---|---|---:|
| Node unit regression | 599 passed | 0 |
| Final targeted pipeline unit cases | Eight passed, including false contextual sense handling | 0 |
| Full corpus audit and replay | Identical inventory, evidence and residual ledger; all accepted definitions and grammar preserved | 0 |
| Source and publication replay | Exact candidate evidence, review shards, contextual chapter files and route regenerated | 0 |
| New Testament audit and adjudication replay | All 27 books and 104 Greek review shards verified | 0 |
| Static validation | 22 JavaScript syntax checks, nine Reader translation metadata sets, asset references, PWA icons and worker | 0 |
| Focused Chromium | Four new cases passed, including a retained offline reload | 0 |
| Consolidated Chromium | 788 of 789 passed on one worker, with all 11 Shell 104 cache-upgrade cases passing | 1 |
| Exact Exodus 7:1 browser replay | Three of three passed on one worker with the original throttle and deadline | 0 |
| Interleaved constrained-network comparison | Four fresh selections per build produced native gold under the same deadline, with no failed Word Study requests | 0 |

The consolidated run took 36.4 minutes. Its sole failure was the cold Exodus 7:1 selection for `LORD` at 120 ms latency and 800,000 bytes per second download throughput. The correct KJV verse and definition were visible when the 5,000 ms assertion expired. The snapshot still lacked native entries and the required gold owner. With the same runtime and assertion, three clean replay contexts all displayed Hebrew token 2, verified the definition, highlighted the same English word in reverse, and restored focus after Escape. The cold runs reached the completed assertions in 3.41–3.47 seconds and warm runs in 144–182 ms, with ten alignment requests in each cold run. The original run did not collect a request trace for that failure, so its cause remains unconfirmed.

The instrumented comparison alternated four fresh contexts per build under the same latency, throughput and 5,000 ms gold deadline. The median selection-to-gold time was 2,951 ms for Shell 104 and 2,937 ms for Shell 105. Native entries and the gold owner appeared together in this scenario. No failed Word Study requests were observed in those eight instrumented selections. The case passed each isolated replay, and the small comparative sample found no persistent regression. [Constrained-network replay and resource traces](shell-105-kjv-constrained-replay.json)

## Reproduction

Use Shell 104's accepted `alignment.js`, `kjv-reviewed`, `kjv-catalog-route` and `kjv-context` as an immutable snapshot. The first nine inputs below use the existing STEP, Berean, ASV, CrossWire, Scrivener and notice, Clear.Bible, ULT and UHB positional input order. The MACULA Hebrew, MACULA Greek, UBS and TIPNR checksums carry forward from Shells 103 and 104. Download the named OET files from the pinned revision. Use the two BCV revisions for the candidate and metadata files. Place the published `tokenize.js` unchanged at `tokenize.mjs`, the translation manifest, spine stamp, verse map, per-book indexes and candidate files at the top of the BCV directory. Unpack the eBible archive into `usfm/` and save each named HelloAO patch, using its `BOOK` and `CHAPTER` in `/api/eng_cpb/BOOK/CHAPTER.json`, under `helloao/` in the CPB directory. The compiler checks every input used against the committed manifest. [Earlier pins](shell-104-word-study.md#reproduction), [OET input hashes](shell-105-kjv-oet-sources.json), [Cambridge input hashes](shell-105-kjv-cpb-sources.json)

~~~text
node tools/audit-kjv-ot-sequence.js <nine pinned inputs> <new evidence> all <Shell 104 baseline> <MACULA Hebrew> <OET> <UBS> <BCV files> <CPB files> --syntax --scalable
node tools/publish-kjv-ot-sequence.js <Shell 104 baseline> <new evidence> <stage manifest> --snapshot <new stage>
node tools/publish-kjv-ot-sequence.js <Shell 104 baseline> <new evidence> <review manifest> --check
node tools/build-kjv-contextual-senses.js <UBS> <MACULA Hebrew> <MACULA Greek> <Shell 104 baseline> <new stage> data/word-study/alignment/kjv-context <context manifest> all <TIPNR> <OET> --positioned-domains --check
node tools/build-kjv-catalog-route.js --check
node tools/record-shell-102-corpus.js <Shell 104 baseline> <review manifest> <new evidence> --check data/word-study/alignment/kjv-context
~~~

## Hosted verification

Cloudflare Pages reported success for runtime commit `67ac6e4907069a02a2204a27614042b2c2cf8090`. All 2,223 hosted files matched the exact Git blobs, including the review shards, combined route and all contextual chapter files. The homepage returned the `noindex` X-Robots-Tag. Nine hosted Chromium cases passed on one worker. They cover closed Hebrew phrase ownership, Aramaic bidirectional highlighting, the implicit English article, a newly retained contextual definition, the accepted delayed-definition focus checks, exact adjacent and alternate Greek ownership, and the constrained Exodus 7:1 replay. The checksum and browser checks both exited 0. [Development preview](https://9e08d3e3.god4-us.pages.dev/#companion), [Cloudflare Pages check](https://github.com/whodax/god4-website/runs/143973400622), [Hosted verification record](shell-105-hosted-verification.json)

## Targeted physical acceptance

1. **Android touchscreen, KJV Judges 6:22.** Tap the first “face.” Confirm three Hebrew tokens turn gold. Tap the middle gold token to highlight the three English words “face to face.” Close and confirm focus returns to the first “face.”
2. **Android TalkBack, KJV Daniel 2:44.** Activate “destroyed.” Navigate to the Aramaic entries and confirm the matched entry announces token 12. Activate it to highlight “destroyed,” then use Close and confirm TalkBack returns to that word.

Both Shell 105 checks await project-owner confirmation. Shell 104's two Android checks remain accepted.
