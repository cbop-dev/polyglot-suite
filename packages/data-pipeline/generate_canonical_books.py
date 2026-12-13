#!/usr/bin/env python3
"""Polyglot Bible Reader - Canonical Book Definitions Generator.

Auto-generates `src/lib/config/canonicalBooks.generated.ts` directly from
the SQLite `canonical_books` table and `pipeline/config.py` metadata.
Guarantees 100% parity between the SQLite database and the TypeScript client.
"""

from __future__ import annotations
import json
import sqlite3
import sys
from pathlib import Path

# Paths
PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

MONOREPO_ROOT = PIPELINE_DIR.parent.parent
APP_ROOT = MONOREPO_ROOT / "apps" / "polyglot-bible-reader"
REPO_ROOT = APP_ROOT
DB_PATH = PIPELINE_DIR / "build" / "polyglot-working.sqlite3"
if not DB_PATH.exists():
    DB_PATH = APP_ROOT / "pipeline" / "build" / "polyglot-working.sqlite3"
TARGET_TS = APP_ROOT / "src" / "lib" / "config" / "canonicalBooks.generated.ts"
TARGET_PKG_TS = MONOREPO_ROOT / "packages" / "bible" / "src" / "canonicalBooks.generated.ts"
TARGET_CORP_TS = APP_ROOT / "src" / "lib" / "config" / "corpora.generated.ts"
TARGET_PKG_CORP_TS = MONOREPO_ROOT / "packages" / "bible" / "src" / "corpora.generated.ts"

# Standard UI Abbreviations for all 90 canonical books
STANDARD_ABBREVS = {
    "GEN": "Gen", "EXO": "Exod", "LEV": "Lev", "NUM": "Num", "DEU": "Deut",
    "JOS": "Josh", "JDG": "Judg", "RUT": "Ruth",
    "1SA": "1Sam", "2SA": "2Sam", "1KI": "1Kgs", "2KI": "2Kgs",
    "1CH": "1Chr", "2CH": "2Chr", "EZR": "Ezra", "NEH": "Neh",
    "EST": "Esth", "JOB": "Job", "PSA": "Ps", "PRO": "Prov",
    "ECC": "Eccl", "SNG": "Song", "ISA": "Isa", "JER": "Jer",
    "LAM": "Lam", "EZK": "Ezek", "DAN": "Dan", "HOS": "Hos",
    "JOL": "Joel", "AMO": "Amos", "OBA": "Obad", "JON": "Jonah",
    "MIC": "Mic", "NAM": "Nah", "HAB": "Hab", "ZEP": "Zeph",
    "HAG": "Hag", "ZEC": "Zech", "MAL": "Mal",
    # Apocrypha / Deuterocanon
    "TOB": "Tob", "JDT": "Jdt", "ESG": "AddEsth", "WIS": "Wis",
    "SIR": "Sir", "BAR": "Bar", "LJE": "EpJer", "S3Y": "PrAzar",
    "SUS": "Sus", "BEL": "Bel", "1MA": "1Mac", "2MA": "2Mac",
    "3MA": "3Mac", "4MA": "4Mac", "1ES": "1Esdr", "2ES": "2Esdr",
    "MAN": "PrMan", "PS2": "Ps151", "ODA": "Od", "PSS": "PsSol",
    "DAG": "DanOG", "SUG": "SusOG", "BLG": "BelOG", "LAO": "Lao",
    "1EN": "1En", "2BA": "2Bar", "EBA": "EpBarA", "EBB": "EpBarB", "PSB": "Ps151B",
    # NT
    "MAT": "Matt", "MRK": "Mark", "LUK": "Luke", "JHN": "John",
    "ACT": "Acts", "ROM": "Rom", "1CO": "1_Cor", "2CO": "2_Cor",
    "GAL": "Gal", "EPH": "Eph", "PHP": "Phil", "COL": "Col",
    "1TH": "1_Thess", "2TH": "2_Thess", "1TI": "1_Tim", "2TI": "2_Tim",
    "TIT": "Titus", "PHM": "Phlm", "HEB": "Heb", "JAS": "Jas",
    "1PE": "1_Pet", "2PE": "2_Pet", "1JN": "1_John", "2JN": "2_John",
    "3JN": "3_John", "JUD": "Jude", "REV": "Rev"
}

# Version-specific preferred display abbreviations
VERSION_BOOKS = {
    "ECC": {
        "WLC": "Qoh", "BHS": "Qoh", "LXX": "Qoh", "KJV": "Eccl", "WEB": "Eccl", "Vulgate": "Eccl", "Brenton": "Eccl"
    },
    "SNG": {
        "WLC": "Cant", "BHS": "Cant", "LXX": "Cant", "KJV": "Song", "WEB": "Song", "Vulgate": "Song", "Brenton": "Song"
    },
    "TOB": {
        "LXX": "TobBA", "KJV": "Tob", "WEB": "Tob", "Vulgate": "Tob", "Brenton": "TobBA"
    },
    "ESG": {
        "LXX": "Esth", "KJV": "AddEsth", "WEB": "AddEsth", "Brenton": "AddEsth"
    },
    "SUS": {
        "LXX": "SusTh", "KJV": "Sus", "WEB": "Sus", "Brenton": "SusTh"
    },
    "SUG": {
        "LXX": "SusOG", "Brenton": "SusOG"
    },
    "BEL": {
        "LXX": "BelTh", "KJV": "Bel", "WEB": "Bel", "Brenton": "BelTh"
    },
    "BLG": {
        "LXX": "BelOG", "Brenton": "BelOG"
    },
    "DAN": {
        "LXX": "DanTh", "KJV": "Dan", "WEB": "Dan", "Brenton": "DanTh"
    },
    "DAG": {
        "LXX": "DanOG", "Brenton": "DanOG"
    },
    "1MA": {
        "LXX": "1Mac", "KJV": "1Mac", "WEB": "1Mac", "Vulgate": "1Mac", "Brenton": "1Mac"
    },
    "2MA": {
        "LXX": "2Mac", "KJV": "2Mac", "WEB": "2Mac", "Vulgate": "2Mac", "Brenton": "2Mac"
    },
    "3MA": {
        "LXX": "3Mac", "Brenton": "3Mac"
    },
    "4MA": {
        "LXX": "4Mac", "Brenton": "4Mac"
    },
    "EZR": {
        "LXX": "2Esdr",
    },
    "NEH": {
        "LXX": "2Esdr",
    },
}

# Dual-recension books: Old Greek hub code -> Theodotion/standard hub code.
# Used by dbClient to align single-recension corpora (stored under the standard code)
# alongside Swete LXX Old Greek (stored under DAG/SUG/BLG).
RECENSION_PAIRS = {
    "DAG": "DAN",
    "SUG": "SUS",
    "BLG": "BEL",
}

# Slugs mapping
SLUG_OVERRIDES = {
    "SNG": "song-of-solomon",
    "ESG": "esther-greek",
    "DAG": "daniel-old-greek",
    "SUG": "susanna-old-greek",
    "BLG": "bel-and-the-dragon-old-greek",
    "LAO": "laodiceans",
    "PS2": "psalm-151",
    "PSS": "psalms-of-solomon",
    "1ES": "1-esdras",
    "2ES": "2-esdras",
    "1MA": "1-maccabees",
    "2MA": "2-maccabees",
    "3MA": "3-maccabees",
    "4MA": "4-maccabees",
    "1SA": "1-samuel",
    "2SA": "2-samuel",
    "1KI": "1-kings",
    "2KI": "2-kings",
    "1CH": "1-chronicles",
    "2CH": "2-chronicles",
    "1CO": "1-corinthians",
    "2CO": "2-corinthians",
    "1TH": "1-thessalonians",
    "2TH": "2-thessalonians",
    "1TI": "1-timothy",
    "2TI": "2-timothy",
    "1PE": "1-peter",
    "2PE": "2-peter",
    "1JN": "1-john",
    "2JN": "2-john",
    "3JN": "3-john",
}


def get_extra_aliases(code: str, name_en: str) -> list[str]:
    """Generates rich academic and typing aliases for a canonical book."""
    aliases: set[str] = set()

    # Import BOOK_ALIASES from config
    try:
        from .config import BOOK_ALIASES
    except Exception:
        try:
            from config import BOOK_ALIASES
        except Exception:
            BOOK_ALIASES = {}
    for alias, target in BOOK_ALIASES.items():
        if target == code:
            aliases.add(alias)

    # Add common variants
    if code == "1SA":
        aliases.update(["1Kgdms", "1 Kingdoms", "I Kingdoms", "1_Sam", "1Sam"])
    elif code == "2SA":
        aliases.update(["2Kgdms", "2 Kingdoms", "II Kingdoms", "2_Sam", "2Sam"])
    elif code == "1KI":
        aliases.update(["3Kgdms", "3 Kingdoms", "III Kingdoms", "1_Kgs", "1Kgs"])
    elif code == "2KI":
        aliases.update(["4Kgdms", "4 Kingdoms", "IV Kingdoms", "2_Kgs", "2Kgs"])
    elif code == "1CH":
        aliases.update(["1_Chr", "1 Chron", "I Chronicles", "I Chron"])
    elif code == "2CH":
        aliases.update(["2_Chr", "2 Chron", "II Chronicles", "II Chron"])
    elif code == "EZR":
        aliases.update(["1 Ezra", "1Esdr (Vulgate)", "I Esdras"])
    elif code == "NEH":
        aliases.update(["2 Ezra", "2Esdr (Vulgate)", "II Esdras"])
    elif code == "PSA":
        aliases.update(["Psa", "Psalmi", "Psalm"])
    elif code == "ECC":
        aliases.update(["Qoh", "Qoheleth", "Ecclesiastes"])
    elif code == "SNG":
        aliases.update(["Cant", "Canticles", "Song of Songs", "Song of Solomon"])
    elif code == "DAN":
        aliases.update(["DanTh", "Daniel (Theodotion)"])
    elif code == "DAG":
        aliases.update(["DanOG", "Daniel (Old Greek)", "Greek Daniel"])
    elif code == "SUS":
        aliases.update(["SusTh", "Susanna (Theodotion)"])
    elif code == "SUG":
        aliases.update(["SusOG", "Susanna (Old Greek)"])
    elif code == "BEL":
        aliases.update(["BelTh", "Bel and the Dragon (Theodotion)"])
    elif code == "BLG":
        aliases.update(["BelOG", "Bel and the Dragon (Old Greek)"])
    elif code == "TOB":
        aliases.update(["TobBA", "TobS", "Tobit (BA)", "Tobit (Sinaiticus)"])
    elif code == "SIR":
        aliases.update(["Ecclesiasticus", "Sir"])
    elif code == "1ES":
        aliases.update(["1 Esdras", "1Esd", "1 Esdr", "Greek Ezra", "3 Ezra", "EsdrA"])
    elif code == "2ES":
        aliases.update(["2 Esdras", "2Esd", "2 Esdr", "4 Ezra", "EsdrB", "Ezra-Nehemiah (Greek)"])
    elif code == "1MA":
        aliases.update(["1Mac", "1Macc", "1 Macc", "1 Maccabees", "I Maccabees"])
    elif code == "2MA":
        aliases.update(["2Mac", "2Macc", "2 Macc", "2 Maccabees", "II Maccabees"])
    elif code == "3MA":
        aliases.update(["3Mac", "3Macc", "3 Macc", "3 Maccabees", "III Maccabees"])
    elif code == "4MA":
        aliases.update(["4Mac", "4Macc", "4 Macc", "4 Maccabees", "IV Maccabees"])
    elif code == "PSS":
        aliases.update(["PssSol", "Pss. Sol.", "Psalms of Solomon"])
    elif code == "LAO":
        aliases.update(["Laodiceans", "Epistle to Laodiceans"])

    return sorted(aliases)


def generate_typescript():
    if not DB_PATH.exists():
        print(f"Error: Database not found at {DB_PATH}. Run pipeline build first.")
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
        SELECT code, order_index, testament, name_english, name_hebrew, name_greek, name_latin, total_chapters
        FROM canonical_books
        ORDER BY order_index, code
    """)
    rows = cur.fetchall()

    cur.execute("""
        SELECT id, version
        FROM corpora
        WHERE category = 'bible'
        ORDER BY id
    """)
    corpus_to_version = dict(cur.fetchall())
    if not corpus_to_version:
        corpus_to_version = {
            "wlc": "WLC",
            "swete_lxx": "LXX",
            "ognt": "OpenGNT",
            "sblgnt": "SBLGNT",
            "kjv": "KJV",
            "vulgate": "Vulgate",
            "webbe": "WEB",
            "brenton-lxx": "Brenton",
            "peshitta": "Peshitta",
        }

    try:
        from .config import VERSION_CANONICAL_ORDERS
    except Exception:
        try:
            from config import VERSION_CANONICAL_ORDERS
        except Exception:
            VERSION_CANONICAL_ORDERS = {}

    version_available_books = {}
    version_canonical_codes = {}
    for cid, ver in corpus_to_version.items():
        cur.execute("""
            SELECT tu.std_book, cb.order_index
            FROM text_units tu
            JOIN canonical_books cb ON tu.std_book = cb.code
            WHERE tu.corpus_id = ?
            GROUP BY tu.std_book, cb.order_index
            ORDER BY cb.order_index
        """, (cid,))
        rows_ver = cur.fetchall()
        db_book_codes = set(r[0] for r in rows_ver)

        # 1. Determine canonical sequence of USFM codes for this version
        custom_seq = VERSION_CANONICAL_ORDERS.get(ver, [])
        if custom_seq:
            if len(db_book_codes) < len(custom_seq):
                ordered_codes = list(custom_seq)
            else:
                ordered_codes = [c for c in custom_seq if c in db_book_codes]
                # Append any books in db not explicitly in custom_seq
                for std_code, _ in rows_ver:
                    if std_code not in ordered_codes:
                        ordered_codes.append(std_code)
        else:
            ordered_codes = [std_code for std_code, _ in rows_ver]

        version_canonical_codes[ver] = ordered_codes

        # 2. Build UI abbreviation list matching this authentic sequence
        books_for_ver = []
        for std_code in ordered_codes:
            if ver == "LXX" and std_code == "TOB":
                if "TobBA" not in books_for_ver:
                    books_for_ver.append("TobBA")
                if "TobS" not in books_for_ver:
                    books_for_ver.append("TobS")
                continue
            if ver == "LXX" and std_code in ("EZR", "NEH"):
                if "2Esdr" not in books_for_ver:
                    books_for_ver.append("2Esdr")
                continue

            abbrev = VERSION_BOOKS.get(std_code, {}).get(ver, STANDARD_ABBREVS.get(std_code, std_code))
            if abbrev not in books_for_ver:
                books_for_ver.append(abbrev)

        version_available_books[ver] = books_for_ver

    # 3. Detect version-specific chapter deviations from text_units
    canonical_chapters = {r[0]: r[7] for r in rows}
    cur.execute("""
        SELECT corpus_id, std_book, std_chapter
        FROM text_units
        GROUP BY corpus_id, std_book, std_chapter
        ORDER BY corpus_id, std_book, std_chapter
    """)
    tu_ch_rows = cur.fetchall()

    version_book_chapters = {}
    for cid, std_book, ch in tu_ch_rows:
        ver = corpus_to_version.get(cid)
        if not ver:
            continue
        if ver not in version_book_chapters:
            version_book_chapters[ver] = {}
        if std_book not in version_book_chapters[ver]:
            version_book_chapters[ver][std_book] = []
        version_book_chapters[ver][std_book].append(ch)

    version_chapter_overrides = {}
    for ver, b_map in version_book_chapters.items():
        for std_code, ch_list in b_map.items():
            tot = canonical_chapters.get(std_code, 0)
            default_ch_list = list(range(1, tot + 1))
            if ch_list != default_ch_list:
                if ver not in version_chapter_overrides:
                    version_chapter_overrides[ver] = {}
                version_chapter_overrides[ver][std_code] = ch_list

    # 4. Extract authentic DB native_book strings per (corpus_id, std_book)
    cur.execute("""
        SELECT DISTINCT corpus_id, std_book, native_book
        FROM text_units
        WHERE native_book IS NOT NULL AND native_book != ''
        ORDER BY corpus_id, std_book, native_book
    """)
    db_native_books = {}
    for cid, std_book, nat_book in cur.fetchall():
        if cid not in db_native_books:
            db_native_books[cid] = {}
        if std_book not in db_native_books[cid]:
            db_native_books[cid][std_book] = []
        if nat_book not in db_native_books[cid][std_book]:
            db_native_books[cid][std_book].append(nat_book)

    # Ensure LXX Sirach includes Chapter 0 (prologue) through 51
    if "LXX" not in version_chapter_overrides:
        version_chapter_overrides["LXX"] = {}
    if "SIR" not in version_chapter_overrides["LXX"]:
        version_chapter_overrides["LXX"]["SIR"] = list(range(0, 52))

    if len(rows) == 0:
        print("Error: No books found in canonical_books table!")
        sys.exit(1)

    print(f"Generating TypeScript canonical book definitions for {len(rows)} books...")

    books_data = []
    for code, order_index, testament, name_en, name_he, name_el, name_la, total_chapters in rows:
        slug = SLUG_OVERRIDES.get(code, name_en.lower().replace(" ", "-").replace("(", "").replace(")", ""))
        std_abbrev = STANDARD_ABBREVS.get(code, code)
        testament_clean = testament.lower()
        if testament_clean == "ap":
            testament_clean = "apocrypha"

        default_chapters = list(range(1, total_chapters + 1))
        item = {
            "code": code,
            "slug": slug,
            "order": order_index,
            "standardAbbrev": std_abbrev,
            "title": name_en,
            "testament": testament_clean,
            "totalChapters": total_chapters,
            "chapters": default_chapters,
        }

        if name_he:
            item["nameHebrew"] = name_he
        if name_el:
            item["nameGreek"] = name_el
        if name_la:
            item["nameLatin"] = name_la

        if code in VERSION_BOOKS:
            item["versionBooks"] = VERSION_BOOKS[code]

        extra = get_extra_aliases(code, name_en)
        if extra:
            item["extraAliases"] = extra

        books_data.append(item)

    # Render TS file
    ts_lines = [
        "/**",
        " * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY.",
        " * Generated from SQLite canonical_books table via pipeline/generate_canonical_books.py.",
        f" * Total Canonical Books: {len(books_data)}",
        " */",
        "",
        "export interface CanonicalBook {",
        "	code: string; // Standard 3-letter USFM code (Primary Key)",
        "	slug: string; // Kebab-case URL and slug identifier",
        "	order: number; // Canonical sort order",
        "	standardAbbrev: string; // Preferred UI abbreviation",
        "	title: string; // Full English title",
        "	testament: 'ot' | 'nt' | 'apocrypha';",
        "	totalChapters: number;",
        "	chapters: number[];",
        "	nameHebrew?: string;",
        "	nameGreek?: string;",
        "	nameLatin?: string;",
        "	versionBooks?: Partial<Record<string, string>>;",
        "	extraAliases?: string[];",
        "}",
        "",
        "export const CANONICAL_BOOK_DEFINITIONS: CanonicalBook[] = " + json.dumps(books_data, indent=2) + ";",
        "",
        "export const VERSION_AVAILABLE_BOOKS: Record<string, string[]> = " + json.dumps(version_available_books, indent=2) + ";",
        "",
        "export const VERSION_CANONICAL_CODES: Record<string, string[]> = " + json.dumps(version_canonical_codes, indent=2) + ";",
        "",
        "export const VERSION_CHAPTER_OVERRIDES: Record<string, Partial<Record<string, number[]>>> = " + json.dumps(version_chapter_overrides, indent=2) + ";",
        "",
        "export const RECENSION_PAIRS: Record<string, string> = " + json.dumps(RECENSION_PAIRS, indent=2) + ";",
        "",
        "export const DB_NATIVE_BOOKS: Record<string, Partial<Record<string, string[]>>> = " + json.dumps(db_native_books, indent=2) + ";",
        "",
        "/**",
        " * Normalizes any string to a clean alphanumeric key for fast lookup.",
        " */",
        "export function cleanKey(str?: string | null): string {",
        "	if (!str) return '';",
        "	return str.trim().toLowerCase().replace(/[\\s\\-_.]+/g, '');",
        "}",
        "",
        "const CODE_TO_CANONICAL = new Map<string, CanonicalBook>();",
        "const NORM_TO_CANONICAL = new Map<string, CanonicalBook>();",
        "const VERSION_CODE_INDEX = new Map<string, Map<string, number>>();",
        "const VERSION_ABBREV_INDEX = new Map<string, Map<string, number>>();",
        "",
        "function initIndices() {",
        "	for (const book of CANONICAL_BOOK_DEFINITIONS) {",
        "		CODE_TO_CANONICAL.set(book.code, book);",
        "		NORM_TO_CANONICAL.set(cleanKey(book.code), book);",
        "		NORM_TO_CANONICAL.set(cleanKey(book.slug), book);",
        "		NORM_TO_CANONICAL.set(cleanKey(book.standardAbbrev), book);",
        "		NORM_TO_CANONICAL.set(cleanKey(book.title), book);",
        "",
        "		if (book.extraAliases) {",
        "			for (const alias of book.extraAliases) {",
        "				const c = cleanKey(alias);",
        "				if (!NORM_TO_CANONICAL.has(c)) {",
        "					NORM_TO_CANONICAL.set(c, book);",
        "				}",
        "			}",
        "		}",
        "",
        "		if (book.versionBooks) {",
        "			for (const vb of Object.values(book.versionBooks)) {",
        "				if (vb) {",
        "					const c = cleanKey(vb);",
        "					if (!NORM_TO_CANONICAL.has(c)) {",
        "						NORM_TO_CANONICAL.set(c, book);",
        "					}",
        "				}",
        "			}",
        "		}",
        "	}",
        "",
        "	for (const [ver, codes] of Object.entries(VERSION_CANONICAL_CODES)) {",
        "		const cMap = new Map<string, number>();",
        "		codes.forEach((code, idx) => cMap.set(code, idx + 1));",
        "		VERSION_CODE_INDEX.set(ver.toLowerCase(), cMap);",
        "	}",
        "",
        "	for (const [ver, abbrevs] of Object.entries(VERSION_AVAILABLE_BOOKS)) {",
        "		const aMap = new Map<string, number>();",
        "		abbrevs.forEach((abbrev, idx) => {",
        "			aMap.set(cleanKey(abbrev), idx + 1);",
        "		});",
        "		VERSION_ABBREV_INDEX.set(ver.toLowerCase(), aMap);",
        "	}",
        "}",
        "",
        "initIndices();",
        "",
        "/**",
        " * Resolves any book identifier, title, synonym, or abbreviation to its Canonical Book Definition.",
        " */",
        "export function normalizeBookName(input?: string | null): CanonicalBook | null {",
        "	if (!input) return null;",
        "	const c = cleanKey(input);",
        "	return NORM_TO_CANONICAL.get(c) || null;",
        "}",
        "",
        "/**",
        " * Resolves any book identifier to its 3-letter USFM code.",
        " */",
        "export function resolveBookCode(input?: string | null, version?: string): string {",
        "	if (!input) return '';",
        "	const trimmed = input.trim();",
        "	const upper = trimmed.toUpperCase();",
        "	if (trimmed.length === 3 && trimmed === upper && CODE_TO_CANONICAL.has(upper)) {",
        "		return upper;",
        "	}",
        "	const clean = cleanKey(input);",
        "",
        "	// Dual recensions in LXX",
        "	if (version === 'LXX') {",
        "		if (clean === 'sus') return 'SUG';",
        "		if (clean === 'susth') return 'SUS';",
        "		if (clean === 'dan') return 'DAG';",
        "		if (clean === 'danth') return 'DAN';",
        "		if (clean === 'bel') return 'BLG';",
        "		if (clean === 'belth') return 'BEL';",
        "	}",
        "",
        "	const book = NORM_TO_CANONICAL.get(clean);",
        "	if (book) return book.code;",
        "	if (upper.length === 3) return upper;",
        "	return '';",
        "}",
        "",
        "/**",
        " * Returns the canonical sort index (1-based) for a book, honoring version-specific canonical sequence.",
        " * Falls back to the master Protestant/Catholic/Orthodox canonical order if no version is provided.",
        " */",
        "export function getBookCanonicalIndex(bookIdentifier?: string | null, version?: string | null): number {",
        "	if (!bookIdentifier) return 999;",
        "	const clean = cleanKey(bookIdentifier);",
        "	const canon = NORM_TO_CANONICAL.get(clean);",
        "	const code = canon?.code || resolveBookCode(bookIdentifier, version || undefined) || clean.toUpperCase();",
        "",
        "	if (version) {",
        "		const vKey = version.trim().toLowerCase();",
        "		const aMap = VERSION_ABBREV_INDEX.get(vKey);",
        "		if (aMap && aMap.has(clean)) return aMap.get(clean)!;",
        "		const cMap = VERSION_CODE_INDEX.get(vKey);",
        "		if (cMap && cMap.has(code)) return cMap.get(code)!;",
        "	}",
        "",
        "	if (canon) return canon.order;",
        "	return 999;",
        "}",
        "",
        "/**",
        " * Resolves any book identifier to its canonical DB slug.",
        " */",
        "export function getCanonicalSlug(input?: string | null): string | null {",
        "	return normalizeBookName(input)?.slug || null;",
        "}",
        "",
        "/**",
        " * Get canonical book by exact 3-letter USFM code.",
        " */",
        "export function getCanonicalBook(code?: string | null): CanonicalBook | null {",
        "	if (!code) return null;",
        "	return CODE_TO_CANONICAL.get(code.trim().toUpperCase()) || null;",
        "}",
        "",
        "/**",
        " * Resolves the available chapter numbers for a given book and version.",
        " * Checks version-specific overrides first (e.g. Sirach 0..51 in LXX, 2Esdr 1..23),",
        " * then falls back to canonical book definition chapters (1..N).",
        " */",
        "export function getCanonicalBookChapters(version?: string, bookIdentifier?: string): number[] {",
        "	if (!bookIdentifier) return [1];",
        "	const code = resolveBookCode(bookIdentifier, version) || cleanKey(bookIdentifier).toUpperCase();",
        "	if (version && VERSION_CHAPTER_OVERRIDES[version]?.[code]) {",
        "		return VERSION_CHAPTER_OVERRIDES[version]![code]!;",
        "	}",
        "	const canon = getCanonicalBook(code) || normalizeBookName(bookIdentifier);",
        "	if (canon?.chapters && canon.chapters.length > 0) {",
        "		return canon.chapters;",
        "	}",
        "	if (canon?.totalChapters) {",
        "		return Array.from({ length: canon.totalChapters }, (_, i) => i + 1);",
        "	}",
        "	return [1];",
        "}",
        ""
    ]

    TARGET_TS.parent.mkdir(parents=True, exist_ok=True)
    TARGET_TS.write_text("\n".join(ts_lines), encoding="utf-8")
    print(f"Successfully generated: {TARGET_TS}")
    if TARGET_PKG_TS.parent.exists():
        TARGET_PKG_TS.write_text("\n".join(ts_lines), encoding="utf-8")
        print(f"Successfully synced: {TARGET_PKG_TS}")

    # Generate corpora.generated.ts directly from the SQLite corpora table
    generate_corpora_definitions(conn)

    # Generate corpusBookStats.ts sorted in canonical order
    generate_corpus_book_stats(conn, version_canonical_codes, corpus_to_version)
    conn.close()


def generate_corpora_definitions(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='corpora'")
    if not cur.fetchone():
        print("Notice: corpora table not found, skipping corpora.generated.ts generation.")
        return

    cols = [r[1] for r in cur.execute("PRAGMA table_info(corpora)").fetchall()]
    has_enriched_cols = "version" in cols and "language_name" in cols
    has_short_title = "short_title" in cols

    if has_enriched_cols and has_short_title:
        cur.execute("""
            SELECT id, version, short_title, title, language, language_name, direction, category, testament, default_scheme,
                   has_tokens, has_audio, primary_dictionary, aliases, search_names, license, attribution
            FROM corpora
            ORDER BY id
        """)
        rows = cur.fetchall()
    elif has_enriched_cols:
        cur.execute("""
            SELECT id, version, title, language, language_name, direction, category, testament, default_scheme,
                   has_tokens, has_audio, primary_dictionary, aliases, search_names, license, attribution
            FROM corpora
            ORDER BY id
        """)
        rows = cur.fetchall()
    else:
        cur.execute("""
            SELECT id, title, language, direction, category, default_scheme, has_tokens, has_audio, license, attribution
            FROM corpora
            ORDER BY id
        """)
        rows = cur.fetchall()

    if not rows:
        return

    canonical_ids = [r[0] for r in rows]
    corpora_metadata = {}
    version_to_corpus = {}
    corpus_to_version = {}

    for r in rows:
        if has_enriched_cols:
            if has_short_title:
                (cid, ver, short_title, title, lang, lang_name, direction, cat, testament,
                 scheme, has_tok, has_aud, prim_dict, aliases_str, search_names_json, lic, attr) = r
            else:
                (cid, ver, title, lang, lang_name, direction, cat, testament,
                 scheme, has_tok, has_aud, prim_dict, aliases_str, search_names_json, lic, attr) = r
                short_title = ver
            
            aliases_list = [a.strip() for a in (aliases_str or "").split(",") if a.strip()]
            try:
                search_names_list = json.loads(search_names_json) if search_names_json else []
            except Exception:
                search_names_list = []

            corpora_metadata[cid] = {
                "id": cid,
                "version": ver,
                "shortTitle": short_title or ver,
                "title": title,
                "language": lang,
                "languageName": lang_name,
                "direction": direction,
                "category": cat,
                "testament": testament,
                "defaultScheme": scheme,
                "hasTokens": bool(has_tok),
                "hasAudio": bool(has_aud),
                "primaryDictionary": prim_dict,
                "aliases": aliases_list,
                "searchNames": search_names_list,
                "license": lic,
                "attribution": attr,
            }
            corpus_to_version[cid] = ver
            version_to_corpus[ver] = cid
            version_to_corpus[ver.lower()] = cid
            version_to_corpus[cid] = cid
            version_to_corpus[cid.lower()] = cid
            for a in aliases_list:
                version_to_corpus[a] = cid
                version_to_corpus[a.lower()] = cid
        else:
            cid, title, lang, direction, cat, scheme, has_tok, has_aud, lic, attr = r
            corpora_metadata[cid] = {
                "id": cid,
                "version": cid.upper(),
                "title": title,
                "language": lang,
                "languageName": lang,
                "direction": direction,
                "category": cat,
                "testament": "both",
                "defaultScheme": scheme,
                "hasTokens": bool(has_tok),
                "hasAudio": bool(has_aud),
                "primaryDictionary": None,
                "aliases": [],
                "searchNames": [],
                "license": lic,
                "attribution": attr,
            }

    # Static fallback aliases if table didn't supply them
    fallback_aliases = {
        "bhs": "wlc", "BHS": "wlc", "wlc": "wlc", "WLC": "wlc",
        "lxx": "swete_lxx", "LXX": "swete_lxx", "swete_lxx": "swete_lxx", "swete-lxx": "swete_lxx",
        "ognt": "ognt", "OGNT": "ognt", "opengnt": "ognt", "OpenGNT": "ognt",
        "sblgnt": "sblgnt", "SBLGNT": "sblgnt", "sbl": "sblgnt",
        "peshitta": "peshitta", "Peshitta": "peshitta", "syc": "peshitta",
        "kjv": "kjv", "KJV": "kjv", "av": "kjv", "AV": "kjv",
        "vulgate": "vulgate", "Vulgate": "vulgate", "vulgate-clementine": "vulgate",
        "webbe": "webbe", "web": "webbe", "WEB": "webbe",
        "brenton-lxx": "brenton-lxx", "brenton": "brenton-lxx", "Brenton": "brenton-lxx",
        "douay": "douay", "Douay": "douay", "douay-rheims": "douay", "dra": "douay", "DRA": "douay",
        "luther1912": "luther1912", "luther": "luther1912", "Luther1912": "luther1912",
        "vamvas": "vamvas", "Vamvas": "vamvas", "grevamvas": "vamvas",
        "bdb": "bdb", "BDB": "bdb", "lsj": "lsj", "LSJ": "lsj",
    }
    for k, v in fallback_aliases.items():
        if k not in version_to_corpus:
            version_to_corpus[k] = v

    work_id_to_corpus = {
        1: "vulgate",
        2: "wlc",
        5: "kjv",
        6: "webbe",
        7: "brenton-lxx",
        8: "peshitta",
        9: "douay",
        10: "luther1912",
        11: "vamvas",
        24: "swete_lxx",
        40: "ognt",
        41: "sblgnt",
        100: "bdb",
        101: "lsj",
    }

    corpus_to_work_id = {v: k for k, v in work_id_to_corpus.items()}

    # Compute VERSION_GROUPS dynamically by languageName for Bibles
    lang_order = ["Hebrew", "Greek", "Latin", "Syriac", "English", "German", "Modern Greek"]
    groups_dict = {}
    for cid, meta in corpora_metadata.items():
        if meta.get("category") == "bible":
            lname = meta.get("languageName") or "Other"
            groups_dict.setdefault(lname, []).append(meta.get("version"))

    version_groups = []
    for l in lang_order:
        if l in groups_dict:
            version_groups.append({"language": l, "versions": sorted(groups_dict.pop(l))})
    for l in sorted(groups_dict.keys()):
        version_groups.append({"language": l, "versions": sorted(groups_dict[l])})

    lines = [
        "/**",
        " * Canonical Corpus Definitions and Mappings.",
        " * Auto-generated from SQLite `corpora` table via pipeline/generate_canonical_books.py.",
        " * DO NOT EDIT MANUALLY.",
        " */",
        "",
        "export type TextDirection = 'ltr' | 'rtl';",
        "",
        "export interface CorpusMetadata {",
        "	id: CorpusId;",
        "	version: string;",
        "	shortTitle: string;",
        "	title: string;",
        "	language: string;",
        "	languageName: string;",
        "	direction: TextDirection;",
        "	category: 'bible' | 'lexicon' | string;",
        "	testament: 'ot' | 'nt' | 'both';",
        "	defaultScheme: string;",
        "	hasTokens: boolean;",
        "	hasAudio: boolean;",
        "	primaryDictionary: 'lsj' | 'bdb' | 'sedra' | string | null;",
        "	aliases: string[];",
        "	searchNames: string[];",
        "	license: string | null;",
        "	attribution: string | null;",
        "}",
        "",
        f"export const CANONICAL_CORPORA = {json.dumps(canonical_ids, indent=2)} as const;",
        "",
        "export type CorpusId = (typeof CANONICAL_CORPORA)[number];",
        "",
        f"export const CORPORA_METADATA: Record<CorpusId, CorpusMetadata> = {json.dumps(corpora_metadata, indent=2)};",
        "",
        "/**",
        " * Mapping of UI version names, abbreviations, and aliases to canonical database CorpusId.",
        " */",
        f"export const VERSION_TO_CORPUS_ID: Record<string, CorpusId> = {json.dumps(version_to_corpus, indent=2)};",
        "",
        "/**",
        " * Primary UI display label for each corpus.",
        " */",
        f"export const CORPUS_ID_TO_VERSION: Record<CorpusId, string> = {json.dumps(corpus_to_version, indent=2)};",
        "",
        "/**",
        " * Legacy numeric workId mapping for backward compatibility.",
        " */",
        f"export const WORK_ID_TO_CORPUS_ID: Record<number, CorpusId> = {json.dumps(work_id_to_corpus, indent=2)};",
        "",
        f"export const CORPUS_ID_TO_WORK_ID: Record<CorpusId, number> = {json.dumps(corpus_to_work_id, indent=2)};",
        "",
        "/**",
        " * Dynamic version groups arranged by language for UI menus.",
        " */",
        f"export const VERSION_GROUPS: {{ language: string; versions: string[] }}[] = {json.dumps(version_groups, indent=2)};",
        "",
        "/**",
        " * List of all active Bible versions.",
        " */",
        "export const ALL_BIBLE_VERSIONS: string[] = VERSION_GROUPS.flatMap((g) => g.versions);",
        "",
        "/**",
        " * Resolves any version abbreviation, alias, corpus ID, or legacy work_id into a canonical CorpusId.",
        " */",
        "export function resolveCorpusId(input: string | number | null | undefined, fallback: CorpusId = 'wlc'): CorpusId {",
        "	if (input === null || input === undefined) return fallback;",
        "	if (typeof input === 'number') {",
        "		return WORK_ID_TO_CORPUS_ID[input] || fallback;",
        "	}",
        "	const clean = String(input).trim();",
        "	if (!clean) return fallback;",
        "	if (VERSION_TO_CORPUS_ID[clean]) return VERSION_TO_CORPUS_ID[clean];",
        "	const lower = clean.toLowerCase();",
        "	if (VERSION_TO_CORPUS_ID[lower]) return VERSION_TO_CORPUS_ID[lower];",
        "	const match = CANONICAL_CORPORA.find((c) => c.toLowerCase() === lower);",
        "	if (match) return match;",
        "	return fallback;",
        "}",
        "",
        "/**",
        " * Universal resolver returning full CorpusMetadata for any acronym, slug, alias, or legacy workId.",
        " */",
        "export function resolveCorpus(input: string | number | null | undefined): CorpusMetadata | undefined {",
        "	if (input === null || input === undefined) return undefined;",
        "	if (typeof input === 'number') {",
        "		const cid = WORK_ID_TO_CORPUS_ID[input];",
        "		return cid ? CORPORA_METADATA[cid] : undefined;",
        "	}",
        "	const clean = String(input).trim();",
        "	if (!clean) return undefined;",
        "	const cid = VERSION_TO_CORPUS_ID[clean] || VERSION_TO_CORPUS_ID[clean.toLowerCase()];",
        "	if (cid && CORPORA_METADATA[cid]) return CORPORA_METADATA[cid];",
        "	const lower = clean.toLowerCase();",
        "	const match = CANONICAL_CORPORA.find((c) => c.toLowerCase() === lower);",
        "	if (match && CORPORA_METADATA[match]) return CORPORA_METADATA[match];",
        "	return undefined;",
        "}",
        ""
    ]

    TARGET_CORP_TS.parent.mkdir(parents=True, exist_ok=True)
    TARGET_CORP_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"Successfully generated: {TARGET_CORP_TS}")
    if TARGET_PKG_CORP_TS.parent.exists():
        TARGET_PKG_CORP_TS.write_text("\n".join(lines), encoding="utf-8")
        print(f"Successfully synced: {TARGET_PKG_CORP_TS}")


def generate_corpus_book_stats(conn: sqlite3.Connection, version_canonical_codes: dict, corpus_to_version: dict):
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='corpus_book_stats'")
    if not cur.fetchone():
        print("Notice: corpus_book_stats table not found, skipping corpusBookStats.ts generation.")
        return

    cur.execute("SELECT corpus_id, book_code, total_words, total_verses FROM corpus_book_stats")
    rows = cur.fetchall()
    if not rows:
        return

    cur.execute("SELECT corpus_id, SUM(total_words) FROM corpus_book_stats GROUP BY corpus_id")
    corpus_totals = dict(cur.fetchall())

    # Map raw rows: corpus_id -> book_code -> {words, verses}
    raw_stats = {}
    for cid, b_code, w, v in rows:
        if cid not in raw_stats:
            raw_stats[cid] = {}
        raw_stats[cid][b_code] = {"words": w, "verses": v}

    # Sort books for each corpus according to authentic canonical order
    sorted_corpus_stats = {}
    for cid in sorted(raw_stats.keys()):
        ver = corpus_to_version.get(cid, cid.upper())
        canonical_codes = version_canonical_codes.get(ver, [])
        code_order = {c: i for i, c in enumerate(canonical_codes)}

        books_dict = raw_stats[cid]
        sorted_books = sorted(
            books_dict.items(),
            key=lambda x: (code_order.get(x[0], 999), x[0])
        )
        sorted_corpus_stats[cid] = {b: stats for b, stats in sorted_books}

    target_stats_ts = REPO_ROOT / "src" / "lib" / "config" / "corpusBookStats.ts"
    stats_lines = [
        "/**",
        " * Pre-computed word and verse totals by biblical book and corpus.",
        " * Serves as an instant in-memory lookup and static/offline fallback.",
        " * AUTO-GENERATED - books are ordered in authentic canonical sequence.",
        " */",
        "",
        "import { resolveCorpusId, type CorpusId } from './corpora.generated';",
        "",
        "export interface BookWordStat {",
        "	words: number;",
        "	verses: number;",
        "}",
        "",
        "export const CORPUS_TOTAL_WORDS: Record<string, number> = " + json.dumps(corpus_totals, indent=2) + ";",
        "",
        "export const CORPUS_BOOK_STATS: Record<string, Record<string, BookWordStat>> = " + json.dumps(sorted_corpus_stats, indent=2) + ";",
        "",
        "export function getStaticCorpusTotalWords(corpusId: string | number): number {",
        "	const c = resolveCorpusId(corpusId);",
        "	return CORPUS_TOTAL_WORDS[c] || 0;",
        "}",
        "",
        "export function getStaticBookWordStats(corpusId: string | number, bookCode: string): BookWordStat | null {",
        "	const c = resolveCorpusId(corpusId);",
        "	const b = (bookCode || '').toUpperCase();",
        "	return CORPUS_BOOK_STATS[c]?.[b] || null;",
        "}",
        ""
    ]
    target_stats_ts.write_text("\n".join(stats_lines), encoding="utf-8")
    print(f"Successfully generated canonically ordered: {target_stats_ts}")


if __name__ == "__main__":
    generate_typescript()
