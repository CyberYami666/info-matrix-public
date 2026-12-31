import { NewsItem } from '../types/briefing';

export interface TTSState {
  isPlaying: boolean;
  currentIndex: number;
  rate: number;
  voiceName: string;
}

type TTSCallback = (state: {
  isPlaying: boolean;
  currentIndex: number;
  currentText: string;
}) => void;

class BriefingAudioPlayer {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private items: NewsItem[] = [];
  private currentIndex: number = 0;
  private rate: number = 1.0;
  private isPlaying: boolean = false;
  private listeners: Set<TTSCallback> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public subscribe(cb: TTSCallback) {
    this.listeners.add(cb);
    this.notify();
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    const currentItem = this.items[this.currentIndex];
    const text = currentItem ? `${currentItem.title}。${currentItem.content}` : '';
    for (const cb of this.listeners) {
      cb({
        isPlaying: this.isPlaying,
        currentIndex: this.currentIndex,
        currentText: text,
      });
    }
  }

  public setQueue(items: NewsItem[], startIndex: number = 0) {
    this.stop();
    this.items = items;
    this.currentIndex = Math.max(0, Math.min(startIndex, items.length - 1));
    this.notify();
  }

  public play() {
    if (!this.synth || this.items.length === 0) return;
    if (this.synth.paused) {
      this.synth.resume();
      this.isPlaying = true;
      this.notify();
      return;
    }
    this.speakCurrent();
  }

  public pause() {
    if (!this.synth) return;
    this.synth.pause();
    this.isPlaying = false;
    this.notify();
  }

  public stop() {
    if (!this.synth) return;
    this.synth.cancel();
    this.isPlaying = false;
    this.notify();
  }

  public next() {
    if (this.currentIndex < this.items.length - 1) {
      this.currentIndex++;
      if (this.isPlaying) {
        this.speakCurrent();
      } else {
        this.notify();
      }
    } else {
      this.stop();
    }
  }

  public prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      if (this.isPlaying) {
        this.speakCurrent();
      } else {
        this.notify();
      }
    }
  }

  public jumpTo(index: number) {
    if (index >= 0 && index < this.items.length) {
      this.currentIndex = index;
      this.speakCurrent();
    }
  }

  public setRate(newRate: number) {
    this.rate = newRate;
    if (this.isPlaying) {
      this.speakCurrent();
    }
  }

  private speakCurrent() {
    if (!this.synth || !this.items[this.currentIndex]) return;
    this.synth.cancel();

    const item = this.items[this.currentIndex];
    const textToSpeak = `第 ${this.currentIndex + 1} 条。${item.category}。${item.title}。${item.content}。微评：${item.aiComment}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'zh-CN';
    utterance.rate = this.rate;

    // Pick Chinese voice if available
    const voices = this.synth.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith('zh') || v.lang.includes('CN') || v.name.includes('Chinese'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.onstart = () => {
      this.isPlaying = true;
      this.notify();
    };

    utterance.onend = () => {
      if (this.currentIndex < this.items.length - 1) {
        this.currentIndex++;
        this.speakCurrent();
      } else {
        this.isPlaying = false;
        this.currentIndex = 0;
        this.notify();
      }
    };

    utterance.onerror = (e) => {
      console.warn('TTS playback error or interrupted', e);
      this.isPlaying = false;
      this.notify();
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
    this.isPlaying = true;
    this.notify();
  }

  public getCurrentState() {
    return {
      isPlaying: this.isPlaying,
      currentIndex: this.currentIndex,
      rate: this.rate,
      totalItems: this.items.length,
    };
  }
}

export const briefingAudio = new BriefingAudioPlayer();
