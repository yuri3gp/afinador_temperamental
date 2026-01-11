import { useState, useMemo } from 'react';
import type { NoteName } from './types/notes';
import { GUITAR_STRINGS } from './types/tuner';
import type { GuitarString } from './types/tuner';
import { calculateAllStringTunings } from './utils/justIntonation';
import { useAudioInput } from './hooks/useAudioInput';
import { usePitchDetection } from './hooks/usePitchDetection';
import { useTuner } from './hooks/useTuner';
import { KeySelector } from './components/tuner/KeySelector';
import { A4ReferenceSelector } from './components/tuner/A4ReferenceSelector';
import { StringSelector } from './components/tuner/StringSelector';
import { TunerDisplay } from './components/tuner/TunerDisplay';
import { IntervalTable } from './components/info/IntervalTable';
import { CommaDemonstration } from './components/info/CommaDemonstration';
import './App.css';

function App() {
  const [selectedKey, setSelectedKey] = useState<NoteName>('C');
  const [a4Frequency, setA4Frequency] = useState<number>(440);
  const [selectedString, setSelectedString] = useState<GuitarString>(GUITAR_STRINGS[0]);
  const [showInfo, setShowInfo] = useState(false);

  // Calcular afinações para todas as cordas na tonalidade atual
  const stringTunings = useMemo(() => {
    return calculateAllStringTunings(selectedKey, a4Frequency);
  }, [selectedKey, a4Frequency]);

  // Hooks de áudio
  const audioInput = useAudioInput();
  const pitchDetection = usePitchDetection({
    audioContext: audioInput.audioContext,
    source: audioInput.source,
    isActive: audioInput.isActive,
  });

  // Hook do afinador
  const tuner = useTuner({
    selectedString,
    selectedKey,
    detectedFrequency: pitchDetection.frequency,
    clarity: pitchDetection.clarity,
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎸 Afinador de Violão - Just Intonation</h1>
        <p className="subtitle">
          Afinação Justa por Tonalidade - Harmônicos Perfeitos sem Batimentos
        </p>
      </header>

      <main className="app-main">
        <section className="tuner-section">
          <KeySelector selectedKey={selectedKey} onKeyChange={setSelectedKey} />
          
          <A4ReferenceSelector a4Frequency={a4Frequency} onA4FrequencyChange={setA4Frequency} />
          
          <StringSelector
            strings={stringTunings}
            selectedString={selectedString}
            onStringChange={setSelectedString}
          />

          <TunerDisplay
            isActive={audioInput.isActive}
            isDetecting={tuner.isDetecting}
            currentFrequency={pitchDetection.frequency}
            targetFrequency={tuner.targetFrequency}
            deviation={tuner.deviation}
            isInTune={tuner.isInTune}
            direction={tuner.direction}
            onStart={audioInput.start}
            onStop={audioInput.stop}
            error={audioInput.error}
          />
        </section>

        <section className="info-section">
          <div className="info-toggle">
            <button
              className={`toggle-btn ${showInfo ? 'active' : ''}`}
              onClick={() => setShowInfo(!showInfo)}
            >
              {showInfo ? '▼' : '▶'} Informações Educacionais
            </button>
          </div>

          {showInfo && (
            <>
              <IntervalTable stringTunings={stringTunings} selectedKey={selectedKey} />
              <CommaDemonstration />
            </>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Baseado em Afinação Justa (5-limit) • A4 = {a4Frequency} Hz • 
          <a
            href="https://en.wikipedia.org/wiki/Just_intonation"
            target="_blank"
            rel="noopener noreferrer"
          >
            Saiba mais sobre Just Intonation
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
