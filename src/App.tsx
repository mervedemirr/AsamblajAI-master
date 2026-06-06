import { useState } from 'react';
import LandingPage from './components/LandingPage';
import AtelierStudio from './components/AtelierStudio';
import { ProductStyle } from './lib/types';
import { DEFAULT_STYLE } from './lib/styles-catalog';

export default function App() {
  const [view, setView] = useState<'landing' | 'studio'>('landing');
  const [selectedStyle, setSelectedStyle] = useState<ProductStyle>(DEFAULT_STYLE);
  const [selectedMode, setSelectedMode] = useState<'quick' | 'text'>('quick');
  const [selectedQuickSelection, setSelectedQuickSelection] = useState<Record<string, number>>({});
  const [selectedFreeText, setSelectedFreeText] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('');
  const [selectedGenerateIdeas, setSelectedGenerateIdeas] = useState(false);
  const [autoStart, setAutoStart] = useState(false);
  const [autoStartToken, setAutoStartToken] = useState(0);

  const startAtelier = (
    style: ProductStyle,
    mode: 'quick' | 'text',
    quickSelection: Record<string, number>,
    freeText: string,
    theme?: string,
    generateIdeas?: boolean
  ) => {
    setSelectedStyle(style);
    setSelectedMode(mode);
    setSelectedQuickSelection(quickSelection);
    setSelectedFreeText(freeText);
    setSelectedTheme(theme ?? '');
    setSelectedGenerateIdeas(generateIdeas ?? false);
    setAutoStart(true);
    setAutoStartToken((token) => token + 1);
    setView('studio');
  };

  const handleBack = () => {
    setAutoStart(false);
    setView('landing');
  };

  return (
    <div className="min-h-screen bg-sm-base text-sm-text selection:bg-sm-gold selection:text-black font-sans overflow-x-hidden border-8 border-[#1A1A1A] box-border flex flex-col">
      {view === 'landing' ? (
        <LandingPage onStart={startAtelier} />
      ) : (
        <AtelierStudio
          onBack={handleBack}
          initialStyle={selectedStyle}
          initialMode={selectedMode}
          initialQuickSelection={selectedQuickSelection}
          initialFreeText={selectedFreeText}
          initialTheme={selectedTheme}
          initialGenerateIdeas={selectedGenerateIdeas}
          autoStart={autoStart}
          autoStartToken={autoStartToken}
        />
      )}
    </div>
  );
}
