import { jsPDF } from 'jspdf';
import { APP_INFO, PricingConfig } from '../config/pricing';
import {
  CurtainRoom,
  CustomerInfo,
  FabricCalculationDetail,
  ReferencePhoto,
  RoomCalculationResult,
} from '../types/curtain';
import {
  calculateProjectTotals,
  formatDateId,
  formatDimension,
  formatFullness,
  formatHeadingStyle,
  formatMeter,
  formatMountingType,
  formatOpeningType,
  formatRupiah,
} from './calculator';

export interface ExportProjectPayload {
  estimateNumber: string;
  createdAt?: string;
  customer: CustomerInfo;
  rooms: CurtainRoom[];
  pricing: PricingConfig;
}

interface LoadedPhoto {
  img: HTMLImageElement;
  caption?: string;
}

const COLORS = {
  green: '#11402C',
  greenDark: '#0B2A1D',
  greenTint: '#E6EEE9',
  gold: '#B89242',
  goldDark: '#7D6124',
  goldTint: '#F7F1E2',
  goldBorder: '#E6D5AF',
  canvas: '#F6F7F5',
  surface: '#FFFFFF',
  ink: '#18211C',
  muted: '#5A6760',
  soft: '#8E9A93',
  line: '#E2E6E2',
  lineSoft: '#EEF1EE',
};

function sanitizeFilenamePart(raw: string): string {
  return (raw || 'Estimasi')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'Estimasi';
}

function getExportFilename(estimateNumber: string, customerName: string, ext: 'pdf' | 'png'): string {
  const code = sanitizeFilenamePart(estimateNumber);
  const name = customerName.trim() ? `-${sanitizeFilenamePart(customerName)}` : '';
  return `Harmony-${code}${name}.${ext}`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

function loadImage(dataUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

async function loadRoomPhotosMap(rooms: CurtainRoom[]): Promise<Map<string, LoadedPhoto[]>> {
  const map = new Map<string, LoadedPhoto[]>();
  const tasks: Promise<void>[] = [];

  for (const room of rooms) {
    const list = room.referencePhotos || [];
    if (list.length === 0) continue;
    tasks.push(
      Promise.all(
        list.slice(0, 3).map(async (photo: ReferencePhoto): Promise<LoadedPhoto | null> => {
          const img = await loadImage(photo.dataUrl);
          return img ? { img, caption: photo.caption } : null;
        })
      ).then((loaded) => {
        const valid = loaded.filter((item): item is LoadedPhoto => item !== null);
        if (valid.length > 0) {
          map.set(room.id, valid);
        }
      })
    );
  }

  await Promise.all(tasks);
  return map;
}

/**
 * Crop photo to target aspect ratio (object-cover) as clean JPEG data URL for PDF embedding.
 */
function cropPhotoToDataUrl(
  img: HTMLImageElement,
  targetW: number,
  targetH: number
): string | null {
  try {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return null;

    const targetRatio = targetW / targetH;
    const srcRatio = srcW / srcH;

    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    const outW = 360;
    const outH = Math.round(outW / targetRatio);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    return canvas.toDataURL('image/jpeg', 0.78);
  } catch {
    return null;
  }
}

function getPatternSummary(detail: FabricCalculationDetail): string {
  if (detail.patternType !== 'bermotif' || detail.patternRepeatCm <= 0) {
    return 'Polos / Tanpa motif';
  }
  const matchLabel =
    detail.patternMatch === 'straight'
      ? 'Straight'
      : detail.patternMatch === 'half-drop'
        ? 'Half-Drop (+1 rep)'
        : 'Railroaded';
  return `Bermotif ${matchLabel} (repeat ${formatDimension(detail.patternRepeatCm)} cm)`;
}

function getModeSummary(detail: FabricCalculationDetail): string {
  if (!detail.valid) return 'Ukuran belum lengkap';
  if (detail.mode === 'panel') {
    const cutM = formatMeter(detail.adjustedCutHeightCm / 100);
    return `Panel: ${detail.jumlahPanel} × ${cutM} m = ${formatMeter(detail.meterPerUnit)} m/unit`;
  }
  return `Kain Utuh: ${formatMeter(detail.meterPerUnit)} m/unit (T+A ${formatDimension(detail.tinggiPotongCm)} cm)`;
}

function buildBreakdownRows(res: RoomCalculationResult): Array<{ label: string; sub?: string; value: string }> {
  const rows: Array<{ label: string; sub?: string; value: string }> = [
    {
      label: 'Gorden Kain',
      sub: `${formatMeter(res.gorden.totalMeter)} m × ${formatRupiah(res.hargaGordenPerMeter)}`,
      value: formatRupiah(res.biayaGordenTotal),
    },
  ];
  if (res.includeVitrase) {
    rows.push({
      label: 'Vitrase',
      sub: `${formatMeter(res.vitrase.totalMeter)} m × ${formatRupiah(res.hargaVitrasePerMeter)}`,
      value: formatRupiah(res.biayaVitraseTotal),
    });
  }
  if (res.includeRel) {
    rows.push({
      label: 'Rel Gorden',
      sub: `${formatMeter(res.panjangRelTotalMeter)} m × ${formatRupiah(res.hargaRelPerMeter)}`,
      value: formatRupiah(res.biayaRelTotal),
    });
  }
  if (res.includeTassel) {
    const qtyLabel = res.tasselIsOneWay
      ? `${res.tasselTotalPcs} pcs (${formatFullness(res.tasselTotalPasang)} psg)`
      : `${res.tasselTotalPasang} psg`;
    rows.push({
      label: 'Tassel / Tali Pengikat',
      sub: `${qtyLabel} × ${formatRupiah(res.hargaTasselPerPasang)}/psg`,
      value: formatRupiah(res.biayaTasselTotal),
    });
  }
  if (res.includePemasangan) {
    rows.push({
      label: 'Biaya Pemasangan',
      sub: `${res.jumlahUnit} unit × ${formatRupiah(res.biayaPemasanganPerUnit)}`,
      value: formatRupiah(res.biayaPemasanganTotal),
    });
  }
  return rows;
}

function buildSpecItems(res: RoomCalculationResult): Array<{ label: string; value: string }> {
  const items: Array<{ label: string; value: string }> = [
    { label: 'Model Kepala', value: formatHeadingStyle(res.headingStyle) },
    { label: 'Tipe Bukaan', value: formatOpeningType(res.openingType) },
    { label: 'Tipe Pasang', value: formatMountingType(res.mountingType) },
    {
      label: 'Metode Jahit',
      value:
        res.sewingMethod === 'standar'
          ? `Standar (toleransi ${res.toleransiCm} cm)`
          : `Hemat Kain (toleransi ${res.toleransiCm} cm)`,
    },
    {
      label: 'Kain Gorden',
      value: `W ${formatDimension(res.lebarKainCm)} cm · Fullness ${formatFullness(res.gorden.fullness)}×${res.fabricCode ? ` · Kode: ${res.fabricCode}` : ''}`,
    },
    { label: 'Motif Kain', value: getPatternSummary(res.gorden) },
  ];

  if (res.includeVitrase) {
    items.push({
      label: 'Kain Vitrase',
      value: `W ${formatDimension(res.vitraseLebarKainCm)} cm · Fullness ${formatFullness(res.vitrase.fullness)}×${res.vitraseCode ? ` · Kode: ${res.vitraseCode}` : ''}`,
    });
  }

  return items;
}

function getCustomerFields(customer: CustomerInfo): Array<{ label: string; value: string }> {
  const fields: Array<{ label: string; value: string }> = [];
  if (customer.nama.trim()) fields.push({ label: 'Customer', value: customer.nama.trim() });
  if (customer.whatsapp.trim()) fields.push({ label: 'WhatsApp', value: customer.whatsapp.trim() });
  if (customer.lokasi.trim()) fields.push({ label: 'Lokasi', value: customer.lokasi.trim() });
  if (customer.alamat.trim()) fields.push({ label: 'Alamat', value: customer.alamat.trim() });
  if (customer.catatan.trim()) fields.push({ label: 'Catatan', value: customer.catatan.trim() });
  return fields;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

/* ============================================================================
 * 1. PNG EXPORT (Pure High-DPI Canvas Renderer — Zero html2canvas / oklch bugs)
 * ============================================================================ */

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawCanvasDiagram(
  ctx: CanvasRenderingContext2D,
  detail: FabricCalculationDetail,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  // Background box
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = COLORS.canvas;
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 1;
  ctx.stroke();

  const isPanel = detail.mode === 'panel';
  const isPatterned = detail.patternType === 'bermotif' && detail.patternRepeatCm > 0;
  const displayCutHeight = isPanel ? detail.adjustedCutHeightCm : detail.tinggiPotongCm;

  // Title line
  ctx.font = '600 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = COLORS.green;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    isPanel
      ? `Pola Potong: Metode Panel (${detail.jumlahPanel} panel)`
      : 'Pola Potong: Kain Utuh Horizontal',
    x + 14,
    y + 10
  );

  ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = COLORS.muted;
  ctx.textAlign = 'right';
  ctx.fillText(getModeSummary(detail), x + w - 14, y + 11);

  const areaLeft = x + 64;
  const areaRight = x + w - 20;
  const areaTop = y + 40;
  const areaBottom = y + h - 22;
  const maxW = Math.max(80, areaRight - areaLeft);
  const maxH = Math.max(40, areaBottom - areaTop);

  if (!isPanel) {
    const realLenCm = Math.max(1, detail.meterPerUnit * 100);
    const realW = Math.max(1, detail.lebarKainCm);
    const scale = Math.min(maxW / realLenCm, maxH / realW);
    const drawW = Math.max(18, realLenCm * scale);
    const drawH = Math.max(16, realW * scale);
    const boxX = areaLeft + (maxW - drawW) / 2;
    const boxY = areaTop + (maxH - drawH) / 2;
    const usedRatio = Math.min(1, Math.max(0, detail.tinggiPotongCm / realW));
    const usedH = drawH * usedRatio;

    // Left vertical axis (W)
    const axX = boxX - 10;
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(axX, boxY);
    ctx.lineTo(axX, boxY + drawH);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(axX - 3, boxY + 4);
    ctx.lineTo(axX, boxY);
    ctx.lineTo(axX + 3, boxY + 4);
    ctx.moveTo(axX - 3, boxY + drawH - 4);
    ctx.lineTo(axX, boxY + drawH);
    ctx.lineTo(axX + 3, boxY + drawH - 4);
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = '700 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.green;
    ctx.fillText('W', axX - 6, boxY + drawH / 2 - 5);
    ctx.font = '400 9.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(formatDimension(detail.lebarKainCm), axX - 6, boxY + drawH / 2 + 6);

    // Top axis (roll length)
    const axY = boxY - 9;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(boxX, axY);
    ctx.lineTo(boxX + drawW, axY);
    ctx.stroke();
    ctx.font = '600 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = COLORS.goldDark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      drawW >= 150
        ? `Arah gulungan · ${formatMeter(detail.meterPerUnit)} m`
        : `${formatMeter(detail.meterPerUnit)} m`,
      boxX + drawW / 2,
      axY - 2
    );

    // Roll dashed box
    roundRectPath(ctx, boxX, boxY, drawW, drawH, 4);
    ctx.fillStyle = COLORS.surface;
    ctx.fill();
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#C9D1CC';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Used cut strip
    roundRectPath(ctx, boxX, boxY, drawW, usedH, 4);
    ctx.fillStyle = COLORS.greenTint;
    ctx.fill();
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    if (drawW >= 120 && usedH >= 18) {
      ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = COLORS.green;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${formatMeter(detail.meterPerUnit)} m × ${formatDimension(detail.tinggiPotongCm)} cm`,
        boxX + drawW / 2,
        boxY + usedH / 2
      );
    }
  } else {
    const maxVisible = Math.min(detail.jumlahPanel, 6);
    const hasOverflow = detail.jumlahPanel > 6;
    const slotCount = hasOverflow ? maxVisible + 1 : maxVisible;
    const gap = slotCount >= 6 ? 6 : 8;
    const availW = Math.max(60, maxW - gap * (slotCount - 1));
    const realW = Math.max(1, detail.lebarKainCm);
    const realH = Math.max(1, displayCutHeight);
    const scale = Math.min(availW / (slotCount * realW), maxH / realH);
    const panelW = realW * scale;
    const panelH = realH * scale;
    const totalDrawW = slotCount * panelW + gap * (slotCount - 1);
    const startX = areaLeft + (maxW - totalDrawW) / 2;
    const startY = areaTop + (maxH - panelH) / 2;

    // Left vertical axis (Potong)
    const axX = startX - 10;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(axX, startY);
    ctx.lineTo(axX, startY + panelH);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(axX - 3, startY + 4);
    ctx.lineTo(axX, startY);
    ctx.lineTo(axX + 3, startY + 4);
    ctx.moveTo(axX - 3, startY + panelH - 4);
    ctx.lineTo(axX, startY + panelH);
    ctx.lineTo(axX + 3, startY + panelH - 4);
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = '700 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = COLORS.goldDark;
    ctx.fillText('Potong', axX - 6, startY + panelH / 2 - 5);
    ctx.font = '400 9.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(formatDimension(displayCutHeight), axX - 6, startY + panelH / 2 + 6);

    // Top axis over P1 (W)
    const axY = startY - 8;
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(startX, axY);
    ctx.lineTo(startX + panelW, axY);
    ctx.stroke();
    ctx.font = '700 9.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.green;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      panelW >= 42 ? `W ${formatDimension(detail.lebarKainCm)}` : formatDimension(detail.lebarKainCm),
      startX + panelW / 2,
      axY - 2
    );

    const repeatLines =
      isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 5) : 0;

    for (let i = 0; i < maxVisible; i++) {
      const px = startX + i * (panelW + gap);
      const isStaggered = isPatterned && detail.patternMatch === 'half-drop' && i % 2 === 1;
      roundRectPath(ctx, px, startY, panelW, panelH, Math.min(4, panelW / 5));
      ctx.fillStyle = isStaggered ? COLORS.goldTint : COLORS.greenTint;
      ctx.fill();
      ctx.strokeStyle = isStaggered ? COLORS.gold : COLORS.green;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      if (repeatLines > 0) {
        ctx.save();
        ctx.setLineDash([3, 2.5]);
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = 0.9;
        for (let r = 0; r < repeatLines; r++) {
          const shift = isStaggered ? 0.5 : 0;
          const frac = (r + 1 - shift) / (repeatLines + 1);
          const ly = startY + Math.max(0.1, Math.min(0.9, frac)) * panelH;
          ctx.beginPath();
          ctx.moveTo(px + 2, ly);
          ctx.lineTo(px + panelW - 2, ly);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (panelW >= 34 && panelH >= 40) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 10.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = COLORS.green;
        ctx.fillText(`P${i + 1}`, px + panelW / 2, startY + panelH / 2 - 5);
        ctx.font = '400 8.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = COLORS.muted;
        ctx.fillText(formatDimension(displayCutHeight), px + panelW / 2, startY + panelH / 2 + 7);
      } else if (panelW >= 20 && panelH >= 18) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 9px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = COLORS.green;
        ctx.fillText(`P${i + 1}`, px + panelW / 2, startY + panelH / 2);
      }
    }

    if (hasOverflow) {
      const px = startX + maxVisible * (panelW + gap);
      roundRectPath(ctx, px, startY, panelW, panelH, Math.min(4, panelW / 5));
      ctx.fillStyle = COLORS.goldTint;
      ctx.fill();
      ctx.save();
      ctx.setLineDash([3, 2]);
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = COLORS.goldDark;
      ctx.fillText(`+${detail.jumlahPanel - maxVisible}`, px + panelW / 2, startY + panelH / 2);
    }
  }

  ctx.font = '400 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = COLORS.soft;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(
    'Digambar sesuai skala perbandingan asli (W = lebar kain)',
    x + w / 2,
    y + h - 7
  );
}

export async function exportProjectAsPng(
  payload: ExportProjectPayload
): Promise<{ filename: string }> {
  // Brief wait for cached fonts without stalling offline
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 350)),
    ]);
  }

  const totals = calculateProjectTotals(payload.rooms, payload.pricing);
  const photoMap = await loadRoomPhotosMap(payload.rooms);
  const customerFields = getCustomerFields(payload.customer);

  const W = 760;
  const PAD = 28;
  const INNER_W = W - PAD * 2;
  const CARD_PAD = 20;
  const CARD_INNER_W = INNER_W - CARD_PAD * 2;

  // Offscreen scratch canvas for accurate text height measurement
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) {
    throw new Error('Perangkat tidak mendukung pembuatan gambar.');
  }

  const headerH = 104;

  // Measure customer box
  mctx.font = '400 12.5px "Plus Jakarta Sans", system-ui, sans-serif';
  const measuredCustomerRows = customerFields.map((f) => ({
    ...f,
    lines: wrapTextLines(mctx, f.value, CARD_INNER_W - 110),
  }));
  const customerBoxH =
    measuredCustomerRows.length > 0
      ? 36 + measuredCustomerRows.reduce((acc, r) => acc + Math.max(1, r.lines.length) * 18 + 4, 0) + 12
      : 0;

  // Measure room cards
  const diagramH = 136;
  const photoThumbW = 148;
  const photoThumbH = 110;
  const roomLayouts = totals.results.map((res, idx) => {
    const room = payload.rooms[idx];
    const specs = buildSpecItems(res);
    const specRows = Math.ceil(specs.length / 2);
    const breakdown = res.valid ? buildBreakdownRows(res) : [];
    const photos = room ? photoMap.get(room.id) || [] : [];

    let h = CARD_PAD;
    h += 46; // Room title & subtotal
    h += 12; // Divider gap
    h += specRows * 34; // 2-col spec grid
    if (res.valid) {
      h += 12 + diagramH;
    }
    if (photos.length > 0) {
      const hasCaption = photos.some((p) => p.caption?.trim());
      h += 16 + 18 + photoThumbH + (hasCaption ? 18 : 0);
    }
    if (breakdown.length > 0) {
      h += 16 + breakdown.length * 28 + 6;
    }
    h += CARD_PAD;

    return { res, specs, breakdown, photos, height: h };
  });

  const totalBoxH = 106;
  const footerH = 62;

  let totalH = headerH + 20;
  if (customerBoxH > 0) totalH += customerBoxH + 16;
  for (const r of roomLayouts) totalH += r.height + 14;
  totalH += totalBoxH + 20 + footerH;

  // Safe DPR scaling for iOS Safari / Android WebView canvas limits
  const maxArea = 14_000_000;
  const maxDim = 4096;
  let dpr = 2;
  if (totalH * dpr > maxDim) {
    dpr = Math.max(0.75, maxDim / totalH);
  }
  if (W * dpr * (totalH * dpr) > maxArea) {
    dpr = Math.max(0.75, Math.sqrt(maxArea / (W * totalH)));
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(totalH * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Perangkat tidak mendukung pembuatan gambar.');
  }
  ctx.scale(dpr, dpr);

  // Page canvas background
  ctx.fillStyle = COLORS.canvas;
  ctx.fillRect(0, 0, W, totalH);

  // Brand Header Band
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, headerH - 4, W, 4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#E6D5AF';
  ctx.fillText(APP_INFO.brand.toUpperCase(), PAD, 24);

  ctx.font = '700 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Ringkasan Estimasi Gorden Kain', PAD, 42);

  ctx.textAlign = 'right';
  ctx.font = '600 13.5px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(payload.estimateNumber, W - PAD, 34);

  ctx.font = '400 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#D7E3DC';
  ctx.fillText(
    formatDateId(payload.createdAt || new Date().toISOString()),
    W - PAD,
    56
  );

  let y = headerH + 20;

  // Customer Info Card
  if (customerBoxH > 0) {
    roundRectPath(ctx, PAD, y, INNER_W, customerBoxH, 14);
    ctx.fillStyle = COLORS.surface;
    ctx.fill();
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = COLORS.goldDark;
    ctx.fillText('DATA CUSTOMER & PROYEK', PAD + CARD_PAD, y + 14);

    let cy = y + 36;
    for (const row of measuredCustomerRows) {
      ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.muted;
      ctx.fillText(row.label, PAD + CARD_PAD, cy);

      ctx.font = '500 12.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.ink;
      for (let li = 0; li < row.lines.length; li++) {
        ctx.fillText(row.lines[li], PAD + CARD_PAD + 98, cy + li * 18);
      }
      cy += Math.max(1, row.lines.length) * 18 + 4;
    }

    y += customerBoxH + 16;
  }

  // Room Cards
  for (const layout of roomLayouts) {
    const { res, specs, breakdown, photos, height } = layout;

    roundRectPath(ctx, PAD, y, INNER_W, height, 14);
    ctx.fillStyle = COLORS.surface;
    ctx.fill();
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    let ry = y + CARD_PAD;

    // Room Header
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(res.displayName, PAD + CARD_PAD, ry);

    ctx.font = '500 12px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(
      res.valid
        ? `${formatDimension(res.lebarCm)} × ${formatDimension(res.tinggiCm)} cm · ${res.jumlahUnit} unit`
        : 'Ukuran belum diisi lengkap',
      PAD + CARD_PAD,
      ry + 23
    );

    ctx.textAlign = 'right';
    ctx.font = '700 17px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = COLORS.green;
    ctx.fillText(formatRupiah(res.subtotalBidang), PAD + INNER_W - CARD_PAD, ry + 2);

    ctx.font = '400 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = COLORS.soft;
    ctx.fillText('Subtotal bidang', PAD + INNER_W - CARD_PAD, ry + 25);

    ry += 46;

    // Hairline
    ctx.strokeStyle = COLORS.lineSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD + CARD_PAD, ry);
    ctx.lineTo(PAD + INNER_W - CARD_PAD, ry);
    ctx.stroke();
    ry += 12;

    // Spec Grid (2 columns)
    const colW = (CARD_INNER_W - 18) / 2;
    for (let i = 0; i < specs.length; i++) {
      const col = i % 2;
      const rowIdx = Math.floor(i / 2);
      const sx = PAD + CARD_PAD + col * (colW + 18);
      const sy = ry + rowIdx * 34;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '500 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.soft;
      ctx.fillText(specs[i].label, sx, sy);

      ctx.font = '500 11.8px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.ink;
      const val = specs[i].value;
      const truncated = val.length > 44 ? `${val.slice(0, 42)}…` : val;
      ctx.fillText(truncated, sx, sy + 14);
    }
    ry += Math.ceil(specs.length / 2) * 34;

    // Proportional Cutting Diagram
    if (res.valid) {
      ry += 12;
      drawCanvasDiagram(ctx, res.gorden, PAD + CARD_PAD, ry, CARD_INNER_W, diagramH);
      ry += diagramH;
    }

    // Reference Photos
    if (photos.length > 0) {
      ry += 16;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = COLORS.muted;
      ctx.fillText('FOTO REFERENSI LAPANGAN', PAD + CARD_PAD, ry);
      ry += 18;

      const hasCaption = photos.some((p) => p.caption?.trim());
      photos.slice(0, 3).forEach((photo, pi) => {
        const px = PAD + CARD_PAD + pi * (photoThumbW + 12);
        const srcW = photo.img.naturalWidth || photo.img.width;
        const srcH = photo.img.naturalHeight || photo.img.height;
        if (srcW > 0 && srcH > 0) {
          ctx.save();
          roundRectPath(ctx, px, ry, photoThumbW, photoThumbH, 8);
          ctx.clip();
          const targetRatio = photoThumbW / photoThumbH;
          const srcRatio = srcW / srcH;
          let sx = 0;
          let sy = 0;
          let sw = srcW;
          let sh = srcH;
          if (srcRatio > targetRatio) {
            sw = srcH * targetRatio;
            sx = (srcW - sw) / 2;
          } else {
            sh = srcW / targetRatio;
            sy = (srcH - sh) / 2;
          }
          ctx.drawImage(photo.img, sx, sy, sw, sh, px, ry, photoThumbW, photoThumbH);
          ctx.restore();
        }

        roundRectPath(ctx, px, ry, photoThumbW, photoThumbH, 8);
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (photo.caption?.trim()) {
          ctx.font = '400 10px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillStyle = COLORS.muted;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          const cap = photo.caption.trim();
          ctx.fillText(cap.length > 24 ? `${cap.slice(0, 22)}…` : cap, px, ry + photoThumbH + 4);
        }
      });

      ry += photoThumbH + (hasCaption ? 18 : 0);
    }

    // Cost Breakdown
    if (breakdown.length > 0) {
      ry += 16;
      for (let bi = 0; bi < breakdown.length; bi++) {
        const row = breakdown[bi];
        ctx.strokeStyle = COLORS.lineSoft;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(PAD + CARD_PAD, ry);
        ctx.lineTo(PAD + INNER_W - CARD_PAD, ry);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillStyle = COLORS.ink;
        ctx.fillText(row.label, PAD + CARD_PAD, ry + 14);

        if (row.sub) {
          const labelW = ctx.measureText(row.label).width;
          ctx.font = '400 11px "IBM Plex Mono", ui-monospace, monospace';
          ctx.fillStyle = COLORS.soft;
          ctx.fillText(`  ·  ${row.sub}`, PAD + CARD_PAD + labelW, ry + 14);
        }

        ctx.textAlign = 'right';
        ctx.font = '500 12px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = COLORS.ink;
        ctx.fillText(row.value, PAD + INNER_W - CARD_PAD, ry + 14);

        ry += 28;
      }
    }

    y += height + 14;
  }

  // Grand Total Box
  roundRectPath(ctx, PAD, y, INNER_W, totalBoxH, 14);
  ctx.fillStyle = COLORS.green;
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(PAD, y + 18, 5, totalBoxH - 36);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#E6D5AF';
  ctx.fillText('TOTAL ESTIMASI PROYEK', PAD + 26, y + 26);

  ctx.font = '400 12px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = '#D7E3DC';
  const vitraseNote =
    totals.totalMeterVitrase > 0
      ? ` · ${formatMeter(totals.totalMeterVitrase)} m vitrase`
      : '';
  ctx.fillText(
    `${totals.totalBidang} bidang · ${totals.totalUnit} unit · ${formatMeter(totals.totalMeterGorden)} m gorden${vitraseNote}`,
    PAD + 26,
    y + 52
  );

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(formatRupiah(totals.totalProyek), PAD + INNER_W - 24, y + totalBoxH / 2 - 4);

  y += totalBoxH + 20;

  // Footer
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(
    'Estimasi awal — harga akhir menyesuaikan konfirmasi survei & ketersediaan bahan.',
    W / 2,
    y + 8
  );
  ctx.font = '400 10.5px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = COLORS.soft;
  ctx.fillText(`${APP_INFO.name} · ${APP_INFO.brand} · ${APP_INFO.version}`, W / 2, y + 28);

  const filename = getExportFilename(payload.estimateNumber, payload.customer.nama, 'png');
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) {
    throw new Error('Gagal membuat file gambar PNG.');
  }
  triggerBlobDownload(blob, filename);
  return { filename };
}

/* ============================================================================
 * 2. PDF EXPORT (Pure Vector jsPDF — Crisp Print-Ready Multi-Page A4)
 * ============================================================================ */

function drawPdfDiagram(
  doc: jsPDF,
  detail: FabricCalculationDetail,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const [gR, gG, gB] = hexToRgb(COLORS.green);
  const [gtR, gtG, gtB] = hexToRgb(COLORS.greenTint);
  const [gdR, gdG, gdB] = hexToRgb(COLORS.gold);
  const [gdtR, gdtG, gdtB] = hexToRgb(COLORS.goldTint);
  const [gdkR, gdkG, gdkB] = hexToRgb(COLORS.goldDark);
  const [cR, cG, cB] = hexToRgb(COLORS.canvas);
  const [lR, lG, lB] = hexToRgb(COLORS.line);
  const [mR, mG, mB] = hexToRgb(COLORS.muted);
  const [sR, sG, sB] = hexToRgb(COLORS.soft);

  doc.setFillColor(cR, cG, cB);
  doc.setDrawColor(lR, lG, lB);
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, h, 2, 2, 'FD');

  const isPanel = detail.mode === 'panel';
  const isPatterned = detail.patternType === 'bermotif' && detail.patternRepeatCm > 0;
  const displayCutHeight = isPanel ? detail.adjustedCutHeightCm : detail.tinggiPotongCm;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(gR, gG, gB);
  doc.text(
    isPanel
      ? `Pola Potong: Metode Panel (${detail.jumlahPanel} panel)`
      : 'Pola Potong: Kain Utuh Horizontal',
    x + 3.5,
    y + 4.5
  );

  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(mR, mG, mB);
  doc.text(getModeSummary(detail), x + w - 3.5, y + 4.5, { align: 'right' });

  const areaLeft = x + 16;
  const areaRight = x + w - 5;
  const areaTop = y + 9.5;
  const areaBottom = y + h - 5.5;
  const maxW = Math.max(20, areaRight - areaLeft);
  const maxH = Math.max(10, areaBottom - areaTop);

  if (!isPanel) {
    const realLenCm = Math.max(1, detail.meterPerUnit * 100);
    const realW = Math.max(1, detail.lebarKainCm);
    const scale = Math.min(maxW / realLenCm, maxH / realW);
    const drawW = Math.max(5, realLenCm * scale);
    const drawH = Math.max(4, realW * scale);
    const boxX = areaLeft + (maxW - drawW) / 2;
    const boxY = areaTop + (maxH - drawH) / 2;
    const usedRatio = Math.min(1, Math.max(0, detail.tinggiPotongCm / realW));
    const usedH = drawH * usedRatio;

    // Vertical W axis
    const axX = boxX - 2.5;
    doc.setDrawColor(gR, gG, gB);
    doc.setLineWidth(0.3);
    doc.line(axX, boxY, axX, boxY + drawH);
    doc.setFont('courier', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(gR, gG, gB);
    doc.text(`W ${formatDimension(detail.lebarKainCm)}`, axX - 1.2, boxY + drawH / 2 + 0.8, {
      align: 'right',
    });

    // Top axis
    doc.setDrawColor(gdR, gdG, gdB);
    doc.line(boxX, boxY - 2, boxX + drawW, boxY - 2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(gdkR, gdkG, gdkB);
    doc.text(`${formatMeter(detail.meterPerUnit)} m`, boxX + drawW / 2, boxY - 2.8, {
      align: 'center',
    });

    // Roll background & used cut strip
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(195, 203, 198);
    doc.setLineWidth(0.25);
    doc.roundedRect(boxX, boxY, drawW, drawH, 1, 1, 'FD');

    doc.setFillColor(gtR, gtG, gtB);
    doc.setDrawColor(gR, gG, gB);
    doc.setLineWidth(0.35);
    doc.roundedRect(boxX, boxY, drawW, usedH, 1, 1, 'FD');

    if (drawW >= 32 && usedH >= 5) {
      doc.setFont('courier', 'normal');
      doc.setFontSize(6.2);
      doc.setTextColor(gR, gG, gB);
      doc.text(
        `${formatMeter(detail.meterPerUnit)} m x ${formatDimension(detail.tinggiPotongCm)} cm`,
        boxX + drawW / 2,
        boxY + usedH / 2 + 0.9,
        { align: 'center' }
      );
    }
  } else {
    const maxVisible = Math.min(detail.jumlahPanel, 6);
    const hasOverflow = detail.jumlahPanel > 6;
    const slotCount = hasOverflow ? maxVisible + 1 : maxVisible;
    const gap = 1.8;
    const availW = Math.max(16, maxW - gap * (slotCount - 1));
    const realW = Math.max(1, detail.lebarKainCm);
    const realH = Math.max(1, displayCutHeight);
    const scale = Math.min(availW / (slotCount * realW), maxH / realH);
    const panelW = realW * scale;
    const panelH = realH * scale;
    const totalDrawW = slotCount * panelW + gap * (slotCount - 1);
    const startX = areaLeft + (maxW - totalDrawW) / 2;
    const startY = areaTop + (maxH - panelH) / 2;

    // Left Potong axis
    const axX = startX - 2.5;
    doc.setDrawColor(gdR, gdG, gdB);
    doc.setLineWidth(0.3);
    doc.line(axX, startY, axX, startY + panelH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.8);
    doc.setTextColor(gdkR, gdkG, gdkB);
    doc.text(`${formatDimension(displayCutHeight)} cm`, axX - 1.2, startY + panelH / 2 + 0.8, {
      align: 'right',
    });

    // Top W axis over P1
    doc.setDrawColor(gR, gG, gB);
    doc.line(startX, startY - 1.8, startX + panelW, startY - 1.8);
    doc.setFont('courier', 'bold');
    doc.setFontSize(5.8);
    doc.setTextColor(gR, gG, gB);
    doc.text(`W ${formatDimension(detail.lebarKainCm)}`, startX + panelW / 2, startY - 2.6, {
      align: 'center',
    });

    const repeatLines =
      isPatterned && detail.repeatCount > 1 ? Math.min(detail.repeatCount - 1, 5) : 0;

    for (let i = 0; i < maxVisible; i++) {
      const px = startX + i * (panelW + gap);
      const isStaggered = isPatterned && detail.patternMatch === 'half-drop' && i % 2 === 1;
      doc.setFillColor(isStaggered ? gdtR : gtR, isStaggered ? gdtG : gtG, isStaggered ? gdtB : gtB);
      doc.setDrawColor(isStaggered ? gdR : gR, isStaggered ? gdG : gG, isStaggered ? gdB : gB);
      doc.setLineWidth(0.3);
      doc.roundedRect(px, startY, panelW, panelH, 0.8, 0.8, 'FD');

      if (repeatLines > 0) {
        doc.setDrawColor(gdR, gdG, gdB);
        doc.setLineWidth(0.2);
        doc.setLineDashPattern([0.8, 0.8], 0);
        for (let r = 0; r < repeatLines; r++) {
          const shift = isStaggered ? 0.5 : 0;
          const frac = (r + 1 - shift) / (repeatLines + 1);
          const ly = startY + Math.max(0.1, Math.min(0.9, frac)) * panelH;
          doc.line(px + 0.5, ly, px + panelW - 0.5, ly);
        }
        doc.setLineDashPattern([], 0);
      }

      if (panelW >= 7 && panelH >= 6) {
        doc.setFont('courier', 'bold');
        doc.setFontSize(panelW >= 11 ? 6.5 : 5.5);
        doc.setTextColor(gR, gG, gB);
        doc.text(`P${i + 1}`, px + panelW / 2, startY + panelH / 2 + 0.8, { align: 'center' });
      }
    }

    if (hasOverflow) {
      const px = startX + maxVisible * (panelW + gap);
      doc.setFillColor(gdtR, gdtG, gdtB);
      doc.setDrawColor(gdR, gdG, gdB);
      doc.setLineDashPattern([1, 0.8], 0);
      doc.roundedRect(px, startY, panelW, panelH, 0.8, 0.8, 'FD');
      doc.setLineDashPattern([], 0);
      doc.setFont('courier', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(gdkR, gdkG, gdkB);
      doc.text(`+${detail.jumlahPanel - maxVisible}`, px + panelW / 2, startY + panelH / 2 + 0.8, {
        align: 'center',
      });
    }
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.8);
  doc.setTextColor(sR, sG, sB);
  doc.text('Digambar sesuai skala perbandingan asli (W = lebar kain)', x + w / 2, y + h - 1.8, {
    align: 'center',
  });
}

export async function exportProjectAsPdf(
  payload: ExportProjectPayload
): Promise<{ filename: string }> {
  const totals = calculateProjectTotals(payload.rooms, payload.pricing);
  const photoMap = await loadRoomPhotosMap(payload.rooms);
  const customerFields = getCustomerFields(payload.customer);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = 210;
  const pageH = 297;
  const marginX = 14;
  const contentW = pageW - marginX * 2;
  const maxY = pageH - 17;

  const [gR, gG, gB] = hexToRgb(COLORS.green);
  const [gdR, gdG, gdB] = hexToRgb(COLORS.gold);
  const [gdkR, gdkG, gdkB] = hexToRgb(COLORS.goldDark);
  const [iR, iG, iB] = hexToRgb(COLORS.ink);
  const [mR, mG, mB] = hexToRgb(COLORS.muted);
  const [sR, sG, sB] = hexToRgb(COLORS.soft);
  const [lR, lG, lB] = hexToRgb(COLORS.line);
  const [lsR, lsG, lsB] = hexToRgb(COLORS.lineSoft);
  const [cR, cG, cB] = hexToRgb(COLORS.canvas);

  const drawPageBackground = () => {
    doc.setFillColor(cR, cG, cB);
    doc.rect(0, 0, pageW, pageH, 'F');
  };

  const drawRunningHeader = () => {
    doc.setFillColor(gR, gG, gB);
    doc.rect(0, 0, pageW, 11, 'F');
    doc.setFillColor(gdR, gdG, gdB);
    doc.rect(0, 11, pageW, 0.7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(`${APP_INFO.name} — ${payload.estimateNumber}`, marginX, 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(230, 213, 175);
    doc.text(APP_INFO.brand, pageW - marginX, 7, { align: 'right' });
  };

  // Page 1 header
  drawPageBackground();
  doc.setFillColor(gR, gG, gB);
  doc.rect(0, 0, pageW, 27, 'F');
  doc.setFillColor(gdR, gdG, gdB);
  doc.rect(0, 27, pageW, 1.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(230, 213, 175);
  doc.text(APP_INFO.brand.toUpperCase(), marginX, 9.5);

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Ringkasan Estimasi Gorden Kain', marginX, 18.5);

  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text(payload.estimateNumber, pageW - marginX, 12.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(215, 227, 220);
  doc.text(formatDateId(payload.createdAt || new Date().toISOString()), pageW - marginX, 18.5, {
    align: 'right',
  });

  let y = 34;

  // Customer info box
  if (customerFields.length > 0) {
    doc.setFontSize(8.2);
    const wrapped = customerFields.map((f) => ({
      label: f.label,
      lines: doc.splitTextToSize(f.value, contentW - 34) as string[],
    }));
    const boxH = 10 + wrapped.reduce((sum, r) => sum + r.lines.length * 4.4 + 1.4, 0) + 2;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(lR, lG, lB);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, y, contentW, boxH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(gdkR, gdkG, gdkB);
    doc.text('DATA CUSTOMER & PROYEK', marginX + 5, y + 6);

    let cy = y + 11;
    for (const row of wrapped) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(mR, mG, mB);
      doc.text(row.label, marginX + 5, cy);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(iR, iG, iB);
      doc.text(row.lines, marginX + 29, cy);
      cy += row.lines.length * 4.4 + 1.4;
    }
    y += boxH + 5;
  }

  // Room cards
  const diagramH = 31;
  const photoW = 40;
  const photoH = 29;

  for (let idx = 0; idx < totals.results.length; idx++) {
    const res = totals.results[idx];
    const room = payload.rooms[idx];
    const specs = buildSpecItems(res);
    const breakdown = res.valid ? buildBreakdownRows(res) : [];
    const photos = room ? photoMap.get(room.id) || [] : [];

    const specRows = Math.ceil(specs.length / 2);
    let cardH = 5 + 12 + 3 + specRows * 9.5;
    if (res.valid) cardH += 3 + diagramH;
    if (photos.length > 0) {
      const hasCap = photos.some((p) => p.caption?.trim());
      cardH += 5 + 5 + photoH + (hasCap ? 4.5 : 0);
    }
    if (breakdown.length > 0) {
      cardH += 5 + breakdown.length * 6.5;
    }
    cardH += 4.5;

    if (y + cardH > maxY && y > 35) {
      doc.addPage();
      drawPageBackground();
      drawRunningHeader();
      y = 17;
    }

    // Card surface
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(lR, lG, lB);
    doc.setLineWidth(0.25);
    doc.roundedRect(marginX, y, contentW, cardH, 2.5, 2.5, 'FD');

    let ry = y + 5;
    const innerX = marginX + 5;
    const innerW = contentW - 10;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(iR, iG, iB);
    doc.text(res.displayName, innerX, ry + 3.2);

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(mR, mG, mB);
    doc.text(
      res.valid
        ? `${formatDimension(res.lebarCm)} x ${formatDimension(res.tinggiCm)} cm · ${res.jumlahUnit} unit`
        : 'Ukuran belum diisi lengkap',
      innerX,
      ry + 8.2
    );

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(gR, gG, gB);
    doc.text(formatRupiah(res.subtotalBidang), marginX + contentW - 5, ry + 3.6, {
      align: 'right',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(sR, sG, sB);
    doc.text('Subtotal bidang', marginX + contentW - 5, ry + 8.2, { align: 'right' });

    ry += 12;
    doc.setDrawColor(lsR, lsG, lsB);
    doc.setLineWidth(0.2);
    doc.line(innerX, ry, innerX + innerW, ry);
    ry += 3;

    // Spec grid (2 columns)
    const colW = (innerW - 6) / 2;
    for (let si = 0; si < specs.length; si++) {
      const col = si % 2;
      const rIdx = Math.floor(si / 2);
      const sx = innerX + col * (colW + 6);
      const sy = ry + rIdx * 9.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(sR, sG, sB);
      doc.text(specs[si].label, sx, sy + 2.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(iR, iG, iB);
      const val = specs[si].value;
      doc.text(val.length > 48 ? `${val.slice(0, 46)}…` : val, sx, sy + 6.4);
    }
    ry += specRows * 9.5;

    // Cutting diagram
    if (res.valid) {
      ry += 3;
      drawPdfDiagram(doc, res.gorden, innerX, ry, innerW, diagramH);
      ry += diagramH;
    }

    // Reference photos
    if (photos.length > 0) {
      ry += 5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(mR, mG, mB);
      doc.text('FOTO REFERENSI LAPANGAN', innerX, ry + 2.2);
      ry += 5;

      const hasCap = photos.some((p) => p.caption?.trim());
      photos.slice(0, 3).forEach((photo, pi) => {
        const px = innerX + pi * (photoW + 4);
        const cropped = cropPhotoToDataUrl(photo.img, photoW, photoH);
        if (cropped) {
          doc.addImage(cropped, 'JPEG', px, ry, photoW, photoH);
          doc.setDrawColor(lR, lG, lB);
          doc.setLineWidth(0.2);
          doc.rect(px, ry, photoW, photoH, 'S');
        }
        if (photo.caption?.trim()) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.2);
          doc.setTextColor(mR, mG, mB);
          const cap = photo.caption.trim();
          doc.text(cap.length > 26 ? `${cap.slice(0, 24)}…` : cap, px, ry + photoH + 3.2);
        }
      });
      ry += photoH + (hasCap ? 4.5 : 0);
    }

    // Cost breakdown
    if (breakdown.length > 0) {
      ry += 5;
      for (const row of breakdown) {
        doc.setDrawColor(lsR, lsG, lsB);
        doc.setLineWidth(0.18);
        doc.line(innerX, ry, innerX + innerW, ry);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.6);
        doc.setTextColor(iR, iG, iB);
        doc.text(row.label, innerX, ry + 4.3);

        if (row.sub) {
          const labelWidth = doc.getTextWidth(row.label);
          doc.setFont('courier', 'normal');
          doc.setFontSize(6.9);
          doc.setTextColor(sR, sG, sB);
          doc.text(` · ${row.sub}`, innerX + labelWidth, ry + 4.3);
        }

        doc.setFont('courier', 'bold');
        doc.setFontSize(7.8);
        doc.setTextColor(iR, iG, iB);
        doc.text(row.value, innerX + innerW, ry + 4.3, { align: 'right' });

        ry += 6.5;
      }
    }

    y += cardH + 4.5;
  }

  // Grand total block
  const totalBoxH = 24;
  if (y + totalBoxH > maxY) {
    doc.addPage();
    drawPageBackground();
    drawRunningHeader();
    y = 17;
  }

  doc.setFillColor(gR, gG, gB);
  doc.roundedRect(marginX, y, contentW, totalBoxH, 2.5, 2.5, 'F');
  doc.setFillColor(gdR, gdG, gdB);
  doc.rect(marginX, y + 4.5, 1.5, totalBoxH - 9, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(230, 213, 175);
  doc.text('TOTAL ESTIMASI PROYEK', marginX + 6.5, y + 9);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(215, 227, 220);
  const vitraseNote =
    totals.totalMeterVitrase > 0
      ? ` · ${formatMeter(totals.totalMeterVitrase)} m vitrase`
      : '';
  doc.text(
    `${totals.totalBidang} bidang · ${totals.totalUnit} unit · ${formatMeter(totals.totalMeterGorden)} m gorden${vitraseNote}`,
    marginX + 6.5,
    y + 16
  );

  doc.setFont('courier', 'bold');
  doc.setFontSize(16.5);
  doc.setTextColor(255, 255, 255);
  doc.text(formatRupiah(totals.totalProyek), marginX + contentW - 6, y + 13.8, {
    align: 'right',
  });

  // Running footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(lR, lG, lB);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageH - 12, pageW - marginX, pageH - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(mR, mG, mB);
    doc.text(
      'Estimasi awal — harga akhir menyesuaikan konfirmasi survei & ketersediaan bahan.',
      marginX,
      pageH - 7.5
    );
    doc.setFont('courier', 'normal');
    doc.text(`Hal. ${p} / ${pageCount}`, pageW - marginX, pageH - 7.5, { align: 'right' });
  }

  const filename = getExportFilename(payload.estimateNumber, payload.customer.nama, 'pdf');
  const blob = doc.output('blob');
  triggerBlobDownload(blob, filename);
  return { filename };
}
