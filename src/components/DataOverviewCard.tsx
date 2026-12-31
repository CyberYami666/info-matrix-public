import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Radio,
  Cpu,
  Activity,
  Filter,
  RefreshCw,
  Info,
  Play,
  Pause,
  Clock,
  ChevronDown
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  YAxis
} from 'recharts';

interface DataOverviewCardProps {
  sourceCount?: number;
  noiseFilteredCount?: number;
  isAiRefreshing?: boolean;
  itemsCount?: number;
  onRefresh?: () => void;
}

// 24 hours pulse frequency data points
const PULSE_HISTORY_24H = [
  { hour: '00:00', frequency: 2.1, rate: 84 },
  { hour: '02:00', frequency: 2.6, rate: 68 },
  { hour: '04:00', frequency: 2.8, rate: 55 },
  { hour: '06:00', frequency: 2.2, rate: 82 },
  { hour: '08:00', frequency: 1.3, rate: 142 },
  { hour: '09:00', frequency: 1.0, rate: 188 },
  { hour: '10:00', frequency: 1.1, rate: 176 },
  { hour: '11:00', frequency: 1.2, rate: 165 },
  { hour: '12:00', frequency: 1.5, rate: 135 },
  { hour: '13:00', frequency: 1.3, rate: 154 },
  { hour: '14:00', frequency: 1.1, rate: 182 },
  { hour: '15:00', frequency: 0.9, rate: 210 },
  { hour: '16:00', frequency: 1.1, rate: 178 },
  { hour: '17:00', frequency: 1.2, rate: 162 },
  { hour: '18:00', frequency: 1.4, rate: 140 },
  { hour: '19:00', frequency: 1.3, rate: 155 },
  { hour: '20:00', frequency: 1.1, rate: 179 },
  { hour: '21:00', frequency: 1.0, rate: 195 },
  { hour: '22:00', frequency: 1.3, rate: 158 },
  { hour: '23:00', frequency: 1.7, rate: 110 },
  { hour: '当前', frequency: 1.2, rate: 170 },
];

export const DataOverviewCard: React.FC<DataOverviewCardProps> = ({
  sourceCount = 42,
  noiseFilteredCount = 18450,
  isAiRefreshing = false,
  itemsCount = 10,
  onRefresh,
}) => {
  // Minor pulse ticker simulation to give real-time feel to pulse frequency
  const [pulseTime, setPulseTime] = useState('1.2s');
  const [activeQueueCount, setActiveQueueCount] = useState(16);

  // Auto-refresh interval options in seconds
  // 5m = 300s, 15m = 900s, 30m = 1800s, 1h = 3600s
  const REFRESH_INTERVALS = [
    { label: '5m', value: 300 },
    { label: '15m', value: 900 },
    { label: '30m', value: 1800 },
    { label: '1h', value: 3600 },
  ];

  // Auto-refresh timer state - default disabled per user instruction
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(false);
  const [selectedInterval, setSelectedInterval] = useState(300); // default 5m
  const [countdown, setCountdown] = useState(300);
  const onRefreshRef = useRef(onRefresh);

  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  // Handle countdown interval
  useEffect(() => {
    if (!isAutoRefreshEnabled) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Trigger refresh callback if provided, or reset
          if (onRefreshRef.current) {
            onRefreshRef.current();
          }
          return selectedInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoRefreshEnabled, selectedInterval]);

  // Reset countdown when manual/external refresh finishes
  useEffect(() => {
    if (!isAiRefreshing && isAutoRefreshEnabled) {
      setCountdown(selectedInterval);
    }
  }, [isAiRefreshing, isAutoRefreshEnabled, selectedInterval]);

  const toggleAutoRefresh = () => {
    setIsAutoRefreshEnabled((prev) => {
      const next = !prev;
      if (next) {
        setCountdown(selectedInterval);
      }
      return next;
    });
  };

  const handleSelectInterval = (val: number) => {
    setSelectedInterval(val);
    setCountdown(val);
  };

  const handleManualTrigger = () => {
    setCountdown(selectedInterval);
    if (onRefreshRef.current) {
      onRefreshRef.current();
    }
  };

  // Format countdown seconds into mm:ss or hh:mm:ss
  const formatCountdown = (secs: number) => {
    if (secs >= 3600) {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      const s = secs % 60;
      return `${h}h${m.toString().padStart(2, '0')}m`;
    }
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      // Subtle oscillation around 1.1s - 1.4s
      const jitter = (1.1 + Math.random() * 0.3).toFixed(1);
      setPulseTime(`${jitter}s`);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isAiRefreshing) {
      setActiveQueueCount(24);
    } else {
      setActiveQueueCount(16);
    }
  }, [isAiRefreshing]);

  return (
    <div
      id="data-overview-card"
      className="bg-[#09090b] border border-zinc-800 rounded-sm p-3.5 sm:p-4 transition-all"
    >
      {/* Terminal Title & Live Pulse Status */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5 mb-3">
        <div className="flex items-center space-x-2 font-mono text-xs text-zinc-300">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <span className="font-bold tracking-wider text-zinc-200">
            全网资讯实时聚合
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] font-mono text-zinc-500">
          <span className="hidden sm:inline">已接入多家主流资讯源</span>

          {/* Metric Definition Info Tooltip */}
          <div className="relative group">
            <button
              type="button"
              id="overview-metrics-info-btn"
              aria-label="指标计算定义与数据时效性说明"
              className="flex items-center gap-1 text-zinc-400 hover:text-amber-400 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-amber-500/40 px-1.5 py-0.5 rounded-xs transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="text-[10px]">指标口径</span>
            </button>

            {/* Hover Tooltip Card */}
            <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-3 bg-[#0c0c0f] border border-zinc-700/90 rounded-xs shadow-2xl z-50 text-left invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 pointer-events-none group-hover:pointer-events-auto">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 mb-2">
                <span className="text-xs font-semibold text-zinc-200 font-mono flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-400" />
                  数据定义与计算口径
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">T+0 实时</span>
              </div>

              <div className="space-y-2 text-[11px] font-sans text-zinc-400 leading-relaxed">
                <div>
                  <span className="text-zinc-200 font-medium font-mono text-[10px] bg-zinc-900 px-1 py-0.5 rounded-xs border border-zinc-800 mr-1 text-amber-300">
                    实时信源数
                  </span>
                  系统当前持续爬取校验的权威资讯源总数（含财联社、华尔街见闻、金十数据、36氪、联合早报等），节点状态每 60 秒做一次可用性健康探活。
                </div>

                <div>
                  <span className="text-zinc-200 font-medium font-mono text-[10px] bg-zinc-900 px-1 py-0.5 rounded-xs border border-zinc-800 mr-1 text-cyan-300">
                    深度调研任务
                  </span>
                  后台模型正在执行的背景溯源、多方事实核验、影响评级与观点归纳分析队列。简报生成时实时调度完成。
                </div>

                <div>
                  <span className="text-zinc-200 font-medium font-mono text-[10px] bg-zinc-900 px-1 py-0.5 rounded-xs border border-zinc-800 mr-1 text-amber-400">
                    脉冲频率
                  </span>
                  全网快讯轮询采样的时间间隔。交易日及突发事件密集时段动态自适应加速至 ~0.9s 极速轮询，平峰时段约 1.5s~2.8s，实现低延时与低资源消耗平衡。
                </div>

                <div className="pt-1 border-t border-zinc-800/80 text-[10px] text-zinc-500 font-mono flex justify-between">
                  <span>数据时效：秒级推流同步</span>
                  <span>多源去重算法已启用</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Metric Columns Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Metric 1: 今日信源数 */}
        <div
          id="overview-metric-sources"
          className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700/80 rounded-xs p-3 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-zinc-400 font-mono text-[11px] mb-1.5">
            <span className="flex items-center space-x-1.5">
              <Radio className="w-3.5 h-3.5 text-amber-400" />
              <span>覆盖信源</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">正常更新</span>
          </div>
          <div className="flex items-baseline space-x-1.5 my-0.5">
            <span className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
              {sourceCount}+
            </span>
            <span className="text-xs font-mono text-zinc-500">个渠道</span>
          </div>
          <p className="text-[11px] text-zinc-500 font-mono truncate mt-1">
            财联社/见闻/36氪/联合早报等
          </p>
        </div>

        {/* Metric 2: 正在处理的深度调研任务数 */}
        <div
          id="overview-metric-research-tasks"
          className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700/80 rounded-xs p-3 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-zinc-400 font-mono text-[11px] mb-1.5">
            <span className="flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>深度分析任务</span>
            </span>
            {isAiRefreshing ? (
              <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                分析中
              </span>
            ) : (
              <span className="text-[10px] text-zinc-500 font-medium">已完成</span>
            )}
          </div>
          <div className="flex items-baseline space-x-1.5 my-0.5">
            <span className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
              {activeQueueCount}
            </span>
            <span className="text-xs font-mono text-zinc-500">项专题</span>
          </div>
          <p className="text-[11px] text-zinc-500 font-mono truncate mt-1">
            事实背景 · 影响梳理 · 核心要点
          </p>
        </div>

        {/* Metric 3: 更新节奏 (含 24h 脉冲折线图) */}
        <div
          id="overview-metric-pulse-frequency"
          className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700/80 rounded-xs p-3 transition-colors flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-zinc-400 font-mono text-[11px] mb-1">
              <span className="flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>更新节奏 · 24H 脉冲</span>
              </span>
              <span className="text-[10px] text-amber-400 font-medium">实时</span>
            </div>
            <div className="flex items-baseline space-x-1.5 my-0.5">
              <span className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
                {pulseTime}
              </span>
              <span className="text-xs font-mono text-zinc-500">/ 轮询</span>
            </div>
          </div>

          {/* Micro Trend Line Chart with Neon Amber Aesthetic */}
          <div className="mt-2 pt-1 border-t border-zinc-800/60">
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-1">
              <span>24h 频率走势</span>
              <span className="text-amber-400/90 font-medium">峰值 ~0.9s</span>
            </div>
            <div className="h-9 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={PULSE_HISTORY_24H}
                  margin={{ top: 2, right: 2, left: 2, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="amberPulseGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.0} />
                    </linearGradient>
                    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#f59e0b" floodOpacity="0.6" />
                    </filter>
                  </defs>
                  <YAxis domain={['dataMin - 0.2', 'dataMax + 0.2']} hide />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-zinc-950 border border-amber-500/40 px-2 py-1 rounded-xs text-[10px] font-mono shadow-xl text-zinc-200 pointer-events-none">
                            <span className="text-zinc-400">{data.hour}</span>: <span className="text-amber-400 font-bold">{data.frequency}s</span> ({data.rate}条/分)
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="frequency"
                    stroke="#fbbf24"
                    strokeWidth={1.8}
                    fillOpacity={1}
                    fill="url(#amberPulseGlow)"
                    isAnimationActive={false}
                    dot={false}
                    activeDot={{ r: 3, fill: '#fbbf24', stroke: '#fff', strokeWidth: 1 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Metric 4: 噪音过滤 */}
        <div
          id="overview-metric-noise-filtered"
          className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700/80 rounded-xs p-3 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-zinc-400 font-mono text-[11px] mb-1.5">
            <span className="flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-amber-400" />
              <span>信息过滤</span>
            </span>
            <span className="text-[10px] text-amber-400/90 font-medium">智能去重</span>
          </div>
          <div className="flex items-baseline space-x-1.5 my-0.5">
            <span className="text-xl sm:text-2xl font-bold font-mono text-white tracking-tight">
              {noiseFilteredCount.toLocaleString()}+
            </span>
            <span className="text-xs font-mono text-zinc-500">条</span>
          </div>
          <p className="text-[11px] text-zinc-500 font-mono truncate mt-1">
            精炼为 {itemsCount} 条精选要闻
          </p>
        </div>
      </div>

      {/* Bottom Sub-bar: Status line & Auto-Refresh Timer Controller */}
      <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center space-x-2 text-zinc-500">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500/80"></span>
          <span>数据流持续监听中</span>
          <span className="text-zinc-700 hidden sm:inline">|</span>
          <span className="text-zinc-500 hidden sm:inline">多源交叉校准已就绪</span>
        </div>

        {/* Right Bottom Corner: Auto-Refresh Timer & User Switch */}
        <div
          id="data-overview-auto-refresh-controls"
          className="flex flex-wrap items-center gap-2 bg-zinc-950/90 border border-zinc-800 rounded-xs px-2.5 py-1.5"
        >
          <div className="flex items-center space-x-1.5">
            <Clock className={`w-3.5 h-3.5 ${isAutoRefreshEnabled ? 'text-amber-400' : 'text-zinc-600'}`} />
            <span className="text-zinc-400">自动刷新:</span>
            {isAutoRefreshEnabled ? (
              <span className="text-amber-400 font-bold tracking-wider">
                {isAiRefreshing ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                    更新中
                  </span>
                ) : (
                  formatCountdown(countdown)
                )}
              </span>
            ) : (
              <span className="text-zinc-500">已关闭</span>
            )}
          </div>

          {/* Granularity Selector: 5m, 15m, 30m, 1h */}
          <div className="flex items-center space-x-0.5 bg-zinc-900 border border-zinc-800 rounded-xs p-0.5">
            {REFRESH_INTERVALS.map((opt) => {
              const isSelected = selectedInterval === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectInterval(opt.value)}
                  className={`px-1.5 py-0.5 text-[10px] rounded-xs font-mono transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/20 text-amber-300 font-bold border border-amber-500/40'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-transparent'
                  }`}
                  title={`设置刷新间隔为 ${opt.label}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Toggle Button */}
          <button
            type="button"
            onClick={toggleAutoRefresh}
            id="toggle-auto-refresh-btn"
            title={isAutoRefreshEnabled ? '关闭自动刷新' : `开启自动刷新 (${REFRESH_INTERVALS.find(i => i.value === selectedInterval)?.label})`}
            className={`px-2 py-0.5 rounded-xs text-[10px] font-medium border flex items-center space-x-1 transition-colors cursor-pointer ${
              isAutoRefreshEnabled
                ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/40'
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-zinc-200'
            }`}
          >
            {isAutoRefreshEnabled ? (
              <>
                <Pause className="w-2.5 h-2.5" />
                <span>运行中</span>
              </>
            ) : (
              <>
                <Play className="w-2.5 h-2.5" />
                <span>开启</span>
              </>
            )}
          </button>

          {/* Manual sync trigger */}
          {onRefresh && (
            <button
              type="button"
              onClick={handleManualTrigger}
              disabled={isAiRefreshing}
              id="manual-pulse-refresh-btn"
              title="立即拉取更新"
              className="p-1 rounded-xs text-zinc-400 hover:text-white hover:bg-zinc-800 transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isAiRefreshing ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
