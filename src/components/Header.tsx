import React from 'react';
import { Headphones, Share2, BarChart3, Flame, Sliders, Radio, Zap } from 'lucide-react';

export type NavTabId = 'matrix' | 'briefing' | 'newsnow' | 'bloody-chips' | 'radar' | 'diy' | 'how-it-works' | 'pricing' | 'faq';

interface HeaderProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onOpenAudio: () => void;
  onOpenPoster: () => void;
  isVip: boolean;
  onToggleVip: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenAudio,
  onOpenPoster,
  isVip,
  onToggleVip,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#0a0a0a]/95 backdrop-blur-md border-b border-zinc-800 transition-colors">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectTab('matrix')}>
          <div className="w-8 h-8 rounded-sm bg-zinc-900 border border-zinc-700/80 flex items-center justify-center text-amber-400 font-mono font-bold shadow-xs">
            <span className="text-amber-400 font-display font-extrabold text-sm">i</span>
            <span className="text-zinc-100 font-mono text-xs">M</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold tracking-tight text-white font-display">InfoMatrix</span>
            </div>
            <p className="text-[10px] font-mono text-zinc-500 hidden sm:block">多源聚合 · 9大板块Top10</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            id="nav-tab-matrix"
            onClick={() => onSelectTab('matrix')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono tracking-wide transition-all flex items-center gap-1.5 ${
              activeTab === 'matrix'
                ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>实时矩阵</span>
            <span className="text-[10px] px-1 py-0.2 rounded-xs bg-emerald-500/20 text-emerald-400 font-bold">9板块</span>
          </button>
          <button
            id="nav-tab-briefing"
            onClick={() => onSelectTab('briefing')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono tracking-wide transition-all ${
              activeTab === 'briefing'
                ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
            }`}
          >
            每日简报
          </button>
          <button
            id="nav-tab-radar"
            onClick={() => onSelectTab('radar')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono tracking-wide transition-all flex items-center gap-1.5 ${
              activeTab === 'radar' || activeTab === 'newsnow'
                ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
            <span>快讯雷达</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          </button>
          <button
            id="nav-tab-diy"
            onClick={() => onSelectTab('diy')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono tracking-wide transition-all flex items-center gap-1.5 ${
              activeTab === 'diy'
                ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-zinc-400" />
            <span>定制工坊</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2">
          {/* Social Poster Export */}
          <button
            id="btn-open-poster-modal"
            onClick={onOpenPoster}
            className="px-2.5 py-1.5 rounded-sm text-xs font-mono bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 transition-all flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">海报</span>
          </button>

          {/* 3-Minute TTS Audio Button - Gold CTA */}
          <button
            id="btn-trigger-tts"
            onClick={onOpenAudio}
            className="px-3 py-1.5 rounded-sm text-xs font-mono font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-xs shadow-amber-500/20 transition-all flex items-center gap-1.5"
          >
            <Headphones className="w-3.5 h-3.5 text-black" />
            <span>听简报</span>
          </button>

          {/* VIP Status Button */}
          <button
            id="btn-toggle-vip-status"
            onClick={onToggleVip}
            className={`px-2.5 py-1.5 rounded-sm text-xs font-mono transition-all flex items-center gap-1.5 ${
              isVip
                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800'
            }`}
          >
            {isVip ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                <span>VIP PRO</span>
              </>
            ) : (
              <span>UPGRADE</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

