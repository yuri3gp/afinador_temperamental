import type { NoteName } from '../types/notes';

/**
 * Frequência de referência A4 = 440 Hz (padrão)
 */
export const A4_FREQUENCY = 440;

/**
 * Mapa de notas para semitons a partir de C
 */
const NOTE_TO_SEMITONE: Record<NoteName, number> = {
  'C': 0,
  'C#': 1,
  'Db': 1,
  'D': 2,
  'D#': 3,
  'Eb': 3,
  'E': 4,
  'F': 5,
  'F#': 6,
  'Gb': 6,
  'G': 7,
  'G#': 8,
  'Ab': 8,
  'A': 9,
  'A#': 10,
  'Bb': 10,
  'B': 11,
};

/**
 * Calcula a frequência de uma nota no temperamento igual (12-TET)
 * usando uma frequência de referência customizável para A4
 */
export function getNoteFrequency(note: NoteName, octave: number, a4Frequency: number = A4_FREQUENCY): number {
  const semitonesFromC = NOTE_TO_SEMITONE[note];
  const semitonesFromA4 = (octave - 4) * 12 + semitonesFromC - 9; // A está 9 semitons acima de C
  return a4Frequency * Math.pow(2, semitonesFromA4 / 12);
}

/**
 * Retorna o nome da nota mais próxima de uma frequência dada
 */
export function getClosestNote(frequency: number): { note: NoteName; octave: number; cents: number; flatName?: NoteName } {
  const semitonesFromA4 = 12 * Math.log2(frequency / A4_FREQUENCY);
  const roundedSemitones = Math.round(semitonesFromA4);
  const cents = (semitonesFromA4 - roundedSemitones) * 100;
  
  // Calcular nota e oitava
  const semitoneIndex = ((roundedSemitones + 9) % 12 + 12) % 12; // A=9 semitons de C
  const octave = 4 + Math.floor((roundedSemitones + 9) / 12);
  
  const noteNames: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const flatNames: (NoteName | null)[] = [null, 'Db', null, 'Eb', null, null, 'Gb', null, 'Ab', null, 'Bb', null];
  
  const note = noteNames[semitoneIndex];
  const flatName = flatNames[semitoneIndex] || undefined;
  
  return { note, octave, cents, flatName };
}

/**
 * Formata o nome da nota para exibição
 * No modo temperado, mostra sustenido/bemol juntos (C#/Db)
 * No modo just intonation, mostra apenas uma notação
 */
export function formatNoteName(note: NoteName, flatName?: NoteName, isTempered: boolean = false): string {
  if (isTempered && flatName) {
    return `${note}/${flatName}`;
  }
  return note;
}
