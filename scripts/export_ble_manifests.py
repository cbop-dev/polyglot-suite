#!/usr/bin/env python3
"""Phase 4.2.3: Build-Time Manifest Generator for Biblical Lexeme Explorer (BLE).

Exports optimized, lightweight JSON manifests directly from the master SQLite database:
  1. static/data/{lxx, bhs, sblgnt}/lexemes.json (keyed by universal integer lexeme_id)
  2. static/data/{lxx, bhs, sblgnt}/concordance.json (re-keyed to universal integer lexeme_id)
  3. static/data/{lxx, bhs, sblgnt}/sections.json (chapter histogram frequencies re-keyed to lexeme_id)
  4. src/lib/{lxx/lxxLexes6.json, bhs/bhsLexes3.1.json, sblgnt/sblGntLexes.json} (sorted columnar search index)

Eliminates all legacy Text-Fabric node IDs, unifying every component and URL across
PBV and BLE around the master `lexemes.id`.
"""

from __future__ import annotations
import json
import re
import sqlite3
import time
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Dict, Any, List, Set, Tuple, Optional

REPO_ROOT = Path(__file__).resolve().parent.parent

DB_PATH = REPO_ROOT / "packages/data-pipeline/build/polyglot-working.sqlite3"
BLE_DIR = REPO_ROOT / "apps/biblical-lexeme-explorer"
BLE_STATIC_DATA = BLE_DIR / "static/data"
BLE_SRC_LIB = BLE_DIR / "src/lib"

OXIA_TO_TONOS = {
    0x1F70: 0x03AC, 0x1F71: 0x03AC, 0x1F72: 0x03AD, 0x1F73: 0x03AD,
    0x1F74: 0x03AE, 0x1F75: 0x03AE, 0x1F76: 0x03AF, 0x1F77: 0x03AF,
    0x1F78: 0x03CC, 0x1F79: 0x03CC, 0x1F7A: 0x03CD, 0x1F7B: 0x03CD,
    0x1F7C: 0x03CE, 0x1F7D: 0x03CE,
    0x1FBB: 0x0386, 0x1FC9: 0x0388, 0x1FCB: 0x0389,
    0x1FDB: 0x038A, 0x1FEB: 0x038E, 0x1FF9: 0x038C, 0x1FFB: 0x038F,
}

def to_tonos(s: str) -> str:
    return unicodedata.normalize("NFC", s.translate(OXIA_TO_TONOS))

def make_plain_greek(text: str) -> str:
    norm = unicodedata.normalize("NFD", text)
    norm = re.sub(r"[\u0300-\u036f\u0313\u0314\u0342\u0345\u0308']+", "", norm)
    norm = unicodedata.normalize("NFC", norm).replace("ς", "σ")
    return re.sub(r"[.,;·:!?᾽’”“«»\-—\(\)\[\]⟦⟧⟨⟩⟪⟫⸂⸃⸆⸇⸀⸁⸄⸅⸈⸉⸊⸋†‡*0-9\s]+", "", norm)

def make_plain_hebrew(text: str) -> str:
    text = unicodedata.normalize("NFD", text)
    text = re.sub(r"[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]", "", text)
    return unicodedata.normalize("NFC", text).strip()

import subprocess

def load_original_json(file_path: Path) -> Any:
    try:
        rel = file_path.relative_to(REPO_ROOT).as_posix()
        raw = subprocess.check_output(["git", "show", f"HEAD:{rel}"], stderr=subprocess.DEVNULL)
        return json.loads(raw)
    except Exception:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)

def build_node_to_lexeme_map(conn: sqlite3.Connection, corpus_key: str) -> Dict[int, int]:
    """Constructs a complete mapping from legacy dataset node ID to universal lexeme_id."""
    cur = conn.cursor()
    node_to_lid: Dict[int, int] = {}

    if corpus_key == "bhs":
        cur.execute("SELECT id, source_id FROM lexemes WHERE source_id LIKE 'bhs:%'")
        for lid, src in cur.fetchall():
            node_id = int(src.split(":")[1])
            node_to_lid[node_id] = lid
    elif corpus_key == "lxx":
        cur.execute("SELECT id, source_id FROM lexemes WHERE source_id LIKE 'lxx:%'")
        for lid, src in cur.fetchall():
            node_id = int(src.split(":")[1])
            node_to_lid[node_id] = lid
    elif corpus_key == "sblgnt":
        # SBLGNT has both direct source_ids and unified Greek entries
        cur.execute("SELECT id, lemma, lemma_clean, strongs_id, source_id FROM lexemes WHERE language = 'greek'")
        by_tonos = {}
        by_strongs = {}
        by_clean = {}
        by_src = {}
        for lid, lem, clean, strng, src in cur.fetchall():
            if lem not in by_tonos: by_tonos[lem] = lid
            if strng and strng not in by_strongs: by_strongs[strng] = lid
            if clean not in by_clean: by_clean[clean] = lid
            if src: by_src[src] = lid

        sblgnt_data = load_original_json(BLE_STATIC_DATA / "sblgnt/lexemes.json")

        for raw_id, v in sblgnt_data.items():
            nid = int(raw_id)
            lem_t = to_tonos(v["lemma"])
            lem_c = make_plain_greek(v["lemma"]).lower()
            s_raw = str(v.get("strongs", "")).strip()
            s_id = ("G" + s_raw.lstrip("Gg")) if s_raw else ""
            src_key = f"sblgnt:{nid}"

            lid = None
            if src_key in by_src:
                lid = by_src[src_key]
            elif lem_t in by_tonos:
                lid = by_tonos[lem_t]
            elif s_id and s_id in by_strongs:
                lid = by_strongs[s_id]
            elif lem_c in by_clean:
                lid = by_clean[lem_c]

            if lid is not None:
                node_to_lid[nid] = lid
            else:
                raise ValueError(f"Unmapped SBLGNT node ID {nid}: {v['lemma']}")

    return node_to_lid

def export_corpus_manifests(conn: sqlite3.Connection, corpus_key: str, lang_name: str, columnar_path: Path):
    print(f"\n--- Exporting Manifests for {corpus_key.upper()} ({lang_name}) ---")
    t0 = time.time()
    cur = conn.cursor()

    node_to_lid = build_node_to_lexeme_map(conn, corpus_key)
    print(f"  Mapped {len(node_to_lid):,} legacy node IDs to master lexeme_id.")

    # 1. Load existing lexemes.json to preserve beta and pos fields
    lex_file = BLE_STATIC_DATA / corpus_key / "lexemes.json"
    existing_lex = load_original_json(lex_file)

    # 2. Query master SQLite for fresh canonical metadata
    cur.execute("SELECT id, lemma, lemma_clean, strongs_id, pos, gloss FROM lexemes")
    master_info = {r[0]: {"lemma": r[1], "clean": r[2], "strongs": r[3], "pos": r[4], "gloss": r[5]} for r in cur.fetchall()}

    # Query corpus_lemma_stats for occurrence count
    cur.execute("SELECT lexeme_id, total_count FROM corpus_lemma_stats WHERE corpus_id = ?", (corpus_key,))
    corpus_counts = dict(cur.fetchall())

    new_lexemes_dict: Dict[str, Any] = {}
    search_entries: List[Tuple[str, str, int, str]] = []  # (plain, display, lid, gloss)

    for raw_old_id, old_v in existing_lex.items():
        old_id = int(raw_old_id)
        if old_id not in node_to_lid:
            continue
        lid = node_to_lid[old_id]
        m = master_info.get(lid, {})

        display_lemma = m.get("lemma") or old_v.get("lemma")
        # Preserve original BLE plain formatting (which keeps uppercase for proper nouns like 'Ααρων')
        if "plain" in old_v and old_v["plain"]:
            plain_lemma = old_v["plain"]
        elif lang_name == "greek":
            plain_lemma = make_plain_greek(display_lemma)
        else:
            plain_lemma = make_plain_hebrew(display_lemma)

        strongs_val = m.get("strongs") or ""
        gloss_val = m.get("gloss") or old_v.get("gloss") or ""
        total_val = corpus_counts.get(lid, old_v.get("total", 0))
        pos_val = old_v.get("pos", 0)
        beta_val = old_v.get("beta", "")

        new_entry = {
            "id": lid,
            "lemma": display_lemma,
            "gloss": gloss_val,
            "pos": pos_val,
            "total": total_val,
            "beta": beta_val,
            "plain": plain_lemma,
            "strongs": strongs_val,
        }
        new_lexemes_dict[str(lid)] = new_entry
        search_entries.append((plain_lemma, display_lemma, lid, gloss_val))

    # Write new lexemes.json
    with open(lex_file, "w", encoding="utf-8") as f:
        json.dump(new_lexemes_dict, f, ensure_ascii=False)
    print(f"  ✓ Exported {len(new_lexemes_dict):,} entries to {lex_file.relative_to(REPO_ROOT)}")

    # 3. Re-key concordance.json
    conc_file = BLE_STATIC_DATA / corpus_key / "concordance.json"
    if conc_file.exists():
        old_conc = load_original_json(conc_file)

        new_conc: Dict[str, Any] = {}
        for raw_old_id, conc_val in old_conc.items():
            old_id = int(raw_old_id)
            if old_id in node_to_lid:
                new_lid = str(node_to_lid[old_id])
                # If multiple old IDs unified into one lexeme_id (e.g. SBLGNT variants):
                if new_lid in new_conc:
                    # Merge occurrences
                    existing = new_conc[new_lid]
                    existing["total"] += conc_val.get("total", 0)
                    existing["refs"] = list(dict.fromkeys(existing.get("refs", []) + conc_val.get("refs", [])))
                    existing["nodes"] = list(dict.fromkeys(existing.get("nodes", []) + conc_val.get("nodes", [])))
                else:
                    new_conc[new_lid] = conc_val

        with open(conc_file, "w", encoding="utf-8") as f:
            json.dump(new_conc, f, ensure_ascii=False)
        print(f"  ✓ Re-keyed {len(new_conc):,} concordance entries in {conc_file.relative_to(REPO_ROOT)}")

    # 4. Re-key sections.json
    sec_file = BLE_STATIC_DATA / corpus_key / "sections.json"
    if sec_file.exists():
        sections = load_original_json(sec_file)

        for sec_node, s_data in sections.items():
            if "lex" in s_data:
                new_lex = {}
                for raw_old_id, count in s_data["lex"].items():
                    old_id = int(raw_old_id)
                    if old_id in node_to_lid:
                        new_lid = str(node_to_lid[old_id])
                        new_lex[new_lid] = new_lex.get(new_lid, 0) + count
                s_data["lex"] = new_lex

        with open(sec_file, "w", encoding="utf-8") as f:
            json.dump(sections, f, ensure_ascii=False)
        print(f"  ✓ Re-keyed {len(sections):,} section histograms in {sec_file.relative_to(REPO_ROOT)}")

    # 5. Generate Columnar Search Index (e.g. lxxLexes6.json)
    # Sort entries by plain text for fast search
    search_entries.sort(key=lambda x: (x[0].lower(), x[1]))

    lang_field = "hebrew" if lang_name == "hebrew" else "greek"
    columnar_data = {
        lang_field: [e[1] for e in search_entries],
        "plain": [e[0] for e in search_entries],
        "id": [e[2] for e in search_entries],
        "gloss": [e[3] for e in search_entries],
    }

    columnar_path.parent.mkdir(parents=True, exist_ok=True)
    with open(columnar_path, "w", encoding="utf-8") as f:
        json.dump(columnar_data, f, ensure_ascii=False)
    print(f"  ✓ Generated columnar search index at {columnar_path.relative_to(REPO_ROOT)} ({len(search_entries):,} words)")
    print(f"Finished {corpus_key.upper()} in {time.time() - t0:.2f}s.")

# Standard USFM book code -> BLE BHS (book_node_id, display_name, abbrev, book_file_name)
STD_BOOK_TO_BLE_BHS: Dict[str, Tuple[int, str, str, str]] = {
    "GEN": (426591, "Genesis", "Gen", "Genesis"),
    "EXO": (426592, "Exodus", "Exod", "Exodus"),
    "LEV": (426593, "Leviticus", "Lev", "Leviticus"),
    "NUM": (426594, "Numbers", "Num", "Numbers"),
    "DEU": (426595, "Deuteronomy", "Deut", "Deuteronomy"),
    "JOS": (426596, "Joshua", "Josh", "Joshua"),
    "JDG": (426597, "Judges", "Judg", "Judges"),
    "1SA": (426598, "1_Samuel", "1Sam", "1_Samuel"),
    "2SA": (426599, "2_Samuel", "2Sam", "2_Samuel"),
    "1KI": (426600, "1_Kings", "1Kgs", "1_Kings"),
    "2KI": (426601, "2_Kings", "2Kgs", "2_Kings"),
    "ISA": (426602, "Isaiah", "Isa", "Isaiah"),
    "JER": (426603, "Jeremiah", "Jer", "Jeremiah"),
    "EZK": (426604, "Ezekiel", "Ezek", "Ezekiel"),
    "HOS": (426605, "Hosea", "Hos", "Hosea"),
    "JOL": (426606, "Joel", "Joel", "Joel"),
    "AMO": (426607, "Amos", "Amos", "Amos"),
    "OBA": (426608, "Obadiah", "Obad", "Obadiah"),
    "JON": (426609, "Jonah", "Jonah", "Jonah"),
    "MIC": (426610, "Micah", "Mic", "Micah"),
    "NAM": (426611, "Nahum", "Nah", "Nahum"),
    "HAB": (426612, "Habakkuk", "Hab", "Habakkuk"),
    "ZEP": (426613, "Zephaniah", "Zeph", "Zephaniah"),
    "HAG": (426614, "Haggai", "Hag", "Haggai"),
    "ZEC": (426615, "Zechariah", "Zech", "Zechariah"),
    "MAL": (426616, "Malachi", "Mal", "Malachi"),
    "PSA": (426617, "Psalms", "Ps", "Psalms"),
    "JOB": (426618, "Job", "Job", "Job"),
    "PRO": (426619, "Proverbs", "Prov", "Proverbs"),
    "RUT": (426620, "Ruth", "Ruth", "Ruth"),
    "SNG": (426621, "Song_of_Songs", "Cant", "Song_of_Songs"),
    "ECC": (426622, "Ecclesiastes", "Qoh", "Ecclesiastes"),
    "LAM": (426623, "Lamentations", "Lam", "Lamentations"),
    "EST": (426624, "Esther", "Esth", "Esther"),
    "DAN": (426625, "Daniel", "Dan", "Daniel"),
    "EZR": (426626, "Ezra", "Ezra", "Ezra"),
    "NEH": (426627, "Nehemiah", "Neh", "Nehemiah"),
    "1CH": (426628, "1_Chronicles", "1Chr", "1_Chronicles"),
    "2CH": (426629, "2_Chronicles", "2Chr", "2_Chronicles"),
}

HEB_TO_BETA: Dict[str, str] = {
    "א": ">", "ב": "B", "ג": "G", "ד": "D", "ה": "H", "ו": "W", "ז": "Z",
    "ח": "X", "ט": "V", "י": "J", "כ": "K", "ך": "K", "ל": "L", "מ": "M",
    "ם": "M", "נ": "N", "ן": "N", "ס": "S", "ע": "<", "פ": "P", "ף": "P",
    "צ": "Y", "ץ": "Y", "ק": "Q", "ר": "R", "ש": "C", "ת": "T", " ": "_",
}


def hebrew_to_beta(plain: str) -> str:
    return "".join(HEB_TO_BETA.get(ch, ch) for ch in plain)


def morph_to_ble_hebrew_pos(morph: str) -> int:
    """Map Polyglot Open Scriptures Hebrew morph string to BhsVocabDataset.posDict enum (0..13)."""
    if not morph:
        return 0
    # Use the stem segment after '|' if compound morphology (e.g. 'Prep-b | N-fsa')
    stem = morph.split("|")[-1].strip()
    if stem.startswith("V-"):
        return 2
    if stem.startswith("N-p"):
        return 1
    if stem.startswith("N-"):
        return 0
    if stem.startswith("A-"):
        return 3
    if stem.startswith("Adv"):
        return 4
    if stem.startswith("Intj"):
        return 5
    if stem.startswith("Pp"):
        return 6
    if stem.startswith("Prep"):
        return 7
    if stem.startswith(("Pd", "Pr")):
        return 8
    if stem.startswith("Interrog"):
        return 9
    if stem.startswith("Conj"):
        return 10
    if stem.startswith(("DirObjM", "Part")):
        return 11
    if stem.startswith("Pi"):
        return 12
    if stem.startswith("Art"):
        return 13
    return 0


def export_wlc_ble_manifests(conn: sqlite3.Connection, columnar_path: Path):
    """Export all BLE Hebrew manifests under static/data/bhs/ purely from Open Scriptures wlc."""
    print("\n--- Exporting Manifests for WLC/BHS (Open Scriptures Hebrew) ---")
    t0 = time.time()
    cur = conn.cursor()

    out_dir = BLE_STATIC_DATA / "bhs"
    books_out_dir = out_dir / "books"
    out_dir.mkdir(parents=True, exist_ok=True)
    books_out_dir.mkdir(parents=True, exist_ok=True)

    # Load existing books.json chapter node IDs so BLE's book/chapter ID space stays stable
    existing_books_path = out_dir / "books.json"
    existing_books = {}
    if existing_books_path.exists():
        with open(existing_books_path, "r", encoding="utf-8") as f:
            existing_books = json.load(f)

    # Build (book_node_id, chapter_num_str) -> chapter_node_id
    chap_node_lookup: Dict[Tuple[int, str], int] = {}
    for bk_str, bk_val in existing_books.items():
        b_node = int(bk_str)
        for ch_node_str, ch_num_str in bk_val.get("chapters", {}).items():
            chap_node_lookup[(b_node, str(ch_num_str))] = int(ch_node_str)

    # Map wlc lemma_key -> master lexeme metadata
    cur.execute("""
        SELECT ls.lemma_key, ls.lexeme_id, ls.display_lemma, ls.total_count, l.gloss, l.strongs_id
        FROM lemma_stats ls
        JOIN lexemes l ON l.id = ls.lexeme_id
        WHERE ls.corpus_id = 'wlc'
    """)
    wlc_meta: Dict[str, Dict[str, Any]] = {}
    lid_to_meta: Dict[int, Dict[str, Any]] = {}
    for l_key, lid, d_lem, tot, gloss, s_id in cur.fetchall():
        info = {
            "id": int(lid),
            "lemma": d_lem,
            "plain": make_plain_hebrew(d_lem),
            "strongs": s_id or "",
            "gloss": gloss or "",
            "total": int(tot),
            "lemma_key": l_key,
        }
        wlc_meta[l_key] = info
        lid_to_meta[int(lid)] = info

    # Walk all wlc verses once to build verses, books, sections, concordance, and POS votes
    cur.execute("""
        SELECT id, std_book, native_chapter, native_verse, text_content, tokens_json
        FROM text_units
        WHERE corpus_id = 'wlc'
        ORDER BY id ASC
    """)
    verses_json: Dict[str, Any] = {}
    books_nested: Dict[int, Dict[str, Any]] = {}
    books_manifest: Dict[str, Any] = {}
    sections_manifest: Dict[str, Any] = {}

    book_word_counts: Dict[int, int] = defaultdict(int)
    book_lex_counts: Dict[int, Dict[str, int]] = defaultdict(lambda: defaultdict(int))
    chap_word_counts: Dict[int, int] = defaultdict(int)
    chap_lex_counts: Dict[int, Dict[str, int]] = defaultdict(lambda: defaultdict(int))
    book_chap_map: Dict[int, Dict[str, str]] = defaultdict(dict)

    conc_bookcounts: Dict[int, Dict[str, int]] = defaultdict(lambda: defaultdict(int))
    conc_refs: Dict[int, List[str]] = defaultdict(list)
    conc_nodes: Dict[int, List[int]] = defaultdict(list)
    conc_seen: Dict[int, Set[int]] = defaultdict(set)
    pos_votes: Dict[int, Dict[int, int]] = defaultdict(lambda: defaultdict(int))

    next_synthetic_chap_id = 430000

    for v_id, std_book, n_ch, n_v, text_content, tokens_json in cur.fetchall():
        b_info = STD_BOOK_TO_BLE_BHS.get(std_book)
        if not b_info:
            continue
        b_node, b_name, b_abbrev, b_file = b_info
        ch_str = str(n_ch)
        v_str = str(n_v)
        section_label = f"{b_abbrev} {ch_str}:{v_str}"

        chap_node = chap_node_lookup.get((b_node, ch_str))
        if chap_node is None:
            chap_node = next_synthetic_chap_id
            next_synthetic_chap_id += 1
            chap_node_lookup[(b_node, ch_str)] = chap_node

        book_chap_map[b_node][str(chap_node)] = ch_str

        verse_obj = {"id": int(v_id), "section": section_label, "text": text_content}
        verses_json[str(v_id)] = verse_obj

        if b_node not in books_nested:
            books_nested[b_node] = {"book": b_file, "abbrev": b_abbrev, "chapters": {}}
        books_nested[b_node]["chapters"].setdefault(ch_str, {})[v_str] = verse_obj

        if tokens_json:
            toks = json.loads(tokens_json)
            for tok in toks:
                if isinstance(tok, list):
                    # [word, normalized, strongs, morph, lemma, gloss, trailer]
                    raw_strongs = tok[2] if len(tok) > 2 else ""
                    morph = tok[3] if len(tok) > 3 else ""
                    lemma = tok[4] if len(tok) > 4 else ""
                else:
                    raw_strongs = tok.get("strongs", "")
                    morph = tok.get("morph", "")
                    lemma = tok.get("lemma", "")

                lk = raw_strongs.strip() if raw_strongs else make_plain_hebrew(lemma)
                info = wlc_meta.get(lk)
                if not info:
                    continue
                lid = info["id"]
                lid_str = str(lid)

                book_word_counts[b_node] += 1
                chap_word_counts[chap_node] += 1
                book_lex_counts[b_node][lid_str] += 1
                chap_lex_counts[chap_node][lid_str] += 1
                conc_bookcounts[lid][str(b_node)] += 1

                if int(v_id) not in conc_seen[lid]:
                    conc_seen[lid].add(int(v_id))
                    conc_refs[lid].append(section_label)
                    conc_nodes[lid].append(int(v_id))

                pos_enum = morph_to_ble_hebrew_pos(morph)
                pos_votes[lid][pos_enum] += 1

    # Assemble books.json & sections.json
    for b_node, b_name, b_abbrev, _b_file in STD_BOOK_TO_BLE_BHS.values():
        chaps = book_chap_map.get(b_node, {})
        ordered_chaps = dict(sorted(chaps.items(), key=lambda kv: int(kv[1])))
        books_manifest[str(b_node)] = {
            "name": b_name,
            "abbrev": b_abbrev,
            "node": b_node,
            "words": book_word_counts.get(b_node, 0),
            "chapters": ordered_chaps,
        }
        sections_manifest[str(b_node)] = {
            "words": book_word_counts.get(b_node, 0),
            "lex": dict(book_lex_counts.get(b_node, {})),
        }
        for ch_node_str in ordered_chaps.keys():
            ch_node = int(ch_node_str)
            sections_manifest[ch_node_str] = {
                "words": chap_word_counts.get(ch_node, 0),
                "lex": dict(chap_lex_counts.get(ch_node, {})),
            }

    # Assemble lexemes.json, concordance.json, and columnar search index
    new_lexemes_dict: Dict[str, Any] = {}
    new_conc_dict: Dict[str, Any] = {}
    search_entries: List[Tuple[str, str, int, str]] = []

    for lid in sorted(lid_to_meta.keys()):
        info = lid_to_meta[lid]
        votes = pos_votes.get(lid, {})
        best_pos = max(votes.items(), key=lambda kv: kv[1])[0] if votes else 0
        plain_lemma = info["plain"]
        beta_val = hebrew_to_beta(plain_lemma)

        new_lexemes_dict[str(lid)] = {
            "id": lid,
            "lemma": info["lemma"],
            "gloss": info["gloss"],
            "pos": best_pos,
            "total": info["total"],
            "beta": beta_val,
            "plain": plain_lemma,
            "strongs": info["strongs"],
        }
        new_conc_dict[str(lid)] = {
            "total": info["total"],
            "bookcounts": dict(conc_bookcounts.get(lid, {})),
            "refs": conc_refs.get(lid, []),
            "nodes": conc_nodes.get(lid, []),
        }
        search_entries.append((plain_lemma, info["lemma"], lid, info["gloss"]))

    # Write outputs
    with open(out_dir / "lexemes.json", "w", encoding="utf-8") as f:
        json.dump(new_lexemes_dict, f, ensure_ascii=False)
    with open(out_dir / "concordance.json", "w", encoding="utf-8") as f:
        json.dump(new_conc_dict, f, ensure_ascii=False)
    with open(out_dir / "books.json", "w", encoding="utf-8") as f:
        json.dump(books_manifest, f, ensure_ascii=False)
    with open(out_dir / "sections.json", "w", encoding="utf-8") as f:
        json.dump(sections_manifest, f, ensure_ascii=False)
    with open(out_dir / "verses.json", "w", encoding="utf-8") as f:
        json.dump(verses_json, f, ensure_ascii=False)

    for b_node, b_payload in books_nested.items():
        with open(books_out_dir / f"{b_payload['abbrev']}.json", "w", encoding="utf-8") as f:
            json.dump(b_payload, f, ensure_ascii=False)

    search_entries.sort(key=lambda x: (x[0].lower(), x[1]))
    columnar_data = {
        "hebrew": [e[1] for e in search_entries],
        "plain": [e[0] for e in search_entries],
        "id": [e[2] for e in search_entries],
        "gloss": [e[3] for e in search_entries],
    }
    columnar_path.parent.mkdir(parents=True, exist_ok=True)
    with open(columnar_path, "w", encoding="utf-8") as f:
        json.dump(columnar_data, f, ensure_ascii=False)

    total_words = sum(book_word_counts.values())
    print(f"  ✓ Exported {len(new_lexemes_dict):,} lexemes, {len(verses_json):,} verses, {len(books_nested)} books ({total_words:,} words)")
    print(f"  ✓ Generated columnar search index at {columnar_path.relative_to(REPO_ROOT)}")
    print(f"Finished WLC/BHS in {time.time() - t0:.2f}s.")


def main():
    t_start = time.time()
    print("==================================================")
    print("Phase 4.2.3: Build-Time Manifest Generator")
    print(f"Master Database: {DB_PATH}")
    print("==================================================")

    if not DB_PATH.exists():
        raise FileNotFoundError(f"Database not found at {DB_PATH}")

    conn = sqlite3.connect(DB_PATH)

    # 1. BHS / WLC (Hebrew — Open Scriptures morphhb)
    export_wlc_ble_manifests(
        conn=conn,
        columnar_path=BLE_SRC_LIB / "bhs/bhsLexes3.1.json"
    )

    # 2. LXX (Greek)
    export_corpus_manifests(
        conn=conn,
        corpus_key="lxx",
        lang_name="greek",
        columnar_path=BLE_SRC_LIB / "lxx/lxxLexes6.json"
    )

    # 3. SBLGNT (Greek)
    export_corpus_manifests(
        conn=conn,
        corpus_key="sblgnt",
        lang_name="greek",
        columnar_path=BLE_SRC_LIB / "sblgnt/sblGntLexes.json"
    )

    conn.close()
    elapsed = time.time() - t_start
    print("\n==================================================")
    print(f"All BLE manifests exported successfully in {elapsed:.2f}s!")
    print("==================================================")

if __name__ == "__main__":
    main()
