# Shell 98 KJV contextual definitions and corpus completion

Shell 98 uses the accepted Shell 97 runtime `560714a3b24eb4857553f2f00a06d125d639f4c9` and the November 30, 2026 device acceptance record. [Shell 97 physical acceptance](shell-97-word-study.md#physical-acceptance-results).

## Verified corpus

| Measure | Shell 97 | Shell 98 | Change |
| --- | ---: | ---: | ---: |
| Verified KJV occurrences | 317,682 | 322,066 | +4,384 |
| Verified NT occurrences of 176,306 | 175,786 | 175,798 | +12 |
| Verified OT occurrences of 587,409 | 141,896 | 146,268 | +4,372 |
| Fully aligned NT verses | 7,663 | 7,673 | +10 |
| Open NT occurrences | 520 | 508 | −12 |
| Complete KJV books | 16 | 17 | +1 |
| Complete KJV chapters | 131 | 141 | +10 |
| Passage-specific lexical definitions | 12,075 | 16,209 | +4,134 |
| Separately labeled grammar explanations | 1,226 | 2,593 | +1,367 |
| Verified occurrences within the 500 priority forms | 252,925 | 257,274 | +4,349 |
| Linked definitions within the 500 priority forms | 10,921 | 15,031 | +4,110 |

New Testament coverage is **99.71%**. Old Testament coverage is **24.90%**, with 441,141 eligible occurrences still open. The OT additions comprise 4,370 Hebrew and two Aramaic occurrences. Two Corinthians joins the 16 complete books. The newly complete chapters are 1 Corinthians 3, 4, 5, 7, 11 and 14, and 2 Corinthians 6, 7, 9 and 11. The audit contains the complete book-by-chapter inventory and exact counts for all nine Reader translations and the standalone Ethiopian Scripture collection. [66-book inventory](shell-98-coverage.json).

Of the 4,134 new definitions, **2,074** apply to previously aligned occurrences and **2,060** apply to newly aligned occurrences. Definitions now cover 5.03% of verified KJV words. Another 305,857 verified occurrences need a contextual definition. All 500 priority forms have verified examples. Of 626,626 eligible priority occurrences, 257,274 are aligned and 15,031 of these have linked definitions.

The corpus audit applied all **3,911** new groups in the Reader alignment engine. It matched all 12,075 accepted KJV definitions and all 1,226 accepted grammar explanations exactly, including source labels. It also matched the complete Shell 97 inventories and priority results for WEB, ASV, YLT, DBY, WBS, RV, GNV, Douay-Rheims Catholic and the standalone Ethiopian collection. All 27,054 supplied-word exclusions and 33 protected WEB evaluation coordinates were retained. The seven established rare-form correspondences and the KJV-only Proverbs treatments remain in their pinned catalogs. [Publication manifest](shell-98-alignment-publication.json), [66-book inventory](shell-98-coverage.json), [rare-form evidence](shell-95-word-study.md).

## Hebrew and Aramaic alignment

The compiler projects the printed KJV divine name onto a Hebrew token only when the exact KJV word, the CrossWire name tag and the independently positioned STEP *Yahweh* gloss agree. The STEP position must match the installed surface form and proper-name morphology. Earlier logic normalized only short tagged expressions such as *the Lord*. A tag such as *And the Lord* could keep mixed casing and prevent projection to the printed *LORD*. The new projection changes casing only inside the tagged source text. It requires the projected Reader word to be uppercase *LORD*. When the name occurs more than once, independent accepted neighbors on both sides must isolate a single native position. It leaves ordinary *Lord*, supplied words and unresolved repetitions intact. [STEP Bible source](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c), [Webster on Lord](https://webstersdictionary1828.com/Dictionary/lord).

The historical gloss pass compares the exact lexical cores of positioned groups. For example, *children* and *descendants* can agree on a plural construct form when the KJV explicitly names the family line. *Seed* can correspond to *offspring* only where the independent source gives that sense at the same native position. *Hearken* can correspond to *listen* on the independently positioned hearing verb. The existing morphology, textual projection, whole-word eligibility and candidate arbitration checks still apply. [Webster on seed](https://webstersdictionary1828.com/Dictionary/seed), [Webster on hearken](https://webstersdictionary1828.com/Dictionary/hearken).

A second pass attaches a grammatical affix only to an accepted native owner when a positioned English source gives the same prefix and the native article, conjunction, preposition or possessive marking supports it. The notation pass recognizes the conditional subtype of *im* and two narrower adverbial cases only with the documented glosses and the same native features. Two independently positioned annotations are required for the added repeated-phrase screening path. STEP and the installed Hebrew share the Leningrad textual tradition. The independent evidence comes from STEP's English gloss and verified native position. No new raw source text was added to the website. [Publication manifest](shell-98-alignment-publication.json), [source and license notice](../data/word-study/alignment/kjv-scope-expansion/NOTICE.md).

| Method | Occurrences credited |
| --- | ---: |
| Exact positioned divine name | 3,067 |
| Historical STEP lexical gloss | 696 |
| Affix confirmed against an accepted native owner | 590 |
| STEP morphology notation | 19 |
| Independently agreeing STEP phrase | 1 |

The method credits overlap for one Old Testament occurrence. The final compiler rejected unsupported native analyses, competing positions and uncorroborated scopes. The screening totals describe candidate events. The largest remaining categories include 31,720 STEP surface matches with morphology differences, 27,083 positioned-frame lexical conflicts, 23,823 unsupported Berean analyses, and 19,556 frames lacking second evidence.

## New Testament completion

The compiler screened all 520 prior unresolved occurrences across 294 verses. Two Corinthians is now fully aligned. In 2 Corinthians 6:11, *O* expresses the explicit vocative in *Corinthians*. The supplied *[ye]* stays outside the group. In 7:8, the first *sorry* shares the first verb that means to cause grief. In 9:13, the second *for* shares the explicit Greek preposition governing the two coordinated dative phrases. In 11:4, *ye have* shares the second-person plural aorist that also owns *received*. [2 Corinthians 6 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co6.pdf), [2 Corinthians 7 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co7.pdf), [2 Corinthians 9 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co9.pdf), [2 Corinthians 11 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/2co11.pdf).

Seven additions in 1 Corinthians recover English scope expressed by the exact Greek tokens. In 7:7, *proper* and *his* share the possessive adjective meaning one’s own. In 14:30, *to* and *another* share the dative adjective that identifies the recipient. In 11:23 the article before *[same] night* shares its verified native token with the existing night group while *[same]* stays excluded. The review pins each KJV verse and the ordered native surface, lemma identifier and morphology. [Webster on proper](https://webstersdictionary1828.com/Dictionary/proper), [1 Corinthians 7 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co7.pdf), [1 Corinthians 11 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co11.pdf), [1 Corinthians 14 interlinear](https://www.scripture4all.org/OnlineInterlinear/NTpdf/1co14.pdf).

The 508 unresolved occurrences are spread across 284 partially aligned verses. All 7,957 New Testament verses have some verified alignment. Four occurrences remain in 1 Corinthians, five in Hebrews, one in Philemon, two in 2 Timothy, 63 in Acts and 60 in Revelation. The opening *Yet* in Philemon 9 and *unto me* in 2 Timothy 1:18 remain open because the reviewed witnesses do not establish exact ownership for those English scopes. The remaining ledger retains verse, offsets, candidate native positions and screening categories. [New Testament residual ledger](shell-98-kjv-pending.json).

The ledger identifies 218 ordered-witness differences, 134 position-compatible candidates that still lack independent ownership evidence, 118 English or supplied-word boundary differences, 26 unresolved morphology differences, and 12 cases with missing position metadata. The publication run recorded insufficient independent scope evidence for each of these 508 occurrences. Those limits apply to the available evidence and the methods used in this run. [Occurrence-level review](shell-98-alignment-publication.json).

## Contextual definitions and grammar

The new lexical rules run after the accepted rules. They require the exact selected English span, verified native ownership and compatible morphology, a local phrase or clause and relevant passage or book constraints. They distinguish a family line from a building, the physical seed from descendants, an inner disposition from the body, and the people of Israel from Jacob as an individual. Historical meanings including *proper*, *hearken*, *quick* and *conversation* depend on their constructions. The runtime labels Scripture grammar separately. The new grammar rules explain explicit first-person subjects and objects, the Greek indirect object in 1 Corinthians 14:30 and direct address in 2 Corinthians 6:11. [Webster on son](https://webstersdictionary1828.com/Dictionary/son), [Webster on house](https://webstersdictionary1828.com/Dictionary/house), [Webster on heart](https://webstersdictionary1828.com/Dictionary/heart), [Webster on quick](https://webstersdictionary1828.com/Dictionary/quick).

## Reproduction and data size

The existing compiler pins all source inputs and checks the complete Shell 97 catalog before using it. This release adds 730 chapter and index JSON files across 41 books, totaling 3,504,767 raw bytes and 1,198,936 summed gzip bytes. The largest new chapter is 1 Kings 8 at 26,154 raw bytes and 6,409 gzip bytes. The new chapter index adds 15,017 raw bytes and 4,628 gzip bytes. It is requested on KJV Word Study activation. The 19 protected indexes total 303,021 raw bytes and 77,362 summed gzip bytes. The offline cache retains room for 40 chapter or witness responses. The lazy alignment script grew by 22,973 raw bytes and 5,974 gzip bytes. The controller grew by 894 raw bytes and 126 gzip bytes.

```text
node tools/import-word-study-extensions.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md ULT-directory UHB-directory UGNT-directory BEREAN.tsv OUTPUT-DIRECTORY PUBLICATION.json next-corpus-evidence STEP-directory
node tools/audit-word-study-corpus.js COVERAGE.json 560714a3b24eb4857553f2f00a06d125d639f4c9 97
node tools/audit-kjv-shell-86-pending.js KJV.osis.xml SCRIVENER.json SCRIVENER-NOTICE.md RESIDUAL.json
```

Point the STEP argument to `Translators Amalgamated OT+NT` in the pinned STEP checkout. The manifest records source pins and checksums for every new chapter. [Publication manifest](shell-98-alignment-publication.json).

## Automated and hosted verification

| Run | Result | Exit |
| --- | --- | ---: |
| Unit suite | 592 passed | 0 |
| Static asset validation | Nine Bible editions, 22 startup script syntax checks, three PWA icons and service worker passed | 0 |
| Corpus audit and preservation | All 3,911 new groups applied and accepted definitions and grammar matched exactly | 0 |
| New Testament residual ledger | 508 open occurrences in 284 verses, zero completely unaligned verses | 0 |
| Independent reproduction | All 730 JSON files and the publication manifest matched byte for byte | 0 |
| Initial targeted browser run | 3 of 4 passed, with an indirect-object assertion timeout | 1 |
| Exact indirect-object replay | 1 passed at the original assertion deadline with one worker | 0 |
| Initial Shell 97 upgrade fixture | Stale expected hashes and an old/current version collision prevented the fixture from serving Shell 98 | 1 |
| Corrected Shell 97-to-98 upgrade and recovery | 11 passed across desktop, mobile, interrupted install and multiple tabs | 0 |
| Startup and repeated local cold/offline cases | 6 passed | 0 |
| Extended local Chromium regression | 364 of 367 passed in 26.1 minutes. Three older loader fixtures expected superseded behavior or capacity | 1 |
| Exact replay of the first two corrected loader fixtures | 2 passed with their original deadlines | 0 |
| First core browser rerun | 100 of 101 passed. Daniel 2:8 exposed a cold alignment race | 1 |
| Controlled reproduction before correction | Delaying the alignment script until after the native Aramaic data arrived reproduced the missing gold token | 1 |
| Final alignment readiness and native fallback | 10 passed, including both loading orders, the stalled or unavailable script, and focus during inspection | 0 |
| Final core Chromium regression | 102 of 102 passed in 5.5 minutes, including the 94 accepted core cases, five Shell 98 cases and all three corrected fixtures | 0 |
| Final service-worker upgrade and offline recovery | 11 passed | 0 |
| Final startup and repeated cold/offline browser checks | 6 passed | 0 |
| Final static assets and frozen runtime integrity | Asset validation passed and all 13,659 runtime hashes matched | 0 |
| Initial preview checksums and robots header | 735 of 735 matched, homepage returned `noindex` | 0 |
| Initial preview Chromium | 8 passed | 0 |
| Final preview checksums and robots header | 735 of 735 matched, homepage returned `noindex` | 0 |
| Final preview Chromium | 9 passed, including the controlled delayed alignment case | 0 |

In the first local indirect-object test, the Reader opened the correct KJV verse and selected *to*. The trace showed the base chapter and the expansion index with HTTP 200 headers. Both body lengths were still unavailable in the trace. The base lookup then moved to fallback indexes, and the expansion chapter was never requested before the unchanged five-second gold-token assertion expired. The replay received the base chapter and expansion index bodies, fetched the exact expansion chapter in 4.8 ms, and passed token 3, grammar labeling, reverse highlighting and focus. The extended local suite passed that case and the earlier Leviticus 7:11 case. The trace leaves the reason for the initial stall unconfirmed.

The initial upgrade fixture used Shell 97 for both the installed and incoming version, so the test server delivered the same old worker after the simulated release. It also carried Shell 97 script hashes for the current alignment and controller assets. The corrected fixture distinguishes Shell 97 from Shell 98 and verifies both new scripts against their exact frozen hashes. The browser and asset assertions keep their original deadlines.

The extended run exercised Reader, Compare, Search, saved verses, Reading Plans, authenticated script loading, narration controls, mobile layouts, and offline and Ethiopian interactions. All three failures were in older Word Study loader fixtures. The normalization test compared against an earlier provider that returned `kings`. The accepted Shell 97 standalone provider and loader already preserve `king's` for both forms of apostrophe. The parallel-request test intercepted all data requests but waited for a later fallback shard before allowing the current first WEB catalog request to complete. The corrected test waits for the WEB common-word catalog and the original-language chapter together, then releases the request barrier. The eviction test sent 50 chapters to a 59-entry cache. It now sends 60 chapters and checks the exact limit, protected index and oldest-chapter eviction before checking WEB highlighting and its contextual definition offline.

In the first core rerun, Daniel 2:8 displayed the Aramaic chapter with no alignment catalog requests. Its native response finished in 1.7 ms and the trace showed the alignment script body was still unavailable at that point. A controlled browser test held the alignment script until the native response arrived and reproduced the missing gold token even after the script was released. The controller had used its temporary fallback API as if alignment loading had finished, so it skipped the catalog lookups for that selection. An intermediate candidate waited for both operations before showing native entries. Its in-progress regression was stopped when the existing nonblocking native-entry contract was identified. The final approach shows native entries immediately and resumes alignment for the same current selection as soon as the script is ready. It preserves a native entry that the reader is actively inspecting. The script deadline, focus cancellation and fallback on genuine script failure remain in effect. The earlier indirect-object trace and the Shell 97 timeouts retain their documented uncertainties.

The initial Cloudflare candidate `7ed99917c52da1610f0e5af10e30ff7abb40950e` matched all 735 hosted responses. Its eight browser cases covered the new possessive adjective, indirect object, divine name and direct address, a warm offline replay, and the accepted adjacent Greek, Hebrew and Aramaic paths.

The final Cloudflare development preview serves runtime `5413e9aa01f80d93dc0cbd109abeba79159d5dd1`. All 735 responses matched the Git blobs, including every new catalog file, the source notice, the homepage, the service worker and the two Word Study scripts. All nine retained and new hosted Chromium cases passed, including the controlled delay in Daniel 2:8. [Verified preview](https://e5ea264b.god4-us.pages.dev/#companion), [runtime commit](https://github.com/whodax/god4-website/commit/5413e9aa01f80d93dc0cbd109abeba79159d5dd1), [hosted verification record](shell-98-hosted-verification.json).

The final hosted 2 Corinthians 8:14 cold interaction retained zero early alignment requests. Chromium recorded 17 indexes and three shards totaling 304,423 decoded bytes, 797.4 ms from selection to gold and 72.8 ms in response JSON reads. This is 15,017 additional decoded bytes for the one extra index compared with the Shell 97 case. At 120 ms simulated latency and 800,000 bytes per second download, the final Exodus 7:1 interaction reached gold in 3,952.4 ms cold and 187.2 ms warm locally and 2,507.9 ms cold and 382.9 ms warm hosted. The warm selections made no additional alignment requests.

Before the loading correction, the initial hosted 2 Corinthians 8:14 run took 1,090.4 ms from selection to gold with 280.9 ms of JSON reads. The initial constrained Exodus interaction took 4,409.3 ms cold and 781.4 ms warm locally, and 3,178.4 ms cold and 609.3 ms warm on the initial preview. Three local 2 Corinthians runs alongside the extended suite took 868.9, 660.4 and 844.2 ms from selection to gold. These samples describe their respective test loads and conditions.

The reproduced publication manifest SHA-256 is `6df813c41a11a8e172fecc7eaa5b5c4c424c3f44efaddb122b0e643449d44d5d`. The final hosted record SHA-256 is `7f31ff334865181c3b8b081d4fd7d98cb5abadfeba7588c308fe1f93e2c98f29`.

The final local performance run used the same KJV 2 Corinthians 8:14 interaction as Shell 97. All three cold samples made 20 requests totaling 304,423 decoded bytes after selection. Gold appeared in 474.0, 473.6 and 451.1 ms, with 79.5, 313.4 and 68.9 ms of response JSON reads. Measured heap deltas ranged from −422,028 to +2,144,560 bytes across the full interaction. These snapshots include allocation and garbage collection throughout the operation. Loader readiness was 24.0, 20.0 and 25.8 ms. Startup loaded **22 scripts and 290,674 decoded JavaScript bytes** each time, 240 bytes below the 290,914-byte budget. The warmed adjacent correspondence, reverse highlighting and focus return passed after reloading offline. All final Windows runners returned their process exit codes.

## Targeted physical acceptance

1. **Android touchscreen.** In a fresh preview tab, open KJV Exodus 7:1 and tap *LORD*. Confirm Hebrew token 2 is gold and the definition identifies YHWH. Tap the token to highlight *LORD*, then close and confirm focus returns to the selected word.
2. **Android touchscreen and offline.** In KJV 1 Corinthians 7:7, tap *proper*. Confirm Greek token 11, the sense “one’s own” and reverse highlighting of *his proper*. Reopen the warmed passage offline and confirm the same result.
3. **Android TalkBack.** In KJV 2 Corinthians 6:11, select *O*. Confirm Scripture grammar announces direct address and *[ye]* stays outside the linked Greek group. Activate Close Word Study and confirm focus returns to *O*.

The project owner confirmed acceptance of all three listed Shell 98 checks in the Shell 99 closeout directive. This records the accepted Exodus touchscreen, 1 Corinthians touchscreen and offline, and 2 Corinthians TalkBack results on the verified Shell 98 preview. [Shell 99 acceptance record](shell-99-kjv-adjudication.md#physical-acceptance)
