import React, { useState } from 'react';
import { CloseIcon, KeyIcon } from './Icon';

interface ApiKeyModalProps {
  currentApiKey: string | null;
  onClose: () => void;
  onSave: (apiKey: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ currentApiKey, onClose, onSave }) => {
  const [inputValue, setInputValue] = useState(currentApiKey || '');

  const handleSave = () => {
    onSave(inputValue);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm"
    >
      <div 
        className="bg-gray-900 border border-gray-800 rounded-xl p-6 w-full max-w-md flex flex-col relative"
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="flex items-center mb-4">
            <KeyIcon className="w-6 h-6 mr-3 text-gray-400" />
            <h2 className="text-xl font-semibold text-white">API 키 연동</h2>
        </div>
        
        <p className="text-gray-400 text-sm mb-4">
            AI 업스케일 기능을 사용하려면 Google AI Studio에서 발급받은 API 키를 입력해주세요.
            입력된 키는 브라우저에만 저장됩니다.
        </p>

        <input 
          type="password"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="여기에 API 키를 붙여넣으세요" 
          className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-2 focus:ring-white/50 focus:border-white/50 focus:outline-none transition mb-6"
        />

        <div className="flex justify-end gap-3">
            <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
            >
                취소
            </button>
            <button 
                onClick={handleSave}
                disabled={!inputValue}
                className="px-4 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                저장하기
            </button>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white"
          aria-label="닫기"
        >
          <CloseIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
