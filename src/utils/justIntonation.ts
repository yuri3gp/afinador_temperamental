import type { NoteName } from '../types/notes';
import { JUST_INTONATION_RATIOS } from '../types/notes';
import type { GuitarString, StringTuning } from '../types/tuner';
import { GUITAR_STRINGS } from '../types/tuner';
import { getNoteFrequency } from './noteMapping';
import { ratioToCents, frequencyToCents } from './cents';

/**
 * Determina o ajuste de comma sintônica baseado no tipo de nota (sustenido vs bemol)
 * Sustenidos vem do círculo de quintas ascendente (mais agudos por uma comma)
 * Bemóis vem do círculo de quintas descendente (mais graves por uma comma)
 */
function getCommaAdjustment(note: NoteName, tonic: NoteName): number {
  // Vírgula sintônica = 81/80
  const syntonicComma = 81 / 80;
  
  // Identificar se a nota é um sustenido ou bemol
  const isSharps = ['C#', 'D#', 'F#', 'G#', 'A#'];
  const isFlats = ['Db', 'Eb', 'Gb', 'Ab', 'Bb'];
  
  const isTonicSharp = isSharps.includes(tonic);
  const isTonicFlat = isFlats.includes(tonic);
  const isNoteSharp = isSharps.includes(note);
  const isNoteFlat = isFlats.includes(note);
  
  // Se a tônica é sustenido e a nota é bemol, nota fica mais grave
  if (isTonicSharp && isNoteFlat) {
    return 1 / syntonicComma;
  }
  // Se a tônica é bemol e a nota é sustenido, nota fica mais aguda
  if (isTonicFlat && isNoteSharp) {
    return syntonicComma;
  }
  // Caso contrário, sem ajuste
  return 1;
}

/**
 * Informação sobre o intervalo de uma nota em relação à tônica
 */
interface IntervalFromTonic {
  ratio: [number, number];
  octaveAdjustment: number; // Quantas oitavas subir ou descer
  intervalName: string;
}

/**
 * Mapa que define o intervalo de cada nota da corda do violão
 * em relação a cada possível tônica
 */
function getIntervalFromTonic(
  stringNote: NoteName,
  _stringOctave: number,
  tonic: NoteName
): IntervalFromTonic {
  // Calcula o intervalo em semitons (temperamento igual) apenas para determinar qual intervalo usar
  const noteMap: Record<NoteName, number> = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5,
    'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11,
  };
  
  const stringIndex = noteMap[stringNote];
  const tonicIndex = noteMap[tonic];
  
  // Intervalo em semitons (módulo 12)
  let interval = (stringIndex - tonicIndex + 12) % 12;
  
  // Determina o ajuste de oitava baseado na oitava da corda
  // Para simplificar, vamos usar a lógica de que se a nota da corda está
  // muito abaixo da referência, ajustamos
  let octaveAdjustment = 0;
  
  // Mapeia intervalo em semitons para ratio de Just Intonation
  // A diferença entre maior e menor está principalmente nos graus 3, 6 e 7
  // Em escala menor natural: 3º grau é menor (3 semitons), 6º é menor (8 semitons), 7º é menor (10 semitons)
  // Em escala maior: 3º grau é maior (4 semitons), 6º é maior (9 semitons), 7º é maior (11 semitons)
  
  switch (interval) {
    case 0: // Unison
      return {
        ratio: JUST_INTONATION_RATIOS.UNISON,
        octaveAdjustment,
        intervalName: 'Tônica (1:1)',
      };
    case 1: // Minor second
      return {
        ratio: JUST_INTONATION_RATIOS.MINOR_SECOND,
        octaveAdjustment,
        intervalName: 'Segunda Menor (16:15)',
      };
    case 2: // Major second (2º grau - igual em maior e menor)
      return {
        ratio: JUST_INTONATION_RATIOS.MAJOR_SECOND,
        octaveAdjustment,
        intervalName: 'Segunda Maior (9:8)',
      };
    case 3: // Minor third (3º grau da escala menor)
      // Em escala menor natural, este é o 3º grau
      return {
        ratio: JUST_INTONATION_RATIOS.MINOR_THIRD,
        octaveAdjustment,
        intervalName: 'Terça Menor (6:5)',
      };
    case 4: // Major third (3º grau da escala maior)
      // Em escala maior, este é o 3º grau
      return {
        ratio: JUST_INTONATION_RATIOS.MAJOR_THIRD,
        octaveAdjustment,
        intervalName: 'Terça Maior (5:4)',
      };
    case 5: // Perfect fourth (4º grau - igual em ambas)
      return {
        ratio: JUST_INTONATION_RATIOS.PERFECT_FOURTH,
        octaveAdjustment,
        intervalName: 'Quarta Justa (4:3)',
      };
    case 6: // Tritone
      return {
        ratio: [45, 32] as [number, number],
        octaveAdjustment,
        intervalName: 'Trítono (45:32)',
      };
    case 7: // Perfect fifth (5º grau - igual em ambas)
      return {
        ratio: JUST_INTONATION_RATIOS.PERFECT_FIFTH,
        octaveAdjustment,
        intervalName: 'Quinta Justa (3:2)',
      };
    case 8: // Minor sixth (6º grau da escala menor)
      // Em escala menor natural, este é o 6º grau
      return {
        ratio: JUST_INTONATION_RATIOS.MINOR_SIXTH,
        octaveAdjustment,
        intervalName: 'Sexta Menor (8:5)',
      };
    case 9: // Major sixth (6º grau da escala maior)
      // Em escala maior, este é o 6º grau
      return {
        ratio: JUST_INTONATION_RATIOS.MAJOR_SIXTH,
        octaveAdjustment,
        intervalName: 'Sexta Maior (5:3)',
      };
    case 10: // Minor seventh (7º grau da escala menor)
      return {
        ratio: JUST_INTONATION_RATIOS.MINOR_SEVENTH,
        octaveAdjustment,
        intervalName: 'Sétima Menor (16:9)',
      };
    case 11: // Major seventh (7º grau da escala maior)
      return {
        ratio: JUST_INTONATION_RATIOS.MAJOR_SEVENTH,
        octaveAdjustment,
        intervalName: 'Sétima Maior (15:8)',
      };
    default:
      return {
        ratio: JUST_INTONATION_RATIOS.UNISON,
        octaveAdjustment,
        intervalName: 'Tônica (1:1)',
      };
  }
}

/**
 * Calcula a frequência alvo para uma corda do violão baseado na tonalidade selecionada
 * usando Just Intonation (Afinação Justa)
 */
export function calculateStringFrequency(
  guitarString: GuitarString,
  tonic: NoteName,
  a4Frequency: number = 440
): number {
  // Obter o intervalo da corda em relação à tônica (sem considerar oitava)
  const intervalInfo = getIntervalFromTonic(guitarString.note, guitarString.octave, tonic);
  
  // Calcular a frequência da tônica na mesma oitava da corda
  // Primeiro, encontramos a tônica na oitava mais próxima da corda
  const noteMap: Record<NoteName, number> = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5,
    'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11,
  };
  
  const stringIndex = noteMap[guitarString.note];
  const tonicIndex = noteMap[tonic];
  
  // Intervalo em semitons (pode ser negativo)
  const intervalSemitones = stringIndex - tonicIndex;
  
  // Determinar em qual oitava a tônica deve estar para calcular o intervalo
  let tonicOctave = guitarString.octave;
  if (intervalSemitones < 0) {
    // Se o intervalo é negativo, a corda está abaixo da tônica nesta oitava
    // então a tônica está na oitava abaixo
    tonicOctave = guitarString.octave;
  } else if (intervalSemitones > 6) {
    // Se o intervalo é maior que 6 semitons, é mais próximo descer da oitava anterior
    tonicOctave = guitarString.octave - 1;
  }
  
  // Obter frequência da tônica nesta oitava com a referência A4 customizada
  const tonicFrequency = getNoteFrequency(tonic, tonicOctave, a4Frequency);
  
  // Aplicar a razão do intervalo
  const [numerator, denominator] = intervalInfo.ratio;
  let targetFrequency = tonicFrequency * (numerator / denominator);
  
  // Aplicar ajuste de comma sintônica se necessário (diferença entre sustenidos e bemóis)
  const commaAdjustment = getCommaAdjustment(guitarString.note, tonic);
  targetFrequency *= commaAdjustment;
  
  // Ajustar se necessário para garantir que estamos na oitava correta
  // A frequência alvo deve estar próxima da frequência padrão da corda
  const expectedFreq = guitarString.standardFrequency;
  while (targetFrequency < expectedFreq * 0.75) {
    targetFrequency *= 2; // Subir uma oitava
  }
  while (targetFrequency > expectedFreq * 1.5) {
    targetFrequency /= 2; // Descer uma oitava
  }
  
  return targetFrequency;
}

/**
 * Calcula a afinação de todas as cordas do violão para uma determinada tonalidade
 */
export function calculateAllStringTunings(tonic: NoteName, a4Frequency: number = 440): StringTuning[] {
  return GUITAR_STRINGS.map(guitarString => {
    const targetFrequency = calculateStringFrequency(guitarString, tonic, a4Frequency);
    const intervalInfo = getIntervalFromTonic(guitarString.note, guitarString.octave, tonic);
    const centsFromEqual = frequencyToCents(guitarString.standardFrequency, targetFrequency);
    
    return {
      string: guitarString,
      targetFrequency,
      ratio: intervalInfo.ratio,
      centsFromEqual,
      intervalName: intervalInfo.intervalName,
    };
  });
}

/**
 * Calcula a diferença da comma sintônica (21.5 cents) 
 * comparando a mesma nota em duas tonalidades diferentes
 */
export function calculateCommaShift(
  note: NoteName,
  octave: number,
  key1: NoteName,
  key2: NoteName
): number {
  const string1 = { note, octave, standardFrequency: 0 } as GuitarString;
  const string2 = { note, octave, standardFrequency: 0 } as GuitarString;
  
  const freq1 = calculateStringFrequency(string1, key1);
  const freq2 = calculateStringFrequency(string2, key2);
  
  return frequencyToCents(freq1, freq2);
}

/**
 * Retorna informações sobre a comma sintônica
 */
export const SYNTONIC_COMMA = {
  ratio: [81, 80] as [number, number],
  cents: ratioToCents([81, 80]),
  description: 'A comma sintônica é a diferença entre uma terça maior pura (5:4) e uma terça pitagórica (81:64)',
};
