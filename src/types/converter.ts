export type CategoryId =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'area'
  | 'indian-land'
  | 'volume'
  | 'speed'
  | 'time'
  | 'digital'
  | 'pressure'
  | 'energy';

export type PrecisionOption = 'auto' | 2 | 4 | 6;
export type DigitalMode = 'decimal' | 'binary';
export type ThemeMode = 'light' | 'dark';

export interface UnitDefinition {
  id: string;
  name: string;
  symbol: string;
  binarySymbol?: string;
  binaryName?: string;
  /** Factor to convert 1 unit into the category's base unit (for linear units). */
  toBase?: number;
  /** Binary factor to convert 1 unit into bytes (for digital storage in IEC binary mode). */
  toBaseBinary?: number;
  /** Optional contextual note, e.g. for Indian regional standards. */
  note?: string;
  /** Search aliases for natural query parsing. */
  aliases: string[];
}

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  defaultFrom: string;
  defaultTo: string;
  allowNegative: boolean;
  units: UnitDefinition[];
}

export interface ConversionHistoryItem {
  id: string;
  categoryId: CategoryId;
  fromUnitId: string;
  toUnitId: string;
  fromValue: string;
  toValue: string;
  digitalMode?: DigitalMode;
  timestamp: number;
}

export interface FavoritePair {
  id: string;
  categoryId: CategoryId;
  fromUnitId: string;
  toUnitId: string;
  createdAt: number;
}

export interface UserPreferences {
  theme: ThemeMode;
  precision: PrecisionOption;
  scientificNotation: boolean;
  digitalMode: DigitalMode;
  activeCategory: CategoryId;
  lastUnitsByCategory: Record<string, { from: string; to: string }>;
}

export interface ValidationResult {
  isValid: boolean;
  numericValue: number | null;
  error: string | null;
  warning: string | null;
}

export interface ParsedSearchQuery {
  type: 'conversion' | 'unit' | 'category';
  categoryId: CategoryId;
  fromUnitId?: string;
  toUnitId?: string;
  value?: number;
  rawValue?: string;
  previewResult?: string;
  label: string;
  sublabel: string;
}
