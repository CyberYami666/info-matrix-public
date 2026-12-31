import React, { useState } from 'react';
import { MatrixSection, MatrixItem } from '../types/briefing';
import {
  ArrowLeft,
  Search,
  ExternalLink,
  Sparkles,
  Flame,
  Clock,
  Layers,
  ChevronRight,
  BookOpen,
  Filter,
  CheckCircle2,
} from 'lucide-react';

interface SectionDetailViewProps {
  section: MatrixSection;
  allSections: MatrixSection[];
  onBack: () => void;
  onSelectSection: (sectionId: string) => void;
  onSelectArticle: (item: MatrixItem) => void;
  onGenerateBriefing: (keyword: string) => void;
}

export const SectionDetailView: React.FC<SectionDetailViewProps> = ({
  section,
  allSections,
  onBack,
  onSelectSection,
  onSelectArticle,
  onGenerateBriefing,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('all');

  // Collect unique sources in this section
  const availableSources = Array.from(
    new Set((section.items || []).map(it => it.source).filter(Boolean))
  );

  // Filter items
  const filteredItems = (section.items || []).filter(item => {
    if (selectedSourceFilter !== 'all' && item.source !== selectedSourceFilter) {
      return false;
    }
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(term) ||
      (item.summary && item.summary.toLowerCase().includes(term)) ||
      (item.description && item.description.toLowerCase().includes(term)) ||
      (item.source && item.source.toLowerCase().includes(term)) ||
      (item.category && item.category.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 pb-20 font-sans text-zinc-100 animate-fade-in">
      {/* 1. Breadcrumb & Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-amber-400 hover:text-amber-300 border border-zinc-700/80 hover:border-amber-500/50 flex items-center space-x-1.5 text-xs font-mono font-bold transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回全景矩阵</span>
          </button>

          <div className="flex items-center space-x-2 text-xs font-mono text-zinc-400">
            <span>/</span>
            <span className="text-zinc-200 font-semibold">{section.name}</span>
            <span className="px-1.5 py-0.2 rounded-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-bold">
              Top {filteredItems.length}
            </span>
          </div>
        </div>

        {/* Section Quick Switcher Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin max-w-full sm:max-w-md">
          {allSections.map(sec => {
            const isActive = sec.id === section.id;
            return (
              <button
                key={sec.id}
                onClick={() => onSelectSection(sec.id)}
                className={`px-2.5 py-1 rounded-xs text-xs font-mono shrink-0 transition flex items-center space-x-1 cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 text-black font-bold'
                    : 'bg-zinc-900/90 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
                }`}
                title={sec.name}
              >
                <span>{sec.icon}</span>
                <span className="hidden lg:inline">{sec.shortName || sec.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Section Headline Banner with Metadata */}
      <div className="bg-[#09090b] border border-zinc-800/90 rounded-sm p-4 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <span className="text-3xl p-2 bg-zinc-900 rounded-sm border border-zinc-800 shrink-0">
              {section.icon}
            </span>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center space-x-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-white">
                  {section.name}
                </h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  全面展开带内容 · Top 50
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 font-sans">
                {section.description}
              </p>
            </div>
          </div>

          {/* Aggregated Sources list */}
          <div className="flex flex-col sm:items-end gap-1.5 font-mono text-xs text-zinc-400 shrink-0">
            <div className="flex items-center space-x-1.5 text-zinc-400">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>后台多源实时聚合去重</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {section.sources.map(src => (
                <span
                  key={src}
                  className="px-2 py-0.5 rounded-xs bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Search and Source Filter Bar */}
        <div className="pt-2 border-t border-zinc-800/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={`在 ${section.name} 内搜索资讯内容...`}
              className="w-full bg-[#050505] border border-zinc-800 rounded-xs pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-mono text-zinc-500 shrink-0">数据源筛选:</span>
            <button
              onClick={() => setSelectedSourceFilter('all')}
              className={`px-2 py-1 rounded-xs text-[11px] font-mono transition cursor-pointer shrink-0 ${
                selectedSourceFilter === 'all'
                  ? 'bg-amber-400 text-black font-bold'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              全部 ({section.items.length})
            </button>
            {availableSources.map(src => (
              <button
                key={src}
                onClick={() => setSelectedSourceFilter(src)}
                className={`px-2 py-1 rounded-xs text-[11px] font-mono transition cursor-pointer shrink-0 ${
                  selectedSourceFilter === src
                    ? 'bg-amber-400 text-black font-bold'
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Fully Expanded Content Feed (Every single card shows full headline + detailed substantive paragraph) */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-16 text-center text-zinc-500 font-mono text-xs">
            该筛选条件下未检索到相关内容，请尝试清除搜索词
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const rank = idx + 1;
            return (
              <article
                key={item.id || idx}
                id={`article-${item.id || idx}`}
                className="bg-[#09090b] border border-zinc-800/90 hover:border-zinc-700 rounded-sm p-4 sm:p-5 transition-all shadow-sm flex flex-col space-y-3 group"
              >
                {/* Header Row: Rank, Title, Tag */}
                <div className="flex items-start space-x-3.5">
                  <span
                    className={`font-mono text-xs font-bold w-6 h-6 rounded-xs flex items-center justify-center shrink-0 mt-0.5 ${
                      rank <= 3
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-xs'
                        : rank <= 10
                        ? 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                        : 'bg-zinc-900 text-zinc-500'
                    }`}
                  >
                    {String(rank).padStart(2, '0')}
                  </span>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2
                        onClick={() => onSelectArticle(item)}
                        className="text-sm sm:text-base font-semibold text-zinc-100 group-hover:text-amber-300 transition leading-snug cursor-pointer font-sans"
                      >
                        {item.title}
                      </h2>
                      {item.tag && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded-xs font-bold shrink-0 ${
                            item.tag === '爆'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {item.tag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Substantive Content Body - Fully Expanded with No Truncation */}
                {(item.summary || item.description) && (
                  <div className="pl-9 text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans bg-[#0c0c0e]/60 rounded-xs p-3 border border-zinc-800/60">
                    <p>{item.summary || item.description}</p>
                  </div>
                )}

                {/* Meta & Action Footer */}
                <div className="pl-9 pt-1 flex flex-wrap items-center justify-between gap-2.5 text-xs font-mono text-zinc-400 border-t border-zinc-900">
                  <div className="flex items-center space-x-2.5 flex-wrap">
                    {/* Source Badge */}
                    <span className="px-2 py-0.5 rounded-xs bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold">
                      {item.source}
                    </span>

                    {/* Category */}
                    {item.category && (
                      <span className="text-zinc-500">
                        #{item.category}
                      </span>
                    )}

                    {/* Timestamp */}
                    <span className="flex items-center space-x-1 text-zinc-500">
                      <Clock className="w-3 h-3" />
                      <span>{item.timeAgo || '实时'}</span>
                    </span>

                    {/* Heat Indicator */}
                    {item.heat && (
                      <span className="flex items-center space-x-1 text-amber-400">
                        <Flame className="w-3 h-3" />
                        <span>{item.heat}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* One-click AI briefing trigger */}
                    <button
                      onClick={() => onGenerateBriefing(item.title)}
                      className="px-2.5 py-1 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-300 border border-zinc-800 flex items-center space-x-1 text-[11px] transition cursor-pointer"
                      title="基于此新闻生成AI深度简报"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>生成简报</span>
                    </button>

                    {/* Read Full Article View */}
                    <button
                      onClick={() => onSelectArticle(item)}
                      className="px-2.5 py-1 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 flex items-center space-x-1 text-[11px] transition cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3 text-zinc-400" />
                      <span>详情视图</span>
                    </button>

                    {/* Original Source Link */}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-xs bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-500/30 flex items-center space-x-1 text-[11px] transition cursor-pointer"
                      >
                        <span>官方原文</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Bottom Back Button */}
      <div className="pt-6 border-t border-zinc-800 flex justify-center">
        <button
          onClick={onBack}
          className="px-5 py-2 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-amber-400 hover:text-amber-300 border border-zinc-700 flex items-center space-x-2 text-xs font-mono font-bold transition shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回 10 板块全景矩阵</span>
        </button>
      </div>
    </div>
  );
};
