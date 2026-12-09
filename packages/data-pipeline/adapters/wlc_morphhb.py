"""Polyglot Bible Reader - OpenScriptures Hebrew Bible (WLC / morphhb) Adapter.

Ingests the Westminster Leningrad Codex (Public Domain) with OpenScriptures
Hebrew Morphology and augmented Strong's numbers (CC BY 4.0) from
packages/data-pipeline/cache/sources/morphhb/wlc/*.xml, enriched with
HebrewLexicon (CC BY 4.0) headwords and short English glosses.
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Dict, Iterator, List, Optional, Tuple

from .base import BaseAdapter, VerseUnit, WordToken
from .oshb_lexicon import OSHBLexicon, normalize_strongs_id, strip_hebrew_marks
from ..config import BOOK_ALIASES, CACHE_DIR
from ..tvtms import TVTMSResolver, load_tvtms

OSIS_NS = "http://www.bibletechnologies.net/2003/OSIS/namespace"
NS_MAP = {"osis": OSIS_NS}

OSHB_BOOK_MAP: Dict[str, str] = {
    "Gen": "GEN",
    "Exod": "EXO",
    "Lev": "LEV",
    "Num": "NUM",
    "Deut": "DEU",
    "Josh": "JOS",
    "Judg": "JDG",
    "Ruth": "RUT",
    "1Sam": "1SA",
    "2Sam": "2SA",
    "1Kgs": "1KI",
    "2Kgs": "2KI",
    "1Chr": "1CH",
    "2Chr": "2CH",
    "Ezra": "EZR",
    "Neh": "NEH",
    "Esth": "EST",
    "Job": "JOB",
    "Ps": "PSA",
    "Prov": "PRO",
    "Eccl": "ECC",
    "Song": "SNG",
    "Isa": "ISA",
    "Jer": "JER",
    "Lam": "LAM",
    "Ezek": "EZK",
    "Dan": "DAN",
    "Hos": "HOS",
    "Joel": "JOL",
    "Amos": "AMO",
    "Obad": "OBA",
    "Jonah": "JON",
    "Mic": "MIC",
    "Nah": "NAM",
    "Hab": "HAB",
    "Zeph": "ZEP",
    "Hag": "HAG",
    "Zech": "ZEC",
    "Mal": "MAL",
}

_PREFIX_STRONGS: Dict[str, str] = {
    "b": "H9003",
    "c": "H9000",
    "d": "H9009",
    "i": "H9008",
    "k": "H9004",
    "l": "H9005",
    "m": "H4480",
    "s": "H7945",
}


def _map_prefix_segment(morph_seg: str, lemma_seg: str) -> str:
    """Map an OSHB prefix morpheme code (e.g. R, Rd, C, Td, Ti, Tr) to Polyglot prefix tag."""
    lem = lemma_seg.strip()
    if morph_seg == "R":
        if lem in ("b", "k", "l", "m"):
            return f"Prep-{lem}"
        return "Prep"
    if morph_seg == "Rd":
        if lem in ("b", "k", "l", "m"):
            return f"Prep-{lem}, Art"
        return "Prep, Art"
    if morph_seg == "C":
        return "Conj-w" if lem == "c" else "Conj"
    if morph_seg == "Td":
        return "Art"
    if morph_seg == "Ti":
        return "Interrog"
    if morph_seg == "Tr":
        return "Rel"
    if morph_seg == "To":
        return "DirObjM"
    if morph_seg == "Tj":
        return "Intj"
    return morph_seg


def _map_stem_segment(seg: str, stem_lemma: str) -> str:
    """Map an OSHB main stem morphology code to Polyglot Hebrew stem syntax."""
    if not seg:
        return ""
    pos = seg[0]

    # Verbs: V<stem><conj>[<person><gender><number>]
    if pos == "V":
        rest = seg[1:]
        # Map OSHB stem letters to Polyglot HEB_STEM_MAP where they differ
        # OSHB Aramaic/Hebrew stems mostly align: q, N->n, p, P, h, H, t, o, O, r, m, M, k, K
        if len(rest) >= 1 and rest[0] == "N":
            rest = "n" + rest[1:]
        return f"V-{rest}"

    # Nouns: N<type><gender><number><state> -> N-<gender><number><state>
    if pos == "N":
        if seg == "Np":
            return "N-p"
        rest = seg[2:] if len(seg) > 2 else ""
        return f"N-{rest}" if rest else "N-"

    # Adjectives: A<type><gender><number><state> -> A-<gender><number><state>
    if pos == "A":
        rest = seg[2:] if len(seg) > 2 else ""
        return f"A-{rest}" if rest else "A-"

    # Pronouns: Pp, Pd, Pr, Pi
    if pos == "P" and len(seg) >= 2:
        sub = seg[1]
        rest = seg[2:]
        if sub == "p":
            return f"Pp-{rest}" if rest else "Pp"
        if sub == "d":
            return f"Pd-{rest}" if rest else "Pd"
        if sub == "r":
            return f"Pr-{rest}" if rest else "Pr"
        if sub == "i":
            return f"Pi-{rest}" if rest else "Pi"
        return seg

    if seg == "To" or (pos == "T" and seg == "To" and stem_lemma == "853"):
        return "DirObjM"
    if seg == "Td":
        return "Art"
    if seg == "Ti":
        return "Interrog"
    if seg == "Tr":
        return "Rel"
    if seg.startswith("R"):
        return "Prep"
    if seg.startswith("C"):
        return "Conj"
    if seg.startswith("D"):
        return "Adv"
    if seg == "Tj":
        return "Intj"
    if pos == "T":
        return "Part"
    if pos == "S":
        return f"Suff-{seg[1:]}"
    return seg


def oshb_morph_to_polyglot(morph_attr: str, lemma_attr: str) -> Tuple[str, str]:
    """Convert OSHB morph & lemma attributes into (polyglot_morph, stem_lemma_key).

    Examples:
        ('HR/Ncfsa', 'b/7225')      -> ('Prep-b | N-fsa', '7225')
        ('HRd/Ncmpa', 'k/8144')     -> ('Prep-k, Art | N-mpa', '8144')
        ('HVqp3ms', '1254 a')       -> ('V-qp3ms', '1254 a')
        ('HC/Td/Ncbsa', 'c/d/776')  -> ('Conj-w, Art | N-bsa', '776')
    """
    m_raw = (morph_attr or "").strip()
    l_raw = (lemma_attr or "").strip()

    l_parts = [p.strip() for p in l_raw.split("/") if p.strip()]
    stem_lemma = l_parts[-1] if l_parts else ""

    if not m_raw:
        return "", stem_lemma

    # Strip leading language code ('H' = Hebrew, 'A' = Aramaic)
    body = m_raw[1:] if m_raw[0] in ("H", "A") and len(m_raw) > 1 else m_raw
    m_parts = [p.strip() for p in body.split("/") if p.strip()]
    if not m_parts:
        return "", stem_lemma

    # Separate trailing pronominal suffix if present (e.g. Sp3ms) so stem stays clean
    suffix_seg = ""
    if len(m_parts) > 1 and m_parts[-1].startswith("S"):
        suffix_seg = m_parts.pop()

    # Align lemma parts with morph parts (prefixes come first)
    if len(m_parts) == 1:
        stem_code = _map_stem_segment(m_parts[0], stem_lemma)
        if suffix_seg:
            stem_code = f"{stem_code} ({suffix_seg})" if stem_code else suffix_seg
        return stem_code, stem_lemma

    prefix_morphs = m_parts[:-1]
    stem_morph = m_parts[-1]

    # Match prefix lemma letters from the left
    prefix_codes: List[str] = []
    for idx, pm in enumerate(prefix_morphs):
        pl = l_parts[idx] if idx < len(l_parts) else ""
        prefix_codes.append(_map_prefix_segment(pm, pl))

    stem_code = _map_stem_segment(stem_morph, stem_lemma)
    if suffix_seg:
        # Keep stem_code clean for decodeHebrewStemCode; suffix info stays in raw if needed
        pass

    if prefix_codes:
        return f"{', '.join(prefix_codes)} | {stem_code}", stem_lemma
    return stem_code, stem_lemma


class WLCMorphHBAdapter(BaseAdapter):
    corpus_id = "wlc-morphhb"
    version = "WLC-OSHB"
    short_title = "WLC (Open Scriptures)"
    title = "Westminster Leningrad Codex (Open Scriptures morphhb)"
    language = "hbo"
    direction = "rtl"
    category = "bible"
    default_scheme = "MT"

    def __init__(
        self,
        morphhb_dir: Optional[Path] = None,
        lexicon: Optional[OSHBLexicon] = None,
        tvtms: Optional[TVTMSResolver] = None,
    ):
        self.morphhb_dir = morphhb_dir or (CACHE_DIR / "sources" / "morphhb" / "wlc")
        self.lexicon = lexicon or OSHBLexicon().load()
        self.tvtms = tvtms or load_tvtms()

    def iter_verses(self) -> Iterator[VerseUnit]:
        if not self.morphhb_dir.exists():
            raise FileNotFoundError(
                f"morphhb WLC directory not found at {self.morphhb_dir}. "
                "Run: python3 packages/data-pipeline/fetcher.py --key morphhb"
            )

        xml_files = sorted(self.morphhb_dir.glob("*.xml"))
        print(f"Reading OpenScriptures morphhb WLC XML from: {self.morphhb_dir}")
        total_verses = 0

        for xfile in xml_files:
            b_abbrev = xfile.stem
            std_book = OSHB_BOOK_MAP.get(b_abbrev) or BOOK_ALIASES.get(b_abbrev.lower())
            if not std_book:
                continue

            tree = ET.parse(xfile)
            root = tree.getroot()

            for verse_el in root.findall(".//osis:verse", NS_MAP):
                osis_id = verse_el.attrib.get("osisID", "")
                parts = osis_id.split(".")
                if len(parts) < 3:
                    continue
                try:
                    native_ch = int(parts[1])
                    native_v = int(parts[2])
                except ValueError:
                    continue

                tokens: List[WordToken] = []
                text_parts: List[str] = []

                for child in verse_el:
                    tag = child.tag.split("}")[-1]
                    if tag == "note":
                        # Skip editorial/textual notes and variant wrappers
                        continue

                    if tag == "w":
                        raw_surface = "".join(child.itertext()).strip()
                        surface = raw_surface.replace("/", "")
                        if not surface:
                            continue

                        morph_attr = child.attrib.get("morph", "")
                        lemma_attr = child.attrib.get("lemma", "")
                        poly_morph, stem_key = oshb_morph_to_polyglot(morph_attr, lemma_attr)

                        lex_entry = self.lexicon.lookup(stem_key)
                        if lex_entry:
                            lemma_str = lex_entry["lemma"] or strip_hebrew_marks(surface)
                            norm_str = lex_entry["plain"] or strip_hebrew_marks(surface)
                            strongs_str = lex_entry["strongs"] or normalize_strongs_id(stem_key)
                            gloss_str = lex_entry["gloss"]
                        else:
                            lemma_str = strip_hebrew_marks(surface)
                            norm_str = lemma_str
                            strongs_str = normalize_strongs_id(stem_key) or _PREFIX_STRONGS.get(stem_key, "")
                            gloss_str = ""

                        # Space before previous word unless previous item was a maqqef
                        if text_parts and not text_parts[-1].endswith("־"):
                            text_parts.append(" ")
                        text_parts.append(surface)

                        tokens.append(
                            WordToken(
                                word=surface,
                                normalized=norm_str,
                                lemma=lemma_str,
                                morph=poly_morph,
                                strongs=strongs_str,
                                gloss=gloss_str,
                                trailer=" ",
                            )
                        )

                    elif tag == "seg":
                        seg_type = child.attrib.get("type", "")
                        seg_text = (child.text or "").strip()
                        if not seg_text:
                            continue

                        if seg_type == "x-maqqef":
                            text_parts.append(seg_text)
                            if tokens:
                                tokens[-1].trailer = seg_text
                        elif seg_type == "x-sof-pasuq":
                            text_parts.append(seg_text)
                            if tokens:
                                tokens[-1].trailer = seg_text
                        elif seg_type == "x-paseq":
                            text_parts.append(seg_text)
                            if tokens:
                                tokens[-1].trailer = f"{seg_text} "
                        elif seg_type in ("x-pe", "x-samekh"):
                            if text_parts:
                                text_parts.append(" ")
                            text_parts.append(seg_text)
                            if tokens:
                                prev_t = tokens[-1].trailer or ""
                                tokens[-1].trailer = f"{prev_t} {seg_text}".strip()
                        else:
                            # x-large, x-small, x-suspended, x-reversednun
                            if text_parts and not text_parts[-1].endswith("־"):
                                text_parts.append(" ")
                            text_parts.append(seg_text)

                verse_text = "".join(text_parts).strip()
                if not verse_text:
                    continue

                std_ref = self.tvtms.resolve_to_standard("HEBREW", std_book, native_ch, native_v)

                yield VerseUnit(
                    corpus_id=self.corpus_id,
                    std_book=std_ref.book,
                    std_chapter=std_ref.chapter,
                    std_verse=std_ref.verse,
                    std_subverse=std_ref.subverse,
                    native_book=b_abbrev,
                    native_chapter=native_ch,
                    native_verse=native_v,
                    native_citation=f"{b_abbrev} {native_ch}:{native_v}",
                    text=verse_text,
                    tokens=tokens,
                )
                total_verses += 1

        print(f"WLCMorphHBAdapter: Finished reading {total_verses:,} verses across {len(xml_files)} books.")
