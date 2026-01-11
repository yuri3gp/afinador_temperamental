import type { NoteName } from './notes';

export type MusicalKey = NoteName;
export type ScaleType = 'major' | 'minor';

export interface KeyInfo {
  tonic: NoteName;
  name: string; // Display name like "C Major", "E Major"
}

export const ALL_KEYS: KeyInfo[] = [
  { tonic: 'C', name: 'C (Dó)' },
  { tonic: 'C#', name: 'C# (Dó#)' },
  { tonic: 'D', name: 'D (Ré)' },
  { tonic: 'D#', name: 'D# (Ré#)' },
  { tonic: 'E', name: 'E (Mi)' },
  { tonic: 'F', name: 'F (Fá)' },
  { tonic: 'F#', name: 'F# (Fá#)' },
  { tonic: 'G', name: 'G (Sol)' },
  { tonic: 'G#', name: 'G# (Sol#)' },
  { tonic: 'A', name: 'A (Lá)' },
  { tonic: 'A#', name: 'A# (Lá#)' },
  { tonic: 'B', name: 'B (Si)' },
];
