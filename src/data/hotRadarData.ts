import { HotSourceBoard } from '../types/briefing';

export const NEWSNOW_SOURCE_REFERENCE = {
  name: 'NewsNow Realtime',
  url: 'https://github.com/ourongxing/newsnow',
  desc: '实时新闻热榜架构，集成 40+ 权威财经电报、科技快讯与全网热点探针。',
  intervalRange: '120s ~ 600s 毫秒级流式聚合',
  categories: [
    { id: 'all', label: '全部数据源' },
    { id: 'realtime', label: '实时快讯流' },
    { id: 'finance', label: '宏观与财经 (CLS/Wallstreet/Jin10)' },
    { id: 'tech', label: '科技与开源 (36Kr/IT之家/GitHub)' },
    { id: 'world', label: '全球时局 (联合早报/MKTNews)' },
    { id: 'hottest', label: '全网热榜 (微博/知乎/澎湃)' },
  ]
};

export const HOT_RADAR_BOARDS: HotSourceBoard[] = [
  // --- 1. 实时快讯：财联社电报 (NewsNow /c/realtime 核心源) ---
  {
    id: 'cls',
    name: '财联社 · 7x24 电报',
    platform: '实时快讯 · 宏观/A股',
    logo: '⚡',
    updatedAt: '120秒前更新',
    type: 'realtime',
    column: 'finance',
    homeUrl: 'https://www.cls.cn',
    intervalDesc: '300s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '证监会联合财政部印发科技企业多层次融资创新细则，加大中长期资金入市', heat: '刚刚', tag: '爆', category: '资本政策', timeAgo: '2m' },
      { rank: 2, title: '央行本月超额平价续作5000亿元MLF，银行间流动性充裕平稳跨季', heat: '5分钟前', tag: '热', category: '央行动态', timeAgo: '5m' },
      { rank: 3, title: '工信部：全国在建工业互联网“5G+全连接工厂”突破4000家，加码智能制造', heat: '11分钟前', tag: '新', category: '产业经济', timeAgo: '11m' },
      { rank: 4, title: '多地出台数字资产及数据要素二级交易管理办法，明确合规权属登记机制', heat: '18分钟前', category: '数据要素', timeAgo: '18m' },
      { rank: 5, title: '光伏龙头签订海外百亿级微电网储能供货协议，北美与中东订单饱满', heat: '24分钟前', category: '新能源', timeAgo: '24m' },
      { rank: 6, title: '上海自贸区临港新片区全面放宽外资金融与资管企业持股比例限制', heat: '35分钟前', category: '宏观金融', timeAgo: '35m' }
    ]
  },

  // --- 2. 实时快讯：华尔街见闻 (NewsNow /c/realtime 核心源) ---
  {
    id: 'wallstreetcn',
    name: '华尔街见闻 · 快讯',
    platform: '实时快讯 · 全球宏观',
    logo: '🌐',
    updatedAt: '实时推送中',
    type: 'realtime',
    column: 'finance',
    homeUrl: 'https://wallstreetcn.com/',
    intervalDesc: '300s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '美联储利率点阵图显示年内降息空间进一步明朗，美股股指期货全线飘红', heat: '3分钟前', tag: '爆', category: '全球宏观', timeAgo: '3m' },
      { rank: 2, title: '英伟达 Blackwell 架构芯片新财季出货指引大超买方预期，盘前涨超4%', heat: '8分钟前', tag: '热', category: '美股科技', timeAgo: '8m' },
      { rank: 3, title: '现货黄金持续攀升刷新历史高位，多国央行连续18个月净增持储备', heat: '15分钟前', tag: '热', category: '大宗商品', timeAgo: '15m' },
      { rank: 4, title: '欧洲央行行长：通胀向2%目标收敛轨道稳固，10月会议维持高度政策弹性', heat: '22分钟前', category: '欧央行', timeAgo: '22m' },
      { rank: 5, title: '国际原油期货短线跳水逾1.5%，OPEC+据称或如期逐步解除自愿减产', heat: '31分钟前', category: '大宗商品', timeAgo: '31m' }
    ]
  },

  // --- 3. 实时快讯：金十数据 (NewsNow /c/realtime 核心源) ---
  {
    id: 'jin10',
    name: '金十数据 · 财经快讯',
    platform: '实时快讯 · 央行/汇市',
    logo: '⏱️',
    updatedAt: '实时更新',
    type: 'realtime',
    column: 'finance',
    homeUrl: 'https://www.jin10.com',
    intervalDesc: '600s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '美国上周初请失业金人数录得21.8万人，显示劳动力市场维持高韧性', heat: '4分钟前', tag: '热', category: '经济数据', timeAgo: '4m' },
      { rank: 2, title: '日本央行副行长重申：若经济物价走势符合预期，将继续稳步推进加息步伐', heat: '10分钟前', tag: '新', category: '日央行', timeAgo: '10m' },
      { rank: 3, title: '离岸人民币对美元日内拉升超200点，外资机构加大中国核心资产配置仓位', heat: '19分钟前', category: '外汇市场', timeAgo: '19m' },
      { rank: 4, title: 'COMEX白银期货突破关键阻力位，工业需求与光伏排产拉动供需缺口扩大', heat: '27分钟前', category: '贵金属', timeAgo: '27m' },
      { rank: 5, title: '英国央行维持基准利率在5.00%不变，符合市场普遍预期', heat: '42分钟前', category: '英央行', timeAgo: '42m' }
    ]
  },

  // --- 4. 实时快讯：36氪 (NewsNow /c/realtime 核心源) ---
  {
    id: '36kr',
    name: '36氪 · 24h 快讯',
    platform: '实时快讯 · 创投商业',
    logo: '⚡',
    updatedAt: '实时流更新',
    type: 'realtime',
    column: 'tech',
    homeUrl: 'https://36kr.com',
    intervalDesc: '600s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '存算一体芯片独角兽获数亿美元B轮战略融资，加速端侧AI商业化落地', heat: '6分钟前', tag: '新', category: '投融资', timeAgo: '6m' },
      { rank: 2, title: '欧盟推进数字主权法案，跨国云服务巨头宣布启动本地独立化拆分架构', heat: '14分钟前', tag: '热', category: '海外观察', timeAgo: '14m' },
      { rank: 3, title: '工信部印发低空智联基础设施技术指南，多地低空物流航线进入常态化运营', heat: '26分钟前', category: '产业快讯', timeAgo: '26m' },
      { rank: 4, title: '新一代家庭营养膳食机器人进入量产准备，主打老年慢病食谱个性化定制', heat: '39分钟前', category: '消费科技', timeAgo: '39m' },
      { rank: 5, title: '出海SaaS企业三季度财报亮眼，北美与东南亚市场营收同比翻番', heat: '50分钟前', category: '商业模式', timeAgo: '50m' }
    ]
  },

  // --- 5. 实时快讯：联合早报 (NewsNow /c/realtime 核心源) ---
  {
    id: 'zaobao',
    name: '联合早报 · 国际时事',
    platform: '实时快讯 · 亚太地缘',
    logo: '🌏',
    updatedAt: '半小时前更新',
    type: 'realtime',
    column: 'world',
    homeUrl: 'https://www.zaobao.com',
    intervalDesc: '1800s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '东盟经贸高官会原则性通过数字经济框架协定（DEFA），加速区域跨境数据互信', heat: '20分钟前', tag: '热', category: '东盟时局', timeAgo: '20m' },
      { rank: 2, title: '新加坡金融管理局联合多国主权机构启动后量子密码技术跨国结算实测', heat: '35分钟前', tag: '新', category: '金融科技', timeAgo: '35m' },
      { rank: 3, title: '中欧高层举行新一轮气候变化与清洁能源对话，围绕海运零碳燃料标准展开磋商', heat: '52分钟前', category: '绿色转型', timeAgo: '52m' },
      { rank: 4, title: '亚洲开发银行上调本年度发展中亚太经济体增长预测至5.0%', heat: '1小时前', category: '区域经济', timeAgo: '1h' },
      { rank: 5, title: '亚太半导体供应链重组步伐加快，马来西亚与越南封测产能利用率创新高', heat: '2小时前', category: '半导体', timeAgo: '2h' }
    ]
  },

  // --- 6. 实时快讯：格隆汇 (NewsNow /c/realtime 核心源) ---
  {
    id: 'gelonghui',
    name: '格隆汇 · 市场事件',
    platform: '实时快讯 · 港美A异动',
    logo: '📈',
    updatedAt: '2分钟前更新',
    type: 'realtime',
    column: 'finance',
    homeUrl: 'https://www.gelonghui.com',
    intervalDesc: '120s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '恒生科技指数午后放量涨超3.2%，南向港股通单日净买入突破80亿港元', heat: '刚刚', tag: '爆', category: '港股异动', timeAgo: '1m' },
      { rank: 2, title: '创新药ETF单日申购份额创年内新高，多款国产ADC新药海外授权获里程碑首付款', heat: '7分钟前', tag: '热', category: '生物医药', timeAgo: '7m' },
      { rank: 3, title: '智能座舱龙头获多家头部新能源车企旗舰车型全系定点，订单排产至2027年', heat: '15分钟前', category: '智能汽车', timeAgo: '15m' },
      { rank: 4, title: '存储芯片现货价格连续三周回暖，DDR5及企业级SSD合约价预计四季度调涨10%', heat: '28分钟前', category: '半导体', timeAgo: '28m' }
    ]
  },

  // --- 7. 实时快讯：IT之家 (NewsNow /c/realtime 核心源) ---
  {
    id: 'ithome',
    name: 'IT之家 · 前沿数码',
    platform: '实时快讯 · 硬件/系统',
    logo: '💻',
    updatedAt: '实时更新',
    type: 'realtime',
    column: 'tech',
    homeUrl: 'https://www.ithome.com',
    intervalDesc: '600s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '开源鸿蒙 OpenHarmony 5.0 正式发布，分布式软总线延迟降低40%，支持海量跨设备互联', heat: '5分钟前', tag: '爆', category: '操作系统', timeAgo: '5m' },
      { rank: 2, title: '台积电2nm制程试验线良率突破预期，首批苹果与AMD先进制程产能已提前锁定', heat: '12分钟前', tag: '热', category: '半导体', timeAgo: '12m' },
      { rank: 3, title: '桌面旗舰处理器多核基准测试泄露，新一代NPU单元AI算力突破55 TOPS', heat: '21分钟前', tag: '新', category: '硬件芯片', timeAgo: '21m' },
      { rank: 4, title: 'Linux Kernel 6.12 引入可扩展实时调度器，优化异构大算力多核调度效率', heat: '33分钟前', category: '系统内核', timeAgo: '33m' }
    ]
  },

  // --- 8. 实时快讯：MKTNews 全球市场突发 (NewsNow /c/realtime 核心源) ---
  {
    id: 'mktnews',
    name: 'MKTNews · 市场雷达',
    platform: '实时快讯 · 跨资产脉冲',
    logo: '🚨',
    updatedAt: '实时更新',
    type: 'realtime',
    column: 'world',
    homeUrl: 'https://mktnews.net',
    intervalDesc: '120s 轮询',
    badge: 'NewsNow 核心源',
    items: [
      { rank: 1, title: '全球航运集装箱即期运价指数连降后首次企稳，红海与苏伊士运河通行费率调整', heat: '4分钟前', tag: '热', category: '大宗航运', timeAgo: '4m' },
      { rank: 2, title: '十年期美债收益率下破3.8%关口，交易员加大下半年流动性宽松幅度定价', heat: '9分钟前', tag: '新', category: '债券利率', timeAgo: '9m' },
      { rank: 3, title: '比特币突破重要阻力区间，链上衍生品爆仓空单激增突破1.2亿美元', heat: '16分钟前', category: '加密资产', timeAgo: '16m' }
    ]
  },

  // --- 9. 全网热榜：GitHub Trending (代码开源与开发者) ---
  {
    id: 'github',
    name: 'GitHub Trending',
    platform: '全网热榜 · 全球开源',
    logo: '🐙',
    updatedAt: '今日热度',
    type: 'hottest',
    column: 'tech',
    homeUrl: 'https://github.com',
    intervalDesc: '日榜更新',
    badge: '全网热榜',
    items: [
      { rank: 1, title: 'nano-rag/lightweight-vector-db：超轻量单机百万QPS纯C/Rust向量检索库', heat: '★ 12,480', tag: '爆', category: 'Database' },
      { rank: 2, title: 'agent-mesh/orchestrator：支持72小时自主运转的企业级多Agent协同总线', heat: '★ 8,920', tag: '热', category: 'AI Agent' },
      { rank: 3, title: 'open-embodied/tactile-vision：工业级触视觉多模态机械臂控制开放框架', heat: '★ 7,310', tag: '新', category: 'Robotics' },
      { rank: 4, title: 'deep-reasoning/cot-interpretability：大模型思维链内部神经元激活可解释工具', heat: '★ 5,420', category: 'AI Tools' },
      { rank: 5, title: 'modern-editorial/canvas-poster：跨平台高性能日历早报长图排版生成套件', heat: '★ 4,190', category: 'Frontend' }
    ]
  },

  // --- 10. 全网热榜：知乎热榜 (深度问答与讨论) ---
  {
    id: 'zhihu',
    name: '知乎 · 全站热榜',
    platform: '全网热榜 · 深度问答',
    logo: '💡',
    updatedAt: '10分钟前更新',
    type: 'hottest',
    column: 'china',
    homeUrl: 'https://www.zhihu.com',
    intervalDesc: '600s 轮询',
    badge: '全网热榜',
    items: [
      { rank: 1, title: '如何看待具身智能基座模型全面开源对工业自动化产生的影响？', heat: '1850万热度', tag: '热', category: 'AI技术' },
      { rank: 2, title: '央行最新释放流动性，对第四季度普通人资产配置意味着什么？', heat: '1420万热度', tag: '热', category: '经济金融' },
      { rank: 3, title: '光电合封CPO技术为何被视为下一代AI算力中心的分水岭？', heat: '1100万热度', tag: '新', category: '硬件架构' },
      { rank: 4, title: '有哪些看似普通却极具历史深意的人类科技转折点？', heat: '890万热度', category: '人文历史' },
      { rank: 5, title: '从工程角度分析全固态电池量产普及还需迈过哪些门槛？', heat: '750万热度', category: '新材料' },
      { rank: 6, title: '长程多智能体架构如何避免上下文遗忘和逻辑漂移？', heat: '620万热度', category: '开发者' }
    ]
  },

  // --- 11. 全网热榜：微博热搜 (公众焦点与民生) ---
  {
    id: 'weibo',
    name: '微博 · 实时热搜',
    platform: '全网热榜 · 社交公众',
    logo: '🔥',
    updatedAt: '5分钟前更新',
    type: 'hottest',
    column: 'china',
    homeUrl: 'https://weibo.com',
    intervalDesc: '120s 轮询',
    badge: '全网热榜',
    items: [
      { rank: 1, title: '自贸区提升战略全面落地多项便民利企试点', heat: '489.2万', tag: '爆', category: '宏观' },
      { rank: 2, title: '百亿年误差一秒超高精度量子时钟正式并网', heat: '392.1万', tag: '热', category: '科技' },
      { rank: 3, title: '存量房贷下调实施细则出台，百万贷款月供显著减负', heat: '320.5万', tag: '热', category: '民生' },
      { rank: 4, title: '新一轮绿色智能家电数码以旧换新直减补贴开启', heat: '280.9万', tag: '新', category: '消费' },
      { rank: 5, title: '全固态动力电池零下30度低温极寒长续航实测', heat: '210.4万', tag: '荐', category: '汽车' }
    ]
  },

  // --- 12. 全网热榜：澎湃新闻 (严肃政经与深度报道) ---
  {
    id: 'thepaper',
    name: '澎湃新闻 · 今日热榜',
    platform: '全网热榜 · 深度调查',
    logo: '📰',
    updatedAt: '15分钟前更新',
    type: 'hottest',
    column: 'china',
    homeUrl: 'https://www.thepaper.cn',
    intervalDesc: '今日热榜',
    badge: '全网热榜',
    items: [
      { rank: 1, title: '全国多省份公布前三季度重大项目投资清单，高技术制造业领跑增长', heat: '热榜第1', tag: '爆', category: '宏观经济' },
      { rank: 2, title: '交通运输部：智慧交通大脑在长三角五大综合枢纽实现跨域联动调度', heat: '热榜第2', tag: '热', category: '基础设施' },
      { rank: 3, title: '国家自然科学基金增设青年交叉科学专项，重点倾斜前沿算力与生命科学', heat: '热榜第3', tag: '新', category: '科研教育' },
      { rank: 4, title: '三江源国家公园生态水系监测卫星遥感数据显示植被覆盖度达历史高位', heat: '热榜第4', category: '生态环保' }
    ]
  }
];
