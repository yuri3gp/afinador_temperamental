import { useMemo } from 'react';
import type { NoteName } from '../types/notes';
import type { GuitarString } from '../types/tuner';
import { calculateStringFrequency } from '../utils/justIntonation';
import { frequencyToCents, isInTune as checkInTune } from '../utils/cents';

interface UseTunerProps {
  selectedString: GuitarString;
  selectedKey: NoteName;
  detectedFrequency: number;
  clarity: number;
}

interface TunerResult {
  targetFrequency: number;
  deviation: number; // em cents
  isInTune: boolean;
  direction: 'low' | 'high' | 'perfect';
  isDetecting: boolean;
}

export function useTuner({
  selectedString,
  selectedKey,
  detectedFrequency,
  clarity,
}: UseTunerProps): TunerResult {
  // Calcular frequência alvo baseada na tonalidade selecionada
  const targetFrequency = useMemo(() => {
    return calculateStringFrequency(selectedString, selectedKey);
  }, [selectedString, selectedKey]);

  // Calcular desvio em cents
  const deviation = useMemo(() => {
    if (detectedFrequency === 0) return 0;
    return frequencyToCents(targetFrequency, detectedFrequency);
  }, [targetFrequency, detectedFrequency]);

  // Verificar se está afinado (tolerância de 3 cents)
  const isInTune = useMemo(() => {
    return checkInTune(deviation, 3);
  }, [deviation]);

  // Determinar direção
  const direction = useMemo(() => {
    if (isInTune) return 'perfect';
    return deviation > 0 ? 'high' : 'low';
  }, [deviation, isInTune]);

  // Verificar se está detectando com boa confiança
  const isDetecting = clarity > 0.9 && detectedFrequency > 0;

  return {
    targetFrequency,
    deviation,
    isInTune,
    direction,
    isDetecting,
  };
}
