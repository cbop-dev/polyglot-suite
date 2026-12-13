import json
import sqlite3
from pathlib import Path
import sys

DATA_PIPELINE_DIR = Path(__file__).resolve().parent.parent
if str(DATA_PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(DATA_PIPELINE_DIR))

from export_lemma_search_json import export_lemma_indexes


def _create_fixture_db() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE lexemes (
            id INTEGER PRIMARY KEY,
            language TEXT,
            lemma TEXT,
            strongs_id TEXT,
            gloss TEXT
        );
        CREATE TABLE lexicon_entries (
            id INTEGER PRIMARY KEY,
            lexeme_id INTEGER,
            strongs_id TEXT,
            dictionary TEXT,
            gloss TEXT
        );
        CREATE TABLE lemma_stats (
            corpus_id TEXT,
            lemma_key TEXT,
            display_lemma TEXT,
            total_count INTEGER,
            lexeme_id INTEGER
        );

        INSERT INTO lexemes (id, language, lemma, strongs_id, gloss) VALUES
            (1, 'hebrew', 'יהוה', 'H3068', 'Jehovah'),
            (2, 'greek', 'λόγος', 'G3056', ''),
            (3, 'syriac', 'ܡܢ', '', '');

        INSERT INTO lexicon_entries (id, lexeme_id, strongs_id, dictionary, gloss) VALUES
            (1, 2, 'G3056', 'lsj', 'word; speech');

        INSERT INTO lemma_stats (corpus_id, lemma_key, display_lemma, total_count, lexeme_id) VALUES
            ('wlc', 'H3068', 'יהוה', 6521, 1),
            ('ognt', 'G3056', 'λόγος', 330, 2),
            ('ognt', 'G9999', 'ἄγνωστος', 1, NULL),
            ('peshitta', 'ܡܢ', 'ܡܢ', 12474, 3);
        """
    )
    return conn


def test_export_lemma_indexes_includes_gloss_with_fallback_and_omits_empty(tmp_path: Path):
    conn = _create_fixture_db()
    try:
        export_lemma_indexes(conn, output_dir=tmp_path)
    finally:
        conn.close()

    wlc = json.loads((tmp_path / "wlc.json").read_text(encoding="utf-8"))
    assert wlc == [["H3068", "יהוה", 6521, "Jehovah"]]

    ognt = json.loads((tmp_path / "ognt.json").read_text(encoding="utf-8"))
    assert ognt == [
        ["G3056", "λόγος", 330, "word; speech"],
        ["G9999", "ἄγνωστος", 1],
    ]

    peshitta = json.loads((tmp_path / "peshitta.json").read_text(encoding="utf-8"))
    assert peshitta == [["ܡܢ", "ܡܢ", 12474]]
