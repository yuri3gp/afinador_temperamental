import { useEffect, useRef } from 'react';
import './WaveformDisplay.css';

interface WaveformDisplayProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
}

export function WaveformDisplay({ analyser, isActive }: WaveformDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!analyser || !isActive || !canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.fftSize;
    const dataArray = new Float32Array(bufferLength);

    const draw = () => {
      if (!isActive) return;

      animationIdRef.current = requestAnimationFrame(draw);

      analyser.getFloatTimeDomainData(dataArray);

      // Limpar canvas com fundo escuro
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Desenhar forma de onda
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d4af37'; // Tom dourado/amarelo
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i];
        const y = (v * 0.5 + 0.5) * canvas.height;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.stroke();
    };

    draw();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [analyser, isActive]);

  return (
    <div className="waveform-display">
      <canvas
        ref={canvasRef}
        width={800}
        height={120}
        className="waveform-canvas"
      />
    </div>
  );
}
