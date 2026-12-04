import { myDataSets } from '$lib/config/versions';

export type PresetTestament = 'ot' | 'nt' | 'both';

export interface GridPreset {
  name: string;
  description?: string;
  testament?: PresetTestament;
  layout: string[][];
}

export function inferPresetTestament(layout: string[][]): PresetTestament {
  let hasOtOnly = false;
  let hasNtOnly = false;

  for (const row of layout) {
    for (const ver of row) {
      const t = myDataSets.lookup(ver)?.testament;
      if (t === 'ot') hasOtOnly = true;
      else if (t === 'nt') hasNtOnly = true;
    }
  }

  if (hasOtOnly && !hasNtOnly) return 'ot';
  if (hasNtOnly && !hasOtOnly) return 'nt';
  return 'both';
}

export const GRID_PRESETS: GridPreset[] = [
  {
    name: 'OT Heb / Greek / Latin + English',
    description: 'BHS, Swete LXX, and Vulgate paired with WEB, Brenton, and Douay-Rheims',
    testament: 'ot',
    layout: [
      ['BHS', 'LXX', 'Vulgate'],
      ['WEB', 'Brenton', 'Douay']
    ]
  },
   {
    name: 'OT: BHS + LXX + Vulgate',
    description: 'BHS, Swete LXX, and Vulgate of OT side by side',
    testament: 'ot',
    layout: [['BHS', 'LXX', 'Vulgate']]
  },
  {
    name: 'OT Hebrew + Septuagint',
    description: 'Classic 2-column Hebrew and Greek Old Testament',
    testament: 'ot',
    layout: [['BHS', 'LXX']]
  },
  {
    name: 'OT Hebrew + Greek + English',
    description: 'BHS, Swete LXX, and WEB side by side',
    testament: 'ot',
    layout: [['BHS', 'LXX', 'WEB']]
  },
  {
    name: 'NT Greek + English',
    description: 'SBLGNT and OpenGNT paired with WEB and KJV',
    testament: 'nt',
    layout: [
      ['SBLGNT', 'OpenGNT'],
      ['WEB', 'KJV']
    ]
  },
  {
    name: 'NT Greek + Latin + Syriac',
    description: 'SBLGNT, Vulgate, and Peshitta with English',
    testament: 'nt',
    layout: [
      ['SBLGNT', 'Vulgate', 'Peshitta'],
      ['WEB', 'Douay', 'KJV']
    ]
  },
    {
    name: 'NT: Ancient Greek editions',
    description: 'Compare the SBLGNT and Open GNT texts side by side',
    testament: 'nt',
    layout: [['SBLGNT', 'OpenGNT']]
  },
  {
    name: 'NT: Ancient and Modern Greek',
    description: 'Compare the SBLGNT, Open GNT, and modern Greek texts side by side',
    testament: 'nt',  
    layout: [['SBLGNT', 'OpenGNT', 'vamvas']]
  },
  {
    name: 'Latin & English',
    description: 'Clementine Vulgate alongside Douay-Rheims',
    testament: 'both',
    layout: [['Vulgate', 'Douay']]
  }
];
