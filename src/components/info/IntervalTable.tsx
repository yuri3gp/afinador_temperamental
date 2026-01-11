import type { NoteName } from '../../types/notes';
import type { StringTuning } from '../../types/tuner';
import { formatCents } from '../../utils/cents';
import './IntervalTable.css';

interface IntervalTableProps {
  stringTunings: StringTuning[];
  selectedKey: NoteName;
}

export function IntervalTable({ stringTunings, selectedKey }: IntervalTableProps) {
  return (
    <div className="interval-table">
      <h3>Tabela de Intervalos - Tonalidade de {selectedKey}</h3>
      <p className="table-description">
        Esta tabela mostra os ratios matemáticos e desvios em cents do Temperamento Igual
        para cada corda na tonalidade selecionada. Os valores são baseados em Afinação Justa (5-limit).
      </p>
      
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Corda</th>
              <th>Nota</th>
              <th>Intervalo</th>
              <th>Ratio</th>
              <th>Freq. Temperamento Igual</th>
              <th>Freq. Just Intonation</th>
              <th>Diferença (cents)</th>
            </tr>
          </thead>
          <tbody>
            {stringTunings.map((tuning) => {
              const [num, denom] = tuning.ratio;
              const isSharp = tuning.centsFromEqual >= 0;
              
              return (
                <tr key={tuning.string.id}>
                  <td className="cell-string">{tuning.string.stringNumber}ª</td>
                  <td className="cell-note">{tuning.string.displayName}</td>
                  <td className="cell-interval">{tuning.intervalName}</td>
                  <td className="cell-ratio">
                    <span className="ratio-value">{num}:{denom}</span>
                  </td>
                  <td className="cell-freq">{tuning.string.standardFrequency.toFixed(2)} Hz</td>
                  <td className="cell-freq-ji">{tuning.targetFrequency.toFixed(2)} Hz</td>
                  <td className={`cell-cents ${isSharp ? 'sharp' : 'flat'}`}>
                    {formatCents(tuning.centsFromEqual)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className="legend">
        <div className="legend-item">
          <span className="legend-color sharp"></span>
          <span>Valores positivos (+): corda deve ser apertada (mais aguda)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color flat"></span>
          <span>Valores negativos (-): corda deve ser solta (mais grave)</span>
        </div>
      </div>
    </div>
  );
}
