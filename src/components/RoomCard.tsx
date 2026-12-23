import { Copy, Minus, Plus, Trash2 } from 'lucide-react';
import {
  FABRIC_WIDTH_PRESETS,
  FULLNESS_STANDARD,
  HEMAT_KAIN_ALLOWANCES,
  PricingConfig,
  RAIL_EXTRA_CM,
  STANDARD_ALLOWANCE,
  VITRASE_FULLNESS_STANDARD,
  VITRASE_WIDTH_DEFAULT,
} from '../config/pricing';
import {
  CurtainRoom,
  FabricPatternType,
  FabricWidthOption,
  FullnessOption,
  HeadingStyle,
  HematAllowance,
  MountingType,
  OpeningType,
  PatternMatchType,
  RoomCalculationResult,
} from '../types/curtain';
import {
  formatDimension,
  formatFullness,
  formatMeter,
  formatRupiah,
} from '../utils/calculator';
import { CuttingDiagram } from './CuttingDiagram';
import { InfoTrigger } from './InfoTrigger';
import { ReferencePhotoSection } from './ReferencePhotoSection';

interface RoomCardProps {
  room: CurtainRoom;
  index: number;
  result: RoomCalculationResult;
  pricing: PricingConfig;
  canDelete: boolean;
  onUpdate: (updated: CurtainRoom) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function RoomCard({
  room,
  index,
  result,
  pricing,
  canDelete,
  onUpdate,
  onDuplicate,
  onDelete,
}: RoomCardProps) {
  const handleUnitChange = (delta: number) => {
    const next = Math.max(1, (room.jumlahUnit || 1) + delta);
    onUpdate({ ...room, jumlahUnit: next });
  };

  const formatDigitsForInput = (raw: string | undefined) => {
    if (!raw) return '';
    const digits = raw.replace(/\D/g, '');
    return digits ? new Intl.NumberFormat('id-ID').format(Number.parseInt(digits, 10)) : '';
  };

  const handlePriceField = (
    field:
      | 'hargaGordenPerMeter'
      | 'hargaVitrasePerMeter'
      | 'hargaRelPerMeter'
      | 'hargaTasselPerPasang'
      | 'biayaPemasanganPerUnit',
    raw: string
  ) => {
    const digits = raw.replace(/\D/g, '');
    onUpdate({ ...room, [field]: digits });
  };

  return (
    <article className="rounded-2xl bg-white border border-[#E2E6E2] overflow-hidden">
      {/* Card Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#EEF1EE] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium text-[#B89242] tabular-nums shrink-0">
              {String(index + 1).padStart(2, '0')}.
            </span>
            <input
              type="text"
              value={room.namaBidang}
              onChange={(e) => onUpdate({ ...room, namaBidang: e.target.value })}
              placeholder={`Bidang ${index + 1} (opsional: Ruang Tamu, Kamar Utama...)`}
              aria-label={`Nama bidang ${index + 1}`}
              className="w-full min-h-[38px] bg-transparent text-[15px] font-semibold text-[#18211C] placeholder:text-[#8E9A93] placeholder:font-normal focus:outline-none focus:ring-0 border-b border-transparent focus:border-[#11402C] transition-colors truncate"
            />
          </div>
          <p className="text-xs text-[#5A6760] mt-0.5 pl-6 tabular-nums">
            {result.valid
              ? `${formatDimension(result.lebarCm)} × ${formatDimension(result.tinggiCm)} cm · ${result.jumlahUnit} unit · Kain ${formatDimension(result.lebarKainCm)} cm`
              : 'Masukkan lebar dan tinggi bidang untuk menghitung kebutuhan kain'}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onDuplicate}
            title="Duplikat bidang"
            aria-label={`Duplikat ${result.displayName}`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] hover:text-[#11402C] transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={!canDelete}
            title={canDelete ? 'Hapus bidang' : 'Minimal 1 bidang diperlukan'}
            aria-label={`Hapus ${result.displayName}`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-red-50 hover:text-red-700 disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#5A6760] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 space-y-5">
        {/* Dimensions & Quantity */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor={`lebar-${room.id}`}
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Lebar Bidang (cm)
            </label>
            <input
              id={`lebar-${room.id}`}
              type="text"
              inputMode="decimal"
              value={room.lebarCm}
              onChange={(e) => onUpdate({ ...room, lebarCm: e.target.value })}
              placeholder="275"
              className="w-full min-h-[48px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-base font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#A3AEA8] focus:bg-white focus:border-[#11402C] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor={`tinggi-${room.id}`}
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Tinggi Jadi (cm)
            </label>
            <input
              id={`tinggi-${room.id}`}
              type="text"
              inputMode="decimal"
              value={room.tinggiCm}
              onChange={(e) => onUpdate({ ...room, tinggiCm: e.target.value })}
              placeholder="185"
              className="w-full min-h-[48px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-base font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#A3AEA8] focus:bg-white focus:border-[#11402C] transition-colors"
            />
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label
              htmlFor={`qty-${room.id}`}
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Jumlah Unit
            </label>
            <div className="flex items-center rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] overflow-hidden min-h-[48px]">
              <button
                type="button"
                onClick={() => handleUnitChange(-1)}
                disabled={room.jumlahUnit <= 1}
                aria-label="Kurangi unit"
                className="min-w-[44px] min-h-[46px] flex items-center justify-center text-[#11402C] hover:bg-[#EDF1EE] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id={`qty-${room.id}`}
                type="number"
                inputMode="numeric"
                min={1}
                value={room.jumlahUnit}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  onUpdate({ ...room, jumlahUnit: Number.isFinite(val) && val >= 1 ? val : 1 });
                }}
                className="w-full min-h-[46px] bg-transparent text-center text-base font-mono font-semibold tabular-nums text-[#18211C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleUnitChange(1)}
                aria-label="Tambah unit"
                className="min-w-[44px] min-h-[46px] flex items-center justify-center text-[#11402C] hover:bg-[#EDF1EE] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Fabric Width Selection */}
        <div>
          <span className="block text-xs font-medium text-[#5A6760] mb-2">
            Lebar Kain (cm)
          </span>

          <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Pilihan lebar kain">
            {([...FABRIC_WIDTH_PRESETS, 'custom'] as FabricWidthOption[]).map((opt) => {
              const active = room.fabricWidthOption === opt;
              return (
                <button
                  key={String(opt)}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onUpdate({ ...room, fabricWidthOption: opt })}
                  className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#11402C] text-white border-[#11402C]'
                      : 'bg-[#FAFBF9] text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                  } ${opt === 'custom' ? '' : 'font-mono tabular-nums'}`}
                >
                  {opt === 'custom' ? 'Custom' : opt}
                </button>
              );
            })}
          </div>

          {room.fabricWidthOption === 'custom' && (
            <div className="mt-2.5 animate-slide-up">
              <label
                htmlFor={`custom-w-${room.id}`}
                className="block text-xs font-medium text-[#5A6760] mb-1"
              >
                Lebar Kain Custom (cm)
              </label>
              <input
                id={`custom-w-${room.id}`}
                type="text"
                inputMode="decimal"
                value={room.customFabricWidthCm}
                onChange={(e) => onUpdate({ ...room, customFabricWidthCm: e.target.value })}
                placeholder="Contoh: 150 atau 300"
                className="w-full sm:w-56 min-h-[44px] rounded-xl border border-[#B89242] bg-[#FAFBF9] px-3.5 text-sm font-mono tabular-nums text-[#18211C] placeholder:font-sans placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
              />
            </div>
          )}
        </div>

        {/* Fullness Selector */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760]">
              <span>Fullness Gorden (Kerutan)</span>
              <InfoTrigger topic="fullness" />
            </span>
            <span className="text-xs text-[#5A6760] tabular-nums">
              Standar Harmony <strong className="text-[#11402C] font-mono">{formatFullness(FULLNESS_STANDARD)}×</strong>
              {Math.abs(result.gorden.fullness - FULLNESS_STANDARD) > 1e-6 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono font-semibold text-[#11402C]">
                    Aktif {formatFullness(result.gorden.fullness)}×
                  </span>
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Pilihan fullness gorden">
            {([2, 2.5, 3, 'custom'] as FullnessOption[]).map((opt) => {
              const currentOpt: FullnessOption = room.fullnessOption ?? 2.5;
              const active = currentOpt === opt;
              return (
                <button
                  key={String(opt)}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onUpdate({ ...room, fullnessOption: opt })}
                  className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#11402C] text-white border-[#11402C]'
                      : 'bg-[#FAFBF9] text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                  } ${opt === 'custom' ? '' : 'font-mono tabular-nums'}`}
                >
                  {opt === 'custom' ? 'Custom' : `${formatFullness(opt)}×`}
                </button>
              );
            })}
          </div>

          {room.fullnessOption === 'custom' && (
            <div className="mt-2.5 animate-slide-up">
              <label
                htmlFor={`custom-f-${room.id}`}
                className="block text-xs font-medium text-[#5A6760] mb-1"
              >
                Rasio Fullness Custom (contoh: 1,8 atau 2,8)
              </label>
              <div className="relative w-full sm:w-48">
                <input
                  id={`custom-f-${room.id}`}
                  type="text"
                  inputMode="decimal"
                  value={room.customFullness || ''}
                  onChange={(e) => onUpdate({ ...room, customFullness: e.target.value })}
                  placeholder="2,5"
                  className="w-full min-h-[44px] rounded-xl border border-[#B89242] bg-[#FAFBF9] pl-3.5 pr-8 text-sm font-mono tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                  ×
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Fabric Pattern / Motif & Repeat */}
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
            <span>Motif Kain</span>
            <InfoTrigger topic="patternType" />
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F2F4F2]">
            {([
              { value: 'polos', label: 'Polos' },
              { value: 'bermotif', label: 'Bermotif' },
            ] as { value: FabricPatternType; label: string }[]).map((opt) => {
              const currentPattern: FabricPatternType = room.patternType ?? 'polos';
              const active = currentPattern === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate({ ...room, patternType: opt.value })}
                  className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap px-3 cursor-pointer ${
                    active
                      ? 'bg-white text-[#11402C] shadow-xs'
                      : 'text-[#5A6760] hover:text-[#18211C]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {(room.patternType ?? 'polos') === 'bermotif' && (
            <div className="mt-3 rounded-xl bg-[#FAFBF9] border border-[#E2E6E2] p-3 space-y-3 animate-slide-up">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
                  <span>Jenis Sambungan</span>
                  <InfoTrigger topic="patternMatch" />
                </span>
                <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Jenis sambungan motif">
                  {([
                    { value: 'straight', label: 'Straight Match', sub: 'Sejajar' },
                    { value: 'half-drop', label: 'Half-Drop', sub: 'Selang-seling' },
                    { value: 'railroaded', label: 'Railroaded', sub: 'Horizontal' },
                  ] as { value: PatternMatchType; label: string; sub: string }[]).map((opt) => {
                    const currentMatch: PatternMatchType = room.patternMatch ?? 'straight';
                    const active = currentMatch === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onUpdate({ ...room, patternMatch: opt.value })}
                        className={`min-h-[48px] rounded-xl px-1.5 py-1.5 text-center border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#11402C] text-white border-[#11402C]'
                            : 'bg-white text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                        }`}
                      >
                        <span className="block text-xs font-semibold leading-tight">{opt.label}</span>
                        <span
                          className={`block text-[10px] leading-tight mt-0.5 ${
                            active ? 'text-white/80' : 'text-[#5A6760]'
                          }`}
                        >
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`repeat-${room.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-1"
                >
                  <span>Pattern Repeat (cm)</span>
                  <InfoTrigger topic="patternRepeat" />
                </label>
                <div className="relative w-full sm:w-52">
                  <input
                    id={`repeat-${room.id}`}
                    type="text"
                    inputMode="decimal"
                    value={room.patternRepeatCm || ''}
                    onChange={(e) => onUpdate({ ...room, patternRepeatCm: e.target.value })}
                    placeholder="Contoh: 64"
                    className="w-full min-h-[44px] rounded-xl border border-[#B89242] bg-white pl-3.5 pr-10 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:font-sans placeholder:text-[#8E9A93] focus:border-[#11402C]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                    cm
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6760] mt-1.5 leading-relaxed">
                  {(room.patternMatch ?? 'straight') === 'railroaded'
                    ? 'Isi repeat horizontal (R_H). Jika T+A < lebar kain, panjang dibulatkan ke kelipatan R_H.'
                    : (room.patternMatch ?? 'straight') === 'half-drop'
                      ? 'Isi repeat vertikal (R_V). Sistem menambahkan +1 repeat per panel untuk keamanan pemesanan.'
                      : 'Isi repeat vertikal (R_V). Kain dipotong panel vertikal agar arah motif tetap tegak.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sewing Method */}
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
            <span>Metode Jahit &amp; Toleransi</span>
            <InfoTrigger topic="sewing" />
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F2F4F2]">
            <button
              type="button"
              onClick={() => onUpdate({ ...room, sewingMethod: 'standar' })}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap px-3 cursor-pointer ${
                room.sewingMethod === 'standar'
                  ? 'bg-white text-[#11402C] shadow-xs'
                  : 'text-[#5A6760] hover:text-[#18211C]'
              }`}
            >
              Standar · {STANDARD_ALLOWANCE} cm
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ ...room, sewingMethod: 'hemat' })}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap px-3 cursor-pointer ${
                room.sewingMethod === 'hemat'
                  ? 'bg-white text-[#11402C] shadow-xs'
                  : 'text-[#5A6760] hover:text-[#18211C]'
              }`}
            >
              Hemat Kain
            </button>
          </div>

          {room.sewingMethod === 'hemat' && (
            <div className="mt-2.5 space-y-2 animate-slide-up">
              <div className="grid grid-cols-4 gap-1.5">
                {HEMAT_KAIN_ALLOWANCES.map((val: HematAllowance) => {
                  const active = room.hematAllowance === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onUpdate({ ...room, hematAllowance: val })}
                      className={`min-h-[44px] rounded-xl text-xs font-mono font-medium tabular-nums border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F7F1E2] text-[#6E541E] border-[#B89242]'
                          : 'bg-[#FAFBF9] text-[#5A6760] border-[#DCE1DD] hover:border-[#B89242]/60'
                      }`}
                    >
                      {val} cm
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#5A6760] leading-relaxed">
                Kain pemberat bagian bawah memakai sisa potongan utama (tanpa tambahan meter kain).
              </p>
            </div>
          )}
        </div>

        {/* Heading Style & Opening Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
              <span>Model Kepala / Jahitan</span>
              <InfoTrigger topic="headingStyle" />
            </span>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Model kepala gorden">
              {([
                { value: 'smokering', label: 'Smokering' },
                { value: 'plisket', label: 'Lipit / Plisket' },
                { value: 's-fold', label: 'S-Fold' },
                { value: 'hook', label: 'Cantol / Hook' },
              ] as { value: HeadingStyle; label: string }[]).map((opt) => {
                const active = (room.headingStyle ?? 'smokering') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onUpdate({ ...room, headingStyle: opt.value })}
                    className={`min-h-[42px] px-2 rounded-xl text-xs font-medium transition-colors border cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#11402C] text-white border-[#11402C]'
                        : 'bg-[#FAFBF9] text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
              <span>Tipe Bukaan</span>
              <InfoTrigger topic="openingType" />
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Tipe bukaan gorden">
              {([
                { value: 'center', label: 'Belah Tengah', sub: '2 sisi' },
                { value: 'one-way-left', label: 'Tarik Kiri', sub: '1 arah' },
                { value: 'one-way-right', label: 'Tarik Kanan', sub: '1 arah' },
              ] as { value: OpeningType; label: string; sub: string }[]).map((opt) => {
                const active = (room.openingType ?? 'center') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onUpdate({ ...room, openingType: opt.value })}
                    className={`min-h-[42px] px-1.5 py-1.5 rounded-xl text-center transition-colors border cursor-pointer ${
                      active
                        ? 'bg-[#11402C] text-white border-[#11402C]'
                        : 'bg-[#FAFBF9] text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                    }`}
                  >
                    <span className="block text-[11px] font-semibold leading-tight">{opt.label}</span>
                    <span
                      className={`block text-[10px] leading-tight mt-0.5 ${
                        active ? 'text-white/80' : 'text-[#5A6760]'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mounting Type */}
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6760] mb-2">
            <span>Tipe Pasang Rel</span>
            <InfoTrigger topic="mountingType" />
          </span>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Tipe pasang rel">
            {([
              { value: 'inside', label: 'Dalam Kusen', sub: 'Inside' },
              { value: 'outside', label: 'Luar Kusen', sub: 'Outside' },
              { value: 'ceiling', label: 'Plafon / Box', sub: 'Drop ceiling' },
            ] as { value: MountingType; label: string; sub: string }[]).map((opt) => {
              const active = (room.mountingType ?? 'outside') === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onUpdate({ ...room, mountingType: opt.value })}
                  className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-center transition-colors border cursor-pointer ${
                    active
                      ? 'bg-[#11402C] text-white border-[#11402C]'
                      : 'bg-[#FAFBF9] text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                  }`}
                >
                  <span className="block text-[11px] font-semibold leading-tight">{opt.label}</span>
                  <span
                    className={`block text-[10px] leading-tight mt-0.5 ${
                      active ? 'text-white/80' : 'text-[#5A6760]'
                    }`}
                  >
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gorden Fabric Code & Unit Price */}
        <div className="pt-1 border-t border-[#EEF1EE] space-y-3">
          <div className="pt-2">
            <label
              htmlFor={`kode-gorden-${room.id}`}
              className="block text-xs font-medium text-[#5A6760] mb-1"
            >
              Kode / Nama &amp; Warna Kain Gorden (opsional)
            </label>
            <input
              id={`kode-gorden-${room.id}`}
              type="text"
              value={room.fabricCode || ''}
              onChange={(e) => onUpdate({ ...room, fabricCode: e.target.value })}
              placeholder="Contoh: Blackout Linen BL-04 Grey"
              className="w-full min-h-[44px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <label
                htmlFor={`harga-gorden-${room.id}`}
                className="block text-xs font-medium text-[#5A6760]"
              >
                Harga Kain Gorden (per meter)
              </label>
              <span className="block text-[11px] text-[#8E9A93] tabular-nums">
                Kosongkan untuk pakai tarif standar ({formatRupiah(pricing.gordenPerMeter)}/m)
              </span>
            </div>
            <div className="relative w-full sm:w-48 shrink-0">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                Rp
              </span>
              <input
                id={`harga-gorden-${room.id}`}
                type="text"
                inputMode="numeric"
                value={formatDigitsForInput(room.hargaGordenPerMeter)}
                onChange={(e) => handlePriceField('hargaGordenPerMeter', e.target.value)}
                placeholder={new Intl.NumberFormat('id-ID').format(pricing.gordenPerMeter)}
                className="w-full min-h-[44px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] pl-9 pr-3 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
              />
            </div>
          </div>
        </div>

        {/* Vitrase, Accessories & Installation */}
        <div className="pt-1 border-t border-[#EEF1EE] space-y-1.5">
          <p className="text-xs font-medium text-[#5A6760] pt-2 pb-0.5">
            Lapisan, Aksesori &amp; Pemasangan (Opsional)
          </p>

          {/* Vitrase */}
          <div className="rounded-xl hover:bg-[#FAFBF9] transition-colors">
            <label className="flex items-center justify-between gap-3 min-h-[48px] px-3 py-2 cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={room.includeVitrase}
                  onChange={(e) => onUpdate({ ...room, includeVitrase: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#11402C] shrink-0 cursor-pointer"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[#18211C]">
                    Vitrase Lapis Dalam
                  </span>
                  <span className="block text-xs text-[#5A6760] tabular-nums">
                    Lebar {formatDimension(result.vitraseLebarKainCm)} cm · Fullness {formatFullness(result.vitrase.fullness)}× · {formatRupiah(result.hargaVitrasePerMeter)}/m
                  </span>
                </span>
              </span>
              {room.includeVitrase && result.valid && (
                <span className="text-xs font-mono font-medium text-[#11402C] tabular-nums shrink-0">
                  {formatRupiah(result.biayaVitraseTotal)}
                </span>
              )}
            </label>
            {room.includeVitrase && (
              <div className="px-3 pb-3 pl-11 space-y-2.5 animate-slide-up">
                <div>
                  <span className="block text-[11px] font-medium text-[#5A6760] mb-1">
                    Lebar Kain Vitrase (cm)
                  </span>
                  <div className="grid grid-cols-5 gap-1" role="radiogroup" aria-label="Lebar kain vitrase">
                    {([...FABRIC_WIDTH_PRESETS, 'custom'] as FabricWidthOption[]).map((opt) => {
                      const currentVitW: FabricWidthOption =
                        room.vitraseWidthOption ?? VITRASE_WIDTH_DEFAULT;
                      const active = currentVitW === opt;
                      return (
                        <button
                          key={String(opt)}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => onUpdate({ ...room, vitraseWidthOption: opt })}
                          className={`min-h-[38px] rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                            active
                              ? 'bg-[#11402C] text-white border-[#11402C]'
                              : 'bg-white text-[#18211C] border-[#DCE1DD] hover:border-[#11402C]/40'
                          } ${opt === 'custom' ? '' : 'font-mono tabular-nums'}`}
                        >
                          {opt === 'custom' ? 'Custom' : opt}
                        </button>
                      );
                    })}
                  </div>
                  {(room.vitraseWidthOption ?? VITRASE_WIDTH_DEFAULT) === 'custom' && (
                    <input
                      type="text"
                      inputMode="decimal"
                      value={room.vitraseCustomWidthCm || ''}
                      onChange={(e) => onUpdate({ ...room, vitraseCustomWidthCm: e.target.value })}
                      placeholder="Lebar vitrase custom (cm)"
                      aria-label="Lebar kain vitrase custom dalam cm"
                      className="mt-1.5 w-full sm:w-48 min-h-[40px] rounded-xl border border-[#B89242] bg-white px-3 text-xs font-mono tabular-nums text-[#18211C] placeholder:font-sans placeholder:text-[#8E9A93] focus:border-[#11402C]"
                    />
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`kode-vitrase-${room.id}`}
                    className="block text-[11px] font-medium text-[#5A6760] mb-1"
                  >
                    Kode / Warna Vitrase (opsional)
                  </label>
                  <input
                    id={`kode-vitrase-${room.id}`}
                    type="text"
                    value={room.vitraseCode || ''}
                    onChange={(e) => onUpdate({ ...room, vitraseCode: e.target.value })}
                    placeholder="Contoh: Sheer Voile VT-01 Putih"
                    className="w-full min-h-[40px] rounded-xl border border-[#DCE1DD] bg-white px-3 text-xs text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor={`harga-vitrase-${room.id}`}
                      className="block text-[11px] font-medium text-[#5A6760] mb-1"
                    >
                      Harga Vitrase / meter
                    </label>
                    <div className="relative w-full">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                        Rp
                      </span>
                      <input
                        id={`harga-vitrase-${room.id}`}
                        type="text"
                        inputMode="numeric"
                        value={formatDigitsForInput(room.hargaVitrasePerMeter)}
                        onChange={(e) => handlePriceField('hargaVitrasePerMeter', e.target.value)}
                        placeholder={new Intl.NumberFormat('id-ID').format(pricing.vitrasePerMeter)}
                        className="w-full min-h-[42px] rounded-xl border border-[#DCE1DD] bg-white pl-9 pr-3 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor={`fullness-vitrase-${room.id}`}
                      className="block text-[11px] font-medium text-[#5A6760] mb-1"
                    >
                      Fullness Vitrase (default {formatFullness(VITRASE_FULLNESS_STANDARD)}×)
                    </label>
                    <div className="relative w-full">
                      <input
                        id={`fullness-vitrase-${room.id}`}
                        type="text"
                        inputMode="decimal"
                        value={room.vitraseFullness || ''}
                        onChange={(e) => onUpdate({ ...room, vitraseFullness: e.target.value })}
                        placeholder={formatFullness(VITRASE_FULLNESS_STANDARD)}
                        className="w-full min-h-[42px] rounded-xl border border-[#DCE1DD] bg-white pl-3 pr-8 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                        ×
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Rel / Tiang */}
          <div className="rounded-xl hover:bg-[#FAFBF9] transition-colors">
            <label className="flex items-center justify-between gap-3 min-h-[48px] px-3 py-2 cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={room.includeRel}
                  onChange={(e) => onUpdate({ ...room, includeRel: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#11402C] shrink-0 cursor-pointer"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[#18211C]">
                    Rel / Tiang Gorden
                  </span>
                  <span className="block text-xs text-[#5A6760] tabular-nums">
                    Lebar + {RAIL_EXTRA_CM} cm/unit · {formatRupiah(result.hargaRelPerMeter)}/m
                  </span>
                </span>
              </span>
              {room.includeRel && result.lebarCm > 0 && (
                <span className="text-xs font-mono font-medium text-[#11402C] tabular-nums shrink-0">
                  {formatRupiah(result.biayaRelTotal)}
                </span>
              )}
            </label>
            {room.includeRel && (
              <div className="px-3 pb-3 pl-11 animate-slide-up">
                <label
                  htmlFor={`harga-rel-${room.id}`}
                  className="block text-[11px] font-medium text-[#5A6760] mb-1"
                >
                  Harga Rel / Tiang / meter
                </label>
                <div className="relative w-full sm:w-48">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                    Rp
                  </span>
                  <input
                    id={`harga-rel-${room.id}`}
                    type="text"
                    inputMode="numeric"
                    value={formatDigitsForInput(room.hargaRelPerMeter)}
                    onChange={(e) => handlePriceField('hargaRelPerMeter', e.target.value)}
                    placeholder={new Intl.NumberFormat('id-ID').format(pricing.relPerMeter)}
                    className="w-full min-h-[42px] rounded-xl border border-[#DCE1DD] bg-white pl-9 pr-3 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tassel & Hook */}
          <div className="rounded-xl hover:bg-[#FAFBF9] transition-colors">
            <label className="flex items-center justify-between gap-3 min-h-[48px] px-3 py-2 cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={room.includeTassel}
                  onChange={(e) => onUpdate({ ...room, includeTassel: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#11402C] shrink-0 cursor-pointer"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[#18211C]">
                    Tassel &amp; Hook
                  </span>
                  <span className="block text-xs text-[#5A6760] tabular-nums">
                    {result.tasselIsOneWay
                      ? `1 pcs/unit (½ pasang · satu arah) · ${formatRupiah(Math.round(result.hargaTasselPerPasang / 2))}/pcs`
                      : `1 pasang/unit · ${formatRupiah(result.hargaTasselPerPasang)}/pasang`}
                  </span>
                </span>
              </span>
              {room.includeTassel && (
                <span className="text-xs font-mono font-medium text-[#11402C] tabular-nums shrink-0">
                  {formatRupiah(result.biayaTasselTotal)}
                </span>
              )}
            </label>
            {room.includeTassel && (
              <div className="px-3 pb-3 pl-11 animate-slide-up">
                <label
                  htmlFor={`harga-tassel-${room.id}`}
                  className="block text-[11px] font-medium text-[#5A6760] mb-1"
                >
                  Harga Tassel &amp; Hook / pasang
                </label>
                <div className="relative w-full sm:w-48">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                    Rp
                  </span>
                  <input
                    id={`harga-tassel-${room.id}`}
                    type="text"
                    inputMode="numeric"
                    value={formatDigitsForInput(room.hargaTasselPerPasang)}
                    onChange={(e) => handlePriceField('hargaTasselPerPasang', e.target.value)}
                    placeholder={new Intl.NumberFormat('id-ID').format(pricing.tasselPerPasang)}
                    className="w-full min-h-[42px] rounded-xl border border-[#DCE1DD] bg-white pl-9 pr-3 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Biaya Pemasangan (per unit, default: sudah termasuk) */}
          <div className="rounded-xl hover:bg-[#FAFBF9] transition-colors">
            <label className="flex items-center justify-between gap-3 min-h-[48px] px-3 py-2 cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={Boolean(room.includePemasangan)}
                  onChange={(e) => onUpdate({ ...room, includePemasangan: e.target.checked })}
                  className="w-5 h-5 rounded accent-[#11402C] shrink-0 cursor-pointer"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[#18211C]">
                    Biaya Pemasangan
                  </span>
                  <span className="block text-xs text-[#5A6760]">
                    {room.includePemasangan
                      ? 'Dihitung per unit pada bidang ini'
                      : 'Sudah termasuk dalam harga penawaran'}
                  </span>
                </span>
              </span>
              {room.includePemasangan && result.biayaPemasanganTotal > 0 && (
                <span className="text-xs font-mono font-medium text-[#11402C] tabular-nums shrink-0">
                  {formatRupiah(result.biayaPemasanganTotal)}
                </span>
              )}
            </label>
            {room.includePemasangan && (
              <div className="px-3 pb-3 pl-11 animate-slide-up">
                <label
                  htmlFor={`biaya-pasang-${room.id}`}
                  className="block text-[11px] font-medium text-[#5A6760] mb-1"
                >
                  Nominal Pemasangan / unit
                </label>
                <div className="relative w-full sm:w-48">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#5A6760]">
                    Rp
                  </span>
                  <input
                    id={`biaya-pasang-${room.id}`}
                    type="text"
                    inputMode="numeric"
                    value={formatDigitsForInput(room.biayaPemasanganPerUnit)}
                    onChange={(e) => handlePriceField('biayaPemasanganPerUnit', e.target.value)}
                    placeholder="Contoh: 100.000"
                    className="w-full min-h-[42px] rounded-xl border border-[#DCE1DD] bg-white pl-9 pr-3 text-sm font-mono font-medium tabular-nums text-[#18211C] placeholder:text-[#8E9A93] focus:border-[#11402C]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Visual Cutting Diagram (above Reference Photos) */}
        {result.valid && (
          <div className="pt-4 border-t border-[#E2E6E2]">
            <CuttingDiagram detail={result.gorden} />
          </div>
        )}

        {/* Reference Photos (Client-side compressed, max 3/bidang) */}
        <ReferencePhotoSection
          roomName={result.displayName}
          photos={room.referencePhotos || []}
          onChange={(nextPhotos) => onUpdate({ ...room, referencePhotos: nextPhotos })}
        />

        {/* Numeric Specs & Cost Breakdown */}
        {result.valid ? (
          <div className="pt-4 border-t border-[#E2E6E2] space-y-3.5">

            {/* Numeric Specs Line */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="block text-[#5A6760]">Lebar Kebutuhan</span>
                <span className="font-mono font-medium text-[#18211C] tabular-nums">
                  {formatDimension(result.gorden.lebarKebutuhanCm)} cm
                </span>
              </div>
              <div>
                <span className="block text-[#5A6760]">
                  {result.gorden.mode === 'panel' && result.gorden.repeatCount > 0
                    ? `Potong / Panel (${result.gorden.repeatCount} rep)`
                    : 'Tinggi Potong (T+A)'}
                </span>
                <span className="font-mono font-medium text-[#18211C] tabular-nums">
                  {formatDimension(
                    result.gorden.mode === 'panel'
                      ? result.gorden.adjustedCutHeightCm
                      : result.gorden.tinggiPotongCm
                  )}{' '}
                  cm
                </span>
              </div>
              <div>
                <span className="block text-[#5A6760]">Kain / Unit</span>
                <span className="font-mono font-semibold text-[#11402C] tabular-nums">
                  {formatMeter(result.gorden.meterPerUnit)} m
                </span>
              </div>
              <div>
                <span className="block text-[#5A6760]">Total Kain ({result.jumlahUnit} unit)</span>
                <span className="font-mono font-semibold text-[#11402C] tabular-nums">
                  {formatMeter(result.gorden.totalMeter)} m
                </span>
              </div>
            </div>

            {/* Cost Breakdown Rows */}
            <div className="divide-y divide-[#EEF1EE] text-sm">
              <div className="py-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-medium text-[#18211C]">Gorden Kain</span>
                  <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                    {formatMeter(result.gorden.meterPerUnit)} m/unit
                    {result.gorden.mode === 'panel' ? ` · ${result.gorden.jumlahPanel} panel` : ' · utuh'}
                    {result.gorden.patternType === 'bermotif' && result.gorden.repeatCount > 0
                      ? ` · ${result.gorden.repeatCount} rep`
                      : ''}
                    {' '}· {formatRupiah(result.hargaGordenPerMeter)}/m
                  </span>
                  {result.gorden.patternType === 'bermotif' && result.gorden.wasteMeterPerUnit > 0.001 && (
                    <span className="block text-[11px] text-[#7D6124] font-mono tabular-nums">
                      Selisih sambung motif +{formatMeter(result.gorden.wasteMeterPerUnit)} m/unit
                    </span>
                  )}
                </div>
                <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                  {formatRupiah(result.biayaGordenTotal)}
                </span>
              </div>

              {result.includeVitrase && (
                <div className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-medium text-[#18211C]">Vitrase Lapis Dalam</span>
                    <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                      {formatMeter(result.vitrase.meterPerUnit)} m/unit
                      {result.vitrase.mode === 'panel' ? ` · ${result.vitrase.jumlahPanel} panel` : ' · utuh'}
                      {' '}· {formatRupiah(result.hargaVitrasePerMeter)}/m
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                    {formatRupiah(result.biayaVitraseTotal)}
                  </span>
                </div>
              )}

              {result.includeRel && (
                <div className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-medium text-[#18211C]">Rel / Tiang Gorden</span>
                    <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                      {formatMeter(result.panjangRelMeterPerUnit)} m/unit · {formatRupiah(result.hargaRelPerMeter)}/m
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                    {formatRupiah(result.biayaRelTotal)}
                  </span>
                </div>
              )}

              {result.includeTassel && (
                <div className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-medium text-[#18211C]">Tassel &amp; Hook</span>
                    <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                      {result.tasselIsOneWay
                        ? `${result.tasselTotalPcs} pcs (satu arah) × ${formatRupiah(Math.round(result.hargaTasselPerPasang / 2))}`
                        : `${result.tasselTotalPasang} pasang × ${formatRupiah(result.hargaTasselPerPasang)}`}
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                    {formatRupiah(result.biayaTasselTotal)}
                  </span>
                </div>
              )}

              {result.includePemasangan && result.biayaPemasanganPerUnit > 0 && (
                <div className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-medium text-[#18211C]">Biaya Pemasangan</span>
                    <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                      {result.jumlahUnit} unit × {formatRupiah(result.biayaPemasanganPerUnit)}
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                    {formatRupiah(result.biayaPemasanganTotal)}
                  </span>
                </div>
              )}
            </div>

            {/* Room Subtotal Footer */}
            <div className="pt-3 border-t border-[#DCE1DD] flex items-baseline justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-[#5A6760]">
                  Subtotal {result.displayName}
                </span>
                {result.jumlahUnit > 1 && (
                  <span className="block text-xs text-[#5A6760] font-mono tabular-nums">
                    {formatRupiah(result.subtotalPerUnit)} × {result.jumlahUnit} unit
                  </span>
                )}
              </div>
              <span className="text-lg font-mono font-semibold text-[#11402C] tabular-nums">
                {formatRupiah(result.subtotalBidang)}
              </span>
            </div>
          </div>
        ) : (
          <div className="pt-3 border-t border-[#EEF1EE] flex items-center justify-between text-xs text-[#5A6760]">
            <span>
              {room.fabricWidthOption === 'custom' && result.lebarKainCm <= 0
                ? 'Isi lebar kain custom (cm) untuk menghitung.'
                : 'Lengkapi lebar dan tinggi jadi gorden (cm).'}
            </span>
            <span className="font-mono font-medium tabular-nums text-[#8E9A93]">Rp 0</span>
          </div>
        )}
      </div>
    </article>
  );
}
