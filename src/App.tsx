import { useState, useMemo, useEffect } from 'react';
import type { NoteName } from './types/notes';
import { calculateAllStringTunings } from './utils/justIntonation';
import { useAudioInput } from './hooks/useAudioInput';
import { usePitchDetection } from './hooks/usePitchDetection';
import { TunerDisplay } from './components/tuner/TunerDisplay';
import { ReferencePlayer } from './components/tuner/ReferencePlayer';
import { IntervalTable } from './components/info/IntervalTable';
import { CommaDemonstration } from './components/info/CommaDemonstration';
import './App.css';

function App() {
  const [selectedKey, setSelectedKey] = useState<NoteName | 'tempered'>('tempered');
  const [a4Frequency, setA4Frequency] = useState<number>(440);
  const [showInfo, setShowInfo] = useState(false);
  const [listenMode, setListenMode] = useState(false);

  // Calcular afinações para todas as cordas na tonalidade atual (só se não for temperado)
  const stringTunings = useMemo(() => {
    if (selectedKey === 'tempered') return null;
    return calculateAllStringTunings(selectedKey, a4Frequency);
  }, [selectedKey, a4Frequency]);

  // Hooks de áudio
  const audioInput = useAudioInput();
  const pitchDetection = usePitchDetection({
    audioContext: audioInput.audioContext,
    source: audioInput.source,
    isActive: audioInput.isActive,
  });

  // Iniciar afinador automaticamente
  useEffect(() => {
    if (!listenMode) {
      audioInput.start();
    } else {
      audioInput.stop();
    }
  }, [listenMode]);

  return (
    <div className="app">
      <main className="app-main">
        {/* Toggle entre Afinador e Ouvir */}
        <div className="mode-toggle">
          <button 
            className={`mode-btn ${!listenMode ? 'active' : ''}`}
            onClick={() => setListenMode(false)}
          >
            🎸 Afinar
          </button>
          <button 
            className={`mode-btn ${listenMode ? 'active' : ''}`}
            onClick={() => setListenMode(true)}
          >
            🔊 Ouvir
          </button>
        </div>

        <section className="tuner-section">
          {!listenMode ? (
            <TunerDisplay
              isActive={audioInput.isActive}
              currentFrequency={pitchDetection.frequency}
              clarity={pitchDetection.clarity}
              onStart={audioInput.start}
              onStop={audioInput.stop}
              error={audioInput.error}
              loudness={pitchDetection.loudness}
              analyser={pitchDetection.analyser}
              a4Frequency={a4Frequency}
              onA4FrequencyChange={setA4Frequency}
              selectedKey={selectedKey}
              onKeyChange={setSelectedKey}
            />
          ) : (
            <ReferencePlayer
              selectedKey={selectedKey}
              a4Frequency={a4Frequency}
              onKeyChange={setSelectedKey}
              onA4FrequencyChange={setA4Frequency}
              onClose={() => setListenMode(false)}
            />
          )}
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
              {selectedKey !== 'tempered' && stringTunings && (
                <IntervalTable stringTunings={stringTunings} selectedKey={selectedKey} />
              )}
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
