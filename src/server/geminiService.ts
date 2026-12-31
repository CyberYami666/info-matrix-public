import { GoogleGenAI } from '@google/genai';

export function getGeminiClient() {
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

export async function generateBriefingAI(channel: string, keywords: string, date: string) {
  const ai = getGeminiClient();
  if (!ai) {
    return null;
  }

  const channelMap: Record<string, string> = {
    all: '今日24小时全网热点与焦点大事件（聚焦微博热搜头条、知乎全民热榜、权威时政与社会重大公共议题，杜绝单一行业过度倾斜）',
    tech: '前沿硬科技、半导体芯片、生成式AI大模型与算力生态',
    sports: '足球五大联赛、欧冠联赛、NBA、网球大满贯、国乒及全球体坛快讯',
    finance: '全球宏观经济、A股美股、央行政策与产业资本',
    dev: '开发者生态、开源框架、架构设计与GitHub热榜',
    crypto: '数字资产、区块链与Web3监管发展',
    ai: '前沿硬科技、半导体芯片、生成式AI大模型与算力生态',
  };

  const targetTopic = channelMap[channel] || channel;

  const prompt = `你是一个顶级宏观情报与新闻简报主编（兼具彭博商业周刊和今日简报风格）。
请为主题“${targetTopic}”生成一份结构严谨、客观深刻的“今日核心简报”。
关注关键词：${keywords || '行业核心头条'}
当前基准时间：${date}

要求：
1. 精选 10 到 15 条高价值核心事件，每条严格浓缩为 1-2 句话（含事实和核心数据）。
2. 为每条事件提供一个“简短微评/洞察”（20字以内）。
3. 标注数据源出处（例如：路透社、36氪、知乎热榜、GitHub、华尔街见闻、财新等）。
4. 标注重要性等级："high" 或 "normal"。
5. 输出标准严格的 JSON 格式：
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
      "source": "数据出处",
      "importance": "high",
      "tags": ["标签1", "标签2"],
      "deepDive": {
        "context": "事件来龙去脉与历史背景",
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
    },
  });

  return JSON.parse(response.text || '{}');
}

export async function deepDiveAI(title: string, content: string) {
  const ai = getGeminiClient();
  if (!ai) {
    return null;
  }

  const prompt = `请对以下新闻事件进行专业战略级深度研判：
事件标题：${title}
事件内容：${content}

请输出严格 JSON 格式：
{
  "summary": "50字内核心穿透总结",
  "historicalBackground": "事件来龙去脉与根本动因",
  "stakeholders": ["核心利益方1及影响", "核心利益方2及影响"],
  "marketImpact": "商业、资本或技术维度的关键传导链条",
  "futureOutlook": "未来1-3个季度的演进推演与核心变量",
  "actionableAdvice": "对从业者、投资人或决策者的启示"
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(response.text || '{}');
}
