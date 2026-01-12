export type NoteName = 'C' | 'C#' | 'Db' | 'D' | 'D#' | 'Eb' | 'E' | 'F' | 'F#' | 'Gb' | 'G' | 'G#' | 'Ab' | 'A' | 'A#' | 'Bb' | 'B';

export interface Note {
  name: NoteName;
  octave: number;
  frequency: number;
  cents: number; // Fine tuning offset
}

export interface JustIntonationInterval {
  ratio: [number, number]; // e.g., [3, 2] for perfect fifth
  cents: number;
  name: string; // 'Perfect Fifth', 'Major Third', etc.
  description: string;
}

export const JUST_INTONATION_RATIOS = {
  // Major intervals
  UNISON: [1, 1] as [number, number],
  MAJOR_SECOND: [9, 8] as [number, number],
  MAJOR_THIRD: [5, 4] as [number, number],
  PERFECT_FOURTH: [4, 3] as [number, number],
  PERFECT_FIFTH: [3, 2] as [number, number],
  MAJOR_SIXTH: [5, 3] as [number, number],
  MAJOR_SEVENTH: [15, 8] as [number, number],
  OCTAVE: [2, 1] as [number, number],
  
  // Minor intervals
  MINOR_SECOND: [16, 15] as [number, number],
  MINOR_THIRD: [6, 5] as [number, number],
  MINOR_SIXTH: [8, 5] as [number, number],
  MINOR_SEVENTH: [16, 9] as [number, number],
  
  // Syntonic comma - diferença entre notas enarmônicas
  SYNTONIC_COMMA: [81, 80] as [number, number], // ~21.5 cents
} as const;

export interface IntervalInfo {
  ratio: [number, number];
  cents: number;
  name: string;
}
