import { useMemo } from 'react';
import type { NoteName } from '../../types/notes';
import { getNoteFrequency } from '../../utils/noteMapping';
import { calculateStringFrequency } from '../../utils/justIntonation';
import { GUITAR_STRINGS } from '../../types/tuner';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import './ReferencePlayer.css';

interface ReferencePlayerProps {
  selectedKey: NoteName | 'tempered';
  a4Frequency: number;
  onKeyChange: (key: NoteName | 'tempered') => void;
  onA4FrequencyChange: (freq: number) => void;
  onClose: () => void;
}

export function ReferencePlayer({ selectedKey, a4Frequency, onKeyChange, onA4FrequencyChange, onClose }: ReferencePlayerProps) {
  const { playNote } = useAudioPlayer();

  // Calcular frequências das 6 cordas
  const stringFrequencies = useMemo(() => {
    return GUITAR_STRINGS.map(string => {
      if (selectedKey === 'tempered') {
        return {
          ...string,
          frequency: getNoteFrequency(string.note, string.octave, a4Frequency)
        };
      } else {
        return {
          ...string,
          frequency: calculateStringFrequency(string, selectedKey, a4Frequency)
        };
      }
    });
  }, [selectedKey, a4Frequency]);

  // Todas as notas cromáticas
  const chromaticNotes: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  
  // Calcular frequências de todas as notas na oitava 4
  const allNotes = useMemo(() => {
    return chromaticNotes.map(note => ({
      name: note,
      frequency: selectedKey === 'tempered' 
        ? getNoteFrequency(note, 4, a4Frequency)
        : getNoteFrequency(note, 4, a4Frequency) // No modo just, ainda usa temperado para as notas cromaticas
    }));
  }, [selectedKey, a4Frequency]);

  return (
    <div className="reference-player">
      <div className="reference-header">
        <h2>🎵 Ouvir Notas de Referência</h2>
        <button className="btn-close" onClick={onClose}>✕</button>
      </div>

      <div className="reference-info">
        <div className="info-display">
          <p>Tom: <strong>{selectedKey === 'tempered' ? 'Temperado (12-TET)' : selectedKey}</strong></p>
          <p>Frequência A₄: <strong>{a4Frequency} Hz</strong></p>
        </div>
      </div>

      {/* Controles de configuração */}
      <div className="reference-controls">
        <div className="control-group">
          <label>Tom / Mode</label>
          <select 
            value={selectedKey} 
            onChange={(e) => onKeyChange(e.target.value as NoteName | 'tempered')}
            className="control-select"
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

        <div className="control-group">
          <label>Frequência de Lá₄</label>
          <div className="freq-control">
            <input
              type="number"
              value={a4Frequency}
              onChange={(e) => onA4FrequencyChange(Number(e.target.value))}
              min={400}
              max={480}
              step={1}
              className="freq-input"
            />
            <span className="freq-unit">Hz</span>
          </div>
        </div>
      </div>

      {/* Cordas do violão */}
      <div className="guitar-strings-section">
        <h3>Cordas do Violão</h3>
        <div className="guitar-strings">
          {stringFrequencies.map((string, index) => (
            <button
              key={index}
              className="string-button"
              onClick={() => playNote(string.frequency, 2000)}
            >
              <div className="string-number">{index + 1}ª</div>
              <div className="string-note">{string.note}{string.octave}</div>
              <div className="string-freq">{string.frequency.toFixed(2)} Hz</div>
            </button>
          ))}
        </div>
      </div>

      {/* Todas as notas cromáticas */}
      <div className="chromatic-notes-section">
        <h3>Escala Cromática (Oitava 4)</h3>
        <div className="chromatic-notes">
          {allNotes.map((note) => (
            <button
              key={note.name}
              className="note-button"
              onClick={() => playNote(note.frequency, 1500)}
            >
              <div className="note-name-display">{note.name}</div>
              <div className="note-freq-display">{note.frequency.toFixed(2)} Hz</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
