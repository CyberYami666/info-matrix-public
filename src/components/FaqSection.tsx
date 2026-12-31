import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'InfoMatrix 每天什么时间生成与推送？',
      a: '官方公版早报每天清晨 06:30 由 AI 自动完成全网 10,000+ 信息源的爬取、去重与智能精要提炼，07:00 前完成全网各频道内容更新。若您在“个性化定制工坊”中设置了专属词库，系统将严格按照您指定的推送时间（如 08:00、08:30 或晚盘 20:30）准时推送到您的企业微信、飞书或邮箱中。'
    },
    {
      q: '已经有那么多新闻客户端或公众号，InfoMatrix 的核心差异在哪？',
      a: '传统新闻客户端高度依赖“推荐算法”和“信息流无底洞”，充满标题党、情绪煽动与广告软文，越刷越焦虑。InfoMatrix 坚持“每天只需 3 分钟，看够 15 条核心事实就走”，通过大模型完成降噪与提炼，每条均配有客观事实、产业背景与未来预判，绝不浪费您的一秒时间。'
    },
    {
      q: '语音早报功能是如何使用的？支持哪些场景？',
      a: '我们在主页顶部和右上方提供了一键收听按钮。无需额外安装任何 App，直接在手机或电脑浏览器中点击播放，即可进行自然的语音朗读，支持 1.0x 至 2.0x 倍速调节，并可自由上下切换。非常适合晨起洗漱、吃早餐、晨跑或开车通勤场景。'
    },
    {
      q: '可以为我们公司团队或特定垂直行业定制专属数据源吗？',
      a: '完全可以！我们的“个性化定制与企业版”支持接入垂直特定信息源（如特定行业监管网站、同行竞品官网动态、行业专利库、外媒智库等），支持多成员团队协作与统一分发，甚至可配置专属品牌头部水印与早报排版模版。'
    },
    {
      q: '支持开具正规发票吗？发票类目是什么？',
      a: '支持。所有付费会员均可在个人中心自助申请开具全额数字化电子普通发票，发票内容开具类目为“*信息技术服务*软件服务费”或“*信息技术服务*技术咨询费”，一般在申请后 1 个工作日内自动发送至指定发票邮箱。'
    },
    {
      q: '简报中的海报长图如何保存并分享给朋友或群聊？',
      a: '点击顶部导航或简报工具栏的“早报海报”按钮，系统会在毫秒级内通过 Canvas 实时渲染出极具质感的高清早报长图，支持【典雅报刊】、【晨曦极简】与【黑金极客】三套设计风格。您可以一键下载 PNG 高清长图直接发朋友圈，也可以一键复制格式优雅的纯文本早报直接粘贴至微信群。'
    }
  ];

  return (
    <section className="py-8 font-sans">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
          <span>常见问答 // FAQ & SPECIFICATION</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
          常见问题与解答
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-sans">
          关于数据源挑选、AI智能提炼逻辑与订阅服务的详细释疑。
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-[#09090b] border border-zinc-800 rounded-sm overflow-hidden transition"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 hover:bg-zinc-900/60 transition"
              >
                <span className="text-xs sm:text-sm font-bold text-zinc-200 font-sans">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-amber-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-1 text-xs text-zinc-400 leading-relaxed border-t border-zinc-800/80 bg-zinc-950/40 font-sans">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
