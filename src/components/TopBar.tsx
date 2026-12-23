import React from 'react';
import type { StageTab } from '../lib/types';

interface TopBarProps {
  activeTab: StageTab;
  onSelectTab: (tab: StageTab) => void;
  onQuickExport: () => void;
}

const NAV_ITEMS: Array<{ id: StageTab; label: string }> = [
  { id: 'ideate', label: '1. Ideate' },
  { id: 'script', label: '2. Script' },
  { id: 'direct', label: '3. Direct' },
  { id: 'export', label: '4. Export' },
];

export const TopBar: React.FC<TopBarProps> = ({ activeTab, onSelectTab, onQuickExport }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F5F0]/95 border-b border-[#E4E0D8]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-4 md:gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('ideate');
          }}
          className="font-bold text-base sm:text-lg tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Beanhead Studio
        </a>

        <nav aria-label="Production Stages" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D9432B] text-[#18181B]'
                    : 'border-transparent text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onQuickExport}
            className="px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[#D9432B] rounded-lg hover:bg-[#BF3721] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9432B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Export Video
          </button>
        </div>
      </div>

      {/* Compact mobile stage bar (keeps all 4 stages visible without horizontal clipping) */}
      <nav
        aria-label="Production Stages Mobile"
        className="md:hidden grid grid-cols-4 border-t border-[#EFECE4] px-2"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`py-2 text-xs font-medium text-center border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-[#D9432B] text-[#18181B]'
                  : 'border-transparent text-[#52525B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
