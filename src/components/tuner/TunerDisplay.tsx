import { formatCents } from '../../utils/cents';
import './TunerDisplay.css';

interface TunerDisplayProps {
  isActive: boolean;
  isDetecting: boolean;
  currentFrequency: number;
  targetFrequency: number;
  deviation: number;
  isInTune: boolean;
  direction: 'low' | 'high' | 'perfect';
  onStart: () => void;
  onStop: () => void;
  error: string | null;
}

export function TunerDisplay({
  isActive,
  isDetecting,
  currentFrequency,
  targetFrequency,
  deviation,
  isInTune,
  direction,
  onStart,
  onStop,
  error,
}: TunerDisplayProps) {
  const getStatusClass = () => {
    if (!isDetecting) return 'idle';
    if (isInTune) return 'in-tune';
    return direction;
  };

  const getStatusText = () => {
    if (!isDetecting) return 'Aguardando som...';
    if (isInTune) return '✓ Afinado!';
    if (direction === 'low') return '↓ Apertar corda';
    return '↑ Soltar corda';
  };

  return (
    <div className="tuner-display">
      <div className="control-buttons">
        {!isActive ? (
          <button className="btn-start" onClick={onStart}>
            🎤 Iniciar Afinador
          </button>
        ) : (
          <button className="btn-stop" onClick={onStop}>
            ⏹ Parar
          </button>
        )}
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {isActive && (
        <>
          <div className={`frequency-display ${getStatusClass()}`}>
            <div className="current-frequency">
              <span className="label">Frequência Detectada</span>
              <span className="value">
                {isDetecting ? `${currentFrequency.toFixed(2)} Hz` : '---'}
              </span>
            </div>
            <div className="target-frequency">
              <span className="label">Frequência Alvo (Just Intonation)</span>
              <span className="value">{targetFrequency.toFixed(2)} Hz</span>
            </div>
          </div>

          <div className={`status-indicator ${getStatusClass()}`}>
            <div className="status-text">{getStatusText()}</div>
            {isDetecting && (
              <div className="cents-deviation">
                {formatCents(deviation)}
              </div>
            )}
          </div>

          <div className="tuning-meter">
            <div className="meter-scale">
              <span>-50¢</span>
              <span>0¢</span>
              <span>+50¢</span>
            </div>
            <div className="meter-bar">
              <div className="meter-center"></div>
              {isDetecting && (
                <div
                  className={`meter-needle ${getStatusClass()}`}
                  style={{
                    left: `${50 + Math.max(-50, Math.min(50, deviation))}%`,
                  }}
                ></div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
