/**
 * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY.
 * Generated from SQLite canonical_books table via pipeline/generate_canonical_books.py.
 * Total Canonical Books: 95
 */

export interface CanonicalBook {
	code: string; // Standard 3-letter USFM code (Primary Key)
	slug: string; // Kebab-case URL and slug identifier
	order: number; // Canonical sort order
	standardAbbrev: string; // Preferred UI abbreviation
	title: string; // Full English title
	testament: 'ot' | 'nt' | 'apocrypha';
	totalChapters: number;
	chapters: number[];
	nameHebrew?: string;
	nameGreek?: string;
	nameLatin?: string;
	versionBooks?: Partial<Record<string, string>>;
	extraAliases?: string[];
}

export const CANONICAL_BOOK_DEFINITIONS: CanonicalBook[] = [
  {
    "code": "GEN",
    "slug": "genesis",
    "order": 1,
    "standardAbbrev": "Gen",
    "title": "Genesis",
    "testament": "ot",
    "totalChapters": 50,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50
    ],
    "extraAliases": [
      "gen",
      "genesis"
    ]
  },
  {
    "code": "EXO",
    "slug": "exodus",
    "order": 2,
    "standardAbbrev": "Exod",
    "title": "Exodus",
    "testament": "ot",
    "totalChapters": 40,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40
    ],
    "extraAliases": [
      "exo",
      "exod",
      "exodus"
    ]
  },
  {
    "code": "LEV",
    "slug": "leviticus",
    "order": 3,
    "standardAbbrev": "Lev",
    "title": "Leviticus",
    "testament": "ot",
    "totalChapters": 27,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27
    ],
    "extraAliases": [
      "lev",
      "leviticus"
    ]
  },
  {
    "code": "NUM",
    "slug": "numbers",
    "order": 4,
    "standardAbbrev": "Num",
    "title": "Numbers",
    "testament": "ot",
    "totalChapters": 36,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ],
    "extraAliases": [
      "num",
      "numbers"
    ]
  },
  {
    "code": "DEU",
    "slug": "deuteronomy",
    "order": 5,
    "standardAbbrev": "Deut",
    "title": "Deuteronomy",
    "testament": "ot",
    "totalChapters": 34,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34
    ],
    "extraAliases": [
      "deu",
      "deut",
      "deuteronomy"
    ]
  },
  {
    "code": "JOS",
    "slug": "joshua",
    "order": 6,
    "standardAbbrev": "Josh",
    "title": "Joshua",
    "testament": "ot",
    "totalChapters": 24,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24
    ],
    "extraAliases": [
      "jos",
      "josh",
      "joshua"
    ]
  },
  {
    "code": "JDG",
    "slug": "judges",
    "order": 7,
    "standardAbbrev": "Judg",
    "title": "Judges",
    "testament": "ot",
    "totalChapters": 21,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21
    ],
    "extraAliases": [
      "jdg",
      "judg",
      "judges"
    ]
  },
  {
    "code": "RUT",
    "slug": "ruth",
    "order": 8,
    "standardAbbrev": "Ruth",
    "title": "Ruth",
    "testament": "ot",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "rut",
      "ruth"
    ]
  },
  {
    "code": "1SA",
    "slug": "1-samuel",
    "order": 9,
    "standardAbbrev": "1Sam",
    "title": "1 Samuel",
    "testament": "ot",
    "totalChapters": 31,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31
    ],
    "extraAliases": [
      "1 Kingdoms",
      "1 kingdoms",
      "1 samuel",
      "1Kgdms",
      "1Sam",
      "1_Sam",
      "1kgdms",
      "1sa",
      "1sam",
      "1samuel",
      "I Kingdoms",
      "i sam",
      "i samuel"
    ]
  },
  {
    "code": "2SA",
    "slug": "2-samuel",
    "order": 10,
    "standardAbbrev": "2Sam",
    "title": "2 Samuel",
    "testament": "ot",
    "totalChapters": 24,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24
    ],
    "extraAliases": [
      "2 Kingdoms",
      "2 kingdoms",
      "2 samuel",
      "2Kgdms",
      "2Sam",
      "2_Sam",
      "2kgdms",
      "2sa",
      "2sam",
      "2samuel",
      "II Kingdoms",
      "ii sam",
      "ii samuel"
    ]
  },
  {
    "code": "1KI",
    "slug": "1-kings",
    "order": 11,
    "standardAbbrev": "1Kgs",
    "title": "1 Kings",
    "testament": "ot",
    "totalChapters": 22,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22
    ],
    "extraAliases": [
      "1 kings",
      "1Kgs",
      "1_Kgs",
      "1kgs",
      "1ki",
      "1kings",
      "3 Kingdoms",
      "3 kingdoms",
      "3Kgdms",
      "3kgdms",
      "III Kingdoms",
      "i kgs",
      "i kings"
    ]
  },
  {
    "code": "2KI",
    "slug": "2-kings",
    "order": 12,
    "standardAbbrev": "2Kgs",
    "title": "2 Kings",
    "testament": "ot",
    "totalChapters": 25,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25
    ],
    "extraAliases": [
      "2 kings",
      "2Kgs",
      "2_Kgs",
      "2kgs",
      "2ki",
      "2kings",
      "4 Kingdoms",
      "4 kingdoms",
      "4Kgdms",
      "4kgdms",
      "IV Kingdoms",
      "ii kgs",
      "ii kings"
    ]
  },
  {
    "code": "1CH",
    "slug": "1-chronicles",
    "order": 13,
    "standardAbbrev": "1Chr",
    "title": "1 Chronicles",
    "testament": "ot",
    "totalChapters": 29,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29
    ],
    "extraAliases": [
      "1 Chron",
      "1 chronicles",
      "1_Chr",
      "1ch",
      "1chr",
      "1chronicles",
      "I Chron",
      "I Chronicles",
      "i chr",
      "i chronicles"
    ]
  },
  {
    "code": "2CH",
    "slug": "2-chronicles",
    "order": 14,
    "standardAbbrev": "2Chr",
    "title": "2 Chronicles",
    "testament": "ot",
    "totalChapters": 36,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ],
    "extraAliases": [
      "2 Chron",
      "2 chronicles",
      "2_Chr",
      "2ch",
      "2chr",
      "2chronicles",
      "II Chron",
      "II Chronicles",
      "ii chr",
      "ii chronicles"
    ]
  },
  {
    "code": "EZR",
    "slug": "ezra",
    "order": 15,
    "standardAbbrev": "Ezra",
    "title": "Ezra",
    "testament": "ot",
    "totalChapters": 10,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "versionBooks": {
      "LXX": "2Esdr"
    },
    "extraAliases": [
      "1 Ezra",
      "1 esdras (vulgate)",
      "1Esdr (Vulgate)",
      "I Esdras",
      "ezr",
      "ezra"
    ]
  },
  {
    "code": "NEH",
    "slug": "nehemiah",
    "order": 16,
    "standardAbbrev": "Neh",
    "title": "Nehemiah",
    "testament": "ot",
    "totalChapters": 13,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13
    ],
    "versionBooks": {
      "LXX": "2Esdr"
    },
    "extraAliases": [
      "2 Ezra",
      "2 esdras (vulgate)",
      "2Esdr (Vulgate)",
      "II Esdras",
      "neh",
      "nehemiah"
    ]
  },
  {
    "code": "EST",
    "slug": "esther",
    "order": 17,
    "standardAbbrev": "Esth",
    "title": "Esther",
    "testament": "ot",
    "totalChapters": 10,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "extraAliases": [
      "est",
      "esth",
      "esther"
    ]
  },
  {
    "code": "JOB",
    "slug": "job",
    "order": 18,
    "standardAbbrev": "Job",
    "title": "Job",
    "testament": "ot",
    "totalChapters": 42,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42
    ],
    "extraAliases": [
      "job"
    ]
  },
  {
    "code": "PSA",
    "slug": "psalms",
    "order": 19,
    "standardAbbrev": "Ps",
    "title": "Psalms",
    "testament": "ot",
    "totalChapters": 150,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      128,
      129,
      130,
      131,
      132,
      133,
      134,
      135,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      144,
      145,
      146,
      147,
      148,
      149,
      150
    ],
    "extraAliases": [
      "Psa",
      "Psalm",
      "Psalmi",
      "ps",
      "psa",
      "psalm",
      "psalms"
    ]
  },
  {
    "code": "PRO",
    "slug": "proverbs",
    "order": 20,
    "standardAbbrev": "Prov",
    "title": "Proverbs",
    "testament": "ot",
    "totalChapters": 31,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31
    ],
    "extraAliases": [
      "pro",
      "prov",
      "proverbs"
    ]
  },
  {
    "code": "ECC",
    "slug": "ecclesiastes",
    "order": 21,
    "standardAbbrev": "Eccl",
    "title": "Ecclesiastes",
    "testament": "ot",
    "totalChapters": 12,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "versionBooks": {
      "WLC": "Qoh",
      "BHS": "Qoh",
      "LXX": "Qoh",
      "KJV": "Eccl",
      "WEB": "Eccl",
      "Vulgate": "Eccl",
      "Brenton": "Eccl"
    },
    "extraAliases": [
      "Ecclesiastes",
      "Qoh",
      "Qoheleth",
      "ecc",
      "eccl",
      "ecclesiastes",
      "qoh"
    ]
  },
  {
    "code": "SNG",
    "slug": "song-of-solomon",
    "order": 22,
    "standardAbbrev": "Song",
    "title": "Song of Songs",
    "testament": "ot",
    "totalChapters": 8,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
    ],
    "versionBooks": {
      "WLC": "Cant",
      "BHS": "Cant",
      "LXX": "Cant",
      "KJV": "Song",
      "WEB": "Song",
      "Vulgate": "Song",
      "Brenton": "Song"
    },
    "extraAliases": [
      "Cant",
      "Canticles",
      "Song of Solomon",
      "Song of Songs",
      "cant",
      "canticles",
      "sng",
      "song",
      "song of solomon"
    ]
  },
  {
    "code": "ISA",
    "slug": "isaiah",
    "order": 23,
    "standardAbbrev": "Isa",
    "title": "Isaiah",
    "testament": "ot",
    "totalChapters": 66,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66
    ],
    "extraAliases": [
      "isa",
      "isaiah"
    ]
  },
  {
    "code": "JER",
    "slug": "jeremiah",
    "order": 24,
    "standardAbbrev": "Jer",
    "title": "Jeremiah",
    "testament": "ot",
    "totalChapters": 52,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52
    ],
    "extraAliases": [
      "jer",
      "jeremiah"
    ]
  },
  {
    "code": "LAM",
    "slug": "lamentations",
    "order": 25,
    "standardAbbrev": "Lam",
    "title": "Lamentations",
    "testament": "ot",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "lam",
      "lamentations"
    ]
  },
  {
    "code": "EZK",
    "slug": "ezekiel",
    "order": 26,
    "standardAbbrev": "Ezek",
    "title": "Ezekiel",
    "testament": "ot",
    "totalChapters": 48,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48
    ],
    "extraAliases": [
      "ezek",
      "ezekiel",
      "ezk"
    ]
  },
  {
    "code": "DAN",
    "slug": "daniel",
    "order": 27,
    "standardAbbrev": "Dan",
    "title": "Daniel",
    "testament": "ot",
    "totalChapters": 12,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "versionBooks": {
      "LXX": "DanTh",
      "KJV": "Dan",
      "WEB": "Dan",
      "Brenton": "DanTh"
    },
    "extraAliases": [
      "DanTh",
      "Daniel (Theodotion)",
      "dan",
      "daniel",
      "danth"
    ]
  },
  {
    "code": "HOS",
    "slug": "hosea",
    "order": 28,
    "standardAbbrev": "Hos",
    "title": "Hosea",
    "testament": "ot",
    "totalChapters": 14,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ],
    "extraAliases": [
      "hos",
      "hosea"
    ]
  },
  {
    "code": "JOL",
    "slug": "joel",
    "order": 29,
    "standardAbbrev": "Joel",
    "title": "Joel",
    "testament": "ot",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "joe",
      "joel",
      "jol"
    ]
  },
  {
    "code": "AMO",
    "slug": "amos",
    "order": 30,
    "standardAbbrev": "Amos",
    "title": "Amos",
    "testament": "ot",
    "totalChapters": 9,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9
    ],
    "extraAliases": [
      "amo",
      "amos"
    ]
  },
  {
    "code": "OBA",
    "slug": "obadiah",
    "order": 31,
    "standardAbbrev": "Obad",
    "title": "Obadiah",
    "testament": "ot",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "oba",
      "obad",
      "obadiah"
    ]
  },
  {
    "code": "JON",
    "slug": "jonah",
    "order": 32,
    "standardAbbrev": "Jonah",
    "title": "Jonah",
    "testament": "ot",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "jon",
      "jonah"
    ]
  },
  {
    "code": "MIC",
    "slug": "micah",
    "order": 33,
    "standardAbbrev": "Mic",
    "title": "Micah",
    "testament": "ot",
    "totalChapters": 7,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "extraAliases": [
      "mic",
      "micah"
    ]
  },
  {
    "code": "NAM",
    "slug": "nahum",
    "order": 34,
    "standardAbbrev": "Nah",
    "title": "Nahum",
    "testament": "ot",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "nah",
      "nahum",
      "nam"
    ]
  },
  {
    "code": "HAB",
    "slug": "habakkuk",
    "order": 35,
    "standardAbbrev": "Hab",
    "title": "Habakkuk",
    "testament": "ot",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "hab",
      "habakkuk"
    ]
  },
  {
    "code": "ZEP",
    "slug": "zephaniah",
    "order": 36,
    "standardAbbrev": "Zeph",
    "title": "Zephaniah",
    "testament": "ot",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "zep",
      "zeph",
      "zephaniah"
    ]
  },
  {
    "code": "HAG",
    "slug": "haggai",
    "order": 37,
    "standardAbbrev": "Hag",
    "title": "Haggai",
    "testament": "ot",
    "totalChapters": 2,
    "chapters": [
      1,
      2
    ],
    "extraAliases": [
      "hag",
      "haggai"
    ]
  },
  {
    "code": "ZEC",
    "slug": "zechariah",
    "order": 38,
    "standardAbbrev": "Zech",
    "title": "Zechariah",
    "testament": "ot",
    "totalChapters": 14,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ],
    "extraAliases": [
      "zec",
      "zech",
      "zechariah"
    ]
  },
  {
    "code": "MAL",
    "slug": "malachi",
    "order": 39,
    "standardAbbrev": "Mal",
    "title": "Malachi",
    "testament": "ot",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "mal",
      "malachi"
    ]
  },
  {
    "code": "TOB",
    "slug": "tobit",
    "order": 40,
    "standardAbbrev": "Tob",
    "title": "Tobit",
    "testament": "apocrypha",
    "totalChapters": 14,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ],
    "versionBooks": {
      "LXX": "TobBA",
      "KJV": "Tob",
      "WEB": "Tob",
      "Vulgate": "Tob",
      "Brenton": "TobBA"
    },
    "extraAliases": [
      "TobBA",
      "TobS",
      "Tobit (BA)",
      "Tobit (Sinaiticus)",
      "tob",
      "tobba",
      "tobit",
      "tobs"
    ]
  },
  {
    "code": "JDT",
    "slug": "judith",
    "order": 41,
    "standardAbbrev": "Jdt",
    "title": "Judith",
    "testament": "apocrypha",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "extraAliases": [
      "jdt",
      "judith"
    ]
  },
  {
    "code": "ESG",
    "slug": "esther-greek",
    "order": 42,
    "standardAbbrev": "AddEsth",
    "title": "Greek Esther",
    "testament": "apocrypha",
    "totalChapters": 10,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "versionBooks": {
      "LXX": "Esth",
      "KJV": "AddEsth",
      "WEB": "AddEsth",
      "Brenton": "AddEsth"
    },
    "extraAliases": [
      "addest",
      "addesth",
      "esg",
      "esther (greek)",
      "esther greek"
    ]
  },
  {
    "code": "WIS",
    "slug": "wisdom-of-solomon",
    "order": 43,
    "standardAbbrev": "Wis",
    "title": "Wisdom of Solomon",
    "testament": "apocrypha",
    "totalChapters": 19,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19
    ],
    "extraAliases": [
      "wis",
      "wisdom",
      "wisdom of solomon"
    ]
  },
  {
    "code": "SIR",
    "slug": "sirach",
    "order": 44,
    "standardAbbrev": "Sir",
    "title": "Sirach",
    "testament": "apocrypha",
    "totalChapters": 51,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51
    ],
    "extraAliases": [
      "Ecclesiasticus",
      "Sir",
      "ecclesiasticus",
      "sir",
      "sirach"
    ]
  },
  {
    "code": "BAR",
    "slug": "baruch",
    "order": 45,
    "standardAbbrev": "Bar",
    "title": "Baruch",
    "testament": "apocrypha",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "bar",
      "baruch"
    ]
  },
  {
    "code": "LJE",
    "slug": "letter-of-jeremiah",
    "order": 46,
    "standardAbbrev": "EpJer",
    "title": "Letter of Jeremiah",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "epjer",
      "letter of jeremiah",
      "lje"
    ]
  },
  {
    "code": "S3Y",
    "slug": "prayer-of-azariah",
    "order": 47,
    "standardAbbrev": "PrAzar",
    "title": "Prayer of Azariah",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "prayer of azariah",
      "s3y"
    ]
  },
  {
    "code": "SUS",
    "slug": "susanna",
    "order": 48,
    "standardAbbrev": "Sus",
    "title": "Susanna",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "versionBooks": {
      "LXX": "SusTh",
      "KJV": "Sus",
      "WEB": "Sus",
      "Brenton": "SusTh"
    },
    "extraAliases": [
      "SusTh",
      "Susanna (Theodotion)",
      "sus",
      "susanna",
      "susth"
    ]
  },
  {
    "code": "BEL",
    "slug": "bel-and-the-dragon",
    "order": 49,
    "standardAbbrev": "Bel",
    "title": "Bel and the Dragon",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "versionBooks": {
      "LXX": "BelTh",
      "KJV": "Bel",
      "WEB": "Bel",
      "Brenton": "BelTh"
    },
    "extraAliases": [
      "Bel and the Dragon (Theodotion)",
      "BelTh",
      "bel",
      "bel and the dragon",
      "belth"
    ]
  },
  {
    "code": "1MA",
    "slug": "1-maccabees",
    "order": 50,
    "standardAbbrev": "1Mac",
    "title": "1 Maccabees",
    "testament": "apocrypha",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "versionBooks": {
      "LXX": "1Mac",
      "KJV": "1Mac",
      "WEB": "1Mac",
      "Vulgate": "1Mac",
      "Brenton": "1Mac"
    },
    "extraAliases": [
      "1 Macc",
      "1 Maccabees",
      "1 maccabees",
      "1Mac",
      "1Macc",
      "1ma",
      "1mac",
      "1macc",
      "1maccabees",
      "I Maccabees",
      "i macc",
      "i maccabees"
    ]
  },
  {
    "code": "2MA",
    "slug": "2-maccabees",
    "order": 51,
    "standardAbbrev": "2Mac",
    "title": "2 Maccabees",
    "testament": "apocrypha",
    "totalChapters": 15,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15
    ],
    "versionBooks": {
      "LXX": "2Mac",
      "KJV": "2Mac",
      "WEB": "2Mac",
      "Vulgate": "2Mac",
      "Brenton": "2Mac"
    },
    "extraAliases": [
      "2 Macc",
      "2 Maccabees",
      "2 maccabees",
      "2Mac",
      "2Macc",
      "2ma",
      "2mac",
      "2macc",
      "2maccabees",
      "II Maccabees",
      "ii macc",
      "ii maccabees"
    ]
  },
  {
    "code": "3MA",
    "slug": "3-maccabees",
    "order": 52,
    "standardAbbrev": "3Mac",
    "title": "3 Maccabees",
    "testament": "apocrypha",
    "totalChapters": 7,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "versionBooks": {
      "LXX": "3Mac",
      "Brenton": "3Mac"
    },
    "extraAliases": [
      "3 Macc",
      "3 Maccabees",
      "3 maccabees",
      "3Mac",
      "3Macc",
      "3ma",
      "3mac",
      "3macc",
      "3maccabees",
      "III Maccabees",
      "iii maccabees"
    ]
  },
  {
    "code": "4MA",
    "slug": "4-maccabees",
    "order": 53,
    "standardAbbrev": "4Mac",
    "title": "4 Maccabees",
    "testament": "apocrypha",
    "totalChapters": 18,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18
    ],
    "versionBooks": {
      "LXX": "4Mac",
      "Brenton": "4Mac"
    },
    "extraAliases": [
      "4 Macc",
      "4 Maccabees",
      "4 maccabees",
      "4Mac",
      "4Macc",
      "4ma",
      "4mac",
      "4macc",
      "4maccabees",
      "IV Maccabees",
      "iv maccabees"
    ]
  },
  {
    "code": "1ES",
    "slug": "1-esdras",
    "order": 54,
    "standardAbbrev": "1Esdr",
    "title": "1 Esdras",
    "testament": "apocrypha",
    "totalChapters": 9,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9
    ],
    "extraAliases": [
      "1 Esdr",
      "1 Esdras",
      "1 esdras",
      "1Esd",
      "1es",
      "1esdr",
      "3 Ezra",
      "3 esdras",
      "EsdrA",
      "Greek Ezra",
      "i esdras"
    ]
  },
  {
    "code": "2ES",
    "slug": "2-esdras",
    "order": 55,
    "standardAbbrev": "2Esdr",
    "title": "2 Esdras",
    "testament": "apocrypha",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "extraAliases": [
      "2 Esdr",
      "2 Esdras",
      "2 esdras",
      "2Esd",
      "2es",
      "2esdr",
      "4 Ezra",
      "4 esdras",
      "EsdrB",
      "Ezra-Nehemiah (Greek)",
      "ii esdras"
    ]
  },
  {
    "code": "MAN",
    "slug": "prayer-of-manasseh",
    "order": 56,
    "standardAbbrev": "PrMan",
    "title": "Prayer of Manasseh",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "man",
      "prayer of manasseh",
      "prayer of manasses",
      "prman"
    ]
  },
  {
    "code": "PS2",
    "slug": "psalm-151",
    "order": 57,
    "standardAbbrev": "Ps151",
    "title": "Psalm 151",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "additional psalm",
      "ps151",
      "ps2",
      "psalm 151"
    ]
  },
  {
    "code": "ODA",
    "slug": "odes",
    "order": 58,
    "standardAbbrev": "Od",
    "title": "Odes",
    "testament": "apocrypha",
    "totalChapters": 14,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ],
    "extraAliases": [
      "od",
      "oda",
      "odes"
    ]
  },
  {
    "code": "PSS",
    "slug": "psalms-of-solomon",
    "order": 59,
    "standardAbbrev": "PsSol",
    "title": "Psalms of Solomon",
    "testament": "apocrypha",
    "totalChapters": 18,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18
    ],
    "extraAliases": [
      "Psalms of Solomon",
      "Pss. Sol.",
      "PssSol",
      "psalms of solomon",
      "pss",
      "pssol",
      "psssol"
    ]
  },
  {
    "code": "DAG",
    "slug": "daniel-old-greek",
    "order": 60,
    "standardAbbrev": "DanOG",
    "title": "Daniel (OG)",
    "testament": "apocrypha",
    "totalChapters": 12,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "versionBooks": {
      "LXX": "DanOG",
      "Brenton": "DanOG"
    },
    "extraAliases": [
      "DanOG",
      "Daniel (Old Greek)",
      "Greek Daniel",
      "dag",
      "daniel (old greek)"
    ]
  },
  {
    "code": "MAT",
    "slug": "matthew",
    "order": 60,
    "standardAbbrev": "Matt",
    "title": "Matthew",
    "testament": "nt",
    "totalChapters": 28,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28
    ],
    "extraAliases": [
      "mat",
      "matt",
      "matthew"
    ]
  },
  {
    "code": "MRK",
    "slug": "mark",
    "order": 61,
    "standardAbbrev": "Mark",
    "title": "Mark",
    "testament": "nt",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "extraAliases": [
      "mark",
      "mrk"
    ]
  },
  {
    "code": "SUG",
    "slug": "susanna-old-greek",
    "order": 61,
    "standardAbbrev": "SusOG",
    "title": "Susanna (OG)",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "versionBooks": {
      "LXX": "SusOG",
      "Brenton": "SusOG"
    },
    "extraAliases": [
      "SusOG",
      "Susanna (Old Greek)",
      "sug"
    ]
  },
  {
    "code": "BLG",
    "slug": "bel-and-the-dragon-old-greek",
    "order": 62,
    "standardAbbrev": "BelOG",
    "title": "Bel and the Dragon (OG)",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "versionBooks": {
      "LXX": "BelOG",
      "Brenton": "BelOG"
    },
    "extraAliases": [
      "Bel and the Dragon (Old Greek)",
      "BelOG",
      "blg"
    ]
  },
  {
    "code": "LUK",
    "slug": "luke",
    "order": 62,
    "standardAbbrev": "Luke",
    "title": "Luke",
    "testament": "nt",
    "totalChapters": 24,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24
    ],
    "extraAliases": [
      "luk",
      "luke"
    ]
  },
  {
    "code": "JHN",
    "slug": "john",
    "order": 63,
    "standardAbbrev": "John",
    "title": "John",
    "testament": "nt",
    "totalChapters": 21,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21
    ],
    "extraAliases": [
      "jhn",
      "john"
    ]
  },
  {
    "code": "LAO",
    "slug": "laodiceans",
    "order": 63,
    "standardAbbrev": "Lao",
    "title": "Laodiceans",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "Epistle to Laodiceans",
      "Laodiceans",
      "lao",
      "laodiceans"
    ]
  },
  {
    "code": "1EN",
    "slug": "1-enoch",
    "order": 64,
    "standardAbbrev": "1En",
    "title": "1 Enoch",
    "testament": "apocrypha",
    "totalChapters": 108,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108
    ],
    "extraAliases": [
      "1 enoch",
      "1en",
      "1enoch",
      "eno",
      "enoch"
    ]
  },
  {
    "code": "ACT",
    "slug": "acts",
    "order": 64,
    "standardAbbrev": "Acts",
    "title": "Acts",
    "testament": "nt",
    "totalChapters": 28,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28
    ],
    "extraAliases": [
      "act",
      "acts"
    ]
  },
  {
    "code": "2BA",
    "slug": "2-baruch",
    "order": 65,
    "standardAbbrev": "2Bar",
    "title": "2 Baruch",
    "testament": "apocrypha",
    "totalChapters": 77,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77
    ],
    "extraAliases": [
      "2 baruch",
      "2ba",
      "2baruch",
      "apbar",
      "apocalypse of baruch"
    ]
  },
  {
    "code": "ROM",
    "slug": "romans",
    "order": 65,
    "standardAbbrev": "Rom",
    "title": "Romans",
    "testament": "nt",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "extraAliases": [
      "rom",
      "romans"
    ]
  },
  {
    "code": "1CO",
    "slug": "1-corinthians",
    "order": 66,
    "standardAbbrev": "1_Cor",
    "title": "1 Corinthians",
    "testament": "nt",
    "totalChapters": 16,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ],
    "extraAliases": [
      "1 corinthians",
      "1_cor",
      "1co",
      "1cor",
      "1corinthians",
      "i cor",
      "i corinthians"
    ]
  },
  {
    "code": "EBA",
    "slug": "letter-of-baruch-a",
    "order": 66,
    "standardAbbrev": "EpBarA",
    "title": "Letter of Baruch (A)",
    "testament": "apocrypha",
    "totalChapters": 86,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86
    ],
    "extraAliases": [
      "eba",
      "epbar_a",
      "letter of baruch a",
      "letter_of_baruch_a"
    ]
  },
  {
    "code": "2CO",
    "slug": "2-corinthians",
    "order": 67,
    "standardAbbrev": "2_Cor",
    "title": "2 Corinthians",
    "testament": "nt",
    "totalChapters": 13,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13
    ],
    "extraAliases": [
      "2 corinthians",
      "2_cor",
      "2co",
      "2cor",
      "2corinthians",
      "ii cor",
      "ii corinthians"
    ]
  },
  {
    "code": "EBB",
    "slug": "letter-of-baruch-b",
    "order": 67,
    "standardAbbrev": "EpBarB",
    "title": "Letter of Baruch (B)",
    "testament": "apocrypha",
    "totalChapters": 87,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87
    ],
    "extraAliases": [
      "ebb",
      "epbar_b",
      "letter of baruch b",
      "letter_of_baruch_b"
    ]
  },
  {
    "code": "GAL",
    "slug": "galatians",
    "order": 68,
    "standardAbbrev": "Gal",
    "title": "Galatians",
    "testament": "nt",
    "totalChapters": 6,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "extraAliases": [
      "gal",
      "galatians"
    ]
  },
  {
    "code": "PSB",
    "slug": "psalm-151-b",
    "order": 68,
    "standardAbbrev": "Ps151B",
    "title": "Psalm 151 (B)",
    "testament": "apocrypha",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "apcps_b",
      "apocryphal_psalms_b",
      "psalm 151 b",
      "psb"
    ]
  },
  {
    "code": "EPH",
    "slug": "ephesians",
    "order": 69,
    "standardAbbrev": "Eph",
    "title": "Ephesians",
    "testament": "nt",
    "totalChapters": 6,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "extraAliases": [
      "eph",
      "ephesians"
    ]
  },
  {
    "code": "PHP",
    "slug": "philippians",
    "order": 70,
    "standardAbbrev": "Phil",
    "title": "Philippians",
    "testament": "nt",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "phil",
      "philippians",
      "php"
    ]
  },
  {
    "code": "COL",
    "slug": "colossians",
    "order": 71,
    "standardAbbrev": "Col",
    "title": "Colossians",
    "testament": "nt",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "col",
      "colossians"
    ]
  },
  {
    "code": "1TH",
    "slug": "1-thessalonians",
    "order": 72,
    "standardAbbrev": "1_Thess",
    "title": "1 Thessalonians",
    "testament": "nt",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "1 thessalonians",
      "1_thess",
      "1th",
      "1thess",
      "i thess",
      "i thessalonians"
    ]
  },
  {
    "code": "2TH",
    "slug": "2-thessalonians",
    "order": 73,
    "standardAbbrev": "2_Thess",
    "title": "2 Thessalonians",
    "testament": "nt",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "2 thessalonians",
      "2_thess",
      "2th",
      "2thess",
      "ii thess",
      "ii thessalonians"
    ]
  },
  {
    "code": "1TI",
    "slug": "1-timothy",
    "order": 74,
    "standardAbbrev": "1_Tim",
    "title": "1 Timothy",
    "testament": "nt",
    "totalChapters": 6,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "extraAliases": [
      "1 timothy",
      "1_tim",
      "1ti",
      "1tim",
      "i tim",
      "i timothy"
    ]
  },
  {
    "code": "2TI",
    "slug": "2-timothy",
    "order": 75,
    "standardAbbrev": "2_Tim",
    "title": "2 Timothy",
    "testament": "nt",
    "totalChapters": 4,
    "chapters": [
      1,
      2,
      3,
      4
    ],
    "extraAliases": [
      "2 timothy",
      "2_tim",
      "2ti",
      "2tim",
      "ii tim",
      "ii timothy"
    ]
  },
  {
    "code": "TIT",
    "slug": "titus",
    "order": 76,
    "standardAbbrev": "Titus",
    "title": "Titus",
    "testament": "nt",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "tit",
      "titus"
    ]
  },
  {
    "code": "PHM",
    "slug": "philemon",
    "order": 77,
    "standardAbbrev": "Phlm",
    "title": "Philemon",
    "testament": "nt",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "philemon",
      "phlm",
      "phm"
    ]
  },
  {
    "code": "HEB",
    "slug": "hebrews",
    "order": 78,
    "standardAbbrev": "Heb",
    "title": "Hebrews",
    "testament": "nt",
    "totalChapters": 13,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13
    ],
    "extraAliases": [
      "heb",
      "hebrews"
    ]
  },
  {
    "code": "JAS",
    "slug": "james",
    "order": 79,
    "standardAbbrev": "Jas",
    "title": "James",
    "testament": "nt",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "james",
      "jas"
    ]
  },
  {
    "code": "1PE",
    "slug": "1-peter",
    "order": 80,
    "standardAbbrev": "1_Pet",
    "title": "1 Peter",
    "testament": "nt",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "1 peter",
      "1_pet",
      "1pe",
      "1pet",
      "i pet",
      "i peter"
    ]
  },
  {
    "code": "2PE",
    "slug": "2-peter",
    "order": 81,
    "standardAbbrev": "2_Pet",
    "title": "2 Peter",
    "testament": "nt",
    "totalChapters": 3,
    "chapters": [
      1,
      2,
      3
    ],
    "extraAliases": [
      "2 peter",
      "2_pet",
      "2pe",
      "2pet",
      "ii pet",
      "ii peter"
    ]
  },
  {
    "code": "1JN",
    "slug": "1-john",
    "order": 82,
    "standardAbbrev": "1_John",
    "title": "1 John",
    "testament": "nt",
    "totalChapters": 5,
    "chapters": [
      1,
      2,
      3,
      4,
      5
    ],
    "extraAliases": [
      "1 john",
      "1_john",
      "1jn",
      "1john",
      "i john"
    ]
  },
  {
    "code": "2JN",
    "slug": "2-john",
    "order": 83,
    "standardAbbrev": "2_John",
    "title": "2 John",
    "testament": "nt",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "2 john",
      "2_john",
      "2jn",
      "2john",
      "ii john"
    ]
  },
  {
    "code": "3JN",
    "slug": "3-john",
    "order": 84,
    "standardAbbrev": "3_John",
    "title": "3 John",
    "testament": "nt",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "3 john",
      "3_john",
      "3jn",
      "3john",
      "iii john"
    ]
  },
  {
    "code": "JUD",
    "slug": "jude",
    "order": 85,
    "standardAbbrev": "Jude",
    "title": "Jude",
    "testament": "nt",
    "totalChapters": 1,
    "chapters": [
      1
    ],
    "extraAliases": [
      "jud",
      "jude"
    ]
  },
  {
    "code": "REV",
    "slug": "revelation",
    "order": 86,
    "standardAbbrev": "Rev",
    "title": "Revelation",
    "testament": "nt",
    "totalChapters": 22,
    "chapters": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22
    ],
    "extraAliases": [
      "rev",
      "revelation",
      "revelation of john"
    ]
  }
];

export const VERSION_AVAILABLE_BOOKS: Record<string, string[]> = {
  "Brenton": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "TobBA",
    "Jdt",
    "AddEsth",
    "Wis",
    "Sir",
    "Bar",
    "SusTh",
    "BelTh",
    "1Mac",
    "2Mac",
    "1Esdr",
    "PrMan",
    "3Mac",
    "4Mac",
    "DanTh"
  ],
  "Douay": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Dan",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Tob",
    "Jdt",
    "Wis",
    "Sir",
    "Bar",
    "Sus",
    "Bel",
    "1Mac",
    "2Mac",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "KJV": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Dan",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "1Esdr",
    "2Esdr",
    "Tob",
    "Jdt",
    "AddEsth",
    "Wis",
    "Sir",
    "Bar",
    "PrAzar",
    "Sus",
    "Bel",
    "PrMan",
    "1Mac",
    "2Mac",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "Luther1912": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Dan",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Tob",
    "Jdt",
    "AddEsth",
    "Wis",
    "Sir",
    "Bar",
    "EpJer",
    "PrAzar",
    "Sus",
    "Bel",
    "1Mac",
    "2Mac",
    "PrMan",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "OpenGNT": [
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "Peshitta": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Job",
    "Josh",
    "Judg",
    "1Sam",
    "2Sam",
    "Ps",
    "1Kgs",
    "2Kgs",
    "Prov",
    "Wis",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "EpJer",
    "Bar",
    "Ezek",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Dan",
    "Bel",
    "Ruth",
    "Sus",
    "Esth",
    "Jdt",
    "Sir",
    "1Chr",
    "2Chr",
    "2Esdr",
    "Ezra",
    "Neh",
    "1Mac",
    "2Mac",
    "3Mac",
    "4Mac",
    "Od",
    "PrMan",
    "Ps151",
    "Ps151B",
    "PsSol",
    "Tob",
    "1Esdr",
    "2Bar",
    "EpBarA",
    "EpBarB",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "SBLGNT": [
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "LXX": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "1Esdr",
    "2Esdr",
    "Ps",
    "Prov",
    "Qoh",
    "Cant",
    "Job",
    "Wis",
    "Sir",
    "Esth",
    "Jdt",
    "TobBA",
    "TobS",
    "Hos",
    "Amos",
    "Mic",
    "Joel",
    "Obad",
    "Jonah",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Isa",
    "Jer",
    "Bar",
    "Lam",
    "EpJer",
    "Ezek",
    "DanOG",
    "DanTh",
    "SusOG",
    "SusTh",
    "BelOG",
    "BelTh",
    "1Mac",
    "2Mac",
    "3Mac",
    "4Mac",
    "PsSol",
    "Od",
    "1En"
  ],
  "Vamvas": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Dan",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "Vulgate": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Tob",
    "Jdt",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Wis",
    "Sir",
    "Isa",
    "Jer",
    "Lam",
    "Bar",
    "Ezek",
    "Dan",
    "Sus",
    "Bel",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "1Mac",
    "2Mac",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev",
    "PrMan",
    "1Esdr",
    "2Esdr",
    "Ps151",
    "Lao"
  ],
  "WEB": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "Ruth",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "1Chr",
    "2Chr",
    "Ezra",
    "Neh",
    "Esth",
    "Job",
    "Ps",
    "Prov",
    "Eccl",
    "Song",
    "Isa",
    "Jer",
    "Lam",
    "Ezek",
    "Dan",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Tob",
    "Jdt",
    "AddEsth",
    "Wis",
    "Sir",
    "Bar",
    "1Mac",
    "2Mac",
    "1Esdr",
    "PrMan",
    "Ps151",
    "3Mac",
    "2Esdr",
    "4Mac",
    "DanOG",
    "Matt",
    "Mark",
    "Luke",
    "John",
    "Acts",
    "Rom",
    "1_Cor",
    "2_Cor",
    "Gal",
    "Eph",
    "Phil",
    "Col",
    "1_Thess",
    "2_Thess",
    "1_Tim",
    "2_Tim",
    "Titus",
    "Phlm",
    "Heb",
    "Jas",
    "1_Pet",
    "2_Pet",
    "1_John",
    "2_John",
    "3_John",
    "Jude",
    "Rev"
  ],
  "WLC": [
    "Gen",
    "Exod",
    "Lev",
    "Num",
    "Deut",
    "Josh",
    "Judg",
    "1Sam",
    "2Sam",
    "1Kgs",
    "2Kgs",
    "Isa",
    "Jer",
    "Ezek",
    "Hos",
    "Joel",
    "Amos",
    "Obad",
    "Jonah",
    "Mic",
    "Nah",
    "Hab",
    "Zeph",
    "Hag",
    "Zech",
    "Mal",
    "Ps",
    "Prov",
    "Job",
    "Cant",
    "Ruth",
    "Lam",
    "Qoh",
    "Esth",
    "Dan",
    "Ezra",
    "Neh",
    "1Chr",
    "2Chr"
  ]
};

export const VERSION_CANONICAL_CODES: Record<string, string[]> = {
  "Brenton": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "TOB",
    "JDT",
    "ESG",
    "WIS",
    "SIR",
    "BAR",
    "SUS",
    "BEL",
    "1MA",
    "2MA",
    "1ES",
    "MAN",
    "3MA",
    "4MA",
    "DAN"
  ],
  "Douay": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "DAN",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "TOB",
    "JDT",
    "WIS",
    "SIR",
    "BAR",
    "SUS",
    "BEL",
    "1MA",
    "2MA",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "KJV": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "DAN",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "1ES",
    "2ES",
    "TOB",
    "JDT",
    "ESG",
    "WIS",
    "SIR",
    "BAR",
    "S3Y",
    "SUS",
    "BEL",
    "MAN",
    "1MA",
    "2MA",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "Luther1912": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "DAN",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "TOB",
    "JDT",
    "ESG",
    "WIS",
    "SIR",
    "BAR",
    "LJE",
    "S3Y",
    "SUS",
    "BEL",
    "1MA",
    "2MA",
    "MAN",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "OpenGNT": [
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "Peshitta": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOB",
    "JOS",
    "JDG",
    "1SA",
    "2SA",
    "PSA",
    "1KI",
    "2KI",
    "PRO",
    "WIS",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "LJE",
    "BAR",
    "EZK",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "DAN",
    "BEL",
    "RUT",
    "SUS",
    "EST",
    "JDT",
    "SIR",
    "1CH",
    "2CH",
    "2ES",
    "EZR",
    "NEH",
    "1MA",
    "2MA",
    "3MA",
    "4MA",
    "ODA",
    "MAN",
    "PS2",
    "PSB",
    "PSS",
    "TOB",
    "1ES",
    "2BA",
    "EBA",
    "EBB",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "SBLGNT": [
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "LXX": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "1ES",
    "EZR",
    "NEH",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "JOB",
    "WIS",
    "SIR",
    "EST",
    "JDT",
    "TOB",
    "HOS",
    "AMO",
    "MIC",
    "JOL",
    "OBA",
    "JON",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "ISA",
    "JER",
    "BAR",
    "LAM",
    "LJE",
    "EZK",
    "DAG",
    "DAN",
    "SUG",
    "SUS",
    "BLG",
    "BEL",
    "1MA",
    "2MA",
    "3MA",
    "4MA",
    "PSS",
    "ODA",
    "1EN"
  ],
  "Vamvas": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "DAN",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "Vulgate": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "TOB",
    "JDT",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "WIS",
    "SIR",
    "ISA",
    "JER",
    "LAM",
    "BAR",
    "EZK",
    "DAN",
    "SUS",
    "BEL",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "1MA",
    "2MA",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV",
    "MAN",
    "1ES",
    "2ES",
    "PS2",
    "LAO"
  ],
  "WEB": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "RUT",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "1CH",
    "2CH",
    "EZR",
    "NEH",
    "EST",
    "JOB",
    "PSA",
    "PRO",
    "ECC",
    "SNG",
    "ISA",
    "JER",
    "LAM",
    "EZK",
    "DAN",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "TOB",
    "JDT",
    "ESG",
    "WIS",
    "SIR",
    "BAR",
    "1MA",
    "2MA",
    "1ES",
    "MAN",
    "PS2",
    "3MA",
    "2ES",
    "4MA",
    "DAG",
    "MAT",
    "MRK",
    "LUK",
    "JHN",
    "ACT",
    "ROM",
    "1CO",
    "2CO",
    "GAL",
    "EPH",
    "PHP",
    "COL",
    "1TH",
    "2TH",
    "1TI",
    "2TI",
    "TIT",
    "PHM",
    "HEB",
    "JAS",
    "1PE",
    "2PE",
    "1JN",
    "2JN",
    "3JN",
    "JUD",
    "REV"
  ],
  "WLC": [
    "GEN",
    "EXO",
    "LEV",
    "NUM",
    "DEU",
    "JOS",
    "JDG",
    "1SA",
    "2SA",
    "1KI",
    "2KI",
    "ISA",
    "JER",
    "EZK",
    "HOS",
    "JOL",
    "AMO",
    "OBA",
    "JON",
    "MIC",
    "NAM",
    "HAB",
    "ZEP",
    "HAG",
    "ZEC",
    "MAL",
    "PSA",
    "PRO",
    "JOB",
    "SNG",
    "RUT",
    "LAM",
    "ECC",
    "EST",
    "DAN",
    "EZR",
    "NEH",
    "1CH",
    "2CH"
  ]
};

export const VERSION_CHAPTER_OVERRIDES: Record<string, Partial<Record<string, number[]>>> = {
  "Brenton": {
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "EZR": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23
    ],
    "MAL": [
      1,
      2,
      3
    ],
    "PRO": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      31
    ],
    "PSA": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      128,
      129,
      130,
      131,
      132,
      133,
      134,
      135,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      144,
      145,
      146,
      147,
      148,
      149,
      150,
      151
    ]
  },
  "Douay": {
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "DAN": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      14
    ],
    "EST": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ]
  },
  "KJV": {
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "ESG": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ]
  },
  "Luther1912": {
    "ESG": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ]
  },
  "Peshitta": {
    "2ES": [
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ],
    "EBA": [
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86
    ],
    "EBB": [
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87
    ],
    "ODA": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "PS2": [
      151,
      152,
      153,
      154,
      155
    ],
    "PSB": [
      151
    ]
  },
  "LXX": {
    "1EN": [
      1,
      2,
      3,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      89,
      97
    ],
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "LAM": [
      0,
      1,
      2,
      3,
      4,
      5
    ],
    "MAL": [
      1,
      2,
      3
    ],
    "PRO": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ],
    "PSA": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      99,
      100,
      101,
      102,
      103,
      104,
      105,
      106,
      107,
      108,
      109,
      110,
      111,
      112,
      113,
      114,
      115,
      116,
      117,
      118,
      119,
      120,
      121,
      122,
      123,
      124,
      125,
      126,
      127,
      128,
      129,
      130,
      131,
      132,
      133,
      134,
      135,
      136,
      137,
      138,
      139,
      140,
      141,
      142,
      143,
      144,
      145,
      146,
      147,
      148,
      149,
      150,
      151
    ],
    "SIR": [
      0,
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51
    ]
  },
  "Vulgate": {
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "DAN": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      14
    ],
    "EST": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16
    ]
  },
  "WEB": {
    "BAR": [
      1,
      2,
      3,
      4,
      5,
      6
    ],
    "DAG": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14
    ]
  }
};

export const RECENSION_PAIRS: Record<string, string> = {
  "DAG": "DAN",
  "SUG": "SUS",
  "BLG": "BEL"
};

export const DB_NATIVE_BOOKS: Record<string, Partial<Record<string, string[]>>> = {
  "brenton-lxx": {
    "1CH": [
      "1CH"
    ],
    "1ES": [
      "1ES"
    ],
    "1KI": [
      "1KI"
    ],
    "1MA": [
      "1MA"
    ],
    "1SA": [
      "1SA"
    ],
    "2CH": [
      "2CH"
    ],
    "2KI": [
      "2KI"
    ],
    "2MA": [
      "2MA"
    ],
    "2SA": [
      "2SA"
    ],
    "3MA": [
      "3MA"
    ],
    "4MA": [
      "4MA"
    ],
    "AMO": [
      "AMO"
    ],
    "BAR": [
      "BAR",
      "LJE"
    ],
    "BEL": [
      "BelTh"
    ],
    "DAN": [
      "DanTh"
    ],
    "DEU": [
      "DEU"
    ],
    "ECC": [
      "ECC"
    ],
    "ESG": [
      "ESG"
    ],
    "EXO": [
      "EXO"
    ],
    "EZK": [
      "EZK"
    ],
    "EZR": [
      "EZR"
    ],
    "GEN": [
      "GEN"
    ],
    "HAB": [
      "HAB"
    ],
    "HAG": [
      "HAG"
    ],
    "HOS": [
      "HOS"
    ],
    "ISA": [
      "ISA"
    ],
    "JDG": [
      "JDG"
    ],
    "JDT": [
      "JDT"
    ],
    "JER": [
      "JER"
    ],
    "JOB": [
      "JOB"
    ],
    "JOL": [
      "JOL"
    ],
    "JON": [
      "JON"
    ],
    "JOS": [
      "JOS"
    ],
    "LAM": [
      "LAM"
    ],
    "LEV": [
      "LEV"
    ],
    "MAL": [
      "MAL"
    ],
    "MAN": [
      "MAN"
    ],
    "MIC": [
      "MIC"
    ],
    "NAM": [
      "NAM"
    ],
    "NEH": [
      "NEH"
    ],
    "NUM": [
      "NUM"
    ],
    "OBA": [
      "OBA"
    ],
    "PRO": [
      "PRO"
    ],
    "PSA": [
      "PSA"
    ],
    "RUT": [
      "RUT"
    ],
    "SIR": [
      "SIR"
    ],
    "SNG": [
      "SNG"
    ],
    "SUS": [
      "SusTh"
    ],
    "TOB": [
      "TobBA"
    ],
    "WIS": [
      "WIS"
    ],
    "ZEC": [
      "ZEC"
    ],
    "ZEP": [
      "ZEP"
    ]
  },
  "douay": {
    "1CH": [
      "1CH"
    ],
    "1CO": [
      "1CO"
    ],
    "1JN": [
      "1JN"
    ],
    "1KI": [
      "1KI"
    ],
    "1MA": [
      "1MA"
    ],
    "1PE": [
      "1PE"
    ],
    "1SA": [
      "1SA"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CH": [
      "2CH"
    ],
    "2CO": [
      "2CO"
    ],
    "2JN": [
      "2JN"
    ],
    "2KI": [
      "2KI"
    ],
    "2MA": [
      "2MA"
    ],
    "2PE": [
      "2PE"
    ],
    "2SA": [
      "2SA"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "ACT": [
      "ACT"
    ],
    "AMO": [
      "AMO"
    ],
    "BAR": [
      "BAR"
    ],
    "BEL": [
      "DAN"
    ],
    "COL": [
      "COL"
    ],
    "DAN": [
      "DAN"
    ],
    "DEU": [
      "DEU"
    ],
    "ECC": [
      "ECC"
    ],
    "EPH": [
      "EPH"
    ],
    "EST": [
      "EST"
    ],
    "EXO": [
      "EXO"
    ],
    "EZK": [
      "EZK"
    ],
    "EZR": [
      "EZR"
    ],
    "GAL": [
      "GAL"
    ],
    "GEN": [
      "GEN"
    ],
    "HAB": [
      "HAB"
    ],
    "HAG": [
      "HAG"
    ],
    "HEB": [
      "HEB"
    ],
    "HOS": [
      "HOS"
    ],
    "ISA": [
      "ISA"
    ],
    "JAS": [
      "JAS"
    ],
    "JDG": [
      "JDG"
    ],
    "JDT": [
      "JDT"
    ],
    "JER": [
      "JER"
    ],
    "JHN": [
      "JHN"
    ],
    "JOB": [
      "JOB"
    ],
    "JOL": [
      "JOL"
    ],
    "JON": [
      "JON"
    ],
    "JOS": [
      "JOS"
    ],
    "JUD": [
      "JUD"
    ],
    "LAM": [
      "LAM"
    ],
    "LEV": [
      "LEV"
    ],
    "LUK": [
      "LUK"
    ],
    "MAL": [
      "MAL"
    ],
    "MAT": [
      "MAT"
    ],
    "MIC": [
      "MIC"
    ],
    "MRK": [
      "MRK"
    ],
    "NAM": [
      "NAM"
    ],
    "NEH": [
      "NEH"
    ],
    "NUM": [
      "NUM"
    ],
    "OBA": [
      "OBA"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "PRO": [
      "PRO"
    ],
    "PSA": [
      "PSA"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "RUT": [
      "RUT"
    ],
    "SIR": [
      "SIR"
    ],
    "SNG": [
      "SNG"
    ],
    "SUS": [
      "DAN"
    ],
    "TIT": [
      "TIT"
    ],
    "TOB": [
      "TOB"
    ],
    "WIS": [
      "WIS"
    ],
    "ZEC": [
      "ZEC"
    ],
    "ZEP": [
      "ZEP"
    ]
  },
  "kjv": {
    "1CH": [
      "1Chr"
    ],
    "1CO": [
      "1_Cor"
    ],
    "1ES": [
      "1Esdr"
    ],
    "1JN": [
      "1_John"
    ],
    "1KI": [
      "1Kgs"
    ],
    "1MA": [
      "1Mac"
    ],
    "1PE": [
      "1_Pet"
    ],
    "1SA": [
      "1Sam"
    ],
    "1TH": [
      "1_Thess"
    ],
    "1TI": [
      "1_Tim"
    ],
    "2CH": [
      "2Chr"
    ],
    "2CO": [
      "2_Cor"
    ],
    "2ES": [
      "2Esdr"
    ],
    "2JN": [
      "2_John"
    ],
    "2KI": [
      "2Kgs"
    ],
    "2MA": [
      "2Mac"
    ],
    "2PE": [
      "2_Pet"
    ],
    "2SA": [
      "2Sam"
    ],
    "2TH": [
      "2_Thess"
    ],
    "2TI": [
      "2_Tim"
    ],
    "3JN": [
      "3_John"
    ],
    "ACT": [
      "Acts"
    ],
    "AMO": [
      "Amos"
    ],
    "BAR": [
      "Bar"
    ],
    "BEL": [
      "Bel"
    ],
    "COL": [
      "Col"
    ],
    "DAN": [
      "Dan"
    ],
    "DEU": [
      "Deut"
    ],
    "ECC": [
      "Eccl"
    ],
    "EPH": [
      "Eph"
    ],
    "ESG": [
      "AddEsth"
    ],
    "EST": [
      "Esth"
    ],
    "EXO": [
      "Exod"
    ],
    "EZK": [
      "Ezek"
    ],
    "EZR": [
      "Ezra"
    ],
    "GAL": [
      "Gal"
    ],
    "GEN": [
      "Gen"
    ],
    "HAB": [
      "Hab"
    ],
    "HAG": [
      "Hag"
    ],
    "HEB": [
      "Heb"
    ],
    "HOS": [
      "Hos"
    ],
    "ISA": [
      "Isa"
    ],
    "JAS": [
      "Jas"
    ],
    "JDG": [
      "Judg"
    ],
    "JDT": [
      "Jdt"
    ],
    "JER": [
      "Jer"
    ],
    "JHN": [
      "John"
    ],
    "JOB": [
      "Job"
    ],
    "JOL": [
      "Joel"
    ],
    "JON": [
      "Jonah"
    ],
    "JOS": [
      "Josh"
    ],
    "JUD": [
      "Jude"
    ],
    "LAM": [
      "Lam"
    ],
    "LEV": [
      "Lev"
    ],
    "LUK": [
      "Luke"
    ],
    "MAL": [
      "Mal"
    ],
    "MAN": [
      "PrMan"
    ],
    "MAT": [
      "Matt"
    ],
    "MIC": [
      "Mic"
    ],
    "MRK": [
      "Mark"
    ],
    "NAM": [
      "Nah"
    ],
    "NEH": [
      "Neh"
    ],
    "NUM": [
      "Num"
    ],
    "OBA": [
      "Obad"
    ],
    "PHM": [
      "Phlm"
    ],
    "PHP": [
      "Phil"
    ],
    "PRO": [
      "Prov"
    ],
    "PSA": [
      "Ps"
    ],
    "REV": [
      "Rev"
    ],
    "ROM": [
      "Rom"
    ],
    "RUT": [
      "Ruth"
    ],
    "S3Y": [
      "PrAzar"
    ],
    "SIR": [
      "Sir"
    ],
    "SNG": [
      "Song"
    ],
    "SUS": [
      "Sus"
    ],
    "TIT": [
      "Titus"
    ],
    "TOB": [
      "Tob"
    ],
    "WIS": [
      "Wis"
    ],
    "ZEC": [
      "Zech"
    ],
    "ZEP": [
      "Zeph"
    ]
  },
  "luther1912": {
    "1CH": [
      "1CH"
    ],
    "1CO": [
      "1CO"
    ],
    "1JN": [
      "1JN"
    ],
    "1KI": [
      "1KI"
    ],
    "1MA": [
      "1MA"
    ],
    "1PE": [
      "1PE"
    ],
    "1SA": [
      "1SA"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CH": [
      "2CH"
    ],
    "2CO": [
      "2CO"
    ],
    "2JN": [
      "2JN"
    ],
    "2KI": [
      "2KI"
    ],
    "2MA": [
      "2MA"
    ],
    "2PE": [
      "2PE"
    ],
    "2SA": [
      "2SA"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "ACT": [
      "ACT"
    ],
    "AMO": [
      "AMO"
    ],
    "BAR": [
      "BAR"
    ],
    "BEL": [
      "BEL"
    ],
    "COL": [
      "COL"
    ],
    "DAN": [
      "DAN"
    ],
    "DEU": [
      "DEU"
    ],
    "ECC": [
      "ECC"
    ],
    "EPH": [
      "EPH"
    ],
    "ESG": [
      "ESG"
    ],
    "EST": [
      "EST"
    ],
    "EXO": [
      "EXO"
    ],
    "EZK": [
      "EZK"
    ],
    "EZR": [
      "EZR"
    ],
    "GAL": [
      "GAL"
    ],
    "GEN": [
      "GEN"
    ],
    "HAB": [
      "HAB"
    ],
    "HAG": [
      "HAG"
    ],
    "HEB": [
      "HEB"
    ],
    "HOS": [
      "HOS"
    ],
    "ISA": [
      "ISA"
    ],
    "JAS": [
      "JAS"
    ],
    "JDG": [
      "JDG"
    ],
    "JDT": [
      "JDT"
    ],
    "JER": [
      "JER"
    ],
    "JHN": [
      "JHN"
    ],
    "JOB": [
      "JOB"
    ],
    "JOL": [
      "JOL"
    ],
    "JON": [
      "JON"
    ],
    "JOS": [
      "JOS"
    ],
    "JUD": [
      "JUD"
    ],
    "LAM": [
      "LAM"
    ],
    "LEV": [
      "LEV"
    ],
    "LJE": [
      "LJE"
    ],
    "LUK": [
      "LUK"
    ],
    "MAL": [
      "MAL"
    ],
    "MAN": [
      "MAN"
    ],
    "MAT": [
      "MAT"
    ],
    "MIC": [
      "MIC"
    ],
    "MRK": [
      "MRK"
    ],
    "NAM": [
      "NAM"
    ],
    "NEH": [
      "NEH"
    ],
    "NUM": [
      "NUM"
    ],
    "OBA": [
      "OBA"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "PRO": [
      "PRO"
    ],
    "PSA": [
      "PSA"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "RUT": [
      "RUT"
    ],
    "S3Y": [
      "S3Y"
    ],
    "SIR": [
      "SIR"
    ],
    "SNG": [
      "SNG"
    ],
    "SUS": [
      "SUS"
    ],
    "TIT": [
      "TIT"
    ],
    "TOB": [
      "TOB"
    ],
    "WIS": [
      "WIS"
    ],
    "ZEC": [
      "ZEC"
    ],
    "ZEP": [
      "ZEP"
    ]
  },
  "ognt": {
    "1CO": [
      "1CO"
    ],
    "1JN": [
      "1JN"
    ],
    "1PE": [
      "1PE"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CO": [
      "2CO"
    ],
    "2JN": [
      "2JN"
    ],
    "2PE": [
      "2PE"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "ACT": [
      "ACT"
    ],
    "COL": [
      "COL"
    ],
    "EPH": [
      "EPH"
    ],
    "GAL": [
      "GAL"
    ],
    "HEB": [
      "HEB"
    ],
    "JAS": [
      "JAS"
    ],
    "JHN": [
      "JHN"
    ],
    "JUD": [
      "JUD"
    ],
    "LUK": [
      "LUK"
    ],
    "MAT": [
      "MAT"
    ],
    "MRK": [
      "MRK"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "TIT": [
      "TIT"
    ]
  },
  "peshitta": {
    "1CH": [
      "Chr1"
    ],
    "1CO": [
      "1Cor"
    ],
    "1ES": [
      "Esr3"
    ],
    "1JN": [
      "1John"
    ],
    "1KI": [
      "Rg1"
    ],
    "1MA": [
      "Mc1_A",
      "Mc1_B"
    ],
    "1PE": [
      "1Peter"
    ],
    "1SA": [
      "Sm1"
    ],
    "1TH": [
      "1Thess"
    ],
    "1TI": [
      "1Tim"
    ],
    "2BA": [
      "ApBar"
    ],
    "2CH": [
      "Chr2"
    ],
    "2CO": [
      "2Cor"
    ],
    "2ES": [
      "Esr4"
    ],
    "2JN": [
      "2John"
    ],
    "2KI": [
      "Rg2"
    ],
    "2MA": [
      "Mc2"
    ],
    "2PE": [
      "2Peter"
    ],
    "2SA": [
      "Sm2"
    ],
    "2TH": [
      "2Thess"
    ],
    "2TI": [
      "2Tim"
    ],
    "3JN": [
      "3John"
    ],
    "3MA": [
      "Mc3"
    ],
    "4MA": [
      "Mc4"
    ],
    "ACT": [
      "Acts"
    ],
    "AMO": [
      "Am"
    ],
    "BAR": [
      "Bar"
    ],
    "BEL": [
      "BelDr"
    ],
    "COL": [
      "Col"
    ],
    "DAN": [
      "Dn"
    ],
    "DEU": [
      "Dt"
    ],
    "EBA": [
      "EpBar_A"
    ],
    "EBB": [
      "EpBar_B"
    ],
    "ECC": [
      "Ec"
    ],
    "EPH": [
      "Eph"
    ],
    "EST": [
      "Est"
    ],
    "EXO": [
      "Ex"
    ],
    "EZK": [
      "Ez"
    ],
    "EZR": [
      "Ezr"
    ],
    "GAL": [
      "Gal"
    ],
    "GEN": [
      "Gn"
    ],
    "HAB": [
      "Hb"
    ],
    "HAG": [
      "Hg"
    ],
    "HEB": [
      "Heb"
    ],
    "HOS": [
      "Hs"
    ],
    "ISA": [
      "Is"
    ],
    "JAS": [
      "James"
    ],
    "JDG": [
      "Jd"
    ],
    "JDT": [
      "Jdt"
    ],
    "JER": [
      "Jr"
    ],
    "JHN": [
      "John"
    ],
    "JOB": [
      "Jb"
    ],
    "JOL": [
      "Jl"
    ],
    "JON": [
      "Jon"
    ],
    "JOS": [
      "Jos"
    ],
    "JUD": [
      "Jude"
    ],
    "LAM": [
      "Thr"
    ],
    "LEV": [
      "Lv"
    ],
    "LJE": [
      "EpJr"
    ],
    "LUK": [
      "Luke"
    ],
    "MAL": [
      "Ml"
    ],
    "MAN": [
      "OrM_A",
      "OrM_B"
    ],
    "MAT": [
      "Matt"
    ],
    "MIC": [
      "Mi"
    ],
    "MRK": [
      "Mark"
    ],
    "NAM": [
      "Na"
    ],
    "NEH": [
      "Neh"
    ],
    "NUM": [
      "Nm"
    ],
    "OBA": [
      "Ob"
    ],
    "ODA": [
      "Oda"
    ],
    "PHM": [
      "Phlm"
    ],
    "PHP": [
      "Phil"
    ],
    "PRO": [
      "Pr"
    ],
    "PS2": [
      "ApcPs",
      "ApcPs_A"
    ],
    "PSA": [
      "Ps"
    ],
    "PSB": [
      "ApcPs_B"
    ],
    "PSS": [
      "PsS"
    ],
    "REV": [
      "Rev"
    ],
    "ROM": [
      "Rom"
    ],
    "RUT": [
      "Ru"
    ],
    "SIR": [
      "Sir"
    ],
    "SNG": [
      "Ct"
    ],
    "SUS": [
      "Sus"
    ],
    "TIT": [
      "Titus"
    ],
    "TOB": [
      "Tb_A",
      "Tb_B"
    ],
    "WIS": [
      "Sap"
    ],
    "ZEC": [
      "Sa"
    ],
    "ZEP": [
      "Zf"
    ]
  },
  "sblgnt": {
    "1CO": [
      "1CO"
    ],
    "1JN": [
      "1JN"
    ],
    "1PE": [
      "1PE"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CO": [
      "2CO"
    ],
    "2JN": [
      "2JN"
    ],
    "2PE": [
      "2PE"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "ACT": [
      "ACT"
    ],
    "COL": [
      "COL"
    ],
    "EPH": [
      "EPH"
    ],
    "GAL": [
      "GAL"
    ],
    "HEB": [
      "HEB"
    ],
    "JAS": [
      "JAS"
    ],
    "JHN": [
      "JHN"
    ],
    "JUD": [
      "JUD"
    ],
    "LUK": [
      "LUK"
    ],
    "MAT": [
      "MAT"
    ],
    "MRK": [
      "MRK"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "TIT": [
      "TIT"
    ]
  },
  "swete_lxx": {
    "1CH": [
      "1Chr"
    ],
    "1EN": [
      "1En"
    ],
    "1ES": [
      "1Esdr"
    ],
    "1KI": [
      "1Kgs"
    ],
    "1MA": [
      "1Mac"
    ],
    "1SA": [
      "1Sam"
    ],
    "2CH": [
      "2Chr"
    ],
    "2KI": [
      "2Kgs"
    ],
    "2MA": [
      "2Mac"
    ],
    "2SA": [
      "2Sam"
    ],
    "3MA": [
      "3Mac"
    ],
    "4MA": [
      "4Mac"
    ],
    "AMO": [
      "Amos"
    ],
    "BAR": [
      "Bar",
      "EpJer"
    ],
    "BEL": [
      "BelTh"
    ],
    "BLG": [
      "Bel"
    ],
    "DAG": [
      "Dan"
    ],
    "DAN": [
      "DanTh"
    ],
    "DEU": [
      "Deut"
    ],
    "ECC": [
      "Qoh"
    ],
    "EST": [
      "Esth"
    ],
    "EXO": [
      "Exod"
    ],
    "EZK": [
      "Ezek"
    ],
    "EZR": [
      "2Esdr"
    ],
    "GEN": [
      "Gen"
    ],
    "HAB": [
      "Hab"
    ],
    "HAG": [
      "Hag"
    ],
    "HOS": [
      "Hos"
    ],
    "ISA": [
      "Isa"
    ],
    "JDG": [
      "Judg"
    ],
    "JDT": [
      "Jdt"
    ],
    "JER": [
      "Jer"
    ],
    "JOB": [
      "Job"
    ],
    "JOL": [
      "Joel"
    ],
    "JON": [
      "Jonah"
    ],
    "JOS": [
      "Josh"
    ],
    "LAM": [
      "Lam"
    ],
    "LEV": [
      "Lev"
    ],
    "LJE": [
      "EpJer"
    ],
    "MAL": [
      "Mal"
    ],
    "MIC": [
      "Mic"
    ],
    "NAM": [
      "Nah"
    ],
    "NEH": [
      "2Esdr"
    ],
    "NUM": [
      "Num"
    ],
    "OBA": [
      "Obad"
    ],
    "ODA": [
      "Od"
    ],
    "PRO": [
      "Prov"
    ],
    "PSA": [
      "Ps"
    ],
    "PSS": [
      "PsSol"
    ],
    "RUT": [
      "Ruth"
    ],
    "SIR": [
      "Sir"
    ],
    "SNG": [
      "Cant"
    ],
    "SUG": [
      "Sus"
    ],
    "SUS": [
      "SusTh"
    ],
    "TOB": [
      "TobBA",
      "TobS"
    ],
    "WIS": [
      "Wis"
    ],
    "ZEC": [
      "Zech"
    ],
    "ZEP": [
      "Zeph"
    ]
  },
  "vamvas": {
    "1CH": [
      "1CH"
    ],
    "1CO": [
      "1CO"
    ],
    "1JN": [
      "1JN"
    ],
    "1KI": [
      "1KI"
    ],
    "1PE": [
      "1PE"
    ],
    "1SA": [
      "1SA"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CH": [
      "2CH"
    ],
    "2CO": [
      "2CO"
    ],
    "2JN": [
      "2JN"
    ],
    "2KI": [
      "2KI"
    ],
    "2PE": [
      "2PE"
    ],
    "2SA": [
      "2SA"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "ACT": [
      "ACT"
    ],
    "AMO": [
      "AMO"
    ],
    "COL": [
      "COL"
    ],
    "DAN": [
      "DAN"
    ],
    "DEU": [
      "DEU"
    ],
    "ECC": [
      "ECC"
    ],
    "EPH": [
      "EPH"
    ],
    "EST": [
      "EST"
    ],
    "EXO": [
      "EXO"
    ],
    "EZK": [
      "EZK"
    ],
    "EZR": [
      "EZR"
    ],
    "GAL": [
      "GAL"
    ],
    "GEN": [
      "GEN"
    ],
    "HAB": [
      "HAB"
    ],
    "HAG": [
      "HAG"
    ],
    "HEB": [
      "HEB"
    ],
    "HOS": [
      "HOS"
    ],
    "ISA": [
      "ISA"
    ],
    "JAS": [
      "JAS"
    ],
    "JDG": [
      "JDG"
    ],
    "JER": [
      "JER"
    ],
    "JHN": [
      "JHN"
    ],
    "JOB": [
      "JOB"
    ],
    "JOL": [
      "JOL"
    ],
    "JON": [
      "JON"
    ],
    "JOS": [
      "JOS"
    ],
    "JUD": [
      "JUD"
    ],
    "LAM": [
      "LAM"
    ],
    "LEV": [
      "LEV"
    ],
    "LUK": [
      "LUK"
    ],
    "MAL": [
      "MAL"
    ],
    "MAT": [
      "MAT"
    ],
    "MIC": [
      "MIC"
    ],
    "MRK": [
      "MRK"
    ],
    "NAM": [
      "NAM"
    ],
    "NEH": [
      "NEH"
    ],
    "NUM": [
      "NUM"
    ],
    "OBA": [
      "OBA"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "PRO": [
      "PRO"
    ],
    "PSA": [
      "PSA"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "RUT": [
      "RUT"
    ],
    "SNG": [
      "SNG"
    ],
    "TIT": [
      "TIT"
    ],
    "ZEC": [
      "ZEC"
    ],
    "ZEP": [
      "ZEP"
    ]
  },
  "vulgate": {
    "1CH": [
      "I Chronicles"
    ],
    "1CO": [
      "I Corinthians"
    ],
    "1ES": [
      "I Esdras"
    ],
    "1JN": [
      "I John"
    ],
    "1KI": [
      "I Kings"
    ],
    "1MA": [
      "I Maccabees"
    ],
    "1PE": [
      "I Peter"
    ],
    "1SA": [
      "I Samuel"
    ],
    "1TH": [
      "I Thessalonians"
    ],
    "1TI": [
      "I Timothy"
    ],
    "2CH": [
      "II Chronicles"
    ],
    "2CO": [
      "II Corinthians"
    ],
    "2ES": [
      "II Esdras"
    ],
    "2JN": [
      "II John"
    ],
    "2KI": [
      "II Kings"
    ],
    "2MA": [
      "II Maccabees"
    ],
    "2PE": [
      "II Peter"
    ],
    "2SA": [
      "II Samuel"
    ],
    "2TH": [
      "II Thessalonians"
    ],
    "2TI": [
      "II Timothy"
    ],
    "3JN": [
      "III John"
    ],
    "ACT": [
      "Acts"
    ],
    "AMO": [
      "Amos"
    ],
    "BAR": [
      "Baruch"
    ],
    "BEL": [
      "Daniel"
    ],
    "COL": [
      "Colossians"
    ],
    "DAN": [
      "Daniel"
    ],
    "DEU": [
      "Deuteronomy"
    ],
    "ECC": [
      "Ecclesiastes"
    ],
    "EPH": [
      "Ephesians"
    ],
    "EST": [
      "Esther"
    ],
    "EXO": [
      "Exodus"
    ],
    "EZK": [
      "Ezekiel"
    ],
    "EZR": [
      "Ezra"
    ],
    "GAL": [
      "Galatians"
    ],
    "GEN": [
      "Genesis"
    ],
    "HAB": [
      "Habakkuk"
    ],
    "HAG": [
      "Haggai"
    ],
    "HEB": [
      "Hebrews"
    ],
    "HOS": [
      "Hosea"
    ],
    "ISA": [
      "Isaiah"
    ],
    "JAS": [
      "James"
    ],
    "JDG": [
      "Judges"
    ],
    "JDT": [
      "Judith"
    ],
    "JER": [
      "Jeremiah"
    ],
    "JHN": [
      "John"
    ],
    "JOB": [
      "Job"
    ],
    "JOL": [
      "Joel"
    ],
    "JON": [
      "Jonah"
    ],
    "JOS": [
      "Joshua"
    ],
    "JUD": [
      "Jude"
    ],
    "LAM": [
      "Lamentations"
    ],
    "LAO": [
      "Laodiceans"
    ],
    "LEV": [
      "Leviticus"
    ],
    "LUK": [
      "Luke"
    ],
    "MAL": [
      "Malachi"
    ],
    "MAN": [
      "Prayer of Manasses"
    ],
    "MAT": [
      "Matthew"
    ],
    "MIC": [
      "Micah"
    ],
    "MRK": [
      "Mark"
    ],
    "NAM": [
      "Nahum"
    ],
    "NEH": [
      "Nehemiah"
    ],
    "NUM": [
      "Numbers"
    ],
    "OBA": [
      "Obadiah"
    ],
    "PHM": [
      "Philemon"
    ],
    "PHP": [
      "Philippians"
    ],
    "PRO": [
      "Proverbs"
    ],
    "PS2": [
      "Additional Psalm"
    ],
    "PSA": [
      "Psalms"
    ],
    "REV": [
      "Revelation of John"
    ],
    "ROM": [
      "Romans"
    ],
    "RUT": [
      "Ruth"
    ],
    "SIR": [
      "Sirach"
    ],
    "SNG": [
      "Song of Solomon"
    ],
    "SUS": [
      "Daniel"
    ],
    "TIT": [
      "Titus"
    ],
    "TOB": [
      "Tobit"
    ],
    "WIS": [
      "Wisdom"
    ],
    "ZEC": [
      "Zechariah"
    ],
    "ZEP": [
      "Zephaniah"
    ]
  },
  "webbe": {
    "1CH": [
      "1CH"
    ],
    "1CO": [
      "1CO"
    ],
    "1ES": [
      "1ES"
    ],
    "1JN": [
      "1JN"
    ],
    "1KI": [
      "1KI"
    ],
    "1MA": [
      "1MA"
    ],
    "1PE": [
      "1PE"
    ],
    "1SA": [
      "1SA"
    ],
    "1TH": [
      "1TH"
    ],
    "1TI": [
      "1TI"
    ],
    "2CH": [
      "2CH"
    ],
    "2CO": [
      "2CO"
    ],
    "2ES": [
      "2ES"
    ],
    "2JN": [
      "2JN"
    ],
    "2KI": [
      "2KI"
    ],
    "2MA": [
      "2MA"
    ],
    "2PE": [
      "2PE"
    ],
    "2SA": [
      "2SA"
    ],
    "2TH": [
      "2TH"
    ],
    "2TI": [
      "2TI"
    ],
    "3JN": [
      "3JN"
    ],
    "3MA": [
      "3MA"
    ],
    "4MA": [
      "4MA"
    ],
    "ACT": [
      "ACT"
    ],
    "AMO": [
      "AMO"
    ],
    "BAR": [
      "BAR"
    ],
    "COL": [
      "COL"
    ],
    "DAG": [
      "DAG"
    ],
    "DAN": [
      "DAN"
    ],
    "DEU": [
      "DEU"
    ],
    "ECC": [
      "ECC"
    ],
    "EPH": [
      "EPH"
    ],
    "ESG": [
      "ESG"
    ],
    "EST": [
      "EST"
    ],
    "EXO": [
      "EXO"
    ],
    "EZK": [
      "EZK"
    ],
    "EZR": [
      "EZR"
    ],
    "GAL": [
      "GAL"
    ],
    "GEN": [
      "GEN"
    ],
    "HAB": [
      "HAB"
    ],
    "HAG": [
      "HAG"
    ],
    "HEB": [
      "HEB"
    ],
    "HOS": [
      "HOS"
    ],
    "ISA": [
      "ISA"
    ],
    "JAS": [
      "JAS"
    ],
    "JDG": [
      "JDG"
    ],
    "JDT": [
      "JDT"
    ],
    "JER": [
      "JER"
    ],
    "JHN": [
      "JHN"
    ],
    "JOB": [
      "JOB"
    ],
    "JOL": [
      "JOL"
    ],
    "JON": [
      "JON"
    ],
    "JOS": [
      "JOS"
    ],
    "JUD": [
      "JUD"
    ],
    "LAM": [
      "LAM"
    ],
    "LEV": [
      "LEV"
    ],
    "LUK": [
      "LUK"
    ],
    "MAL": [
      "MAL"
    ],
    "MAN": [
      "MAN"
    ],
    "MAT": [
      "MAT"
    ],
    "MIC": [
      "MIC"
    ],
    "MRK": [
      "MRK"
    ],
    "NAM": [
      "NAM"
    ],
    "NEH": [
      "NEH"
    ],
    "NUM": [
      "NUM"
    ],
    "OBA": [
      "OBA"
    ],
    "PHM": [
      "PHM"
    ],
    "PHP": [
      "PHP"
    ],
    "PRO": [
      "PRO"
    ],
    "PS2": [
      "PS2"
    ],
    "PSA": [
      "PSA"
    ],
    "REV": [
      "REV"
    ],
    "ROM": [
      "ROM"
    ],
    "RUT": [
      "RUT"
    ],
    "SIR": [
      "SIR"
    ],
    "SNG": [
      "SNG"
    ],
    "TIT": [
      "TIT"
    ],
    "TOB": [
      "TOB"
    ],
    "WIS": [
      "WIS"
    ],
    "ZEC": [
      "ZEC"
    ],
    "ZEP": [
      "ZEP"
    ]
  },
  "wlc": {
    "1CH": [
      "1Chr"
    ],
    "1KI": [
      "1Kgs"
    ],
    "1SA": [
      "1Sam"
    ],
    "2CH": [
      "2Chr"
    ],
    "2KI": [
      "2Kgs"
    ],
    "2SA": [
      "2Sam"
    ],
    "AMO": [
      "Amos"
    ],
    "DAN": [
      "Dan"
    ],
    "DEU": [
      "Deut"
    ],
    "ECC": [
      "Eccl"
    ],
    "EST": [
      "Esth"
    ],
    "EXO": [
      "Exod"
    ],
    "EZK": [
      "Ezek"
    ],
    "EZR": [
      "Ezra"
    ],
    "GEN": [
      "Gen"
    ],
    "HAB": [
      "Hab"
    ],
    "HAG": [
      "Hag"
    ],
    "HOS": [
      "Hos"
    ],
    "ISA": [
      "Isa"
    ],
    "JDG": [
      "Judg"
    ],
    "JER": [
      "Jer"
    ],
    "JOB": [
      "Job"
    ],
    "JOL": [
      "Joel"
    ],
    "JON": [
      "Jonah"
    ],
    "JOS": [
      "Josh"
    ],
    "LAM": [
      "Lam"
    ],
    "LEV": [
      "Lev"
    ],
    "MAL": [
      "Mal"
    ],
    "MIC": [
      "Mic"
    ],
    "NAM": [
      "Nah"
    ],
    "NEH": [
      "Neh"
    ],
    "NUM": [
      "Num"
    ],
    "OBA": [
      "Obad"
    ],
    "PRO": [
      "Prov"
    ],
    "PSA": [
      "Ps"
    ],
    "RUT": [
      "Ruth"
    ],
    "SNG": [
      "Song"
    ],
    "ZEC": [
      "Zech"
    ],
    "ZEP": [
      "Zeph"
    ]
  }
};

/**
 * Normalizes any string to a clean alphanumeric key for fast lookup.
 */
export function cleanKey(str?: string | null): string {
	if (!str) return '';
	return str.trim().toLowerCase().replace(/[\s\-_.]+/g, '');
}

const CODE_TO_CANONICAL = new Map<string, CanonicalBook>();
const NORM_TO_CANONICAL = new Map<string, CanonicalBook>();
const VERSION_CODE_INDEX = new Map<string, Map<string, number>>();
const VERSION_ABBREV_INDEX = new Map<string, Map<string, number>>();

function initIndices() {
	for (const book of CANONICAL_BOOK_DEFINITIONS) {
		CODE_TO_CANONICAL.set(book.code, book);
		NORM_TO_CANONICAL.set(cleanKey(book.code), book);
		NORM_TO_CANONICAL.set(cleanKey(book.slug), book);
		NORM_TO_CANONICAL.set(cleanKey(book.standardAbbrev), book);
		NORM_TO_CANONICAL.set(cleanKey(book.title), book);

		if (book.extraAliases) {
			for (const alias of book.extraAliases) {
				const c = cleanKey(alias);
				if (!NORM_TO_CANONICAL.has(c)) {
					NORM_TO_CANONICAL.set(c, book);
				}
			}
		}

		if (book.versionBooks) {
			for (const vb of Object.values(book.versionBooks)) {
				if (vb) {
					const c = cleanKey(vb);
					if (!NORM_TO_CANONICAL.has(c)) {
						NORM_TO_CANONICAL.set(c, book);
					}
				}
			}
		}
	}

	for (const [ver, codes] of Object.entries(VERSION_CANONICAL_CODES)) {
		const cMap = new Map<string, number>();
		codes.forEach((code, idx) => cMap.set(code, idx + 1));
		VERSION_CODE_INDEX.set(ver.toLowerCase(), cMap);
	}

	for (const [ver, abbrevs] of Object.entries(VERSION_AVAILABLE_BOOKS)) {
		const aMap = new Map<string, number>();
		abbrevs.forEach((abbrev, idx) => {
			aMap.set(cleanKey(abbrev), idx + 1);
		});
		VERSION_ABBREV_INDEX.set(ver.toLowerCase(), aMap);
	}
}

initIndices();

/**
 * Resolves any book identifier, title, synonym, or abbreviation to its Canonical Book Definition.
 */
export function normalizeBookName(input?: string | null): CanonicalBook | null {
	if (!input) return null;
	const c = cleanKey(input);
	return NORM_TO_CANONICAL.get(c) || null;
}

/**
 * Resolves any book identifier to its 3-letter USFM code.
 */
export function resolveBookCode(input?: string | null, version?: string): string {
	if (!input) return '';
	const trimmed = input.trim();
	const upper = trimmed.toUpperCase();
	if (trimmed.length === 3 && trimmed === upper && CODE_TO_CANONICAL.has(upper)) {
		return upper;
	}
	const clean = cleanKey(input);

	// Dual recensions in LXX
	if (version === 'LXX') {
		if (clean === 'sus') return 'SUG';
		if (clean === 'susth') return 'SUS';
		if (clean === 'dan') return 'DAG';
		if (clean === 'danth') return 'DAN';
		if (clean === 'bel') return 'BLG';
		if (clean === 'belth') return 'BEL';
	}

	const book = NORM_TO_CANONICAL.get(clean);
	if (book) return book.code;
	if (upper.length === 3) return upper;
	return '';
}

/**
 * Returns the canonical sort index (1-based) for a book, honoring version-specific canonical sequence.
 * Falls back to the master Protestant/Catholic/Orthodox canonical order if no version is provided.
 */
export function getBookCanonicalIndex(bookIdentifier?: string | null, version?: string | null): number {
	if (!bookIdentifier) return 999;
	const clean = cleanKey(bookIdentifier);
	const canon = NORM_TO_CANONICAL.get(clean);
	const code = canon?.code || resolveBookCode(bookIdentifier, version || undefined) || clean.toUpperCase();

	if (version) {
		const vKey = version.trim().toLowerCase();
		const aMap = VERSION_ABBREV_INDEX.get(vKey);
		if (aMap && aMap.has(clean)) return aMap.get(clean)!;
		const cMap = VERSION_CODE_INDEX.get(vKey);
		if (cMap && cMap.has(code)) return cMap.get(code)!;
	}

	if (canon) return canon.order;
	return 999;
}

/**
 * Resolves any book identifier to its canonical DB slug.
 */
export function getCanonicalSlug(input?: string | null): string | null {
	return normalizeBookName(input)?.slug || null;
}

/**
 * Get canonical book by exact 3-letter USFM code.
 */
export function getCanonicalBook(code?: string | null): CanonicalBook | null {
	if (!code) return null;
	return CODE_TO_CANONICAL.get(code.trim().toUpperCase()) || null;
}

/**
 * Resolves the available chapter numbers for a given book and version.
 * Checks version-specific overrides first (e.g. Sirach 0..51 in LXX, 2Esdr 1..23),
 * then falls back to canonical book definition chapters (1..N).
 */
export function getCanonicalBookChapters(version?: string, bookIdentifier?: string): number[] {
	if (!bookIdentifier) return [1];
	const code = resolveBookCode(bookIdentifier, version) || cleanKey(bookIdentifier).toUpperCase();
	if (version && VERSION_CHAPTER_OVERRIDES[version]?.[code]) {
		return VERSION_CHAPTER_OVERRIDES[version]![code]!;
	}
	const canon = getCanonicalBook(code) || normalizeBookName(bookIdentifier);
	if (canon?.chapters && canon.chapters.length > 0) {
		return canon.chapters;
	}
	if (canon?.totalChapters) {
		return Array.from({ length: canon.totalChapters }, (_, i) => i + 1);
	}
	return [1];
}
