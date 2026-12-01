import { CATEGORIES, CATEGORY_MAP } from '../data/units';
import {
  CategoryId,
  DigitalMode,
  ParsedSearchQuery,
  PrecisionOption,
  UnitDefinition,
  ValidationResult,
} from '../types/converter';

const NUMERIC_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

export function validateInput(
  raw: string,
  categoryId: CategoryId,
  unitId: string
): ValidationResult {
  const trimmed = raw.trim();

  if (trimmed === '') {
    return { isValid: true, numericValue: null, error: null, warning: null };
  }

  // Allow intermediate typing states like "-", "+", ".", "-.", "1e", "1e-"
  if (/^[+-]?\.?$/.test(trimmed) || /^[+-]?(\d+(\.\d*)?|\.\d+)[eE][+-]?$/.test(trimmed)) {
    return { isValid: true, numericValue: null, error: null, warning: null };
  }

  if (!NUMERIC_PATTERN.test(trimmed)) {
    return {
      isValid: false,
      numericValue: null,
      error: 'Enter a valid number (e.g. 12.5, -40, or 1.5e3)',
      warning: null,
    };
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return {
      isValid: false,
      numericValue: null,
      error: 'Number is outside representable finite range',
      warning: null,
    };
  }

  const category = CATEGORY_MAP[categoryId];
  if (!category.allowNegative && value < 0) {
    return {
      isValid: false,
      numericValue: null,
      error: `${category.name} cannot be negative (must be 0 or greater)`,
      warning: null,
    };
  }

  if (categoryId === 'temperature') {
    const kelvin = convertTemperature(value, unitId, 'k');
    if (kelvin < 0) {
      return {
        isValid: true,
        numericValue: value,
        error: null,
        warning: 'Below absolute zero (−273.15 °C / −459.67 °F / 0 K)',
      };
    }
  }

  return { isValid: true, numericValue: value, error: null, warning: null };
}

export function convertTemperature(value: number, fromId: string, toId: string): number {
  if (fromId === toId) return value;

  let celsius: number;
  if (fromId === 'c') celsius = value;
  else if (fromId === 'f') celsius = (value - 32) * (5 / 9);
  else if (fromId === 'k') celsius = value - 273.15;
  else celsius = value;

  if (toId === 'c') return celsius;
  if (toId === 'f') return celsius * (9 / 5) + 32;
  if (toId === 'k') return celsius + 273.15;
  return celsius;
}

export function convertValue(
  value: number,
  categoryId: CategoryId,
  fromUnitId: string,
  toUnitId: string,
  digitalMode: DigitalMode = 'decimal'
): number {
  if (fromUnitId === toUnitId) return value;

  if (categoryId === 'temperature') {
    return convertTemperature(value, fromUnitId, toUnitId);
  }

  const category = CATEGORY_MAP[categoryId];
  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) return NaN;

  const fromFactor =
    categoryId === 'digital' && digitalMode === 'binary'
      ? (fromUnit.toBaseBinary ?? fromUnit.toBase ?? 1)
      : (fromUnit.toBase ?? 1);
  const toFactor =
    categoryId === 'digital' && digitalMode === 'binary'
      ? (toUnit.toBaseBinary ?? toUnit.toBase ?? 1)
      : (toUnit.toBase ?? 1);

  return (value * fromFactor) / toFactor;
}

export function formatConvertedNumber(
  num: number,
  precision: PrecisionOption,
  scientificNotation: boolean
): string {
  if (!Number.isFinite(num)) return '';
  if (Object.is(num, -0) || num === 0) {
    if (precision !== 'auto' && !scientificNotation) {
      return (0).toFixed(precision);
    }
    return '0';
  }

  const abs = Math.abs(num);

  if (scientificNotation) {
    const expDigits = precision === 'auto' ? 4 : precision;
    return num.toExponential(expDigits).replace(/\.?0+e/, 'e');
  }

  if (precision !== 'auto') {
    // If extremely small and fixed decimal would hide it completely into 0.00, fall back to sci notation only if user has scientific or keep fixed?
    // When precision is explicitly 2/4/6, show exact requested decimals unless astronomically large (> 1e15).
    if (abs >= 1e15) {
      return num.toExponential(precision);
    }
    return num.toFixed(precision);
  }

  // Auto precision: clean, readable, eliminates floating point noise like 0.30000000000000004
  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const rounded = Number(num.toPrecision(10));
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }

  // Limit decimals dynamically based on magnitude for clean readability
  let maxDecimals = 6;
  if (abs >= 1000) maxDecimals = 4;
  else if (abs < 0.01) maxDecimals = 8;

  const fixed = rounded.toFixed(maxDecimals);
  return fixed.replace(/\.?0+$/, '');
}

export function formatDisplayWithSeparators(formatted: string): string {
  if (!formatted || formatted.includes('e') || formatted.includes('E')) {
    return formatted;
  }
  const [intPart, decPart] = formatted.split('.');
  const sign = intPart.startsWith('-') ? '-' : '';
  const digits = sign ? intPart.slice(1) : intPart;
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart !== undefined ? `${sign}${withCommas}.${decPart}` : `${sign}${withCommas}`;
}

export function getUnitDisplayInfo(unit: UnitDefinition, categoryId: CategoryId, digitalMode: DigitalMode) {
  if (categoryId === 'digital' && digitalMode === 'binary') {
    return {
      name: unit.binaryName ?? unit.name,
      symbol: unit.binarySymbol ?? unit.symbol,
    };
  }
  return {
    name: unit.name,
    symbol: unit.symbol,
  };
}

export function getConversionFormulaText(
  categoryId: CategoryId,
  fromUnitId: string,
  toUnitId: string,
  digitalMode: DigitalMode,
  sampleValue: number | null
): { summary: string; equation: string } {
  const category = CATEGORY_MAP[categoryId];
  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) {
    return { summary: '', equation: '' };
  }

  const fromInfo = getUnitDisplayInfo(fromUnit, categoryId, digitalMode);
  const toInfo = getUnitDisplayInfo(toUnit, categoryId, digitalMode);

  if (fromUnitId === toUnitId) {
    return {
      summary: `Identity conversion (${fromInfo.symbol} to ${toInfo.symbol})`,
      equation: `${sampleValue ?? 1} ${fromInfo.symbol} = ${sampleValue ?? 1} ${toInfo.symbol}`,
    };
  }

  if (categoryId === 'temperature') {
    const v = sampleValue ?? 1;
    const res = formatConvertedNumber(convertTemperature(v, fromUnitId, toUnitId), 'auto', false);
    if (fromUnitId === 'c' && toUnitId === 'f') {
      return {
        summary: 'Multiply Celsius by 9/5 (1.8), then add 32',
        equation: `(${v} °C × 9/5) + 32 = ${res} °F`,
      };
    }
    if (fromUnitId === 'f' && toUnitId === 'c') {
      return {
        summary: 'Subtract 32 from Fahrenheit, then multiply by 5/9',
        equation: `(${v} °F − 32) × 5/9 = ${res} °C`,
      };
    }
    if (fromUnitId === 'c' && toUnitId === 'k') {
      return {
        summary: 'Add 273.15 to the Celsius value',
        equation: `${v} °C + 273.15 = ${res} K`,
      };
    }
    if (fromUnitId === 'k' && toUnitId === 'c') {
      return {
        summary: 'Subtract 273.15 from the Kelvin value',
        equation: `${v} K − 273.15 = ${res} °C`,
      };
    }
    if (fromUnitId === 'f' && toUnitId === 'k') {
      return {
        summary: 'Subtract 32, multiply by 5/9, then add 273.15',
        equation: `(${v} °F − 32) × 5/9 + 273.15 = ${res} K`,
      };
    }
    if (fromUnitId === 'k' && toUnitId === 'f') {
      return {
        summary: 'Subtract 273.15, multiply by 9/5, then add 32',
        equation: `(${v} K − 273.15) × 9/5 + 32 = ${res} °F`,
      };
    }
  }

  const fromFactor =
    categoryId === 'digital' && digitalMode === 'binary'
      ? (fromUnit.toBaseBinary ?? fromUnit.toBase ?? 1)
      : (fromUnit.toBase ?? 1);
  const toFactor =
    categoryId === 'digital' && digitalMode === 'binary'
      ? (toUnit.toBaseBinary ?? toUnit.toBase ?? 1)
      : (toUnit.toBase ?? 1);

  const ratio = fromFactor / toFactor;
  const inverseRatio = toFactor / fromFactor;
  const v = sampleValue ?? 1;
  const res = formatConvertedNumber(v * ratio, 'auto', false);

  const useMultiply = ratio >= 1 || ratio < 0.0001;
  const formattedRatio = formatConvertedNumber(ratio, 'auto', false);
  const formattedInverse = formatConvertedNumber(inverseRatio, 'auto', false);

  const summary = useMultiply
    ? `Multiply the ${fromInfo.name.toLowerCase()} value by ${formattedRatio}`
    : `Divide the ${fromInfo.name.toLowerCase()} value by ${formattedInverse} (× ${formattedRatio})`;

  const equation = useMultiply
    ? `${v} ${fromInfo.symbol} × ${formattedRatio} = ${res} ${toInfo.symbol}`
    : `${v} ${fromInfo.symbol} ÷ ${formattedInverse} = ${res} ${toInfo.symbol}`;

  return { summary, equation };
}

function findUnitMatches(token: string): Array<{ categoryId: CategoryId; unit: UnitDefinition; score: number }> {
  const clean = token.trim().toLowerCase();
  if (!clean) return [];

  const matches: Array<{ categoryId: CategoryId; unit: UnitDefinition; score: number }> = [];

  for (const category of CATEGORIES) {
    for (const unit of category.units) {
      const nameLower = unit.name.toLowerCase();
      const symbolLower = unit.symbol.toLowerCase();
      const binarySymbolLower = unit.binarySymbol?.toLowerCase();
      const aliasesLower = unit.aliases.map((a) => a.toLowerCase());

      if (
        symbolLower === clean ||
        binarySymbolLower === clean ||
        nameLower === clean ||
        aliasesLower.includes(clean)
      ) {
        matches.push({ categoryId: category.id, unit, score: 100 });
      } else if (
        nameLower.startsWith(clean) ||
        symbolLower.startsWith(clean) ||
        aliasesLower.some((a) => a.startsWith(clean))
      ) {
        matches.push({ categoryId: category.id, unit, score: 70 });
      } else if (
        nameLower.includes(clean) ||
        aliasesLower.some((a) => a.includes(clean))
      ) {
        matches.push({ categoryId: category.id, unit, score: 40 });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function parseQuickSearch(
  query: string,
  digitalMode: DigitalMode,
  precision: PrecisionOption,
  scientificNotation: boolean
): ParsedSearchQuery[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const results: ParsedSearchQuery[] = [];

  // Pattern 1: Natural conversion query e.g. "10 km to miles", "72 f in c", "5 bigha -> sqft", "10km to mi"
  const conversionRegex =
    /^([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\s*([a-zA-Z°²³/\s-]+?(?:\d+)?)\s+(?:to|in|into|as|->|=>|=)\s+([a-zA-Z0-9°²³/\s-]+)$/i;
  const match = trimmed.match(conversionRegex);

  if (match) {
    const rawNum = match[1];
    const numVal = Number(rawNum);
    const fromText = match[2].trim();
    const toText = match[3].trim();

    if (Number.isFinite(numVal)) {
      const fromMatches = findUnitMatches(fromText);
      const toMatches = findUnitMatches(toText);

      // Pair units belonging to the same category
      const seenPairs = new Set<string>();
      for (const fm of fromMatches) {
        for (const tm of toMatches) {
          if (fm.categoryId === tm.categoryId) {
            const pairKey = `${fm.categoryId}:${fm.unit.id}:${tm.unit.id}`;
            if (seenPairs.has(pairKey)) continue;
            seenPairs.add(pairKey);

            const category = CATEGORY_MAP[fm.categoryId];
            if (!category.allowNegative && numVal < 0) continue;

            const converted = convertValue(numVal, fm.categoryId, fm.unit.id, tm.unit.id, digitalMode);
            const formatted = formatConvertedNumber(converted, precision, scientificNotation);
            const fromInfo = getUnitDisplayInfo(fm.unit, fm.categoryId, digitalMode);
            const toInfo = getUnitDisplayInfo(tm.unit, fm.categoryId, digitalMode);

            results.push({
              type: 'conversion',
              categoryId: fm.categoryId,
              fromUnitId: fm.unit.id,
              toUnitId: tm.unit.id,
              value: numVal,
              rawValue: rawNum,
              previewResult: `${formatDisplayWithSeparators(formatted)} ${toInfo.symbol}`,
              label: `${rawNum} ${fromInfo.name} to ${toInfo.name}`,
              sublabel: `${category.name} · ${fromInfo.symbol} → ${toInfo.symbol}`,
            });
          }
        }
      }
    }
  }

  // Pattern 2: "<number> <unit>" e.g. "5 bigha" -> suggest converting to category default target
  const numberUnitRegex = /^([+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\s*([a-zA-Z°²³/\s-]+?(?:\d+)?)$/;
  const numUnitMatch = !match ? trimmed.match(numberUnitRegex) : null;
  if (numUnitMatch) {
    const rawNum = numUnitMatch[1];
    const numVal = Number(rawNum);
    const unitText = numUnitMatch[2].trim();
    if (Number.isFinite(numVal) && unitText.length > 0) {
      const unitMatches = findUnitMatches(unitText).slice(0, 5);
      for (const um of unitMatches) {
        const cat = CATEGORY_MAP[um.categoryId];
        if (!cat.allowNegative && numVal < 0) continue;
        const targetId = um.unit.id === cat.defaultTo ? cat.defaultFrom : cat.defaultTo;
        const targetUnit = cat.units.find((u) => u.id === targetId) ?? cat.units[0];
        const converted = convertValue(numVal, um.categoryId, um.unit.id, targetUnit.id, digitalMode);
        const formatted = formatConvertedNumber(converted, precision, scientificNotation);
        const fromInfo = getUnitDisplayInfo(um.unit, um.categoryId, digitalMode);
        const toInfo = getUnitDisplayInfo(targetUnit, um.categoryId, digitalMode);

        results.push({
          type: 'conversion',
          categoryId: um.categoryId,
          fromUnitId: um.unit.id,
          toUnitId: targetUnit.id,
          value: numVal,
          rawValue: rawNum,
          previewResult: `${formatDisplayWithSeparators(formatted)} ${toInfo.symbol}`,
          label: `${rawNum} ${fromInfo.name} to ${toInfo.name}`,
          sublabel: `${cat.name} · Convert from ${fromInfo.symbol}`,
        });
      }
    }
  }

  // Pattern 3: Direct category or unit search
  const lower = trimmed.toLowerCase();
  for (const cat of CATEGORIES) {
    if (cat.name.toLowerCase().includes(lower) || cat.shortName.toLowerCase().includes(lower)) {
      results.push({
        type: 'category',
        categoryId: cat.id,
        label: cat.name,
        sublabel: `${cat.units.length} units · ${cat.description}`,
      });
    }
  }

  if (!match && !numUnitMatch) {
    const unitMatches = findUnitMatches(trimmed).slice(0, 8);
    for (const um of unitMatches) {
      const cat = CATEGORY_MAP[um.categoryId];
      const info = getUnitDisplayInfo(um.unit, um.categoryId, digitalMode);
      results.push({
        type: 'unit',
        categoryId: um.categoryId,
        fromUnitId: um.unit.id,
        toUnitId: um.unit.id === cat.defaultTo ? cat.defaultFrom : cat.defaultTo,
        label: `${info.name} (${info.symbol})`,
        sublabel: `${cat.name}${um.unit.note ? ` · ${um.unit.note}` : ''}`,
      });
    }
  }

  return results.slice(0, 8);
}
