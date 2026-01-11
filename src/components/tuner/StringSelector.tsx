import type { GuitarString, StringTuning } from '../../types/tuner';
import { formatCents } from '../../utils/cents';
import './StringSelector.css';

interface StringSelectorProps {
  strings: StringTuning[];
  selectedString: GuitarString;
  onStringChange: (string: GuitarString) => void;
}

export function StringSelector({ strings, selectedString, onStringChange }: StringSelectorProps) {
  return (
    <div className="string-selector">
      <h3>Selecione a Corda</h3>
      <div className="strings-grid">
        {strings.map((tuning) => {
          const isSelected = selectedString.id === tuning.string.id;
          const [num, denom] = tuning.ratio;
          
          return (
            <button
              key={tuning.string.id}
              className={`string-button ${isSelected ? 'active' : ''}`}
              onClick={() => onStringChange(tuning.string)}
            >
              <div className="string-number">{tuning.string.stringNumber}ª</div>
              <div className="string-note">{tuning.string.displayName}</div>
              <div className="string-frequency">{tuning.targetFrequency.toFixed(2)} Hz</div>
              <div className="string-ratio">{num}:{denom}</div>
              <div className="string-interval">{tuning.intervalName}</div>
              <div className={`string-cents ${tuning.centsFromEqual >= 0 ? 'sharp' : 'flat'}`}>
                {formatCents(tuning.centsFromEqual)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
