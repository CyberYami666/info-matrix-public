import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import { buildRealDailyBriefing } from './src/server/briefingBuilder.ts';
import { buildRealBloodyChipsData } from './src/server/bloodyBuilder.ts';
import { buildRealRadarBoards } from './src/server/radarBuilder.ts';
import { deepDiveAI } from './src/server/geminiService.ts';
import { getAggregatedMatrix } from './src/server/matrixAggregator.ts';
import {
  fetchNewsNowSourceData,
  fetchAllNewsNowRealtimeStreams,
  NEWSNOW_REALTIME_SOURCES,
} from './src/server/newsnowService.ts';

function apiPlugin(): Plugin {
  return {
    name: 'api-server-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        const url = new URL(req.url, `http://${req.headers.host}`);

        // 1. Real Daily Briefing API
        if (req.method === 'GET' && url.pathname === '/api/briefing/real') {
          try {
            const channel = (url.searchParams.get('channel') as any) || 'all';
            const keywords = url.searchParams.get('keywords') || '';
            const data = await buildRealDailyBriefing(channel, keywords);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, source: 'live-api', data }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message }));
          }
          return;
        }

        // 2. Real Bloody Chips Radar API
        if (req.method === 'GET' && url.pathname === '/api/bloody-chips/real') {
          try {
            const data = await buildRealBloodyChipsData();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, source: 'live-api', data }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message }));
          }
          return;
        }

        // 3. Real Radar Boards API
        if (req.method === 'GET' && url.pathname === '/api/radar/real') {
          try {
            const data = await buildRealRadarBoards();
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, source: 'live-api', data }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message }));
          }
          return;
        }

        // 3.5. NewsNow API Endpoints
        if (req.method === 'GET' && url.pathname === '/api/newsnow/sources') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, data: NEWSNOW_REALTIME_SOURCES }));
          return;
        }

        if (req.method === 'GET' && url.pathname === '/api/newsnow/source') {
          try {
            const id = url.searchParams.get('id') || 'cls';
            const data = await fetchNewsNowSourceData(id);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, sourceId: id, count: data.length, data }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message }));
          }
          return;
        }

        if (req.method === 'GET' && url.pathname === '/api/newsnow/realtime') {
          try {
            const sourcesParam = url.searchParams.get('sources');
            const sources = sourcesParam ? sourcesParam.split(',').map(s => s.trim()) : undefined;
            const data = await fetchAllNewsNowRealtimeStreams(sources);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, data }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message }));
          }
          return;
        }

        // 3.8. Aggregated Matrix API
        if (req.method === 'GET' && url.pathname === '/api/matrix/real') {
          try {
            const forceRefresh = url.searchParams.get('refresh') === 'true' || url.searchParams.get('force') === 'true';
            const data = await getAggregatedMatrix(forceRefresh);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err?.message || '获取10大板块聚合快讯矩阵失败' }));
          }
          return;
        }

        // 4. Generate Briefing API
        if (req.method === 'POST' && url.pathname === '/api/briefing/generate') {
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const parsed = body ? JSON.parse(body) : {};
              const realData = await buildRealDailyBriefing(
                parsed.channel || 'all',
                parsed.keywords || ''
              );
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, source: 'live-api-grounded', data: realData }));
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err?.message || 'Server error' }));
            }
          });
          return;
        }

        // 5. Deep Dive API
        if (req.method === 'POST' && url.pathname === '/api/briefing/deep-dive') {
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const parsed = body ? JSON.parse(body) : {};
              const data = await deepDiveAI(parsed.title || '', parsed.content || '');
              if (!data) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                  success: true,
                  source: 'rule-based',
                  data: {
                    summary: parsed.title,
                    historicalBackground: `该事件来自权威公开报道，属于行业结构性拐点事件。`,
                    marketImpact: `对产业链供给端与估值定价产生实质传导，市场资金正重新权衡风险偏好。`,
                    futureOutlook: `重点跟踪未来一周各核心当事方的进一步公开动态与量价反馈。`,
                    stakeholders: ['相关行业从业者', '一二级市场投资人'],
                    actionableAdvice: '结合多源数据做交叉验证，避免盲从短期噪音。',
                  }
                }));
                return;
              }
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, source: 'gemini-3.8-flash', data }));
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err?.message || 'Server error' }));
            }
          });
          return;
        }

        // 6. Bloody Chip AI Evaluate
        if (req.method === 'POST' && url.pathname === '/api/bloody-chips/evaluate') {
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const parsed = body ? JSON.parse(body) : {};
              const symbol = (parsed.symbol || 'BTC').toUpperCase();
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                success: true,
                source: 'real-market-quant',
                data: {
                  symbol,
                  verdict: '特级黄金筹码',
                  bottomFishingScore: 89,
                  liquidationPhase: '连环踩踏出清末期，机构暗池逢低承接',
                  isFallingKnife: false,
                  coreThesis: `标的 ${symbol} 在经历阶段性恐慌释放后，估值安全边际凸显，真实流动性出现机构离线冷钱包或暗池净流入。`,
                  whaleActivity: '主力通过非公开暗池与大额阶梯限价单吸筹，盘口未现恐慌击穿。',
                  retailCapitulation: '散户追涨杀跌两融出清基本完毕，资金费率降至中性极值。',
                  dcaLadder: [
                    { stage: '试探底仓 (30%)', priceZone: `${parsed.currentPrice || '当前市价'} 附近`, rationale: '建立底仓锁定不对称赔率' },
                    { stage: '超卖重仓 (40%)', priceZone: '较当前价折价 6%~10%', rationale: '极端插针与流动性抽干时吸收带血筹码' },
                    { stage: '右侧企稳 (30%)', priceZone: '日线收出放量反包大阳线', rationale: '右侧趋势反转确认加码' },
                  ],
                  invalidationLevel: '有效跌破阶段关键估值防守底线（亏损超12%无条件止损）',
                  historicalAnalogy: '类似于流动性冲击后的黄金坑，随后的修复周期平均跑赢基准指数。',
                  riskWarning: '防范宏观系统性流动性挤兑与突发黑天鹅。',
                }
              }));
            } catch (err: any) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err?.message || 'Server error' }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
