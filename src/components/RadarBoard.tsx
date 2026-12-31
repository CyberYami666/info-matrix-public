import React, { useState, useEffect } from 'react';
import { HotSourceBoard } from '../types/briefing';
import { fetchRealLiveRadarBoards } from '../services/api';
import { NewsNowStream } from './NewsNowStream';
import {
  Sparkles,
  Layers,
  Activity,
  ArrowUpRight,
  RefreshCw,
  Globe,
  Radio,
  BarChart3,
  Flame,
  Clock
} from 'lucide-react';

interface RadarBoardProps {
  onGenerateCustomBriefing: (keyword: string) => void;
  defaultSubView?: 'matrix' | 'stream';
}

export const RadarBoard: React.FC<RadarBoardProps> = ({
  onGenerateCustomBriefing,
  defaultSubView = 'stream'
}) => {
  const [activeSubView, setActiveSubView] = useState<'stream' | 'matrix'>(defaultSubView);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [boards, setBoards] = useState<HotSourceBoard[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadRealBoards = async () => {
    setIsLoading(true);
    try {
      const liveBoards = await fetchRealLiveRadarBoards();
      if (liveBoards && liveBoards.length > 0) {
        setBoards(liveBoards);
      }
    } catch (err) {
      console.error('Failed to load real radar boards:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRealBoards();
  }, []);

  const categories = [
    { id: 'all', label: '全部实时源' },
    { id: 'newsnow', label: 'NewsNow 实时源 (财联社/华尔街见闻/澎湃/金十/早报)' },
    { id: 'realtime', label: '7x24H 实时快讯流' },
    { id: 'finance', label: '宏观与行情 (MarketWatch/腾讯行情/CoinGecko)' },
    { id: 'tech', label: '科技与开源 (36氪/Hacker News/GitHub)' },
  ];

  const filteredBoards = boards.filter(board => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'newsnow') return (board.badge && board.badge.includes('NewsNow')) || board.id.includes('cls') || board.id.includes('wallstreetcn') || board.id.includes('thepaper') || board.id.includes('jin10') || board.id.includes('zaobao') || board.id.includes('weibo');
    if (selectedCategory === 'realtime') return board.type === 'realtime';
    if (selectedCategory === 'finance') return board.column === 'finance';
    if (selectedCategory === 'tech') return board.column === 'tech';
    return true;
  });

  return (
    <section className="py-6 space-y-6">
      {/* Top Header Banner with Unified View Mode Switcher */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display flex items-center gap-2">
                <span>快讯与热搜雷达</span>
                <span className="text-xs px-2 py-0.5 rounded-xs bg-amber-400/10 text-amber-400 border border-amber-400/30 font-mono font-normal">
                  NewsNow 实时流原生整合
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl font-sans leading-relaxed">
              实时接入财联社电报、华尔街见闻、澎湃新闻、金十数据、联合早报、微博热搜、知乎热榜、Hacker News 与 GitHub 开源等全网一手信源。
            </p>
          </div>

          {/* View Mode Toggle & Refresh Action */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono text-xs">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 p-0.5 rounded-xs">
              <button
                type="button"
                onClick={() => setActiveSubView('stream')}
                className={`px-3 py-1.5 rounded-xs flex items-center space-x-1.5 transition cursor-pointer ${
                  activeSubView === 'stream'
                    ? 'bg-amber-400 text-black font-bold shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>NewsNow 实时流</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSubView('matrix')}
                className={`px-3 py-1.5 rounded-xs flex items-center space-x-1.5 transition cursor-pointer ${
                  activeSubView === 'matrix'
                    ? 'bg-amber-400 text-black font-bold shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>全网探针矩阵</span>
                <span className="text-[10px] opacity-80">({boards.length})</span>
              </button>
            </div>

            {activeSubView === 'matrix' && (
              <button
                onClick={loadRealBoards}
                disabled={isLoading}
                className="bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1.5 rounded-sm border border-zinc-800 flex items-center space-x-1.5 text-zinc-300 transition cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 text-amber-400 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? '抓取中...' : '刷新探针'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Categories Bar only shown in Matrix View */}
        {activeSubView === 'matrix' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-xs">
            {categories.map(cat => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xs transition text-xs flex items-center space-x-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-black font-bold shadow-sm'
                      : 'bg-zinc-900/90 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sub-view 1: NewsNow Stream */}
      {activeSubView === 'stream' && (
        <NewsNowStream onGenerateBriefing={onGenerateCustomBriefing} />
      )}

      {/* Sub-view 2: Probe Matrix Grid */}
      {activeSubView === 'matrix' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredBoards.map(board => (
            <div
              key={board.id}
              className="bg-[#09090b] border border-zinc-800 hover:border-zinc-700/80 rounded-sm p-4 flex flex-col justify-between transition-all shadow-xl"
            >
              <div>
                {/* Board Header */}
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-3 font-mono">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="text-lg shrink-0">{board.logo}</span>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <h3 className="text-xs font-bold text-zinc-100 font-display truncate">
                          {board.name}
                        </h3>
                        {board.homeUrl && (
                          <a
                            href={board.homeUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="访问官方一手源站点"
                            className="text-zinc-500 hover:text-amber-400 transition shrink-0"
                          >
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono block truncate">
                        {board.platform}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 pl-2">
                    <span className="text-[9px] px-1.5 py-0.2 rounded-xs bg-zinc-900 border border-zinc-800 text-emerald-400 font-mono">
                      {board.badge || '实时直连'}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono mt-0.5">
                      {board.intervalDesc}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-1.5">
                  {board.items.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => onGenerateCustomBriefing(item.title)}
                      className="group/item flex items-start space-x-2 p-1.5 rounded-xs hover:bg-zinc-900/80 cursor-pointer transition border border-transparent hover:border-zinc-800"
                      title="点击以该事件生成针对性研判简报"
                    >
                      <span
                        className={`text-xs font-mono font-bold shrink-0 w-4 text-center mt-0.5 ${
                          item.rank === 1
                            ? 'text-rose-400'
                            : item.rank === 2
                            ? 'text-amber-400'
                            : item.rank === 3
                            ? 'text-amber-200'
                            : 'text-zinc-600'
                        }`}
                      >
                        {String(item.rank).padStart(2, '0')}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-medium text-zinc-200 group-hover/item:text-amber-300 transition line-clamp-2 leading-snug font-sans">
                            {item.title}
                          </span>
                          {item.tag && (
                            <span
                              className={`text-[9px] font-mono px-1 py-0.2 rounded-xs font-bold shrink-0 ${
                                item.tag === '爆'
                                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                  : item.tag === '热'
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                              }`}
                            >
                              {item.tag}
                            </span>
                          )}
                        </div>

                        {/* Summary / Abstract snippet */}
                        {(item.summary || item.description) && (
                          <p className="text-[11px] text-zinc-400 group-hover/item:text-zinc-300 transition font-sans line-clamp-2 mt-1 leading-relaxed">
                            {item.summary || item.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-1 text-[10px] font-mono text-zinc-500">
                          <span>{item.category || board.name}</span>
                          <span>{item.timeAgo ? `${item.timeAgo}` : item.heat}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer Action */}
              <div className="pt-3 mt-3 border-t border-zinc-800/80">
                <button
                  onClick={() => onGenerateCustomBriefing(board.name)}
                  className="w-full py-1.5 rounded-xs text-xs font-mono text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>生成该信源专属简报</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
