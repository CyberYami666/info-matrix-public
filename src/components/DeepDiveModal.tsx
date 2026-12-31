import React, { useState } from 'react';
import { X, Sparkles, Compass, AlertCircle, TrendingUp, Lightbulb, RefreshCw, Check, Copy } from 'lucide-react';
import { NewsItem, DeepDiveData } from '../types/briefing';
import { fetchDeepDiveAnalysis } from '../services/api';

interface DeepDiveModalProps {
  item: NewsItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DeepDiveModal: React.FC<DeepDiveModalProps> = ({ item, isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [customData, setCustomData] = useState<DeepDiveData | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !item) return null;

  const data: DeepDiveData = customData || item.deepDive;

  const handleRegenerate = async () => {
    setLoading(true);
    const res = await fetchDeepDiveAnalysis(item.title, item.content);
    if (res) {
      setCustomData(res);
    }
    setLoading(false);
  };

  const handleCopyReport = () => {
    const text = `【AI 深度研判报告】\n事件：${item.title}\n核心事实：${item.content}\n\n1. 背景溯源：\n${data.context}\n\n2. 产业链影响：\n${data.impact}\n\n3. 未来预判：\n${data.outlook}\n${data.actionableAdvice ? `\n4. 决策启示：\n${data.actionableAdvice}` : ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#09090b] border border-zinc-700/80 rounded-sm shadow-2xl shadow-black overflow-hidden my-8 font-sans">
        {/* Top Header Banner */}
        <div className="bg-[#0d0d10] p-5 sm:p-6 border-b border-zinc-800 relative">
          <div className="flex items-center justify-between font-mono">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-xs bg-zinc-900 border border-zinc-800 text-amber-400">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  DEEP REASONING PROTOCOL // INTEL EVALUATION
                </span>
                <p className="text-[11px] text-zinc-500 font-mono">AI STRATEGIC DEEP DIVE & CAUSAL CHAIN INFERENCE</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyReport}
                className="p-1.5 rounded-sm bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition"
                title="复制研判报告"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-sm bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2 font-mono">
              <span className="inline-block px-2 py-0.5 rounded-xs text-[10px] uppercase font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {item.category} · ITEM #{item.index}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                SOURCE: {item.source ? item.source.replace(/\s*·\s*NewsNow(实时)?/gi, '').replace(/\s*·\s*实时/gi, '').trim() : ''}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white leading-snug font-display">
              {item.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 mt-2.5 bg-[#060608] p-3 rounded-xs border border-zinc-800 leading-relaxed font-sans">
              {item.content}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Summary / Takeaway */}
          {data.summary && (
            <div className="bg-[#060608] border border-amber-500/30 rounded-xs p-4 flex items-start gap-3">
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-1">
                  EXECUTIVE SUMMARY // 穿透研判核心
                </h4>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-sans">{data.summary}</p>
              </div>
            </div>
          )}

          {/* Section 1: Context */}
          <div className="bg-[#0c0d10] border border-zinc-800 rounded-xs p-4 sm:p-5">
            <div className="flex items-center space-x-2 mb-2 text-zinc-200 font-mono font-semibold text-xs tracking-wider uppercase">
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>01. 根源探究与历史演进脉络</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans">
              {data.context}
            </p>
          </div>

          {/* Section 2: Impact */}
          <div className="bg-[#0c0d10] border border-zinc-800 rounded-xs p-4 sm:p-5">
            <div className="flex items-center space-x-2 mb-2 text-zinc-200 font-mono font-semibold text-xs tracking-wider uppercase">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>02. 产业链传导与各方博弈动态</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans">
              {data.impact}
            </p>

            {data.stakeholders && data.stakeholders.length > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-800/80 flex flex-wrap gap-1.5 font-mono">
                <span className="text-[11px] text-zinc-500">AFFECTED NODES:</span>
                {data.stakeholders.map((s, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-xs bg-zinc-900 text-zinc-300 border border-zinc-800">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Outlook */}
          <div className="bg-[#0c0d10] border border-zinc-800 rounded-xs p-4 sm:p-5">
            <div className="flex items-center space-x-2 mb-2 text-zinc-200 font-mono font-semibold text-xs tracking-wider uppercase">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              <span>03. 未来走向推演与量化观察窗口</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans">
              {data.outlook}
            </p>
          </div>

          {/* Section 4: Actionable Advice */}
          {data.actionableAdvice && (
            <div className="bg-[#0c0d10] border border-zinc-800 rounded-xs p-4 sm:p-5">
              <div className="flex items-center space-x-2 mb-2 text-amber-400 font-mono font-semibold text-xs tracking-wider uppercase">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>04. 决策启示与应对建议</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-sans">
                {data.actionableAdvice}
              </p>
            </div>
          )}
        </div>

        {/* Footer with AI Regenerate Action */}
        <div className="p-4 bg-[#0d0d10] border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <div className="text-[11px] text-zinc-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>MODEL: GEMINI-3.8-REASONING // ZERO TEMPERATURE</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={handleRegenerate}
              disabled={loading}
              className="w-full sm:w-auto px-3 py-1.5 rounded-sm text-xs font-mono font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center justify-center space-x-1.5 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'RECOMPUTING...' : 'RE-RUN DEEP INFERENCE'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-3 py-1.5 rounded-sm text-xs font-mono bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition"
            >
              DISMISS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
