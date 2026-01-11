import './A4ReferenceSelector.css';

interface A4ReferenceSelectorProps {
  a4Frequency: number;
  onA4FrequencyChange: (frequency: number) => void;
}

export function A4ReferenceSelector({ a4Frequency, onA4FrequencyChange }: A4ReferenceSelectorProps) {
  return (
    <div className="a4-reference-selector">
      <h3>Referência A4 (Lá)</h3>
      <div className="a4-buttons">
        <button
          className={`a4-btn ${a4Frequency === 440 ? 'active' : ''}`}
          onClick={() => onA4FrequencyChange(440)}
        >
          440 Hz
          <span className="a4-label">Padrão</span>
        </button>
        <button
          className={`a4-btn ${a4Frequency === 432 ? 'active' : ''}`}
          onClick={() => onA4FrequencyChange(432)}
        >
          432 Hz
          <span className="a4-label">Alternativo</span>
        </button>
      </div>
      <p className="a4-explanation">
        {a4Frequency === 440 
          ? 'A4 = 440 Hz é o padrão internacional usado na maioria das músicas.'
          : 'A4 = 432 Hz é considerado por alguns como mais harmonioso e natural.'}
      </p>
    </div>
  );
}
