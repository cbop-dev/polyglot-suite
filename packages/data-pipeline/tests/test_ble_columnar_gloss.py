import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
BLE_LIB = REPO_ROOT / "apps/biblical-lexeme-explorer/src/lib"


def test_ble_columnar_gloss_alignment_and_coverage():
    specs = [
        ("bhs/bhsLexes3.1.json", "hebrew", 0.99),
        ("lxx/lxxLexes6.json", "greek", 0.75),
        ("sblgnt/sblGntLexes.json", "greek", 0.99),
    ]
    for rel_path, lang_key, min_coverage in specs:
        data = json.loads((BLE_LIB / rel_path).read_text(encoding="utf-8"))
        assert "gloss" in data, f"Missing 'gloss' key in {rel_path}"
        n = len(data["id"])
        assert n > 0
        assert len(data["gloss"]) == n
        assert len(data["plain"]) == n
        assert len(data[lang_key]) == n
        non_empty = sum(1 for g in data["gloss"] if isinstance(g, str) and g.strip())
        assert non_empty / n >= min_coverage, f"{rel_path}: {non_empty}/{n} below {min_coverage}"

    # Spot-check BHS Hebrew glosses (some lemmas like בֵּן have homographs)
    bhs = json.loads((BLE_LIB / "bhs/bhsLexes3.1.json").read_text(encoding="utf-8"))
    by_lemma: dict[str, set[str]] = {}
    for lemma, gloss in zip(bhs["hebrew"], bhs["gloss"]):
        by_lemma.setdefault(lemma, set()).add(gloss)
    assert "Jehovah" in by_lemma["יהוה"]
    assert "son" in by_lemma["בֵּן"]
    assert "not" in by_lemma["לֹא"]
