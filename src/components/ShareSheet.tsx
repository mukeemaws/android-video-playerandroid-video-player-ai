import { X, Send, Link, MessageSquare, Mail, Bluetooth, Download } from 'lucide-react';
import { VideoItem, ThemeConfig } from '../types';
import { getThemeColors } from '../theme';

interface ShareSheetProps {
  video: VideoItem;
  onClose: () => void;
  themeConfig: ThemeConfig;
}

export default function ShareSheet({ video, onClose, themeConfig }: ShareSheetProps) {
  const colors = getThemeColors(themeConfig);
  const isSandbox = window.location.hostname.includes('googleusercontent.com') || window.location.origin === 'null' || window.self !== window.top;

  const shareOptions = [
    { name: 'Quick Share', icon: Bluetooth, color: 'bg-sky-500 text-white' },
    { name: 'WhatsApp', icon: MessageSquare, color: 'bg-emerald-500 text-white' },
    { name: 'Copy Link', icon: Link, color: 'bg-neutral-600 text-white' },
    { name: 'Gmail', icon: Mail, color: 'bg-rose-500 text-white' },
    { name: 'Direct Stream', icon: Send, color: 'bg-blue-500 text-white' },
  ];

  const handleShareClick = (optName: string) => {
    alert(`Simulating share: "${video.name}" sent via ${optName}!`);
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/60 z-50 flex flex-col justify-end select-none" onClick={onClose}>
      <div
        className={`${colors.card} border-t rounded-t-[32px] p-4 flex flex-col gap-4 shadow-2xl animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header indicator bar */}
        <div className="w-12 h-1 bg-slate-700 rounded-full self-center"></div>

        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Android Share Sheet</span>
            <span className="text-xs font-bold text-slate-100 truncate max-w-[200px]">{video.name}</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-slate-400">
            <X size={16} />
          </button>
        </div>

        {/* Horizontal app shortcuts list */}
        <div className="flex items-center gap-3.5 overflow-x-auto py-2.5 pr-2 scrollbar-none">
          {shareOptions.map((opt, i) => {
            const Icon = opt.icon;
            return (
              <button
                key={i}
                onClick={() => handleShareClick(opt.name)}
                className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 group-active:scale-95 ${opt.color}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[10px] font-bold text-slate-300 group-hover:text-white transition-colors">
                  {opt.name}
                </span>
              </button>
            );
          })}
        </div>

        {isSandbox && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 text-[10px] text-amber-400 leading-normal flex items-start gap-2 max-w-full">
            <span className="text-sm">⚠️</span>
            <div>
              <strong className="block text-amber-300 font-bold mb-0.5">AI Studio Preview Iframe</strong>
              You are currently inside a sandboxed preview frame. Copying this URL might result in a "Page Not Found" error when opened. Please use the public <strong className="text-amber-200">Shared App URL</strong> or <strong className="text-amber-200">Development App URL</strong> from the AI Studio header/sidebar to open this app on your phone.
            </div>
          </div>
        )}

        {/* Copy confirmation footer */}
        <div className="bg-slate-950/40 border border-white/5 p-3 rounded-2xl flex items-center justify-between text-xs text-slate-400">
          <span className="truncate max-w-[190px] font-mono text-[9px] text-slate-500">
            {`${window.location.origin}/?video=${video.id}`}
          </span>
          <button
            onClick={() => {
              const realShareUrl = `${window.location.origin}/?video=${video.id}`;
              navigator.clipboard.writeText(realShareUrl).then(() => {
                alert('Media link copied to clipboard! You can open this link on any phone to play the video.');
              }).catch(() => {
                // fallback
                const tempInput = document.createElement('input');
                tempInput.value = realShareUrl;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
                alert('Media link copied to clipboard! You can open this link on any phone to play the video.');
              });
              onClose();
            }}
            className={`${colors.primary} font-bold hover:underline cursor-pointer`}
          >
            Copy URL
          </button>
        </div>
      </div>
    </div>
  );
}
