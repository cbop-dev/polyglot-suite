# Polyglot Print (`polyglot-print`) Licensing & Commercial Feasibility Report

**Date:** 2026-12-05  
**Scope:** `packages/polyglot-print` (`PSALTER_8_LAYOUT` — 8 biblical versions + TVTMS versification alignment + embedded fonts)  
**Question:** *Can the PDF produced by `polyglot-print` be sold commercially, or do any data sources or fonts carry non-commercial restrictions?*

---

## Executive Summary

**No — the PDF as currently built cannot be sold commercially without replacing two biblical data sources (and removing one fallback font from the CSS stack).**

1. **Two of the 8 biblical data sources are bound by Non-Commercial (`CC BY-NC 4.0`) licenses:**
   - **Hebrew (`wlc`):** Although `db_builder.py` labels `wlc` as `Public Domain / CC BY 4.0` (attributing OpenScriptures MorphHB / J. Alan Groves Center), `WLCAdapter` (`packages/data-pipeline/adapters/wlc.py`) actually ingests `packages/data-pipeline/data/bhs.tar.gz`, which is the **ETCBC/bhsa** Text-Fabric dataset licensed under **CC BY-NC 4.0**.
   - **Syriac Peshitta (`peshitta`):** For the Old Testament / Psalter, `PeshittaAdapter` (`packages/data-pipeline/adapters/peshitta.py`) ingests `ETCBC/peshitta` (`peshitta_ot.zip`). While the Text-Fabric conversion scripts are MIT-licensed, the **Leiden Peshitta Institute** textual data in `ETCBC/peshitta` is explicitly licensed under **CC BY-NC 4.0** and requires separate permission from ETCBC or Brill for commercial use.
2. **One Greek data source has a copyleft license (with metadata now harmonized):**
   - **Swete LXX (`swete_lxx`):** `SweteLXXAdapter` ingests `packages/data-pipeline/data/lxx.tar.gz`, derived from `eliranwong/LXX-Swete-1930` (**GNU GPL-3.0**) over the **Public Domain** 1909–1930 Cambridge University Press Swete text, plus `swete_morphology` (Stanza `grc_proiel` trained on UD_Ancient_Greek-PROIEL under **CC BY-NC-SA 3.0**, `greek-inflexion` under **MIT**, SBLGNT under **CC BY 4.0**, CenterBLC/BibleOL, and LSJ). Note that `polyglot-print` only renders the Swete surface text (`text_content`), not the morphology/glosses.
3. **One configured fallback font has a Non-Commercial EULA (though it is not currently installed on this system):**
   - **SBL Hebrew** (2nd fallback in the `wlc` slot's `font_family` in `packages/polyglot-print/src/polyglot_print/config.py`) is governed by the **SBL Font End User License**, which restricts use to **non-commercial** purposes unless a separate commercial license is obtained from SBL / Tiro Typeworks. On this Linux host, `SBL Hebrew` and `Ezra SIL` are not installed, so WeasyPrint falls back to `FreeSerif` (GNU GPL-3.0-or-later with Font Exception 2.0), which permits commercial PDF embedding when unaltered.

---

## 1. Biblical Version Data Sources (All 8 Versions + Versification Crosswalk)

`PSALTER_8_LAYOUT` in `packages/polyglot-print/src/polyglot_print/config.py` renders the following 8 corpora from `polyglot-working.sqlite3`, aligned via **TVTMS**:

| Corpus ID (`config.py`) | Label | Actual Pipeline Source (`adapters/` & `data/` / `cache/`) | License | License / Source Webpage(s) | Commercial PDF Sale Restricted? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `wlc` | Hebrew (BHS / WLC) | `WLCAdapter` reads `packages/data-pipeline/data/bhs.tar.gz` (**ETCBC/bhsa** Text-Fabric nodes). *(Note: `config.py` also defines `wlc_morph` -> `openscriptures/morphhb/MAPM/MAPM.xml`, which is CC BY-SA 3.0, and `db_builder.py` states `Public Domain / CC BY 4.0`, but `WLCAdapter` does not read `MAPM.xml`.)* | **CC BY-NC 4.0** (Creative Commons Attribution-NonCommercial 4.0) | [ETCBC/bhsa](https://github.com/ETCBC/bhsa) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) | **YES — Prohibited.** Commercial use requires explicit consent from ETCBC, or switching `WLCAdapter` to a Public Domain / CC BY / CC BY-SA WLC source (e.g., `openscriptures/morphhb` WLC). |
| `swete_lxx` | Greek (LXX Swete) | `SweteLXXAdapter` reads `packages/data-pipeline/data/lxx.tar.gz`, derived from `eliranwong/LXX-Swete-1930` (+ `swete_morphology`). *(Note: `db_builder.py` states `Public Domain / CC BY-NC-SA 4.0`; `packages/biblical-data/README.md` states `CC BY-SA 4.0`.)* | **GNU GPL-3.0** (upstream `LXX-Swete-1930` dataset) over **Public Domain** 1909–1930 CUP text | [LXX-Swete-1930 LICENSE](https://github.com/eliranwong/LXX-Swete-1930/blob/master/LICENSE) · [LXX-Swete-1930 README](https://github.com/eliranwong/LXX-Swete-1930#readme) · [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) | **Conditional (Not NC-restricted, but copyleft).** GPL-3.0 allows commercial sale, provided GPL-3.0 source/dataset distribution obligations are satisfied (and internal `CC BY-NC-SA 4.0` metadata in `db_builder.py` is corrected). |
| `peshitta` | Syriac (Peshitta) | `PeshittaAdapter` reads `peshitta_ot_raw.jsonl` exported from `ETCBC/peshitta` (`peshitta_ot.zip`, Leiden Peshitta Institute OT). | **CC BY-NC 4.0** (textual data; conversion code is MIT) | [ETCBC/peshitta docs/about.md](https://github.com/ETCBC/peshitta/blob/master/docs/about.md) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) | **YES — Prohibited.** `docs/about.md` explicitly states: *"you may use this data as you whish if you do not use it commercially... If you would like to use the textual data commercially, contact the ETCBC or Brill."* |
| `vulgate` | Latin (Vulgate) | `VulgateAdapter` reads `VulgClementine.json` from `scrollmapper/bible_databases` (Clementine Vulgate 1592/1598). | **Public Domain** (text) / **MIT** (repo packaging) | [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) · [LICENSE](https://github.com/scrollmapper/bible_databases/blob/master/LICENSE) | **No.** Free for commercial use and sale. |
| `webbe` | WEB | `WEBBEAdapter` reads `eng-webbe_usfm.zip` from eBible.org (World English Bible British Edition). | **Public Domain** (with trademark rule on the name *"World English Bible"*) | [eBible.org eng-webbe](https://ebible.org/eng-webbe) | **No.** `copr.htm` explicitly permits selling (`"copy, publish... sell... as much as you want"`). If the text is altered, it must not be called *"World English Bible"*. |
| `brenton-lxx` | Brenton LXX | `BrentonAdapter` reads `eng-Brenton_usfm.zip` from eBible.org (Sir L.C.L. Brenton, 1851). | **Public Domain** | [eBible.org eng-Brenton](https://ebible.org/eng-Brenton) | **No.** Free for commercial use and sale. |
| `kjv` | KJV | `KJVAdapter` reads `packages/data-pipeline/data/kjv.tar.gz` (KJV 1611/1769 with Apocrypha & Strong's; `config.py` also references `scrollmapper/bible_databases` `KJV.json`). | **Public Domain** (US / international; *note: UK Crown Copyright applies to KJV printing within the UK*) | [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) | **No** (outside the UK; UK commercial printing is subject to Crown Letters Patent). |
| `douay` | Douay-Rheims | `DouayAdapter` reads `engDRA_usfm.zip` from eBible.org (Douay-Rheims 1899 American Edition, Challoner revision). | **Public Domain** | [eBible.org engDRA](https://ebible.org/engDRA) | **No.** Free for commercial use and sale. |
| *Alignment:* `TVTMS` | Versification Crosswalk | `tvtms.py` reads `TVTMS.txt` from `STEPBible/STEPBible-Data` to align verses across all 8 corpora. | **CC BY 4.0** (Creative Commons Attribution 4.0) | [STEPBible/STEPBible-Data](https://github.com/STEPBible/STEPBible-Data) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | **No (Attribution Required).** Commercial use permitted; must credit **STEPBible.org** / Tyndale House Cambridge. |

---

## 2. Fonts Used by `polyglot-print`

`config.py` and `renderer.py` specify CSS `font-family` fallback chains. The table below covers **all 10 font families** referenced in `polyglot-print`, indicating whether each resolves on the current build host (`fc-match`) and its embedded/official license.

| Font Family | Where Used (`config.py` / `renderer.py`) | Resolved on Current Host (`fc-match`) | License | License Webpage(s) | Commercial PDF Embedding Restricted? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EB Garamond** | Default slot, `vulgate`, `webbe`, `brenton-lxx`, `kjv`, `douay`, headers/footers, titles | **Yes** (`EBGaramond08-Regular.ttf`) | **SIL OFL 1.1** | [SIL OFL 1.1](https://openfontlicense.org/) · [EB Garamond](https://github.com/georgd/EB-Garamond) | **No.** Commercial use and PDF embedding permitted. |
| **Gentium Plus** | Primary for `swete_lxx`; fallback for Latin/English/titles | **Yes** (`GentiumPlus-Regular.ttf`) | **SIL OFL 1.1** (RFNs: *"Gentium"*, *"SIL"*) | [SIL Gentium Plus](https://software.sil.org/gentium/) · [SIL OFL 1.1](https://openfontlicense.org/) | **No.** Commercial use and PDF embedding permitted. |
| **Liberation Serif** | Fallback for Latin/English/Greek/headers | **Yes** (`LiberationSerif-Regular.ttf`) | **SIL OFL 1.1** | [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) · [SIL OFL 1.1](https://openfontlicense.org/) | **No.** Commercial use and PDF embedding permitted. |
| **Noto Sans Syriac** | 2nd choice for `peshitta` (Syriac) | **Yes** (`NotoSansSyriac-Regular.ttf` — *actively used on this host*) | **SIL OFL 1.1** | [Google Fonts Noto Sans Syriac](https://fonts.google.com/noto/specimen/Noto+Sans+Syriac/license) · [SIL OFL 1.1](https://openfontlicense.org/) | **No.** Commercial use and PDF embedding permitted. |
| **FreeSerif** | 3rd choice for `wlc` (Hebrew) | **Yes** (`FreeSerif.otf` — *actively used on this host*) | **GNU GPL-3.0-or-later WITH Font-exception-2.0** | [GNU FreeFont License](https://www.gnu.org/software/freefont/license.html) · [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) | **No (if unaltered).** GPL Font Exception allows embedding unaltered fonts in commercial PDFs without triggering GPL on the PDF. *(Verified: `fonts.py` does not modify `FreeSerif.otf`, as it has no non-ASCII SFNT tags.)* |
| **FreeSans** | 3rd choice for `peshitta` (Syriac) | **Yes** (`FreeSans.otf`) | **GNU GPL-3.0-or-later WITH Font-exception-2.0** | [GNU FreeFont License](https://www.gnu.org/software/freefont/license.html) · [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) | **No (if unaltered).** Same as `FreeSerif` above. |
| **DejaVu Serif** | 4th choice for `wlc` (Hebrew) | **Yes** (`DejaVuSerif.ttf`) | **Bitstream Vera License + Public Domain** | [DejaVu Fonts License](https://dejavu-fonts.github.io/License.html) | **No.** Commercial PDF embedding permitted (standalone font files cannot be sold by themselves). |
| **Ezra SIL** | 1st choice for `wlc` (Hebrew) | **No** (falls back to `FreeSerif` on this host) | **SIL OFL 1.1** | [SIL Ezra SIL](https://software.sil.org/ezra/) · [SIL OFL 1.1](https://openfontlicense.org/) | **No.** If installed, commercial use and PDF embedding are permitted. |
| **SBL Hebrew** | 2nd choice for `wlc` (Hebrew) | **No** (not installed on this host) | **SBL Font EULA (Non-Commercial)** | [SBL Fonts](https://www.sbl-site.org/resources/fonts/) | **YES — Restricted.** Free only for non-commercial use; commercial use requires a separate license from SBL / Tiro Typeworks. |
| **Estrangelo Antioch** | 1st choice for `peshitta` (Syriac) | **No** (falls back to `Noto Sans Syriac` on this host) | **Beth Mardutho Meltho Fonts License** | [Beth Mardutho Meltho](https://bethmardutho.org/meltho/) | **Partial / Ambiguous.** General typesetting/PDF rendering is permitted, while commercial resale or modification of the font software is prohibited. Prefer `Noto Sans Syriac` (SIL OFL 1.1). |

---

## 3. Remediation Path for Commercial Distribution

To make the generated PDF legally clear for commercial sale:

1. **Replace `wlc` (`ETCBC/bhsa`, CC BY-NC 4.0):** Switch `WLCAdapter` to ingest the **Public Domain** Westminster Leningrad Codex text (or `openscriptures/morphhb` WLC, which is **CC BY 4.0**, or `MAPM.xml` under **CC BY-SA 3.0** if ShareAlike is acceptable).
2. **Replace `peshitta` (`ETCBC/peshitta`, CC BY-NC 4.0):** Either obtain a commercial license from **ETCBC / Brill**, or source a **Public Domain** Syriac Peshitta Psalter (e.g., 19th-century Urmia/Mosul/Lee editions or an unencumbered public-domain digital edition).
3. **Verify/Clean `swete_lxx`:** Confirm reliance on the underlying **Public Domain** 1909–1930 Swete text (rather than GPL-3.0 / CC BY-NC-SA 4.0 annotations) and correct the inconsistent `CC BY-NC-SA 4.0` string in `packages/data-pipeline/db_builder.py`.
4. **Harden the font stack in `packages/polyglot-print/src/polyglot_print/config.py`:**
   - Remove `'SBL Hebrew'` and `'Estrangelo Antioch'` from the CSS `font_family` lists so they are never accidentally picked up on another build machine.
   - Install **Ezra SIL** (SIL OFL 1.1) or use **Noto Serif Hebrew** (SIL OFL 1.1) / **FreeSerif** (unaltered) for Hebrew, and **Noto Sans Syriac** (SIL OFL 1.1) for Syriac.
5. **Include Required Attributions:** Add front-matter/colophon credit for **STEPBible.org / Tyndale House Cambridge** (`TVTMS`, CC BY 4.0) and any CC BY / OFL / WEB trademark notices as applicable.
