import React from 'react';
import { Star, History, Trash2, ArrowRight, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/units';
import {
  ConversionHistoryItem,
  DigitalMode,
  FavoritePair,
} from '../types/converter';
import { formatDisplayWithSeparators, getUnitDisplayInfo } from '../utils/conversion';

interface HistoryFavoritesPanelProps {
  favorites: FavoritePair[];
  history: ConversionHistoryItem[];
  digitalMode: DigitalMode;
  onSelectFavorite: (fav: FavoritePair) => void;
  onRemoveFavorite: (id: string) => void;
  onSelectHistory: (item: ConversionHistoryItem) => void;
  onClearHistory: () => void;
}

function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ts).toLocaleDateString();
}

export const HistoryFavoritesPanel: React.FC<HistoryFavoritesPanelProps> = ({
  favorites,
  history,
  digitalMode,
  onSelectFavorite,
  onRemoveFavorite,
  onSelectHistory,
  onClearHistory,
}) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Pinned Favorites */}
      <section aria-labelledby="favorites-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="favorites-heading"
            className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
          >
            <Star className="w-4 h-4 text-amber-500" />
            Pinned unit pairs
          </h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
            {favorites.length} saved
          </span>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          {favorites.length === 0 ? (
            <div className="px-5 py-7 text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                No pinned unit pairs yet.
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                Click “Pin pair” above the converter for one-click access.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {favorites.map((fav) => {
                const cat = CATEGORY_MAP[fav.categoryId];
                const fromUnit = cat?.units.find((u) => u.id === fav.fromUnitId);
                const toUnit = cat?.units.find((u) => u.id === fav.toUnitId);
                if (!cat || !fromUnit || !toUnit) return null;

                const fromInfo = getUnitDisplayInfo(fromUnit, cat.id, digitalMode);
                const toInfo = getUnitDisplayInfo(toUnit, cat.id, digitalMode);

                return (
                  <li
                    key={fav.id}
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectFavorite(fav)}
                      className="flex-1 text-left min-w-0 focus-visible:outline-none"
                    >
                      <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        <span className="truncate">{fromInfo.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{toInfo.name}</span>
                      </div>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                        {cat.shortName} · {fromInfo.symbol} → {toInfo.symbol}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(fav.id)}
                      aria-label={`Unpin ${fromInfo.name} to ${toInfo.name}`}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-red-400 dark:hover:bg-zinc-800 transition-colors shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Recent History (last 10) */}
      <section aria-labelledby="history-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="history-heading"
            className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
          >
            <History className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
            Recent conversions
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear history
            </button>
          )}
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          {history.length === 0 ? (
            <div className="px-5 py-7 text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Your last 10 conversions will appear here.
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                Start typing a value or run a quick search above.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {history.map((item) => {
                const cat = CATEGORY_MAP[item.categoryId];
                const fromUnit = cat?.units.find((u) => u.id === item.fromUnitId);
                const toUnit = cat?.units.find((u) => u.id === item.toUnitId);
                if (!cat || !fromUnit || !toUnit) return null;

                const mode = item.digitalMode ?? digitalMode;
                const fromInfo = getUnitDisplayInfo(fromUnit, cat.id, mode);
                const toInfo = getUnitDisplayInfo(toUnit, cat.id, mode);

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectHistory(item)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors focus-visible:outline-none"
                    >
                      <div className="min-w-0">
                        <div className="font-mono-tabular text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {formatDisplayWithSeparators(item.fromValue)} {fromInfo.symbol}{' '}
                          <span className="text-zinc-400 dark:text-zinc-500">=</span>{' '}
                          <span className="text-blue-600 dark:text-blue-400">
                            {formatDisplayWithSeparators(item.toValue)} {toInfo.symbol}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                          {cat.shortName} · {formatRelativeTime(item.timestamp)}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
