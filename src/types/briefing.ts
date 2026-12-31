export type ChannelId = 
  | 'all' 
  | 'tech' 
  | 'finance' 
  | 'crypto' 
  | 'dev' 
  | 'sports'
  | 'ai' 
  | 'bloody'
  | 'gaming' 
  | 'history' 
  | 'morning';

export interface ChannelMeta {
  id: ChannelId;
  name: string;
  iconName: string;
  description: string;
  badge?: string;
}

export type MarketCategory = 'crypto' | 'us_stock' | 'a_share';

export interface BloodyChipAsset {
  id: string;
  symbol: string;
  name: string;
  market: MarketCategory;
  marketLabel?: string;
  icon: string;
  currentPrice: string;
  change24h: number;
  drawdownFromAth: number;
  liquidationVol24h: string;
  whaleAccumulationStatus: string;
  whaleNetInflow24h: string;
  fundingRate: string;
  bottomFishingScore: number; // 0-100
  verdict: '特级黄金筹码' | '一级优质筹码' | '高贝塔博弈' | '观望谨慎' | '下行飞刀陷阱';
  statusBadgeColor: string;
  reason: string;
  liquidationZones: {
    highPainZone: string;
    whaleDefenseZone: string;
    breakdownStopLoss: string;
  };
  dcaStrategy: {
    step1: string;
    step2: string;
    step3: string;
  };
  tags: string[];
}

export interface WhaleTransactionAlert {
  id: string;
  timestamp: string;
  whaleName: string;
  market?: MarketCategory;
  action: 'WITHDRAW_TO_COLD_WALLET' | 'LIMIT_BUY_ABSORPTION' | 'OTC_ACCUMULATION';
  actionLabel: string;
  amount: string;
  asset: string;
  usdValue: string;
  destination: string;
  significance: string;
}

export interface BloodyMarketMetrics {
  fearGreedIndex: number;
  fearGreedLabel: string;
  totalLiquidations24h: string;
  longLiquidationPct: number;
  shortLiquidationPct: number;
  liquidatedTradersCount: number;
  dominantFundingRate: string;
  whaleColdWalletInflows24h: string;
  lastUpdated: string;
  macroOverview: {
    cryptoSummary: string;
    usStockSummary: string;
    aShareSummary: string;
    coreThesis: string;
  };
}

export interface DeepDiveData {
  summary?: string;
  context: string;
  impact: string;
  outlook: string;
  stakeholders?: string[];
  actionableAdvice?: string;
}

export interface NewsItem {
  id: string;
  index: number;
  category: string;
  title: string;
  content: string;
  aiComment: string;
  source: string;
  timeAgo?: string;
  importance: 'high' | 'normal';
  tags: string[];
  deepDive: DeepDiveData;
}

export interface DailyBriefing {
  id: string;
  channel: ChannelId;
  channelId?: ChannelId;
  channelName: string;
  dateStr: string;
  lunarStr: string;
  weekdayStr: string;
  weekNum: number;
  quote: string;
  quoteAuthor?: string;
  overview: string;
  noiseFilteredCount: number;
  sourceCount: number;
  estimatedReadTime: string;
  items: NewsItem[];
  generatedAt: string;
  isAiGenerated?: boolean;
}

export interface HotTopicItem {
  rank: number;
  title: string;
  summary?: string;
  description?: string;
  heat: string;
  category?: string;
  url?: string;
  tag?: '爆' | '热' | '新' | '荐';
  timeAgo?: string;
  sourceUrl?: string;
}

export interface HotSourceBoard {
  id: string;
  name: string;
  platform: string;
  logo: string;
  updatedAt: string;
  type?: 'realtime' | 'hottest';
  column?: 'finance' | 'tech' | 'world' | 'china' | 'social';
  homeUrl?: string;
  intervalDesc?: string;
  badge?: string;
  items: HotTopicItem[];
}

export interface DiySubscription {
  id: string;
  name: string;
  keywords: string[];
  sources: string[];
  pushTime: string;
  frequency: 'daily_once' | 'daily_twice' | 'workday';
  channels: {
    email: { enabled: boolean; address: string };
    wechatWork: { enabled: boolean; webhook: string };
    feishu: { enabled: boolean; webhook: string };
    dingtalk: { enabled: boolean; webhook: string };
  };
  lastDelivered?: string;
  status: 'active' | 'paused';
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  originalPrice?: number;
  tag?: string;
  features: string[];
  recommended?: boolean;
  ctaText: string;
}

// 10-Section Aggregated & Deduplicated Matrix Types
export interface MatrixItem {
  id: string;
  rank: number;
  title: string;
  summary: string;
  description?: string;
  source: string;
  sourceId?: string;
  sourceBadge?: string;
  url?: string;
  pubDate?: string;
  timeAgo?: string;
  heat?: string;
  tag?: string;
  category?: string;
  stakeholders?: string[];
  impact?: string;
}

export interface MatrixSection {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
  badge: string;
  sources: string[];
  updatedAt: string;
  itemCount: number;
  items: MatrixItem[]; // aggregated & deduplicated top 50 items
}

export interface MatrixResponse {
  success: boolean;
  sections: MatrixSection[];
  cached: boolean;
  cacheAgeSeconds: number;
  timestamp: string;
  totalItemsCount: number;
  dedupRemovedCount: number;
}
