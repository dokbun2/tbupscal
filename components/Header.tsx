import React from 'react';
import { PlugIcon } from './Icon';

interface HeaderProps {
  onApiKeyClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onApiKeyClick }) => {
  return (
    <header className="bg-gray-900/70 border-b border-gray-800 sticky top-0 z-10 backdrop-blur-sm">
      <div className="px-4 flex items-center justify-between h-16">
        <h1 className="text-xl font-bold text-white">TOOLB UPSCALER</h1>
        <button 
          onClick={onApiKeyClick}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-semibold text-gray-300 hover:bg-gray-700 transition-colors"
        >
          <PlugIcon className="w-4 h-4" />
          <span>API 연동</span>
        </button>
      </div>
    </header>
  );
};