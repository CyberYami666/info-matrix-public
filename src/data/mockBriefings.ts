import { ChannelMeta, PricingPlan } from '../types/briefing';

export const CHANNELS: ChannelMeta[] = [
  { id: 'all', name: '今日热点', iconName: 'Flame', description: '甄选24小时全网焦点大事件，覆盖微博热搜、知乎头条、澎湃核心要闻与联合早报' },
  { id: 'tech', name: '科技与AI', iconName: 'Cpu', description: '前沿硬科技、半导体芯片、生成式AI大模型与算力生态' },
  { id: 'finance', name: '商业财经', iconName: 'TrendingUp', description: '全球资本市场、A股美股、宏观金融与产业' },
  { id: 'crypto', name: '数字资产', iconName: 'Coins', description: '区块链技术、数字货币与全球Web3监管风向' },
  { id: 'dev', name: '开发者态', iconName: 'Code', description: 'GitHub Trending、开源生态、基础架构与工具链' },
  { id: 'sports', name: '体坛快讯', iconName: 'Trophy', description: '全球足球五大联赛、NBA、网球巡回赛与体坛综合焦点' },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'monthly',
    name: '月度会员',
    price: 16,
    period: '/月',
    tag: '基础畅享',
    ctaText: '开启体验',
    features: [
      '解锁官方全部 6 大全网一手主题频道',
      'AI 深度研读与产业背景穿透解析',
      '每日早晚 2 次微信/邮件简报送达',
      '无限制 3 分钟语音晨报高清朗读',
      '高颜值早报朋友圈长图一键导出',
      '全网热搜一手信源雷达实时追踪'
    ]
  },
  {
    id: 'yearly',
    name: '年度会员',
    price: 96,
    period: '/年',
    originalPrice: 192,
    tag: '🔥 额外送 1 个月 (共13个月)',
    recommended: true,
    ctaText: '立即开通',
    features: [
      '包含月度会员全部功能权益',
      '实际享受 13 个月会员权限（立省 50%）',
      '优先体验 Gemini 大模型实时智能生成',
      '专属关键词追踪库（支持配置 15 个）',
      '支持企业微信/飞书/钉钉群机器人定时推送',
      '可开具全额数字化电子普通发票（信息技术服务）'
    ]
  },
  {
    id: 'custom',
    name: '个性化定制与企业版',
    price: 298,
    period: '/年起',
    tag: '团队专属定制',
    ctaText: '定制使用',
    features: [
      '多成员团队管理与统一权限分发',
      '支持自定义企业特定垂直行业爬取数据源',
      '自选关键词矩阵追踪与竞品舆情预警',
      '自由控制推送时间与格式（飞书富文本卡片/Markdown）',
      '专属企业专属水印与定制品牌早报模板',
      '一对一专属客服与技术支持响应'
    ]
  }
];

export const CONTRARIAN_CHIPS_FRAMEWORK = {
  title: '机构级逆向投资心法与带血筹码四项铁律',
  subtitle: '跨越加密、美股与A股的极端流动性枯竭与杠杆踩踏实战扫货体系',
  principles: [
    {
      title: '不接空中飞刀，等恐慌盘放量大长针',
      summary: '在暴跌的第一天盲目抄底往往是当炮灰。真正的“带血黄金筹码”往往出现在连环清算末期——伴随天量爆仓、融资盘集中平仓、期权极度偏度与K线收出巨长下影线。',
      tip: '加密看未平仓量物理清洗20%以上；美股看VIX见顶后回落；A股看两融强制平仓潮尾声。'
    },
    {
      title: '看机构真实底仓流动，不听散户情绪哭嚎',
      summary: '大众舆论极度绝望、普遍看空并开始相互问责时，正是聪明钱无声布局的时刻。重点监控交易所净流出、美股暗池大宗交易与A股北向/险资大额净买入。',
      tip: '散户在恐慌性市价割肉，专业机构在冰山限价单被动捡漏。'
    },
    {
      title: '金字塔分批建仓（30-40-30），拒绝赌徒心态',
      summary: '没有任何人能够精确买在最低点。采用 30% 初仓建立感知、40% 核心仓挂单于极端清算峰值区、30% 右侧放量企稳确认后追加。',
      tip: '留出充足现金子弹是所有对冲基金跨越周期的第一铁律。'
    },
    {
      title: '严格区分“流动性踩踏”与“基本面暴雷”',
      summary: '因宏观流动性抽离、高杠杆多头平仓等系统性踩踏造成的暴跌，是极具价值的“带血黄金筹码”；而因项目暴雷、财务造假或行业逻辑破灭的下跌则是“死神飞刀”，绝不可碰。',
      tip: '只买具有强现金流护城河、垄断壁垒或生态不可替代性的顶级标的。'
    }
  ]
};
