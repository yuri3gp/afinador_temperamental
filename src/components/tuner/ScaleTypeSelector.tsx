import type { ScaleType } from '../../types/keys';
import './ScaleTypeSelector.css';

interface ScaleTypeSelectorProps {
  scaleType: ScaleType;
  onScaleTypeChange: (scaleType: ScaleType) => void;
}

export function ScaleTypeSelector({ scaleType, onScaleTypeChange }: ScaleTypeSelectorProps) {
  return (
    <div className="scale-type-selector">
      <h3>Tipo de Escala</h3>
      <div className="scale-type-buttons">
        <button
          className={`scale-type-btn ${scaleType === 'major' ? 'active' : ''}`}
          onClick={() => onScaleTypeChange('major')}
        >
          Maior
        </button>
        <button
          className={`scale-type-btn ${scaleType === 'minor' ? 'active' : ''}`}
          onClick={() => onScaleTypeChange('minor')}
        >
          Menor
        </button>
      </div>
      <p className="scale-type-explanation">
        {scaleType === 'major' 
          ? 'Escala Maior usa terça maior (5:4) e sexta maior (5:3) para harmônicos brilhantes.'
          : 'Escala Menor usa terça menor (6:5) e sexta menor (8:5) para harmônicos mais escuros.'}
      </p>
    </div>
  );
}
