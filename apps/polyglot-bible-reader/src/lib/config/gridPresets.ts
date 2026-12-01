export interface GridPreset {
  name: string;
  description?: string;
  layout: string[][];
}

export const GRID_PRESETS: GridPreset[] = [
  {
    name: 'OT Heb / Greek / Latin + English',
    description: 'BHS, Swete LXX, and Vulgate paired with WEB, Brenton, and Douay-Rheims',
    layout: [
      ['BHS', 'LXX', 'Vulgate'],
      ['WEB', 'Brenton', 'Douay']
    ]
  },
  {name: 'OT Heb / Greek / Latin ',
    description: 'BHS, Swete LXX, and Vulgate in parallel',
    layout: [
      ['BHS', 'LXX', 'Vulgate'],
    ]
  },
  {
    name: 'OT Hebrew + Septuagint',
    description: 'Classic 2-column Hebrew and Greek Old Testament',
    layout: [['BHS', 'LXX']]
  },
  {
    name: 'OT Hebrew + Greek + English',
    description: 'BHS, Swete LXX, and WEB side by side',
    layout: [['BHS', 'LXX', 'WEB']]
  },
  {
    name: 'NT Greek + English',
    description: 'SBLGNT and OpenGNT paired with WEB and KJV',
    layout: [
      ['SBLGNT', 'OpenGNT'],
      ['WEB', 'KJV']
    ]
  },
  {
    name: 'NT Greek + Latin + Syriac',
    description: 'SBLGNT, Vulgate, and Peshitta with English',
    layout: [
      ['SBLGNT', 'Vulgate', 'Peshitta'],
      ['WEB', 'Douay', 'KJV']
    ]
  },
  {
    name: 'Latin & English',
    description: 'Clementine Vulgate alongside Douay-Rheims',
    layout: [['Vulgate', 'Douay']]
  },

  {
    name: 'Compare English Versions',
    description: 'KJV, WEB, and Douay-Rheims in parallel',
    layout: [['KJV', 'WEB', 'Douay']]
  }
];
