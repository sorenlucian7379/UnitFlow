import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Check,
  Star,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import {
  CategoryDefinition,
  DigitalMode,
  PrecisionOption,
  ValidationResult,
} from '../types/converter';
import {
  getConversionFormulaText,
  getUnitDisplayInfo,
} from '../utils/conversion';

interface ConverterWorkspaceProps {
  category: CategoryDefinition;
  fromUnitId: string;
  toUnitId: string;
  fromRaw: string;
  toRaw: string;
  activeSide: 'from' | 'to';
  validation: ValidationResult;
  precision: PrecisionOption;
  scientificNotation: boolean;
  digitalMode: DigitalMode;
  isFavorite: boolean;
  onChangeFromValue: (val: string) => void;
  onChangeToValue: (val: string) => void;
  onChangeFromUnit: (unitId: string) => void;
  onChangeToUnit: (unitId: string) => void;
  onSwap: () => void;
  onClear: () => void;
  onToggleFavorite: () => void;
  onChangePrecision: (p: PrecisionOption) => void;
  onToggleScientific: () => void;
  onChangeDigitalMode: (mode: DigitalMode) => void;
}

const PRECISION_OPTIONS: Array<{ value: PrecisionOption; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 2, label: '2 dec' },
  { value: 4, label: '4 dec' },
  { value: 6, label: '6 dec' },
];

export const ConverterWorkspace: React.FC<ConverterWorkspaceProps> = ({
  category,
  fromUnitId,
  toUnitId,
  fromRaw,
  toRaw,
  activeSide,
  validation,
  precision,
  scientificNotation,
  digitalMode,
  isFavorite,
  onChangeFromValue,
  onChangeToValue,
  onChangeFromUnit,
  onChangeToUnit,
  onSwap,
  onClear,
  onToggleFavorite,
  onChangePrecision,
  onToggleScientific,
  onChangeDigitalMode,
}) => {
  const [copiedSide, setCopiedSide] = useState<'from' | 'to' | null>(null);
  const [swapRotated, setSwapRotated] = useState(false);

  const fromUnit = category.units.find((u) => u.id === fromUnitId) ?? category.units[0];
  const toUnit = category.units.find((u) => u.id === toUnitId) ?? category.units[1] ?? category.units[0];

  const fromInfo = getUnitDisplayInfo(fromUnit, category.id, digitalMode);
  const toInfo = getUnitDisplayInfo(toUnit, category.id, digitalMode);

  const sampleNumeric =
    activeSide === 'from'
      ? validation.isValid && validation.numericValue !== null
        ? validation.numericValue
        : null
      : fromRaw && Number.isFinite(Number(fromRaw))
        ? Number(fromRaw)
        : null;

  const formula = getConversionFormulaText(
    category.id,
    fromUnit.id,
    toUnit.id,
    digitalMode,
    sampleNumeric
  );

  const handleCopy = async (side: 'from' | 'to', value: string, symbol: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedSide(side);
      setTimeout(() => setCopiedSide(null), 1500);
    } catch {
      // Fallback ignored
    }
    void symbol;
  };

  const handleSwapClick = () => {
    setSwapRotated((r) => !r);
    onSwap();
  };

  return (
    <section aria-labelledby="converter-heading" className="space-y-5">
      {/* Category Header & Workspace Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="converter-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 text-balance"
          >
            {category.name}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {category.description}
          </p>
        </div>

        {/* Workspace Controls: Pin Favorite + Digital Mode (if Digital) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {category.id === 'digital' && (
            <div
              role="group"
              aria-label="Digital storage base"
              className="inline-flex items-center p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
            >
              <button
                type="button"
                onClick={() => onChangeDigitalMode('decimal')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  digitalMode === 'decimal'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                Decimal (1000)
              </button>
              <button
                type="button"
                onClick={() => onChangeDigitalMode('binary')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  digitalMode === 'binary'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                Binary (1024)
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isFavorite
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Pinned pair' : 'Pin pair'}
          </button>

          {(fromRaw !== '' || toRaw !== '') && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear input values"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Dual-Panel Bidirectional Converter */}
      <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-stretch">
        {/* FROM Panel */}
        <div
          className={`rounded-xl border bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all ${
            activeSide === 'from' && !validation.error
              ? 'border-zinc-300 dark:border-zinc-700'
              : activeSide === 'from' && validation.error
                ? 'border-red-400 dark:border-red-500/70'
                : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <label
              htmlFor="from-unit-select"
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              From
            </label>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono-tabular">
              {fromInfo.symbol}
            </span>
          </div>

          <select
            id="from-unit-select"
            value={fromUnit.id}
            onChange={(e) => onChangeFromUnit(e.target.value)}
            className="w-full h-11 px-3 mb-4 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15 transition-colors"
          >
            {category.units.map((u) => {
              const info = getUnitDisplayInfo(u, category.id, digitalMode);
              return (
                <option key={u.id} value={u.id}>
                  {info.name} ({info.symbol})
                </option>
              );
            })}
          </select>

          <div className="relative flex items-center">
            <input
              id="from-value-input"
              type="text"
              inputMode="decimal"
              value={fromRaw}
              onChange={(e) => onChangeFromValue(e.target.value)}
              placeholder="0"
              aria-label={`Value in ${fromInfo.name}`}
              className="w-full pr-10 py-2 bg-transparent font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-300 dark:placeholder:text-zinc-700 focus:outline-none"
            />
            {fromRaw && (
              <button
                type="button"
                onClick={() => handleCopy('from', fromRaw, fromInfo.symbol)}
                aria-label={`Copy ${fromInfo.name} value`}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                {copiedSide === 'from' ? (
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {fromUnit.note && (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {fromUnit.note}
            </p>
          )}
        </div>

        {/* Center Swap Button */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwapClick}
            aria-label={`Swap ${fromInfo.name} and ${toInfo.name}`}
            title="Swap units"
            className="w-11 h-11 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center justify-center shadow-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 active:scale-95"
          >
            <ArrowLeftRight
              className={`w-4 h-4 transition-transform duration-200 ${
                swapRotated ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </button>
        </div>

        {/* TO Panel */}
        <div
          className={`rounded-xl border bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all ${
            activeSide === 'to' && !validation.error
              ? 'border-zinc-300 dark:border-zinc-700'
              : activeSide === 'to' && validation.error
                ? 'border-red-400 dark:border-red-500/70'
                : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <label
              htmlFor="to-unit-select"
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              To
            </label>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono-tabular">
              {toInfo.symbol}
            </span>
          </div>

          <select
            id="to-unit-select"
            value={toUnit.id}
            onChange={(e) => onChangeToUnit(e.target.value)}
            className="w-full h-11 px-3 mb-4 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15 transition-colors"
          >
            {category.units.map((u) => {
              const info = getUnitDisplayInfo(u, category.id, digitalMode);
              return (
                <option key={u.id} value={u.id}>
                  {info.name} ({info.symbol})
                </option>
              );
            })}
          </select>

          <div className="relative flex items-center">
            <input
              id="to-value-input"
              type="text"
              inputMode="decimal"
              value={toRaw}
              onChange={(e) => onChangeToValue(e.target.value)}
              placeholder="0"
              aria-label={`Value in ${toInfo.name}`}
              className="w-full pr-10 py-2 bg-transparent font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight text-blue-600 dark:text-blue-400 placeholder:text-zinc-300 dark:placeholder:text-zinc-700 focus:outline-none"
            />
            {toRaw && (
              <button
                type="button"
                onClick={() => handleCopy('to', toRaw, toInfo.symbol)}
                aria-label={`Copy ${toInfo.name} value`}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                {copiedSide === 'to' ? (
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {toUnit.note && (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {toUnit.note}
            </p>
          )}
        </div>
      </div>

      {/* Inline Validation Error or Warning */}
      {validation.error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validation.error}</span>
        </div>
      )}

      {!validation.error && validation.warning && (
        <div
          role="status"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 text-sm"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{validation.warning}</span>
        </div>
      )}

      {/* Formula Display & Precision Controls */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-4 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Formula
          </div>
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
            {formula.summary}
          </p>
          <p className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400 mt-1 truncate">
            {formula.equation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Precision Segmented Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
              Precision
            </span>
            <div
              role="group"
              aria-label="Decimal precision"
              className="inline-flex items-center p-1 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
            >
              {PRECISION_OPTIONS.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => onChangePrecision(opt.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    precision === opt.value
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scientific Notation Toggle */}
          <button
            type="button"
            onClick={onToggleScientific}
            aria-pressed={scientificNotation}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              scientificNotation
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            Scientific (1.2e+3)
          </button>
        </div>
      </div>
    </section>
  );
};
