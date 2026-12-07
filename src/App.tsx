import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Menu, Sun, Moon } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from './data/units';
import {
  CategoryId,
  ConversionHistoryItem,
  DigitalMode,
  FavoritePair,
  ParsedSearchQuery,
  PrecisionOption,
  ThemeMode,
  UserPreferences,
} from './types/converter';
import {
  convertValue,
  formatConvertedNumber,
  validateInput,
} from './utils/conversion';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Sidebar } from './components/Sidebar';
import { CommandSearchBar } from './components/CommandSearchBar';
import { ConverterWorkspace } from './components/ConverterWorkspace';
import { ComparisonTable } from './components/ComparisonTable';
import { HistoryFavoritesPanel } from './components/HistoryFavoritesPanel';
import { CategoryGuide } from './components/CategoryGuide';

const DEFAULT_PREFERENCES: UserPreferences = {
  theme:
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
  precision: 'auto',
  scientificNotation: false,
  digitalMode: 'decimal',
  activeCategory: 'length',
  lastUnitsByCategory: {},
};

export default function App() {
  const [rawPreferences, setPreferences] = useLocalStorage<UserPreferences>(
    'metrik_preferences_v1',
    DEFAULT_PREFERENCES
  );
  const preferences: UserPreferences = {
    ...DEFAULT_PREFERENCES,
    ...(rawPreferences && typeof rawPreferences === 'object' ? rawPreferences : {}),
    lastUnitsByCategory:
      rawPreferences?.lastUnitsByCategory &&
      typeof rawPreferences.lastUnitsByCategory === 'object'
        ? rawPreferences.lastUnitsByCategory
        : {},
  };

  const [rawHistory, setHistory] = useLocalStorage<ConversionHistoryItem[]>(
    'metrik_history_v1',
    []
  );
  const history = Array.isArray(rawHistory) ? rawHistory : [];

  const [rawFavorites, setFavorites] = useLocalStorage<FavoritePair[]>(
    'metrik_favorites_v1',
    [
      {
        id: 'length:km:mi',
        categoryId: 'length',
        fromUnitId: 'km',
        toUnitId: 'mi',
        createdAt: 1,
      },
      {
        id: 'indian-land:il_bigha:il_sqft',
        categoryId: 'indian-land',
        fromUnitId: 'il_bigha',
        toUnitId: 'il_sqft',
        createdAt: 2,
      },
      {
        id: 'temperature:c:f',
        categoryId: 'temperature',
        fromUnitId: 'c',
        toUnitId: 'f',
        createdAt: 3,
      },
    ]
  );
  const favorites = Array.isArray(rawFavorites) ? rawFavorites : [];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeCategory = CATEGORY_MAP[preferences.activeCategory] ?? CATEGORIES[0];
  const storedPair = preferences.lastUnitsByCategory?.[activeCategory.id];
  const fromUnitId =
    storedPair?.from && activeCategory.units.some((u) => u.id === storedPair.from)
      ? storedPair.from
      : activeCategory.defaultFrom;
  const toUnitId =
    storedPair?.to && activeCategory.units.some((u) => u.id === storedPair.to)
      ? storedPair.to
      : activeCategory.defaultTo;

  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromRaw, setFromRaw] = useState<string>('1');
  const [toRaw, setToRaw] = useState<string>(() => {
    const val = convertValue(
      1,
      activeCategory.id,
      fromUnitId,
      toUnitId,
      preferences.digitalMode
    );
    return formatConvertedNumber(
      val,
      preferences.precision,
      preferences.scientificNotation
    );
  });

  const historyTimerRef = useRef<number | null>(null);

  // Apply dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Read initial ?category= query param if present
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category') as CategoryId | null;
    if (catParam && CATEGORY_MAP[catParam] && catParam !== preferences.activeCategory) {
      setPreferences((prev) => ({ ...prev, activeCategory: catParam }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update document title, canonical URL, and og:url dynamically per view
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const baseUrl = window.location.origin + window.location.pathname;
    const canonicalHref =
      activeCategory.id === 'length'
        ? baseUrl
        : `${baseUrl}?category=${encodeURIComponent(activeCategory.id)}`;

    document.title =
      activeCategory.id === 'length'
        ? 'Metrik — All-in-One Unit Converter & Land Area Tool'
        : `${activeCategory.name} Converter — Metrik`;

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', canonicalHref);
    }

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.setAttribute('content', canonicalHref);
    }
  }, [activeCategory]);

  const recordHistory = useCallback(
    (
      catId: CategoryId,
      fUnit: string,
      tUnit: string,
      fVal: string,
      tVal: string,
      dMode: DigitalMode
    ) => {
      if (!fVal.trim() || !tVal.trim()) return;
      setHistory((prev) => {
        const top = prev[0];
        if (
          top &&
          top.categoryId === catId &&
          top.fromUnitId === fUnit &&
          top.toUnitId === tUnit &&
          top.fromValue === fVal &&
          (catId !== 'digital' || top.digitalMode === dMode)
        ) {
          return prev;
        }
        const entry: ConversionHistoryItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          categoryId: catId,
          fromUnitId: fUnit,
          toUnitId: tUnit,
          fromValue: fVal,
          toValue: tVal,
          digitalMode: catId === 'digital' ? dMode : undefined,
          timestamp: Date.now(),
        };
        return [entry, ...prev].slice(0, 10);
      });
    },
    [setHistory]
  );

  const scheduleHistoryRecord = useCallback(
    (
      catId: CategoryId,
      fUnit: string,
      tUnit: string,
      fVal: string,
      tVal: string,
      dMode: DigitalMode
    ) => {
      if (historyTimerRef.current) {
        window.clearTimeout(historyTimerRef.current);
      }
      historyTimerRef.current = window.setTimeout(() => {
        recordHistory(catId, fUnit, tUnit, fVal, tVal, dMode);
      }, 900);
    },
    [recordHistory]
  );

  useEffect(() => {
    return () => {
      if (historyTimerRef.current) {
        window.clearTimeout(historyTimerRef.current);
      }
    };
  }, []);

  // Recompute inactive field when formatting options or digitalMode change
  const recomputeFromState = useCallback(
    (
      side: 'from' | 'to',
      rawF: string,
      rawT: string,
      catId: CategoryId,
      fUnit: string,
      tUnit: string,
      prec: PrecisionOption,
      sci: boolean,
      dMode: DigitalMode
    ) => {
      if (side === 'from') {
        const v = validateInput(rawF, catId, fUnit);
        if (!v.isValid || v.numericValue === null) {
          setToRaw('');
          return;
        }
        const converted = convertValue(v.numericValue, catId, fUnit, tUnit, dMode);
        setToRaw(formatConvertedNumber(converted, prec, sci));
      } else {
        const v = validateInput(rawT, catId, tUnit);
        if (!v.isValid || v.numericValue === null) {
          setFromRaw('');
          return;
        }
        const converted = convertValue(v.numericValue, catId, tUnit, fUnit, dMode);
        setFromRaw(formatConvertedNumber(converted, prec, sci));
      }
    },
    []
  );

  const validation = useMemo(() => {
    return activeSide === 'from'
      ? validateInput(fromRaw, activeCategory.id, fromUnitId)
      : validateInput(toRaw, activeCategory.id, toUnitId);
  }, [activeSide, fromRaw, toRaw, activeCategory.id, fromUnitId, toUnitId]);

  const handleChangeFromValue = (val: string) => {
    setActiveSide('from');
    setFromRaw(val);

    const v = validateInput(val, activeCategory.id, fromUnitId);
    if (!v.isValid || v.numericValue === null) {
      setToRaw('');
      return;
    }

    const converted = convertValue(
      v.numericValue,
      activeCategory.id,
      fromUnitId,
      toUnitId,
      preferences.digitalMode
    );
    const formatted = formatConvertedNumber(
      converted,
      preferences.precision,
      preferences.scientificNotation
    );
    setToRaw(formatted);
    scheduleHistoryRecord(
      activeCategory.id,
      fromUnitId,
      toUnitId,
      val.trim(),
      formatted,
      preferences.digitalMode
    );
  };

  const handleChangeToValue = (val: string) => {
    setActiveSide('to');
    setToRaw(val);

    const v = validateInput(val, activeCategory.id, toUnitId);
    if (!v.isValid || v.numericValue === null) {
      setFromRaw('');
      return;
    }

    const converted = convertValue(
      v.numericValue,
      activeCategory.id,
      toUnitId,
      fromUnitId,
      preferences.digitalMode
    );
    const formatted = formatConvertedNumber(
      converted,
      preferences.precision,
      preferences.scientificNotation
    );
    setFromRaw(formatted);
    scheduleHistoryRecord(
      activeCategory.id,
      fromUnitId,
      toUnitId,
      formatted,
      val.trim(),
      preferences.digitalMode
    );
  };

  const updateCategoryPair = (catId: CategoryId, nextFrom: string, nextTo: string) => {
    setPreferences((prev) => ({
      ...prev,
      activeCategory: catId,
      lastUnitsByCategory: {
        ...prev.lastUnitsByCategory,
        [catId]: { from: nextFrom, to: nextTo },
      },
    }));
  };

  const handleSelectCategory = (catId: CategoryId) => {
    const nextCat = CATEGORY_MAP[catId];
    const pair = preferences.lastUnitsByCategory[catId];
    const nextFrom =
      pair?.from && nextCat.units.some((u) => u.id === pair.from)
        ? pair.from
        : nextCat.defaultFrom;
    const nextTo =
      pair?.to && nextCat.units.some((u) => u.id === pair.to)
        ? pair.to
        : nextCat.defaultTo;

    setPreferences((prev) => ({ ...prev, activeCategory: catId }));
    setActiveSide('from');

    if (typeof window !== 'undefined') {
      const nextUrl =
        catId === 'length'
          ? window.location.pathname
          : `${window.location.pathname}?category=${encodeURIComponent(catId)}`;
      window.history.replaceState(null, '', nextUrl);
    }

    // Keep current valid non-negative number if possible, or reset to 1
    const v = validateInput(fromRaw, catId, nextFrom);
    const nextFromVal =
      fromRaw.trim() !== '' && v.isValid && v.numericValue !== null ? fromRaw : '1';
    const nextNum = Number(nextFromVal);

    setFromRaw(nextFromVal);
    if (Number.isFinite(nextNum)) {
      const converted = convertValue(
        nextNum,
        catId,
        nextFrom,
        nextTo,
        preferences.digitalMode
      );
      setToRaw(
        formatConvertedNumber(
          converted,
          preferences.precision,
          preferences.scientificNotation
        )
      );
    } else {
      setToRaw('');
    }
  };

  const handleChangeFromUnit = (nextFromId: string) => {
    updateCategoryPair(activeCategory.id, nextFromId, toUnitId);
    recomputeFromState(
      activeSide,
      fromRaw,
      toRaw,
      activeCategory.id,
      nextFromId,
      toUnitId,
      preferences.precision,
      preferences.scientificNotation,
      preferences.digitalMode
    );
  };

  const handleChangeToUnit = (nextToId: string) => {
    updateCategoryPair(activeCategory.id, fromUnitId, nextToId);
    recomputeFromState(
      activeSide,
      fromRaw,
      toRaw,
      activeCategory.id,
      fromUnitId,
      nextToId,
      preferences.precision,
      preferences.scientificNotation,
      preferences.digitalMode
    );
  };

  const handleSwap = () => {
    const swappedFromUnit = toUnitId;
    const swappedToUnit = fromUnitId;
    updateCategoryPair(activeCategory.id, swappedFromUnit, swappedToUnit);

    // Keep the user's current active numeric value in the From box and convert to the new To unit
    const currentFromNum = validateInput(fromRaw, activeCategory.id, swappedFromUnit);
    if (fromRaw.trim() === '' || !currentFromNum.isValid || currentFromNum.numericValue === null) {
      setActiveSide('from');
      setFromRaw(toRaw);
      setToRaw(fromRaw);
      return;
    }

    setActiveSide('from');
    const converted = convertValue(
      currentFromNum.numericValue,
      activeCategory.id,
      swappedFromUnit,
      swappedToUnit,
      preferences.digitalMode
    );
    const formatted = formatConvertedNumber(
      converted,
      preferences.precision,
      preferences.scientificNotation
    );
    setToRaw(formatted);
    recordHistory(
      activeCategory.id,
      swappedFromUnit,
      swappedToUnit,
      fromRaw.trim(),
      formatted,
      preferences.digitalMode
    );
  };

  const handleClear = () => {
    setActiveSide('from');
    setFromRaw('');
    setToRaw('');
  };

  const handleChangePrecision = (prec: PrecisionOption) => {
    setPreferences((prev) => ({ ...prev, precision: prec }));
    recomputeFromState(
      activeSide,
      fromRaw,
      toRaw,
      activeCategory.id,
      fromUnitId,
      toUnitId,
      prec,
      preferences.scientificNotation,
      preferences.digitalMode
    );
  };

  const handleToggleScientific = () => {
    const nextSci = !preferences.scientificNotation;
    setPreferences((prev) => ({ ...prev, scientificNotation: nextSci }));
    recomputeFromState(
      activeSide,
      fromRaw,
      toRaw,
      activeCategory.id,
      fromUnitId,
      toUnitId,
      preferences.precision,
      nextSci,
      preferences.digitalMode
    );
  };

  const handleChangeDigitalMode = (mode: DigitalMode) => {
    setPreferences((prev) => ({ ...prev, digitalMode: mode }));
    recomputeFromState(
      activeSide,
      fromRaw,
      toRaw,
      activeCategory.id,
      fromUnitId,
      toUnitId,
      preferences.precision,
      preferences.scientificNotation,
      mode
    );
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = preferences.theme === 'dark' ? 'light' : 'dark';
    setPreferences((prev) => ({ ...prev, theme: nextTheme }));
  };

  const currentPairKey = `${activeCategory.id}:${fromUnitId}:${toUnitId}`;
  const isFavorite = favorites.some((f) => f.id === currentPairKey);

  const handleToggleFavorite = () => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === currentPairKey)) {
        return prev.filter((f) => f.id !== currentPairKey);
      }
      const nextFav: FavoritePair = {
        id: currentPairKey,
        categoryId: activeCategory.id,
        fromUnitId,
        toUnitId,
        createdAt: Date.now(),
      };
      return [nextFav, ...prev];
    });
  };

  const handleExecuteSearch = (result: ParsedSearchQuery) => {
    const cat = CATEGORY_MAP[result.categoryId];
    if (!cat) return;

    const nextFrom = result.fromUnitId ?? cat.defaultFrom;
    const nextTo = result.toUnitId ?? cat.defaultTo;
    updateCategoryPair(cat.id, nextFrom, nextTo);
    setActiveSide('from');

    if (result.type === 'conversion' && result.value !== undefined) {
      const raw = result.rawValue ?? String(result.value);
      const converted = convertValue(
        result.value,
        cat.id,
        nextFrom,
        nextTo,
        preferences.digitalMode
      );
      const formatted = formatConvertedNumber(
        converted,
        preferences.precision,
        preferences.scientificNotation
      );
      setFromRaw(raw);
      setToRaw(formatted);
      recordHistory(cat.id, nextFrom, nextTo, raw, formatted, preferences.digitalMode);
    } else {
      const nextVal = fromRaw.trim() !== '' && Number.isFinite(Number(fromRaw)) ? fromRaw : '1';
      setFromRaw(nextVal);
      const converted = convertValue(
        Number(nextVal),
        cat.id,
        nextFrom,
        nextTo,
        preferences.digitalMode
      );
      setToRaw(
        formatConvertedNumber(
          converted,
          preferences.precision,
          preferences.scientificNotation
        )
      );
    }
  };

  const handleSelectFavorite = (fav: FavoritePair) => {
    updateCategoryPair(fav.categoryId, fav.fromUnitId, fav.toUnitId);
    setActiveSide('from');
    const v = validateInput(fromRaw, fav.categoryId, fav.fromUnitId);
    const valStr = fromRaw.trim() !== '' && v.isValid && v.numericValue !== null ? fromRaw : '1';
    setFromRaw(valStr);
    const converted = convertValue(
      Number(valStr),
      fav.categoryId,
      fav.fromUnitId,
      fav.toUnitId,
      preferences.digitalMode
    );
    setToRaw(
      formatConvertedNumber(
        converted,
        preferences.precision,
        preferences.scientificNotation
      )
    );
  };

  const handleSelectHistory = (item: ConversionHistoryItem) => {
    const nextDigitalMode = item.digitalMode ?? preferences.digitalMode;
    setPreferences((prev) => ({
      ...prev,
      activeCategory: item.categoryId,
      digitalMode: nextDigitalMode,
      lastUnitsByCategory: {
        ...prev.lastUnitsByCategory,
        [item.categoryId]: { from: item.fromUnitId, to: item.toUnitId },
      },
    }));
    setActiveSide('from');
    setFromRaw(item.fromValue);
    const numeric = Number(item.fromValue);
    if (Number.isFinite(numeric)) {
      const converted = convertValue(
        numeric,
        item.categoryId,
        item.fromUnitId,
        item.toUnitId,
        nextDigitalMode
      );
      setToRaw(
        formatConvertedNumber(
          converted,
          preferences.precision,
          preferences.scientificNotation
        )
      );
    } else {
      setToRaw(item.toValue);
    }
  };

  // Base numeric value for ComparisonTable (always reflects "From" unit unless user is actively typing on "To" side with invalid "From")
  const comparisonBaseValue = useMemo(() => {
    const v = validateInput(fromRaw, activeCategory.id, fromUnitId);
    if (v.isValid && v.numericValue !== null) return v.numericValue;
    return null;
  }, [fromRaw, activeCategory.id, fromUnitId]);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Top Bar: 3-zone structure (Brand, Quick Search, Theme Switch) */}
      <header className="sticky top-0 z-30 h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand + Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open categories"
              className="lg:hidden p-2 -ml-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="./"
              onClick={(e) => {
                e.preventDefault();
                handleSelectCategory('length');
              }}
              className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
            >
              Metrik
            </a>
          </div>

          {/* Zone 2: Quick Search & Command Bar */}
          <div className="flex-1 flex justify-center min-w-0">
            <CommandSearchBar
              digitalMode={preferences.digitalMode}
              precision={preferences.precision}
              scientificNotation={preferences.scientificNotation}
              onExecuteQuery={handleExecuteSearch}
            />
          </div>

          {/* Zone 3: Theme Toggle */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={`Switch to ${preferences.theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              {preferences.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-zinc-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Horizontal Category Strip */}
      <div className="lg:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-x-auto">
        <div className="px-4 py-2 flex items-center gap-1.5 min-w-max">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {cat.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout: Sidebar + Content Viewport */}
      <div className="flex-1 flex">
        <Sidebar
          activeCategory={activeCategory.id}
          onSelectCategory={handleSelectCategory}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-8">
            <ConverterWorkspace
              category={activeCategory}
              fromUnitId={fromUnitId}
              toUnitId={toUnitId}
              fromRaw={fromRaw}
              toRaw={toRaw}
              activeSide={activeSide}
              validation={validation}
              precision={preferences.precision}
              scientificNotation={preferences.scientificNotation}
              digitalMode={preferences.digitalMode}
              isFavorite={isFavorite}
              onChangeFromValue={handleChangeFromValue}
              onChangeToValue={handleChangeToValue}
              onChangeFromUnit={handleChangeFromUnit}
              onChangeToUnit={handleChangeToUnit}
              onSwap={handleSwap}
              onClear={handleClear}
              onToggleFavorite={handleToggleFavorite}
              onChangePrecision={handleChangePrecision}
              onToggleScientific={handleToggleScientific}
              onChangeDigitalMode={handleChangeDigitalMode}
            />

            <ComparisonTable
              category={activeCategory}
              baseUnitId={fromUnitId}
              baseNumericValue={comparisonBaseValue}
              precision={preferences.precision}
              scientificNotation={preferences.scientificNotation}
              digitalMode={preferences.digitalMode}
              onSelectTargetUnit={handleChangeToUnit}
            />

            <HistoryFavoritesPanel
              favorites={favorites}
              history={history}
              digitalMode={preferences.digitalMode}
              onSelectFavorite={handleSelectFavorite}
              onRemoveFavorite={(id) =>
                setFavorites((prev) => prev.filter((f) => f.id !== id))
              }
              onSelectHistory={handleSelectHistory}
              onClearHistory={() => setHistory([])}
            />

            <CategoryGuide
              category={activeCategory}
              digitalMode={preferences.digitalMode}
              onSelectCategory={handleSelectCategory}
            />
          </div>

          <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-4">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <p>
                Metrik · Fast, bidirectional unit &amp; Indian land area converter.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="./sitemap.xml"
                  className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                >
                  Sitemap
                </a>
                <span>Press ⌘K or / to quick search</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
