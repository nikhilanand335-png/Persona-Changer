
import React, { useState, useEffect } from 'react';
import { Character } from './types';
import CharacterCard from './components/CharacterCard';
import Studio from './components/Studio';
import CreationFlow from './components/CreationFlow';
import AgeGate from './components/AgeGate';

const App: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [unrestrictedMode, setUnrestrictedMode] = useState(false);
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [isAdultConfirmed, setIsAdultConfirmed] = useState(() => {
    return localStorage.getItem('is-adult') === 'true';
  });

  useEffect(() => {
    const saved = localStorage.getItem('persona-forge-chars');
    if (saved) {
      try {
        setCharacters(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved characters", e);
      }
    }
  }, []);

  const saveCharacters = (updated: Character[]) => {
    setCharacters(updated);
    localStorage.setItem('persona-forge-chars', JSON.stringify(updated));
  };

  const handleToggleUnrestricted = () => {
    if (!unrestrictedMode && !isAdultConfirmed) {
      setShowAgeGate(true);
    } else {
      setUnrestrictedMode(!unrestrictedMode);
    }
  };

  const confirmAge = () => {
    setIsAdultConfirmed(true);
    localStorage.setItem('is-adult', 'true');
    setShowAgeGate(false);
    setUnrestrictedMode(true);
  };

  const clearVault = () => {
    if (window.confirm("Are you sure you want to clear your character library? This will refresh your workspace for new uploads.")) {
      saveCharacters([]);
      setSelectedChar(null);
    }
  };

  const handleUpdate = (updatedChar: Character) => {
    const updated = characters.map(c => c.id === updatedChar.id ? updatedChar : c);
    saveCharacters(updated);
    setSelectedChar(updatedChar);
  };

  const handleCreate = (newChar: Character) => {
    const updated = [newChar, ...characters];
    saveCharacters(updated);
    setIsCreating(false);
    setSelectedChar(newChar);
  };

  const handleDelete = (id: string) => {
    const updated = characters.filter(c => c.id !== id);
    saveCharacters(updated);
    if (selectedChar?.id === id) setSelectedChar(null);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <header className="sticky top-0 z-40 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl">P</div>
          <span className="text-xl font-bold tracking-tight">PersonaForge</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handleToggleUnrestricted}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-all ${unrestrictedMode ? 'bg-red-500/10 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}
          >
            <div className={`w-2 h-2 rounded-full ${unrestrictedMode ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
            {unrestrictedMode ? 'UNRESTRICTED' : 'Standard'}
          </button>
          
          <button 
            onClick={clearVault}
            className="p-2.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all group"
            title="Refresh Workspace (Clear All)"
          >
            <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <button 
            onClick={() => setIsCreating(true)}
            className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-full font-medium transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Character
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {selectedChar ? (
          <Studio 
            character={selectedChar} 
            unrestricted={unrestrictedMode}
            onUpdate={handleUpdate} 
            onClose={() => setSelectedChar(null)} 
          />
        ) : (
          <div className="space-y-8 py-10">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Your Character Vault</h2>
              <p className="text-gray-400">Select a character to enter the studio.</p>
            </div>

            {characters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/10 rounded-3xl space-y-6">
                <div className="bg-white/5 p-6 rounded-full">
                  <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <button onClick={() => setIsCreating(true)} className="bg-white text-black font-semibold px-8 py-3 rounded-xl hover:bg-gray-200 transition-all">Upload Your First Model</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {characters.map((char) => (
                  <CharacterCard key={char.id} character={char} onClick={() => setSelectedChar(char)} onDelete={() => handleDelete(char.id)} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {isCreating && (
        <CreationFlow 
          unrestricted={unrestrictedMode}
          onClose={() => setIsCreating(false)} 
          onComplete={handleCreate} 
        />
      )}

      {showAgeGate && (
        <AgeGate onConfirm={confirmAge} onCancel={() => setShowAgeGate(false)} />
      )}
    </div>
  );
};

export default App;
