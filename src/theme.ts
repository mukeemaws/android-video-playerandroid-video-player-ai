import { ThemeConfig } from './types';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceHover: string;
  surfaceVariant: string;
  primary: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  accentHover: string;
  accentLight: string;
  border: string;
  statusBar: string;
  navBar: string;
  card: string;
}

export function getThemeColors(config: ThemeConfig): ThemeColors {
  const isDark = config.mode === 'dark';

  switch (config.colorPalette) {
    case 'immersive-ui':
      return {
        background: isDark ? 'bg-[#050608] text-slate-100' : 'bg-slate-50 text-slate-900',
        surface: isDark ? 'bg-[#13141c]' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-[#1a1b26]' : 'hover:bg-slate-100',
        surfaceVariant: isDark ? 'bg-[#1e1f2b]' : 'bg-indigo-50/50',
        primary: isDark ? 'text-indigo-400' : 'text-indigo-600',
        primaryText: isDark ? 'text-slate-100' : 'text-slate-900',
        secondaryText: isDark ? 'text-slate-400' : 'text-slate-500',
        accent: 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]',
        accentHover: 'hover:bg-indigo-500',
        accentLight: isDark ? 'bg-indigo-950/40 text-indigo-400' : 'bg-indigo-50 text-indigo-600',
        border: isDark ? 'border-white/5' : 'border-indigo-100/80',
        statusBar: isDark ? 'bg-[#0c0d12] text-slate-400' : 'bg-slate-100 text-slate-600',
        navBar: isDark ? 'bg-[#0c0d12] border-t border-white/5' : 'bg-slate-100 border-t border-slate-200',
        card: isDark ? 'bg-[#13141c] border border-white/5 hover:border-indigo-500/50 transition-all duration-300' : 'bg-white border border-slate-200 hover:border-indigo-300 transition-all duration-300',
      };

    case 'dynamic-blue':
      return {
        background: isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900',
        surface: isDark ? 'bg-slate-900' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100',
        surfaceVariant: isDark ? 'bg-slate-800/60' : 'bg-slate-200/50',
        primary: isDark ? 'text-sky-400' : 'text-sky-600',
        primaryText: isDark ? 'text-slate-100' : 'text-slate-900',
        secondaryText: isDark ? 'text-slate-400' : 'text-slate-500',
        accent: 'bg-sky-500 text-white',
        accentHover: 'hover:bg-sky-600',
        accentLight: isDark ? 'bg-sky-950/40 text-sky-400' : 'bg-sky-50 text-sky-600',
        border: isDark ? 'border-slate-800' : 'border-slate-200',
        statusBar: isDark ? 'bg-slate-950 text-slate-400' : 'bg-slate-100 text-slate-600',
        navBar: isDark ? 'bg-slate-950 border-t border-slate-900' : 'bg-slate-100 border-t border-slate-200',
        card: isDark ? 'bg-slate-900/80' : 'bg-white',
      };

    case 'dynamic-green':
      return {
        background: isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-emerald-50/30 text-zinc-900',
        surface: isDark ? 'bg-zinc-900' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100',
        surfaceVariant: isDark ? 'bg-zinc-800/60' : 'bg-zinc-200/50',
        primary: isDark ? 'text-emerald-400' : 'text-emerald-600',
        primaryText: isDark ? 'text-zinc-100' : 'text-zinc-900',
        secondaryText: isDark ? 'text-zinc-400' : 'text-zinc-500',
        accent: 'bg-emerald-500 text-white',
        accentHover: 'hover:bg-emerald-600',
        accentLight: isDark ? 'bg-emerald-950/40 text-emerald-400' : 'bg-emerald-50 text-emerald-600',
        border: isDark ? 'border-zinc-800/80' : 'border-emerald-100',
        statusBar: isDark ? 'bg-zinc-950 text-zinc-400' : 'bg-emerald-50/50 text-zinc-600',
        navBar: isDark ? 'bg-zinc-950 border-t border-zinc-900' : 'bg-emerald-50/50 border-t border-emerald-100',
        card: isDark ? 'bg-zinc-900/80' : 'bg-white',
      };

    case 'dynamic-orange':
      return {
        background: isDark ? 'bg-stone-950 text-stone-100' : 'bg-orange-50/20 text-stone-900',
        surface: isDark ? 'bg-stone-900' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-stone-800' : 'hover:bg-stone-100',
        surfaceVariant: isDark ? 'bg-stone-800/60' : 'bg-stone-200/50',
        primary: isDark ? 'text-orange-400' : 'text-orange-600',
        primaryText: isDark ? 'text-stone-100' : 'text-stone-900',
        secondaryText: isDark ? 'text-stone-400' : 'text-stone-500',
        accent: 'bg-orange-500 text-white',
        accentHover: 'hover:bg-orange-600',
        accentLight: isDark ? 'bg-orange-950/40 text-orange-400' : 'bg-orange-50 text-orange-600',
        border: isDark ? 'border-stone-800' : 'border-orange-100',
        statusBar: isDark ? 'bg-stone-950 text-stone-400' : 'bg-orange-50/30 text-stone-600',
        navBar: isDark ? 'bg-stone-950 border-t border-stone-900' : 'bg-orange-50/30 border-t border-orange-100',
        card: isDark ? 'bg-stone-900/80' : 'bg-white',
      };

    case 'dynamic-lavender':
      return {
        background: isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-purple-50/30 text-neutral-900',
        surface: isDark ? 'bg-neutral-900' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100',
        surfaceVariant: isDark ? 'bg-neutral-800/60' : 'bg-neutral-200/50',
        primary: isDark ? 'text-purple-400' : 'text-purple-600',
        primaryText: isDark ? 'text-neutral-100' : 'text-neutral-900',
        secondaryText: isDark ? 'text-neutral-400' : 'text-neutral-500',
        accent: 'bg-purple-500 text-white',
        accentHover: 'hover:bg-purple-600',
        accentLight: isDark ? 'bg-purple-950/40 text-purple-400' : 'bg-purple-50 text-purple-600',
        border: isDark ? 'border-neutral-800' : 'border-purple-100',
        statusBar: isDark ? 'bg-neutral-950 text-neutral-400' : 'bg-purple-50/50 text-neutral-600',
        navBar: isDark ? 'bg-neutral-950 border-t border-neutral-900' : 'bg-purple-50/50 border-t border-purple-100',
        card: isDark ? 'bg-neutral-900/80' : 'bg-white',
      };

    case 'dynamic-charcoal':
    default:
      return {
        background: isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-900',
        surface: isDark ? 'bg-neutral-900' : 'bg-white',
        surfaceHover: isDark ? 'hover:bg-neutral-800' : 'hover:bg-neutral-100',
        surfaceVariant: isDark ? 'bg-neutral-800/60' : 'bg-neutral-200/50',
        primary: isDark ? 'text-neutral-300' : 'text-neutral-700',
        primaryText: isDark ? 'text-neutral-100' : 'text-neutral-900',
        secondaryText: isDark ? 'text-neutral-400' : 'text-neutral-500',
        accent: 'bg-neutral-800 text-white',
        accentHover: 'hover:bg-neutral-700',
        accentLight: isDark ? 'bg-neutral-800/50 text-neutral-200' : 'bg-neutral-200 text-neutral-800',
        border: isDark ? 'border-neutral-800' : 'border-neutral-200',
        statusBar: isDark ? 'bg-neutral-950 text-neutral-400' : 'bg-neutral-100 text-neutral-600',
        navBar: isDark ? 'bg-neutral-950 border-t border-neutral-900' : 'bg-neutral-100 border-t border-neutral-200',
        card: isDark ? 'bg-neutral-900' : 'bg-white',
      };
  }
}
