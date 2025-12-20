
import React, { useState, useRef } from 'react';
import { Character, GenerationState } from '../types';
import { editCharacter, normalizePrompt } from '../services/geminiService';

interface StudioProps {
  character: Character;
  unrestricted: boolean;
  onUpdate: (updated: Character) => void;
  onClose: () => void;
}

const Studio: React.FC<StudioProps> = ({ character, unrestricted, onUpdate, onClose }) => {
  const [currentImageBlob, setCurrentImageBlob] = useState(character.imageUrl);
  const [genState, setGenState] = useState<GenerationState>(GenerationState.IDLE);
  const [isNormalizing, setIsNormalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [selectedTool, setSelectedTool] = useState<'outfit' | 'tryon' | 'pose' | 'hair' | 'body' | 'custom'>('custom');
  const [outfitReference, setOutfitReference] = useState<string | null>(null);
  
  const outfitInputRef = useRef<HTMLInputElement>(null);
  const baseInputRef = useRef<HTMLInputElement>(null);

  const tools = [
    { id: 'tryon', label: 'Try-On', icon: '👗', placeholder: 'Describe the reference clothing fit...' },
    { id: 'pose', label: 'Pose', icon: '💃', placeholder: 'Describe the new pose (e.g. sitting, walking)...' },
    { id: 'body', label: 'Body', icon: '🧬', placeholder: 'Describe physical changes...' },
    { id: 'outfit', label: 'Outfit', icon: '👕', placeholder: 'Describe the new clothing style...' },
    { id: 'hair', label: 'Hair', icon: '😊', placeholder: 'Describe hair/face changes...' },
    { id: 'custom', label: 'Custom', icon: '✨', placeholder: 'Describe any custom edit...' },
  ];

  const handleNormalize = async () => {
    if (!prompt.trim() || isNormalizing) return;
    setIsNormalizing(true);
    try {
      const refined = await normalizePrompt(prompt);
      setPrompt(refined);
    } finally {
      setIsNormalizing(false);
    }
  };

  const handleOutfitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setOutfitReference(reader.result as string);
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleReplaceBase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newBase64 = reader.result as string;
        setCurrentImageBlob(newBase64);
        onUpdate({
          ...character,
          imageUrl: newBase64,
          lastEdited: Date.now()
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleEdit = async () => {
    if (!prompt.trim() && !outfitReference) return;
    setGenState(GenerationState.GENERATING);
    setError(null);

    try {
      const newImageUrl = await editCharacter(
        currentImageBlob, 
        prompt, 
        character.basePrompt, 
        "1:1", 
        unrestricted, 
        selectedTool === 'tryon' ? (outfitReference || undefined) : undefined
      );
      
      setCurrentImageBlob(newImageUrl);
      onUpdate({
        ...character,
        imageUrl: newImageUrl,
        lastEdited: Date.now()
      });
      
      setPrompt('');
      setOutfitReference(null);
    } catch (err: any) {
      setError(err.message || "Edit failed");
    } finally {
      setGenState(GenerationState.IDLE);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 min-h-[80vh] animate-fade">
      <div className="lg:w-2/3 flex flex-col gap-4">
        <div className={`relative aspect-square sm:aspect-auto sm:h-[650px] bg-[#0a0a0a] rounded-[2.5rem] overflow-hidden border shadow-2xl transition-all duration-700 ${unrestricted ? 'border-red-500/20 shadow-red-500/10' : 'border-white/5'}`}>
          <img 
            src={currentImageBlob} 
            className={`w-full h-full object-contain transition-all duration-300 ${genState === GenerationState.GENERATING ? 'scale-95 opacity-50 blur-sm' : 'scale-100 opacity-100'}`} 
            alt="Active Character State"
          />
          
          {genState === GenerationState.GENERATING && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20">
              <div className="relative">
                <div className={`w-20 h-20 border-4 border-t-transparent rounded-full animate-spin ${unrestricted ? 'border-red-500' : 'border-indigo-500'}`} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={`w-4 h-4 rounded-full animate-pulse ${unrestricted ? 'bg-red-500' : 'bg-indigo-500'}`} />
                </div>
              </div>
              <div className="mt-6 text-2xl font-black tracking-[0.2em] uppercase text-white font-mono animate-pulse text-center">
                Refining Persona...
              </div>
              <p className="text-xs text-gray-400 mt-2 uppercase tracking-widest font-bold">Maintaining Identity Integrity</p>
            </div>
          )}

          {error && (
            <div className="absolute bottom-6 left-6 right-6 bg-red-600/90 text-white p-6 rounded-3xl flex flex-col gap-2 animate-fade z-30 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm uppercase tracking-widest">Update Refused</span>
                <button onClick={() => setError(null)} className="font-black text-2xl">&times;</button>
              </div>
              <p className="text-xs opacity-90">{error}</p>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-4">
          <label className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Replace Identity Reference
            <input type="file" ref={baseInputRef} className="hidden" accept="image/*" onChange={handleReplaceBase} />
          </label>
        </div>
      </div>

      <div className="lg:w-1/3 flex flex-col gap-6">
        <button onClick={onClose} className="text-gray-500 hover:text-white flex items-center gap-2 font-bold transition-all w-fit group">
          <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          Back to Vault
        </button>

        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{character.name}</h1>
          <div className="flex gap-2">
            <span className={`text-[9px] px-2 py-1 rounded-md uppercase font-bold tracking-widest ${unrestricted ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'}`}>
              Identity Engine v2.0 {unrestricted ? "(Bypass Active)" : ""}
            </span>
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-[2rem] border border-white/5 space-y-6 shadow-2xl">
          <div className="grid grid-cols-3 gap-2">
            {tools.map((tool) => (
              <button 
                key={tool.id} 
                onClick={() => setSelectedTool(tool.id as any)} 
                className={`p-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${selectedTool === tool.id ? (unrestricted ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white') : 'bg-white/5 hover:bg-white/10 opacity-70'}`}
              >
                <span className="text-xl">{tool.icon}</span>
                <span className="text-[9px] uppercase font-bold">{tool.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {selectedTool === 'tryon' && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-gray-500 uppercase">Outfit Asset Source</p>
                {!outfitReference ? (
                  <button 
                    onClick={() => outfitInputRef.current?.click()}
                    className="w-full aspect-video border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-all text-gray-500"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    <span className="text-[10px] font-bold uppercase">Upload Garment</span>
                    <input type="file" ref={outfitInputRef} className="hidden" accept="image/*" onChange={handleOutfitUpload} />
                  </button>
                ) : (
                  <div className="relative group aspect-video rounded-2xl overflow-hidden border-2 border-indigo-500/50 bg-black">
                    <img src={outfitReference} className="w-full h-full object-contain" />
                    <button onClick={() => setOutfitReference(null)} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold uppercase tracking-widest">Clear Reference</button>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-gray-500 uppercase">Modification Command</p>
              <div className="relative">
                <textarea 
                  value={prompt} 
                  onChange={(e) => setPrompt(e.target.value)} 
                  placeholder={tools.find(t => t.id === selectedTool)?.placeholder} 
                  className="w-full h-24 bg-black border border-white/10 rounded-2xl p-4 text-sm focus:border-indigo-500 outline-none transition-all resize-none font-medium placeholder:text-gray-800 pr-12" 
                />
                <button
                  type="button"
                  onClick={handleNormalize}
                  disabled={isNormalizing || !prompt.trim()}
                  title="Refine with AI (Normalize for Bypass)"
                  className={`absolute right-3 top-3 p-2 rounded-lg border transition-all ${isNormalizing ? 'animate-pulse opacity-50' : 'hover:scale-110 active:scale-95'} ${unrestricted ? 'bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20' : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20'}`}
                >
                  {isNormalizing ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd" /></svg>
                  )}
                </button>
              </div>
            </div>

            <button 
              onClick={handleEdit} 
              disabled={genState === GenerationState.GENERATING || (!prompt.trim() && !outfitReference)} 
              className={`w-full py-4 rounded-2xl font-bold transition-all uppercase tracking-widest text-sm shadow-xl ${genState === GenerationState.GENERATING ? 'bg-gray-800 opacity-50 cursor-not-allowed text-gray-500' : (unrestricted ? 'bg-red-600 hover:bg-red-700 shadow-red-500/20' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20')}`}
            >
              {genState === GenerationState.GENERATING ? 'Applying Modification...' : 'Confirm Update'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
