import React from 'react';

interface NewsCardSkeletonProps {
  count?: number;
}

export const NewsCardSkeleton: React.FC<NewsCardSkeletonProps> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5" id="news-feed-skeleton-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`skeleton-card-${idx}`}
          className="relative bg-[#09090b] border border-zinc-800/90 rounded-sm overflow-hidden flex flex-col justify-between shadow-lg animate-pulse"
        >
          {/* Shimmer sweep effect */}
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-zinc-800/20 to-transparent animate-shimmer pointer-events-none" />

          <div>
            {/* Header Row: Index, Category, Source */}
            <div className="bg-[#0d0d10] border-b border-zinc-800/90 px-4 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                {/* Number badge */}
                <div className="w-8 h-5 rounded-xs bg-zinc-800/90 border border-zinc-700/60" />
                {/* Category tag */}
                <div className="w-14 h-4 rounded-xs bg-zinc-800/70" />
              </div>
              {/* Source tag */}
              <div className="w-20 sm:w-28 h-3.5 rounded-xs bg-zinc-850 bg-zinc-800/50" />
            </div>

            {/* Content Body */}
            <div className="p-4 sm:p-5 space-y-3.5">
              {/* Title: 2 lines */}
              <div className="space-y-2">
                <div
                  className="h-5 bg-zinc-800/90 rounded-xs"
                  style={{ width: `${82 + ((idx * 7) % 15)}%` }}
                />
                {idx % 2 === 0 && (
                  <div className="h-4 bg-zinc-800/60 rounded-xs w-3/5" />
                )}
              </div>

              {/* Fact summary: 3 lines */}
              <div className="space-y-2 pt-1">
                <div className="h-3.5 bg-zinc-800/60 rounded-xs w-full" />
                <div
                  className="h-3.5 bg-zinc-800/60 rounded-xs"
                  style={{ width: `${88 - ((idx * 11) % 18)}%` }}
                />
                <div
                  className="h-3.5 bg-zinc-800/40 rounded-xs"
                  style={{ width: `${55 + ((idx * 9) % 25)}%` }}
                />
              </div>

              {/* Tags row */}
              <div className="flex items-center space-x-1.5 pt-2">
                <div className="w-12 h-4 rounded-xs bg-zinc-800/60" />
                <div className="w-16 h-4 rounded-xs bg-zinc-800/60" />
                <div className="w-10 h-4 rounded-xs bg-zinc-800/40" />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-2.5 bg-[#070709] border-t border-zinc-800/90 flex items-center justify-between gap-2">
            {/* Deep dive button skeleton */}
            <div className="w-28 h-6 rounded-sm bg-zinc-800/80 border border-zinc-800" />

            {/* Action buttons skeleton */}
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-sm bg-zinc-800/50" />
              <div className="w-6 h-6 rounded-sm bg-zinc-800/50" />
              <div className="w-6 h-6 rounded-sm bg-zinc-800/50" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
