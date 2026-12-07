import { myDataSets } from '$lib/config/versions';
import {GRID_PRESETS} from "./gridPresetsData";

export type PresetTestament = 'ot' | 'nt' | 'both';

export interface GridPreset {
  name: string;
  description?: string;
  testament?: PresetTestament;
  layout: (string | null)[][];
}

export type CellAlignToken = 'left' | 'center' | 'right';

export interface ParsedGridToken {
  isCovered: boolean;
  version: string | null;
  colSpan: number;
  rowSpan: number;
  align: CellAlignToken | null;
}

const ALIGN_CHAR_MAP: Record<string, CellAlignToken> = {
  l: 'left',
  c: 'center',
  r: 'right'
};

/**
 * Parses a grid cell token such as "BHS", "BHS.c", "BHS~2x1", "BHS~2x1.c", "", or "*".
 */
export function parseGridCellToken(token: string | null | undefined): ParsedGridToken {
  if (token === null || token === undefined) {
    return { isCovered: false, version: null, colSpan: 1, rowSpan: 1, align: null };
  }
  let working = token.trim();
  if (working === '*') {
    return { isCovered: true, version: null, colSpan: 1, rowSpan: 1, align: null };
  }
  if (working === '') {
    return { isCovered: false, version: null, colSpan: 1, rowSpan: 1, align: null };
  }

  let align: CellAlignToken | null = null;
  const alignMatch = working.match(/^(.*)\.([lcr])$/i);
  if (alignMatch) {
    align = ALIGN_CHAR_MAP[alignMatch[2].toLowerCase()] ?? null;
    working = alignMatch[1].trim();
  }

  const spanMatch = working.match(/^(.*)~(\d+)x(\d+)$/);
  if (spanMatch) {
    const verPart = spanMatch[1].trim();
    const colSpan = Math.max(1, parseInt(spanMatch[2], 10) || 1);
    const rowSpan = Math.max(1, parseInt(spanMatch[3], 10) || 1);
    return {
      isCovered: false,
      version: verPart === '' ? null : verPart,
      colSpan,
      rowSpan,
      align
    };
  }

  return {
    isCovered: false,
    version: working === '' ? null : working,
    colSpan: 1,
    rowSpan: 1,
    align
  };
}

export function inferPresetTestament(layout: (string | null)[][]): PresetTestament {
  let hasOtOnly = false;
  let hasNtOnly = false;

  for (const row of layout) {
    for (const rawVer of row) {
      const { isCovered, version } = parseGridCellToken(rawVer);
      if (isCovered || !version) continue;
      const t = myDataSets.lookup(version)?.testament;
      if (t === 'ot') hasOtOnly = true;
      else if (t === 'nt') hasNtOnly = true;
    }
  }

  if (hasOtOnly && !hasNtOnly) return 'ot';
  if (hasNtOnly && !hasOtOnly) return 'nt';
  return 'both';
}

export {GRID_PRESETS};