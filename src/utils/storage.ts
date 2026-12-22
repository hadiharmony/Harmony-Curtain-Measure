import {
  DEFAULT_PRICING,
  MAX_HISTORY_PROJECTS,
  PricingConfig,
  STORAGE_KEYS,
} from '../config/pricing';
import { CurtainRoom, CustomerInfo, ProjectEstimate } from '../types/curtain';

export interface DraftData {
  id: string;
  estimateNumber: string;
  createdAt: string;
  customer: CustomerInfo;
  rooms: CurtainRoom[];
}

export function loadHistory(): ProjectEstimate[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjectToHistory(project: ProjectEstimate): ProjectEstimate[] {
  const existing = loadHistory();
  const filtered = existing.filter((item) => item.id !== project.id);
  const updated = [project, ...filtered].slice(0, MAX_HISTORY_PROJECTS);
  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  } catch {
    // Handle storage quota silently
  }
  return updated;
}

export function deleteProjectFromHistory(projectId: string): ProjectEstimate[] {
  const existing = loadHistory();
  const updated = existing.filter((item) => item.id !== projectId);
  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
  return updated;
}

export function loadDraft(): DraftData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.DRAFT);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.rooms) && parsed.customer && parsed.estimateNumber) {
      return parsed as DraftData;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: DraftData): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
  } catch {
    // Ignore quota error
  }
}

export function loadPricing(): PricingConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PRICING);
    if (!raw) return DEFAULT_PRICING;
    const parsed = JSON.parse(raw);
    return {
      gordenPerMeter:
        Number.isFinite(Number(parsed.gordenPerMeter)) && Number(parsed.gordenPerMeter) >= 0
          ? Number(parsed.gordenPerMeter)
          : DEFAULT_PRICING.gordenPerMeter,
      vitrasePerMeter:
        Number.isFinite(Number(parsed.vitrasePerMeter)) && Number(parsed.vitrasePerMeter) >= 0
          ? Number(parsed.vitrasePerMeter)
          : DEFAULT_PRICING.vitrasePerMeter,
      relPerMeter:
        Number.isFinite(Number(parsed.relPerMeter)) && Number(parsed.relPerMeter) >= 0
          ? Number(parsed.relPerMeter)
          : DEFAULT_PRICING.relPerMeter,
      tasselPerPasang:
        Number.isFinite(Number(parsed.tasselPerPasang)) && Number(parsed.tasselPerPasang) >= 0
          ? Number(parsed.tasselPerPasang)
          : DEFAULT_PRICING.tasselPerPasang,
    };
  } catch {
    return DEFAULT_PRICING;
  }
}

export function savePricing(pricing: PricingConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.PRICING, JSON.stringify(pricing));
  } catch {
    // Ignore quota error
  }
}
