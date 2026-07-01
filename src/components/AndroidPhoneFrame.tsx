import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, ArrowLeft, RotateCw } from 'lucide-react';
import { ThemeConfig } from '../types';
import { getThemeColors } from '../theme';

interface AndroidPhoneFrameProps {
  children: React.ReactNode;
  themeConfig: ThemeConfig;
  isLandscape: boolean;
  onToggleOrientation: () => void;
}

export default function AndroidPhoneFrame({
  children,
  themeConfig,
  isLandscape,
  onToggleOrientation,
}: AndroidPhoneFrameProps) {
  const [time, setTime] = useState('');
  const colors = getThemeColors(themeConfig);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 dark:bg-[#050608] p-4 transition-colors duration-300">
      {/* Top Banner with Rotate Action */}
      <div className="w-full max-w-sm sm:max-w-md md:max-w-lg mb-2 flex items-center justify-between text-xs text-slate-500 font-medium px-2">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
          Android 14 Media3 Sandbox
        </span>
        <button
          onClick={onToggleOrientation}
          className="flex items-center gap-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
        >
          <RotateCw size={12} className={isLandscape ? "rotate-90 transition-transform" : "transition-transform"} />
          Rotate Device
        </button>
      </div>

      {/* Main Simulated Phone Chassis */}
      <div
        className={`relative transition-all duration-500 ease-in-out border-[12px] border-slate-950 dark:border-slate-800 rounded-[42px] shadow-2xl bg-black overflow-hidden flex flex-col ${
          isLandscape
            ? 'w-[780px] max-w-full h-[400px]'
            : 'w-[375px] max-w-full h-[760px] aspect-[9/19.5]'
        }`}
      >
        {/* Dynamic Notch / Punch Hole Camera */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-50 flex items-center justify-center">
          <div className="w-3.5 h-3.5 bg-slate-900 border border-slate-800 rounded-full ml-12"></div>
        </div>

        {/* Ear Speaker Grill */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-12 h-1 bg-slate-800 rounded-full z-50"></div>

        {/* Status Bar */}
        <div
          className={`h-9 px-6 pt-2 flex items-center justify-between select-none z-40 text-xs font-semibold ${colors.statusBar} transition-colors duration-300`}
        >
          <span>{time}</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] bg-slate-200/50 dark:bg-slate-800/60 px-1 rounded-sm text-[10px] tracking-wide">
              5G
            </span>
            <Signal size={12} />
            <Wifi size={12} />
            <div className="flex items-center gap-0.5">
              <Battery size={14} className="rotate-0" />
              <span className="text-[10px]">84%</span>
            </div>
          </div>
        </div>

        {/* Screen/Display Viewport */}
        <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-950">
          {children}
        </div>

        {/* Virtual Bottom Gesture Navigation Bar */}
        <div className={`h-6 flex items-center justify-center select-none z-40 ${colors.statusBar} transition-colors duration-300`}>
          <div className="w-32 h-1 bg-slate-400 dark:bg-slate-600 rounded-full"></div>
        </div>
      </div>

      {/* External Device Details Footer */}
      <div className="mt-4 text-center max-w-md">
        <p className="text-[11px] text-slate-400">
          Drag & drop video files from your computer or click <strong className="text-slate-500">"+"</strong> to scan real local movies. Simulated ExoPlayer engine provides swipe volume/brightness overlays, speed modification & bookmarks.
        </p>
      </div>
    </div>
  );
}
