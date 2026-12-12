"""OpenScriptures HebrewLexicon loader for OSHB morphhb & BDBAdapter.

Parses AugIndex.xml, LexicalIndex.xml, and HebrewStrong.xml from
packages/data-pipeline/cache/sources/HebrewLexicon (CC BY 4.0) to map
augmented Strong's numbers (e.g. '1254 a', '7225') to pointed Hebrew lemmas,
plain consonantal forms, normalized Strong's IDs ('H1254'), and short glosses.
"""

from __future__ import annotations

import re
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Dict, Optional

from ..config import CACHE_DIR

HL_NS = "http://openscriptures.github.com/morphhb/namespace"
NS_MAP = {"hl": HL_NS}
HEB_MARKS_RE = re.compile(r"[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]")
EDITORIAL_SUFFIX_RE = re.compile(r"\.\s*(?:Compare|See also|Cf\.)\.?$", re.IGNORECASE)

PREFIX_FALLBACK_GLOSSES: Dict[str, str] = {
    "ל": "to, for",
    "ב": "in, with",
    "מ": "from",
    "כ": "as, like",
    "ה": "the",
}


def sanitize_gloss(gloss: str) -> str:
    """Clean minor editorial fragments and excess whitespace from OSHB glosses."""
    if not gloss:
        return ""
    cleaned = re.sub(r"\s+", " ", gloss).strip()
    cleaned = EDITORIAL_SUFFIX_RE.sub("", cleaned).strip()
    return cleaned.rstrip(".").strip() if cleaned.endswith(".") else cleaned


def strip_hebrew_marks(text: str) -> str:
    """Return unpointed consonantal Hebrew string."""
    if not text:
        return ""
    nfd = unicodedata.normalize("NFD", text)
    return unicodedata.normalize("NFC", HEB_MARKS_RE.sub("", nfd)).strip()


def normalize_strongs_id(raw_id: str) -> str:
    """Normalize an augmented Strong's ID (e.g. '1254 a' or 'H7225') to 'H<int>'."""
    if not raw_id:
        return ""
    m = re.search(r"(\d+)", str(raw_id))
    if not m:
        return ""
    return f"H{int(m.group(1))}"


class OSHBLexicon:
    """In-memory index over OpenScriptures HebrewLexicon XML files."""

    def __init__(self, lexicon_dir: Optional[Path] = None):
        self.lexicon_dir = lexicon_dir or (CACHE_DIR / "sources" / "HebrewLexicon")
        self.by_aug: Dict[str, Dict[str, str]] = {}
        self.by_strongs: Dict[str, Dict[str, str]] = {}
        self.by_strongs_all: Dict[str, list[Dict[str, str]]] = {}
        self._loaded = False

    def load(self) -> "OSHBLexicon":
        if self._loaded:
            return self
        if not self.lexicon_dir.exists():
            raise FileNotFoundError(
                f"HebrewLexicon directory not found at {self.lexicon_dir}. "
                "Run: python3 packages/data-pipeline/fetcher.py --key hebrew_lexicon"
            )

        # 1. Load LexicalIndex.xml: li_id -> {lemma, plain, strongs, gloss}
        li_entries: Dict[str, Dict[str, str]] = {}
        by_strongs_aug: Dict[str, str] = {}
        li_path = self.lexicon_dir / "LexicalIndex.xml"
        if li_path.exists():
            tree = ET.parse(li_path)
            for entry in tree.findall(".//hl:entry", NS_MAP):
                eid = entry.attrib.get("id", "").strip()
                if not eid:
                    continue
                w_el = entry.find("hl:w", NS_MAP)
                def_el = entry.find("hl:def", NS_MAP)
                xref_el = entry.find("hl:xref", NS_MAP)
                lemma = "".join(w_el.itertext()).strip() if w_el is not None else ""
                gloss = sanitize_gloss("".join(def_el.itertext())) if def_el is not None else ""
                raw_strong = xref_el.attrib.get("strong", "") if xref_el is not None else ""
                aug_attr = xref_el.attrib.get("aug", "").strip().lower() if xref_el is not None else ""
                strongs = normalize_strongs_id(raw_strong)
                rec = {
                    "lemma": lemma,
                    "plain": strip_hebrew_marks(lemma),
                    "strongs": strongs,
                    "gloss": gloss,
                }
                li_entries[eid] = rec
                if strongs:
                    self.by_strongs_all.setdefault(strongs, []).append(rec)
                    is_primary = (aug_attr == "" or aug_attr == "a")
                    prev_aug = by_strongs_aug.get(strongs)
                    if strongs not in self.by_strongs or (is_primary and prev_aug not in ("", "a")):
                        self.by_strongs[strongs] = rec
                        by_strongs_aug[strongs] = aug_attr

        # 2. Load AugIndex.xml: aug_id -> LexicalIndex entry (normalize whitespace, e.g. '1254 a' -> '1254a')
        aug_path = self.lexicon_dir / "AugIndex.xml"
        if aug_path.exists():
            tree = ET.parse(aug_path)
            for w_el in tree.findall(".//hl:w", NS_MAP):
                aug_key = re.sub(r"\s+", "", w_el.attrib.get("aug", ""))
                li_id = (w_el.text or "").strip()
                if aug_key and li_id in li_entries:
                    rec = li_entries[li_id]
                    if not rec["strongs"]:
                        rec = {**rec, "strongs": normalize_strongs_id(aug_key)}
                    self.by_aug[aug_key] = rec

        # 3. Load HebrewStrong.xml as fallback for any Strong's IDs not in LexicalIndex
        hs_path = self.lexicon_dir / "HebrewStrong.xml"
        if hs_path.exists():
            tree = ET.parse(hs_path)
            for entry in tree.findall(".//hl:entry", NS_MAP):
                eid = entry.attrib.get("id", "").strip()
                strongs = normalize_strongs_id(eid)
                if not strongs:
                    continue
                w_el = entry.find("hl:w", NS_MAP)
                lemma = "".join(w_el.itertext()).strip() if w_el is not None else ""
                meaning_el = entry.find("hl:meaning", NS_MAP)
                gloss = ""
                if meaning_el is not None:
                    defs = [sanitize_gloss("".join(d.itertext())) for d in meaning_el.findall("hl:def", NS_MAP)]
                    defs = [d for d in defs if d]
                    if defs:
                        gloss = ", ".join(defs[:2])
                if strongs not in self.by_strongs:
                    self.by_strongs[strongs] = {
                        "lemma": lemma,
                        "plain": strip_hebrew_marks(lemma),
                        "strongs": strongs,
                        "gloss": gloss,
                    }
                elif not self.by_strongs[strongs].get("gloss") and gloss:
                    self.by_strongs[strongs]["gloss"] = gloss

        self._loaded = True
        return self

    def lookup(self, aug_or_strongs: str) -> Optional[Dict[str, str]]:
        """Look up by augmented Strong's key ('1254 a', '7225'), 'H7225', or bare prefix ('ל')."""
        if not self._loaded:
            self.load()
        key = re.sub(r"\s+", "", aug_or_strongs or "")
        if not key:
            return None
        if key in self.by_aug:
            return self.by_aug[key]
        norm = normalize_strongs_id(key)
        if norm in self.by_strongs:
            return self.by_strongs[norm]
        if key in PREFIX_FALLBACK_GLOSSES:
            return {
                "lemma": key,
                "plain": key,
                "strongs": "",
                "gloss": PREFIX_FALLBACK_GLOSSES[key],
            }
        return None

    def lookup_matching(self, aug_or_strongs: str, preferred_lemma: str) -> Optional[Dict[str, str]]:
        """Look up by Strong's ID, preferring an entry whose consonantal form matches preferred_lemma."""
        if not self._loaded:
            self.load()
        key = re.sub(r"\s+", "", aug_or_strongs or "")
        if key in self.by_aug:
            return self.by_aug[key]
        norm = normalize_strongs_id(key)
        pref_plain = strip_hebrew_marks(preferred_lemma or "")
        if norm and pref_plain and norm in self.by_strongs_all:
            # Prefer the primary (unaugmented / aug='a') entry if its consonantal form matches
            primary = self.by_strongs.get(norm)
            if primary and primary.get("plain") == pref_plain and primary.get("gloss"):
                return primary
            for rec in self.by_strongs_all[norm]:
                if rec.get("plain") == pref_plain and rec.get("gloss"):
                    return rec
            for rec in self.by_strongs_all[norm]:
                if rec.get("plain") == pref_plain:
                    return rec
        return self.lookup(aug_or_strongs)
