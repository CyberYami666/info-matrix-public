import React, { useState, useEffect, useRef } from 'react';
import { MatrixSection, MatrixItem, MatrixResponse } from '../types/briefing';
import { fetchAggregatedMatrix } from '../services/api';
import { SectionDetailView } from './SectionDetailView';
import { ArticleDetailView } from './ArticleDetailView';
import {
  RefreshCw,
  Clock,
  Flame,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  Zap,
  Layers,
  ArrowRight,
  Filter,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

interface HomeMatrixProps {
  onGenerateBriefing: (keyword: string) => void;
}

type RefreshInterval = 'off' | '5m' | '15m' | '30m' | '1h';
type MatrixViewMode = 'matrix' | 'section-detail' | 'article-detail';

export const HomeMatrix: React.FC<HomeMatrixProps> = ({ onGenerateBriefing }) => {
  const [sections, setSections] = useState<MatrixSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cacheInfo, setCacheInfo] = useState<{
    cached: boolean;
    ageSeconds: number;
    timestamp: string;
    totalItems: number;
    dedupRemoved: number;
  }>({
    cached: false,
    ageSeconds: 0,
    timestamp: '',
    totalItems: 0,
    dedupRemoved: 0,
  });

  // View Navigation: 'matrix' (10-board overview), 'section-detail' (expanded view with full content), 'article-detail' (full article reader)
  const [viewMode, setViewMode] = useState<MatrixViewMode>('matrix');
  const [activeDetailSectionId, setActiveDetailSectionId] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<MatrixItem | null>(null);

  // Controls
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshInterval, setRefreshInterval] = useState<RefreshInterval>('off');
  const [activeSectionTab, setActiveSectionTab] = useState<string>('all');

  // Section anchor refs for smooth scrolling
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Fetch Matrix Data
  const loadMatrixData = async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    }
    setErrorMessage(null);
    try {
      const resp: MatrixResponse = await fetchAggregatedMatrix(forceRefresh);
      if (resp && resp.sections && resp.sections.length > 0) {
        setSections(resp.sections);
        setCacheInfo({
          cached: resp.cached,
          ageSeconds: resp.cacheAgeSeconds,
          timestamp: resp.timestamp,
          totalItems: resp.totalItemsCount,
          dedupRemoved: resp.dedupRemovedCount,
        });
        setErrorMessage(null);
      }
    } catch (err: any) {
      console.error('Failed to load matrix data:', err);
      setErrorMessage(err?.message || '无法连接到聚合矩阵数据接口');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Initial Load
  useEffect(() => {
    loadMatrixData(false);
  }, []);

  // Timer-based Auto Refresh
  useEffect(() => {
    if (refreshInterval === 'off') return;

    const intervalMap: Record<RefreshInterval, number> = {
      off: 0,
      '5m': 5 * 60 * 1000,
      '15m': 15 * 60 * 1000,
      '30m': 30 * 60 * 1000,
      '1h': 60 * 60 * 1000,
    };

    const ms = intervalMap[refreshInterval];
    if (!ms) return;

    const timer = setInterval(() => {
      loadMatrixData(false);
    }, ms);

    return () => clearInterval(timer);
  }, [refreshInterval]);

  // Keyboard navigation: Escape key returns to matrix view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewMode === 'article-detail') {
          if (activeDetailSectionId) {
            setViewMode('section-detail');
          } else {
            setViewMode('matrix');
          }
        } else if (viewMode === 'section-detail') {
          setViewMode('matrix');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, activeDetailSectionId]);

  // Expand section to full dedicated view
  const handleOpenSectionDetail = (sectionId: string) => {
    setActiveDetailSectionId(sectionId);
    setViewMode('section-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Click article to open dedicated article view
  const handleItemClick = (item: MatrixItem, sectionId?: string) => {
    setActiveArticle(item);
    if (sectionId) {
      setActiveDetailSectionId(sectionId);
    }
    setViewMode('article-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Jump to specific section via tabs
  const handleJumpToSection = (sectionId: string) => {
    setActiveSectionTab(sectionId);
    if (sectionId === 'all') return;

    const el = sectionRefs.current[sectionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Filter sections and items if search term is entered
  const displayedSections = sections.filter(sec => {
    if (activeSectionTab !== 'all' && sec.id !== activeSectionTab) {
      return false;
    }
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      sec.name.toLowerCase().includes(term) ||
      sec.description.toLowerCase().includes(term) ||
      sec.items.some(
        it =>
          it.title.toLowerCase().includes(term) ||
          (it.summary && it.summary.toLowerCase().includes(term))
      )
    );
  });

  // =========================================================================
  // VIEW MODE 1: SECTION DETAIL VIEW (NEW VIEW WITH FULL EXPANDED CONTENT)
  // =========================================================================
  if (viewMode === 'section-detail' && activeDetailSectionId) {
    const activeSection = sections.find(s => s.id === activeDetailSectionId) || sections[0];
    if (activeSection) {
      return (
        <SectionDetailView
          section={activeSection}
          allSections={sections}
          onBack={() => setViewMode('matrix')}
          onSelectSection={secId => {
            setActiveDetailSectionId(secId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectArticle={item => {
            setActiveArticle(item);
            setViewMode('article-detail');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGenerateBriefing={onGenerateBriefing}
        />
      );
    }
  }

  // =========================================================================
  // VIEW MODE 2: ARTICLE DETAIL VIEW (NEW VIEW FOR IN-DEPTH READING)
  // =========================================================================
  if (viewMode === 'article-detail' && activeArticle) {
    const parentSection = sections.find(
      s => s.id === activeDetailSectionId || s.items.some(it => it.id === activeArticle.id)
    );
    return (
      <ArticleDetailView
        item={activeArticle}
        section={parentSection}
        onBack={() => {
          if (activeDetailSectionId) {
            setViewMode('section-detail');
          } else {
            setViewMode('matrix');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGenerateBriefing={onGenerateBriefing}
        onSelectOtherArticle={other => {
          setActiveArticle(other);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // =========================================================================
  // VIEW MODE 3: 10-BOARD HOME MATRIX (ONLY TITLES, STRICT UNIFORM HEIGHT)
  // =========================================================================
  return (
    <div className="space-y-4 pb-16 font-sans text-zinc-100 animate-fade-in">
      {/* 1. Control & Protocol Status Banner */}
      <div className="bg-[#09090b] border border-zinc-800/90 rounded-sm p-3.5 sm:p-4 shadow-sm space-y-3">
        {/* Top Meta Line: Cache & Granular Refresh */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center space-x-2.5 flex-wrap">
            <span className="flex items-center space-x-1.5 px-2 py-0.5 rounded-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{sections.length || 9}大板块·Top10矩阵</span>
            </span>

            <div className="flex items-center space-x-1 text-zinc-400">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {cacheInfo.cached ? (
                  <span className="text-amber-400">
                    内存缓存生效 ({cacheInfo.ageSeconds}s 前生成)
                  </span>
                ) : (
                  <span className="text-emerald-400">全网实时同步完毕</span>
                )}
              </span>
            </div>

            <span className="text-zinc-600">|</span>

            <div className="flex items-center space-x-1 text-zinc-400">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>多源去重削减: </span>
              <span className="text-zinc-200 font-bold font-mono">
                {cacheInfo.dedupRemoved} 篇
              </span>
            </div>

            <span className="text-zinc-600">|</span>

            <div className="flex items-center space-x-1 text-zinc-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>当前汇聚有效资讯: </span>
              <span className="text-emerald-400 font-bold font-mono">
                {cacheInfo.totalItems} 条
              </span>
            </div>
          </div>

          {/* Right Action: Force Refresh & Auto Refresh Settings */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-[#050505] border border-zinc-800 rounded-xs px-2 py-1">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span className="text-zinc-500 text-[11px]">定时轮询:</span>
              <select
                value={refreshInterval}
                onChange={e => setRefreshInterval(e.target.value as RefreshInterval)}
                className="bg-transparent text-zinc-300 text-[11px] focus:outline-none cursor-pointer"
              >
                <option value="off" className="bg-zinc-900">关闭</option>
                <option value="5m" className="bg-zinc-900">5分钟</option>
                <option value="15m" className="bg-zinc-900">15分钟</option>
                <option value="30m" className="bg-zinc-900">30分钟</option>
                <option value="1h" className="bg-zinc-900">1小时</option>
              </select>
            </div>

            <button
              onClick={() => loadMatrixData(true)}
              disabled={isRefreshing}
              className="px-2.5 py-1 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-amber-400 hover:text-amber-300 border border-zinc-700 flex items-center space-x-1.5 transition text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
              <span>{isRefreshing ? '穿透抓取中...' : '穿透刷新'}</span>
            </button>
          </div>
        </div>

        {/* Search Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="搜索 9 大板块内的全网资讯、行情标的与快讯要闻..."
              className="w-full bg-[#050505] border border-zinc-800 rounded-xs pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-mono"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-zinc-500 shrink-0">
            <span>模式: 首页仅标题·高度严格对齐</span>
          </div>
        </div>
      </div>

      {/* 2. Horizontal Navigation Tabs (Unified elegant pills) */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => handleJumpToSection('all')}
          className={`px-3 py-1.5 rounded-xs text-xs font-mono shrink-0 transition cursor-pointer ${
            activeSectionTab === 'all'
              ? 'bg-amber-400 text-black font-bold shadow-xs'
              : 'bg-[#09090b] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-zinc-800/80'
          }`}
        >
          全景 {sections.length || 9} 大板块
        </button>

        {sections.map(sec => {
          const isActive = activeSectionTab === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => handleJumpToSection(sec.id)}
              className={`px-3 py-1.5 rounded-xs text-xs font-mono shrink-0 flex items-center space-x-1.5 transition cursor-pointer border ${
                isActive
                  ? 'bg-zinc-900 text-amber-300 border-amber-500/50 font-bold shadow-xs'
                  : 'bg-[#09090b] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border-zinc-800/80 hover:border-zinc-700'
              }`}
            >
              <span>{sec.icon}</span>
              <span>{sec.shortName || sec.name}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Board Grid (Titles Only, Strict Uniform Cell Height: h-10) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {Array.from({ length: 9 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#09090b] border border-zinc-800/90 rounded-sm p-3.5 space-y-2.5 animate-pulse"
            >
              <div className="h-5 bg-zinc-800 rounded-xs w-2/3 mb-1"></div>
              <div className="h-3 bg-zinc-900 rounded-xs w-1/2 mb-3"></div>
              <div className="divide-y divide-zinc-900/80">
                {Array.from({ length: 10 }).map((_, j) => (
                  <div key={j} className="h-10 flex items-center space-x-2.5 px-1">
                    <div className="w-5 h-5 bg-zinc-800/70 rounded-xs shrink-0"></div>
                    <div className="h-3.5 bg-zinc-800/50 rounded-xs flex-1"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : errorMessage && sections.length === 0 ? (
        <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-12 text-center space-y-4">
          <div className="w-10 h-10 mx-auto rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 font-mono text-sm">
            !
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-zinc-200">{errorMessage}</p>
            <p className="text-xs text-zinc-500 font-mono">聚合多源快讯网络握手遇到延迟，请点击重试加载数据</p>
          </div>
          <button
            onClick={() => {
              setIsLoading(true);
              loadMatrixData(true);
            }}
            className="px-4 py-1.5 rounded-xs bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold inline-flex items-center space-x-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新抓取实时数据</span>
          </button>
        </div>
      ) : displayedSections.length === 0 ? (
        <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-16 text-center text-zinc-500 font-mono text-xs">
          未找到匹配的内容，请尝试更换关键词
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 items-start">
          {displayedSections.map(section => {
            // Home view strictly shows Top 10 titles with identical cell height
            const visibleItems = section.items.slice(0, 10);

            return (
              <div
                key={section.id}
                ref={el => (sectionRefs.current[section.id] = el)}
                id={`matrix-section-${section.id}`}
                className="bg-[#09090b] border border-zinc-800/90 hover:border-zinc-700/80 rounded-sm shadow-md flex flex-col transition-all overflow-hidden"
              >
                {/* Board Header: Clickable to expand into new view */}
                <div
                  onClick={() => handleOpenSectionDetail(section.id)}
                  className="p-3 border-b border-zinc-800/80 bg-[#0c0c0e] hover:bg-[#111115] transition cursor-pointer flex items-center justify-between gap-2 group/hdr select-none"
                  title="点击在新视图中展开该板块"
                >
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                    <span className="text-xl shrink-0">{section.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <h2 className="text-sm font-bold text-zinc-100 group-hover/hdr:text-amber-300 font-display truncate transition">
                          {section.name}
                        </h2>
                        <span className="text-[10px] font-mono px-1 py-0.2 rounded-xs bg-zinc-900 border border-zinc-700/70 text-amber-400 shrink-0">
                          {section.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">
                        {section.sources.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover/hdr:text-amber-400 group-hover/hdr:translate-x-0.5 transition shrink-0" />
                </div>

                {/* Items List: Strictly uniform unit height with title only (h-10) */}
                <div className="divide-y divide-zinc-900/90 flex-1 overflow-hidden">
                  {visibleItems.map((item, idx) => {
                    const rank = idx + 1;
                    return (
                      <div
                        key={item.id || idx}
                        onClick={() => handleItemClick(item, section.id)}
                        title={item.title}
                        className="group/item h-10 px-3 hover:bg-[#121217] transition-colors cursor-pointer flex items-center space-x-2.5 text-xs select-none"
                      >
                        {/* Rank Number */}
                        <span
                          className={`font-mono text-[11px] font-bold w-5 h-5 rounded-xs flex items-center justify-center shrink-0 ${
                            rank <= 3
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : rank <= 10
                              ? 'bg-zinc-800/80 text-zinc-300'
                              : 'bg-zinc-900/60 text-zinc-500'
                          }`}
                        >
                          {String(rank).padStart(2, '0')}
                        </span>

                        {/* Title (Strictly single-line truncated, identical h-10 cell height) */}
                        <span className="flex-1 min-w-0 font-normal text-zinc-200 group-hover/item:text-amber-300 transition truncate text-xs font-sans">
                          {item.title}
                        </span>

                        {/* Tag & Source Metadata */}
                        <div className="flex items-center space-x-1.5 shrink-0">
                          {item.tag && (
                            <span
                              className={`text-[9px] font-mono px-1 py-0.2 rounded-xs font-bold ${
                                item.tag === '爆'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {item.tag}
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-zinc-500 group-hover/item:text-zinc-400 transition hidden sm:inline">
                            {item.source}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Board Footer: Click to open new dedicated view with full contents */}
                <div className="px-3 py-2 border-t border-zinc-900 bg-[#08080a] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-zinc-500">
                    首页 Top 10 · 共 {section.items.length} 条
                  </span>

                  <button
                    onClick={() => handleOpenSectionDetail(section.id)}
                    className="px-2.5 py-1 rounded-xs bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-amber-300 border border-zinc-800 hover:border-zinc-700 flex items-center space-x-1.5 transition font-medium cursor-pointer"
                  >
                    <span>更多</span>
                    <ArrowRight className="w-3 h-3 text-amber-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
