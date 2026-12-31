import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, X, Headphones, Gauge } from 'lucide-react';
import { briefingAudio } from '../services/tts';
import { NewsItem } from '../types/briefing';

interface AudioPlayerBarProps {
  items: NewsItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ items, isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [speed, setSpeed] = useState(1.0);

  useEffect(() => {
    if (items.length > 0) {
      briefingAudio.setQueue(items, 0);
    }
  }, [items]);

  useEffect(() => {
    const unsubscribe = briefingAudio.subscribe(state => {
      setIsPlaying(state.isPlaying);
      setCurrentIndex(state.currentIndex);
      setCurrentText(state.currentText);
    });
    return unsubscribe;
  }, []);

  if (!isOpen && !isPlaying) return null;

  const currentItem = items[currentIndex] || items[0];

  const handleTogglePlay = () => {
    if (isPlaying) {
      briefingAudio.pause();
    } else {
      briefingAudio.play();
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    briefingAudio.setRate(newSpeed);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-4 transition-all duration-300">
      <div className="bg-[#09090b]/98 border border-zinc-700/80 shadow-2xl shadow-black/80 backdrop-blur-xl rounded-sm p-3 sm:p-3.5 text-white">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Info & Audio Waveform */}
          <div className="flex items-center space-x-3 w-full sm:w-auto overflow-hidden">
            <div className="w-9 h-9 rounded-sm bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
              <Headphones className={`w-4 h-4 text-amber-400 ${isPlaying ? 'animate-pulse' : ''}`} />
            </div>
            
            <div className="min-w-0 flex-1 font-mono">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                  AUDIO TELEMETRY · {currentIndex + 1}/{items.length}
                </span>
                {currentItem?.category && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-xs bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {currentItem.category}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-sans font-medium text-zinc-200 truncate mt-0.5">
                {currentItem?.title || '今日早报简报待收听...'}
              </p>
            </div>

            {/* Visualizer Wave Bars */}
            <div className="hidden md:flex items-center space-x-1 h-5 shrink-0">
              {[40, 70, 90, 60, 80, 100, 50, 85].map((height, i) => (
                <div
                  key={i}
                  className="w-1 bg-amber-400 rounded-xs transition-all duration-150"
                  style={{
                    height: isPlaying ? `${Math.max(15, (height * (Math.sin(Date.now() / 150 + i) + 1.2)) / 2.2)}%` : '20%',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Center: Controls */}
          <div className="flex items-center space-x-2 font-mono">
            <button
              id="btn-tts-prev"
              onClick={() => briefingAudio.prev()}
              className="p-1.5 rounded-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              title="上一条"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              id="btn-tts-play-pause"
              onClick={handleTogglePlay}
              className="w-8 h-8 rounded-sm bg-amber-400 hover:bg-amber-300 text-black flex items-center justify-center font-bold shadow-xs shadow-amber-500/20 transition transform active:scale-95"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black ml-0.5" />}
            </button>

            <button
              id="btn-tts-next"
              onClick={() => briefingAudio.next()}
              className="p-1.5 rounded-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              title="下一条"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {/* Speed Pills */}
            <div className="flex items-center space-x-1 bg-zinc-900 border border-zinc-800 rounded-sm p-0.5 text-xs">
              <Gauge className="w-3 h-3 text-zinc-500 ml-1" />
              {[1.0, 1.25, 1.5, 2.0].map(s => (
                <button
                  key={s}
                  onClick={() => handleSpeedChange(s)}
                  className={`px-1.5 py-0.5 rounded-xs text-[10px] font-mono transition ${
                    speed === s ? 'bg-amber-400 text-black font-bold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Right: Close / Dismiss */}
          <div className="flex items-center space-x-2">
            <button
              id="btn-tts-close"
              onClick={() => {
                briefingAudio.stop();
                onClose();
              }}
              className="p-1.5 rounded-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress indicator */}
        <div className="w-full bg-zinc-800 h-1 rounded-none mt-2 overflow-hidden">
          <div
            className="bg-amber-400 h-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / Math.max(1, items.length)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
