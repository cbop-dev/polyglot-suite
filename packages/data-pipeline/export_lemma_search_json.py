#!/usr/bin/env python3
"""Export compact lemma search index JSON files for WLC, OpenGNT, Swete LXX, and Peshitta.

Produces:
  apps/polyglot-bible-reader/static/data/lemmas/wlc.json
  apps/polyglot-bible-reader/static/data/lemmas/ognt.json
  apps/polyglot-bible-reader/static/data/lemmas/swete_lxx.json
  apps/polyglot-bible-reader/static/data/lemmas/peshitta.json
Format:
  [[strongs_or_key, lemma, total_count, gloss?], ...]
Sorted by total_count descending. The optional 4th element (English gloss) is
omitted when empty so corpora without glosses (e.g. Peshitta) stay compact.
"""

from __future__ import annotations
import json
import sqlite3
from pathlib import Path
from typing import Optional

try:
    from .config import APP_ROOT, BUILD_DIR
except (ImportError, ValueError):
    from config import APP_ROOT, BUILD_DIR

DEFAULT_OUT_DIR = APP_ROOT / "static" / "data" / "lemmas"
CORPORA = ["wlc", "ognt", "sblgnt", "swete_lxx", "peshitta"]


def export_lemma_indexes(conn: sqlite3.Connection, output_dir: Optional[Path] = None) -> None:
    out_dir = output_dir or DEFAULT_OUT_DIR
    out_dir.mkdir(parents=True, exist_ok=True)
    cur = conn.cursor()

    print("\n=== Exporting Compact Lemma Search Indexes ===")
    for corpus_id in CORPORA:
        cur.execute(
            """
            SELECT
                ls.lemma_key,
                ls.display_lemma,
                ls.total_count,
                COALESCE(
                    NULLIF(TRIM(l.gloss), ''),
                    (
                        SELECT TRIM(le.gloss)
                        FROM lexicon_entries le
                        WHERE (
                            (ls.lexeme_id IS NOT NULL AND le.lexeme_id = ls.lexeme_id)
                            OR (le.strongs_id != '' AND le.strongs_id = ls.lemma_key)
                        )
                        AND le.gloss IS NOT NULL AND TRIM(le.gloss) != ''
                        LIMIT 1
                    ),
                    ''
                ) AS gloss
            FROM lemma_stats ls
            LEFT JOIN lexemes l ON l.id = ls.lexeme_id
            WHERE ls.corpus_id = ?
            ORDER BY ls.total_count DESC
            """,
            (corpus_id,),
        )
        rows = cur.fetchall()
        data = [
            [r[0], r[1], r[2], r[3]] if r[3] else [r[0], r[1], r[2]]
            for r in rows
        ]

        out_file = out_dir / f"{corpus_id}.json"
        with open(out_file, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

        size_kb = out_file.stat().st_size / 1024
        print(f"  -> Wrote {len(data):,} lemmas to {out_file} ({size_kb:.1f} KB)")


def main():
    db_candidates = [
        BUILD_DIR / "polyglot-working.sqlite3",
        APP_ROOT / "polyglot-working.sqlite3",
        Path.cwd() / "polyglot-working.sqlite3",
    ]
    db_path = next((p for p in db_candidates if p.exists()), None)
    if not db_path:
        print("Notice: No SQLite database found to export lemma indexes from. Skipping.")
        return

    conn = sqlite3.connect(db_path)
    try:
        export_lemma_indexes(conn)
    finally:
        conn.close()


if __name__ == "__main__":
    main()
