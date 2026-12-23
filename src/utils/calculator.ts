import {
  DEFAULT_PRICING,
  FULLNESS_STANDARD,
  PricingConfig,
  RAIL_EXTRA_CM,
  STANDARD_ALLOWANCE,
  VITRASE_FULLNESS_STANDARD,
  VITRASE_WIDTH_DEFAULT,
} from '../config/pricing';
import {
  CurtainRoom,
  FabricCalculationDetail,
  FabricPatternType,
  HeadingStyle,
  MountingType,
  OpeningType,
  PatternMatchType,
  ProjectEstimate,
  ProjectTotals,
  RoomCalculationResult,
} from '../types/curtain';

export function parseNumericInput(value: string): number {
  if (!value) return 0;
  const normalized = value.replace(/\s+/g, '').replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function parseRupiahOverride(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === '') return fallback;
  const digits = value.replace(/\D/g, '');
  if (digits === '') return fallback;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function generateEstimateNumber(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `GK-${year}${month}${day}-${suffix}`;
}

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultRoom(): CurtainRoom {
  return {
    id: createId('bidang'),
    namaBidang: '',
    lebarCm: '',
    tinggiCm: '',
    jumlahUnit: 1,
    fabricWidthOption: 280,
    customFabricWidthCm: '',
    vitraseWidthOption: VITRASE_WIDTH_DEFAULT,
    vitraseCustomWidthCm: '',
    fullnessOption: 2.5,
    customFullness: '',
    vitraseFullness: '',
    patternType: 'polos',
    patternMatch: 'straight',
    patternRepeatCm: '',
    headingStyle: 'smokering',
    openingType: 'center',
    mountingType: 'outside',
    fabricCode: '',
    vitraseCode: '',
    referencePhotos: [],
    sewingMethod: 'standar',
    hematAllowance: 15,
    includeVitrase: false,
    includeRel: false,
    includeTassel: false,
    hargaGordenPerMeter: '',
    hargaVitrasePerMeter: '',
    hargaRelPerMeter: '',
    hargaTasselPerPasang: '',
    includePemasangan: false,
    biayaPemasanganPerUnit: '',
  };
}

export function resolveFabricWidth(room: CurtainRoom): number {
  if (room.fabricWidthOption === 'custom') {
    return parseNumericInput(room.customFabricWidthCm);
  }
  return room.fabricWidthOption;
}

export function resolveVitraseFabricWidth(room: CurtainRoom): number {
  const opt = room.vitraseWidthOption ?? VITRASE_WIDTH_DEFAULT;
  if (opt === 'custom') {
    return parseNumericInput(room.vitraseCustomWidthCm || '');
  }
  return opt;
}

export function formatHeadingStyle(style: HeadingStyle): string {
  switch (style) {
    case 'smokering':
      return 'Smokering (Eyelet)';
    case 'plisket':
      return 'Lipit / Plisket (Pinch Pleat)';
    case 's-fold':
      return 'S-Fold (Ripple Fold)';
    case 'hook':
      return 'Cantol / Hook';
  }
}

export function formatOpeningType(opening: OpeningType): string {
  switch (opening) {
    case 'center':
      return 'Belah Tengah';
    case 'one-way-left':
      return 'Satu Arah (Tarik Kiri)';
    case 'one-way-right':
      return 'Satu Arah (Tarik Kanan)';
  }
}

export function formatMountingType(mounting: MountingType): string {
  switch (mounting) {
    case 'inside':
      return 'Dalam Kusen (Inside Mount)';
    case 'outside':
      return 'Luar Kusen (Outside Mount)';
    case 'ceiling':
      return 'Plafon / Box Gorden';
  }
}

export function resolveGordenFullness(room: CurtainRoom): number {
  if (room.fullnessOption === 'custom') {
    const custom = parseNumericInput(room.customFullness || '');
    return custom > 0 ? custom : FULLNESS_STANDARD;
  }
  if (typeof room.fullnessOption === 'number' && room.fullnessOption > 0) {
    return room.fullnessOption;
  }
  return FULLNESS_STANDARD;
}

export function resolveVitraseFullness(room: CurtainRoom): number {
  const custom = parseNumericInput(room.vitraseFullness || '');
  return custom > 0 ? custom : VITRASE_FULLNESS_STANDARD;
}

export function resolveAllowance(room: CurtainRoom): number {
  return room.sewingMethod === 'standar' ? STANDARD_ALLOWANCE : room.hematAllowance;
}

export interface PatternCalcOptions {
  patternType?: FabricPatternType;
  patternMatch?: PatternMatchType;
  patternRepeatCm?: number;
}

/**
 * Mesin perhitungan kebutuhan kain dinamis berdasarkan lebar kain (W)
 * dan konfigurasi motif / pattern repeat (opsional).
 *
 * Catatan tepi produksi:
 * - Saat tinggi potong (T + A) tepat sama dengan lebar kain (W), contoh uji wajib #3
 *   (245 × 265 cm, toleransi 15 cm, lebar kain 280 cm -> 280 cm) menggunakan metode
 *   panel (3 panel × 2,80 m = 8,40 m) agar pinggiran kain (selvage) aman saat produksi.
 * - Untuk kain bermotif Straight Match / Half-Drop Match dengan repeat > 0, kain
 *   dipotong vertikal (Metode Panel) agar arah motif tetap tegak dan menyambung.
 *   Half-Drop menggunakan standar aman pemesanan (+1 repeat penuh per panel).
 */
export function calculateFabricNeeds(
  lebarBidangCm: number,
  tinggiJadiCm: number,
  lebarKainCm: number,
  toleransiCm: number,
  fullness: number,
  jumlahUnit: number,
  patternOptions?: PatternCalcOptions
): FabricCalculationDetail {
  const safeQty = Math.max(1, Math.floor(jumlahUnit) || 1);
  const lebarKebutuhanCm = lebarBidangCm * fullness;
  const tinggiPotongCm = tinggiJadiCm + toleransiCm;
  const patternType: FabricPatternType = patternOptions?.patternType ?? 'polos';
  const patternMatch: PatternMatchType = patternOptions?.patternMatch ?? 'straight';
  const patternRepeatCm =
    patternType === 'bermotif' &&
    patternOptions?.patternRepeatCm &&
    patternOptions.patternRepeatCm > 0
      ? patternOptions.patternRepeatCm
      : 0;

  if (lebarBidangCm <= 0 || tinggiJadiCm <= 0 || lebarKainCm <= 0) {
    return {
      valid: false,
      mode: 'utuh',
      isExactEdgePanel: false,
      lebarBidangCm,
      tinggiJadiCm,
      lebarKainCm,
      toleransiCm,
      fullness,
      lebarKebutuhanCm,
      tinggiPotongCm,
      adjustedCutHeightCm: tinggiPotongCm,
      patternType,
      patternMatch,
      patternRepeatCm,
      repeatCount: 0,
      forcedPanelByPattern: false,
      wasteMeterPerUnit: 0,
      jumlahPanel: 0,
      meterPerUnit: 0,
      totalMeter: 0,
    };
  }

  const isExactEdgePanel = Math.abs(tinggiPotongCm - lebarKainCm) < 1e-9;
  const isVerticalPattern =
    patternType === 'bermotif' &&
    patternRepeatCm > 0 &&
    (patternMatch === 'straight' || patternMatch === 'half-drop');
  const forcedPanelByPattern = isVerticalPattern && tinggiPotongCm < lebarKainCm;
  const usePanel = isVerticalPattern || tinggiPotongCm >= lebarKainCm;

  if (!usePanel) {
    const baseMeterPerUnit = lebarKebutuhanCm / 100;
    if (patternType === 'bermotif' && patternRepeatCm > 0 && patternMatch === 'railroaded') {
      const repeatCount = Math.ceil(lebarKebutuhanCm / patternRepeatCm);
      const meterPerUnit = (repeatCount * patternRepeatCm) / 100;
      return {
        valid: true,
        mode: 'utuh',
        isExactEdgePanel: false,
        lebarBidangCm,
        tinggiJadiCm,
        lebarKainCm,
        toleransiCm,
        fullness,
        lebarKebutuhanCm,
        tinggiPotongCm,
        adjustedCutHeightCm: tinggiPotongCm,
        patternType,
        patternMatch,
        patternRepeatCm,
        repeatCount,
        forcedPanelByPattern: false,
        wasteMeterPerUnit: Math.max(0, meterPerUnit - baseMeterPerUnit),
        jumlahPanel: 1,
        meterPerUnit,
        totalMeter: meterPerUnit * safeQty,
      };
    }

    return {
      valid: true,
      mode: 'utuh',
      isExactEdgePanel: false,
      lebarBidangCm,
      tinggiJadiCm,
      lebarKainCm,
      toleransiCm,
      fullness,
      lebarKebutuhanCm,
      tinggiPotongCm,
      adjustedCutHeightCm: tinggiPotongCm,
      patternType,
      patternMatch,
      patternRepeatCm,
      repeatCount: 0,
      forcedPanelByPattern: false,
      wasteMeterPerUnit: 0,
      jumlahPanel: 1,
      meterPerUnit: baseMeterPerUnit,
      totalMeter: baseMeterPerUnit * safeQty,
    };
  }

  const jumlahPanel = Math.ceil(lebarKebutuhanCm / lebarKainCm);
  const basePanelMeter = jumlahPanel * (tinggiPotongCm / 100);

  if (patternType === 'bermotif' && patternRepeatCm > 0) {
    const baseRepeats = Math.ceil(tinggiPotongCm / patternRepeatCm);
    const repeatCount = patternMatch === 'half-drop' ? baseRepeats + 1 : baseRepeats;
    const adjustedCutHeightCm = repeatCount * patternRepeatCm;
    const meterPerUnit = jumlahPanel * (adjustedCutHeightCm / 100);

    return {
      valid: true,
      mode: 'panel',
      isExactEdgePanel: !forcedPanelByPattern && isExactEdgePanel,
      lebarBidangCm,
      tinggiJadiCm,
      lebarKainCm,
      toleransiCm,
      fullness,
      lebarKebutuhanCm,
      tinggiPotongCm,
      adjustedCutHeightCm,
      patternType,
      patternMatch,
      patternRepeatCm,
      repeatCount,
      forcedPanelByPattern,
      wasteMeterPerUnit: Math.max(0, meterPerUnit - basePanelMeter),
      jumlahPanel,
      meterPerUnit,
      totalMeter: meterPerUnit * safeQty,
    };
  }

  return {
    valid: true,
    mode: 'panel',
    isExactEdgePanel,
    lebarBidangCm,
    tinggiJadiCm,
    lebarKainCm,
    toleransiCm,
    fullness,
    lebarKebutuhanCm,
    tinggiPotongCm,
    adjustedCutHeightCm: tinggiPotongCm,
    patternType,
    patternMatch,
    patternRepeatCm,
    repeatCount: 0,
    forcedPanelByPattern: false,
    wasteMeterPerUnit: 0,
    jumlahPanel,
    meterPerUnit: basePanelMeter,
    totalMeter: basePanelMeter * safeQty,
  };
}

export function calculateRoom(
  room: CurtainRoom,
  index: number,
  pricing: PricingConfig = DEFAULT_PRICING
): RoomCalculationResult {
  const displayName = room.namaBidang.trim() || `Bidang ${index + 1}`;
  const lebarCm = parseNumericInput(room.lebarCm);
  const tinggiCm = parseNumericInput(room.tinggiCm);
  const jumlahUnit = Math.max(1, Math.floor(room.jumlahUnit) || 1);
  const lebarKainCm = resolveFabricWidth(room);
  const vitraseLebarKainCm = resolveVitraseFabricWidth(room);
  const headingStyle: HeadingStyle = room.headingStyle ?? 'smokering';
  const openingType: OpeningType = room.openingType ?? 'center';
  const mountingType: MountingType = room.mountingType ?? 'outside';
  const fabricCode = (room.fabricCode || '').trim();
  const vitraseCode = (room.vitraseCode || '').trim();
  const toleransiCm = resolveAllowance(room);

  const gordenFullness = resolveGordenFullness(room);
  const vitraseFullness = resolveVitraseFullness(room);
  const patternRepeatCm = parseNumericInput(room.patternRepeatCm || '');

  const gorden = calculateFabricNeeds(
    lebarCm,
    tinggiCm,
    lebarKainCm,
    toleransiCm,
    gordenFullness,
    jumlahUnit,
    {
      patternType: room.patternType ?? 'polos',
      patternMatch: room.patternMatch ?? 'straight',
      patternRepeatCm,
    }
  );

  const vitrase = calculateFabricNeeds(
    lebarCm,
    tinggiCm,
    vitraseLebarKainCm,
    toleransiCm,
    vitraseFullness,
    jumlahUnit
  );

  const valid = gorden.valid;

  const hargaGordenPerMeter = parseRupiahOverride(
    room.hargaGordenPerMeter,
    pricing.gordenPerMeter
  );
  const hargaVitrasePerMeter = parseRupiahOverride(
    room.hargaVitrasePerMeter,
    pricing.vitrasePerMeter
  );
  const hargaRelPerMeter = parseRupiahOverride(
    room.hargaRelPerMeter,
    pricing.relPerMeter
  );
  const hargaTasselPerPasang = parseRupiahOverride(
    room.hargaTasselPerPasang,
    pricing.tasselPerPasang
  );

  const biayaGordenPerUnit = valid ? gorden.meterPerUnit * hargaGordenPerMeter : 0;
  const biayaGordenTotal = biayaGordenPerUnit * jumlahUnit;

  const biayaVitrasePerUnit =
    valid && room.includeVitrase ? vitrase.meterPerUnit * hargaVitrasePerMeter : 0;
  const biayaVitraseTotal = biayaVitrasePerUnit * jumlahUnit;

  const panjangRelMeterPerUnit = lebarCm > 0 ? (lebarCm + RAIL_EXTRA_CM) / 100 : 0;
  const panjangRelTotalMeter = room.includeRel ? panjangRelMeterPerUnit * jumlahUnit : 0;
  const biayaRelPerUnit =
    lebarCm > 0 && room.includeRel ? panjangRelMeterPerUnit * hargaRelPerMeter : 0;
  const biayaRelTotal = biayaRelPerUnit * jumlahUnit;

  const tasselIsOneWay = openingType !== 'center';
  const tasselPairsPerUnit = tasselIsOneWay ? 0.5 : 1;
  const tasselTotalPasang = room.includeTassel ? jumlahUnit * tasselPairsPerUnit : 0;
  const tasselTotalPcs = room.includeTassel ? jumlahUnit * (tasselIsOneWay ? 1 : 2) : 0;
  const biayaTasselPerUnit = room.includeTassel
    ? tasselIsOneWay
      ? Math.round(hargaTasselPerPasang / 2)
      : hargaTasselPerPasang
    : 0;
  const biayaTasselTotal = biayaTasselPerUnit * jumlahUnit;

  const includePemasangan = Boolean(room.includePemasangan);
  const biayaPemasanganPerUnit = includePemasangan
    ? parseRupiahOverride(room.biayaPemasanganPerUnit, 0)
    : 0;
  const biayaPemasanganTotal = biayaPemasanganPerUnit * jumlahUnit;

  const subtotalPerUnit =
    biayaGordenPerUnit +
    biayaVitrasePerUnit +
    biayaRelPerUnit +
    biayaTasselPerUnit +
    biayaPemasanganPerUnit;
  const subtotalBidang = subtotalPerUnit * jumlahUnit;

  return {
    roomId: room.id,
    displayName,
    valid,
    lebarCm,
    tinggiCm,
    jumlahUnit,
    lebarKainCm,
    vitraseLebarKainCm,
    headingStyle,
    openingType,
    mountingType,
    fabricCode,
    vitraseCode,
    sewingMethod: room.sewingMethod,
    toleransiCm,
    gorden,
    vitrase,
    hargaGordenPerMeter,
    biayaGordenPerUnit,
    biayaGordenTotal,
    includeVitrase: room.includeVitrase,
    hargaVitrasePerMeter,
    biayaVitrasePerUnit,
    biayaVitraseTotal,
    includeRel: room.includeRel,
    hargaRelPerMeter,
    panjangRelMeterPerUnit,
    panjangRelTotalMeter,
    biayaRelPerUnit,
    biayaRelTotal,
    includeTassel: room.includeTassel,
    hargaTasselPerPasang,
    tasselIsOneWay,
    tasselTotalPasang,
    tasselTotalPcs,
    biayaTasselPerUnit,
    biayaTasselTotal,
    includePemasangan,
    biayaPemasanganPerUnit,
    biayaPemasanganTotal,
    subtotalPerUnit,
    subtotalBidang,
  };
}

export function calculateProjectTotals(
  rooms: CurtainRoom[],
  pricing: PricingConfig = DEFAULT_PRICING
): ProjectTotals {
  const results = rooms.map((room, index) => calculateRoom(room, index, pricing));
  let totalProyek = 0;
  let totalMeterGorden = 0;
  let totalMeterVitrase = 0;
  let totalUnit = 0;
  let validBidangCount = 0;

  for (const res of results) {
    totalProyek += res.subtotalBidang;
    totalUnit += res.jumlahUnit;
    if (res.valid) {
      validBidangCount += 1;
      totalMeterGorden += res.gorden.totalMeter;
      if (res.includeVitrase) {
        totalMeterVitrase += res.vitrase.totalMeter;
      }
    }
  }

  return {
    results,
    totalProyek,
    totalMeterGorden,
    totalMeterVitrase,
    totalUnit,
    totalBidang: rooms.length,
    validBidangCount,
  };
}

export function formatNumberId(value: number, decimals = 2): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatMeter(meters: number): string {
  return formatNumberId(meters, 2);
}

export function formatDimension(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return Number.isInteger(value) ? String(value) : formatNumberId(value, 1);
}

export function formatFullness(value: number): string {
  if (!Number.isFinite(value)) return '2,5';
  const rounded1 = Math.round(value * 10) / 10;
  if (Math.abs(value - rounded1) < 1e-6) {
    return formatNumberId(value, 1);
  }
  return formatNumberId(value, 2);
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `Rp ${new Intl.NumberFormat('id-ID').format(rounded)}`;
}

export function formatDateId(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppMessage(
  estimate: Pick<ProjectEstimate, 'estimateNumber' | 'customer' | 'rooms'>,
  pricing: PricingConfig
): string {
  const totals = calculateProjectTotals(estimate.rooms, pricing);
  const custNama = estimate.customer.nama.trim() || '-';
  const custWa = estimate.customer.whatsapp.trim() || '-';
  const custLokasi = estimate.customer.lokasi.trim() || '-';
  const custAlamat = estimate.customer.alamat.trim() || '-';

  const lines: string[] = [
    'ESTIMASI GORDEN KAIN CUSTOM',
    '',
    'Harmony Interior',
    '',
    `Estimasi: ${estimate.estimateNumber}`,
    `Customer: ${custNama}`,
    `WhatsApp: ${custWa}`,
    `Lokasi: ${custLokasi}`,
    `Alamat: ${custAlamat}`,
  ];

  if (estimate.customer.catatan.trim()) {
    lines.push(`Catatan: ${estimate.customer.catatan.trim()}`);
  }

  lines.push('');
  lines.push('--------------------------------');
  lines.push('');

  totals.results.forEach((res) => {
    const metodeLabel =
      res.sewingMethod === 'standar'
        ? `Standar (toleransi ${res.toleransiCm} cm)`
        : `Hemat Kain (toleransi ${res.toleransiCm} cm)`;

    lines.push(res.displayName);
    lines.push(`Ukuran: ${formatDimension(res.lebarCm)} × ${formatDimension(res.tinggiCm)} cm`);
    lines.push(`Jumlah: ${res.jumlahUnit} unit`);
    lines.push(`Lebar Kain: ${formatDimension(res.lebarKainCm)} cm`);
    lines.push(`Model Kepala: ${formatHeadingStyle(res.headingStyle)}`);
    lines.push(`Bukaan: ${formatOpeningType(res.openingType)}`);
    lines.push(`Tipe Pasang: ${formatMountingType(res.mountingType)}`);
    if (res.fabricCode) {
      lines.push(`Kode Kain: ${res.fabricCode}`);
    }
    lines.push(`Metode: ${metodeLabel}`);
    lines.push(`Fullness: ${formatFullness(res.gorden.fullness)}×`);
    if (res.valid && res.gorden.patternType === 'bermotif' && res.gorden.patternRepeatCm > 0) {
      const matchLabel =
        res.gorden.patternMatch === 'straight'
          ? 'Straight Match (Sejajar)'
          : res.gorden.patternMatch === 'half-drop'
            ? 'Half-Drop Match (Selang-seling)'
            : 'Railroaded (Horizontal)';
      lines.push(
        `Motif: Bermotif — ${matchLabel}, repeat ${formatDimension(res.gorden.patternRepeatCm)} cm`
      );
    }
    if (res.valid && res.gorden.mode === 'panel') {
      const repeatInfo =
        res.gorden.repeatCount > 0
          ? ` (${res.gorden.repeatCount} repeat · ${formatDimension(res.gorden.adjustedCutHeightCm)} cm/panel)`
          : '';
      lines.push(`Jumlah Panel: ${res.gorden.jumlahPanel} panel${repeatInfo}`);
    }
    lines.push('');
    lines.push(
      `• Gorden Kain: ${formatMeter(res.gorden.meterPerUnit)} mtr/unit (@ ${formatRupiah(res.hargaGordenPerMeter)}) = ${formatRupiah(res.biayaGordenPerUnit)}`
    );

    if (res.includeVitrase) {
      const vitFullLabel =
        Math.abs(res.vitrase.fullness - VITRASE_FULLNESS_STANDARD) > 1e-6
          ? ` · fullness ${formatFullness(res.vitrase.fullness)}×`
          : '';
      const vitWidthLabel = ` · L ${formatDimension(res.vitraseLebarKainCm)} cm`;
      const vitCodeLabel = res.vitraseCode ? ` · ${res.vitraseCode}` : '';
      lines.push(
        `• Vitrase: ${formatMeter(res.vitrase.meterPerUnit)} mtr/unit (@ ${formatRupiah(res.hargaVitrasePerMeter)}${vitWidthLabel}${vitFullLabel}${vitCodeLabel}) = ${formatRupiah(res.biayaVitrasePerUnit)}`
      );
    }

    if (res.includeRel) {
      lines.push(
        `• Rel / Tiang: ${formatMeter(res.panjangRelMeterPerUnit)} mtr/unit (@ ${formatRupiah(res.hargaRelPerMeter)}) = ${formatRupiah(res.biayaRelPerUnit)}`
      );
    }

    if (res.includeTassel) {
      lines.push(
        `• Tassel & Hook: ${res.tasselIsOneWay ? '1 pcs/unit (satu arah)' : '1 pasang/unit'} = ${formatRupiah(res.biayaTasselPerUnit)}`
      );
    }

    if (res.includePemasangan && res.biayaPemasanganPerUnit > 0) {
      lines.push(
        `• Pemasangan: ${formatRupiah(res.biayaPemasanganPerUnit)}/unit`
      );
    }

    lines.push('');
    lines.push(`Subtotal: ${formatRupiah(res.subtotalBidang)}`);
    lines.push('');
    lines.push('--------------------------------');
    lines.push('');
  });

  lines.push(`TOTAL PROYEK: ${formatRupiah(totals.totalProyek)}`);
  lines.push('');
  lines.push('Terima kasih atas kepercayaan Anda.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeIndonesianPhone(phone);
  const encoded = encodeURIComponent(message);
  if (normalized) {
    return `https://wa.me/${normalized}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export const MANDATORY_TEST_CASES = [
  {
    title: 'Contoh 1 — Kain Utuh (Lebar 280 cm)',
    lebar: 275,
    tinggi: 185,
    toleransi: 30,
    lebarKain: 280,
    fullness: 2.5,
    qty: 1,
    expectedMode: 'utuh' as const,
    expectedPanels: 1,
    expectedMeterExact: 6.875,
  },
  {
    title: 'Contoh 2 — Metode Panel (Lebar 140 cm)',
    lebar: 275,
    tinggi: 185,
    toleransi: 30,
    lebarKain: 140,
    fullness: 2.5,
    qty: 1,
    expectedMode: 'panel' as const,
    expectedPanels: 5,
    expectedMeterExact: 10.75,
  },
  {
    title: 'Contoh 3 — Metode Panel (T+A = 280 cm)',
    lebar: 245,
    tinggi: 265,
    toleransi: 15,
    lebarKain: 280,
    fullness: 2.5,
    qty: 1,
    expectedMode: 'panel' as const,
    expectedPanels: 3,
    expectedMeterExact: 8.4,
  },
];
