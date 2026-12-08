"""Project the pinned MACULA syntax and Cherith glosses to verse-local records."""

import hashlib
import json
import re
import sys
import tarfile
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

REVISION = "47db250bd55d0d8577f2a94fba114ef16c35b23c"
ARCHIVE_SHA256 = "d9aa0b7d6a989c40cc7a66d778d82d161fa818655ceaf8ddf2fb09edd250051d"
WORD_REFERENCE = re.compile(r"([1-3]?[A-Z]{2,4}) (\d+):(\d+)!(\d+)")
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
CLASSES = {"cl", "np", "pp", "vp", "adjp", "num"}


def reference(word):
    match = WORD_REFERENCE.fullmatch(word.get("ref", ""))
    if not match:
        return None
    book, chapter, verse, position = match.groups()
    return book, f"{chapter}:{verse}", int(position)


def unique(items):
    return sorted(set(items))


def chapter(xml, corpus):
    by_word = {}
    for word in xml.iter("w"):
        point = reference(word)
        if point is None:
            continue
        key = word.get(XML_ID, "")
        language = word.get("lang", "")
        morph = word.get("morph", "")
        surface = word.get("unicode") or word.text or ""
        if not key or not surface or language not in {"H", "A"} or not morph:
            continue
        book, verse, pos = point
        row = corpus[book][verse]
        value = [key, surface, language, morph, word.get("gloss", ""), word.get("strongnumberx", "")]
        old = row["words"][pos].setdefault(key, value)
        if old != value:
            raise ValueError(f"Conflicting MACULA morpheme {key}")
        by_word[word] = point

    def walk(node):
        if node.tag == "w":
            point = by_word.get(node)
            return [point] if point else []
        children = [(child.get("role", ""), walk(child)) for child in node]
        points = [point for _, entries in children for point in entries]
        if node.tag != "wg" or node.get("class") not in CLASSES or not points:
            return points
        book, verse, _ = points[0]
        positions = unique(point[2] for point in points)
        if len(positions) > 32 or any(point[:2] != (book, verse) for point in points):
            return points
        parts = [[role, unique(p[2] for p in entries)] for role, entries in children if role and entries]
        if len(positions) >= 2 or parts:
            item = [node.get("class"), node.get("rule", ""), positions, parts]
            corpus[book][verse]["nodes"].append(item)
        return points

    walk(xml)


def digest(handle):
    return hashlib.file_digest(handle, "sha256").hexdigest()


def write_archive(archive, target):
    with open(archive, "rb") as handle:
        if digest(handle) != ARCHIVE_SHA256:
            raise ValueError("MACULA syntax archive does not match the pinned SHA-256")
    corpus = defaultdict(lambda: defaultdict(lambda: {"words": defaultdict(dict), "nodes": []}))
    files = 0
    license_digest = None
    with tarfile.open(archive, "r|gz") as package:
        for member in package:
            if not member.isfile():
                continue
            relative = member.name.split("/", 1)[-1]
            if relative == "LICENSE.md":
                license_digest = digest(package.extractfile(member))
            elif re.fullmatch(r"WLC/lowfat/[\w-]+-lowfat\.xml", relative):
                chapter(ET.parse(package.extractfile(member)).getroot(), corpus)
                files += 1
    if len(corpus) != 39 or files < 900 or not license_digest:
        raise ValueError("Incomplete MACULA corpus or source license")
    target.mkdir()
    totals = {}
    for book, verses in sorted(corpus.items()):
        output = {}
        for verse, row in verses.items():
            words = [[pos, [part[1:] for part in sorted(parts.values(), key=lambda x: x[0])]]
                     for pos, parts in sorted(row["words"].items())]
            signatures = {json.dumps(node, separators=(",", ":")) for node in row["nodes"]}
            output[verse] = [words, [json.loads(node) for node in sorted(signatures)]]
        path = target / (book + ".json")
        path.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n",
                        encoding="utf-8", newline="\n")
        with path.open("rb") as handle:
            totals[book] = {"verses": len(output), "sha256": digest(handle)}
    manifest = {"revision": REVISION, "archiveSha256": ARCHIVE_SHA256, "licenseSha256": license_digest,
                "chapterFiles": files, "books": totals}
    (target / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{files} pinned XML chapters and {sum(book['verses'] for book in totals.values())} verse coordinates")


if __name__ == "__main__":
    write_archive(Path(sys.argv[1]), Path(sys.argv[2]))
