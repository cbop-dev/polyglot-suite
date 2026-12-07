# Project Licenses & Data Attribution

This repository follows a dual-licensing model to distinguish between the **application source code** and the **underlying biblical datasets, lexica, and static data transformations**.

---

## 1. Summary of Licenses

| Component | License | License File | Description |
|---|---|---|---|
| **Application Software** | **GNU AGPL v3.0** | [LICENSE](LICENSE) | Covers all frontend UI code, reader components, navigation logic, scripts, and build tools. |
| **Data & Static Assets** |
| Public Domain Bible Texts & Lexica | **Public Domain** | | Latin Vulgate, KJV, WEB, Brenton LXX, Douay-Rheims, Lutherbibel 1912, Vamvas Modern Greek, Swete LXX base text, LSJ & BDB Lexicons. |
| SBLGNT & TVTMS Versification | **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** | | Society of Biblical Literature Greek NT (Holmes/MorphGNT) and STEPBible Tyndale Versification Mapping System. |
| OpenGNT & Derived Static Assets | **CC BY-SA 4.0** | [LICENSE-DATA](LICENSE-DATA) | Open Greek New Testament (`OpenGNT`) and derived static assets/indexes (except `CC BY-NC` datasets). |
| Swete LXX Transcription & Morphology | **GPL-3.0 / CC BY-NC-SA 3.0** | | `eliranwong/LXX-Swete-1930` transcription (`GPL-3.0`) and `swete_morphology` (`Stanza grc_proiel`, `CC BY-NC-SA 3.0`). |
| BHS & Syriac Peshitta OT | **[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)** | | Derived from `ETCBC/bhsa`, `eliranwong/BHS-morphology`, and `ETCBC/peshitta` (Leiden OT). **Commercial use prohibited.** |

---

## 2. Scope of Application

### Software Code ([GNU AGPL v3.0](LICENSE))
The GNU Affero General Public License v3.0 governs all executable source code, scripts, build configurations, and styling in this project, including:
- `src/` — SvelteKit application routes, components, reading interfaces, and stores.
- `scripts/` — Database download, extraction, and synchronization scripts.
- Root configuration files (`package.json`, `svelte.config.js`, `vite.config.ts`, `tsconfig.json`).

### Compiled Database & Biblical Datasets (`static/db/polyglot.db.*`)
The Polyglot Bible Reader queries a pre-chunked SQLite database (`static/db/polyglot.db.*`) compiled by `packages/data-pipeline`. Its contents remain governed by their respective upstream licenses:
- **Public Domain**: Latin Vulgate (`vulgate`), King James Version (`kjv`), World English Bible (`webbe`), Brenton's English Septuagint (`brenton-lxx`), Douay-Rheims Bible (`douay`), Lutherbibel 1912 (`luther1912`), Vamvas Modern Greek Bible (`vamvas`), Swete LXX base text (`swete_lxx`), and BDB/LSJ lexicons (`bdb`, `lsj`).
- **CC BY 4.0**: SBL Greek New Testament (`sblgnt`) and STEPBible TVTMS versification alignment (`TVTMS`).
- **CC BY-SA 4.0**: Open Greek New Testament (`ognt`) and derived static assets/indexes ([LICENSE-DATA](LICENSE-DATA)).
- **GPL-3.0 / CC BY-NC-SA 3.0**: Swete LXX digital transcription (`eliranwong/LXX-Swete-1930`, GPL-3.0) and `swete_morphology` (Stanza `grc_proiel`, CC BY-NC-SA 3.0).
- **CC BY-NC 4.0 (Non-Commercial Only)**: Hebrew Bible (`wlc` via `ETCBC/bhsa` and `eliranwong/BHS-morphology`) and Syriac Peshitta OT (`peshitta` via `ETCBC/peshitta` Leiden OT). Commercial use is strictly prohibited without separate permission from the rights holders.

---

## 3. Upstream Data Provenance & Attribution

The developer(s) is(are) grateful to the digital humanities projects whose open-licensed datasets make this work possible:

### Latin Vulgate (Biblia Sacra Vulgata)
1. **Latin Vulgate Edition**:
   - **License**: **Public Domain worldwide**.
   - **Source**: Saint Jerome's Latin translation (completed c. 405 A.D.) and the Clementine Vulgate (1592). The text is in the public domain worldwide. Sourced from the [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) digital Clementine Vulgate edition.

### King James Version (KJV)
1. **King James Version (Authorized Version, 1611)**:
   - **License**: **Public Domain worldwide**.
   - **Source**: Translated under King James I of England and published in 1611. The biblical text is unencumbered and in the public domain worldwide. Sourced from the [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) digital KJV edition (with Apocrypha).

### World English Bible (WEB)
1. **World English Bible**:
   - **License**: **Public Domain worldwide**.
   - **Source**: Modern English translation of the Holy Bible produced by Rainbow Missions, Inc. and Michael Paul Johnson ([World English Bible](https://worldenglish.bible)). The editors and translators dedicated the entire work to the public domain worldwide without copyright restrictions. Sourced via [eBible.org](https://ebible.org).

### Brenton's English Septuagint (Brenton LXX)
1. **The Septuagint with an English Translation (Sir L.C.L. Brenton, 1851)**:
   - **License**: **Public Domain worldwide**.
   - **Source**: Sir Lancelot Charles Lee Brenton's English translation of the Greek Septuagint (Samuel Bagster & Sons, 1851). Sourced via [eBible.org (`eng-Brenton`)](https://ebible.org/eng-Brenton).

### Douay-Rheims Bible (Challoner Revision)
1. **Douay-Rheims Bible (1899 American Edition)**:
   - **License**: **Public Domain worldwide**.
   - **Source**: Bishop Richard Challoner's revision (1749–1752; 1899 American Edition, 73-book Catholic canon with Vulgate versification). Sourced via [eBible.org (`engDRA`)](https://ebible.org/engDRA).

### Lutherbibel 1912 (mit den Apokryphen)
1. **Lutherbibel 1912**:
   - **License**: **Public Domain worldwide**.
   - **Source**: 1912 revision of Martin Luther's German translation with Apocrypha. Canonical 66 books sourced from [eBible.org (`deu1912`)](https://ebible.org/Scriptures/deu1912_usfm.zip); 10 Deuterocanonical/Apocryphal books sourced from [gratis-bible/bible (`luth1912ap.xml`)](https://github.com/gratis-bible/bible/blob/master/de/luth1912ap.xml).

### Vamvas Modern Greek Bible (1850)
1. **Vamvas Modern Greek Bible**:
   - **License**: **Public Domain worldwide** (MIT repository packaging).
   - **Source**: Neophytos Vamvas's 1850 Modern Greek translation (66 books). Sourced from [scrollmapper/bible_databases (`GreVamvas.json`)](https://github.com/scrollmapper/bible_databases).

### Syriac Peshitta (Leiden OT / SEDRA III NT)
1. **ETCBC Leiden Peshitta (Old Testament)**:
   - **Source**: Leiden Peshitta Institute critical edition via [ETCBC/peshitta on GitHub](https://github.com/ETCBC/peshitta).
   - **License**: [Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/) for textual data (Text-Fabric conversion scripts are MIT).
   - **Commercial Restriction**: Commercial use of the textual data is prohibited without separate permission from ETCBC or Brill.
2. **ETCBC SEDRA III Syriac New Testament**:
   - **Source**: SEDRA III / BFBS Syriac New Testament via [ETCBC/syrnt on GitHub](https://github.com/ETCBC/syrnt), curated by George A. Kiraz (Beth Mardutho).

### Hebrew Bible — WLC (Open Scriptures)
1. **Open Scriptures Hebrew Bible (`openscriptures/morphhb`) & `HebrewLexicon`**:
   - **Base Text License**: **Public Domain** (Westminster Leningrad Codex / WLC).
   - **Morphology & Lexicon License**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) (commercial use permitted with attribution).
   - **Source**: [openscriptures/morphhb](https://github.com/openscriptures/morphhb) (`wlc/*.xml`) and [openscriptures/HebrewLexicon](https://github.com/openscriptures/HebrewLexicon).

### Hebrew Bible — BHS (ETCBC)
1. **ETCBC / Text-Fabric**: Hebrew morphological dataset developed by the Eep Talstra Centre for Bible and Computer (Vrije Universiteit Amsterdam).
   - **Source**: The Eep Talstra Centre for Bible and Computer's [Biblia Hebraica Stuttgartensia (Amstelodamensis) project on GitHub](https://github.com/ETCBC/bhsa).
   - **License**: [Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/).
   - **Commercial Restriction**: The ETCBC BHSA dataset is explicitly licensed for non-commercial use only. Any commercial reproduction, redistribution, or derivation is prohibited without express permission from the rights holders.

2. **Eliran Wong's BHS-morphology**:
   - **Source**: Curated and maintained by Eliran Wong at [eliranwong/BHS-morphology on GitHub](https://github.com/eliranwong/BHS-morphology).
   - **License**: [Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/).
   - **Commercial Restriction**: Licensed for non-commercial use only. Any commercial usage or derivation is strictly prohibited.

### Septuagint (LXX)
1. **Henry Barclay Swete Septuagint Edition (1887–1912, reprint 1930)**
   - **Base Text License**: **Public Domain worldwide** (published 1887–1912, reprint 1930, author Henry Barclay Swete died 1917; fully unencumbered public domain under US, EU, and international copyright).
   - **Source**: Henry Barclay Swete, *The Old Testament in Greek according to the Septuagint* (Cambridge University Press, 3 vols., 1887–1912, reprint 1930).
   - **Digital Transcription**: Digitized by Eliran Wong and collaborators ([eliranwong/LXX-Swete-1930](https://github.com/eliranwong/LXX-Swete-1930)), licensed under the [GNU General Public License v3.0 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html).
   - **Morphology & Gloss Enrichment (`swete_morphology`)**: Built using Stanza `grc_proiel` (trained on [UD_Ancient_Greek-PROIEL](https://github.com/UniversalDependencies/UD_Ancient_Greek-PROIEL), [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)), `greek-inflexion` (MIT), SBLGNT (CC BY 4.0), CenterBLC/BibleOL, and LSJ.

### Open Greek New Testament (OpenGNT)
1. **OpenGNT**: NA28-aligned Greek New Testament text with word-level lemmatization, Strong's numbers, and RMAC morphology, curated by Eliran Wong ([eliranwong/OpenGNT](https://github.com/eliranwong/OpenGNT)) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).

### Greek New Testament (SBLGNT)
1. **SBL Greek New Testament**: Edited by Michael W. Holmes, Copyright 2010 Society of Biblical Literature and Logos Bible Software ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
2. **MorphGNT**: Morphological parsing by James Tauber ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

### Versification Alignment (TVTMS)
1. **STEPBible Tyndale Versification Mapping System (TVTMS)**:
   - **Source**: Attributed to Tyndale House and STEPBible.org ([STEPBible.github.io/STEPBible-Data](https://STEPBible.github.io/STEPBible-Data)).
   - **License**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Corpus-specific versification overrides are applied in `packages/data-pipeline`.

### Lexica & Dictionaries
1. **Liddell-Scott-Jones (LSJ) & Middle Liddell**:
   - **License**: **Public Domain**/ **CC 3.0 BY-NC-SA** ([CEX source](https://github.com/Eumaeus/cite_lsj_cex/))
   - **Source**: H.G. Liddell, R. Scott, H.S. Jones, *A Greek-English Lexicon* (Oxford: Clarendon Press, 1940). Digital edition curated by Perseus Digital Library (Tufts University) and Logeion (University of Chicago).
   
      NB: Although the version used by the Chicago CEX edition is that of 1940, [the University of Chicago *Logeion* treats this source data as public domain](https://logeion.uchicago.edu/about), likely because it is so treated in the UK::
      
      > For full-text searches of the dictionaries (where in LSJ do we find reference to Xenophon's Anabasis, where is λόγος used in any entry, not just in the entry for λόγος), use the links in the list of sources below. Full-text search is only possible for the reference works that are fully in the public domain. 
2. **Brown-Driver-Briggs (BDB) Hebrew and English Lexicon**:
   - **License**: **Public Domain** (Francis Brown, S.R. Driver, Charles A. Briggs, 1906).

### UI & Ergonomic Tools
1. **OpenScriptorium Reading Theme Architecture**:
   - **License**: [ISC License](https://opensource.org/licenses/ISC)
   - **Source**: [https://openscriptorium.org](https://openscriptorium.org)
   - **Description**: Contrast-invariant piecewise color stop interpolation algorithm and sliding scale reading theme selector concept.

### AI Engineering & Development Tools
1. **Google DeepMind Antigravity 2.0 & Gemini**:
   - The application developer used Google DeepMind's Antigravity 2.0, and Google's Gemini and Anthropic's Sonnet models in the development of this project.

---

## 4. Third-Party Code & Dependencies

Third-party software libraries consumed via `package.json` (such as Svelte, SvelteKit, Vite, and Tailwind CSS) remain subject to their respective open-source licenses (typically MIT, Apache-2.0, or BSD). Consult `package.json` and the corresponding node package documentation for individual dependency licenses.
