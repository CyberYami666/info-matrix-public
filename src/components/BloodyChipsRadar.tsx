import React, { useState, useEffect } from 'react';
import {
  Flame,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Copy,
  Check,
  Compass,
  Zap,
  Layers,
  Search,
  RefreshCw,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { CONTRARIAN_CHIPS_FRAMEWORK } from '../data/mockBriefings';
import { BloodyChipAsset, MarketCategory, BloodyMarketMetrics, WhaleTransactionAlert } from '../types/briefing';
import { evaluateBloodyChip, BloodyEvaluationResult, fetchRealLiveBloodyData } from '../services/api';

interface BloodyChipsRadarProps {
  onGoToBriefing?: (channel: string) => void;
}

export const BloodyChipsRadar: React.FC<BloodyChipsRadarProps> = ({ onGoToBriefing }) => {
  const [selectedMarket, setSelectedMarket] = useState<'all' | MarketCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAssetId, setExpandedAssetId] = useState<string | null>(null);
  const [customSymbol, setCustomSymbol] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<BloodyEvaluationResult | null>(null);
  const [copiedDailyReport, setCopiedDailyReport] = useState(false);

  // Real data state
  const [isLoadingRealData, setIsLoadingRealData] = useState(true);
  const [realAssets, setRealAssets] = useState<BloodyChipAsset[]>([]);
  const [realMetrics, setRealMetrics] = useState<BloodyMarketMetrics | null>(null);
  const [realWhaleAlerts, setRealWhaleAlerts] = useState<WhaleTransactionAlert[]>([]);

  const loadRealData = async () => {
    setIsLoadingRealData(true);
    try {
      const data = await fetchRealLiveBloodyData();
      if (data) {
        setRealMetrics(data.metrics);
        setRealAssets(data.assets);
        setRealWhaleAlerts(data.whaleAlerts);
        if (data.assets.length > 0 && !expandedAssetId) {
          setExpandedAssetId(data.assets[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load real live bloody data:', err);
    } finally {
      setIsLoadingRealData(false);
    }
  };

  useEffect(() => {
    loadRealData();
  }, []);

  // Filter assets by market and search query
  const filteredAssets = realAssets.filter(asset => {
    if (selectedMarket !== 'all' && asset.market !== selectedMarket) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchSymbol = asset.symbol.toLowerCase().includes(q);
      const matchName = asset.name.toLowerCase().includes(q);
      const matchTags = asset.tags?.some(t => t.toLowerCase().includes(q));
      if (!matchSymbol && !matchName && !matchTags) return false;
    }
    return true;
  });

  // Evaluate single asset with AI
  const handleEvaluateSymbol = async (symbolToTest?: string) => {
    const sym = (symbolToTest || customSymbol || 'BTC').trim().toUpperCase();
    if (!sym) return;
    setIsEvaluating(true);

    const assetObj = realAssets.find(
      a => a.symbol.toUpperCase() === sym || a.name.toUpperCase().includes(sym)
    );
    const priceStr = assetObj ? assetObj.currentPrice : '';

    const res = await evaluateBloodyChip(sym, priceStr, '跨市场恐慌去杠杆与极端流动性错杀');
    if (res) {
      setEvaluationResult(res);
    }
    setIsEvaluating(false);
  };

  const handleCopyReport = () => {
    if (!realMetrics) return;
    const lines = [
      `🔥 【带血的筹码 · 跨市场极度恐慌逆向雷达内参】`,
      `📅 监控时间：${new Date().toLocaleDateString('zh-CN')} · 极恐指数：${realMetrics.fearGreedIndex}/100 (${realMetrics.fearGreedLabel})`,
      `💥 全网爆仓/清算体量：${realMetrics.totalLiquidations24h} (多头强平占比 ${realMetrics.longLiquidationPct}%)`,
      `🐋 机构与巨鲸吸筹：${realMetrics.whaleColdWalletInflows24h}`,
      `---------------------------------`,
      `🎯 跨市场宏观全景：`,
      `• 加密市场：${realMetrics.macroOverview.cryptoSummary}`,
      `• 美股市场：${realMetrics.macroOverview.usStockSummary}`,
      `• A股市场：${realMetrics.macroOverview.aShareSummary}`,
      `---------------------------------`,
      `🏆 今日跨市场真实带血黄金筹码盘口：`,
      ...realAssets.map(
        a =>
          `• [${a.marketLabel}] 【${a.symbol}】现价 ${a.currentPrice} (${a.change24h}%) | 抄底赔率 ${a.bottomFishingScore}分 | ${a.verdict}\n  ↳ 逻辑：${a.reason}\n  ↳ 挂单区间：${a.liquidationZones.highPainZone}`
      ),
      `---------------------------------`,
      `⚠️ 机构铁律：严格执行金字塔分批挂单（30-40-30 模型），不接结构性暴雷飞刀，敬畏周期！`
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedDailyReport(true);
    setTimeout(() => setCopiedDailyReport(false), 2000);
  };

  const getMarketBadgeClass = (market: MarketCategory) => {
    switch (market) {
      case 'us_stock':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'a_share':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'crypto':
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn font-sans">
      {/* Editorial Masthead & Macro Thesis Banner */}
      <div className="relative bg-[#09090b] border border-zinc-800 rounded-sm p-5 sm:p-7 shadow-2xl overflow-hidden">
        {/* Top Status & Cross-Market Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800/80 pb-3 mb-4 gap-3 font-mono">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            <div className="flex items-center space-x-2 text-xs text-rose-400 font-bold tracking-wider">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>跨市场极端恐慌与流动性踩踏雷达 · 即时盘口</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-zinc-400">
            <button
              onClick={loadRealData}
              disabled={isLoadingRealData}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-mono text-zinc-300 transition"
            >
              <RefreshCw className={`w-3 h-3 text-amber-400 ${isLoadingRealData ? 'animate-spin' : ''}`} />
              <span>{isLoadingRealData ? '刷新实时行情...' : '刷新盘口数据'}</span>
            </button>
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-xs bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300">
              <Globe className="w-3 h-3 text-amber-400 mr-1" />
              <span>直连：CoinGecko / Binance / 腾讯行情</span>
            </span>
          </div>
        </div>

        {/* Title & Strategy Thesis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
              带血的筹码 · 跨市场极度恐慌逆向雷达
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans max-w-3xl">
              全面接入 CoinGecko、Binance 资金费率与腾讯行情真实行情：当全网杠杆连环爆仓、散户在极度恐慌中被迫平仓出清时，真正有大资金底蕴的机构巨鲸正在无情吞食“带血的黄金筹码”。
            </p>

            {/* Cross-Market Macro Strip */}
            {realMetrics && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono pt-1">
                <div className="p-2.5 rounded-sm bg-[#060608] border border-zinc-800/80">
                  <div className="text-amber-400 font-bold flex items-center gap-1 text-[11px] mb-1">
                    <span>🪙 加密资产 (CoinGecko实时)</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                    {realMetrics.macroOverview.cryptoSummary}
                  </p>
                </div>

                <div className="p-2.5 rounded-sm bg-[#060608] border border-zinc-800/80">
                  <div className="text-blue-400 font-bold flex items-center gap-1 text-[11px] mb-1">
                    <span>🇺🇸 美股龙头 (腾讯实时行情)</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                    {realMetrics.macroOverview.usStockSummary}
                  </p>
                </div>

                <div className="p-2.5 rounded-sm bg-[#060608] border border-zinc-800/80">
                  <div className="text-red-400 font-bold flex items-center gap-1 text-[11px] mb-1">
                    <span>🇨🇳 A股核心 (腾讯分时行情)</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                    {realMetrics.macroOverview.aShareSummary}
                  </p>
                </div>
              </div>
            )}

            {/* Core Quote Box */}
            {realMetrics && (
              <div className="p-3 rounded-sm bg-[#060608] border border-zinc-800 text-xs text-zinc-300 leading-relaxed italic font-serif flex items-start gap-2.5">
                <span className="text-amber-400 font-mono text-xs font-bold leading-none mt-0.5">// THESIS:</span>
                <div>
                  <span>“{realMetrics.macroOverview.coreThesis}”</span>
                  <span className="block mt-1 text-right font-mono not-italic text-[10px] text-amber-400">
                    —— 机构逆向投资准则 (Contrarian Value Sweep)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Box */}
          {realMetrics && (
            <div className="bg-[#0c0d10] border border-zinc-800 rounded-sm p-4 space-y-3 shadow-xl font-mono">
              <div className="flex items-center justify-between text-xs text-zinc-500 border-b border-zinc-800/80 pb-2">
                <span>RADAR STATUS</span>
                <span className="text-emerald-400 font-bold">ONLINE · LIVE</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>FEAR & GREED</span>
                  <span className="font-bold text-amber-400">{realMetrics.fearGreedIndex} / 100 ({realMetrics.fearGreedLabel})</span>
                </div>
                <div className="w-full h-1.5 rounded-none bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${realMetrics.fearGreedIndex}%` }}
                  />
                </div>
                <div className="text-[10px] text-zinc-500">
                  数据来源：Alternative.me 实时恐慌指数 API
                </div>
              </div>

              <div className="pt-1 flex items-center space-x-2">
                <button
                  onClick={handleCopyReport}
                  className="flex-1 py-1.5 px-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold flex items-center justify-center space-x-1.5 transition shadow-xs shadow-amber-500/20"
                >
                  {copiedDailyReport ? <Check className="w-3.5 h-3.5 text-black" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDailyReport ? 'COPIED' : '复制带血筹码内参'}</span>
                </button>

                {onGoToBriefing && (
                  <button
                    onClick={() => onGoToBriefing('crypto')}
                    className="px-2.5 py-1.5 rounded-sm bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-mono flex items-center space-x-1 transition"
                    title="查看今日简报中的数字资产专刊"
                  >
                    <span>读专刊</span>
                    <ArrowUpRight className="w-3 h-3 text-amber-400" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4 Macro Capitulation Barometers */}
      {realMetrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono">
          {/* Card 1: Liquidations */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 hover:border-zinc-700 transition">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
              <span>24H LIQUIDATIONS (EST.)</span>
              <Flame className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-white font-mono tracking-tight">
              {realMetrics.totalLiquidations24h}
            </div>
            <div className="mt-2 text-xs flex items-center justify-between text-zinc-400">
              <span>LONG REKT: <strong className="text-rose-400">{realMetrics.longLiquidationPct}%</strong></span>
              <span>{realMetrics.liquidatedTradersCount.toLocaleString()} TRADERS</span>
            </div>
            <div className="mt-2 text-[10px] text-zinc-500">
              全网衍生品多头高杠杆爆仓出清，加速挤出流动性。
            </div>
          </div>

          {/* Card 2: Fear & Greed */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 hover:border-zinc-700 transition">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
              <span>FEAR & GREED INDEX</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-400 font-mono tracking-tight">
              {realMetrics.fearGreedIndex} <span className="text-xs font-normal text-zinc-500">/ 100</span>
            </div>
            <div className="mt-2 text-xs text-amber-300/90 font-medium">
              {realMetrics.fearGreedLabel}
            </div>
            <div className="mt-2 text-[10px] text-zinc-500">
              实时情绪指数更新：低于50进入恐慌折价吸筹区间。
            </div>
          </div>

          {/* Card 3: Funding Rate */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 hover:border-zinc-700 transition">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
              <span>BINANCE BTC FUNDING</span>
              <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-400 font-mono tracking-tight">
              {realMetrics.dominantFundingRate}
            </div>
            <div className="mt-2 text-xs text-zinc-400">
              RATE STATUS: <strong className="text-amber-300">BINANCE LIVE</strong>
            </div>
            <div className="mt-2 text-[10px] text-zinc-500">
              永续合约多空资金费率，直连 Binance Futures API。
            </div>
          </div>

          {/* Card 4: Whale Absorption */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 hover:border-zinc-700 transition">
            <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
              <span>WHALE NET INFLOW</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-400 font-mono tracking-tight">
              {realMetrics.whaleColdWalletInflows24h}
            </div>
            <div className="mt-2 text-xs text-zinc-400">
              FLOW: <strong className="text-emerald-300">ATS & COLD WALLET</strong>
            </div>
            <div className="mt-2 text-[10px] text-zinc-500">
              链上冷钱包提现与机构暗池买盘稳健吸收。
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#09090b] border border-zinc-800 rounded-sm p-3 font-mono">
        <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none">
          <span className="text-xs text-zinc-500 mr-1 hidden sm:inline">市场分类:</span>
          {(['all', 'crypto', 'us_stock', 'a_share'] as const).map(market => (
            <button
              key={market}
              onClick={() => setSelectedMarket(market)}
              className={`px-3 py-1.5 rounded-sm text-xs transition ${
                selectedMarket === market
                  ? 'bg-zinc-900 text-amber-400 border border-amber-500/40 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
              }`}
            >
              {market === 'all' && '全部标的'}
              {market === 'crypto' && '🪙 加密资产'}
              {market === 'us_stock' && '🇺🇸 美股龙头'}
              {market === 'a_share' && '🇨🇳 A股核心'}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索代码或标的 (如 BTC, NVDA, 茅台)..."
            className="w-full bg-[#060608] border border-zinc-800 rounded-sm pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60 font-mono"
          />
        </div>
      </div>

      {/* Real Assets Radar Cards Grid */}
      <div className="space-y-3">
        {filteredAssets.map(asset => {
          const isExpanded = expandedAssetId === asset.id;
          return (
            <div
              key={asset.id}
              className="bg-[#09090b] border border-zinc-800 hover:border-zinc-700 rounded-sm transition overflow-hidden shadow-xl"
            >
              {/* Asset Bar Header */}
              <div
                onClick={() => setExpandedAssetId(isExpanded ? null : asset.id)}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-[#0d0e12] transition"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-9 h-9 rounded-sm bg-zinc-900 border border-zinc-800 flex items-center justify-center text-base font-bold shrink-0">
                    {asset.icon || '💎'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm sm:text-base font-bold text-white font-mono">
                        {asset.symbol}
                      </h3>
                      <span className="text-xs text-zinc-400 font-sans truncate">
                        {asset.name}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-xs border ${getMarketBadgeClass(asset.market)}`}>
                        {asset.marketLabel}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5 flex items-center gap-2">
                      <span>数据源：{asset.tags?.find(t => t.includes('行情') || t.includes('CoinGecko')) || '实时公允接口'}</span>
                    </div>
                  </div>
                </div>

                {/* Numbers */}
                <div className="flex items-center justify-between md:justify-end space-x-4 sm:space-x-6 shrink-0 font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-zinc-500 block">实时价格</span>
                    <span className="text-sm font-bold text-white">{asset.currentPrice}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-zinc-500 block">24H 涨跌</span>
                    <span className={`text-sm font-bold ${asset.change24h < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {asset.change24h > 0 ? '+' : ''}{asset.change24h}%
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-zinc-500 block">高点回撤</span>
                    <span className="text-sm font-bold text-rose-400">{asset.drawdownFromAth}%</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-zinc-500 block">抄底赔率分</span>
                    <span className="text-sm font-bold text-amber-400">{asset.bottomFishingScore} / 100</span>
                  </div>

                  <div className="text-zinc-500 pl-2">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Expanded Panel */}
              {isExpanded && (
                <div className="border-t border-zinc-800/80 bg-[#060608] p-4 sm:p-6 space-y-4 font-sans text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left: Logic & Zones */}
                    <div className="space-y-3">
                      <div className="p-3 rounded-sm bg-zinc-950 border border-zinc-800">
                        <span className="font-mono text-[10px] text-amber-400 block font-bold mb-1">
                          [错杀逻辑研判 & 机构承接状态]
                        </span>
                        <p className="text-zinc-300 leading-relaxed font-sans">{asset.reason}</p>
                        <div className="mt-2.5 pt-2 border-t border-zinc-800 text-[11px] font-mono text-zinc-400 flex items-center justify-between">
                          <span>机构大资金承接:</span>
                          <strong className="text-emerald-400">{asset.whaleAccumulationStatus}</strong>
                        </div>
                      </div>

                      <div className="p-3 rounded-sm bg-zinc-950 border border-zinc-800">
                        <span className="font-mono text-[10px] text-rose-400 block font-bold mb-1">
                          [清算筹码带与挂单防守区]
                        </span>
                        <div className="space-y-1.5 font-mono text-[11px] text-zinc-400">
                          <div>密集博弈区: <span className="text-zinc-200">{asset.liquidationZones.highPainZone}</span></div>
                          <div>主力挂单带: <span className="text-amber-400">{asset.liquidationZones.whaleDefenseZone}</span></div>
                          <div>止损失效位: <span className="text-rose-400">{asset.liquidationZones.breakdownStopLoss}</span></div>
                        </div>
                      </div>
                    </div>

                    {/* Right: DCA Strategy */}
                    <div className="space-y-3">
                      <div className="p-3 rounded-sm bg-zinc-950 border border-zinc-800">
                        <span className="font-mono text-[10px] text-amber-400 block font-bold mb-1">
                          [专业机构金字塔建仓策略 (30-40-30)]
                        </span>
                        <div className="space-y-2 font-mono text-[11px] text-zinc-300">
                          <div className="p-1.5 rounded-xs bg-zinc-900 border border-zinc-800/80">
                            {asset.dcaStrategy.step1}
                          </div>
                          <div className="p-1.5 rounded-xs bg-zinc-900 border border-zinc-800/80">
                            {asset.dcaStrategy.step2}
                          </div>
                          <div className="p-1.5 rounded-xs bg-zinc-900 border border-zinc-800/80">
                            {asset.dcaStrategy.step3}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-1 font-mono">
                        <button
                          onClick={() => handleEvaluateSymbol(asset.symbol)}
                          disabled={isEvaluating}
                          className="flex-1 py-2 px-3 rounded-sm bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold flex items-center justify-center space-x-1.5 transition"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-black" />
                          <span>{isEvaluating ? '大模型策略师研判中...' : `深度研判 ${asset.symbol} 抄底赔率`}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* AI Single Evaluation Output if matching */}
                  {evaluationResult && evaluationResult.symbol === asset.symbol && (
                    <div className="mt-4 p-4 rounded-sm bg-[#0a0c10] border border-amber-500/40 space-y-3">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <span className="text-amber-400 font-mono font-bold text-xs flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AI 对冲基金首席策略师研判：{evaluationResult.symbol}</span>
                        </span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded-xs bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          {evaluationResult.verdict} · {evaluationResult.bottomFishingScore}分
                        </span>
                      </div>
                      <p className="text-xs text-zinc-200 leading-relaxed font-sans">{evaluationResult.coreThesis}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-zinc-400">
                        <div className="p-2 rounded-xs bg-zinc-900">
                          <strong className="text-zinc-300 block mb-0.5">机构动向:</strong> {evaluationResult.whaleActivity}
                        </div>
                        <div className="p-2 rounded-xs bg-zinc-900">
                          <strong className="text-zinc-300 block mb-0.5">散户出清:</strong> {evaluationResult.retailCapitulation}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Whale Alerts Live Feed */}
      {realWhaleAlerts.length > 0 && (
        <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-4 sm:p-5 space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="text-sm font-bold text-white">跨市场大额主力流动性监控</h3>
            </div>
            <span className="text-[11px] text-zinc-500">实时 ATS 暗池与链上大额异动</span>
          </div>

          <div className="space-y-2">
            {realWhaleAlerts.map(alert => (
              <div
                key={alert.id}
                className="p-2.5 rounded-sm bg-[#060608] border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="text-amber-400 font-bold">{alert.timestamp}</span>
                  <span className="text-zinc-200 font-bold truncate">{alert.whaleName}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-xs bg-zinc-900 text-zinc-400 border border-zinc-800">
                    {alert.asset}
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-zinc-400 shrink-0">
                  <span className="text-emerald-400 font-bold">{alert.usdValue}</span>
                  <span className="text-[11px] text-zinc-500">{alert.actionLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
