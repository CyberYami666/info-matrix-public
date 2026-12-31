import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { buildRealDailyBriefing } from './src/server/briefingBuilder.js';
import { buildRealBloodyChipsData } from './src/server/bloodyBuilder.js';
import { buildRealRadarBoards } from './src/server/radarBuilder.js';
import { getAggregatedMatrix } from './src/server/matrixAggregator.js';
import {
  fetchNewsNowSourceData,
  fetchAllNewsNowRealtimeStreams,
  NEWSNOW_REALTIME_SOURCES,
} from './src/server/newsnowService.js';
import { ChannelId } from './src/types/briefing.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Every API answer is per-request live data and must not be stored by a
// browser or an intermediary proxy.
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

function inputString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

app.get('/healthz', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Lazy initialize Gemini client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. API: Get 100% Real Live Daily Briefing
app.get('/api/briefing/real', async (req: Request, res: Response) => {
  try {
    const channel = (inputString(req.query.channel, 40) || 'all') as ChannelId;
    const keywords = inputString(req.query.keywords, 200);
    const briefing = await buildRealDailyBriefing(channel, keywords);
    return res.status(200).json({
      success: true,
      source: 'live-api',
      data: briefing,
    });
  } catch (error: any) {
    console.error('Error fetching real briefing:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取实时真实简报失败',
    });
  }
});

// 2. API: Get 100% Real Live Bloody Chips Data (CoinGecko, Binance, Tencent Quotes, Alternative.me)
app.get('/api/bloody-chips/real', async (_req: Request, res: Response) => {
  try {
    const data = await buildRealBloodyChipsData();
    return res.status(200).json({
      success: true,
      source: 'live-api',
      data,
    });
  } catch (error: any) {
    console.error('Error fetching real bloody chips data:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取真实盘口与清算数据失败',
    });
  }
});

// 3. API: Get 100% Real Live Radar Boards (36Kr, MarketWatch, Hacker News, GitHub, CoinGecko, Tencent)
app.get('/api/radar/real', async (_req: Request, res: Response) => {
  try {
    const boards = await buildRealRadarBoards();
    return res.status(200).json({
      success: true,
      source: 'live-api',
      data: boards,
    });
  } catch (error: any) {
    console.error('Error fetching real radar boards:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取全网实时热榜数据失败',
    });
  }
});

// 3.5 Real-Time News API Endpoints
app.get('/api/newsnow/sources', (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    data: NEWSNOW_REALTIME_SOURCES,
  });
});

app.get('/api/newsnow/source', async (req: Request, res: Response) => {
  try {
    const id = inputString(req.query.id, 40) || 'cls';
    const items = await fetchNewsNowSourceData(id);
    return res.status(200).json({
      success: true,
      sourceId: id,
      count: items.length,
      data: items,
    });
  } catch (error: any) {
    console.error('Error fetching NewsNow source:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取 NewsNow 实时源数据失败',
    });
  }
});

app.get('/api/newsnow/realtime', async (req: Request, res: Response) => {
  try {
    const knownIds = new Set(NEWSNOW_REALTIME_SOURCES.map(source => source.id));
    const rawSources = inputString(req.query.sources, 400);
    const requestedSources = rawSources
      ? [...new Set(rawSources.split(',').map(s => s.trim()).filter(id => knownIds.has(id)))].slice(0, 20)
      : undefined;
    if (rawSources && (!requestedSources || requestedSources.length === 0)) {
      return res.status(400).json({ success: false, error: 'Unknown news source.' });
    }
    const streams = await fetchAllNewsNowRealtimeStreams(requestedSources);
    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: streams,
    });
  } catch (error: any) {
    console.error('Error fetching NewsNow realtime streams:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取 NewsNow 实时快讯流失败',
    });
  }
});

// 3.8 API: Get 10-Section Multi-Source Aggregated & Deduplicated Matrix with In-Memory Cache
app.get('/api/matrix/real', async (req: Request, res: Response) => {
  try {
    const forceRefresh = req.query.refresh === 'true' || req.query.force === 'true';
    const result = await getAggregatedMatrix(forceRefresh);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Error fetching aggregated matrix:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '获取10大板块聚合快讯矩阵失败',
    });
  }
});

// 4. API: Generate / Enrich Briefing with Gemini AI (Optional user trigger)
app.post('/api/briefing/generate', async (req: Request, res: Response) => {
  try {
    const channel = inputString(req.body?.channel, 40) || 'all';
    const keywords = inputString(req.body?.keywords, 200);
    
    // First, fetch the real-time facts as ground truth
    const realBriefing = await buildRealDailyBriefing(channel as ChannelId, keywords);
    const ai = getGeminiClient();

    if (!ai) {
      // Return the real news directly if Gemini key is missing
      return res.status(200).json({
        success: true,
        source: 'live-apis-direct',
        data: realBriefing,
      });
    }

    const realFactsSummary = realBriefing.items.slice(0, 10).map((it, idx) => 
      `${idx + 1}. [${it.category}] ${it.title}: ${it.content} (源: ${it.source})`
    ).join('\n');

    const prompt = `你是一个顶级宏观情报与新闻简报主编。
请基于以下刚刚通过全网真实 API 抓取到的最新第一手资讯（必须以这些真实事实为绝对基准，严禁凭空捏造事实）：
=== 全网最新实时抓取事实库 ===
${realFactsSummary}
=============================

请为主题“${channel}”生成一份结构严谨、客观深刻、提炼精准的“今日核心简报”。
关注关键词：${keywords || '行业核心头条'}
当前时间：${new Date().toISOString()}

要求：
1. 每条严格浓缩为 1-2 句话（含真实事实和核心数据）。
2. 为每条事件提供一个“简短微评/洞察”（20字以内）。
3. 标注数据源出处（保持真实源，如 36氪、MarketWatch、Hacker News、GitHub、CoinGecko、腾讯行情等）。
4. 标注重要性等级："high" 或 "normal"。
5. 输出为标准 JSON 格式：
{
  "quote": "每日晨思金句（富有哲理和启发）",
  "overview": "今日局势30字全局概括",
  "items": [
    {
      "id": "1",
      "category": "分类标签",
      "title": "事件精炼标题",
      "content": "核心事实陈述",
      "aiComment": "AI一句话微评与提炼",
      "source": "真实数据出处",
      "importance": "high 或 normal",
      "tags": ["标签1", "标签2"],
      "deepDive": {
        "context": "事件来龙去脉与背景",
        "impact": "对产业、市场或公众的直接与间接影响",
        "outlook": "未来趋势预判与关键观察点"
      }
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        abortSignal: AbortSignal.timeout(60_000),
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);

    return res.status(200).json({
      success: true,
      source: 'gemini-3.8-flash-grounded',
      data: parsed,
    });
  } catch (error: any) {
    console.error('Gemini Generate Briefing Error:', error);
    // Fallback to pure real news
    try {
      const fallbackReal = await buildRealDailyBriefing((req.body?.channel as ChannelId) || 'all');
      return res.status(200).json({
        success: true,
        source: 'live-api-fallback',
        data: fallbackReal,
      });
    } catch {
      return res.status(500).json({
        success: false,
        error: error?.message || '生成简报失败',
      });
    }
  }
});

// 5. API: Deep Dive for a specific news item
app.post('/api/briefing/deep-dive', async (req: Request, res: Response) => {
  try {
    const title = inputString(req.body?.title, 300);
    const content = inputString(req.body?.content, 5000);
    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'title and content are required.' });
    }
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: false,
        source: 'fallback',
        message: 'GEMINI_API_KEY 未配置，使用系统预设深度解析',
      });
    }

    const prompt = `请对以下真实新闻事件进行专业战略级深度解读：
事件标题：${title}
事件内容：${content}

请以权威分析师视角，输出 JSON 结构：
{
  "summary": "50字内核心要点穿透",
  "historicalBackground": "事件来龙去脉与根本动因",
  "stakeholders": ["受影响各方1及对应影响", "受影响各方2及对应影响"],
  "marketImpact": "商业、资本或技术维度的关键传导链条",
  "futureOutlook": "未来1-3个季度的演进推演与核心变量",
  "actionableAdvice": "对从业者、决策者或普通读者的启示建议"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        abortSignal: AbortSignal.timeout(60_000),
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);

    return res.status(200).json({
      success: true,
      source: 'gemini-3.8-flash',
      data: parsed,
    });
  } catch (error: any) {
    console.error('Gemini Deep Dive Error:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '深度研读失败',
    });
  }
});

// 6. API: Bloody Chips Contrarian AI Evaluator
app.post('/api/bloody-chips/evaluate', async (req: Request, res: Response) => {
  try {
    const symbol = inputString(req.body?.symbol, 30) || 'BTC';
    const currentPrice = inputString(req.body?.currentPrice, 40);
    const context = inputString(req.body?.context, 2000);
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: false,
        source: 'fallback',
        message: 'GEMINI_API_KEY 未配置',
      });
    }

    const prompt = `你是一位精通跨市场逆向投资（覆盖加密资产、美股科技及行业龙头、A股核心资产）、衍生品爆仓清算、两融踩踏与机构暗池吸筹的对冲基金首席策略师。
遵循专业机构的“带血筹码与极端错杀扫货（Contrarian Capitulation Sweeper）”四项铁律。
请对标的：“${symbol}”${currentPrice ? ` (当前真实市场报价约 ${currentPrice})` : ''} 进行“带血筹码与抄底赔率”深度研判。
用户补充背景：${context || '处于市场恐慌去杠杆与流动性下杀周期'}

请以专业、冷静、穿透表象的顶级对冲基金研报口吻，返回标准 JSON 数据：
{
  "symbol": "${symbol.toUpperCase()}",
  "verdict": "特级黄金筹码 / 一级优质筹码 / 高贝塔博弈 / 观望谨慎 / 下行飞刀陷阱 之一",
  "bottomFishingScore": 88,
  "liquidationPhase": "当前清算所处阶段（例如：连环多头/融资踩踏末期 / 机构暗池护盘阶段 / 阴跌寻底中）",
  "isFallingKnife": false,
  "coreThesis": "100字内核心结论：为什么这是（或不是）值得捡起的带血黄金筹码",
  "whaleActivity": "机构主力、做市商、大额暗池或北向/巨鲸资金的典型吸收行为特征",
  "retailCapitulation": "散户与杠杆投机客的爆仓割肉/强制平仓现状及情绪表征",
  "dcaLadder": [
    { "stage": "试探底仓 (25-30%)", "priceZone": "建议价格区间", "rationale": "入场触发与吸收逻辑" },
    { "stage": "核心重仓 (40%)", "priceZone": "建议价格区间", "rationale": "极端插针/超卖恐慌挂单" },
    { "stage": "右侧企稳 (30%)", "priceZone": "建议价格区间", "rationale": "放量阳线反包确认加码" }
  ],
  "invalidationLevel": "逻辑失效价格（跌破此位必须无条件止损离场）",
  "historicalAnalogy": "历史上类似大跌洗盘事件及随后反弹复盘",
  "riskWarning": "针对该标的必须防范的最大潜在黑天鹅风险"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        abortSignal: AbortSignal.timeout(60_000),
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);

    return res.status(200).json({
      success: true,
      source: 'gemini-3.8-flash',
      data: parsed,
    });
  } catch (error: any) {
    console.error('Bloody Chips Evaluate Error:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || '带血筹码研判生成失败',
    });
  }
});

// Unknown API routes must answer JSON, not the single-page app HTML.
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Static assets in production
app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Body-parser failures and route errors answer JSON, never an HTML stack page.
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (!err) return next();
  if (res.headersSent) return next(err);
  const status = Number(err.status ?? err.statusCode);
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    res.status(status === 413 ? 413 : 400).json({
      success: false,
      error: status === 413 ? 'Request body is too large.' : 'Malformed JSON request body.',
    });
    return;
  }
  console.error('Unhandled error while serving a request:', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// If executed directly
if (process.env.NODE_ENV === 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
