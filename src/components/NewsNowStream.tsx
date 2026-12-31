import React, { useState, useEffect, useRef } from 'react';
import {
  NEWSNOW_REALTIME_SOURCES,
  NewsNowItem,
  NewsNowSourceMeta,
  fetchNewsNowRealtimeFeed,
  fetchNewsNowMultiStreams,
} from '../services/api';
import {
  Radio,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  Flame,
  Globe,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface NewsNowStreamProps {
  onGenerateBriefing: (keyword: string) => void;
}

export const NewsNowStream: React.FC<NewsNowStreamProps> = ({ onGenerateBriefing }) => {
  const [selectedSourceId, setSelectedSourceId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [streamData, setStreamData] = useState<Record<string, NewsNowItem[]>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Refresh intervals: 5m (300s), 15m (900s), 30m (1800s), 1h (3600s)
  const REFRESH_INTERVALS = [
    { label: '5m', value: 300 },
    { label: '15m', value: 900 },
    { label: '30m', value: 1800 },
    { label: '1h', value: 3600 },
  ];

  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [refreshIntervalSec, setRefreshIntervalSec] = useState<number>(300);
  const [countdown, setCountdown] = useState<number>(300);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('刚刚');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formatCountdown = (secs: number) => {
    if (secs >= 3600) {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      return `${h}h${m.toString().padStart(2, '0')}m`;
    }
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Load stream data
  const loadData = async (isManual = false) => {
    setIsLoading(true);
    try {
      if (selectedSourceId === 'all') {
        const streams = await fetchNewsNowMultiStreams();
        setStreamData(streams);
      } else {
        const items = await fetchNewsNowRealtimeFeed(selectedSourceId);
        setStreamData(prev => ({
          ...prev,
          [selectedSourceId]: items,
        }));
      }
      setLastUpdatedTime(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCountdown(refreshIntervalSec);
    } catch (err) {
      console.error('Failed to load NewsNow realtime streams:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedSourceId]);

  // Auto-refresh timer
  useEffect(() => {
    if (!autoRefresh) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          loadData();
          return refreshIntervalSec;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoRefresh, refreshIntervalSec, selectedSourceId]);

  // Flatten and filter items
  const allItems: NewsNowItem[] = React.useMemo(() => {
    let list: NewsNowItem[] = [];
    if (selectedSourceId === 'all') {
      Object.entries(streamData).forEach(([sourceId, items]) => {
        if (Array.isArray(items)) {
          list.push(...items);
        }
      });
    } else {
      list = streamData[selectedSourceId] || [];
    }

    // Filter by Category
    if (selectedCategory !== 'all') {
      const targetMetaIds = new Set(
        NEWSNOW_REALTIME_SOURCES.filter(s => s.category === selectedCategory).map(s => s.id)
      );
      list = list.filter(item => targetMetaIds.has(item.sourceId));
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item => item.title.toLowerCase().includes(q));
    }

    // Sort: items with valid pubDate/time descending
    return list;
  }, [streamData, selectedSourceId, selectedCategory, searchQuery]);

  const sourceMetaMap = React.useMemo(() => {
    const map = new Map<string, NewsNowSourceMeta>();
    NEWSNOW_REALTIME_SOURCES.forEach(s => map.set(s.id, s));
    return map;
  }, []);

  return (
    <section className="py-4 space-y-6">
      {/* Top Header Card */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display flex items-center gap-2">
                <span>NewsNow 实时快讯聚合流</span>
                <span className="text-xs px-2 py-0.5 rounded-xs bg-amber-400/10 text-amber-400 border border-amber-400/30 font-mono font-normal">
                  /c/realtime 原生接入
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl font-sans leading-relaxed">
              聚合财联社电报、华尔街见闻、澎湃新闻、金十数据、36氪、联合早报等 12+ 高频一线权威快讯信源，秒级捕获全球最新动态。
            </p>
          </div>

          {/* Real-time controls */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {/* Auto refresh badge */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-sm border border-zinc-800 bg-zinc-950">
              <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'text-emerald-400 animate-pulse' : 'text-zinc-600'}`} />
              <span className="text-[11px]">
                {autoRefresh ? (
                  <span className="text-emerald-300 font-mono">
                    轮询中 ({formatCountdown(countdown)})
                  </span>
                ) : (
                  <span className="text-zinc-500">已关闭</span>
                )}
              </span>
            </div>

            {/* Granularity Selector */}
            <div className="flex items-center space-x-0.5 bg-zinc-900 border border-zinc-800 rounded-xs p-0.5">
              {REFRESH_INTERVALS.map((opt) => {
                const isSelected = refreshIntervalSec === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setRefreshIntervalSec(opt.value);
                      setCountdown(opt.value);
                    }}
                    className={`px-1.5 py-0.5 text-[10px] rounded-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-500/40'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-transparent'
                    }`}
                    title={`设置轮询间隔为 ${opt.label}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Auto refresh toggle button */}
            <button
              type="button"
              onClick={() => {
                setAutoRefresh(prev => {
                  const next = !prev;
                  if (next) setCountdown(refreshIntervalSec);
                  return next;
                });
              }}
              className={`px-2.5 py-1 rounded-sm border flex items-center space-x-1.5 transition cursor-pointer ${
                autoRefresh
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              <span>{autoRefresh ? '暂停' : '开启'}</span>
            </button>

            {/* Manual refresh button */}
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={isLoading}
              className="bg-zinc-900 hover:bg-zinc-800 px-3 py-1 rounded-sm border border-zinc-800 flex items-center space-x-1.5 text-zinc-300 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? '拉取中...' : '立即刷新'}</span>
            </button>
          </div>
        </div>

        {/* Source Matrix Selector Chips */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
              NewsNow 信源探针矩阵 (共 {NEWSNOW_REALTIME_SOURCES.length} 个实时通道):
            </span>
            <span className="text-[11px] font-mono text-zinc-500">
              最后更新: <span className="text-zinc-300">{lastUpdatedTime}</span> · 捕获事件: <strong className="text-amber-400">{allItems.length}</strong> 条
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSourceId('all')}
              className={`px-3 py-1 rounded-xs text-xs font-mono transition flex items-center space-x-1.5 ${
                selectedSourceId === 'all'
                  ? 'bg-amber-400 text-black font-bold shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              <span>⚡ 全部实时流</span>
            </button>

            {NEWSNOW_REALTIME_SOURCES.map(source => {
              const isActive = selectedSourceId === source.id;
              return (
                <button
                  key={source.id}
                  onClick={() => setSelectedSourceId(source.id)}
                  className={`px-2.5 py-1 rounded-xs text-xs font-mono transition flex items-center space-x-1.5 ${
                    isActive
                      ? 'bg-amber-400 text-black font-bold shadow-sm'
                      : 'bg-zinc-900/90 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
                  }`}
                  title={`${source.description} (${source.interval})`}
                >
                  <span>{source.icon}</span>
                  <span>{source.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Secondary Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索快讯关键词（如：英伟达、降息、算力、央行...）"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xs pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500/60 font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 font-mono text-xs overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: '全部分类' },
              { id: 'finance', label: '金融财经 (财联社/见闻/金十)' },
              { id: 'tech', label: '科技开源 (36氪/HN/GitHub)' },
              { id: 'world', label: '全球时政 (澎湃/早报)' },
              { id: 'social', label: '全网热搜 (微博/知乎/头条)' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-xs text-[11px] whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-800 text-zinc-100 font-bold border border-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/60'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stream Items Feed */}
      <div className="space-y-3">
        {isLoading && allItems.length === 0 ? (
          <div className="p-12 text-center bg-[#09090b] border border-zinc-800 rounded-sm font-mono text-xs text-zinc-500 space-y-3">
            <RefreshCw className="w-6 h-6 text-amber-400 animate-spin mx-auto" />
            <p>正在拉取 7×24H 实时数据流...</p>
            <p className="text-[10px] text-zinc-600">全链路直连多源官方实时接口</p>
          </div>
        ) : allItems.length === 0 ? (
          <div className="p-12 text-center bg-[#09090b] border border-zinc-800 rounded-sm font-mono text-xs text-zinc-500 space-y-2">
            <p>未找到符合筛选条件的实时快讯事件</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedSourceId('all');
              }}
              className="text-amber-400 hover:underline text-xs"
            >
              清空搜索与筛选条件
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {allItems.map((item, index) => {
              const meta = sourceMetaMap.get(item.sourceId);
              return (
                <div
                  key={item.id || index}
                  className="group bg-[#09090b] hover:bg-[#0c0c0e] border border-zinc-800/90 hover:border-zinc-700 rounded-sm p-3.5 sm:p-4 flex flex-col justify-between transition-all shadow-md space-y-3"
                >
                  <div className="space-y-2">
                    {/* Item Top Metadata */}
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{meta?.icon || '📡'}</span>
                        <span className="font-bold text-zinc-200">
                          {meta?.name || item.sourceName}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded-xs bg-zinc-900 border border-zinc-800 text-amber-400/90">
                          {meta?.badge || 'NewsNow接入'}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2 text-zinc-500">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-zinc-600" />
                          <span>{item.timeAgo || '实时'}</span>
                        </span>
                        {item.heat && item.heat !== '实时' && (
                          <span className="flex items-center space-x-0.5 text-rose-400/90 font-bold">
                            <Flame className="w-3 h-3 text-rose-500" />
                            <span>{item.heat}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Headline */}
                    <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-amber-300 transition leading-snug font-sans">
                      {item.title}
                    </h3>

                    {/* Abstract / Summary */}
                    {(item.description || item.summary) && (
                      <p className="text-xs text-zinc-400 group-hover:text-zinc-300 transition leading-relaxed font-sans line-clamp-3 pt-0.5">
                        {item.description || item.summary}
                      </p>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-zinc-900 text-xs font-mono">
                    <div className="flex items-center space-x-2">
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-500 hover:text-zinc-300 flex items-center space-x-1 transition text-[11px]"
                          title="查看官方原文"
                        >
                          <span>一手链接</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <button
                      onClick={() => onGenerateBriefing(item.title)}
                      className="px-2.5 py-1 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-amber-400/90 hover:text-amber-300 border border-zinc-800 hover:border-amber-500/40 flex items-center space-x-1.5 transition text-[11px]"
                      title="以此事件为基准生成专属深度内参"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>AI 研报解读</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Protocol Architecture Explanation Card */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-sm p-4 font-mono text-xs text-zinc-400 space-y-2">
        <div className="flex items-center space-x-2 text-zinc-200 font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>NewsNow 架构规范与即时接入说明</span>
        </div>
        <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
          本模块采用 NewsNow (<a href="https://github.com/ourongxing/newsnow" target="_blank" rel="noreferrer" className="text-zinc-400 hover:underline">github.com/ourongxing/newsnow</a>) 的多源解耦架构设计，通过 <code className="text-zinc-300">/api/s?id={'{id}'}&latest</code> 接口与分布式备用节点拉取即时数据流。支持财联社（A股与宏观）、华尔街见闻（全球资产）、澎湃新闻（突发时政）、金十数据（大宗外汇）、36氪（创投TMT）、联合早报（亚太华语）及开发者热度榜。
        </p>
      </div>
    </section>
  );
};
