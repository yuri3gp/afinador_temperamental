import { useState, useEffect, useRef, useCallback } from 'react';
import { PitchDetector } from 'pitchy';

interface PitchDetectionResult {
  frequency: number;
  clarity: number; // 0-1, confiança da detecção
}

interface UsePitchDetectionProps {
  audioContext: AudioContext | null;
  source: MediaStreamAudioSourceNode | null;
  isActive: boolean;
}

export function usePitchDetection({ audioContext, source, isActive }: UsePitchDetectionProps) {
  const [result, setResult] = useState<PitchDetectionResult>({
    frequency: 0,
    clarity: 0,
  });
  
  const analyserRef = useRef<AnalyserNode | null>(null);
  const detectorRef = useRef<PitchDetector<Float32Array> | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);

  const detectPitch = useCallback(() => {
    if (!analyserRef.current || !detectorRef.current || !bufferRef.current) {
      return;
    }

    // Obter dados do analisador
    analyserRef.current.getFloatTimeDomainData(bufferRef.current!);

    // Detectar pitch usando pitchy
    const [frequency, clarity] = detectorRef.current.findPitch(
      bufferRef.current!,
      audioContext!.sampleRate
    );

    // Atualizar estado com threshold de confiança mais baixo para maior sensibilidade
    if (clarity > 0.7 && frequency > 0) {
      setResult({ frequency, clarity });
    } else {
      setResult({ frequency: 0, clarity });
    }

    // Continuar loop
    rafIdRef.current = requestAnimationFrame(detectPitch);
  }, [audioContext]);

  useEffect(() => {
    if (!audioContext || !source || !isActive) {
      // Limpar se não estiver ativo
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    // Criar e configurar analyser com configurações mais sensíveis
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 4096; // Aumentado para melhor resolução em frequências baixas
    analyser.smoothingTimeConstant = 0.8;
    analyser.minDecibels = -90; // Mais sensível a sons fracos
    analyser.maxDecibels = -10;
    
    // Conectar source ao analyser
    source.connect(analyser);
    
    // Criar buffer para dados de áudio com tipo explícito
    const arrayBuffer = new ArrayBuffer(analyser.fftSize * 4);
    const buffer = new Float32Array(arrayBuffer);
    
    // Criar detector de pitch com threshold de volume mais baixo
    const detector = PitchDetector.forFloat32Array(analyser.fftSize);
    detector.minVolumeDecibels = -60; // Muito mais sensível (era -30)
    
    // Armazenar referências
    analyserRef.current = analyser;
    detectorRef.current = detector;
    bufferRef.current = buffer;
    
    // Iniciar detecção
    rafIdRef.current = requestAnimationFrame(detectPitch);

    // Cleanup
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      if (analyser) {
        source.disconnect(analyser);
      }
    };
  }, [audioContext, source, isActive, detectPitch]);

  return result;
}
