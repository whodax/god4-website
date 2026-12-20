"""Stage the pinned Clementine witness and identify unmatched DRA coordinates."""
import argparse
from collections import Counter
from importlib import import_module
from hashlib import sha256
import json
from pathlib import Path
import subprocess

coordinates = import_module("audit-witness-coordinates")
witness = import_module("build-word-study-witness-inventory")


def prepare(source_path, output):
    output = output.resolve()
    if (coordinates.ROOT / "data") in (*output.parents, output):
        raise ValueError("Research inventory cannot be written to a runtime asset path")
    output.mkdir(parents=True, exist_ok=True)
    bible = coordinates.dra_data()
    canon = json.loads(subprocess.check_output(
        ["node", "-e", "console.log(JSON.stringify(require('./js/bible/canon').sourceBooks('dra')))"],
        cwd=coordinates.ROOT, text=True,
    ))
    source_to_reader = {code: book for code, book, _ in canon}
    reader = {
        (book, int(chapter), verse): text
        for book, entry in bible.items()
        for chapter, value in entry.items()
        if chapter.isdecimal()
        for verse, text in enumerate(value["verses"], 1)
    }
    latin = {}
    totals = Counter()
    counts = {book: Counter() for book in bible}
    latin_path = output / "clementine.jsonl"
    pinned = coordinates.source(source_path, "vulgate")
    for ref, text in witness.latin_passages(pinned):
        book_code, c, v = ref
        if book_code not in source_to_reader or not c.isdecimal() or not v.isdecimal():
            raise ValueError(f"Unexpected Latin address: {ref}")
        key = (source_to_reader[book_code], int(c), int(v))
        if key in latin or not text.strip() or "\ufffd" in text:
            raise ValueError(f"Duplicate, empty or corrupt Latin text: {ref}")
        tokens = witness.native_tokens(text, "lat")
        if not tokens or any(ord(c) > 65535 for c in text):
            raise ValueError(f"Unsupported token sequence or UTF-16 offsets: {ref}")
        for item in tokens:
            if text[item["start"]:item["end"]] != item["surface"]:
                raise ValueError(f"Latin token span mismatch: {ref}")
        counts[key[0]]["latinVerses"] += 1
        totals["latinTokens"] += len(tokens)
        latin[key] = {"bookId": key[0], "chapter": key[1], "verse": key[2],
                      "sourceRef": list(ref), "witness": "clementine-vulgate-project", "language": "latin",
                      "text": text, "textSha256": sha256(text.encode()).hexdigest(), "tokens": tokens}
    shared = reader.keys() & latin.keys()
    only_dra = sorted(reader.keys() - latin.keys())
    only_latin = sorted(latin.keys() - reader.keys())
    with latin_path.open("w", encoding="utf-8", newline="\n") as out:
        for key, value in latin.items():
            if key in shared:
                counts[key[0]]["sharedAddresses"] += 1
            value["matchingReaderAddress"] = key in shared
            out.write(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n")
    for key in reader:
        counts[key[0]]["readerVerses"] += 1
    for key in only_dra:
        counts[key[0]]["readerOnlyAddresses"] += 1
    for key in only_latin:
        counts[key[0]]["latinOnlyAddresses"] += 1
    report = {
        "edition": "Douay–Rheims American Edition 1899 (installed engDRA)",
        "witness": "Clementine Vulgate Project USFX transcription",
        "sourceSha256": coordinates.PINS["vulgate"],
        "witnessManifestSha256": sha256(latin_path.read_bytes()).hexdigest(),
        "readerBooks": len(bible), "readerVerses": len(reader), "latinVerses": len(latin),
        "sharedAddresses": len(shared), "latinTokens": totals["latinTokens"],
        "readerOnlyAddresses": only_dra, "latinOnlyAddresses": only_latin,
        "books": {book: dict(value) for book, value in counts.items()},
        "status": "Reference candidates only. Matching addresses do not prove verse boundaries or English ownership.",
    }
    (output / "reference-reconciliation.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    report = prepare(args.source, args.output)
    print(json.dumps({k: v for k, v in report.items() if k not in {"books", "status"}}))
