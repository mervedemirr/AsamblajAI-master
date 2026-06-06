import { useState } from 'react';
import LandingPage from './components/LandingPage';
import StudioPage from './components/StudioPage';
import { DomainId, MasterId, ThemeId } from './lib/types';

export default function App() {
  const [view, setView] = useState<'landing' | 'studio'>('landing');
  const [selectedMaster, setSelectedMaster] = useState<MasterId>('leonardo');
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId | null>(null);

  const startExperiment = (master: MasterId, theme: ThemeId, domain: DomainId) => {
    setSelectedMaster(master);
    setSelectedTheme(theme);
    setSelectedDomain(domain);
    setView('studio');
  };

  return (
    <div className="min-h-screen bg-sm-base text-sm-text selection:bg-sm-gold selection:text-black font-sans overflow-x-hidden border-8 border-[#1A1A1A] box-border flex flex-col">
      {view === 'landing' ? (
        <LandingPage onStart={startExperiment} />
      ) : (
        <StudioPage
          master={selectedMaster}
          domain={selectedDomain!}
          theme={selectedTheme!}
          onBack={() => setView('landing')}
        />
      )}
    </div>
  );
}
