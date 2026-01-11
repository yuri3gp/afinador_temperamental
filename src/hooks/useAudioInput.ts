import { useState, useEffect, useRef } from 'react';

interface AudioInputState {
  stream: MediaStream | null;
  isActive: boolean;
  error: string | null;
}

export function useAudioInput() {
  const [state, setState] = useState<AudioInputState>({
    stream: null,
    isActive: false,
    error: null,
  });
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const start = async () => {
    try {
      setState(prev => ({ ...prev, error: null }));
      
      // Solicitar acesso ao microfone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      
      // Criar AudioContext
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }
      
      // Criar source node
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      setState({
        stream,
        isActive: true,
        error: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao acessar microfone';
      setState({
        stream: null,
        isActive: false,
        error: errorMessage,
      });
    }
  };

  const stop = () => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }
    
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    
    setState({
      stream: null,
      isActive: false,
      error: null,
    });
  };

  // Cleanup ao desmontar
  useEffect(() => {
    return () => {
      stop();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  return {
    ...state,
    audioContext: audioContextRef.current,
    source: sourceRef.current,
    start,
    stop,
  };
}
