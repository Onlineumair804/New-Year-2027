import React, { useEffect } from 'react';

interface AdBannerProps {
  id?: string;
  name?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ id = 'wx-ad-mid', name = 'Ad banner' }) => {
  useEffect(() => {
    // Ensure Adsterra container or scripts are triggered if needed
  }, []);

  return (
    <div id={id} className="wx-ad my-4 mx-auto max-w-[980px] px-4 text-center overflow-hidden">
      <div className="bg-[#120b33]/60 border border-[rgba(255,255,255,0.08)] rounded-xl p-3 min-h-[90px] flex items-center justify-center text-xs text-[#b9b0dd]">
        <span>✨ Adsterra Monetization Slot ({name})</span>
      </div>
    </div>
  );
};
