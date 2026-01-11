import type { NoteName } from '../../types/notes';
import { ALL_KEYS } from '../../types/keys';
import './KeySelector.css';

interface KeySelectorProps {
  selectedKey: NoteName;
  onKeyChange: (key: NoteName) => void;
}

export function KeySelector({ selectedKey, onKeyChange }: KeySelectorProps) {
  return (
    <div className="key-selector">
      <h3>Tonalidade (Tom da Música)</h3>
      <div className="key-grid">
        {ALL_KEYS.map((keyInfo) => (
          <button
            key={keyInfo.tonic}
            className={`key-button ${selectedKey === keyInfo.tonic ? 'active' : ''}`}
            onClick={() => onKeyChange(keyInfo.tonic)}
          >
            {keyInfo.name}
          </button>
        ))}
      </div>
      <p className="key-explanation">
        Selecione o tom da música para ajustar as cordas com harmônicos perfeitos nessa tonalidade.
        Cada tom tem diferentes ajustes de comma para eliminar batimentos.
      </p>
    </div>
  );
}
