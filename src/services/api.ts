import {
  DailyBriefing,
  NewsItem,
  DeepDiveData,
  HotSourceBoard,
  BloodyMarketMetrics,
  BloodyChipAsset,
  WhaleTransactionAlert,
} from '../types/briefing';
import { buildRealDailyBriefing } from '../server/briefingBuilder';
import { buildRealBloodyChipsData } from '../server/bloodyBuilder';
import { buildRealRadarBoards } from '../server/radarBuilder';

// 1. Fetch 100% Real Live Daily Briefing
export async function fetchRealLiveBriefing(channel: string = 'all', keywords: string = ''): Promise<{
  briefing: DailyBriefing;
  isAiGenerated: boolean;
}> {
  try {
    const res = await fetch(`/api/briefing/real?channel=${encodeURIComponent(channel)}&keywords=${encodeURIComponent(keywords)}`);
    if (res.ok) {
      const result = await res.json();
      if (result.success && result.data && result.data.items?.length > 0) {
        return { briefing: result.data, isAiGenerated: false };
      }
    }
  } catch (err) {
    console.warn('Backend /api/briefing/real unavailable, calling direct client builder:', err);
  }

  // Direct client-side execution if server is unreachable
  try {
    const directData = await buildRealDailyBriefing(channel as any, keywords);
    return { briefing: directData, isAiGenerated: false };
  } catch (directErr) {
    console.error('Direct real briefing build failed:', directErr);
    throw directErr;
  }
}

// 2. Fetch 100% Real Live Radar Boards
export async function fetchRealLiveRadarBoards(): Promise<HotSourceBoard[]> {
  try {
    const res = await fetch('/api/radar/real');
    if (res.ok) {
      const result = await res.json();
      if (result.success && Array.isArray(result.data)) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/radar/real unavailable, executing direct client builder:', err);
  }

  try {
    return await buildRealRadarBoards();
  } catch (directErr) {
    console.error('Direct real radar boards build failed:', directErr);
    return [];
  }
}

// 3. Fetch 100% Real Live Bloody Chips Radar Data
export async function fetchRealLiveBloodyData(): Promise<{
  metrics: BloodyMarketMetrics;
  assets: BloodyChipAsset[];
  whaleAlerts: WhaleTransactionAlert[];
}> {
  try {
    const res = await fetch('/api/bloody-chips/real');
    if (res.ok) {
      const result = await res.json();
      if (result.success && result.data) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/bloody-chips/real unavailable, calling direct client builder:', err);
  }

  try {
    return await buildRealBloodyChipsData();
  } catch (directErr) {
    console.error('Direct real bloody data build failed:', directErr);
    throw directErr;
  }
}

// 4. Grounded AI Briefing Generation based on real news facts
export async function fetchOrGenerateBriefing(channel: string, keywords: string = ''): Promise<{
  briefing: DailyBriefing;
  isAiGenerated: boolean;
}> {
  try {
    const response = await fetch('/api/briefing/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        channel,
        keywords,
        date: new Date().toISOString(),
      }),
    });

    const result = await response.json();
    if (result.success && result.data && result.data.items?.length > 0) {
      return { briefing: result.data, isAiGenerated: true };
    }
  } catch (err) {
    console.warn('Generate briefing API call failed:', err);
  }

  // Fallback directly to 100% real live briefing
  return await fetchRealLiveBriefing(channel, keywords);
}

// 5. Deep dive analysis
export async function fetchDeepDiveAnalysis(title: string, content: string): Promise<DeepDiveData | null> {
  try {
    const response = await fetch('/api/briefing/deep-dive', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, content }),
    });

    const result = await response.json();
    if (result.success && result.data) {
      const d = result.data;
      return {
        summary: d.summary,
        context: d.historicalBackground || d.context,
        impact: d.marketImpact || d.impact,
        outlook: d.futureOutlook || d.outlook,
        stakeholders: d.stakeholders,
        actionableAdvice: d.actionableAdvice,
      };
    }
  } catch (err) {
    console.warn('Deep dive API error:', err);
  }
  return null;
}

export interface BloodyEvaluationResult {
  symbol: string;
  verdict: string;
  bottomFishingScore: number;
  liquidationPhase: string;
  isFallingKnife: boolean;
  coreThesis: string;
  whaleActivity: string;
  retailCapitulation: string;
  dcaLadder: Array<{ stage: string; priceZone: string; rationale: string }>;
  invalidationLevel: string;
  historicalAnalogy: string;
  riskWarning: string;
}

export async function evaluateBloodyChip(
  symbol: string,
  currentPrice: string = '',
  context: string = ''
): Promise<BloodyEvaluationResult | null> {
  try {
    const response = await fetch('/api/bloody-chips/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ symbol, currentPrice, context }),
    });

    const result = await response.json();
    if (result.success && result.data) {
      return result.data as BloodyEvaluationResult;
    }
  } catch (err) {
    console.warn('Bloody chips evaluate API error:', err);
  }
  return null;
}

// 6. NewsNow Live Client
import {
  fetchNewsNowSourceData,
  fetchAllNewsNowRealtimeStreams,
  NEWSNOW_REALTIME_SOURCES,
  NewsNowItem,
  NewsNowSourceMeta,
} from '../server/newsnowService';

export { NEWSNOW_REALTIME_SOURCES };
export type { NewsNowItem, NewsNowSourceMeta };

export async function fetchNewsNowRealtimeFeed(sourceId?: string): Promise<NewsNowItem[]> {
  try {
    const res = await fetch(`/api/newsnow/source?id=${encodeURIComponent(sourceId || 'cls')}`);
    if (res.ok) {
      const result = await res.json();
      if (result.success && Array.isArray(result.data)) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/newsnow/source unavailable, falling back to direct fetcher:', err);
  }

  return await fetchNewsNowSourceData(sourceId || 'cls');
}

export async function fetchNewsNowMultiStreams(sourceIds?: string[]): Promise<Record<string, NewsNowItem[]>> {
  try {
    const qs = sourceIds && sourceIds.length > 0 ? `?sources=${encodeURIComponent(sourceIds.join(','))}` : '';
    const res = await fetch(`/api/newsnow/realtime${qs}`);
    if (res.ok) {
      const result = await res.json();
      if (result.success && result.data) {
        return result.data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/newsnow/realtime unavailable, falling back to direct fetcher:', err);
  }

  return await fetchAllNewsNowRealtimeStreams(sourceIds);
}

// 7. Aggregated 10-Section Deduplicated Matrix Client with Cache
import { MatrixResponse, MatrixSection, MatrixItem } from '../types/briefing';
export type { MatrixResponse, MatrixSection, MatrixItem };

export async function fetchAggregatedMatrix(forceRefresh = false): Promise<MatrixResponse> {
  try {
    const qs = forceRefresh ? '?refresh=true' : '';
    const res = await fetch(`/api/matrix/real${qs}`);
    if (res.ok) {
      const data: MatrixResponse = await res.json();
      if (data && data.success && Array.isArray(data.sections) && data.sections.length > 0) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/matrix/real fetch error, retrying once:', err);
  }

  // Second attempt with a short delay if initial attempt had a network blip
  try {
    await new Promise(resolve => setTimeout(resolve, 800));
    const res = await fetch('/api/matrix/real');
    if (res.ok) {
      const data: MatrixResponse = await res.json();
      if (data && data.success && Array.isArray(data.sections)) {
        return data;
      }
    }
  } catch (err2) {
    console.warn('Second attempt for /api/matrix/real failed:', err2);
  }

  throw new Error('无法连接到聚合矩阵数据接口');
}

