import { Shield, Film, Check, AlertCircle } from 'lucide-react';
import { ThemeConfig } from '../types';
import { getThemeColors } from '../theme';

interface PermissionScreenProps {
  onGrant: () => void;
  themeConfig: ThemeConfig;
}

export default function PermissionScreen({ onGrant, themeConfig }: PermissionScreenProps) {
  const colors = getThemeColors(themeConfig);
  const isImmersive = themeConfig.colorPalette === 'immersive-ui';

  return (
    <div className={`flex-1 flex flex-col justify-between p-6 h-full ${colors.background} transition-colors duration-300`}>
      {/* Top Graphic Header */}
      <div className="flex flex-col items-center justify-center flex-grow gap-5 mt-8 text-center select-none">
        <div className={`${isImmersive ? 'bg-indigo-500/10 text-indigo-400 ring-indigo-500/5' : 'bg-sky-500/10 text-sky-500 ring-sky-500/5'} p-5 rounded-3xl animate-pulse ring-8 shadow-inner`}>
          <Shield size={44} className="stroke-[1.5]" />
        </div>
        
        <div className="flex flex-col gap-1.5 max-w-[280px]">
          <h2 className="text-base font-extrabold tracking-tight dark:text-slate-100 text-slate-800">
            Storage Scanned Access
          </h2>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            VPlay scans internal storage & SD card partitions to catalog your video media files.
          </p>
        </div>

        {/* Feature List */}
        <div className={`flex flex-col gap-3 w-full max-w-[260px] text-left mt-4 p-4 rounded-2xl ${colors.card}`}>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Scanned Capabilities:</span>
          
          <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            <Check size={12} className="text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>Discover MP4, MKV, AVI, MOV, WebM videos</span>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            <Check size={12} className="text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>Read durations, file sizes, resolutions</span>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            <Check size={12} className="text-emerald-500 mt-0.5 flex-shrink-0" />
            <span>Auto-extract frames for thumbnail view</span>
          </div>
        </div>
      </div>

      {/* Android System Style Consent Dialog */}
      <div className={`${colors.card} rounded-3xl p-4 shadow-xl flex flex-col gap-3.5 select-none`}>
        <div className="flex items-start gap-3">
          <div className={`${colors.accent} p-2 rounded-xl flex-shrink-0 mt-0.5`}>
            <Film size={16} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Allow VPlay to access photos and videos on this device?
            </span>
            <span className="text-[10px] text-slate-400 leading-normal">
              Required for Android MediaStore scanning compatible with Android 10+ (scoped storage).
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-stretch justify-end text-xs pt-1">
          <button
            onClick={onGrant}
            className="w-full text-center py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold cursor-pointer transition-all"
          >
            Don't Allow
          </button>
          
          <button
            onClick={onGrant}
            className={`w-full text-center py-2.5 rounded-xl ${colors.accent} font-extrabold cursor-pointer shadow-lg transition-all`}
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}
