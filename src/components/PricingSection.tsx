import React, { useState } from 'react';
import { Check, Sparkles, Crown, Zap, ShieldCheck } from 'lucide-react';
import { PRICING_PLANS } from '../data/mockBriefings';

interface PricingSectionProps {
  isVip: boolean;
  onActivateVip: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ isVip, onActivateVip }) => {
  const [activatedSuccess, setActivatedSuccess] = useState(false);

  const handleSelectPlan = (planId: string) => {
    onActivateVip();
    setActivatedSuccess(true);
    setTimeout(() => setActivatedSuccess(false), 5000);
  };

  return (
    <section className="py-8 font-sans">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Crown className="w-3.5 h-3.5 text-amber-400" />
          <span>透明平价 // SUBSCRIPTION TIERS</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
          简单透明的订阅体系
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 mt-2 font-sans leading-relaxed">
          一杯咖啡钱，即可拥有 365 天无限制全网情报内参、语音朗读与多端自动化投递服务。
        </p>

        {isVip && (
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>当前为 VIP 会员状态，享有全部频道与 AI 深度研判特权</span>
          </div>
        )}
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {PRICING_PLANS.map(plan => {
          const isHighlight = plan.recommended;
          return (
            <div
              key={plan.id}
              className={`relative rounded-sm p-6 flex flex-col justify-between transition-all ${
                isHighlight
                  ? 'bg-[#0c0c0e] border-2 border-amber-400/80 shadow-2xl z-10'
                  : 'bg-[#09090b] border border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {plan.tag && (
                <div
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-xs text-[10px] font-mono uppercase font-bold tracking-wider ${
                    isHighlight
                      ? 'bg-amber-400 text-black shadow-md'
                      : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                  }`}
                >
                  {plan.tag}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white font-display">{plan.name}</h3>
                  {isHighlight && <Sparkles className="w-4 h-4 text-amber-400" />}
                </div>

                <div className="flex items-baseline space-x-1 mb-6 font-mono">
                  <span className="text-xs font-semibold text-zinc-400">¥</span>
                  <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-xs text-zinc-400">{plan.period}</span>
                  {plan.originalPrice && (
                    <span className="text-xs text-zinc-500 line-through ml-2">
                      ¥{plan.originalPrice}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 pb-6 border-b border-zinc-800">
                  {plan.features.map((feat, i) => (
                    <div key={i} className="flex items-start space-x-2 text-xs text-zinc-300 font-sans">
                      <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isHighlight ? 'text-amber-400' : 'text-emerald-400'}`} />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full py-2.5 rounded-sm text-xs font-mono font-bold transition duration-150 ${
                    isHighlight
                      ? 'bg-amber-400 hover:bg-amber-300 text-black'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
                  }`}
                >
                  {isVip && isHighlight ? '已开通 · 立即续费' : plan.ctaText}
                </button>
                <p className="text-[10px] font-mono text-center text-zinc-500 mt-2.5">
                  企业微信/支付宝支付 · 支持正规电子发票
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {activatedSuccess && (
        <div className="mt-6 max-w-xl mx-auto p-3.5 rounded-sm bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-center text-xs font-mono flex items-center justify-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>VIP 会员权益已成功开通激活，全部频道与 AI 深度研判畅享！</span>
        </div>
      )}
    </section>
  );
};
