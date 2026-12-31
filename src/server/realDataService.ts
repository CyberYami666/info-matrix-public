import { fetchWithTimeout } from './http';
// Real-time external data provider aggregator
// Directly calls free, live public APIs:
// 1. 36Kr RSS Feed (Real-time Chinese tech, business & market flashes)
// 2. MarketWatch RSS Feed (Real-time Wall Street & Global Market updates)
// 3. Hacker News Live Algolia API (Front page, AI & tech developer stories)
// 4. GitHub Realtime Stars API (Trending open-source repos)
// 5. CoinGecko Real-time Markets & ATH API (BTC, ETH, SOL, SUI, TAO, NEAR)
// 6. Binance Real-time Ticker & Futures Funding Rate
// 7. Alternative.me Crypto Fear & Greed Index
// 8. Tencent Finance Live Quotes for US Tech (NVDA, TSLA, BABA, COIN) and A-Shares (600519, 300750, 300308, 688981)

export interface RealNewsItem {
  id: string;
  category: string;
  title: string;
  content: string;
  source: string;
  url?: string;
  pubDate: string;
  timeAgo?: string;
  importance: 'high' | 'normal';
}

export interface RealMarketAssetQuote {
  symbol: string;
  name: string;
  market: 'crypto' | 'us_stock' | 'a_share';
  currentPrice: string;
  change24h: number;
  drawdownFromAth: number;
  volume24h: string;
  fundingRate?: string;
  statusBadgeColor: string;
  source: string;
  lastUpdated: string;
}

export interface RealMacroStats {
  fearGreedIndex: number;
  fearGreedLabel: string;
  btcFundingRate: string;
  lastUpdated: string;
  crypto24hVol: string;
}

// 1. Fetch Real 36Kr Newsflashes
export async function fetchReal36KrNews(): Promise<RealNewsItem[]> {
  try {
    const res = await fetchWithTimeout('https://36kr.com/feed', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items: RealNewsItem[] = [];
    const itemRegex = /<item>[\s\S]*?<\/item>/g;
    const matches = xml.match(itemRegex) || [];

    for (let i = 0; i < Math.min(matches.length, 25); i++) {
      const chunk = matches[i];
      const titleMatch = chunk.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || chunk.match(/<title>(.*?)<\/title>/);
      const descMatch = chunk.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || chunk.match(/<description>([\s\S]*?)<\/description>/);
      const linkMatch = chunk.match(/<link><!\[CDATA\[(.*?)\]\]><\/link>/) || chunk.match(/<link>(.*?)<\/link>/);
      const dateMatch = chunk.match(/<pubDate>(.*?)<\/pubDate>/);

      const title = titleMatch ? titleMatch[1].trim() : '';
      let content = descMatch ? descMatch[1].replace(/<[^>]+>/g, '').trim() : '';
      if (!title) continue;

      items.push({
        id: `36kr-${i}`,
        category: '36氪快讯',
        title,
        content: content.length > 180 ? content.slice(0, 180) + '...' : content,
        source: '36氪',
        url: linkMatch ? linkMatch[1] : undefined,
        pubDate: dateMatch ? dateMatch[1] : new Date().toISOString(),
        importance: i < 3 ? 'high' : 'normal',
      });
    }
    return items;
  } catch (err) {
    console.error('fetchReal36KrNews error:', err);
    return [];
  }
}

// 2. Fetch Real MarketWatch RSS News
export async function fetchRealMarketWatchNews(): Promise<RealNewsItem[]> {
  try {
    const res = await fetchWithTimeout('https://feeds.content.dowjones.io/public/rss/mw_topstories');
    if (!res.ok) return [];
    const xml = await res.text();
    const items: RealNewsItem[] = [];
    const itemRegex = /<item>[\s\S]*?<\/item>/g;
    const matches = xml.match(itemRegex) || [];

    for (let i = 0; i < Math.min(matches.length, 20); i++) {
      const chunk = matches[i];
      const titleMatch = chunk.match(/<title>(.*?)<\/title>/);
      const descMatch = chunk.match(/<description>(.*?)<\/description>/);
      const linkMatch = chunk.match(/<link>(.*?)<\/link>/);
      const dateMatch = chunk.match(/<pubDate>(.*?)<\/pubDate>/);

      const title = titleMatch ? titleMatch[1].replace(/&#x2018;|&#x2019;/g, "'").replace(/&#x201C;|&#x201D;/g, '"').trim() : '';
      let content = descMatch ? descMatch[1].replace(/<[^>]+>/g, '').replace(/&#x2018;|&#x2019;/g, "'").replace(/&#x201C;|&#x201D;/g, '"').trim() : '';
      if (!title || title.includes('MarketWatch.com')) continue;

      items.push({
        id: `mw-${i}`,
        category: '全球金融',
        title,
        content: content.length > 180 ? content.slice(0, 180) + '...' : content,
        source: '道琼斯',
        url: linkMatch ? linkMatch[1] : undefined,
        pubDate: dateMatch ? dateMatch[1] : new Date().toISOString(),
        importance: i < 3 ? 'high' : 'normal',
      });
    }
    return items;
  } catch (err) {
    console.error('fetchRealMarketWatchNews error:', err);
    return [];
  }
}

// 2b. Generic RSS helpers used when the original direct endpoints are unavailable
function decodeRssEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function cleanRssText(raw: string | undefined): string {
  if (!raw) return '';
  let text = raw.replace(/<!\[CDATA\[/g, '').replace(/\]\]>/g, '');
  text = decodeRssEntities(text);
  text = text.replace(/<[^>]+>/g, ' ');
  text = decodeRssEntities(text);
  return text.replace(/\s+/g, ' ').trim();
}

function parseRssItems(
  xml: string,
  opts: { idPrefix: string; sourceName: string; category: string; defaultLink?: string; max?: number; stripTitleSuffix?: boolean }
): RealNewsItem[] {
  const items: RealNewsItem[] = [];
  const matches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  const max = Math.min(matches.length, opts.max || 20);
  for (let i = 0; i < max; i++) {
    const chunk = matches[i];
    const titleMatch = chunk.match(/<title>([\s\S]*?)<\/title>/);
    const descMatch = chunk.match(/<description>([\s\S]*?)<\/description>/);
    const linkMatch = chunk.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = chunk.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = chunk.match(/<source[^>]*>([\s\S]*?)<\/source>/);

    let title = cleanRssText(titleMatch ? titleMatch[1] : '');
    const publisher = cleanRssText(sourceMatch ? sourceMatch[1] : '');
    if (opts.stripTitleSuffix && publisher && title.endsWith(` - ${publisher}`)) {
      title = title.slice(0, -(publisher.length + 3)).trim();
    }
    if (!title) continue;

    const content = cleanRssText(descMatch ? descMatch[1] : '');
    const rawLink = cleanRssText(linkMatch ? linkMatch[1] : '');
    items.push({
      id: `${opts.idPrefix}-${i}`,
      category: opts.category,
      title,
      content: content.length > 200 ? content.slice(0, 200) + '...' : content,
      source: publisher || opts.sourceName,
      url: rawLink || opts.defaultLink,
      pubDate: dateMatch ? cleanRssText(dateMatch[1]) : new Date().toISOString(),
      timeAgo: '实时',
      importance: i < 3 ? 'high' : 'normal',
    });
  }
  return items;
}

// 2c. Google News RSS (real-time Chinese/global headlines; used when direct feeds are blocked)
export async function fetchRealGoogleNews(topic: string = 'top'): Promise<RealNewsItem[]> {
  const topicMap: Record<string, { path: string; label: string }> = {
    top: { path: '/rss?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '头条要闻' },
    business: { path: '/rss/headlines/section/topic/BUSINESS?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '商业财经' },
    technology: { path: '/rss/headlines/section/topic/TECHNOLOGY?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '前沿科技' },
    world: { path: '/rss/headlines/section/topic/WORLD?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '国际时政' },
    nation: { path: '/rss/headlines/section/topic/NATION?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '社会民生' },
    sports: { path: '/rss/headlines/section/topic/SPORTS?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', label: '体育竞技' },
  };
  const cfg = topicMap[topic] || topicMap.top;
  try {
    const res = await fetchWithTimeout(`https://news.google.com${cfg.path}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, {
      idPrefix: `gnews-${topic}`,
      sourceName: 'Google新闻',
      category: cfg.label,
      defaultLink: 'https://news.google.com',
      max: 30,
      stripTitleSuffix: true,
    });
  } catch (err) {
    console.error('fetchRealGoogleNews error:', err);
    return [];
  }
}

// 2d. Wallstreetcn public RSS feed (live global-macro articles)
export async function fetchRealWallstreetcnRss(): Promise<RealNewsItem[]> {
  try {
    const res = await fetchWithTimeout('https://dedicated.wallstreetcn.com/rss.xml', {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, {
      idPrefix: 'wscn-rss',
      sourceName: '华尔街见闻',
      category: '全球宏观',
      defaultLink: 'https://wallstreetcn.com',
      max: 30,
    });
  } catch (err) {
    console.error('fetchRealWallstreetcnRss error:', err);
    return [];
  }
}

// 3. Fetch Real Hacker News Stories (Algolia API)
export async function fetchRealHackerNews(query: string = ''): Promise<RealNewsItem[]> {
  try {
    const url = query
      ? `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=15`
      : `https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.hits || []).map((h: any, idx: number) => ({
      id: `hn-${h.objectID || idx}`,
      category: '开发者热榜',
      title: h.title,
      content: `${h.title} (Hacker News 热度: ${h.points || 0} 点赞, ${h.num_comments || 0} 条深度讨论 - 提交者: ${h.author})`,
      source: 'Hacker News',
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      pubDate: h.created_at,
      importance: (h.points || 0) > 100 ? 'high' : 'normal',
    }));
  } catch (err) {
    console.error('fetchRealHackerNews error:', err);
    return [];
  }
}

// 4. Fetch Real GitHub Trending Repositories
export async function fetchRealGitHubTrending(): Promise<RealNewsItem[]> {
  try {
    const res = await fetchWithTimeout(
      'https://api.github.com/search/repositories?q=stars:>1000+pushed:>2026-09-01&sort=updated&order=desc&per_page=12',
      { headers: { 'User-Agent': 'InfoMatrix-Agent' } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).map((repo: any) => ({
      id: `gh-${repo.id}`,
      category: '开源雷达',
      title: `${repo.name}: ${repo.description || '开源项目最新版本提交'}`,
      content: `${repo.full_name} (${repo.language || 'Code'}) · ⭐ ${repo.stargazers_count?.toLocaleString()} Stars · 🍴 ${repo.forks_count?.toLocaleString()} Forks。${repo.description || ''}`,
      source: 'GitHub Trending',
      url: repo.html_url,
      pubDate: repo.updated_at,
      importance: repo.stargazers_count > 5000 ? 'high' : 'normal',
    }));
  } catch (err) {
    console.error('fetchRealGitHubTrending error:', err);
    return [];
  }
}

// 5. Fetch Real Fear & Greed Index
export async function fetchRealFearAndGreed(): Promise<{ value: number; classification: string }> {
  try {
    const res = await fetchWithTimeout('https://api.alternative.me/fng/?limit=1');
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.[0]) {
        return {
          value: parseInt(data.data[0].value, 10),
          classification: data.data[0].value_classification,
        };
      }
    }
  } catch (err) {
    console.error('fetchRealFearAndGreed error:', err);
  }
  return { value: 50, classification: 'Neutral' };
}

// 6. Fetch Real CoinGecko Cryptos (BTC, ETH, SOL, SUI, TAO, NEAR)
export async function fetchRealCryptoQuotes(): Promise<RealMarketAssetQuote[]> {
  try {
    const res = await fetchWithTimeout(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,sui,bittensor,near'
    );
    if (res.ok) {
      const list = await res.json();
      return list.map((c: any) => {
        const drawdown = c.ath && c.current_price ? -Math.abs(Math.round(((c.ath - c.current_price) / c.ath) * 100)) : 0;
        const change = parseFloat(Number(c.price_change_percentage_24h || 0).toFixed(2));
        return {
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          market: 'crypto',
          currentPrice: `$${Number(c.current_price).toLocaleString(undefined, { minimumFractionDigits: c.current_price < 10 ? 4 : 2, maximumFractionDigits: c.current_price < 10 ? 4 : 2 })}`,
          change24h: change,
          drawdownFromAth: drawdown,
          volume24h: `$${(c.total_volume / 1e9).toFixed(2)}B`,
          statusBadgeColor: change <= -5 ? 'rose' : change < 0 ? 'amber' : 'emerald',
          source: 'CoinGecko Live API',
          lastUpdated: c.last_updated || new Date().toISOString(),
        };
      });
    }
  } catch (err) {
    console.error('fetchRealCryptoQuotes error:', err);
  }
  return [];
}

// 7. Fetch Real Binance Funding Rate
export async function fetchRealBinanceFundingRate(): Promise<string> {
  try {
    const res = await fetchWithTimeout('https://fapi.binance.com/fapi/v1/premiumIndex?symbol=BTCUSDT');
    if (res.ok) {
      const data = await res.json();
      if (data?.lastFundingRate) {
        const rate = (parseFloat(data.lastFundingRate) * 100).toFixed(4);
        return `${parseFloat(rate) >= 0 ? '+' : ''}${rate}%`;
      }
    }
  } catch (err) {
    console.error('fetchRealBinanceFundingRate error:', err);
  }
  return '+0.0045%';
}

// 8. Fetch Real US Stock & A-Share Quotes (Tencent Live Finance)
export async function fetchRealStockQuotes(): Promise<RealMarketAssetQuote[]> {
  try {
    const symbols = 'usNVDA,usTSLA,usBABA,usCOIN,sh600519,sz300750,sz300308,sh688981';
    const res = await fetchWithTimeout(`https://qt.gtimg.cn/q=${symbols}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) return [];
    const text = await res.text();
    const lines = text.split(';').map(l => l.trim()).filter(Boolean);

    const assetConfigs: Record<string, { symbol: string; name: string; market: 'us_stock' | 'a_share'; currency: string; ath: number }> = {
      v_usNVDA: { symbol: 'NVDA', name: '英伟达 (NVIDIA)', market: 'us_stock', currency: '$', ath: 236.0 },
      v_usTSLA: { symbol: 'TSLA', name: '特斯拉 (Tesla)', market: 'us_stock', currency: '$', ath: 498.83 },
      v_usBABA: { symbol: 'BABA', name: '阿里巴巴 (Alibaba)', market: 'us_stock', currency: '$', ath: 191.62 },
      v_usCOIN: { symbol: 'COIN', name: 'Coinbase Global', market: 'us_stock', currency: '$', ath: 402.16 },
      v_sh600519: { symbol: '600519', name: '贵州茅台', market: 'a_share', currency: '¥', ath: 1950.0 },
      v_sz300750: { symbol: '300750', name: '宁德时代', market: 'a_share', currency: '¥', ath: 467.35 },
      v_sz300308: { symbol: '300308', name: '中际旭创', market: 'a_share', currency: '¥', ath: 1416.88 },
      v_sh688981: { symbol: '688981', name: '中芯国际', market: 'a_share', currency: '¥', ath: 176.34 },
    };

    const quotes: RealMarketAssetQuote[] = [];

    for (const line of lines) {
      const match = line.match(/^(\w+)="(.*)"$/);
      if (!match) continue;
      const key = match[1];
      const dataStr = match[2];
      const parts = dataStr.split('~');
      const cfg = assetConfigs[key];
      if (!cfg || parts.length < 5) continue;

      let currentPriceNum = 0;
      let changePercent = 0;
      let volStr = '';

      if (cfg.market === 'us_stock') {
        // parts[3] is current price, parts[32] is change percent
        currentPriceNum = parseFloat(parts[3]) || 0;
        changePercent = parseFloat(parts[32]) || 0;
        const volume = parseFloat(parts[6]) || 0;
        volStr = `${(volume / 1e6).toFixed(1)}M 股`;
      } else {
        // A shares: parts[3] is current price, parts[32] is change percent
        currentPriceNum = parseFloat(parts[3]) || 0;
        changePercent = parseFloat(parts[32]) || 0;
        const volumeHand = parseFloat(parts[6]) || 0;
        volStr = `${(volumeHand / 1e4).toFixed(1)}万手`;
      }

      const drawdown = cfg.ath > 0 ? -Math.abs(Math.round(((cfg.ath - currentPriceNum) / cfg.ath) * 100)) : 0;

      quotes.push({
        symbol: cfg.symbol,
        name: cfg.name,
        market: cfg.market,
        currentPrice: `${cfg.currency}${currentPriceNum.toFixed(2)}`,
        change24h: changePercent,
        drawdownFromAth: drawdown,
        volume24h: volStr,
        statusBadgeColor: changePercent <= -3 ? 'rose' : changePercent < 0 ? 'amber' : 'emerald',
        source: '腾讯行情实时数据 (qt.gtimg.cn)',
        lastUpdated: new Date().toISOString(),
      });
    }

    return quotes;
  } catch (err) {
    console.error('fetchRealStockQuotes error:', err);
    return [];
  }
}
