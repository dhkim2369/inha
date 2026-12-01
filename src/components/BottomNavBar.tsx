import React from 'react';
import { LayoutGrid, MessageSquare, Store, User, Users } from 'lucide-react';
import { MainTab } from '../types';

interface BottomNavBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

const NAV_ITEMS: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'market', label: '장터', icon: Store },
  { id: 'category', label: '카테고리', icon: LayoutGrid },
  { id: 'talk', label: '캠퍼스톡', icon: Users },
  { id: 'messages', label: '쪽지', icon: MessageSquare },
  { id: 'profile', label: '마이', icon: User },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
    >
      <div className="mx-auto max-w-5xl grid grid-cols-5 h-16 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors cursor-pointer ${
                active ? 'text-[#4F46E5]' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.id === 'messages' && (
                  <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[#FF5A36] ring-2 ring-white" />
                )}
              </div>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
