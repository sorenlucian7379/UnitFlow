import React from 'react';
import {
  Ruler,
  Scale,
  Thermometer,
  Square,
  MapPin,
  Beaker,
  Gauge,
  Clock,
  HardDrive,
  Activity,
  Zap,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/units';
import { CategoryId } from '../types/converter';

interface SidebarProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  length: Ruler,
  weight: Scale,
  temperature: Thermometer,
  area: Square,
  'indian-land': MapPin,
  volume: Beaker,
  speed: Gauge,
  time: Clock,
  digital: HardDrive,
  pressure: Activity,
  energy: Zap,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeCategory,
  onSelectCategory,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: CategoryId) => {
    onSelectCategory(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-5 pb-3 flex items-center justify-between lg:hidden border-b border-zinc-200 dark:border-zinc-800">
        <span className="font-display font-semibold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
          Categories
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close category menu"
          className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-3 py-4 flex-1 overflow-y-auto">
        <p className="px-3 mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Measurement categories
        </p>
        <nav aria-label="Unit categories" className="space-y-0.5">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            const isActive = category.id === activeCategory;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelect(category.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-zinc-900 text-white font-medium dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-zinc-200 dark:text-zinc-700'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  />
                  <span className="truncate whitespace-nowrap">{category.name}</span>
                </span>
                <span
                  className={`text-xs tabular-nums shrink-0 ${
                    isActive
                      ? 'text-zinc-300 dark:text-zinc-600'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {category.units.length}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 shadow-xl z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
