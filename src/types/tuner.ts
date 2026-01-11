import type { NoteName } from './notes';

export type GuitarStringName = 'E6' | 'A5' | 'D4' | 'G3' | 'B2' | 'E1';

export interface GuitarString {
  id: GuitarStringName;
  stringNumber: number; // 1-6 (1 is highest, 6 is lowest)
  note: NoteName;
  octave: number;
  standardFrequency: number; // Hz in equal temperament
  displayName: string;
}

export const GUITAR_STRINGS: GuitarString[] = [
  { id: 'E6', stringNumber: 6, note: 'E', octave: 2, standardFrequency: 82.41, displayName: '6ª (E2)' },
  { id: 'A5', stringNumber: 5, note: 'A', octave: 2, standardFrequency: 110.00, displayName: '5ª (A2)' },
  { id: 'D4', stringNumber: 4, note: 'D', octave: 3, standardFrequency: 146.83, displayName: '4ª (D3)' },
  { id: 'G3', stringNumber: 3, note: 'G', octave: 3, standardFrequency: 196.00, displayName: '3ª (G3)' },
  { id: 'B2', stringNumber: 2, note: 'B', octave: 3, standardFrequency: 246.94, displayName: '2ª (B3)' },
  { id: 'E1', stringNumber: 1, note: 'E', octave: 4, standardFrequency: 329.63, displayName: '1ª (E4)' },
];

export interface TunerState {
  currentFrequency: number;
  targetFrequency: number;
  deviation: number; // cents
  isInTune: boolean;
  selectedString: GuitarString;
  selectedKey: NoteName;
}

export interface StringTuning {
  string: GuitarString;
  targetFrequency: number;
  ratio: [number, number];
  centsFromEqual: number;
  intervalName: string;
}
