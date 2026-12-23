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

export interface BackupPayload {
  app: string;
  version: string;
  exportedAt: string;
  pricing: PricingConfig;
  history: ProjectEstimate[];
  draft: DraftData | null;
}

export interface ImportBackupResult {
  ok: boolean;
  message: string;
  history: ProjectEstimate[];
  pricing: PricingConfig;
  addedCount: number;
  droppedCount: number;
}

function sanitizePricing(raw: unknown): PricingConfig {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const pick = (k: keyof PricingConfig) => {
    const n = Number(src[k]);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : DEFAULT_PRICING[k];
  };
  return {
    gordenPerMeter: pick('gordenPerMeter'),
    vitrasePerMeter: pick('vitrasePerMeter'),
    relPerMeter: pick('relPerMeter'),
    tasselPerPasang: pick('tasselPerPasang'),
  };
}

export function exportBackupJson(pricing: PricingConfig, history: ProjectEstimate[]): void {
  const payload: BackupPayload = {
    app: 'Harmony Curtain Measure',
    version: 'V1.1.0',
    exportedAt: new Date().toISOString(),
    pricing,
    history,
    draft: loadDraft(),
  };
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate()
  ).padStart(2, '0')}`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Harmony-Curtain-Backup-${ymd}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function importBackupJson(
  rawText: string,
  currentHistory: ProjectEstimate[],
  currentPricing: PricingConfig
): ImportBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      message: 'File backup tidak valid (format JSON rusak).',
      history: currentHistory,
      pricing: currentPricing,
      addedCount: 0,
      droppedCount: 0,
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      message: 'Isi file backup tidak dikenali.',
      history: currentHistory,
      pricing: currentPricing,
      addedCount: 0,
      droppedCount: 0,
    };
  }

  const obj = parsed as Record<string, unknown>;
  const incomingHistory = Array.isArray(obj.history)
    ? obj.history.filter(
        (item): item is ProjectEstimate =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ProjectEstimate).id === 'string' &&
          typeof (item as ProjectEstimate).estimateNumber === 'string' &&
          Array.isArray((item as ProjectEstimate).rooms)
      )
    : null;

  if (!incomingHistory && !obj.pricing) {
    return {
      ok: false,
      message: 'File tidak berisi data riwayat atau tarif Harmony Curtain Measure.',
      history: currentHistory,
      pricing: currentPricing,
      addedCount: 0,
      droppedCount: 0,
    };
  }

  const mergedPricing = obj.pricing ? sanitizePricing(obj.pricing) : currentPricing;
  const map = new Map<string, ProjectEstimate>();
  for (const item of currentHistory) {
    map.set(item.id, item);
  }
  let addedCount = 0;
  if (incomingHistory) {
    for (const item of incomingHistory) {
      if (!map.has(item.id)) {
        addedCount += 1;
      }
      map.set(item.id, item);
    }
  }

  const sorted = Array.from(map.values()).sort((a, b) => {
    const tA = Date.parse(a.updatedAt || a.createdAt || '') || 0;
    const tB = Date.parse(b.updatedAt || b.createdAt || '') || 0;
    return tB - tA;
  });

  const droppedCount = Math.max(0, sorted.length - MAX_HISTORY_PROJECTS);
  const finalHistory = sorted.slice(0, MAX_HISTORY_PROJECTS);

  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(finalHistory));
    window.localStorage.setItem(STORAGE_KEYS.PRICING, JSON.stringify(mergedPricing));
  } catch {
    return {
      ok: false,
      message: 'Gagal menyimpan data backup ke penyimpanan perangkat.',
      history: currentHistory,
      pricing: currentPricing,
      addedCount: 0,
      droppedCount: 0,
    };
  }

  return {
    ok: true,
    message:
      droppedCount > 0
        ? `Backup dipulihkan (${addedCount} proyek baru, ${droppedCount} terlama melewati batas ${MAX_HISTORY_PROJECTS}).`
        : `Backup dipulihkan (${addedCount} proyek baru ditambahkan, tarif diperbarui).`,
    history: finalHistory,
    pricing: mergedPricing,
    addedCount,
    droppedCount,
  };
}
