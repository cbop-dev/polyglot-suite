"""Unit tests for Stage 1: OSHBLexicon gloss enrichment & promoted WLCAdapter."""

from __future__ import annotations

import sys
import types
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
PIPELINE_DIR = REPO_ROOT / "packages" / "data-pipeline"

if "data_pipeline" not in sys.modules:
    pkg = types.ModuleType("data_pipeline")
    pkg.__path__ = [str(PIPELINE_DIR)]
    sys.modules["data_pipeline"] = pkg

from data_pipeline.adapters.oshb_lexicon import (  # noqa: E402
    OSHBLexicon,
    PREFIX_FALLBACK_GLOSSES,
    sanitize_gloss,
)
from data_pipeline.adapters.wlc import WLCAdapter, oshb_morph_to_polyglot  # noqa: E402


def test_sanitize_gloss_strips_editorial_fragments():
    assert sanitize_gloss("Joseph. Compare") == "Joseph"
    assert sanitize_gloss("Sirah. See also") == "Sirah"
    assert sanitize_gloss("word. Cf.") == "word"
    assert sanitize_gloss("  mark   of the accusative. ") == "mark of the accusative"
    assert sanitize_gloss("") == ""


def test_oshb_lexicon_key_lookups_and_prefixes():
    lex = OSHBLexicon().load()
    assert lex.lookup("1254")["gloss"] == "shape"
    assert lex.lookup("H5921")["gloss"] == "above"
    assert lex.lookup("H2088")["gloss"] == "this"
    assert lex.lookup("H3212")["gloss"] == "go"
    assert lex.lookup("H3130")["gloss"] == "Joseph"
    assert lex.lookup_matching("H1254", "בָּרָא")["gloss"] == "shape"
    assert lex.lookup_matching("H6965", "קוּם")["gloss"] == "arise"
    assert lex.lookup_matching("H518", "אִם")["gloss"] == "if"
    assert lex.lookup_matching("H7704", "שָׂדֶה")["lemma"] == "שָׂדֶה"

    for ch, expected in PREFIX_FALLBACK_GLOSSES.items():
        rec = lex.lookup(ch)
        assert rec is not None, f"Missing fallback for prefix {ch}"
        assert rec["gloss"] == expected


def test_oshb_morph_to_polyglot_compound_tags():
    assert oshb_morph_to_polyglot("HR/Ncfsa", "b/7225") == ("Prep-b | N-fsa", "7225")
    assert oshb_morph_to_polyglot("HVqp3ms", "1254 a") == ("V-qp3ms", "1254 a")
    assert oshb_morph_to_polyglot("HC/Td/Ncbsa", "c/d/776") == ("Conj-w, Art | N-bsa", "776")


def test_wlc_adapter_gen1_1_and_psalm_51_tvtms():
    lex = OSHBLexicon().load()
    adapter = WLCAdapter(lexicon=lex)
    assert adapter.corpus_id == "wlc"
    assert adapter.version == "WLC"

    found_gen = None
    found_psa51 = None
    for v in adapter.iter_verses():
        if v.std_book == "GEN" and v.std_chapter == 1 and v.std_verse == 1:
            found_gen = v
        elif v.std_book == "PSA" and v.std_chapter == 51 and v.std_verse == 1:
            found_psa51 = v
        if found_gen and found_psa51:
            break

    assert found_gen is not None
    assert len(found_gen.tokens) == 7
    assert found_gen.tokens[0].strongs == "H7225"
    assert found_gen.tokens[0].morph == "Prep-b | N-fsa"
    assert found_gen.tokens[1].strongs == "H1254"
    assert found_gen.tokens[1].gloss == "shape"

    assert found_psa51 is not None
    assert "51:3" in found_psa51.native_citation
