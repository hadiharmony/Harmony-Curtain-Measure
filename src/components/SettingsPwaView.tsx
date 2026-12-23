import { CheckCircle2, Download, FileDown, RotateCcw, Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import {
  APP_INFO,
  DEFAULT_PRICING,
  FULLNESS_STANDARD,
  MAX_HISTORY_PROJECTS,
  PricingConfig,
  RAIL_EXTRA_CM,
  STANDARD_ALLOWANCE,
  VITRASE_FULLNESS_STANDARD,
} from '../config/pricing';
import { ProjectEstimate } from '../types/curtain';
import {
  calculateFabricNeeds,
  formatMeter,
  formatNumberId,
  formatRupiah,
  MANDATORY_TEST_CASES,
} from '../utils/calculator';
import { downloadPwaZipPackage } from '../utils/pwaZip';
import { exportBackupJson, importBackupJson } from '../utils/storage';
import { PWAInstallButton, PWAInstallState } from './PWAInstallButton';

interface SettingsPwaViewProps {
  pricing: PricingConfig;
  history: ProjectEstimate[];
  onUpdatePricing: (next: PricingConfig) => void;
  onRestoreBackup: (history: ProjectEstimate[], pricing: PricingConfig) => void;
  onNotify: (msg: string) => void;
  pwaState?: PWAInstallState;
}

export function SettingsPwaView({
  pricing,
  history,
  onUpdatePricing,
  onRestoreBackup,
  onNotify,
  pwaState,
}: SettingsPwaViewProps) {
  const [downloading, setDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePriceInput = (key: keyof PricingConfig, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    const value = cleaned ? Number.parseInt(cleaned, 10) : 0;
    onUpdatePricing({ ...pricing, [key]: value });
  };

  const handleReset = () => {
    onUpdatePricing(DEFAULT_PRICING);
    onNotify('Harga dasar dikembalikan ke standar Harmony Interior.');
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadPwaZipPackage(pricing);
      onNotify('Paket PWA (.zip) berhasil dibuat dan diunduh.');
    } catch {
      onNotify('Gagal membuat paket ZIP. Silakan coba kembali.');
    } finally {
      setDownloading(false);
    }
  };

  const handleExportBackup = () => {
    try {
      exportBackupJson(pricing, history);
      onNotify(`Backup JSON berhasil diunduh (${history.length} proyek).`);
    } catch {
      onNotify('Gagal membuat file backup. Silakan coba kembali.');
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackupJson(text, history, pricing);
      if (result.ok) {
        onRestoreBackup(result.history, result.pricing);
      }
      onNotify(result.message);
    } catch {
      onNotify('Gagal membaca file backup JSON.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: Pricing & Standards */}
      <div className="lg:col-span-7 space-y-4">
        <section className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#18211C]">
                Konfigurasi Harga Dasar
              </h2>
              <p className="text-xs text-[#5A6760] mt-0.5">
                Perubahan tarif langsung memperbarui seluruh kalkulasi secara real-time.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] text-xs font-medium text-[#18211C] hover:bg-[#F6F7F5] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Standar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                { key: 'gordenPerMeter', label: 'Gorden Kain (per meter)' },
                { key: 'vitrasePerMeter', label: 'Vitrase Lapis Dalam (per meter)' },
                { key: 'relPerMeter', label: 'Rel / Tiang Gorden (per meter)' },
                { key: 'tasselPerPasang', label: 'Tassel & Hook (per pasang)' },
              ] as Array<{ key: keyof PricingConfig; label: string }>
            ).map(({ key, label }) => (
              <div key={key}>
                <label
                  htmlFor={`price-${key}`}
                  className="block text-xs font-medium text-[#5A6760] mb-1.5"
                >
                  {label}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                    Rp
                  </span>
                  <input
                    id={`price-${key}`}
                    type="text"
                    inputMode="numeric"
                    value={pricing[key] === 0 ? '' : String(pricing[key])}
                    onChange={(e) => handlePriceInput(key, e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[48px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] pl-10 pr-3.5 text-sm font-mono font-medium tabular-nums text-[#18211C] focus:bg-white focus:border-[#11402C]"
                  />
                </div>
                <p className="text-[11px] text-[#5A6760] mt-1 font-mono tabular-nums">
                  Aktif: {formatRupiah(pricing[key])}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Mandatory Calculation Verification */}
        <section className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-3.5">
          <div>
            <h2 className="text-base font-semibold text-[#18211C]">
              Verifikasi Rumus Wajib
            </h2>
            <p className="text-xs text-[#5A6760] mt-0.5">
              Dihitung langsung oleh mesin perhitungan aplikasi dengan fullness standar {formatNumberId(FULLNESS_STANDARD, 1)}×.
            </p>
          </div>

          <div className="divide-y divide-[#EEF1EE]">
            {MANDATORY_TEST_CASES.map((tc) => {
              const res = calculateFabricNeeds(
                tc.lebar,
                tc.tinggi,
                tc.lebarKain,
                tc.toleransi,
                tc.fullness,
                tc.qty
              );
              const passed =
                res.mode === tc.expectedMode &&
                res.jumlahPanel === tc.expectedPanels &&
                Math.abs(res.meterPerUnit - tc.expectedMeterExact) < 1e-6;

              return (
                <div key={tc.title} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#18211C]">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${passed ? 'text-[#11402C]' : 'text-red-600'}`}
                      />
                      <span>{tc.title}</span>
                    </div>
                    <p className="text-xs text-[#5A6760] pl-5.5 mt-0.5 font-mono tabular-nums">
                      L {tc.lebar} × T {tc.tinggi} cm · A {tc.toleransi} cm · W {tc.lebarKain} cm · T+A = {res.tinggiPotongCm} cm
                    </p>
                  </div>
                  <div className="pl-5.5 sm:pl-0 sm:text-right shrink-0">
                    <span className="block text-sm font-mono font-semibold text-[#11402C] tabular-nums">
                      {formatNumberId(res.meterPerUnit, res.meterPerUnit === 6.875 ? 3 : 2)} m
                    </span>
                    <span className="block text-[11px] text-[#5A6760] tabular-nums">
                      {res.mode === 'panel' ? `${res.jumlahPanel} panel` : `Kain utuh (${formatMeter(res.meterPerUnit)} m)`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right: Standards & PWA Package */}
      <div className="lg:col-span-5 space-y-4">
        <section className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#18211C]">
              Instalasi &amp; Paket PWA Offline
            </h2>
            <p className="text-xs text-[#5A6760] mt-1 leading-relaxed">
              Aplikasi mendukung pemasangan di Android dan penggunaan offline melalui Service Worker tanpa memerlukan API key atau backend eksternal.
            </p>
          </div>

          <PWAInstallButton pwaState={pwaState} />

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="min-h-[48px] w-full px-5 rounded-xl border border-[#11402C] text-[#11402C] hover:bg-[#11402C]/5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Menyiapkan ZIP...' : 'Unduh Paket PWA (.zip)'}
          </button>

          <div className="pt-3 border-t border-[#EEF1EE] space-y-1.5 text-xs text-[#5A6760]">
            <p className="font-semibold text-[#18211C]">Isi file dalam paket ZIP:</p>
            <p className="font-mono leading-relaxed">
              index.html · manifest.json · sw.js · icon-192.png · icon-512.png · icon-maskable-512.png · apple-touch-icon.png · PANDUAN-INSTALASI.txt
            </p>
          </div>
        </section>

        {/* Backup & Restore Data */}
        <section className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#18211C]">
                Backup &amp; Restore Data
              </h2>
              <p className="text-xs text-[#5A6760] mt-0.5 leading-relaxed">
                Simpan riwayat &amp; tarif dasar ke file JSON agar aman saat ganti HP atau bersihkan cache browser.
              </p>
            </div>
            <span className="text-xs font-mono text-[#11402C] tabular-nums shrink-0">
              {history.length}/{MAX_HISTORY_PROJECTS}
            </span>
          </div>

          {history.length >= MAX_HISTORY_PROJECTS - 5 && (
            <div className="rounded-xl bg-[#F7F1E2] border border-[#E6D5AF] px-3.5 py-2.5 text-xs text-[#5E4718] leading-relaxed">
              Riwayat hampir penuh ({history.length} dari {MAX_HISTORY_PROJECTS} proyek). Unduh backup JSON agar proyek lama tidak tergeser saat menyimpan proyek baru.
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[46px] px-3 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[46px] px-3 rounded-xl border border-[#11402C] text-[#11402C] hover:bg-[#11402C]/5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Pilih file backup JSON"
            />
          </div>
          <p className="text-[11px] text-[#8E9A93] leading-relaxed">
            Saat import, proyek baru akan digabungkan dengan riwayat yang sudah ada (tanpa menghapus data lama yang berbeda ID).
          </p>
        </section>

        <section className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-2.5 text-xs text-[#5A6760]">
          <h3 className="text-sm font-semibold text-[#18211C]">
            Standar Produksi {APP_INFO.brand}
          </h3>
          <div className="divide-y divide-[#EEF1EE]">
            <div className="py-2 flex justify-between">
              <span>Fullness Gorden Utama</span>
              <span className="font-mono font-medium text-[#18211C] tabular-nums">
                {formatNumberId(FULLNESS_STANDARD, 1)}×
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Fullness Vitrase Lapis Dalam</span>
              <span className="font-mono font-medium text-[#18211C] tabular-nums">
                {formatNumberId(VITRASE_FULLNESS_STANDARD, 1)}×
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Toleransi Jahit Standar</span>
              <span className="font-mono font-medium text-[#18211C] tabular-nums">
                {STANDARD_ALLOWANCE} cm
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Toleransi Hemat Kain</span>
              <span className="font-mono font-medium text-[#18211C] tabular-nums">
                10 / 15 / 20 / 25 cm
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Panjang Rel / Tiang Gorden</span>
              <span className="font-mono font-medium text-[#18211C] tabular-nums">
                Lebar + {RAIL_EXTRA_CM} cm
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span>Versi Aplikasi</span>
              <span className="font-mono font-medium text-[#18211C]">
                {APP_INFO.version}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
