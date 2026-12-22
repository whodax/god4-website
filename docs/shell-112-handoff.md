# Shell 112 — whole-book KJV Old Testament completion

The owner confirmed both Shell 111 Android checks passed on December 4, 2026. The 73 historical regression failures and independent qualified human linguistic review remain outstanding for production release. Shell 112 uses the existing Wrangler development deployment workflow. PR #131 stays open and draft. [Recorded acceptance](shell-111-engineering.md#physical-android-acceptance) · [Production release tracker](https://github.com/whodax/god4-website/issues/132)

The verified [Shell 110 ranked inventory](shell-110-kjv-ranked-inventory.json) orders books by eligible KJV English occurrences, excluding marked supplied words. Seventeen OT books are complete and 22 remain unfinished. The next smallest unfinished books are:

| Order | Book | Eligible occurrences | Still unresolved in the verified inventory | Chapters |
|---:|---|---:|---:|---:|
| 1 | Zechariah | 6,224 | 3,312 | 14 |
| 2 | Ezra | 7,208 | 3,240 | 10 |
| 3 | Nehemiah | 10,127 | 4,960 | 13 |

Begin with Zechariah and complete the whole book before advancing. Recompute the inventory against the exact accepted Shell 111 runtime and investigate any discrepancy before selecting scope. The ranking is by total eligible book size, not by residual count. Ezra requires distinct Hebrew and Aramaic witness handling. Do not expand other translations or change the separate Ethiopian collection during this KJV milestone.

Use the existing authored-review, publication, completed-book and live-corpus verification workflows. Preserve exact English occurrences, Hebrew/Aramaic positions, alternate readings, contextual explanations and supplied-word exclusions. Produce traceable source/correction records and human-readable changes. Keep large data lazy, retain offline and old-worker compatibility, and preserve the 290,914-byte decoded startup JavaScript ceiling. The nine-translation packaging projection in Shell 111 is an architecture estimate, not authorization to migrate the data format.

The Shell 111 verified runtime remains `40b804cab3983efafd4eb4e9dd65ae62dbc55ca4` at [the development preview](https://2f0c31d0.god4-us.pages.dev/#companion). Both owner-confirmed Shell 110 Android passes are recorded separately; Shell 109 physical acceptance remains separately pending. No Shell 112 coverage is added by this handoff.
