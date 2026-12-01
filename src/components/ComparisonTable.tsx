import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  CategoryDefinition,
  DigitalMode,
  PrecisionOption,
} from '../types/converter';
import {
  convertValue,
  formatConvertedNumber,
  formatDisplayWithSeparators,
  getUnitDisplayInfo,
} from '../utils/conversion';

interface ComparisonTableProps {
  category: CategoryDefinition;
  baseUnitId: string;
  baseNumericValue: number | null;
  precision: PrecisionOption;
  scientificNotation: boolean;
  digitalMode: DigitalMode;
  onSelectTargetUnit: (unitId: string) => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  category,
  baseUnitId,
  baseNumericValue,
  precision,
  scientificNotation,
  digitalMode,
  onSelectTargetUnit,
}) => {
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null);

  const baseUnit = category.units.find((u) => u.id === baseUnitId) ?? category.units[0];
  const baseInfo = getUnitDisplayInfo(baseUnit, category.id, digitalMode);
  const effectiveValue = baseNumericValue ?? 1;
  const isDefaultSample = baseNumericValue === null;

  const otherUnits = category.units.filter((u) => u.id !== baseUnit.id);

  const handleCopy = async (unitId: string, textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedUnitId(unitId);
      setTimeout(() => setCopiedUnitId(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section aria-labelledby="comparison-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="comparison-heading"
            className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100"
          >
            All {category.shortName} equivalents
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isDefaultSample
              ? `Showing reference values for 1 ${baseInfo.symbol} · Type above to update live`
              : `Live conversions for ${formatDisplayWithSeparators(
                  formatConvertedNumber(effectiveValue, precision, scientificNotation)
                )} ${baseInfo.symbol}`}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {otherUnits.map((unit) => {
            const info = getUnitDisplayInfo(unit, category.id, digitalMode);
            const converted = convertValue(
              effectiveValue,
              category.id,
              baseUnit.id,
              unit.id,
              digitalMode
            );
            const rawFormatted = formatConvertedNumber(
              converted,
              precision,
              scientificNotation
            );
            const displayFormatted = formatDisplayWithSeparators(rawFormatted);
            const isCopied = copiedUnitId === unit.id;

            return (
              <div
                key={unit.id}
                className="px-4 sm:px-5 py-3 flex items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectTargetUnit(unit.id)}
                  className="text-left min-w-0 group focus-visible:outline-none"
                  title={`Set ${info.name} as target unit`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                      {info.name}
                    </span>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono shrink-0">
                      {info.symbol}
                    </span>
                  </div>
                  {unit.note && (
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
                      {unit.note}
                    </p>
                  )}
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-tabular text-sm sm:text-base font-medium text-zinc-900 dark:text-zinc-100 text-right">
                    {displayFormatted}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(unit.id, rawFormatted)}
                    aria-label={`Copy ${displayFormatted} ${info.symbol}`}
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
