import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ArrowRight, CornerDownLeft, X } from 'lucide-react';
import { DigitalMode, ParsedSearchQuery, PrecisionOption } from '../types/converter';
import { parseQuickSearch } from '../utils/conversion';

interface CommandSearchBarProps {
  digitalMode: DigitalMode;
  precision: PrecisionOption;
  scientificNotation: boolean;
  onExecuteQuery: (result: ParsedSearchQuery) => void;
}

const EXAMPLE_QUERIES = [
  '10 km to miles',
  '72 f to c',
  '5 bigha to sq ft',
  '512 mb to gb',
  '100 psi to bar',
];

export const CommandSearchBar: React.FC<CommandSearchBarProps> = ({
  digitalMode,
  precision,
  scientificNotation,
  onExecuteQuery,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => parseQuickSearch(query, digitalMode, precision, scientificNotation),
    [query, digitalMode, precision, scientificNotation]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  // Global Cmd+K / Ctrl+K or '/' shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item: ParsedSearchQuery) => {
    onExecuteQuery(item);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = results[activeIndex] ?? results[0];
      if (chosen) handleSelect(chosen);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder='Quick convert: "10 km to miles", "72 f to c", "bigha"...'
          aria-label="Quick search and natural unit conversion"
          aria-expanded={isOpen}
          className="w-full h-10 pl-10 pr-20 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-zinc-950 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-blue-500/20 transition-colors"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden sm:inline-flex items-center gap-0.5 absolute right-3 text-[11px] font-mono text-zinc-400 dark:text-zinc-500 pointer-events-none"
          >
            ⌘K
          </kbd>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg overflow-hidden z-40">
          {query.trim() === '' ? (
            <div className="p-3">
              <p className="px-2 pb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Try a natural conversion or unit name
              </p>
              <div className="flex flex-wrap gap-1.5 px-1">
                {EXAMPLE_QUERIES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => {
                      setQuery(ex);
                      inputRef.current?.focus();
                    }}
                    className="px-2.5 py-1.5 text-xs font-mono rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <ul role="listbox" className="divide-y divide-zinc-100 dark:divide-zinc-800/80 max-h-80 overflow-y-auto">
              {results.map((item, index) => {
                const isSelected = index === activeIndex;
                return (
                  <li key={`${item.type}-${item.categoryId}-${item.fromUnitId ?? ''}-${item.toUnitId ?? ''}-${index}`}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`w-full px-4 py-3 flex items-center justify-between gap-4 text-left transition-colors ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800/80'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {item.label}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                          {item.sublabel}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {item.previewResult ? (
                          <span className="font-mono-tabular text-sm font-semibold text-blue-600 dark:text-blue-400">
                            = {item.previewResult}
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                            Jump <ArrowRight className="w-3 h-3" />
                          </span>
                        )}
                        {isSelected && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 hidden sm:block" />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                No matching units or conversion found for “{query}”.
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                Try formats like “25 kg to lb” or search “Gaj”, “Kelvin”, “PSI”.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
