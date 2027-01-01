# Shell 130 — Controlled WEB phrase-alignment pilot

**No-go for expansion.** On 7,995 frozen evaluation occurrences, conflict handling alone produced 20 qualified occurrences that passed exact forward and reverse highlighting checks. A contextual screen withheld five, leaving 15 candidates for independent review. The Shell 129 control, the phrase-transfer arm and the additional-source arm yielded zero qualified occurrences. The pilot changed no runtime resolutions.

The baseline is runtime `73fbd9304800022209d30098fa98795ba6cf975a` and documentation `d9a7933cc17fe3f78ea589d1215ffb8155418b9f`. It retains 100,644 resolved and 651,579 unresolved WEB occurrences, four complete WEB books and the completed 66-book KJV corpus. Both Shell 129 physical checks passed and were recorded before the pilot. [Owner confirmation](https://github.com/whodax/god4-website/pull/131#issuecomment-7888979734)

## Frozen population and controls

The scratch experiment used 9,994 unresolved WEB occurrences in 684 verses, 466 chapters and 58 books. Chapters were assigned to tuning or evaluation before candidate generation. The split was 1,999 tuning and 7,995 evaluation occurrences, with each selected verse kept whole. The evaluation population contains 4,450 Hebrew, 566 Aramaic and 2,979 Greek occurrences. Passage tags cover repeated expressions, function words, potential reordering, supplied KJV wording, textual variants and possible verse-boundary differences. These tags guide stress sampling and do not certify a linguistic label.

The original 33-case holdout remained excluded from generation. The earlier 276-verse engineering comparison set remains separate from independent linguistic assessment. The cohort manifest pins exact WEB offsets, text fingerprints, native input hashes and the selected occurrence IDs. There were four fixed control verses in addition to the frozen cohort. [Machine-readable results and hashes](shell-130-pilot-results.json)

## Comparative experiment

| Arm | Evaluation positions proposed | Engineering-qualified | Passed bidirectional parity | Remaining after contextual screen |
| --- | ---: | ---: | ---: | ---: |
| A — Unchanged Shell 129 control | 1,966 | 0 | 0 | 0 |
| B — KJV phrase transfer | 1,966 | 0 | 0 | 0 |
| C — Additional positioned source only | 1,967 | 0 | 0 | 0 |
| C — Conflict treatment only | 1,966 | 20 | 20 | 15 |

**A.** The pinned Shell 129 generation and NT STEP augmentation reproduced the original proposals for every one of the 688 replayed verses. The qualifier then used the frozen unresolved membership, verified against the current accepted runtime. The zero yield is consistent with replaying the same pipeline on its own post-Shell 129 residual.

**B.** A short KJV phrase proposes native ownership within two exact matching anchors. The rule permits guarded inflection and a tightly bounded reordering of coordinated nouns. A separate eligible positioned source must independently locate the WEB span and agree on its position and anchors. The arm attached 11 ordered phrase proofs to evaluation positions that already had proposals. No new qualification resulted. Positive and negative fixtures exercise controlled reordering, source independence, supplied text, changed scope and alternate witnesses. No corpus-level inflection or reordering gain was demonstrated.

**C, source only.** A previously unused combination cross-checked an independently positioned ULT or OET English window against the pinned STEP TAHOT gloss. The synthetic English gloss order supplies no clause position. This produced 12 evaluation evidence candidates and one first-time positional proposal. That occurrence remained withheld for lack of a qualified explanation. Two tuning candidates added no qualifications.

**C, conflict treatment only.** The experiment retained competing spans, native edges, source lineage, pair eligibility and proof evaluated by the qualifier. A disagreement at an occurrence still blocks it, even when the opposing source pair cannot establish ownership. Only a conflict propagated from a different occurrence was eligible to be cleared. Evaluation terminal conflicts fell from 101 to 30. The 20 surviving engineering qualifications were 17 Hebrew, three Aramaic and zero Greek. Two additional tuning qualifications were withheld because the new edges would change an existing native reverse selection.

The mandatory Matthew 26:6 control preserved the accepted position 10. The raw alternative at position 9 and its ineligible ASV Greek and Berean pairing remained in the evidence record. The other fixed controls covered the accepted occurrence positions in 1 Kings 7:15 and Matthew 3:10, and the installed 3 John 1:14 greeting boundary. Each arm was evaluated separately. There was no combined treatment or enlargement of the frozen cohort.

## Contextual screen and independent review

The screen withheld five candidate occurrences. In 2 Chronicles 17:6, the proposed preposition explanation treated figurative conduct as a physical location. In Genesis 26:15 and Zephaniah 1:16, the definitions were restricted to daylight where the passages describe a period or time characterized by an event. In Daniel 7:18, the two separately explained words need review as the title “Most High.” The pilot kept the original proposals and review findings, then revalidated exact highlighting for the remaining 14 Hebrew and one Aramaic candidates. No contextual correction was promoted to the runtime.

The reviewer packet contains all 20 results from the best arm because fewer than 300 were available. It retains the prespecified random order, the five withheld findings and targeted high-risk cases. The blind sheet identifies the exact WEB occurrence and withholds the proposed answer until the reviewer has labeled the span, native position, witness, scope and explanation. The comparison sheet preserves proposal IDs and review status. A second qualified reviewer should adjudicate unresolved disagreements before any correction is revalidated for acceptance.

No qualified independent reviews or reviewer hours were available. The linguistic gate remains pending. It requires a random sample of 300 with zero native-position, witness or scope errors, at least 99% correct explanations and no outstanding critical targeted findings. The known engineering findings are evidence for caution, independent of that unmeasured gate.

## Source and edition audit

The pinned public-domain eBible WEB Protestant archive contains 68 USFM files and no positional alignment milestones. The offline replay rechecked the Genesis 1:1 Strong-tag contradictions and the greeting in archive 3 John 1:14 that is absent at that location in the installed Reader. Matching a translation name or a Strong tag does not establish a specific native position. The cached SWORD configuration declares KJV versification and Strong filtering, while native positional evidence and separate annotation rights remain unverified. The licensed ASV projections and upstream judgments share lineage. The WEB Updated Apocrypha alignment has a different canon scope. The pilot found no redistribution-cleared canon-wide positional dataset verified against the installed WEB edition. [Archive terms](https://ebible.org/engwebp/copyright.htm) · [Earlier source evidence](shell-126-source-catalog.md) · [Apocrypha alignment](https://github.com/openbibleinfo/Apocrypha-Interlinear-Alignment-Data)

The source experiment used the existing pinned STEP annotations with CC BY 4.0 credit to STEPBible.org, plus the separately credited ULT and OET layers under their existing terms. Shared manuscript ancestry did not add another manuscript vote. The original-language witness, verse mapping, exact spans and source independence were checked for each candidate. [STEP source](https://github.com/STEPBible/STEPBible-Data) · [OET license](https://openenglishtranslation.bible/About/Licence/)

## Yield, effort and release boundary

Twenty parity-safe results equal **25.0 per 10,000** evaluation occurrences before the contextual screen. Fifteen remaining candidates equal **18.8 per 10,000**. Even the higher result falls short of the 500-per-10,000 threshold, which requires 400 on this evaluation split. The zero-yield control makes the yield and productivity ratios inapplicable. The machine-readable record gives absolute rates per shared engineering session hour and separate generation, qualification and parity durations. It does not infer per-method engineer labor or reviewer productivity from process time.

The unchanged resolver preserved 1,955 previously accepted English selections and 1,572 occupied native reverse selections across the sampled verses. All 19 focused unit cases and four local Chromium checks passed. The latter covered keyboard-focused gold selection in both directions, retained offline replay and two startup viewports. Startup measured 287,206 and 289,073 decoded JavaScript bytes locally, with zero eager alignment requests. The 290,914-byte ceiling, 20,000-file guard, runtime assets and owner diagnostics were preserved.

The offline scratch directory `.shell-111/shell130` retains the runnable harness, frozen manifest, competing evidence, per-occurrence transition records, comparative results and reviewer sheets. The public report gives their hashes. The experiment stopped after this cohort. There was no preview or production deployment, and PR #131 remains open and draft. Independent linguistic review and all historical regression production requirements remain open. Expansion requires explicit owner authorization and a subsequently satisfied engineering and linguistic gate. [Issue #132](https://github.com/whodax/god4-website/issues/132)
