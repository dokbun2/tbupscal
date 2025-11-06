import React, { useEffect } from 'react';

declare global {
  interface Window {
    adsbygoogle?: { [key: string]: unknown }[];
  }
}

interface AdSenseProps {
    adSlot: string;
    title: string;
}

export const AdSense: React.FC<AdSenseProps> = ({ adSlot, title }) => {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error("AdSense push error:", e);
    }
  }, [adSlot]);

  return (
    <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 flex flex-col h-full w-full min-h-[300px]">
        <h2 className="text-2xl font-semibold mb-4 text-white">{title}</h2>
        <div className="flex-grow bg-black/30 rounded-lg flex items-center justify-center relative overflow-hidden">
            <ins className="adsbygoogle"
                style={{ display: 'block', width: '100%', height: '100%' }}
                data-ad-client="ca-pub-2764784359698938"
                data-ad-slot={adSlot}
                data-ad-format="auto"
                data-full-width-responsive="true"></ins>
        </div>
    </div>
  );
};
