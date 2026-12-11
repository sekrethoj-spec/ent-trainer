import React from 'react';
import { BookOpen, Calculator, Home } from 'lucide-react';

export type NavTab = 'home' | 'history' | 'math';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => {
  const items: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'home',
      label: 'Главная',
      icon: <Home className="size-5" strokeWidth={2} />,
    },
    {
      id: 'history',
      label: 'История',
      icon: <BookOpen className="size-5" strokeWidth={2} />,
    },
    {
      id: 'math',
      label: 'Математика',
      icon: <Calculator className="size-5" strokeWidth={2} />,
    },
  ];

  return (
    <nav
      aria-label="Основная навигация"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-border-warm bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-xl items-center justify-around px-2 py-2">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition-all duration-200 ${
                isActive
                  ? 'text-espresso bg-peach-tint'
                  : 'text-cocoa hover:text-espresso hover:bg-cream-soft'
              }`}
            >
              <span
                className={`transition-transform duration-200 ${
                  isActive ? 'scale-105 text-peach-deep' : ''
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`text-[11px] leading-none ${
                  isActive ? 'font-bold text-espresso' : 'font-medium'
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
