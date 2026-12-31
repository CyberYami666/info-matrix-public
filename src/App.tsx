/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DailyBriefing, NewsItem, ChannelId } from './types/briefing';
import { fetchRealLiveBriefing, fetchOrGenerateBriefing } from './services/api';
import { briefingAudio } from './services/tts';

import { Header, NavTabId } from './components/Header';
import { HomeMatrix } from './components/HomeMatrix';
import { DataOverviewCard } from './components/DataOverviewCard';
import { BriefingFeed } from './components/BriefingFeed';
import { NewsNowStream } from './components/NewsNowStream';
import { BloodyChipsRadar } from './components/BloodyChipsRadar';
import { RadarBoard } from './components/RadarBoard';
import { DiyStudio } from './components/DiyStudio';
import { HowItWorks } from './components/HowItWorks';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { DeepDiveModal } from './components/DeepDiveModal';
import { PosterModal } from './components/PosterModal';

import { Sparkles, ArrowRight, ShieldCheck, Heart, Github, Send, Newspaper } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTabId>('matrix');
  const [currentChannel, setCurrentChannel] = useState<ChannelId>('all');
  const [briefingsMap, setBriefingsMap] = useState<Record<string, DailyBriefing>>({});
  const [isAiRefreshing, setIsAiRefreshing] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [userKeywords, setUserKeywords] = useState('');

  // Modals & Floating Components
  const [selectedDeepDiveItem, setSelectedDeepDiveItem] = useState<NewsItem | null>(null);
  const [isDeepDiveOpen, setIsDeepDiveOpen] = useState(false);
  const [isPosterOpen, setIsPosterOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [isVip, setIsVip] = useState(false);

  // Load real live briefing on startup or channel change
  useEffect(() => {
    let isMounted = true;
    async function loadChannelBriefing() {
      if (briefingsMap[currentChannel]) {
        return;
      }
      setIsAiRefreshing(true);
      try {
        const { briefing } = await fetchRealLiveBriefing(currentChannel);
        if (isMounted && briefing) {
          setBriefingsMap(prev => ({
            ...prev,
            [currentChannel]: briefing,
          }));
        }
      } catch (err) {
        console.error('Error fetching initial live briefing:', err);
      } finally {
        if (isMounted) {
          setIsAiRefreshing(false);
          setIsLoadingInitial(false);
        }
      }
    }
    loadChannelBriefing();
    return () => {
      isMounted = false;
    };
  }, [currentChannel]);

  const currentBriefing = briefingsMap[currentChannel] || {
    id: `placeholder-${currentChannel}`,
    channel: currentChannel,
    channelName: currentChannel === 'all' ? '今日全网综合实时简报' : '实时简报',
    dateStr: `${new Date().getFullYear()}年${new Date().getMonth() + 1}月${new Date().getDate()}日`,
    lunarStr: '',
    weekdayStr: '',
    weekNum: 38,
    quote: '正在从主流权威媒体与行业一线信源聚合实时要闻...',
    overview: '实时资讯获取与分析中，请稍候...',
    noiseFilteredCount: 18450,
    sourceCount: 42,
    estimatedReadTime: '2 分钟',
    items: [],
    generatedAt: '刚刚',
  };

  // Handle Channel Switch
  const handleSelectChannel = (channelId: ChannelId) => {
    setCurrentChannel(channelId);
    if (activeTab !== 'briefing') {
      setActiveTab('briefing');
    }
  };

  // Trigger AI Regeneration / Refresh for Current Channel
  const handleRefreshAI = async (customKeywords?: string) => {
    setIsAiRefreshing(true);
    const keywordsToUse = customKeywords !== undefined ? customKeywords : userKeywords;
    const { briefing } = await fetchOrGenerateBriefing(currentChannel, keywordsToUse);
    setBriefingsMap(prev => ({
      ...prev,
      [currentChannel]: briefing,
    }));
    setIsAiRefreshing(false);
  };

  // When user clicks a trending topic from radar or DIY keywords
  const handleGenerateFromKeyword = (keyword: string) => {
    setUserKeywords(keyword);
    setActiveTab('briefing');
    handleRefreshAI(keyword);
  };

  // Open Deep Dive Dialog
  const handleOpenDeepDive = (item: NewsItem) => {
    setSelectedDeepDiveItem(item);
    setIsDeepDiveOpen(true);
  };

  // Jump to specific audio item
  const handlePlayItem = (index: number) => {
    setIsAudioOpen(true);
    if (currentBriefing.items.length > 0) {
      briefingAudio.setQueue(currentBriefing.items, index);
      briefingAudio.play();
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col font-sans selection:bg-amber-400 selection:text-black">
      {/* Top Navigation */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAudio={() => {
          setIsAudioOpen(true);
          if (currentBriefing.items.length > 0) {
            briefingAudio.setQueue(currentBriefing.items, 0);
            briefingAudio.play();
          }
        }}
        onOpenPoster={() => setIsPosterOpen(true)}
        isVip={isVip}
        onToggleVip={() => setIsVip(!isVip)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        {activeTab === 'matrix' && (
          <HomeMatrix onGenerateBriefing={handleGenerateFromKeyword} />
        )}

        {activeTab === 'briefing' && (
          <div className="space-y-4">
            <DataOverviewCard
              sourceCount={currentBriefing.sourceCount || 42}
              noiseFilteredCount={currentBriefing.noiseFilteredCount || 18450}
              isAiRefreshing={isAiRefreshing}
              itemsCount={currentBriefing.items?.length || 0}
              onRefresh={() => handleRefreshAI()}
            />
            <BriefingFeed
              briefing={currentBriefing}
              currentChannel={currentChannel}
              onSelectChannel={handleSelectChannel}
              onRefreshAI={() => handleRefreshAI()}
              isAiRefreshing={isAiRefreshing}
              isLoading={isLoadingInitial || (isAiRefreshing && (!currentBriefing.items || currentBriefing.items.length === 0))}
              onOpenPoster={() => setIsPosterOpen(true)}
              onOpenAudio={() => {
                setIsAudioOpen(true);
                if (currentBriefing.items.length > 0) {
                  briefingAudio.setQueue(currentBriefing.items, 0);
                  briefingAudio.play();
                }
              }}
              onOpenDeepDive={handleOpenDeepDive}
              onPlayItem={handlePlayItem}
            />
          </div>
        )}

        {(activeTab === 'radar' || activeTab === 'newsnow') && (
          <RadarBoard
            onGenerateCustomBriefing={handleGenerateFromKeyword}
            defaultSubView={activeTab === 'newsnow' ? 'stream' : 'stream'}
          />
        )}

        {activeTab === 'bloody-chips' && (
          <BloodyChipsRadar
            onGoToBriefing={(channel) => {
              setCurrentChannel(channel as ChannelId);
              setActiveTab('briefing');
            }}
          />
        )}

        {activeTab === 'diy' && (
          <DiyStudio onTriggerGenerateWithKeywords={handleGenerateFromKeyword} />
        )}

        {activeTab === 'how-it-works' && <HowItWorks />}

        {activeTab === 'pricing' && (
          <PricingSection
            isVip={isVip}
            onActivateVip={() => setIsVip(true)}
          />
        )}

        {activeTab === 'faq' && <FaqSection />}
      </main>

      {/* Docked Audio Player Station */}
      <AudioPlayerBar
        items={currentBriefing.items}
        isOpen={isAudioOpen}
        onClose={() => setIsAudioOpen(false)}
      />

      {/* Modals */}
      <DeepDiveModal
        item={selectedDeepDiveItem}
        isOpen={isDeepDiveOpen}
        onClose={() => setIsDeepDiveOpen(false)}
      />

      <PosterModal
        briefing={currentBriefing}
        isOpen={isPosterOpen}
        onClose={() => setIsPosterOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#070709] py-6 text-xs font-mono text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-zinc-300 font-bold">InfoMatrix 实时全网信源矩阵</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
