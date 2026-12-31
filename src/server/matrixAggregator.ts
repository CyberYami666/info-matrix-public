import { MatrixItem, MatrixSection, MatrixResponse } from '../types/briefing';
import {
  fetchNewsNowSourceData,
  NewsNowItem,
} from './newsnowService';
import {
  fetchReal36KrNews,
  fetchRealMarketWatchNews,
  fetchRealHackerNews,
  fetchRealGitHubTrending,
  fetchRealCryptoQuotes,
  fetchRealStockQuotes,
  RealNewsItem,
} from './realDataService';

// =========================================================================
// 1. IN-MEMORY CACHE INFRASTRUCTURE
// =========================================================================
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  totalItems: number;
  dedupRemoved: number;
}

const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes TTL to save upstream calls
let matrixCache: CacheEntry<MatrixSection[]> | null = null;
let inflightPromise: Promise<MatrixResponse> | null = null;

// =========================================================================
// 2. TEXT NORMALIZATION & SMART DEDUPLICATION ENGINE
// =========================================================================

/**
 * Normalizes title text by stripping common news prefixes, brackets,
 * quotes, symbols, and extra whitespace for similarity matching.
 */
function normalizeTitleForComparison(raw: string): string {
  if (!raw) return '';
  let text = raw.trim().toLowerCase();

  // Strip common agency/channel prefixes
  text = text.replace(/^【[^】]+】\s*/g, '');
  text = text.replace(/^\[[^\]]+\]\s*/g, '');
  text = text.replace(/^(快讯|突发|独家|简讯|速报|重磅|头条|电报)[：:\s\-—_]+/g, '');
  text = text.replace(/\s*[（(][^）)]+[）)]$/g, '');

  // Strip punctuation and special characters
  text = text.replace(/[\s\-_—·,，。！？!?:：;；"“"'‘’《》()（）[\]【】#@*&^%$~`|\\/]/g, '');

  return text;
}

/**
 * Calculates token overlap (bigram / character n-gram Jaccard similarity)
 */
function computeStringSimilarity(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0;

  // If one contains the other and length is close
  if (s1.includes(s2) || s2.includes(s1)) {
    const minLen = Math.min(s1.length, s2.length);
    const maxLen = Math.max(s1.length, s2.length);
    if (minLen / maxLen >= 0.65) {
      return 0.88;
    }
  }

  // Character bigrams for Chinese & English
  const getBigrams = (str: string) => {
    const bigrams = new Set<string>();
    for (let i = 0; i < str.length - 1; i++) {
      bigrams.add(str.slice(i, i + 2));
    }
    return bigrams;
  };

  const bg1 = getBigrams(s1);
  const bg2 = getBigrams(s2);

  if (bg1.size === 0 || bg2.size === 0) return 0;

  let intersection = 0;
  bg1.forEach(bg => {
    if (bg2.has(bg)) intersection++;
  });

  const union = bg1.size + bg2.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Multi-source deduplication:
 * Takes a list of raw items, compares normalized signatures,
 * merges duplicates (keeping the richest summary/link),
 * and tracks removed duplicate count.
 */
export function deduplicateMatrixItems(items: MatrixItem[]): {
  deduped: MatrixItem[];
  removedCount: number;
} {
  const deduped: MatrixItem[] = [];
  let removedCount = 0;

  for (const item of items) {
    const norm = normalizeTitleForComparison(item.title);
    if (!norm || norm.length < 3) continue;

    let isDuplicate = false;

    for (let j = 0; j < deduped.length; j++) {
      const existing = deduped[j];
      const existingNorm = normalizeTitleForComparison(existing.title);

      // Exact normalized match or high semantic similarity
      const similarity = computeStringSimilarity(norm, existingNorm);

      if (similarity >= 0.72 || norm === existingNorm) {
        isDuplicate = true;
        removedCount++;

        // Merge: keep the one with richer description or preferred source link
        if ((!existing.summary || existing.summary.length < 20) && item.summary && item.summary.length > 20) {
          existing.summary = item.summary;
        }
        if (!existing.url && item.url) {
          existing.url = item.url;
        }
        // Merge source tags if from different platforms
        if (item.source && !existing.source.includes(item.source)) {
          existing.source = `${existing.source} / ${item.source}`;
        }
        break;
      }
    }

    if (!isDuplicate) {
      deduped.push({
        ...item,
      });
    }
  }

  // Re-rank 1..N
  deduped.forEach((item, index) => {
    item.rank = index + 1;
  });

  return { deduped, removedCount };
}

// =========================================================================
// 3. TRANSFORMERS FOR RAW SOURCES
// =========================================================================

function transformNewsNowToMatrixItem(
  item: NewsNowItem,
  defaultSource: string,
  category: string
): MatrixItem {
  const summaryText =
    item.description ||
    item.summary ||
    `${item.title}。该消息来自${item.sourceName || defaultSource}实时报道。`;

  return {
    id: item.id || `nn-${Math.random().toString(36).slice(2, 9)}`,
    rank: 0,
    title: item.title,
    summary: summaryText,
    description: summaryText,
    source: item.sourceName || defaultSource,
    sourceId: item.sourceId,
    sourceBadge: item.sourceName ? `${item.sourceName}直连` : '官方一手',
    url: item.url,
    pubDate: item.pubDate,
    timeAgo: item.timeAgo || '实时',
    heat: item.heat || '实时',
    category,
  };
}

function transformRealNewsToMatrixItem(
  item: RealNewsItem,
  defaultSource: string,
  category: string
): MatrixItem {
  return {
    id: item.id || `real-${Math.random().toString(36).slice(2, 9)}`,
    rank: 0,
    title: item.title,
    summary: item.content || `${item.title}。来自${item.source || defaultSource}公开报道。`,
    description: item.content,
    source: item.source || defaultSource,
    sourceBadge: 'RSS实时',
    url: item.url,
    pubDate: item.pubDate,
    timeAgo: item.timeAgo || '刚刚',
    heat: item.importance === 'high' ? 'HOT' : '实时',
    tag: item.importance === 'high' ? '热' : undefined,
    category,
  };
}

// =========================================================================
// 4. AGGREGATION PIPELINE FOR THE 10 SECTIONS
// =========================================================================

/**
 * Builds the 10 distinct sections matching the tabs & user request.
 * Each section pulls from multiple distinct real-world sources,
 * cleanses, aggregates, and deduplicates to up to 50 items.
 */
async function buildFresh10Sections(): Promise<{
  sections: MatrixSection[];
  totalItems: number;
  dedupRemoved: number;
}> {
  // 1. Parallel fetch from all live external sources
  const [
    weiboData,
    thepaperData,
    zaobaoData,
    zhihuData,
    clsData,
    wallstreetcnData,
    jin10Data,
    krData,
    mwData,
    hnData,
    ghData,
    cryptoQuotes,
    stockQuotes,
  ] = await Promise.all([
    fetchNewsNowSourceData('weibo').catch(() => []),
    fetchNewsNowSourceData('thepaper').catch(() => []),
    fetchNewsNowSourceData('zaobao').catch(() => []),
    fetchNewsNowSourceData('zhihu').catch(() => []),
    fetchNewsNowSourceData('cls').catch(() => []),
    fetchNewsNowSourceData('wallstreetcn').catch(() => []),
    fetchNewsNowSourceData('jin10').catch(() => []),
    fetchReal36KrNews().catch(() => []),
    fetchRealMarketWatchNews().catch(() => []),
    fetchRealHackerNews().catch(() => []),
    fetchRealGitHubTrending().catch(() => []),
    fetchRealCryptoQuotes().catch(() => []),
    fetchRealStockQuotes().catch(() => []),
  ]);

  let globalDedupRemoved = 0;
  let globalTotalItems = 0;

  const nowFormatted = new Date().toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // Helper to deduplicate & cap to top 50
  const processSectionItems = (rawItems: MatrixItem[]): MatrixItem[] => {
    const { deduped, removedCount } = deduplicateMatrixItems(rawItems);
    globalDedupRemoved += removedCount;
    const top50 = deduped.slice(0, 50);
    globalTotalItems += top50.length;
    return top50;
  };

  // -----------------------------------------------------------------------
  // Section 1: 今日热点 · 头条速报
  // Multi-source: 微博热搜 + 澎湃要闻 + 36氪快讯 + 联合早报
  // -----------------------------------------------------------------------
  const sec1Raw: MatrixItem[] = [
    ...thepaperData.map(n => transformNewsNowToMatrixItem(n, '澎湃新闻', '热点要闻')),
    ...weiboData.map(n => transformNewsNowToMatrixItem(n, '微博热搜', '全网焦点')),
    ...zaobaoData.map(n => transformNewsNowToMatrixItem(n, '联合早报', '亚太焦点')),
    ...krData.map(n => transformRealNewsToMatrixItem(n, '36氪', '商业头条')),
  ];
  const sec1Items = processSectionItems(sec1Raw);

  // -----------------------------------------------------------------------
  // Section 2: A股与国内资本
  // Multi-source: 财联社电报 + 腾讯A股行情标的 + 36氪财经
  // -----------------------------------------------------------------------
  const sec2StockItems: MatrixItem[] = stockQuotes
    .filter(s => s.market === 'a_share')
    .map((s, idx) => ({
      id: `ashare-${s.symbol}`,
      rank: idx + 1,
      title: `${s.name} (${s.symbol}) 盘口报 ${s.currentPrice}，涨跌 ${s.change24h > 0 ? '+' : ''}${s.change24h}%`,
      summary: `${s.name} (${s.symbol}) 今日成交量为 ${s.volume24h}，24H振幅异动明显，距年内高位回撤 ${s.drawdownFromAth}%。行情来自腾讯实时行情接口。`,
      description: `腾讯行情实时接入：${s.name}，当前状态为 ${s.statusBadgeColor === 'emerald' ? '强势多头' : '回调蓄势'}。`,
      source: '腾讯行情',
      sourceBadge: 'A股直连',
      heat: `${Math.abs(s.change24h)}%`,
      tag: Math.abs(s.change24h) >= 3 ? '爆' : '热',
      category: 'A股盘口',
      url: 'https://finance.qq.com',
    }));
  const sec2Raw: MatrixItem[] = [
    ...clsData.map(n => transformNewsNowToMatrixItem(n, '财联社', 'A股电报')),
    ...sec2StockItems,
    ...krData
      .filter(k => k.title.includes('股') || k.title.includes('证券') || k.title.includes('基金') || k.title.includes('融资'))
      .map(n => transformRealNewsToMatrixItem(n, '36氪', '资本市场')),
  ];
  const sec2Items = processSectionItems(sec2Raw);

  // -----------------------------------------------------------------------
  // Section 3: 全球宏观 · 华尔街
  // Multi-source: 华尔街见闻全球快讯 + MarketWatch道琼斯 + 金十外汇大宗
  // -----------------------------------------------------------------------
  const sec3Raw: MatrixItem[] = [
    ...wallstreetcnData.map(n => transformNewsNowToMatrixItem(n, '华尔街见闻', '全球宏观')),
    ...jin10Data.map(n => transformNewsNowToMatrixItem(n, '金十数据', '大宗外汇')),
    ...mwData.map(n => transformRealNewsToMatrixItem(n, 'MarketWatch', '美股外盘')),
  ];
  const sec3Items = processSectionItems(sec3Raw);

  // -----------------------------------------------------------------------
  // Section 4: 前沿科技 · AI智算
  // Multi-source: 36氪科技 + Hacker News AI故事 + GitHub AI
  // -----------------------------------------------------------------------
  const sec4Raw: MatrixItem[] = [
    ...krData
      .filter(k => /ai|大模型|芯片|算力|英伟达|智能|机器人|openai|gemini/i.test(k.title + k.content))
      .map(n => transformRealNewsToMatrixItem(n, '36氪硬核科技', 'AI与算力')),
    ...hnData
      .filter(h => /ai|llm|model|gpu|neural|agent|cuda|intelligence/i.test(h.title))
      .map(n => transformRealNewsToMatrixItem(n, 'Hacker News AI', '前沿算法')),
    ...ghData
      .filter(g => /ai|llm|agent|deep|gpt|vision|diffusion/i.test(g.title + g.content))
      .map(n => transformRealNewsToMatrixItem(n, 'GitHub AI', '开源大模型')),
    ...krData.map(n => transformRealNewsToMatrixItem(n, '36氪前沿', '前沿科技')),
  ];
  const sec4Items = processSectionItems(sec4Raw);

  // -----------------------------------------------------------------------
  // Section 5: 创投风向 · 独角兽
  // Multi-source: 36氪创投快讯 + 商业投融资
  // -----------------------------------------------------------------------
  const sec5Raw: MatrixItem[] = [
    ...krData.map(n => transformRealNewsToMatrixItem(n, '36氪创投', '创投融资')),
    ...clsData
      .filter(c => /投资|融资|收购|增资|挂牌|IPO|上市/i.test(c.title))
      .map(n => transformNewsNowToMatrixItem(n, '财联社投行', '股权投融资')),
  ];
  const sec5Items = processSectionItems(sec5Raw);

  // -----------------------------------------------------------------------
  // Section 6: 开源生态 · 极客热榜
  // Multi-source: GitHub Trending + Hacker News开发者头条
  // -----------------------------------------------------------------------
  const sec6Raw: MatrixItem[] = [
    ...ghData.map(n => transformRealNewsToMatrixItem(n, 'GitHub Trending', '开源热榜')),
    ...hnData.map(n => transformRealNewsToMatrixItem(n, 'Hacker News', '极客头条')),
  ];
  const sec6Items = processSectionItems(sec6Raw);

  // -----------------------------------------------------------------------
  // Section 7: 数字资产 · Web3行情
  // Multi-source: CoinGecko主流币 + Binance合约费率 + 链上要闻
  // -----------------------------------------------------------------------
  const sec7CoinItems: MatrixItem[] = cryptoQuotes.map((c, idx) => ({
    id: `crypto-${c.symbol}`,
    rank: idx + 1,
    title: `${c.name} (${c.symbol}) 现报 ${c.currentPrice}，24H涨跌 ${c.change24h > 0 ? '+' : ''}${c.change24h}%`,
    summary: `${c.name} (${c.symbol}) 24小时成交量 ${c.volume24h}，合约年化资金费率 ${c.fundingRate || '0.01%'}，较历史ATH回撤 ${c.drawdownFromAth}%。行情来自 CoinGecko 实时公允接口。`,
    description: `全球主流加密资产盘口公允价跟踪：${c.symbol}，实时市场状态为 ${c.change24h >= 0 ? '反弹修复' : '高位盘整'}。`,
    source: 'CoinGecko / 币安',
    sourceBadge: '链上公允价',
    url: 'https://www.coingecko.com',
    heat: `${c.change24h}%`,
    tag: idx === 0 ? '爆' : idx < 3 ? '热' : undefined,
    category: '公允行情',
  }));
  const sec7Raw: MatrixItem[] = [
    ...sec7CoinItems,
    ...wallstreetcnData
      .filter(w => /比特币|以太坊|加密|crypto|btc|eth|区块链/i.test(w.title))
      .map(n => transformNewsNowToMatrixItem(n, '华尔街见闻Web3', '监管与行情')),
    ...hnData
      .filter(h => /crypto|bitcoin|ethereum|solana|blockchain/i.test(h.title))
      .map(n => transformRealNewsToMatrixItem(n, 'Hacker News Web3', '链上技术')),
  ];
  const sec7Items = processSectionItems(sec7Raw);

  // -----------------------------------------------------------------------
  // Section 8: 国际时政 · 亚太速报
  // Multi-source: 联合早报亚太观察 + 澎湃新闻国际要闻
  // -----------------------------------------------------------------------
  const sec8Raw: MatrixItem[] = [
    ...zaobaoData.map(n => transformNewsNowToMatrixItem(n, '联合早报', '亚太时政')),
    ...thepaperData
      .filter(p => /国际|外交|联合国|美国|欧洲|亚太|俄|乌/i.test(p.title))
      .map(n => transformNewsNowToMatrixItem(n, '澎湃国际', '全球时局')),
  ];
  const sec8Items = processSectionItems(sec8Raw);

  // -----------------------------------------------------------------------
  // Section 9: 社交舆论 · 深度思辨 (合并知乎思辨与微博舆论)
  // Multi-source: 微博实时热搜 + 知乎全站热榜 + 澎湃深度民生
  // -----------------------------------------------------------------------
  const sec9Raw: MatrixItem[] = [
    ...weiboData.map(n => transformNewsNowToMatrixItem(n, '微博热搜榜', '社交焦点')),
    ...zhihuData.map(n => transformNewsNowToMatrixItem(n, '知乎热榜', '深度思辨')),
    ...thepaperData.map(n => transformNewsNowToMatrixItem(n, '澎湃深评', '特稿核实')),
  ];
  const sec9Items = processSectionItems(sec9Raw);

  // Combine into exactly 9 comprehensive sections
  const sections: MatrixSection[] = [
    {
      id: 'realtime-headlines',
      name: '今日热点 · 头条速报',
      shortName: '热点',
      icon: '🔥',
      description: '全网24小时大事件聚合，覆盖微博热搜、澎湃要闻、联合早报与36氪',
      badge: '秒级同步',
      sources: ['微博', '澎湃新闻', '联合早报', '36氪'],
      updatedAt: nowFormatted,
      itemCount: sec1Items.length,
      items: sec1Items,
    },
    {
      id: 'a-shares',
      name: 'A股与国内资本',
      shortName: 'A股',
      icon: '📈',
      description: '财联社7×24H电报直连、腾讯盘面异动监控与上市公司核心公告',
      badge: '盘口异动',
      sources: ['财联社', '腾讯行情', '36氪财经'],
      updatedAt: nowFormatted,
      itemCount: sec2Items.length,
      items: sec2Items,
    },
    {
      id: 'global-macro',
      name: '全球宏观 · 华尔街',
      shortName: '宏观',
      icon: '🌐',
      description: '华尔街见闻全球快讯、MarketWatch道琼斯与金十外汇大宗实时速报',
      badge: '全球联动',
      sources: ['华尔街见闻', '金十数据', 'MarketWatch'],
      updatedAt: nowFormatted,
      itemCount: sec3Items.length,
      items: sec3Items,
    },
    {
      id: 'frontier-ai',
      name: '前沿科技 · AI智算',
      shortName: '科技AI',
      icon: '⚡',
      description: '硬核半导体芯片、生成式大模型突破与硅谷前沿AI研发动态',
      badge: '极客风向',
      sources: ['36氪科技', 'Hacker News', 'GitHub AI'],
      updatedAt: nowFormatted,
      itemCount: sec4Items.length,
      items: sec4Items,
    },
    {
      id: 'venture-business',
      name: '创投风向 · 独角兽',
      shortName: '创投',
      icon: '🚀',
      description: '一级市场投融资速递、新消费与出海科技商业模式前沿观察',
      badge: '资本风向',
      sources: ['36氪创投', '财联社投行'],
      updatedAt: nowFormatted,
      itemCount: sec5Items.length,
      items: sec5Items,
    },
    {
      id: 'open-source-dev',
      name: '开源生态 · 极客热榜',
      shortName: '开源极客',
      icon: '👾',
      description: 'GitHub Trending星标榜、技术工具链与开发者社区深度讨论',
      badge: '开发者核心',
      sources: ['GitHub', 'Hacker News'],
      updatedAt: nowFormatted,
      itemCount: sec6Items.length,
      items: sec6Items,
    },
    {
      id: 'crypto-web3',
      name: '数字资产 · 加密行情',
      shortName: '加密资产',
      icon: '🪙',
      description: 'CoinGecko公允行情盘口、永续合约资金费率与区块链监管风向',
      badge: '全网公允价',
      sources: ['CoinGecko', 'Binance', '华尔街见闻'],
      updatedAt: nowFormatted,
      itemCount: sec7Items.length,
      items: sec7Items,
    },
    {
      id: 'world-geopolitics',
      name: '国际时政 · 亚太速报',
      shortName: '国际亚太',
      icon: '🌏',
      description: '联合早报亚太即时聚焦、全球地缘格局与大国宏观博弈动态',
      badge: '权威华语',
      sources: ['联合早报', '澎湃国际'],
      updatedAt: nowFormatted,
      itemCount: sec8Items.length,
      items: sec8Items,
    },
    {
      id: 'social-depth-sentiment',
      name: '社交舆论 · 深度思辨',
      shortName: '舆论思辨',
      icon: '💬',
      description: '微博实时热搜破圈、知乎全站思辨讨论与全网社会民生焦点综合追踪',
      badge: '全网破圈',
      sources: ['微博热搜', '知乎热榜', '澎湃深度'],
      updatedAt: nowFormatted,
      itemCount: sec9Items.length,
      items: sec9Items,
    },
  ];

  return {
    sections,
    totalItems: globalTotalItems,
    dedupRemoved: globalDedupRemoved,
  };
}

// =========================================================================
// 5. EXPORTED CACHE-AWARE FETCH HANDLER
// =========================================================================

/**
 * Main function to fetch the 10-section matrix.
 * Uses in-memory cache with 3-minute TTL.
 * Prevents redundant external calls, protects rate limits,
 * and responds in < 5ms when cached.
 */
export async function getAggregatedMatrix(forceRefresh = false): Promise<MatrixResponse> {
  const now = Date.now();

  // Return cached result if valid and not force-refreshing
  if (!forceRefresh && matrixCache && now < matrixCache.expiresAt) {
    const ageSeconds = Math.floor((now - matrixCache.timestamp) / 1000);
    return {
      success: true,
      sections: matrixCache.data,
      cached: true,
      cacheAgeSeconds: ageSeconds,
      timestamp: new Date(matrixCache.timestamp).toISOString(),
      totalItemsCount: matrixCache.totalItems,
      dedupRemovedCount: matrixCache.dedupRemoved,
    };
  }

  // If a refresh is already underway, reuse the inflight promise
  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    try {
      console.log(`[MatrixAggregator] Fetching fresh data from all upstream sources (force=${forceRefresh})...`);
      const startTime = Date.now();

      const { sections, totalItems, dedupRemoved } = await buildFresh10Sections();

      matrixCache = {
        data: sections,
        timestamp: Date.now(),
        expiresAt: Date.now() + CACHE_TTL_MS,
        totalItems,
        dedupRemoved,
      };

      console.log(
        `[MatrixAggregator] Completed in ${Date.now() - startTime}ms. Total items: ${totalItems}, Deduped: ${dedupRemoved}. Cache valid for 3m.`
      );

      return {
        success: true,
        sections,
        cached: false,
        cacheAgeSeconds: 0,
        timestamp: new Date().toISOString(),
        totalItemsCount: totalItems,
        dedupRemovedCount: dedupRemoved,
      };
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}
