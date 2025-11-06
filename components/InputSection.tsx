import React, { useState, useCallback, useRef } from 'react';
import type { ImageDataState, UpscaleMode } from '../types';
import { MimeType } from '../types';
import { UploadCloudIcon, LinkIcon, RefreshCwIcon } from './Icon';

interface InputSectionProps {
  onImageSelected: (imageData: ImageDataState) => void;
  onGenerate: () => void;
  onReset: () => void;
  scaleRatio: string;
  setScaleRatio: (ratio: string) => void;
  isLoading: boolean;
  originalImage: ImageDataState | null;
  upscaleMode: UpscaleMode;
  setUpscaleMode: (mode: UpscaleMode) => void;
}

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix
      const parts = base64String.split(',');
      if (parts.length === 2) {
        resolve(parts[1]);
      } else {
        reject(new Error('잘못된 base64 문자열 형식입니다'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const InputSection: React.FC<InputSectionProps> = ({ 
  onImageSelected, onGenerate, onReset, scaleRatio, setScaleRatio, isLoading, originalImage, upscaleMode, setUpscaleMode
}) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('잘못된 파일 형식입니다. JPG, PNG, 또는 WEBP 파일을 업로드해주세요.');
        return;
      }
      setError(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const base64 = dataUrl.split(',')[1];
        onImageSelected({ 
          base64, 
          mimeType: file.type as MimeType,
          displayUrl: dataUrl
        });
      };
      reader.readAsDataURL(file);
    }
  }, [onImageSelected]);

  const handleUrlSubmit = useCallback(async () => {
    if (!url) {
      setError('URL을 입력해주세요.');
      return;
    }
    setError('URL에서 이미지 로딩 중...');
    try {
      // Note: This can fail due to CORS policy on the remote server.
      // A server-side proxy would be needed for a robust solution.
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`이미지를 가져오는 데 실패했습니다. 상태: ${response.status}`);
      }
      const blob = await response.blob();
      const mimeType = blob.type;
       if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        throw new Error('URL이 유효한 이미지(JPG, PNG, WEBP)를 가리키지 않습니다.');
      }
      const base64 = await blobToBase64(blob);
      const displayUrl = URL.createObjectURL(blob);
      onImageSelected({ base64, mimeType: mimeType as MimeType, displayUrl });
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'URL에서 이미지를 로드할 수 없습니다.');
    }
  }, [url, onImageSelected]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      if (fileInputRef.current) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInputRef.current.files = dataTransfer.files;
        // Manually trigger change event
        const changeEvent = new Event('change', { bubbles: true });
        fileInputRef.current.dispatchEvent(changeEvent);
      }
    }
  }, []);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleResetClick = () => {
    onReset();
    setUrl('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 flex flex-col h-full">
      <h2 className="text-2xl font-semibold mb-4 text-white">이미지 업로드</h2>
      
      {originalImage ? (
        <div className="flex-grow flex flex-col items-center justify-center">
          <img src={originalImage.displayUrl} alt="원본 미리보기" className="max-h-64 w-auto object-contain rounded-md mb-4 border border-gray-700"/>
        </div>
      ) : (
        <div 
          className="flex-grow border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center p-6 text-center text-gray-400 cursor-pointer hover:border-gray-500 hover:bg-gray-800/20 transition-colors"
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <UploadCloudIcon className="w-12 h-12 mb-4" />
          <p className="font-semibold">여기에 이미지를 드래그 앤 드롭하세요</p>
          <p className="text-sm">또는 클릭하여 찾아보기</p>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/jpeg,image/png,image/webp" />
        </div>
      )}

      <div className="flex items-center my-6">
        <hr className="flex-grow border-t border-gray-700" />
        <span className="px-4 text-gray-500 text-sm">또는</span>
        <hr className="flex-grow border-t border-gray-700" />
      </div>

      <div className="flex items-center gap-2">
        <LinkIcon className="w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="이미지 URL 붙여넣기" 
          className="flex-grow bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-2 focus:ring-white/50 focus:border-white/50 focus:outline-none transition"
        />
        <button 
          onClick={handleUrlSubmit}
          className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 font-semibold transition-colors disabled:opacity-50"
          disabled={isLoading}
        >
          불러오기
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-300 mb-2">업스케일 방식</label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-gray-800 rounded-lg">
          <button
            onClick={() => setUpscaleMode('simple')}
            className={`w-full py-2 rounded-md text-sm font-semibold transition-colors ${
              upscaleMode === 'simple' ? 'bg-white text-black' : 'bg-transparent text-gray-300 hover:bg-gray-700'
            }`}
          >
            단순 업스케일
          </button>
          <button
            onClick={() => setUpscaleMode('ai')}
            className={`w-full py-2 rounded-md text-sm font-semibold transition-colors ${
              upscaleMode === 'ai' ? 'bg-white text-black' : 'bg-transparent text-gray-300 hover:bg-gray-700'
            }`}
          >
            AI 업스케일
          </button>
        </div>
      </div>
      
      <div className="mt-4">
        <label htmlFor="scale-ratio" className="block text-sm font-medium text-gray-300 mb-2">업스케일 비율</label>
        <select 
          id="scale-ratio"
          value={scaleRatio}
          onChange={(e) => setScaleRatio(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 focus:ring-2 focus:ring-white/50 focus:border-white/50 focus:outline-none transition"
        >
          <option value="2x">2x</option>
          <option value="4x">4x</option>
          <option value="8x">8x</option>
        </select>
      </div>

      <div className="mt-6 flex items-stretch gap-3">
        <button 
          onClick={onGenerate}
          disabled={!originalImage || isLoading}
          className="flex-grow bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? '생성 중...' : '생성하기'}
        </button>
        <button
          onClick={handleResetClick}
          disabled={isLoading}
          className="flex-shrink-0 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="새로고침"
          title="초기화"
        >
          <RefreshCwIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};