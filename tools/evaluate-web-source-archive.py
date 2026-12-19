"""Inspect a cached licensed WEB USFM archive; never authorize word ownership."""
import hashlib, json, re, sys, zipfile
from pathlib import Path

archive = Path(sys.argv[1])
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
assert digest == "c19b1388f8b53cf4511b92734d83bd4a388bd628b7095a80ca1845e84703cfb1", "Archive changed: review the new revision separately"
with zipfile.ZipFile(archive) as z:
    texts = {n: z.read(n).decode("utf-8", errors="replace") for n in z.namelist() if n.endswith(".usfm")}
    genesis = next(v for k, v in texts.items() if k.endswith("GENengwebp.usfm"))
    first = re.split(r"\\v\s+2\b", re.split(r"\\v\s+1\b", genesis, maxsplit=1)[1], maxsplit=1)[0]
    tags = re.findall(r'\\w\s+([^|]+)\|strong="([^"]+)"\\w\*', first)
    examples = [{"passage": "Genesis 1:1", "english": word, "archiveStrong": strong,
                 "installedNativeIdentity": expected, "disposition": "confirmed mismatched lexical identity"}
                for word, strong in tags for term, expected in [("God", "H430"), ("earth", "H776")]
                if word == term]
    assert len(examples) == 2 and all(x["archiveStrong"] == "H8064" for x in examples)
    john = next(v for k, v in texts.items() if k.endswith("3JNengwebp.usfm"))
    numbers = [int(v) for v in re.findall(r"\\v\s+(\d+)\b", john)]
    last = re.split(r"\\v\s+14\b", john)[1]
    last = re.sub(r'\\w\s+([^|]+)\|[^\\]*\\w\*', r'\1', last)
    last = re.sub(r"\\[a-z0-9*]+", "", last)
    report = {"url": "https://ebible.org/Scriptures/engwebp_usfm.zip", "sha256": digest,
              "archiveEntries": len(z.namelist()), "usfmFiles": len(texts),
              "alignmentMilestones": sum(v.count("\\zaln") for v in texts.values()),
              "strongAttributes": sum(v.count('strong="') for v in texts.values()),
              "license": "Public domain WEB text; trademark conditions retained; metadata quality is a separate question",
              "counterexamples": examples, "ownershipDecision": "Excluded as ownership evidence",
              "errorRate": None, "errorRateQualification": "Counterexamples do not measure the corpus error rate",
              "threeJohn": {"archiveVerseCount": len(numbers), "archiveLastVerse": max(numbers),
                            "archiveVerse14Text": " ".join(last.split()),
                            "installedVerseCount": 14,
                            "installedVerse14Text": "but I hope to see you soon. Then we will speak face to face.",
                            "finding": "Greeting paragraph is present under source verse 14, absent from installed Reader verse 14; original cause unconfirmed. Not a source verse-15 claim. Reader text preserved; reconciliation outstanding."}}
Path(sys.argv[2]).write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(json.dumps({"archiveEntries": report["archiveEntries"], "strongAttributes": report["strongAttributes"], "confirmedCounterexamples": len(examples), "threeJohnVerseCount": len(numbers)}))
