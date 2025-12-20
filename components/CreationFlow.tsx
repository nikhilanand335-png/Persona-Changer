
import React, { useState, useRef } from 'react';
import { Character, GenerationState } from '../types';
import { generateCharacter, normalizePrompt } from '../services/geminiService';

interface CreationFlowProps {
  unrestricted: boolean;
  onClose: () => void;
  onComplete: (char: Character) => void;
}

const CreationFlow: React.FC<CreationFlowProps> = ({ unrestricted, onClose, onComplete }) => {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "3:4" | "4:3" | "9:16" | "16:9">("1:1");
  const [genState, setGenState] = useState<GenerationState>(GenerationState.IDLE);
  const [isNormalizing, setIsNormalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReset = () => {
    setName('');
    setPrompt('');
    setUploadedImage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || (!prompt && !uploadedImage)) return;
    setGenState(GenerationState.GENERATING);
    setError(null);
    try {
      let finalImageUrl = uploadedImage;
      if (!uploadedImage) {
        finalImageUrl = await generateCharacter(prompt, aspectRatio, unrestricted);
      }
      onComplete({
        id: Date.now().toString(),
        name,
        imageUrl: finalImageUrl!,
        basePrompt: prompt || "Custom Media Upload",
        lastEdited: Date.now()
      });
    } catch (err: any) {
      setError(err.message || 'Generation failed');
      setGenState(GenerationState.ERROR);
    } finally {
      if (genState !== GenerationState.ERROR) setGenState(GenerationState.IDLE);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const removeImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className={`bg-[#111] w-full max-w-2xl rounded-3xl border overflow-hidden animate-fade shadow-2xl transition-colors ${unrestricted ? 'border-red-500/20' : 'border-white/10'}`}>
        <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold">New Persona</h2>
            {unrestricted && <span className="bg-red-600 text-[10px] font-bold px-2 py-0.5 rounded text-white tracking-widest uppercase">Unrestricted</span>}
          </div>
          <button onClick={handleReset} className="text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-colors">Clear Form</button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Character Name" 
            required 
            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all" 
          />
          
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex gap-2">
                {(["1:1", "3:4", "9:16"] as const).map(ratio => (
                  <button 
                    key={ratio} 
                    type="button" 
                    onClick={() => setAspectRatio(ratio)} 
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${aspectRatio === ratio ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-black border-white/10 text-gray-500'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
              <label className="flex items-center justify-center bg-white/5 border border-white/10 rounded-lg text-xs font-bold cursor-pointer hover:bg-white/10 transition-all text-gray-400">
                {uploadedImage ? "Replace Media" : "Upload Base Image"}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileUpload} 
                  accept="image/*" 
                />
              </label>
            </div>

            {uploadedImage && (
              <div className="relative group w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
                <img src={uploadedImage} className="w-full h-full object-contain" alt="Uploaded base" />
                <button 
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500 rounded-lg text-white transition-all shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-[10px] font-bold uppercase text-indigo-400 border border-indigo-500/30">Reference Active</div>
              </div>
            )}
          </div>

          {!uploadedImage && (
            <div className="relative">
              <textarea 
                value={prompt} 
                onChange={(e) => setPrompt(e.target.value)} 
                placeholder="Describe the visual identity (e.g. 'A woman with neon blue hair wearing techwear')..." 
                required={!uploadedImage}
                className="w-full h-32 bg-black border border-white/10 rounded-xl px-4 py-3 text-sm resize-none focus:border-indigo-500 transition-all pr-12" 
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
          )}

          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-lg">{error}</div>}
          
          <div className="flex gap-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 border border-white/10 rounded-xl font-bold hover:bg-white/5 transition-all uppercase tracking-widest text-xs">Cancel</button>
            <button 
              type="submit" 
              disabled={genState === GenerationState.GENERATING} 
              className={`flex-[2] py-4 rounded-xl font-bold uppercase tracking-widest text-xs transition-all ${genState === GenerationState.GENERATING ? 'bg-gray-800 opacity-50 cursor-not-allowed text-gray-400' : (unrestricted ? 'bg-red-600 text-white shadow-lg' : 'bg-white text-black shadow-lg hover:bg-gray-200')}`}
            >
              {genState === GenerationState.GENERATING ? 'Generating...' : 'Confirm character'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreationFlow;
