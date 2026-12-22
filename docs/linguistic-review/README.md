# Independent linguistic review process

**Status: qualified independent human review has not occurred.** No packet has human approval. Owner-confirmed Android usability passes and automated engineering checks do not establish linguistic accuracy. Earlier source labels containing “reviewed” or “independently positioned” describe engineering/editorial checks and evidence ancestry, not external human sign-off.

Independent human linguistic review is an outstanding **production-release requirement**, not a blocker to continued development or development previews. After Shell 111 acceptance, Shell 112 may continue whole-book KJV Old Testament completion while human review remains pending. New or corrected development artifacts must retain evidence, reproducibility and explicit unreviewed status; engineering passes never substitute for signed linguistic decisions.

## Scope and sampling

The generated manifest pins the accepted Shell 110 documentation baseline. The 71 initial passages cover first, middle and final reviewed verses of all 17 completed Old Testament books, with additional repeated-word, implicit grammar and alternate-reading cases. Five New Testament books supply Greek witness cases. Daniel 2:4, 5:8 and 5:25 cover the Hebrew/Aramaic boundary, qere and repeated Aramaic tokens. The NT sample includes Acts 8:37, 1 John 2:23, 2 Corinthians 8:14 and Revelation 7:6. Sampling is a release-risk screen, not exhaustive accuracy certification; reviewers may request adjacent clauses, chapters or larger samples.

## Reviewer requirements

Use a qualified biblical Hebrew/Aramaic reviewer for the OT and a qualified Koine Greek reviewer for the NT. Record name, qualifications, language competence, date, affiliation and conflicts of interest. Reviewers must be independent of the generated alignment/editorial work. The owner selects reviewers; no invitations or external messages have been sent. A second qualified reviewer adjudicates material disagreements and unresolved alternate-reading disputes.

## Required decisions

For each passage, read its wider literary setting, identify the exact English occurrence and native position, and assess lexical correspondence, word/phrase boundaries, inflection, clause grammar, contextual definition, implicit wording and supplied-word treatment. Separate repeated English and native tokens; do not approve a match from a Strong's number or dictionary gloss alone. Verify the installed witness, morphology and versification against independently consulted resources. Assess written/traditional readings separately, identify uncertainty and record the consulted edition, page/verse/locus and access date. Shared OET/MACULA/MorphHB ancestry and two annotations of the same translation are not independent textual witnesses.

## Evidence and correction record

Each JSON packet contains the full exact verse, ordered native records, English half-open UTF-16 offsets, zero-based original positions, source notice references and current explanations. Markdown packets are readable views of those records. Pin new evidence with URL/bibliographic locus, edition/revision, retrieval date, license and file checksum where available. Record every verdict in `decisions.csv`; blank fields mean unreviewed. Never overwrite prior decisions. Assign a correction ID and append superseding decisions, linking exact before/after artifact hashes, English occurrence, native owner(s), explanation and reviewer reasoning. Material conflicts stay open until adjudicated.

## Engineering follow-through and release gate

For approved corrections, the engineer updates the authored review input and reproducible generator, regenerates affected shards and human-readable reports, replays witness/offset/coverage and preservation checks, then verifies bidirectional highlights, definitions, alternate labels and offline behavior in the preview. The linguistic reviewer checks the corrected packet and signs the exact corrected artifact hash. An automated pass cannot close a linguistic dispute. No release claims independent linguistic acceptance until signed decisions cover the agreed sample, critical corrections are verified and the owner accepts remaining risks. No Word Study coverage is added in Shell 111.

Reproduce packets with `node tools/create-linguistic-packets.cjs`. Reproduce all Shell 110 chapter changes with `node tools/report-word-study-diff.cjs 103f930ed34f8cd1433c1ff91a1cafb405c73699 209b4290e245d20ea1980323079078c56339bc14 docs/word-study-changes/shell-110`. Packet generation never changes runtime data.

## Shell 114 packet extension

Shell 114 adds 74 chapter packets covering all 2,255 verses and 57,795 eligible occurrences in Judges, 1 Chronicles and 2 Samuel. Each packet identifies the written native sequence, English ordinals, correspondence decisions, contextual explanations and recorded corrections. The [packet manifest](../shell-114-review-packets.json) pins every output. These are machine-assisted engineering/editorial artifacts awaiting qualified independent human review; no human decisions have been added to the approval log. Earlier Hebrew, Aramaic and Greek samples and review history remain in place.

## Shell 115 packet extension

Shell 115 adds [74 chapter packets](../shell-115-review-packets.json) covering all 2,394 verses and 69,936 eligible occurrences in 2 Kings, Leviticus and 1 Kings. The [source ledger](../shell-115-kjv-book-sources.json) records pinned witnesses, versification boundaries, 44 separately guarded traditional readings and interpretive uncertainties. Reviewers should include repeated altar and blood occurrences, the Leviticus 11:21 possession reading, Azazel, historical animal identifications and the architectural terminology. Every new passage has a full packet available for expanded review; these examples do not replace the wider sampling process. Reproduce the extension with `node tools/create-shell-115-review-packets.cjs`.

Both owner-confirmed Shell 114 Android checks are accepted usability evidence and are not repeated. No qualified independent linguistic approval has been recorded. The production-release requirement and all earlier review records remain in force while development continues.

## Shell 117 packet extension

Shell 117 adds [76 chapter packets](../shell-117-review-packets.json), covering all 2,501 verses and 63,371 eligible occurrences in Exodus and Numbers. The [source ledger](../shell-117-kjv-book-sources.json) pins the written witness, supporting sources, 21 traditional-reading cases with 22 separately guarded records, and KJV/Hebrew numbering boundaries. Include Exodus 4:2 (split traditional question), 12:29 (four separate firstborn occurrences), 21:8 (traditional pronoun versus written negative), sanctuary terminology, Numbers 26 (census names and clans), 26:1 (combined Hebrew verses), and 27:5 (legal case and large-letter annotation) in reviewer sampling. All passages remain available for expanded review. Reproduce with `node tools/create-shell-117-review-packets.cjs`.

Shell 116 is owner-accepted; its [101 packets](../shell-116-review-packets.json) and all earlier Hebrew, Aramaic and Greek evidence remain available. Android usability acceptance and automated engineering passes do not constitute independent linguistic approval. Qualified independent human review and the 73 historical regression failures in Issue #132 remain production-release requirements while development continues. Isaiah is deferred to Shell 118.

## Shell 120 reviewer handoff

Shell 119 is owner-accepted; both Android checks are recorded in PR #131 and are not repeated. Shell 120 supplies [48 Ezekiel chapter packets](../shell-120-review-packets.json), [pinned source evidence and all 133 written/traditional dispositions](../shell-120-kjv-book-sources.json), [occurrence decisions](../shell-120-occurrence-review.json), and [human-readable correspondence/explanation changes](../word-study-changes/shell-120/manifest.json). These are machine-assisted engineering adjudications awaiting qualified independent linguistic review; they do not record independent human approval. Review the whole passage, repeated terms, alternate readings, contextual definitions and grammatical claims, then record reviewer/date/evidence/corrections using the procedure above. Human review and Issue #132's 73 historical failures remain production-release requirements; continued development is permitted. See the [Shell 120 engineering report](../shell-120-word-study.md) for verified publication and physical-acceptance status.

