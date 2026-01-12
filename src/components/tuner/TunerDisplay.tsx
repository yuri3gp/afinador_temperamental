import { useMemo } from 'react';
import { getClosestNote, getNoteFrequency, formatNoteName } from '../../utils/noteMapping';
import { calculateStringFrequency } from '../../utils/justIntonation';
import { GUITAR_STRINGS } from '../../types/tuner';
import { frequencyToCents, isInTune as checkInTune } from '../../utils/cents';
import type { NoteName } from '../../types/notes';
import { WaveformDisplay } from './WaveformDisplay';
import './TunerDisplay.css';

interface TunerDisplayProps {
  isActive: boolean;
  currentFrequency: number;
  clarity: number;
  onStart: () => void;
  onStop: () => void;
  error: string | null;
  loudness: number;
  analyser: AnalyserNode | null;
  a4Frequency: number;
  onA4FrequencyChange: (freq: number) => void;
  selectedKey: NoteName | 'tempered';
  onKeyChange: (key: NoteName | 'tempered') => void;
}

export function TunerDisplay({
  isActive,
  currentFrequency,
  clarity,
  onStart,
  onStop,
  error,
  loudness,
  analyser,
  a4Frequency,
  onA4FrequencyChange,
  selectedKey,
  onKeyChange,
}: TunerDisplayProps) {
  // Detectar se está tocando com boa confiança
  const isDetecting = clarity > 0.7 && currentFrequency > 0;
  
  // Detectar nota e oitava da frequência atual
  const detectedNote = useMemo(() => {
    if (!isDetecting) return null;
    const note = getClosestNote(currentFrequency);
    
    // No modo just intonation, determinar se é sustenido ou bemol baseado na frequência
    if (selectedKey !== 'tempered' && note.flatName) {
      // Calcular frequência para ambas as notas
      const sharpString = { note: note.note, octave: note.octave, standardFrequency: 0 };
      const flatString = { note: note.flatName, octave: note.octave, standardFrequency: 0 };
      
      const sharpFreq = calculateStringFrequency(sharpString as any, selectedKey, a4Frequency);
      const flatFreq = calculateStringFrequency(flatString as any, selectedKey, a4Frequency);
      
      // Usar a notação mais próxima da frequência detectada
      const sharpDiff = Math.abs(currentFrequency - sharpFreq);
      const flatDiff = Math.abs(currentFrequency - flatFreq);
      
      if (flatDiff < sharpDiff) {
        return { ...note, note: note.flatName, flatName: undefined };
      }
    }
    
    return note;
  }, [currentFrequency, isDetecting, selectedKey, a4Frequency]);

  // Calcular frequência alvo e desvio
  const { deviation } = useMemo(() => {
    if (!detectedNote) return { deviation: 0 };

    let target: number;
    
    if (selectedKey === 'tempered') {
      // Modo temperado: usar temperamento igual
      target = getNoteFrequency(detectedNote.note, detectedNote.octave, a4Frequency);
    } else {
      // Modo Just Intonation: encontrar a corda correspondente e calcular
      const matchingString = GUITAR_STRINGS.find(s => 
        s.note === detectedNote.note && s.octave === detectedNote.octave
      );
      
      if (matchingString) {
        target = calculateStringFrequency(matchingString, selectedKey, a4Frequency);
      } else {
        // Se não encontrar corda correspondente, usar temperado como fallback
        target = getNoteFrequency(detectedNote.note, detectedNote.octave, a4Frequency);
      }
    }

    const dev = frequencyToCents(target, currentFrequency);
    return { deviation: dev };
  }, [detectedNote, selectedKey, a4Frequency, currentFrequency]);

  // Verificar se está afinado
  const isInTune = checkInTune(deviation, 3);
  const direction = isInTune ? 'perfect' : (deviation > 0 ? 'high' : 'low');

  const getStatusClass = () => {
    if (!isDetecting) return 'idle';
    if (isInTune) return 'in-tune';
    return direction;
  };

  const renderCentScale = () => {
    const cents = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
    return cents.map((cent) => (
      <div key={cent} className="cent-mark">
        <div className="cent-tick"></div>
        <span className="cent-label">{cent > 0 ? `+${cent}` : cent}</span>
      </div>
    ));
  };

  const getNeedlePosition = () => {
    const clampedDeviation = Math.max(-40, Math.min(40, deviation));
    // Mapear de -40...+40 para 0...100%
    return ((clampedDeviation + 40) / 80) * 100;
  };

  return (
    <div className="tuner-display-modern">
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {!isActive ? (
        <div className="start-screen">
          <button className="btn-start-modern" onClick={onStart}>
            🎤 Iniciar Afinador
          </button>
        </div>
      ) : (
        <>
          {/* Waveform */}
          <WaveformDisplay analyser={analyser} isActive={isActive} />

          <div className="tuner-content">
            {/* Seção Pitch */}
            <div className="pitch-section">
              <h3 className="section-title">Afinação</h3>
              <div className="cent-meter">
                <div className="cent-scale">
                  {renderCentScale()}
                </div>
                <div className="cent-needle-container">
                  {isDetecting && (
                    <div 
                      className={`cent-needle ${getStatusClass()}`}
                      style={{ left: `${getNeedlePosition()}%` }}
                    >
                      <div className="needle-pointer"></div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Display grande da nota */}
              <div className="note-display">
                <span className="note-name">
                  {detectedNote ? formatNoteName(detectedNote.note, detectedNote.flatName, selectedKey === 'tempered') : '—'}
                </span>
                <span className="note-octave">
                  {detectedNote ? detectedNote.octave : ''}
                </span>
              </div>
              <div className="frequency-label">
                {isDetecting ? `${currentFrequency.toFixed(1)} Hz` : '---'}
              </div>
            </div>

            {/* Seção Signal */}
            <div className="signal-section">
              <h3 className="section-title">Sinal</h3>
              
              <div className="signal-meter">
                <label>Volume</label>
                <div className="meter-bar">
                  <div 
                    className="meter-fill loudness"
                    style={{ width: `${loudness * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="signal-meter">
                <label>Clareza</label>
                <div className="meter-bar">
                  <div 
                    className="meter-fill clarity"
                    style={{ width: `${clarity * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Settings */}
              <div className="settings-section">
                <h3 className="section-title">Configurações</h3>
                
                {/* Seletor de Tom */}
                <div className="key-setting">
                  <label>Tom / Mode</label>
                  <select 
                    value={selectedKey} 
                    onChange={(e) => onKeyChange(e.target.value as NoteName | 'tempered')}
                    className="key-select"
                  >
                    <option value="tempered">Temperado (12-TET)</option>
                    <option value="C">C (Dó)</option>
                    <option value="C#">C# (Dó#)</option>
                    <option value="Db">Db (Réb)</option>
                    <option value="D">D (Ré)</option>
                    <option value="D#">D# (Ré#)</option>
                    <option value="Eb">Eb (Mib)</option>
                    <option value="E">E (Mi)</option>
                    <option value="F">F (Fá)</option>
                    <option value="F#">F# (Fá#)</option>
                    <option value="Gb">Gb (Solb)</option>
                    <option value="G">G (Sol)</option>
                    <option value="G#">G# (Sol#)</option>
                    <option value="Ab">Ab (Láb)</option>
                    <option value="A">A (Lá)</option>
                    <option value="A#">A# (Lá#)</option>
                    <option value="Bb">Bb (Sib)</option>
                    <option value="B">B (Si)</option>
                  </select>
                </div>

                <div className="a4-setting">
                  <label>Frequência de Lá₄</label>
                  <div className="a4-control">
                    <input
                      type="number"
                      value={a4Frequency}
                      onChange={(e) => onA4FrequencyChange(Number(e.target.value))}
                      min={400}
                      max={480}
                      step={1}
                      className="a4-input"
                    />
                    <span className="a4-unit">Hz</span>
                  </div>
                </div>
                
                <button className="btn-stop-modern" onClick={onStop}>
                  PARAR
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
