import React, { useState } from 'react';
import { Sparkles, Headphones, Copy, Check, ChevronRight, Bookmark } from 'lucide-react';
import { NewsItem } from '../types/briefing';

interface NewsCardProps {
  item: NewsItem;
  onOpenDeepDive: (item: NewsItem) => void;
  onPlayItem: (index: number) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ item, onOpenDeepDive, onPlayItem }) => {
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);

  const cleanSource = (source: string) => {
    if (!source) return '';
    return source
      .replace(/\s*·\s*NewsNow(实时)?/gi, '')
      .replace(/\s*·\s*实时/gi, '')
      .replace(/实时$/gi, '')
      .trim();
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Generate dynamic ripple originating from click coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const newRipple = {
      id: Date.now() + Math.random(),
      x,
      y,
      size,
    };

    setRipples(prev => [...prev, newRipple]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id));
    }, 700);

    // If the click is not on a nested action button, open deep dive
    const target = e.target as HTMLElement;
    if (!target.closest('button')) {
      onOpenDeepDive(item);
    }
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const sourceText = cleanSource(item.source);
    const text = `${item.index}. 【${item.category}】${item.title}。${item.content}${sourceText ? `（出处：${sourceText}）` : ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayItem(item.index - 1);
  };

  return (
    <div
      id={`news-card-${item.id}`}
      onClick={handleCardClick}
      className="group relative bg-[#09090b] hover:bg-[#0d0e12] border border-zinc-800/90 hover:border-amber-500/50 rounded-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col justify-between overflow-hidden cursor-pointer select-none"
    >
      {/* Top Accent Line on Hover */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/0 to-transparent group-hover:via-amber-400/90 transition-all duration-500 pointer-events-none z-20" />

      {/* Dynamic Ripple Surface */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {ripples.map(ripple => (
          <span
            key={ripple.id}
            className="absolute rounded-full bg-amber-400/20 animate-card-ripple"
            style={{
              top: ripple.y,
              left: ripple.x,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Header Row: Index, Category, Source, Importance */}
        <div className="bg-[#0d0d10]/90 backdrop-blur-xs border-b border-zinc-800/90 px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-xs bg-zinc-900 border border-zinc-700/80 text-[11px] font-mono font-bold text-amber-400 group-hover:border-amber-500/40 transition-colors">
              #{String(item.index).padStart(2, '0')}
            </span>

            <span className="px-2 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider bg-zinc-900 text-zinc-300 border border-zinc-800">
              {item.category}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-[11px] font-mono text-zinc-500">
            <span className="truncate max-w-[140px] sm:max-w-[180px]">{cleanSource(item.source)}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5">
          {/* Title */}
          <h3 className="text-base font-bold text-zinc-100 group-hover:text-amber-300 transition-colors leading-snug tracking-tight mb-2.5 font-display">
            {item.title}
          </h3>

          {/* Fact Content */}
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans mb-3.5">
            {item.content}
          </p>

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-1">
              {item.tags.map((tag, idx) => (
                <span key={idx} className="text-[10px] font-mono px-1.5 py-0.5 rounded-xs bg-zinc-900 text-zinc-400 border border-zinc-800/80 group-hover:border-zinc-700/80 transition-colors">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="relative z-10 px-4 py-2.5 bg-[#070709]/95 backdrop-blur-xs border-t border-zinc-800/90 flex items-center justify-between gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenDeepDive(item);
          }}
          className="inline-flex items-center space-x-1.5 text-xs font-mono font-medium text-amber-400 hover:text-amber-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-amber-500/40 px-2.5 py-1.5 rounded-sm transition-all"
        >
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>深度研判推演</span>
          <ChevronRight className="w-3 h-3 text-zinc-500" />
        </button>

        <div className="flex items-center space-x-1">
          <button
            onClick={handlePlay}
            className="p-1.5 rounded-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
            title="朗读此条要闻"
          >
            <Headphones className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
            title="复制单条内容"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setBookmarked(!bookmarked);
            }}
            className={`p-1.5 rounded-sm transition ${
              bookmarked ? 'text-amber-400 bg-amber-400/10' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
            }`}
            title="收藏"
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

