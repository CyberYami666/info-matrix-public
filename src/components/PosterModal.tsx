import React, { useRef, useState, useEffect } from 'react';
import { X, Download, Copy, Check, Palette, Sparkles, Image as ImageIcon } from 'lucide-react';
import { DailyBriefing } from '../types/briefing';

interface PosterModalProps {
  briefing: DailyBriefing;
  isOpen: boolean;
  onClose: () => void;
}

type PosterTheme = 'classic' | 'minimal' | 'darkgold';

export const PosterModal: React.FC<PosterModalProps> = ({ briefing, isOpen, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [theme, setTheme] = useState<PosterTheme>('classic');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      renderPosterCanvas();
    }
  }, [isOpen, theme, briefing]);

  if (!isOpen) return null;

  const renderPosterCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsGenerating(true);

    const width = 1080;
    // Calculate dynamic height based on number of items
    const topPadding = 260;
    const itemHeight = 110;
    const bottomPadding = 240;
    const displayItems = briefing.items.slice(0, 10);
    const height = topPadding + displayItems.length * itemHeight + bottomPadding;

    canvas.width = width;
    canvas.height = height;

    // Theme backgrounds
    if (theme === 'classic') {
      // Warm vintage newspaper tone
      ctx.fillStyle = '#f6f4ee';
      ctx.fillRect(0, 0, width, height);

      // Subtle texture border
      ctx.strokeStyle = '#2c2523';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, width - 60, height - 60);

      ctx.strokeStyle = '#e0dad0';
      ctx.lineWidth = 1;
      ctx.strokeRect(40, 40, width - 80, height - 80);
    } else if (theme === 'minimal') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Clean soft border
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, width - 60, height - 60);
    } else {
      // Dark Gold / Cyber
      ctx.fillStyle = '#0e111a';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#332a15';
      ctx.lineWidth = 3;
      ctx.strokeRect(30, 30, width - 60, height - 60);
    }

    // Top Brand & Date Header
    let textColor = '#1a1a1a';
    let subTextColor = '#555555';
    let accentColor = '#b91c1c'; // Red stamp
    let cardBg = '#ece8de';

    if (theme === 'darkgold') {
      textColor = '#f8fafc';
      subTextColor = '#94a3b8';
      accentColor = '#f59e0b';
      cardBg = '#161b26';
    } else if (theme === 'minimal') {
      textColor = '#0f172a';
      subTextColor = '#64748b';
      accentColor = '#6366f1';
      cardBg = '#f8fafc';
    }

    // Header Title
    ctx.fillStyle = textColor;
    ctx.font = 'bold 56px "Noto Serif SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('今 日 简 报', width / 2, 110);

    // English Subtitle
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = subTextColor;
    ctx.fillText('TODAY\'S BRIEFING · INTELLIGENCE DIGEST', width / 2, 145);

    // Decorative divider
    ctx.beginPath();
    ctx.moveTo(80, 165);
    ctx.lineTo(width - 80, 165);
    ctx.strokeStyle = theme === 'darkgold' ? '#262f40' : '#d1cbbe';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Date & Lunar row
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillStyle = accentColor;
    ctx.textAlign = 'left';
    ctx.fillText(`${briefing.dateStr}  ${briefing.weekdayStr} · ${briefing.lunarStr}`, 80, 205);

    ctx.textAlign = 'right';
    ctx.fillStyle = subTextColor;
    ctx.fillText(`第 ${briefing.weekNum} 周 · 3分钟极速速览`, width - 80, 205);

    // Quote Box
    ctx.fillStyle = cardBg;
    roundRect(ctx, 80, 225, width - 160, 80, 12);
    ctx.fill();

    ctx.font = 'italic 20px "Noto Serif SC", serif';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'left';
    const quoteText = `“ ${briefing.quote} ”`;
    wrapText(ctx, quoteText, 110, 260, width - 220, 28);

    // Items list
    let currentY = 340;
    displayItems.forEach((item, idx) => {
      // Item Box
      ctx.fillStyle = theme === 'darkgold' ? '#141822' : theme === 'minimal' ? '#ffffff' : '#fcfbf7';
      roundRect(ctx, 80, currentY, width - 160, 95, 10);
      ctx.fill();
      ctx.strokeStyle = theme === 'darkgold' ? '#222938' : '#e2dcce';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Number badge
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 100, currentY + 35);

      // Category Pill
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = theme === 'darkgold' ? '#38bdf8' : '#4338ca';
      ctx.fillText(`【${item.category}】`, 140, currentY + 35);

      // Title
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillStyle = textColor;
      const titleSnippet = item.title.length > 36 ? item.title.slice(0, 36) + '...' : item.title;
      ctx.fillText(titleSnippet, 230, currentY + 35);

      // Content preview
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillStyle = subTextColor;
      const contentSnippet = item.content.length > 55 ? item.content.slice(0, 55) + '...' : item.content;
      ctx.fillText(contentSnippet, 100, currentY + 68);

      currentY += itemHeight;
    });

    // Bottom Stamp & Watermark
    const footerY = height - 120;
    ctx.beginPath();
    ctx.moveTo(80, footerY);
    ctx.lineTo(width - 80, footerY);
    ctx.strokeStyle = theme === 'darkgold' ? '#262f40' : '#d1cbbe';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = textColor;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('InfoMatrix · 全网实时多源情报精粹', 80, footerY + 45);

    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = subTextColor;
    ctx.fillText('AI 驱动全网 10,000+ 信息源实时提炼 · 每天三分钟知晓天下事', 80, footerY + 75);

    // Decorative Red Seal Stamp
    ctx.save();
    ctx.translate(width - 160, footerY + 45);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 3;
    ctx.strokeRect(-45, -30, 90, 60);
    ctx.font = 'bold 18px "Noto Serif SC", serif';
    ctx.fillStyle = '#b91c1c';
    ctx.textAlign = 'center';
    ctx.fillText('矩阵印', 0, 8);
    ctx.restore();

    setIsGenerating(false);
  };

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const characters = text.split('');
    let line = '';
    let testY = y;

    for (let n = 0; n < characters.length; n++) {
      const testLine = line + characters[n];
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, testY);
        line = characters[n];
        testY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, testY);
  };

  const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `InfoMatrix_${briefing.dateStr}_高清海报.png`;
    link.href = image;
    link.click();
  };

  const handleCopyText = () => {
    const lines = [
      `📰 【InfoMatrix · 每天3分钟知晓天下事】`,
      `📅 ${briefing.dateStr} ${briefing.weekdayStr} (${briefing.lunarStr})`,
      `💡 每日微语：${briefing.quote}`,
      `-----------------------`,
      ...briefing.items.slice(0, 12).map(it => `${it.index}. 【${it.category}】${it.title}。${it.content}`),
      `-----------------------`,
      `✨ 全网多源实时汇聚与AI清洗提炼 · InfoMatrix`
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
      <div className="relative w-full max-w-4xl bg-[#09090b] border border-zinc-800 rounded-sm shadow-2xl overflow-hidden my-6">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-xs bg-zinc-900 border border-zinc-800 text-amber-400">
              <ImageIcon className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white font-display">早报长图与朋友圈海报生成器</h3>
              <p className="text-[11px] text-zinc-400 font-sans">一键渲染高分辨率 PNG 早报长图，支持多模板自由切换</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="p-4 border-b border-zinc-800 bg-[#070709] flex flex-wrap items-center justify-between gap-3 font-mono">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-zinc-400 flex items-center gap-1 font-sans">
              <Palette className="w-3.5 h-3.5" /> 视觉风格：
            </span>
            {(
              [
                { id: 'classic', label: '典雅报刊 (推荐)' },
                { id: 'minimal', label: '晨曦极简' },
                { id: 'darkgold', label: '黑金极客' },
              ] as const
            ).map(t => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`px-2.5 py-1 rounded-xs text-xs transition ${
                  theme === t.id
                    ? 'bg-amber-400 text-black font-bold'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-sm text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 flex items-center gap-1.5 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>复制纯文本</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 rounded-sm text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载高清图片</span>
            </button>
          </div>
        </div>

        {/* Live Canvas Preview */}
        <div className="p-6 max-h-[60vh] overflow-y-auto flex justify-center bg-black/40">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[480px] h-auto shadow-2xl rounded-sm border border-zinc-800"
          />
        </div>
      </div>
    </div>
  );
};
