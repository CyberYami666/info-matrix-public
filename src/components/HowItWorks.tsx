import React from 'react';
import { Sparkles, Database, BrainCircuit, Send, Clock, ShieldCheck, Focus, Compass, Zap, Layers } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  return (
    <section className="py-8 space-y-12 font-sans">
      {/* Principle Section */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>AI 驱动的工作原理 // PIPELINE PROTOCOL</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            InfoMatrix 是如何运转的？
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 font-sans leading-relaxed">
            从全网海量信息洪流到一目了然的高价值情报，我们通过三层严密管线完成提炼。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Step 1 */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 relative overflow-hidden group hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xs bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-400 mb-4">
              <Database className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-mono font-bold text-amber-400 mb-1">// STEP 01</div>
            <h3 className="text-base font-bold text-white mb-2 font-display">参考 NewsNow 实时源池监听</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              参考 <strong className="text-amber-300 font-mono">NewsNow (/c/realtime)</strong> 实时开源标准，毫秒级接入财联社电报、华尔街见闻、金十数据、联合早报、36氪快讯与全网热搜，首轮算法过滤 90% 营销水文与重复噪音。
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 relative overflow-hidden group hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xs bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-400 mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-mono font-bold text-amber-400 mb-1">// STEP 02</div>
            <h3 className="text-base font-bold text-white mb-2 font-display">智能语义提炼与交叉核验</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              基于前沿大模型进行多源交叉事实核验，浓缩出 1-2 句核心事实，并提炼关键产业洞察与来龙去脉，确保每条信息真实、客观、含金量高。
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 relative overflow-hidden group hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xs bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-400 mb-4">
              <Send className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-mono font-bold text-amber-400 mb-1">// STEP 03</div>
            <h3 className="text-base font-bold text-white mb-2 font-display">全场景多端极速触达</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              支持 Web 端即开即读、3分钟高保真语音早报随行收听、高颜值朋友圈长图一键生成、企业微信/飞书机器人及邮件自动化定时派发。
            </p>
          </div>
        </div>
      </div>

      {/* 6 Superpowers */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>赋能现代职场与决策者 // CORE CAPABILITIES</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            您的 6 项日常阅读能力升级
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 font-sans leading-relaxed">
            在碎片化时代重新夺回注意力主权，每天节省 1~2 小时无效刷手机时间。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-sans">
          {[
            {
              icon: Clock,
              title: '掌控晨间节奏',
              desc: '洗漱、通勤或早餐的 3 分钟内，迅速掌握全球科技、商业与宏观大势。',
              color: 'text-amber-400',
            },
            {
              icon: ShieldCheck,
              title: '屏蔽垃圾噪音',
              desc: '彻底告别标题党、情绪煽动与虚假营销号，只看经多方交叉印证的核心事实。',
              color: 'text-emerald-400',
            },
            {
              icon: Focus,
              title: '聚焦高阶认知',
              desc: '不再在不同 App 之间疲惫切换，一屏聚合知乎、微博、36氪、GitHub 关键动态。',
              color: 'text-sky-400',
            },
            {
              icon: Compass,
              title: '穿透前因后果',
              desc: '点击“AI深度研判”，洞悉事件前因、利益攸关方与未来1-3季度推演。',
              color: 'text-purple-400',
            },
            {
              icon: Layers,
              title: '定制专属矩阵',
              desc: '自由定义关注的垂直词库，量身定制专属的早晚行业微内参。',
              color: 'text-rose-400',
            },
            {
              icon: Zap,
              title: '社交轻松破局',
              desc: '一键生成高颜值早报海报或纯文本排版，随时在朋友圈与工作群分享专业洞见。',
              color: 'text-amber-400',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-[#09090b] border border-zinc-800 rounded-sm p-5 hover:border-zinc-700 transition"
              >
                <div className={`w-9 h-9 rounded-xs bg-zinc-900 border border-zinc-800 flex items-center justify-center ${item.color} mb-3.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5 font-display">{item.title}</h4>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
