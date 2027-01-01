# Shell 131 — Catholic Word Study baseline and completion schedule

The development scope is the installed 73-book Douay–Rheims American Edition of 1899. The proposed WEB follow-on is canceled. WEB and the other unfinished Reader alignments are suspended. Existing KJV and WEB Word Study coverage stays in place. After Catholic completion, translation expansion is suspended so development can move to the owner’s other GOD4.us priorities.

## Installed coverage at the start

| Measure | Count |
| --- | ---: |
| Books | 73 |
| Chapters | 1,334 |
| Verses | 35,811 |
| Eligible English occurrences | 889,787 |
| Existing literal links | 2,424 |
| Existing links with a contextual explanation | 22 |
| Existing explicit implicit or interpretive dispositions | 0 |
| Unresolved eligible occurrences | 887,363 |
| Complete installed Catholic books | 0 |
| Eligible occurrences in verses with no current Hebrew, Aramaic or Greek panel witness | 202,002 |

The audit used the installed Reader tokenizer and resolver and replayed both retained Catholic compact chapters against legacy resolution. The seven deuterocanonical books plus the Catholic additions to Esther and Daniel account for 109,372 eligible occurrences, all unresolved at baseline. A panel witness is not proof of a word-level correspondence. Visible eligible wording stays in the workload, including articles that may require an explicit implicit explanation. [Machine-readable inventory, per-book rankings and accepted selection fingerprint](shell-131-catholic-inventory.json)

## Latin source and verse boundaries

The primary translation witness is the pinned public-domain Clementine Vulgate Project transcription. It has 73 books, 35,809 Latin verse addresses and 612,227 Latin tokens. It shares 35,803 numeric addresses with the installed Reader, with eight Reader-only and six Latin-only addresses. This is a coordinate inventory. At Genesis 5:32 and John 11:57, the Latin wording is at the end of the preceding Latin verse. At Isaiah 45:26, the corresponding Latin wording appears at Latin 45:25, whose Reader verse contains different material. Mapping chapter bounds and approving word positions are separate steps. [Clementine source](https://github.com/seven1m/open-bibles/blob/e310b178189e30443c44f2338022aab73546b274/lat-clementine.usfx.xml) · [Transcription provenance](https://crosswire.org/study/fulllibrary.jsp?show=VulgClementine)

Esther 10:4–16:24 and Daniel 3:24–90 and 13–14 are reviewed in the installed Catholic addresses as separate boundary groups within their books. The Latin contains matching numeric addresses in these groups; the address coincidence alone cannot justify span ownership. Psalms, Sirach and the one-sided positions are exception work. Verify each split or merged span with its actual witness coordinates. [Installed edition and numbering](complete-catholic-bible.md) · [Baseline boundary counts](shell-131-catholic-inventory.json)

## Licensed source assessment

| Source | Decision |
| --- | --- |
| Installed eBible engDRA and the Clementine Vulgate Project | Public-domain English and Latin texts. Use the already pinned installed English and the verified Clementine transcription as the default pair. Preserve source attribution and edition hashes. [DRA rights](https://ebible.org/engDRA/copyright.htm) · [Clementine edition](https://gorettipub.org/books_1.html) |
| Hetzenauer 1914 Clementine and eBible 1598 Latin | Public-domain comparison editions. Check local wording and boundaries before using either to resolve a discrepancy. [Hetzenauer edition](https://www.sacredbible.org/vulgate1914/version.htm) · [eBible Latin](https://ebible.org/Bible/details.php?id=latVUC) |
| Fontes Clementine Latin and PROIEL | Fontes reports computer-assigned lemmas and morphology under CC BY-SA 4.0. These are candidate parsing aids. PROIEL supplies annotated Latin New Testament evidence with noncommercial terms; exclude its annotations from distributable output unless compatibility or separate permission is established. Neither supplies verified positions for every installed DRA English occurrence. [Fontes](https://fontes.page/texts/clementine-vulgate-romans/) · [PROIEL UD metadata](https://github.com/UniversalDependencies/UD_Latin-PROIEL) |
| Original Douay–Rheims and Catholic Public Domain Version | Useful contextual and historical comparisons. They are separate English editions. Their English words, supplied-word tags and spans do not establish the 1899 Reader’s ownership. [Original edition dataset](https://github.com/janvier-s/original-douay-rheims) · [Catholic Public Domain Version](https://www.sacredbible.org/) |
| OpenBible.info Apocrypha and BCV Compact Alignments | Useful candidates for separately attributed Greek or Hebrew comparisons. The Apocrypha alignment uses WEB Updated or another English rendering. BCV advertises computed alignments to Hebrew and Greek under CC0. Installed 1899 DRA span parity, Catholic additions and a Clementine positional layer were not verified. Do not promote either as a direct Latin alignment. [Apocrypha source](https://github.com/openbibleinfo/Apocrypha-Interlinear-Alignment-Data) · [BCV data card](https://huggingface.co/datasets/bcv-commons/compact-alignments) · [BCV aligner](https://github.com/bcv-commons/anaf) |

No redistribution-cleared Catholic positional corpus was verified against all 73 installed English books and the pinned Latin edition. Existing KJV/WEB adjudications can provide hypotheses, lexical evidence and known boundary controls. English offsets and native ownership require Catholic-edition proof.

## First whole-book authoring batch

| Book | Literal | Implicit | Interpretive | Staged eligible | Staged unresolved |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 John | 247 | 52 | 6 | 305 | 0 |
| 3 John | 261 | 56 | 0 | 317 | 0 |
| Total | 508 | 108 | 6 | 622 | 0 |

All 27 verses have occurrence-level review records. The stage compiler checks the exact English verse and Latin witness pins, every selectable English offset, each Latin token range, complete coverage, unique ownership and exact forward and reverse gold. An implicit or interpretive explanation carries no gold. For example, the six English occurrences in the two “God speed you” greetings in 2 John are explained as renderings of the Latin greeting Ave, without assigning separate words for God or speed. 3 John 1:14 includes the entire greeting at the installed verse address. The packets are local, engineering-verified and ready for linguistic review. The installed coverage count remains 2,424 and no independent approval has been recorded. [Batch hashes and counts](shell-131-catholic-inventory.json)

The sample measured about 3,526 staged occurrences per shared engineering hour from baseline intake through the structural checks. The corpus inventory took 6.2 seconds and the final local packet compilation took under one second. The work primarily measured short-letter authoring and automated structural validation. Runtime integration, variant-heavy books and independent reviewer time remain unmeasured. The result is not a production-throughput estimate.

## Delivery and decision gates

- Use a Latin-first chapter package built from complete books. Give each Latin token a stable witness-specific position and source reference. Keep any attested Hebrew, Aramaic or Greek connections as separately sourced relations. A gap in an underlying witness does not justify borrowing the Latin position into that witness or relabeling the Latin as an original-language manuscript.
- Reuse exact phrase decisions, Latin morphology and contextual explanation patterns across books where the source and context independently agree. Stage Philemon, Jude and Obadiah with the Baruch and Tobit review tracks next. Include the Esther and Daniel boundary groups before treating the pattern as representative. Batch complete books into releases and remeasure reviewer and publication throughput from the first representative batch.
- Use one eventual Catholic chapter asset per chapter, including the Latin evidence, exact English spans and any separately sourced original-language positions. At the existing 17,273 build outputs, 1,334 new chapter bodies and three control/notice assets would project 18,610 outputs and 1,390 files of headroom. Two parallel sets of 1,334 bodies would leave only 56 files of headroom. These are planning counts. A build with final package sizes, cache recovery and browser startup still needs verification.
- The deadline requires about 14,790 newly verified runtime resolutions per calendar day, or 103,526 in the first seven days. The report gives the dated weekly thresholds through February 18, 2027. Even the measured short-letter staging pace would require about 4.2 engineering hours every calendar day just for authoring and staging. A completed runtime delivery rate and an independent review rate have yet to be established. There is insufficient evidence to commit to full verified completion by the deadline.
- Practical alternatives are to retain the date as a milestone for substantial verified whole-book releases, with the 73-book objective continuing, or hold the full-canon deadline conditional on verified license-cleared positional evidence and sufficient qualified review capacity. A revised full-canon date should use the measured end-to-end rate from the representative batch. [Weekly thresholds and measured effort](shell-131-catholic-inventory.json)

Weekly reporting is scheduled in the project chat. It tracks completed books, published resolutions, staged work, unresolved workload and an evidence-based projection. Runtime paths and the 290,914-byte startup ceiling remain unchanged. The offline checks passed 78 focused tests and the asset validator for all nine Reader editions. The existing historical regression requirements and independent qualified linguistic review remain production gates. PR #131 remains draft, and Shell 131 made no deployment.

## Reproduction

From the existing development checkout, generate the inventory with `node tools/audit-dra-word-study.cjs .shell-111/shell131/inventory.json`. Stage the pinned Latin source with `python tools/prepare-dra-vulgate.py ../shell83-lat-vulgate.xml .shell-111/shell131`. Compile the two reviewed decision files with `node tools/compile-dra-vulgate-stage.cjs .shell-111/shell131 tools/dra-vulgate-2-john.decisions.txt tools/dra-vulgate-3-john.decisions.txt`. The source-token inventory and staged chapter bodies remain in the ignored scratch directory.
