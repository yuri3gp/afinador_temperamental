import { useState } from 'react';
import type { NoteName } from '../../types/notes';
import { ALL_KEYS } from '../../types/keys';
import { calculateStringFrequency } from '../../utils/justIntonation';
import type { GuitarString } from '../../types/tuner';
import { frequencyToCents, formatCents } from '../../utils/cents';
import { SYNTONIC_COMMA } from '../../utils/justIntonation';
import './CommaDemonstration.css';

export function CommaDemonstration() {
  const [key1, setKey1] = useState<NoteName>('C');
  const [key2, setKey2] = useState<NoteName>('E');
  const [selectedNote, setSelectedNote] = useState<NoteName>('E');

  // Criar objeto GuitarString temporário para cálculo
  const tempString: GuitarString = {
    id: 'E6',
    stringNumber: 6,
    note: selectedNote,
    octave: 2,
    standardFrequency: 82.41,
    displayName: `${selectedNote}2`,
  };

  const freq1 = calculateStringFrequency(tempString, key1);
  const freq2 = calculateStringFrequency(tempString, key2);
  const difference = frequencyToCents(freq1, freq2);

  return (
    <div className="comma-demonstration">
      <h3>Demonstração da Comma Sintônica</h3>
      
      <div className="comma-explanation">
        <p>
          A <strong>comma sintônica</strong> é a diferença fundamental na Afinação Justa que causa
          a mesma nota ter frequências diferentes dependendo da tonalidade.
        </p>
        <div className="comma-value">
          Comma Sintônica = {SYNTONIC_COMMA.ratio[0]}:{SYNTONIC_COMMA.ratio[1]} ≈ {SYNTONIC_COMMA.cents.toFixed(2)} cents
        </div>
        <p className="comma-description">
          {SYNTONIC_COMMA.description}
        </p>
      </div>

      <div className="comparison-container">
        <h4>Compare a mesma nota em duas tonalidades:</h4>
        
        <div className="selectors">
          <div className="selector-group">
            <label>Nota:</label>
            <select value={selectedNote} onChange={(e) => setSelectedNote(e.target.value as NoteName)}>
              {ALL_KEYS.map(k => (
                <option key={k.tonic} value={k.tonic}>{k.name}</option>
              ))}
            </select>
          </div>
          
          <div className="selector-group">
            <label>Tonalidade 1:</label>
            <select value={key1} onChange={(e) => setKey1(e.target.value as NoteName)}>
              {ALL_KEYS.map(k => (
                <option key={k.tonic} value={k.tonic}>{k.name}</option>
              ))}
            </select>
          </div>
          
          <div className="selector-group">
            <label>Tonalidade 2:</label>
            <select value={key2} onChange={(e) => setKey2(e.target.value as NoteName)}>
              {ALL_KEYS.map(k => (
                <option key={k.tonic} value={k.tonic}>{k.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="results">
          <div className="result-card">
            <div className="result-key">Tom de {key1}</div>
            <div className="result-freq">{freq1.toFixed(2)} Hz</div>
          </div>
          
          <div className="result-arrow">
            <div className="arrow">→</div>
            <div className="difference">
              Diferença: <strong>{formatCents(Math.abs(difference))}</strong>
            </div>
          </div>
          
          <div className="result-card">
            <div className="result-key">Tom de {key2}</div>
            <div className="result-freq">{freq2.toFixed(2)} Hz</div>
          </div>
        </div>

        {Math.abs(difference) > 0.1 && (
          <div className="interpretation">
            <p>
              A nota <strong>{selectedNote}</strong> em <strong>{key1}</strong> é{' '}
              <strong>{Math.abs(difference).toFixed(1)} cents</strong>{' '}
              {difference > 0 ? 'mais aguda' : 'mais grave'} do que em <strong>{key2}</strong>.
            </p>
            {Math.abs(Math.abs(difference) - SYNTONIC_COMMA.cents) < 5 && (
              <p className="comma-note">
                ✨ Esta diferença está próxima de uma comma sintônica! Isso demonstra como
                a mesma nota muda de frequência para manter os harmônicos puros em cada tonalidade.
              </p>
            )}
          </div>
        )}

        {Math.abs(difference) < 0.1 && (
          <div className="interpretation">
            <p>
              As frequências são praticamente idênticas porque <strong>{selectedNote}</strong> tem
              o mesmo papel harmônico (mesmo intervalo) em ambas as tonalidades.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
