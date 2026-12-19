# Shell 88 KJV Word Study

Shell 88 begins the one-translation-at-a-time strategy from the accepted [Shell 87 baseline](shell-87-word-study.md) at `574bf87` and its acceptance record at `1e4591d`. New entries and contextual definitions are KJV-specific. Two complete New Testament books, **James and Jude**, join **Ephesians**.

## Verified coverage

A fully aligned verse has a verified group for each eligible English occurrence. A partially aligned verse has a group for at least one occurrence. The presence of a group is independent of the availability of a verified passage definition. Counts come from the [runtime coverage inventory](shell-88-coverage.json).

| Scope | Displayed verses | Eligible words | Verified words, before → after | Fully aligned verses, before → after | Partially aligned, before → after | Unaligned, before → after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| New Testament | 7,957 | 176,306 | 167,655 → 170,671 | 6,846 → 6,885 | 889 → 1,001 | 222 → 71 |
| Old Testament | 23,145 | 587,409 | 11,016 → 12,954 | 55 → 55 | 2,615 → 3,119 | 20,475 → 19,971 |
| Complete KJV | 31,102 | 763,715 | 178,671 → 183,625 | 6,901 → 6,940 | 3,504 → 4,120 | 20,697 → 20,042 |

Complete chapters increased from **22 to 27**. Newly complete chapters are Romans 13, James 2, James 4, James 5 and Jude 1. Complete books increased from one to three. James closes six remaining verses and Jude closes three. Philemon, Titus and 2 John are the closest incomplete books at one, one and two open verses respectively. The new export contains **3,054 groups**, with **815** overlaps withheld and **198** ambiguous candidate signatures withheld. Group counts are separate from verse and word counts. [Publication inventory by book and evidence path](shell-88-alignment-publication.json)

## New Testament completion

The baseline inventory identifies every one of the 1,111 incomplete verses. Of the 222 initially unaligned, **26 are now complete, 125 are partial and 71 are still unaligned**. Of the 889 initially partial, **13 are now complete**. The remaining unaligned verses comprise 32 English or supplied-word boundary differences, 25 ordered Greek witness differences, 11 missing position records, one ambiguous native ownership record and two incomplete Greek witness sequences. [Remaining English spans, Greek positions and chapter references](shell-88-kjv-pending.json)

The compiler first seeks an exact sequence of positioned CrossWire tags in the established witness. It permits harmless outer prose punctuation when installed English wording agrees and keeps the supplied-word boundaries and internal punctuation of the selected span. For local wording differences it requires unique ordered word positions with matching surrounding tokens, punctuation and supplied status. Disputed scope, negative or interrogative differences, and ambiguous repeats fail closed. The native sequence must independently preserve the candidate's exact spelling, lexical identity, morphology and position. The parsed Scrivener 1894 witness is considered for an unaligned KJV verse with no prior group or local witness override, and retains its own label. The accepted installed Greek, Robinson Textus Receptus, Scrivener and manuscript-specific overrides stay available.

Fourteen passage records pin both the exact installed English text and the full sequence of authoritative Greek tokens. These resolve attested scope, reordered constituents and distinct grammatical constructions. Jude 1:9 keeps the clause about Moses' body together, Jude 1:13 links the article with the accepted noun phrase, and Jude 1:14 aligns the Lord's accompanying company as a phrase. In James 2:11 the two prohibitions each retain their own negative particle and verb. James 5:20 explicitly links *shall* to the existing future verb. These are engineering judgments checked against published witnesses. Fresh independent linguistic review was unavailable. [Jude 1:9](https://biblehub.com/interlinear/jude/1-9.htm) · [Jude 1:13](https://biblehub.com/interlinear/jude/1-13.htm) · [Jude 1:14](https://biblehub.com/interlinear/jude/1-14.htm) · [James 2:11](https://www.openbible.com/text/james/2-11.htm) · [James 5:20](https://biblehub.com/interlinear/james/5-20.htm)

The three Shell 87 cross-verse leads proved to be same-verse phrases in Luke 2:39, Luke 9:10 and John 8:52. The final negative expression in John keeps the double negative and duration together. The new 1 John 2:23 lead remains open because the installed witness ends after the first clause and the KJV displays historical brackets around the second clause. Scrivener locates the added Greek clause in 2:23 itself. Moving a token from 2:24 would be unsupported. Ephesians 1:10–11 retains its accepted cross-verse treatment. [Luke 2:39](https://www.openbible.com/text/luke/2-39.htm) · [Luke 9:10](https://www.openbible.com/text/luke/9-10.htm) · [John 8:52](https://www.openbible.com/text/john/8-52.htm)

Philemon 1:9 *Yet* remains a proposed English discourse connective. Titus 1:1 *is* remains a proposed English copula within an article and prepositional phrase. Both stay eligible and unresolved. Independent linguistic review must confirm the discourse or grammatical relationship before either affects coverage. The [runtime report](shell-88-coverage.json) records seven explicitly verified grammatical occurrences and the two proposed implicit cases. The excluded supplied-word total remains **27,054** across the KJV, including **4,182** in the New Testament. [Philemon 1:9 Greek witnesses](https://www.openbible.com/text/philemon/1-9.htm) · [Titus 1:1 Greek witnesses](https://www.openbible.com/text/titus/1-1.htm)

## Old Testament

The Old Testament gains **1,938 verified occurrences**. Corroboration comes from the named publisher annotations and pinned Hebrew and Aramaic position witnesses, with exact KJV tagged scope and safeguards against duplicate or disputed native ownership. The compiler verified both positional paths in 4,717 Hebrew and 52 Aramaic reference records. Accepted additions include 969 Hebrew groups and three Aramaic groups in Daniel 2:49, 3:13 and 3:30. Distinct editorial casing of the divine name is accepted only for a CrossWire tag explicitly marking YHWH. This reconciles uppercase KJV wording while leaving generic uses of *Lord* under their own evidence rules.

For *hosts* in Isaiah 6:3, the Hebrew has the verified plural noun in the divine title. For *families* in Numbers 1:2, the two publishers identify the same plural noun with a possessive suffix in their complete census phrase, and the KJV's *after their families* supplies the exact scope. Other appropriately licensed witnesses such as STEPBible and Open Scriptures Hebrew Bible support lexical and morphological comparison. Verified KJV English spans still require independent evidence. [STEP Bible data](https://stepbible.github.io/STEPBible-Data/) · [Open Scriptures Hebrew Bible](https://github.com/openscriptures/morphhb)

## Contextual definitions and priority words

KJV passage-specific definitions increase from **1,014 to 1,137** occurrences. The installed English selection, chapter or passage, exact native group and expected morphology must agree before a new definition appears. Examples include *prevent* meaning precede in 1 Thessalonians 4:15, *conversation* meaning citizenship in Philippians 3:20 and conduct in other aligned passages, and *scrip* meaning a traveling bag. These are separate from the modern dictionary fallback, historical Webster entries, grammar explanations and unresolved meanings. [KJV 1 Thessalonians 4:15](https://www.kingjamesbibleonline.org/strongs-concordance/?v=1-Thessalonians-4-15) · [Webster's historical sense of *conversation*](https://1828.mshaffer.com/d/word/conversation)

The coverage inventory separates the 500 Reader priority forms from the 500 most frequent eligible KJV forms. Twenty Reader priority forms have no eligible occurrence in the installed KJV, including modern contractions such as *don't* and *isn't*. All **485** covered Reader forms are preserved, and *families* raises Reader-wide coverage to **486 of 500**. Of the 480 Reader priority forms found in KJV, 475 have a KJV match. The five open forms in that shared list are *its, brothers, listen, loving,* and *news*. The KJV's own 500-form inventory ranks by occurrence count, with ties sorted by the normalized form. **500 of 500** have at least one verified KJV match. Across these forms, **148,765 of 626,626** eligible occurrences are verified, and **992** have linked passage definitions. The per-form inventory records these measures separately.

## Preservation and reproduction

The [coverage comparison](shell-88-coverage.json) uses the exact installed Scripture and the same eligibility denominators. The preservation comparison checked each other translation's verse, chapter, occurrence, contextual definition and priority-form inventory independently.

| Edition | Comparison with Shell 87 |
| --- | --- |
| WEB | Equal |
| ASV | Equal |
| YLT | Equal |
| DBY | Equal |
| Webster | Equal |
| RV | Equal |
| GNV | Equal |
| Douay-Rheims Catholic | Equal |
| Standalone Ethiopian collection | Equal across its book and chapter inventory |

The KJV-only catalog rejects other editions before making a request. All 33 protected WEB evaluation passages and all earlier catalog files remain intact. Existing provenance, licenses and checksums apply. [Source notice](../data/word-study/alignment/kjv-completion/NOTICE.md)

```text
node tools/import-word-study-extensions.js <CrossWire OSIS> <Scrivener JSON> <Scrivener notice> <ULT> <UHB> <UGNT> <Berean TSV> <fresh output directory> <publication report> completion
node tools/audit-word-study-corpus.js <coverage report>
node tools/check-word-study-preservation.js docs/shell-87-coverage.json docs/shell-88-coverage.json kjv
node tools/audit-kjv-shell-86-pending.js <CrossWire OSIS> <Scrivener JSON> <Scrivener notice> <residual report>
```

For each book, rerun the audits, order its unresolved references by coverage and available evidence, verify exact native and English scope, publish only accepted groups and rerun the comparison against the accepted inventory. The per-verse residual supplies offsets for partial coverage and the outstanding witness checks. Near-complete books should be finished from this list. Record reviewer identity and qualifications, exact edition and positions, evidence, disposition and rationale for any independently adjudicated syntax. Fresh review is still needed for implicit readings, disagreements and manuscript and phrase-scope differences. Continue independent Old Testament chapter work as this evidence is collected.

The KJV index loads on the first eligible KJV selection. There are zero alignment data requests at startup. The 421 generated files occupy 676,457 bytes raw and 307,161 bytes gzipped individually. The KJV index is 5,351 raw bytes and 1,903 bytes gzip. The persistent cache can hold nine indexes and 40 other entries, preserving the previous chapter capacity. Startup is **290,674 decoded JavaScript bytes**, within the 290,914-byte budget.

## Automated verification

| Check | Result |
| --- | --- |
| Node unit suite | 540 passed |
| Static validation | Assets, translation metadata, Ethiopian education and Reading Plan checks passed |
| Reproducible import | All 421 files and the publication report reproduced byte for byte |
| Runtime coverage and scope | All 1,111 baseline incomplete New Testament verses reconciled. Each other edition and the standalone Ethiopian inventory matched Shell 87 |
| Targeted Chromium | All seven cases passed in the final targeted run. It covered all four new interactions, Catholic isolation, supplied wording and cache capacity |
| Reader and Ethiopian preservation | 34 distinct browser cases passed across the preservation run and isolated rechecks |
| Shell 87 upgrade | All 11 Shell 87-to-88 checks passed, including desktop and mobile widths, retry and recovery, and warm Word Study data after offline reload |

The initial Jude fixture queried an offset before Word Study decorated the verse. Using the actual Reader word selector restored the test and it passed online and offline. A subsequent single-worker replay recorded timeouts during service worker installation, initial translation navigation, or first Word Study rendering. The broader focused run was interrupted. The seven targeted checks then passed with one worker and a lower Chrome renderer-process limit. The checks kept their existing deadlines. The preservation run passed 28 of 32 cases. Two menu checks expected 16 destinations even though accepted Shell 87 markup includes all 17, including Ethiopian Bible. The stale counts were corrected in the test fixtures. All four failed cases passed in isolation, including 320px ASV to Catholic selection and the online and offline Scrivener lookup. Two further delayed-app fallback checks passed, giving 34 distinct preservation checks.

Cloudflare built the [Shell 88 review preview](https://79be671e.god4-us.pages.dev/#companion) for commit `5b5e573`. The hosted request timed out from the test environment. Local browser checks and owner device acceptance are recorded separately.

## Android and TalkBack acceptance for Shell 88

1. **KJV James 2:11.** Tap *commit* and then *kill*. Confirm each highlights only its own two Greek tokens. With TalkBack on, activate the Word Study **Close** button and verify focus returns to the selected word.
2. **KJV Jude 1:13.** Tap *the* immediately before *blackness*. Confirm the Greek article highlights. Activate the article and confirm *the blackness* highlights in English. Save KJV, warm this lookup and reload offline to repeat.
3. **KJV Numbers 1:2.** Tap *families*. Confirm the Hebrew token highlights and the census definition explains clans or extended family groups. KJV Philippians 3:20 *conversation* should say citizenship.

The first taps are touchscreen tests. Use TalkBack to check Close focus return. The GOD4.us microphone is a separate voice-command feature.

## Hosted acceptance results

The owner confirmed all three Android and TalkBack checks on November 28, 2026. The accepted [Cloudflare runtime preview](https://79be671e.god4-us.pages.dev/#companion) corresponds to [5b5e57321e59c41f91f76b74a38dbfa6dbb41863](https://github.com/whodax/god4-website/commit/5b5e57321e59c41f91f76b74a38dbfa6dbb41863). The subsequent engineering documentation commit was `ec19fe84ebd8f723c65482fef7dfe0ef82816767`.

| Passage and selection | Android and TalkBack result |
| --- | --- |
| KJV James 2:11, *commit* and *kill* | Passed |
| KJV Jude 1:13, *the blackness* | Passed |
| KJV Numbers 1:2, *families* | Passed |

KJV completion remains open. The next working set starts with the unresolved New Testament references and presses forward on position-aware KJV Old Testament chapter groups where source evidence is available.
