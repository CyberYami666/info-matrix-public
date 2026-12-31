import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Sparkles,
  Sliders,
  Send,
  Check,
  Plus,
  X,
  Bot,
  Activity,
  History,
  RotateCcw,
  Trash2,
  Clock,
  Search,
  ArrowRight,
  CornerDownLeft
} from 'lucide-react';

interface DiyStudioProps {
  onTriggerGenerateWithKeywords: (keywords: string) => void;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  keywords: string[];
  timestamp: number;
  briefingName?: string;
}

const STORAGE_KEY = 'diy_studio_search_history';

const getInitialHistory = (): SearchHistoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to parse search history from localStorage:', err);
  }

  // Pre-seed with realistic high-interest topics on first load
  return [
    {
      id: 'hist-seed-1',
      query: '具身智能, 全固态电池',
      keywords: ['具身智能', '全固态电池', '机器人量产'],
      timestamp: Date.now() - 1000 * 60 * 18,
      briefingName: '硬科技前沿追踪',
    },
    {
      id: 'hist-seed-2',
      query: '美联储降息, 离岸流动性',
      keywords: ['美联储降息', '离岸流动性', '全球央行决议'],
      timestamp: Date.now() - 1000 * 60 * 125,
      briefingName: '全球宏观资本晨报',
    },
    {
      id: 'hist-seed-3',
      query: '存算一体芯片, 端侧AI大模型',
      keywords: ['存算一体芯片', '端侧AI大模型', '开源权重生态'],
      timestamp: Date.now() - 1000 * 60 * 60 * 22,
      briefingName: '半导体与算力专题',
    },
  ];
};

interface SourceOption {
  id: string;
  name: string;
  category: 'realtime' | 'hottest' | 'academic';
  tag: string;
  isNewsNow?: boolean;
}

export const DiyStudio: React.FC<DiyStudioProps> = ({ onTriggerGenerateWithKeywords }) => {
  const [briefingName, setBriefingName] = useState('我的AI与硬科技晨报');
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>([
    '具身智能',
    '全固态电池',
    '存算一体芯片',
    '开源大模型',
    '美联储降息'
  ]);

  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(getInitialHistory);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedSources, setSelectedSources] = useState<string[]>([
    '财联社 7x24 电报',
    '华尔街见闻 快讯',
    '36氪 24h 快讯',
    'GitHub Trending',
    '联合早报 国际时事'
  ]);

  const [sourceFilter, setSourceFilter] = useState<'all' | 'realtime' | 'hottest' | 'academic'>('realtime');

  const availableSources: SourceOption[] = [
    // NewsNow /c/realtime 实时快讯
    { id: 'cls', name: '财联社 7x24 电报', category: 'realtime', tag: 'A股/宏观快讯', isNewsNow: true },
    { id: 'wallstreetcn', name: '华尔街见闻 快讯', category: 'realtime', tag: '全球宏观/央行', isNewsNow: true },
    { id: 'jin10', name: '金十数据 全球财经', category: 'realtime', tag: '外汇/利率决议', isNewsNow: true },
    { id: '36kr', name: '36氪 24h 快讯', category: 'realtime', tag: '创投/大厂商业', isNewsNow: true },
    { id: 'zaobao', name: '联合早报 国际时事', category: 'realtime', tag: '亚太/地缘格局', isNewsNow: true },
    { id: 'gelonghui', name: '格隆汇 市场事件', category: 'realtime', tag: '港美股异动', isNewsNow: true },
    { id: 'ithome', name: 'IT之家 前沿数码', category: 'realtime', tag: '硬件/操作系统', isNewsNow: true },
    { id: 'mktnews', name: 'MKTNews 突发异动', category: 'realtime', tag: '跨资产脉冲', isNewsNow: true },
    
    // 全网热榜探针
    { id: 'github', name: 'GitHub Trending', category: 'hottest', tag: '全球开源代码', isNewsNow: false },
    { id: 'zhihu', name: '知乎全站热榜', category: 'hottest', tag: '深度问答与讨论', isNewsNow: false },
    { id: 'weibo', name: '微博实时热搜', category: 'hottest', tag: '大众热点与舆情', isNewsNow: false },
    { id: 'thepaper', name: '澎湃新闻热榜', category: 'hottest', tag: '严肃政经调查', isNewsNow: false },
    
    // 全球学术与专业智库
    { id: 'arxiv', name: 'arXiv 顶会论文', category: 'academic', tag: 'AI/计算前沿', isNewsNow: false },
    { id: 'hackernews', name: 'Hacker News', category: 'academic', tag: '全球极客文化', isNewsNow: false },
    { id: 'reuters', name: '彭博/路透宏观', category: 'academic', tag: '全球深度经研', isNewsNow: false }
  ];

  const filteredSources = availableSources.filter(s => {
    if (sourceFilter === 'all') return true;
    return s.category === sourceFilter;
  });

  const [pushTime, setPushTime] = useState('08:00');
  const [email, setEmail] = useState('user@example.com');
  const [wechatWebhook, setWechatWebhook] = useState('https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=demo-token');
  const [feishuWebhook, setFeishuWebhook] = useState('');
  const [activeChannel, setActiveChannel] = useState<'email' | 'wechat' | 'feishu'>('wechat');

  const [testSent, setTestSent] = useState(false);

  // Helper to format relative time
  const formatRelativeTime = (timestamp: number): string => {
    const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return '刚刚';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}分钟前`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}小时前`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}天前`;
    return new Date(timestamp).toLocaleDateString();
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Record a search/run event and persist to localStorage
  const recordSearchHistory = (queryStr: string, kwList: string[], name?: string) => {
    const cleanQuery = queryStr.trim() || kwList.join(', ');
    if (!cleanQuery) return;

    const cleanKws = kwList.length > 0 ? kwList : cleanQuery.split(/[,，\s]+/).map(s => s.trim()).filter(Boolean);

    setSearchHistory(prev => {
      // Deduplicate case-insensitively
      const remaining = prev.filter(
        item => item.query.toLowerCase().trim() !== cleanQuery.toLowerCase().trim()
      );
      const newItem: SearchHistoryItem = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        query: cleanQuery,
        keywords: cleanKws,
        timestamp: Date.now(),
        briefingName: name || briefingName,
      };
      const updated = [newItem, ...remaining].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to save search history to localStorage:', err);
      }
      return updated;
    });
  };

  // Re-run search/generation from history item
  const handleRerunHistory = (item: SearchHistoryItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setKeywords(item.keywords);
    if (item.briefingName) {
      setBriefingName(item.briefingName);
    }
    recordSearchHistory(item.query, item.keywords, item.briefingName);
    showToast(`正在重新运行: ${item.query}`);
    onTriggerGenerateWithKeywords(item.keywords.join(','));
  };

  // Apply history keywords to current editor without jumping
  const handleApplyHistoryKeywords = (item: SearchHistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const merged = Array.from(new Set([...keywords, ...item.keywords]));
    setKeywords(merged);
    showToast(`已将「${item.query}」载入当前词库`);
  };

  // Delete single history item
  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to update search history in localStorage:', err);
      }
      return updated;
    });
  };

  // Clear all history
  const handleClearAllHistory = () => {
    setSearchHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
      showToast('已清空所有搜索历史');
    } catch (err) {
      console.warn('Failed to clear search history:', err);
    }
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  // Search and immediately trigger generation
  const handleSearchAndRun = () => {
    if (keywordInput.trim()) {
      const newKw = keywordInput.trim();
      const updatedKws = keywords.includes(newKw) ? keywords : [...keywords, newKw];
      setKeywords(updatedKws);
      setKeywordInput('');
      recordSearchHistory(newKw, updatedKws, briefingName);
      onTriggerGenerateWithKeywords(updatedKws.join(','));
    } else if (keywords.length > 0) {
      recordSearchHistory(keywords.join(', '), keywords, briefingName);
      onTriggerGenerateWithKeywords(keywords.join(','));
    }
  };

  const [isInputFocused, setIsInputFocused] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Compute autocomplete suggestions from recent search history
  const autocompleteSuggestions = useMemo(() => {
    const query = keywordInput.trim().toLowerCase();
    if (!query) return [];

    const list: Array<{
      id: string;
      keyword: string;
      matchedFrom: string;
      timestamp: number;
      historyItem: SearchHistoryItem;
    }> = [];

    const seen = new Set<string>();

    for (const item of searchHistory) {
      // 1. Check individual keywords in this record
      for (const kw of item.keywords) {
        const kwLower = kw.toLowerCase();
        if (kwLower.includes(query) && !seen.has(kwLower)) {
          seen.add(kwLower);
          list.push({
            id: `sug-kw-${item.id}-${kw}`,
            keyword: kw,
            matchedFrom: item.query,
            timestamp: item.timestamp,
            historyItem: item,
          });
        }
      }

      // 2. Check full query
      const itemQueryLower = item.query.toLowerCase();
      if (itemQueryLower.includes(query) && !seen.has(itemQueryLower)) {
        seen.add(itemQueryLower);
        list.push({
          id: `sug-q-${item.id}`,
          keyword: item.query,
          matchedFrom: item.query,
          timestamp: item.timestamp,
          historyItem: item,
        });
      }

      if (list.length >= 6) break;
    }

    return list;
  }, [keywordInput, searchHistory]);

  const showSuggestionsDropdown = isInputFocused && keywordInput.trim().length > 0 && autocompleteSuggestions.length > 0;

  useEffect(() => {
    setSelectedSuggestionIndex(-1);
  }, [autocompleteSuggestions]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsInputFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePickSuggestion = (sug: typeof autocompleteSuggestions[0]) => {
    setKeywordInput(sug.keyword);
    setIsInputFocused(false);
    inputRef.current?.focus();
  };

  const handleAddSuggestionToMatrix = (sug: typeof autocompleteSuggestions[0], e: React.MouseEvent) => {
    e.stopPropagation();
    if (!keywords.includes(sug.keyword)) {
      setKeywords([...keywords, sug.keyword]);
    }
    setKeywordInput('');
    setIsInputFocused(false);
    showToast(`已添加「${sug.keyword}」至关注矩阵`);
  };

  const handleRunSuggestionNow = (sug: typeof autocompleteSuggestions[0], e: React.MouseEvent) => {
    e.stopPropagation();
    setIsInputFocused(false);
    handleRerunHistory(sug.historyItem);
  };

  const renderHighlightedText = (text: string, highlight: string) => {
    const trimmedHighlight = highlight.trim();
    if (!trimmedHighlight) return <span>{text}</span>;
    const index = text.toLowerCase().indexOf(trimmedHighlight.toLowerCase());
    if (index === -1) return <span>{text}</span>;
    const before = text.slice(0, index);
    const match = text.slice(index, index + trimmedHighlight.length);
    const after = text.slice(index + trimmedHighlight.length);
    return (
      <span>
        {before}
        <span className="text-amber-400 font-bold bg-amber-400/15 px-0.5 rounded-xs">{match}</span>
        {after}
      </span>
    );
  };

  const handleRemoveKeyword = (tag: string) => {
    setKeywords(keywords.filter(k => k !== tag));
  };

  const handleToggleSource = (src: string) => {
    if (selectedSources.includes(src)) {
      setSelectedSources(selectedSources.filter(s => s !== src));
    } else {
      setSelectedSources([...selectedSources, src]);
    }
  };

  const handleTestPush = () => {
    setTestSent(true);
    setTimeout(() => {
      setTestSent(false);
    }, 4000);
  };

  return (
    <section className="py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <Sliders className="w-3 h-3" />
                <span>INTELLIGENCE WORKSHOP // CUSTOM INGESTION</span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
              个性化简报定制工坊 (DIY Studio)
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl font-sans leading-relaxed">
              打破信息茧房，自主调配底层雷达信息源。深度融合参考 NewsNow 实时快讯池与全网热榜探针，定制属于您的企业微信、飞书或邮件专属情报推送流。
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-zinc-400 bg-zinc-950 px-3 py-1.5 rounded-sm border border-zinc-800 shrink-0">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>已选信源: <strong className="text-amber-400">{selectedSources.length}</strong> / {availableSources.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Config Form (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Step 1: Briefing Identity & Keywords */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 shadow-md">
            <div className="flex items-center space-x-2 text-zinc-200 font-bold text-sm mb-4 font-display">
              <span className="w-5 h-5 rounded-xs bg-zinc-800 text-amber-400 flex items-center justify-center text-xs font-mono">
                01
              </span>
              <span>简报名称与核心追踪词库</span>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[11px]">简报名称</label>
                <input
                  type="text"
                  value={briefingName}
                  onChange={e => setBriefingName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3.5 py-2 text-zinc-200 focus:outline-none focus:border-amber-500 transition font-sans text-sm"
                  placeholder="例如：我的产业投资晨报"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[11px]">关注关键词矩阵 (输入后回车添加)</label>
                <div className="flex gap-2">
                  <div ref={searchContainerRef} className="relative flex-1">
                    <input
                      ref={inputRef}
                      type="text"
                      value={keywordInput}
                      onChange={e => {
                        setKeywordInput(e.target.value);
                        if (!isInputFocused) setIsInputFocused(true);
                      }}
                      onFocus={() => setIsInputFocused(true)}
                      onKeyDown={e => {
                        if (showSuggestionsDropdown && autocompleteSuggestions.length > 0) {
                          if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            setSelectedSuggestionIndex(prev =>
                              prev < autocompleteSuggestions.length - 1 ? prev + 1 : 0
                            );
                            return;
                          }
                          if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            setSelectedSuggestionIndex(prev =>
                              prev > 0 ? prev - 1 : autocompleteSuggestions.length - 1
                            );
                            return;
                          }
                          if (e.key === 'Escape') {
                            setIsInputFocused(false);
                            return;
                          }
                        }

                        if (e.key === 'Enter') {
                          if (
                            showSuggestionsDropdown &&
                            selectedSuggestionIndex >= 0 &&
                            selectedSuggestionIndex < autocompleteSuggestions.length
                          ) {
                            e.preventDefault();
                            handlePickSuggestion(autocompleteSuggestions[selectedSuggestionIndex]);
                            return;
                          }
                          handleAddKeyword();
                        }
                      }}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xs pl-8 pr-3 py-2 text-zinc-200 focus:outline-none focus:border-amber-500 transition font-sans text-sm"
                      placeholder="输入关注关键词，如：具身智能、量子时钟、降息预期..."
                    />
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-3 pointer-events-none" />

                    {/* Autocomplete / Suggestions List from Recent Search History */}
                    {showSuggestionsDropdown && (
                      <div
                        className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-[#09090b] border border-zinc-700/90 rounded-xs shadow-2xl overflow-hidden font-mono divide-y divide-zinc-800/80 animate-fadeIn"
                        onMouseDown={e => e.preventDefault()}
                      >
                        <div className="px-3 py-1.5 bg-zinc-950/95 flex items-center justify-between text-[10px] text-zinc-400">
                          <span className="flex items-center gap-1.5 font-medium">
                            <History className="w-3 h-3 text-amber-400" />
                            <span>历史匹配建议 ({autocompleteSuggestions.length})</span>
                          </span>
                          <span className="text-zinc-500 text-[9px]">↑↓ 切换 · 回车填入</span>
                        </div>

                        <div className="max-h-60 overflow-y-auto">
                          {autocompleteSuggestions.map((sug, idx) => {
                            const isSelected = idx === selectedSuggestionIndex;
                            return (
                              <div
                                key={sug.id}
                                onClick={() => handlePickSuggestion(sug)}
                                onMouseEnter={() => setSelectedSuggestionIndex(idx)}
                                className={`group flex items-center justify-between px-3 py-2 cursor-pointer transition-colors ${
                                  isSelected ? 'bg-zinc-800/90 text-amber-300' : 'hover:bg-zinc-900/90 text-zinc-200'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0 pr-2">
                                  <History
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSelected ? 'text-amber-400' : 'text-zinc-500 group-hover:text-amber-400'
                                    }`}
                                  />
                                  <span className="truncate font-sans font-medium text-xs text-zinc-200 group-hover:text-white">
                                    {renderHighlightedText(sug.keyword, keywordInput)}
                                  </span>
                                  <span className="text-[10px] text-zinc-500 font-mono shrink-0">
                                    {formatRelativeTime(sug.timestamp)}
                                  </span>
                                </div>

                                <div className="flex items-center space-x-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => handleAddSuggestionToMatrix(sug, e)}
                                    className="px-2 py-0.5 rounded-xs text-[10px] font-mono bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-emerald-300 border border-zinc-700/60 flex items-center gap-1 transition"
                                    title="直接加入当前关注矩阵"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                    <span>加入矩阵</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => handleRunSuggestionNow(sug, e)}
                                    className="px-2 py-0.5 rounded-xs text-[10px] font-mono bg-amber-400/10 hover:bg-amber-400 hover:text-black text-amber-400 border border-amber-500/30 flex items-center gap-1 transition"
                                    title="立即以此关键词重新生成简报"
                                  >
                                    <Sparkles className="w-2.5 h-2.5" />
                                    <span>运行</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleAddKeyword}
                    className="px-3.5 py-2 rounded-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-bold font-mono flex items-center gap-1 transition shrink-0"
                    title="添加至当前关注矩阵"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>添加</span>
                  </button>
                  <button
                    onClick={handleSearchAndRun}
                    className="px-3.5 py-2 rounded-xs bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold font-mono flex items-center gap-1.5 transition shrink-0 shadow-sm"
                    title="立即以此关键词搜索并生成简报"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>搜索并运行</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {keywords.map(kw => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs text-xs font-mono bg-zinc-900 text-zinc-200 border border-zinc-800 hover:border-zinc-700 transition"
                    >
                      <span className="text-amber-400">#</span>
                      <span>{kw}</span>
                      <button onClick={() => handleRemoveKeyword(kw)} className="text-zinc-500 hover:text-rose-400">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Search History Section */}
                <div className="pt-4 border-t border-zinc-800/80 mt-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center space-x-1.5 text-zinc-300 font-mono text-[11px]">
                      <History className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-bold tracking-wider">最近搜索与运行历史</span>
                      <span className="text-zinc-500 text-[10px]">
                        ({searchHistory.length})
                      </span>
                    </div>
                    {searchHistory.length > 0 && (
                      <button
                        onClick={handleClearAllHistory}
                        className="text-[10px] font-mono text-zinc-500 hover:text-rose-400 flex items-center space-x-1 transition"
                        title="清空所有本地搜索历史"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>清空历史</span>
                      </button>
                    )}
                  </div>

                  {searchHistory.length === 0 ? (
                    <div className="p-3 text-center bg-zinc-950/60 border border-zinc-800/60 rounded-xs text-[11px] font-mono text-zinc-600">
                      暂无搜索历史记录。在上方搜索关键词或生成简报后，将自动持久化至本地存储。
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {searchHistory.map(item => (
                        <div
                          key={item.id}
                          className="group relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs text-xs font-mono bg-zinc-950 hover:bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-amber-500/50 transition shadow-xs"
                        >
                          <Clock className="w-3 h-3 text-zinc-500 group-hover:text-amber-400 shrink-0" />
                          <button
                            onClick={() => handleRerunHistory(item)}
                            className="text-left font-medium text-zinc-200 hover:text-amber-300 truncate max-w-[150px] sm:max-w-[210px] flex items-center gap-1 transition"
                            title={`点击重新运行: ${item.query}`}
                          >
                            <span>{item.query}</span>
                          </button>

                          <span className="text-[10px] text-zinc-500 font-mono pl-0.5 shrink-0">
                            {formatRelativeTime(item.timestamp)}
                          </span>

                          <div className="flex items-center space-x-1 pl-1.5 border-l border-zinc-800 text-zinc-500">
                            <button
                              onClick={(e) => handleRerunHistory(item, e)}
                              className="p-0.5 hover:text-amber-400 transition"
                              title="立即重新运行此关键词"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => handleApplyHistoryKeywords(item, e)}
                              className="p-0.5 hover:text-emerald-400 transition"
                              title="加入当前关注词库"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                              className="p-0.5 hover:text-rose-400 transition"
                              title="删除此条记录"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Source selection with NewsNow realtime references */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center space-x-2 text-zinc-200 font-bold text-sm font-display">
                <span className="w-5 h-5 rounded-xs bg-zinc-800 text-amber-400 flex items-center justify-center text-xs font-mono">
                  02
                </span>
                <span>勾选信息源池 (参考 NewsNow 规范接入)</span>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <button
                  onClick={() => setSourceFilter('realtime')}
                  className={`px-2 py-1 rounded-xs transition ${
                    sourceFilter === 'realtime'
                      ? 'bg-amber-400 text-black font-bold'
                      : 'text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800'
                  }`}
                >
                  NewsNow 快讯流 ({availableSources.filter(s => s.category === 'realtime').length})
                </button>
                <button
                  onClick={() => setSourceFilter('hottest')}
                  className={`px-2 py-1 rounded-xs transition ${
                    sourceFilter === 'hottest'
                      ? 'bg-amber-400 text-black font-bold'
                      : 'text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800'
                  }`}
                >
                  全网热榜
                </button>
                <button
                  onClick={() => setSourceFilter('academic')}
                  className={`px-2 py-1 rounded-xs transition ${
                    sourceFilter === 'academic'
                      ? 'bg-amber-400 text-black font-bold'
                      : 'text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800'
                  }`}
                >
                  智库学术
                </button>
                <button
                  onClick={() => setSourceFilter('all')}
                  className={`px-2 py-1 rounded-xs transition ${
                    sourceFilter === 'all'
                      ? 'bg-amber-400 text-black font-bold'
                      : 'text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800'
                  }`}
                >
                  全部 ({availableSources.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredSources.map(src => {
                const checked = selectedSources.includes(src.name);
                return (
                  <button
                    key={src.id}
                    onClick={() => handleToggleSource(src.name)}
                    className={`p-2.5 rounded-xs text-xs font-mono border text-left transition flex items-start justify-between ${
                      checked
                        ? 'bg-amber-400/10 border-amber-500/40 text-zinc-100 shadow-sm'
                        : 'bg-zinc-950/80 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold truncate">{src.name}</span>
                        {src.isNewsNow && (
                          <span className="text-[9px] px-1 py-0.2 rounded-xs bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-mono shrink-0">
                            NewsNow
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 block truncate mt-0.5">
                        {src.tag}
                      </span>
                    </div>
                    {checked ? (
                      <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <span className="w-4 h-4 rounded-xs border border-zinc-700 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Push Schedules & Channels */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 shadow-md">
            <div className="flex items-center space-x-2 text-zinc-200 font-bold text-sm mb-4 font-display">
              <span className="w-5 h-5 rounded-xs bg-zinc-800 text-amber-400 flex items-center justify-center text-xs font-mono">
                03
              </span>
              <span>推送时间与自动化触达渠道</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 font-mono text-xs">
              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[11px]">定时推送时间</label>
                <select
                  value={pushTime}
                  onChange={e => setPushTime(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3 py-2 text-zinc-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="07:30" className="bg-zinc-900">07:30 晨曦精选</option>
                  <option value="08:00" className="bg-zinc-900">08:00 上班通勤晨报</option>
                  <option value="08:30" className="bg-zinc-900">08:30 黄金晨读</option>
                  <option value="12:00" className="bg-zinc-900">12:00 午间资本快报</option>
                  <option value="20:30" className="bg-zinc-900">20:30 晚间复盘</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[11px]">推送频率</label>
                <select className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3 py-2 text-zinc-200 focus:outline-none focus:border-amber-500">
                  <option className="bg-zinc-900">工作日每天一次 (周一至周五)</option>
                  <option className="bg-zinc-900">每日推送 (包含周末)</option>
                  <option className="bg-zinc-900">早晚双播 (晨报 + 晚盘复盘)</option>
                </select>
              </div>
            </div>

            {/* Channels tab selector */}
            <div className="space-y-3 font-mono text-xs">
              <div className="flex border-b border-zinc-800">
                <button
                  onClick={() => setActiveChannel('wechat')}
                  className={`px-3 py-2 text-xs font-bold border-b-2 transition ${
                    activeChannel === 'wechat'
                      ? 'border-emerald-400 text-emerald-400'
                      : 'border-transparent text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  企业微信 Webhook
                </button>
                <button
                  onClick={() => setActiveChannel('feishu')}
                  className={`px-3 py-2 text-xs font-bold border-b-2 transition ${
                    activeChannel === 'feishu'
                      ? 'border-sky-400 text-sky-400'
                      : 'border-transparent text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  飞书机器人 Webhook
                </button>
                <button
                  onClick={() => setActiveChannel('email')}
                  className={`px-3 py-2 text-xs font-bold border-b-2 transition ${
                    activeChannel === 'email'
                      ? 'border-amber-400 text-amber-400'
                      : 'border-transparent text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  HTML 邮件直送
                </button>
              </div>

              {activeChannel === 'wechat' && (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">企业微信群机器人 Webhook 地址</label>
                  <input
                    type="text"
                    value={wechatWebhook}
                    onChange={e => setWechatWebhook(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3 py-2 text-xs text-zinc-300 font-mono"
                    placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=..."
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    系统定时推送按 Markdown 排版的简报报文至对应群组，支持一键点击展开详情。
                  </p>
                </div>
              )}

              {activeChannel === 'feishu' && (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">飞书群自定义机器人 Webhook 地址</label>
                  <input
                    type="text"
                    value={feishuWebhook}
                    onChange={e => setFeishuWebhook(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3 py-2 text-xs text-zinc-300 font-mono"
                    placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    支持飞书交互式彩色富文本卡片排版，带要闻标签与一键跳转链接。
                  </p>
                </div>
              )}

              {activeChannel === 'email' && (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">接收订阅邮箱</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xs px-3 py-2 text-xs text-zinc-300"
                    placeholder="name@company.com"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    排版典雅的高清 HTML 邮件晨报，完美适配手机端与电脑端主流客户端。
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Live Push Preview Card (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#09090b] border border-amber-500/40 rounded-sm p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">推送报文效果实时模拟</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-xs bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                TELEMETRY READY
              </span>
            </div>

            {/* Simulated Message Card */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xs p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center space-x-2 border-b border-zinc-800/80 pb-2.5">
                <div className="w-6 h-6 rounded-xs bg-amber-400 flex items-center justify-center text-black font-bold">
                  ⚡
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-200">{briefingName || '定制晨报'}</div>
                  <div className="text-[10px] text-zinc-500">{pushTime} 定时调度 · 涵盖 {selectedSources.length} 组雷达信源</div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="text-[11px] text-zinc-400 font-mono">
                  追踪词云：{keywords.map(k => `#${k}`).join(' ')}
                </div>
                <div className="text-zinc-300 bg-zinc-900/90 p-2.5 rounded-xs leading-relaxed text-[11px] font-sans border border-zinc-800">
                  💡 <strong className="text-amber-400 font-mono">研判导语：</strong> 
                  基于 NewsNow 实时电报流与全球热搜矩阵，为您精选以下高信噪比事件。
                </div>

                <div className="space-y-1.5 pt-1 font-sans text-xs">
                  <div className="text-zinc-200">
                    <span className="text-amber-400 font-mono font-bold">[财联社] </span>
                    央行开展流动性对冲，科技创新专项再贷款规模加码。
                  </div>
                  <div className="text-zinc-200">
                    <span className="text-amber-400 font-mono font-bold">[华尔街见闻] </span>
                    美联储降息预期升温，新兴市场与核心算力资产受资金追捧。
                  </div>
                  <div className="text-zinc-200">
                    <span className="text-amber-400 font-mono font-bold">[36氪快讯] </span>
                    存算一体芯片独角兽获数亿美元融资，加速端侧商业化。
                  </div>
                </div>

                <div className="pt-2.5 text-[10px] text-zinc-500 border-t border-zinc-800/80 flex items-center justify-between font-mono">
                  <span className="truncate pr-2">信源池: {selectedSources.slice(0, 3).join(' / ')}...</span>
                  <span className="text-amber-400 shrink-0">点击查看长报 &gt;</span>
                </div>
              </div>
            </div>

            {/* Test action buttons */}
            <div className="mt-5 space-y-2 font-mono text-xs">
              <button
                onClick={handleTestPush}
                className="w-full py-2.5 rounded-xs text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center justify-center space-x-2 shadow-md transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>模拟触发推送当前报文</span>
              </button>

              <button
                onClick={() => {
                  if (keywords.length > 0) {
                    recordSearchHistory(keywords.join(', '), keywords, briefingName);
                    onTriggerGenerateWithKeywords(keywords.join(','));
                  }
                }}
                className="w-full py-2 rounded-xs text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 flex items-center justify-center space-x-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>以当前词库立即生成 AI 简报</span>
              </button>
            </div>

            {testSent && (
              <div className="mt-3 p-2.5 rounded-xs bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center space-x-2 font-mono animate-fadeIn">
                <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>测试报文已成功构建并模拟派发至配置的 Webhook/邮箱！</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Action Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xs bg-[#09090b] border border-amber-500/60 shadow-2xl text-xs font-mono text-zinc-100 flex items-center space-x-2.5 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </section>
  );
};
