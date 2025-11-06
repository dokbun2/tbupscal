import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { OutputSection } from './components/OutputSection';
import { Modal } from './components/Modal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { enhanceImage } from './services/geminiService';
import type { ImageDataState, UpscaleMode } from './types';
import { MimeType } from './types';
import { AdSense } from './components/AdSense';

// Simple upscale function using canvas
const simpleUpscale = (imageUrl: string, scaleRatio: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const ratio = parseInt(scaleRatio.replace('x', ''), 10);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return reject(new Error('Canvas context를 사용할 수 없습니다.'));
      }

      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      reject(new Error('이미지를 로드할 수 없습니다. CORS 정책 문제일 수 있습니다.'));
    };
    img.src = imageUrl;
  });
}


const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageDataState | null>(null);
  const [upscaledImage, setUpscaledImage] = useState<string | null>(null);
  const [scaleRatio, setScaleRatio] = useState<string>('2x');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [upscaleMode, setUpscaleMode] = useState<UpscaleMode>('ai');

  useEffect(() => {
    // Load API key from environment for AI Studio, otherwise check local storage
    if (process.env.API_KEY) {
      setApiKey(process.env.API_KEY);
    } else {
      const storedApiKey = localStorage.getItem('gemini-api-key');
      if (storedApiKey) {
        setApiKey(storedApiKey);
      }
    }
  }, []);

  const handleImageSelected = useCallback((imageData: ImageDataState) => {
    setOriginalImage(imageData);
    setUpscaledImage(null);
    setError(null);
  }, []);

  const handleReset = useCallback(() => {
    setOriginalImage(null);
    setUpscaledImage(null);
    setScaleRatio('2x');
    setError(null);
    setUpscaleMode('ai');
  }, []);

  const handleGenerate = async () => {
    if (!originalImage) {
      setError('먼저 이미지를 선택해주세요.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setUpscaledImage(null);

    try {
      if (upscaleMode === 'ai') {
        if (!apiKey) {
          throw new Error('AI 업스케일을 사용하려면 먼저 API 키를 연동해주세요.');
        }
        const enhancedImageBase64 = await enhanceImage(originalImage.base64, originalImage.mimeType, scaleRatio, apiKey);
        setUpscaledImage(`data:image/png;base64,${enhancedImageBase64}`);
      } else {
        const scaledImageDataUrl = await simpleUpscale(originalImage.displayUrl, scaleRatio);
        setUpscaledImage(scaledImageDataUrl);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
    if (!upscaledImage) return;
    const link = document.createElement('a');
    link.href = upscaledImage;
    link.download = `향상된-이미지-${new Date().getTime()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini-api-key', key);
    setIsApiKeyModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-black text-gray-200 font-sans">
      <Header onApiKeyClick={() => setIsApiKeyModalOpen(true)} />
      <main className="p-4">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          <InputSection 
            onImageSelected={handleImageSelected}
            onGenerate={handleGenerate}
            onReset={handleReset}
            scaleRatio={scaleRatio}
            setScaleRatio={setScaleRatio}
            isLoading={isLoading}
            originalImage={originalImage}
            upscaleMode={upscaleMode}
            setUpscaleMode={setUpscaleMode}
          />
          <OutputSection
            isLoading={isLoading}
            error={error}
            upscaledImage={upscaledImage}
            onImageClick={() => setIsModalOpen(true)}
            onDownload={handleDownload}
          />
          <div className="lg:col-span-2 xl:col-span-1 flex flex-col gap-4">
            <AdSense adSlot="7217586018" title="광고 1" />
            <AdSense adSlot="7824924829" title="광고 2" />
          </div>
        </div>
      </main>
      {isModalOpen && upscaledImage && (
        <Modal 
          imageUrl={upscaledImage} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
      {isApiKeyModalOpen && (
        <ApiKeyModal
          currentApiKey={apiKey}
          onClose={() => setIsApiKeyModalOpen(false)}
          onSave={handleSaveApiKey}
        />
      )}
    </div>
  );
};

export default App;