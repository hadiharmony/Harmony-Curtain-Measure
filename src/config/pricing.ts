export const APP_INFO = {
  name: 'Harmony Curtain Measure',
  shortName: 'Harmony',
  brand: 'Harmony Interior',
  version: 'V1.2.0',
} as const;

export const FULLNESS_STANDARD = 2.5;
export const VITRASE_FULLNESS_STANDARD = 2.0;
export const VITRASE_WIDTH_DEFAULT = 280;

export const FABRIC_WIDTH_PRESETS = [280, 240, 200, 140] as const;
export const STANDARD_ALLOWANCE = 30;
export const HEMAT_KAIN_ALLOWANCES = [10, 15, 20, 25] as const;

export const RAIL_EXTRA_CM = 20;
export const MAX_HISTORY_PROJECTS = 30;
export const MAX_PHOTOS_PER_ROOM = 3;

export interface PricingConfig {
  gordenPerMeter: number;
  vitrasePerMeter: number;
  relPerMeter: number;
  tasselPerPasang: number;
}

export const DEFAULT_PRICING: PricingConfig = {
  gordenPerMeter: 150000,
  vitrasePerMeter: 85000,
  relPerMeter: 75000,
  tasselPerPasang: 50000,
};

export const STORAGE_KEYS = {
  HISTORY: 'harmony_curtain_history_v1',
  DRAFT: 'harmony_curtain_draft_v1',
  PRICING: 'harmony_curtain_pricing_v1',
} as const;
