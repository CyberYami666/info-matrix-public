import React, { useState } from 'react';
import { DailyBriefing, NewsItem, ChannelId } from '../types/briefing';
import { CHANNELS } from '../data/mockBriefings';
import { NewsCard } from './NewsCard';
import { NewsCardSkeleton } from './NewsCardSkeleton';
import {
  Sparkles,
  RefreshCw,
  Share2,
  Search,
  Headphones,
  Globe,
  Cpu,
  TrendingUp,
  Code,
  Coins,
  Trophy,
  Gamepad2,
  Coffee,
  Clock,
  Flame,
  Loader2
} from 'lucide-react';

interface BriefingFeedProps {
  briefing: DailyBriefing;
  currentChannel: ChannelId;
  onSelectChannel: (channelId: ChannelId) => void;
  onRefreshAI: () => void;
  isAiRefreshing: boolean;
  isLoading?: boolean;
  onOpenPoster: () => void;
  onOpenAudio: () => void;
  onOpenDeepDive: (item: NewsItem) => void;
  onPlayItem: (index: number) => void;
}

export const BriefingFeed: React.FC<BriefingFeedProps> = ({
  briefing,
  currentChannel,
  onSelectChannel,
  onRefreshAI,
  isAiRefreshing,
  isLoading = false,
  onOpenPoster,
  onOpenAudio,
  onOpenDeepDive,
  onPlayItem,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Icon mapper
  const getChannelIcon = (iconName: string) => {
    switch (iconName) {
      case 'Globe': return <Globe className="w-4 h-4" />;
      case 'Cpu': return <Cpu className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'TrendingUp': return <TrendingUp className="w-4 h-4" />;
      case 'Code': return <Code className="w-4 h-4" />;
      case 'Coins': return <Coins className="w-4 h-4" />;
      case 'Trophy': return <Trophy className="w-4 h-4" />;
      case 'Gamepad2': return <Gamepad2 className="w-4 h-4" />;
      case 'Coffee': return <Coffee className="w-4 h-4" />;
      case 'Clock': return <Clock className="w-4 h-4" />;
      case 'Flame': return <Flame className="w-4 h-4 text-rose-400" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  const filteredItems = (briefing?.items || []).filter(it => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (it.title || '').toLowerCase().includes(term) ||
      (it.content || '').toLowerCase().includes(term) ||
      (it.category || '').toLowerCase().includes(term) ||
      it.tags?.some(t => typeof t === 'string' && t.toLowerCase().includes(term))
    );
  });

  const displayTitle = currentChannel === 'all'
    ? '今日全网24H热点精选'
    : (briefing.channelName.startsWith('今日') ? briefing.channelName : `今日${briefing.channelName}`);

  return (
    <div className="space-y-4 pb-16">
      {/* Streamlined Briefing Header */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3 mb-3">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display">
              {displayTitle}
            </h1>
          </div>
          <div className="text-xs font-mono text-zinc-400 flex items-center gap-2">
            <span>{briefing.dateStr}</span>
            {briefing.weekdayStr && (
              <>
                <span>·</span>
                <span>{briefing.weekdayStr}</span>
              </>
            )}
            {briefing.lunarStr && (
              <>
                <span>·</span>
                <span>{briefing.lunarStr}</span>
              </>
            )}
          </div>
        </div>
        <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
          {briefing.overview}
        </p>
      </div>

      {/* Unified Toolbar: Channels + Search + Action Controls */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-1.5 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-2">
        {/* Channel Switch Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none font-mono shrink-0 py-0.5">
          {CHANNELS.map(ch => {
            const active = currentChannel === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => onSelectChannel(ch.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-sm text-xs transition shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs shadow-amber-500/20'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
                }`}
              >
                {getChannelIcon(ch.iconName)}
                <span>{ch.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right Section: Search Bar + Action Buttons */}
        <div className="flex items-center gap-2 font-mono flex-1 xl:justify-end min-w-0">
          {/* Search input */}
          <div className="relative flex-1 xl:max-w-xs min-w-[140px]">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="搜索关键词、标签或要闻..."
              className="w-full bg-[#060608] border border-zinc-800 rounded-sm pl-8 pr-4 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 font-mono focus:outline-none focus:border-amber-500/60 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500 hover:text-zinc-300"
              >
                CLEAR
              </button>
            )}
          </div>

          {/* Action button cluster */}
          <div className="flex items-center space-x-1.5 shrink-0">
            {/* AI Filter */}
            <button
              onClick={onRefreshAI}
              disabled={isAiRefreshing}
              className="px-2.5 sm:px-3 py-1.5 rounded-sm text-xs font-mono font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center space-x-1.5 transition shadow-xs shadow-amber-500/20 disabled:opacity-50 whitespace-nowrap"
              title="AI筛选最新要闻"
            >
              <RefreshCw className={`w-3 h-3 ${isAiRefreshing ? 'animate-spin' : ''}`} />
              <span>{isAiRefreshing ? '筛选中...' : 'AI筛选'}</span>
            </button>

            {/* Audio */}
            <button
              onClick={onOpenAudio}
              className="px-2.5 py-1.5 rounded-sm text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 flex items-center space-x-1.5 transition whitespace-nowrap"
              title="语音朗读全部资讯"
            >
              <Headphones className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">语音朗读</span>
              <span className="sm:hidden">朗读</span>
            </button>

            {/* Poster */}
            <button
              onClick={onOpenPoster}
              className="px-2.5 py-1.5 rounded-sm text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 flex items-center space-x-1.5 transition whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">长图海报</span>
              <span className="sm:hidden">海报</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Feed Grid or Dynamic State */}
      {isLoading || (isAiRefreshing && (!briefing.items || briefing.items.length === 0)) ? (
        <div className="space-y-3">
          {/* Subtle loading indicator header */}
          <div className="flex items-center justify-between px-1 text-xs font-mono text-zinc-400">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>正在获取最新资讯并进行整理...</span>
            </div>
            <span className="text-[11px] text-zinc-500">即将就绪</span>
          </div>

          {/* High-fidelity Skeleton Grid */}
          <NewsCardSkeleton count={6} />
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredItems.map(item => (
            <NewsCard
              key={item.id}
              item={item}
              onOpenDeepDive={onOpenDeepDive}
              onPlayItem={onPlayItem}
            />
          ))}
        </div>
      ) : searchTerm.trim() ? (
        <div className="text-center py-16 bg-[#09090b] rounded-sm border border-dashed border-zinc-800">
          <Search className="w-8 h-8 text-zinc-600 mx-auto mb-3 opacity-50" />
          <p className="text-sm text-zinc-300 font-mono font-bold">未检索到与 “{searchTerm}” 相关的简报条目</p>
          <p className="text-xs text-zinc-500 mt-1 font-mono">你可以更换关键词，或清空筛选后查看。</p>
          <button
            onClick={() => setSearchTerm('')}
            className="mt-4 px-3 py-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition"
          >
            重置搜索
          </button>
        </div>
      ) : (
        /* Fallback skeleton state when items are empty */
        <NewsCardSkeleton count={4} />
      )}
    </div>
  );
};
