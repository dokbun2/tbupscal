
import React from 'react';
import { Spinner } from './Spinner';
import { DownloadIcon, ExpandIcon, ImageIcon } from './Icon';

interface OutputSectionProps {
  isLoading: boolean;
  error: string | null;
  upscaledImage: string | null;
  onImageClick: () => void;
  onDownload: () => void;
}

export const OutputSection: React.FC<OutputSectionProps> = ({ isLoading, error, upscaledImage, onImageClick, onDownload }) => {
  return (
    <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 flex flex-col h-full">
      <h2 className="text-2xl font-semibold mb-4 text-white">결과</h2>
      <div className="flex-grow bg-black/30 rounded-lg flex items-center justify-center relative overflow-hidden">
        {isLoading && <Spinner />}
        
        {error && !isLoading && (
          <div className="text-center text-red-400 px-4">
            <p className="font-semibold">생성 실패</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {!isLoading && !error && !upscaledImage && (
          <div className="text-center text-gray-500">
            <ImageIcon className="w-16 h-16 mx-auto mb-4" />
            <p className="font-semibold">향상된 이미지가 여기에 표시됩니다</p>
          </div>
        )}
        
        {upscaledImage && !isLoading && !error && (
          <>
            <img 
              src={upscaledImage} 
              alt="업스케일된 결과" 
              className="w-full h-full object-contain cursor-pointer"
              onClick={onImageClick}
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <button onClick={onImageClick} className="p-2 bg-black/50 rounded-full text-white hover:bg-black/80 transition-all backdrop-blur-sm">
                <ExpandIcon className="w-5 h-5" />
              </button>
              <button onClick={onDownload} className="p-2 bg-black/50 rounded-full text-white hover:bg-black/80 transition-all backdrop-blur-sm">
                <DownloadIcon className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};