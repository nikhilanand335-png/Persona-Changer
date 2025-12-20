
import React from 'react';
import { Character } from '../types';

interface CharacterCardProps {
  character: Character;
  onClick: () => void;
  onDelete: () => void;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ character, onClick, onDelete }) => {
  return (
    <div 
      className="group relative bg-[#111] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all cursor-pointer animate-fade"
      onClick={onClick}
    >
      <div className="aspect-[3/4] overflow-hidden">
        <img 
          src={character.imageUrl} 
          alt={character.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
      
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className="text-lg font-bold group-hover:text-indigo-400 transition-colors">{character.name}</h3>
        <p className="text-xs text-gray-400 line-clamp-1 mt-1">{character.basePrompt}</p>
      </div>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
      </button>
    </div>
  );
};

export default CharacterCard;
