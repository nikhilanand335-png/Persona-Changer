
import React from 'react';

interface AgeGateProps {
  onConfirm: () => void;
  onCancel: () => void;
}

const AgeGate: React.FC<AgeGateProps> = ({ onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl">
      <div className="bg-[#111] w-full max-w-md rounded-[2.5rem] border border-red-500/20 p-10 text-center space-y-8 animate-fade shadow-[0_0_50px_rgba(239,68,68,0.15)]">
        <div className="w-20 h-20 bg-red-500/10 rounded-full mx-auto flex items-center justify-center">
          <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-3xl font-bold text-white">Age Verification</h2>
          <p className="text-gray-400 leading-relaxed">
            You are attempting to enable <span className="text-red-500 font-bold">Unrestricted Mode</span>. This feature removes standard content filters and may generate mature content.
          </p>
        </div>

        <div className="bg-white/5 p-4 rounded-2xl text-xs text-gray-500 italic">
          "I confirm that I am at least 18 years of age and wish to view unfiltered content."
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={onConfirm}
            className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-600/20"
          >
            I am 18+ and Confirm
          </button>
          <button 
            onClick={onCancel}
            className="w-full py-4 bg-white/5 hover:bg-white/10 text-gray-300 font-bold rounded-2xl transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgeGate;
