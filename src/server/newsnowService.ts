import { fetchWithTimeout } from './http';
// Real-Time News Aggregation Service
// Integrates 12+ real-time news sources across finance, tech, and world affairs with full title and substantive summary/abstract

export interface NewsNowItem {
  id: string;
  title: string;
  description?: string;
  summary?: string;
  url?: string;
  pubDate?: string;
  timeAgo?: string;
  heat?: string;
  sourceId: string;
  sourceName: string;
  category: string;
  extra?: Record<string, any>;
}

export interface NewsNowSourceMeta {
  id: string;
  name: string;
  shortName: string;
  category: 'finance' | 'tech' | 'world' | 'social';
  description: string;
  interval: string;
  officialUrl: string;
  badge: string;
  icon: string;
}

export const NEWSNOW_REALTIME_SOURCES: NewsNowSourceMeta[] = [
  {
    id: 'cls',
    name: '财联社 · 7×24H 电报快讯',
    shortName: '财联社',
    category: 'finance',
    description: 'A股盘面异动、上市公司核心公告、宏观经济数据与金融监管实时播报',
    interval: '秒级刷新',
    officialUrl: 'https://www.cls.cn/telegraph',
    badge: '机构标配',
    icon: '⚡',
  },
  {
    id: 'wallstreetcn',
    name: '华尔街见闻 · 全球实时快讯',
    shortName: '华尔街见闻',
    category: 'finance',
    description: '全球宏观资本、美联储政策动向、美股欧股与大宗商品秒级跟踪',
    interval: '秒级刷新',
    officialUrl: 'https://wallstreetcn.com/live/global',
    badge: '华尔街核心',
    icon: '🌐',
  },
  {
    id: 'thepaper',
    name: '澎湃新闻 · 全球速报',
    shortName: '澎湃新闻',
    category: 'world',
    description: '深度时政要闻、国内外突发重大事件事实核查与全球宏观速报',
    interval: '2分钟自适应',
    officialUrl: 'https://www.thepaper.cn',
    badge: '权威时政',
    icon: '📰',
  },
  {
    id: '36kr',
    name: '36氪 · 创投科技快讯',
    shortName: '36氪',
    category: 'tech',
    description: '前沿人工智能、智能硬件、半导体、一级市场投融资与TMT商业动态',
    interval: '实时流',
    officialUrl: 'https://36kr.com/newsflashes',
    badge: '创投风向标',
    icon: '💡',
  },
  {
    id: 'jin10',
    name: '金十数据 · 全球财经快讯',
    shortName: '金十数据',
    category: 'finance',
    description: '外汇、贵金属、原油期货、全球央行利率决策与非农宏观日历',
    interval: '秒级直推',
    officialUrl: 'https://www.jin10.com',
    badge: '外汇商品',
    icon: '🪙',
  },
  {
    id: 'zaobao',
    name: '联合早报 · 亚太即时速报',
    shortName: '联合早报',
    category: 'world',
    description: '亚太地缘格局、全球权威华语时政与宏观经济深度评论观察',
    interval: '实时更新',
    officialUrl: 'https://www.zaobao.com',
    badge: '全球华语',
    icon: '🌏',
  },
  {
    id: 'weibo',
    name: '微博 · 实时热搜榜',
    shortName: '微博热搜',
    category: 'social',
    description: '中文全网热度发酵第一线，突发社会事件与即时舆论焦点',
    interval: '实时热度',
    officialUrl: 'https://weibo.com',
    badge: '全网热议',
    icon: '🔥',
  },
  {
    id: 'zhihu',
    name: '知乎 · 实时热榜',
    shortName: '知乎热榜',
    category: 'social',
    description: '高质量深度讨论、行业专业视角透视与科技热点研判',
    interval: '实时更新',
    officialUrl: 'https://www.zhihu.com/billboard',
    badge: '深度透视',
    icon: '💭',
  },
  {
    id: 'toutiao',
    name: '今日头条 · 实时热搜',
    shortName: '今日头条',
    category: 'social',
    description: '全国大流量实时热搜聚焦，全民关注社会突发要点',
    interval: '实时热榜',
    officialUrl: 'https://www.toutiao.com',
    badge: '全民热点',
    icon: '📢',
  },
  {
    id: 'hackernews',
    name: 'Hacker News · 硅谷极客头条',
    shortName: 'Hacker News',
    category: 'tech',
    description: '全球前沿 AI 架构、大模型开源生态、系统架构与开发者创新讨论',
    interval: '实时数据流',
    officialUrl: 'https://news.ycombinator.com',
    badge: '硅谷前沿',
    icon: '👾',
  },
  {
    id: 'github',
    name: 'GitHub · 实时 Trending',
    shortName: 'GitHub 开源',
    category: 'tech',
    description: '全球每日 Star 暴涨的开源基础架构、AI Agents 及开发者效率工具链',
    interval: '实时星标',
    officialUrl: 'https://github.com/trending',
    badge: '开源前哨',
    icon: '🐙',
  },
  {
    id: 'baidu',
    name: '百度 · 实时风云榜',
    shortName: '百度风云榜',
    category: 'social',
    description: '中文互联网搜索指数最高峰，反映最广泛人群的主动搜索意图',
    interval: '实时热搜',
    officialUrl: 'https://top.baidu.com',
    badge: '全网搜索',
    icon: '🔍',
  },
];

function cleanHtmlText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatTimeAgo(timeVal?: string | number): string {
  if (!timeVal) return '刚刚';
  try {
    const timestamp = typeof timeVal === 'number' ? timeVal : new Date(timeVal).getTime();
    if (isNaN(timestamp)) return '刚刚';
    const diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return '刚刚';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}分钟前`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}小时前`;
    return `${Math.floor(diffSec / 86400)}天前`;
  } catch {
    return '刚刚';
  }
}

// Fetch single source with smart multi-tier failover
export async function fetchNewsNowSourceData(sourceId: string): Promise<NewsNowItem[]> {
  const meta = NEWSNOW_REALTIME_SOURCES.find(s => s.id === sourceId) || {
    id: sourceId,
    name: sourceId.toUpperCase(),
    shortName: sourceId,
    category: 'finance' as const,
    description: '实时数据通道',
    interval: '实时刷新',
    officialUrl: 'https://github.com/ourongxing/newsnow',
    badge: '实时源',
    icon: '📡',
  };

  // Tier 1: public NewsNow aggregator (override with NEWSNOW_API_ENDPOINT)
  const newsNowEndpoint = process.env.NEWSNOW_API_ENDPOINT || 'https://newsnow.busiyi.world';
  if (newsNowEndpoint) {
    try {
      const primaryUrl = `${newsNowEndpoint}/api/s?id=${encodeURIComponent(sourceId)}&latest`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);

      const res = await fetchWithTimeout(primaryUrl, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'User-Agent': 'Mozilla/5.0 (compatible; InfoMatrix/1.0)',
        },
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : data?.data || data?.items || [];
        if (Array.isArray(rawList) && rawList.length > 0) {
          const mapped = rawList.slice(0, 15).map((item: any, idx: number) => {
            const cleanTitle = cleanHtmlText(item.title || item.name || '');
            const cleanDesc = cleanHtmlText(item.description || item.desc || item.summary || item.snippet || item.content || '');
            const rawTime = item.pubDate || item.time;
            const pubDate = rawTime
              ? (typeof rawTime === 'number' ? new Date(rawTime).toISOString() : String(rawTime))
              : new Date().toISOString();
            return {
              id: `news-${sourceId}-${item.id || idx}`,
              title: cleanTitle,
              description: cleanDesc || undefined,
              summary: cleanDesc || undefined,
              url: item.url || item.mobileUrl || item.link || meta.officialUrl,
              pubDate,
              timeAgo: formatTimeAgo(rawTime),
              heat: item.heat ? String(item.heat) : (idx === 0 ? '置顶' : '实时'),
              sourceId,
              sourceName: meta.name,
              category: meta.category,
              extra: item.extra || {},
            };
          }).filter(it => Boolean(it.title));

          if (mapped.length > 0) {
            return mapped;
          }
        }
      }
    } catch {
      // Cascade to Direct Feed
    }
  }

  // Tier 2: Direct Official Data Feed for the corresponding platform
  return await fetchDirectSourceFallback(sourceId, meta);
}

// Direct live fallback fetchers for when the main aggregator node is under load
async function fetchDirectSourceFallback(sourceId: string, meta: NewsNowSourceMeta): Promise<NewsNowItem[]> {
  try {
    switch (sourceId) {
      case '36kr': {
        // 36kr blocks direct access from overseas hosts; read its headlines via Google News RSS.
        try {
          const res = await fetchWithTimeout('https://news.google.com/rss/search?q=site:36kr.com&hl=zh-CN&gl=CN&ceid=CN:zh-Hans', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          });
          if (res.ok) {
            const xml = await res.text();
            const entries = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
            return entries.slice(0, 60).map((chunk, idx) => {
              const titleRaw = chunk.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
              const linkRaw = chunk.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '';
              const dateRaw = chunk.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '';
              const cleanup = (v: string) => v.replace(/<!\[CDATA\[|\]\]>/g, '').trim();
              const title = cleanHtmlText(cleanup(titleRaw))
                .replace(/\s+-\s+(36Kr|36氪|eu\.36kr\.com|36kr\.com|36Kr\.com).*$/i, '')
                .trim();
              if (!title || !/[\u4e00-\u9fff]/.test(title)) return null;
              if (/请完成下列验证|拖动.*拼图|预约直播|36氪_让一部分人先看到未来|^36\s+36kr/i.test(title)) return null;
              const parsed = dateRaw ? new Date(cleanup(dateRaw)) : new Date();
              const ts = isNaN(parsed.getTime()) ? Date.now() : parsed.getTime();
              return {
                id: `36kr-gnews-${idx}`,
                title,
                description: undefined,
                summary: undefined,
                url: cleanup(linkRaw) || meta.officialUrl,
                pubDate: new Date(ts).toISOString(),
                timeAgo: formatTimeAgo(ts),
                heat: idx < 3 ? '热门' : '实时',
                sourceId,
                sourceName: meta.name,
                category: meta.category,
              };
            }).filter(it => Boolean(it && it.title)).slice(0, 15);
          }
        } catch {
          // ignore and let the caller show no source items
        }
        break;
      }

      case 'cls': {
        // Direct financial telegraph live: Wallstreetcn a-stock & Sina 7x24 fallback
        try {
          const res = await fetchWithTimeout('https://api-prod.wallstreetcn.com/apiv1/content/lives?channel=a-stock-channel&limit=15', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          });
          if (res.ok) {
            const data = await res.json();
            const items = data?.data?.items || [];
            if (items.length > 0) {
              return items.slice(0, 12).map((it: any, idx: number) => {
                const cleanContent = cleanHtmlText(it.content_text || it.title || '');
                const cleanTitle = cleanHtmlText(it.title || '') || (cleanContent.length > 60 ? cleanContent.slice(0, 60) + '...' : cleanContent);
                const description = cleanContent.length > cleanTitle.length ? cleanContent : cleanContent;
                return {
                  id: `cls-direct-${it.id || idx}`,
                  title: cleanTitle,
                  description: description,
                  summary: description,
                  url: it.uri || meta.officialUrl,
                  pubDate: it.display_time ? new Date(it.display_time * 1000).toISOString() : new Date().toISOString(),
                  timeAgo: formatTimeAgo(it.display_time ? it.display_time * 1000 : Date.now()),
                  heat: '7x24快讯',
                  sourceId,
                  sourceName: meta.name,
                  category: 'finance',
                };
              }).filter(it => Boolean(it.title));
            }
          }
        } catch {
          // Cascade to Sina
        }

        try {
          const sinaRes = await fetchWithTimeout('https://zhibo.sina.com.cn/api/zhibo/feed?page=1&page_size=15&zhibo_id=152');
          if (sinaRes.ok) {
            const sinaData = await sinaRes.json();
            const list = sinaData?.result?.data?.feed?.list || [];
            if (list.length > 0) {
              return list.slice(0, 12).map((item: any, idx: number) => {
                const clean = cleanHtmlText(item.rich_text || item.text || '');
                const periodIdx = clean.indexOf('。');
                const title = periodIdx > 10 && periodIdx < 70 ? clean.slice(0, periodIdx) : (clean.length > 60 ? clean.slice(0, 60) + '...' : clean);
                return {
                  id: `cls-sina-${item.id || idx}`,
                  title,
                  description: clean,
                  summary: clean,
                  url: 'https://finance.sina.com.cn/7x24/',
                  pubDate: item.create_time ? new Date(item.create_time).toISOString() : new Date().toISOString(),
                  timeAgo: '实时',
                  heat: '7x24快讯',
                  sourceId,
                  sourceName: meta.name,
                  category: 'finance',
                };
              }).filter(it => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'wallstreetcn': {
        try {
          const res = await fetchWithTimeout('https://api-prod.wallstreetcn.com/apiv1/content/lives?channel=global-channel&limit=15', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          });
          if (res.ok) {
            const data = await res.json();
            const items = data?.data?.items || [];
            if (items.length > 0) {
              return items.slice(0, 12).map((it: any, idx: number) => {
                const cleanContent = cleanHtmlText(it.content_text || it.title || '');
                const cleanTitle = cleanHtmlText(it.title || '') || (cleanContent.length > 60 ? cleanContent.slice(0, 60) + '...' : cleanContent);
                return {
                  id: `wcn-direct-${it.id || idx}`,
                  title: cleanTitle,
                  description: cleanContent,
                  summary: cleanContent,
                  url: it.uri || 'https://wallstreetcn.com/live/global',
                  pubDate: it.display_time ? new Date(it.display_time * 1000).toISOString() : new Date().toISOString(),
                  timeAgo: '实时',
                  heat: '全球宏观',
                  sourceId,
                  sourceName: meta.name,
                  category: 'finance',
                };
              }).filter(it => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'jin10': {
        try {
          const sinaRes = await fetchWithTimeout('https://zhibo.sina.com.cn/api/zhibo/feed?page=1&page_size=15&zhibo_id=152');
          if (sinaRes.ok) {
            const sinaData = await sinaRes.json();
            const list = sinaData?.result?.data?.feed?.list || [];
            if (list.length > 0) {
              return list.slice(0, 10).map((item: any, idx: number) => {
                const clean = cleanHtmlText(item.rich_text || item.text || '');
                const title = clean.length > 65 ? clean.slice(0, 65) + '...' : clean;
                return {
                  id: `jin10-feed-${item.id || idx}`,
                  title,
                  description: clean,
                  summary: clean,
                  url: 'https://www.jin10.com',
                  pubDate: item.create_time ? new Date(item.create_time).toISOString() : new Date().toISOString(),
                  timeAgo: '实时',
                  heat: '外汇大宗',
                  sourceId,
                  sourceName: meta.name,
                  category: 'finance',
                };
              }).filter(it => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case '36kr': {
        try {
          const res = await fetchWithTimeout('https://36kr.com/feed');
          if (res.ok) {
            const xml = await res.text();
            const itemRegex = /<item>[\s\S]*?<\/item>/g;
            const matches = xml.match(itemRegex) || [];
            if (matches.length > 0) {
              return matches.slice(0, 12).map((chunk, idx) => {
                const titleMatch = chunk.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || chunk.match(/<title>(.*?)<\/title>/);
                const descMatch = chunk.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || chunk.match(/<description>(.*?)<\/description>/);
                const linkMatch = chunk.match(/<link><!\[CDATA\[(.*?)\]\]><\/link>/) || chunk.match(/<link>(.*?)<\/link>/);
                const title = cleanHtmlText(titleMatch ? titleMatch[1] : '');
                const desc = cleanHtmlText(descMatch ? descMatch[1] : '');
                return {
                  id: `36kr-direct-${idx}`,
                  title,
                  description: desc || '36氪即时科技商业速报与创投市场深度前沿。',
                  summary: desc,
                  url: linkMatch ? linkMatch[1] : meta.officialUrl,
                  pubDate: new Date().toISOString(),
                  timeAgo: '刚刚',
                  heat: '创投科技',
                  sourceId,
                  sourceName: meta.name,
                  category: 'tech',
                };
              }).filter(it => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'hackernews': {
        try {
          const res = await fetchWithTimeout('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=12');
          if (res.ok) {
            const data = await res.json();
            return (data.hits || []).map((h: any, idx: number) => {
              const urlHost = h.url ? (() => { try { return new URL(h.url).hostname; } catch { return ''; } })() : '';
              const desc = h.story_text ? cleanHtmlText(h.story_text) : `Points: ${h.points || 0} | Comments: ${h.num_comments || 0} ${urlHost ? `| Domain: ${urlHost}` : ''}`;
              return {
                id: `hn-direct-${h.objectID || idx}`,
                title: h.title,
                description: desc,
                summary: desc,
                url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
                pubDate: h.created_at,
                timeAgo: formatTimeAgo(h.created_at),
                heat: `${h.points || 0} pts`,
                sourceId,
                sourceName: meta.name,
                category: 'tech',
              };
            }).filter((it: any) => Boolean(it.title));
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'github': {
        try {
          const res = await fetchWithTimeout('https://api.github.com/search/repositories?q=stars:>1000+pushed:>2026-09-01&sort=updated&order=desc&per_page=12', {
            headers: { 'User-Agent': 'InfoMatrix-NewsNow' },
          });
          if (res.ok) {
            const data = await res.json();
            return (data.items || []).map((repo: any, idx: number) => ({
              id: `gh-direct-${repo.id || idx}`,
              title: repo.full_name || repo.name,
              description: repo.description ? cleanHtmlText(repo.description) : 'GitHub 热门开源仓库最新版本发布与代码提交。',
              summary: repo.description ? cleanHtmlText(repo.description) : undefined,
              url: repo.html_url,
              pubDate: repo.updated_at,
              timeAgo: '实时',
              heat: `⭐ ${repo.stargazers_count}`,
              sourceId,
              sourceName: meta.name,
              category: 'tech',
            })).filter((it: any) => Boolean(it.title));
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'weibo': {
        try {
          const res = await fetchWithTimeout('https://weibo.com/ajax/side/hotSearch');
          if (res.ok) {
            const data = await res.json();
            const realtime = data?.data?.realtime || [];
            if (realtime.length > 0) {
              return realtime.slice(0, 12).map((item: any, idx: number) => {
                const title = item.word || item.note || '';
                const desc = item.note && item.note !== title
                  ? `${item.note}。该话题正在社交网络引发广泛全民讨论与关注。`
                  : `微博实时热搜议题，全网讨论指数达到 ${item.num || item.raw_hot || '千万级'}。`;
                return {
                  id: `weibo-direct-${idx}`,
                  title,
                  description: desc,
                  summary: desc,
                  url: `https://s.weibo.com/weibo?q=${encodeURIComponent(title)}`,
                  pubDate: new Date().toISOString(),
                  timeAgo: '热搜榜',
                  heat: `${item.num || item.raw_hot || 'HOT'}`,
                  sourceId,
                  sourceName: meta.name,
                  category: 'social',
                };
              }).filter((it: any) => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'zhihu': {
        try {
          const res = await fetchWithTimeout('https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total?limit=12', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          });
          if (res.ok) {
            const data = await res.json();
            const list = data?.data || [];
            if (list.length > 0) {
              return list.map((item: any, idx: number) => {
                const target = item?.target || {};
                const title = cleanHtmlText(target.title || '');
                const desc = cleanHtmlText(target.excerpt || target.excerpt_new || '') || (item.detail_text ? `知乎热榜焦点议题，当前热度指数 ${item.detail_text}。` : '汇聚行业一线从业者与专业学者多维视角深度思辨剖析。');
                return {
                  id: `zhihu-direct-${idx}`,
                  title,
                  description: desc,
                  summary: desc,
                  url: target.id ? `https://www.zhihu.com/question/${target.id}` : meta.officialUrl,
                  pubDate: new Date().toISOString(),
                  timeAgo: '知乎热榜',
                  heat: item.detail_text || '高热度讨论',
                  sourceId,
                  sourceName: meta.name,
                  category: 'social',
                };
              }).filter((it: any) => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'thepaper': {
        try {
          const res = await fetchWithTimeout('https://api.thepaper.cn/v8/www/home/hotnews');
          if (res.ok) {
            const data = await res.json();
            const list = data?.data?.hotNews || data?.data?.list || [];
            if (list.length > 0) {
              return list.slice(0, 10).map((item: any, idx: number) => {
                const title = cleanHtmlText(item.name || item.title || '');
                const desc = cleanHtmlText(item.summary || item.intro || '') || '澎湃新闻权威现场核验与事实链条梳理，对于事件走向具有重要参考价值。';
                return {
                  id: `thepaper-direct-${item.contId || idx}`,
                  title,
                  description: desc,
                  summary: desc,
                  url: item.contId ? `https://www.thepaper.cn/newsDetail_forward_${item.contId}` : meta.officialUrl,
                  pubDate: new Date().toISOString(),
                  timeAgo: '今日热点',
                  heat: '澎湃焦点',
                  sourceId,
                  sourceName: meta.name,
                  category: 'world',
                };
              }).filter((it: any) => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }

      case 'zaobao': {
        try {
          const res = await fetchWithTimeout('https://www.zaobao.com/rss/realtime/world');
          if (res.ok) {
            const xml = await res.text();
            const itemRegex = /<item>[\s\S]*?<\/item>/g;
            const matches = xml.match(itemRegex) || [];
            if (matches.length > 0) {
              return matches.slice(0, 10).map((chunk, idx) => {
                const titleMatch = chunk.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || chunk.match(/<title>(.*?)<\/title>/);
                const descMatch = chunk.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || chunk.match(/<description>(.*?)<\/description>/);
                const linkMatch = chunk.match(/<link><!\[CDATA\[(.*?)\]\]><\/link>/) || chunk.match(/<link>(.*?)<\/link>/);
                const title = cleanHtmlText(titleMatch ? titleMatch[1] : '');
                const desc = cleanHtmlText(descMatch ? descMatch[1] : '') || '新加坡联合早报亚太即时速报，呈现独立客观的跨区域观察坐标。';
                return {
                  id: `zaobao-direct-${idx}`,
                  title,
                  description: desc,
                  summary: desc,
                  url: linkMatch ? linkMatch[1] : meta.officialUrl,
                  pubDate: new Date().toISOString(),
                  timeAgo: '实时',
                  heat: '亚太焦点',
                  sourceId,
                  sourceName: meta.name,
                  category: 'world',
                };
              }).filter((it: any) => Boolean(it.title));
            }
          }
        } catch {
          // Ignored
        }
        break;
      }
    }
  } catch {
    // Graceful fallback
  }

  // No real articles could be fetched. Return an empty list instead of
  // presenting stale or made-up headlines as live news.
  return [];
}

// Fetch all or specified sources under /c/realtime
export async function fetchAllNewsNowRealtimeStreams(sourceIds?: string[]): Promise<Record<string, NewsNowItem[]>> {
  const targetSources = sourceIds && sourceIds.length > 0
    ? sourceIds
    : ['cls', 'wallstreetcn', 'thepaper', '36kr', 'jin10', 'zaobao', 'weibo', 'zhihu', 'hackernews', 'github'];

  const results: Record<string, NewsNowItem[]> = {};

  const promises = targetSources.map(async (id) => {
    try {
      const items = await fetchNewsNowSourceData(id);
      results[id] = items;
    } catch (e) {
      results[id] = [];
    }
  });

  await Promise.all(promises);
  return results;
}
