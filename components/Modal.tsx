
import React from 'react';
import { CloseIcon } from './Icon';

interface ModalProps {
  imageUrl: string;
  onClose: () => void;
}

export const Modal: React.FC<ModalProps> = ({ imageUrl, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative max-w-[90vw] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()} 
      >
        <img src={imageUrl} alt="확대된 이미지" className="w-auto h-auto max-w-full max-h-full object-contain rounded-lg" />
        <button 
          onClick={onClose}
          className="absolute -top-4 -right-4 w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform"
          aria-label="닫기"
        >
          <CloseIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};