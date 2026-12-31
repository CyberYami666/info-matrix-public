import React, { useState } from 'react';
import { MatrixItem, MatrixSection } from '../types/briefing';
import {
  ArrowLeft,
  ExternalLink,
  Sparkles,
  Clock,
  Flame,
  Copy,
  Check,
  Share2,
  BookOpen,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface ArticleDetailViewProps {
  item: MatrixItem;
  section?: MatrixSection | null;
  onBack: () => void;
  onGenerateBriefing: (keyword: string) => void;
  onSelectOtherArticle?: (article: MatrixItem) => void;
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  item,
  section,
  onBack,
  onGenerateBriefing,
  onSelectOtherArticle,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = `${item.title}\n\n内容摘要：\n${item.summary || item.description || ''}\n\n信息源：${item.source} ${item.url ? `\n官方链接：${item.url}` : ''}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const otherItems = section?.items?.filter(it => it.id !== item.id).slice(0, 6) || [];

  return (
    <div className="space-y-6 pb-20 font-sans text-zinc-100 max-w-4xl mx-auto animate-fade-in">
      {/* 1. Top Navigation Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <button
          onClick={onBack}
          className="px-3.5 py-1.5 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-amber-400 hover:text-amber-300 border border-zinc-700/80 hover:border-amber-500/50 flex items-center space-x-1.5 text-xs font-mono font-bold transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{section ? `返回 ${section.shortName || section.name}` : '返回全景矩阵'}</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 flex items-center space-x-1 text-xs font-mono transition cursor-pointer"
            title="复制要闻快讯全文"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-400" />
                <span>复制分享</span>
              </>
            )}
          </button>

          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xs bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold flex items-center space-x-1 text-xs transition cursor-pointer"
            >
              <span>直达官方原文</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* 2. Main Article Container */}
      <article className="bg-[#09090b] border border-zinc-800 rounded-sm p-6 sm:p-8 space-y-6 shadow-md">
        {/* Source & Tags */}
        <div className="flex items-center space-x-2.5 flex-wrap text-xs font-mono">
          <span className="px-2.5 py-0.5 rounded-xs bg-zinc-900 border border-zinc-700/80 text-amber-400 font-bold">
            {item.source}
          </span>
          {item.sourceBadge && (
            <span className="px-2 py-0.5 rounded-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              {item.sourceBadge}
            </span>
          )}
          {item.category && (
            <span className="text-zinc-400">
              #{item.category}
            </span>
          )}
          <span className="flex items-center space-x-1 text-zinc-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{item.timeAgo || '实时'}</span>
          </span>
          {item.heat && (
            <span className="flex items-center space-x-1 text-amber-400">
              <Flame className="w-3.5 h-3.5" />
              <span>{item.heat}</span>
            </span>
          )}
        </div>

        {/* Big Headline */}
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold font-sans tracking-tight text-white leading-snug">
          {item.title}
        </h1>

        {/* Main Content Paragraph */}
        {(item.summary || item.description) && (
          <div className="bg-[#0c0c0e] border border-zinc-800/80 rounded-xs p-5 sm:p-6 space-y-4">
            <div className="text-xs font-mono text-zinc-500 flex items-center space-x-1.5 border-b border-zinc-800/70 pb-2">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>多源聚合要闻核心解读与摘要</span>
            </div>
            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed font-sans whitespace-pre-line">
              {item.summary || item.description}
            </p>
          </div>
        )}

        {/* Action Card: Trigger AI Briefing */}
        <div className="bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/30 rounded-xs p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono font-bold text-amber-300">
                AI 深度研判与简报生成
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              结合实时数据源，就该事件发起 360° 宏观逻辑、机构博弈与关联异动研判。
            </p>
          </div>
          <button
            onClick={() => onGenerateBriefing(item.title)}
            className="px-4 py-2 rounded-xs bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold shrink-0 transition flex items-center space-x-1.5 cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>生成深度简报</span>
          </button>
        </div>
      </article>

      {/* 3. Related Headlines in Same Section */}
      {otherItems.length > 0 && (
        <div className="space-y-3 pt-4">
          <h2 className="text-sm font-mono font-bold text-zinc-400 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>{section?.name || '同板块'} 其他实时要闻</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {otherItems.map((other, idx) => (
              <div
                key={other.id || idx}
                onClick={() => onSelectOtherArticle && onSelectOtherArticle(other)}
                className="bg-[#09090b] border border-zinc-800 hover:border-zinc-700 rounded-xs p-3 cursor-pointer transition flex flex-col justify-between group space-y-2"
              >
                <div className="flex items-start space-x-2">
                  <span className="text-xs font-mono text-zinc-500 font-bold shrink-0 mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium text-zinc-200 group-hover:text-amber-300 transition line-clamp-2 leading-snug">
                    {other.title}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1 border-t border-zinc-900">
                  <span>{other.source}</span>
                  <span>{other.timeAgo || '实时'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
