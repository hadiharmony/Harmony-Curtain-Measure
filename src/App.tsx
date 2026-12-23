import {
  FilePlus2,
  FileText,
  History,
  ImageDown,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Ruler,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CustomerAccordion } from './components/CustomerAccordion';
import { HistoryView } from './components/HistoryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RoomCard } from './components/RoomCard';
import { SettingsPwaView } from './components/SettingsPwaView';
import { WhatsAppModal } from './components/WhatsAppModal';
import { APP_INFO, PricingConfig } from './config/pricing';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useSWUpdate } from './hooks/useSWUpdate';
import { CurtainRoom, CustomerInfo, ProjectEstimate } from './types/curtain';
import {
  calculateProjectTotals,
  createDefaultRoom,
  createId,
  formatMeter,
  formatRupiah,
  generateEstimateNumber,
} from './utils/calculator';
import {
  deleteProjectFromHistory,
  loadDraft,
  loadHistory,
  loadPricing,
  saveDraft,
  savePricing,
  saveProjectToHistory,
} from './utils/storage';
import {
  ExportProjectPayload,
  exportProjectAsPdf,
  exportProjectAsPng,
} from './utils/exportReport';

type ActiveTab = 'measure' | 'history' | 'settings';

const EMPTY_CUSTOMER: CustomerInfo = {
  nama: '',
  whatsapp: '',
  lokasi: '',
  alamat: '',
  catatan: '',
};

function createInitialDraft() {
  const existing = loadDraft();
  if (existing && existing.rooms.length > 0) {
    return existing;
  }
  return {
    id: createId('projek'),
    estimateNumber: generateEstimateNumber(),
    createdAt: new Date().toISOString(),
    customer: { ...EMPTY_CUSTOMER },
    rooms: [createDefaultRoom()],
  };
}

export default function App() {
  const initialDraft = useMemo(() => createInitialDraft(), []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('measure');
  const [projectId, setProjectId] = useState<string>(initialDraft.id);
  const [estimateNumber, setEstimateNumber] = useState<string>(initialDraft.estimateNumber);
  const [createdAt, setCreatedAt] = useState<string>(initialDraft.createdAt);
  const [customer, setCustomer] = useState<CustomerInfo>(initialDraft.customer);
  const [rooms, setRooms] = useState<CurtainRoom[]>(initialDraft.rooms);

  // Accordion Customer/Proyek secara default tertutup sesuai spesifikasi
  const [customerOpen, setCustomerOpen] = useState<boolean>(false);

  const [pricing, setPricing] = useState<PricingConfig>(() => loadPricing());
  const [history, setHistory] = useState<ProjectEstimate[]>(() => loadHistory());
  const [waModalOpen, setWaModalOpen] = useState<boolean>(false);
  const [exportingType, setExportingType] = useState<'png' | 'pdf' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pwaState = usePWAInstall();
  const swUpdate = useSWUpdate();

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    saveDraft({
      id: projectId,
      estimateNumber,
      createdAt,
      customer,
      rooms,
    });
  }, [projectId, estimateNumber, createdAt, customer, rooms]);

  useEffect(() => {
    savePricing(pricing);
  }, [pricing]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const totals = useMemo(
    () => calculateProjectTotals(rooms, pricing),
    [rooms, pricing]
  );

  const handleUpdateRoom = (id: string, updated: CurtainRoom) => {
    setRooms((prev) => prev.map((room) => (room.id === id ? updated : room)));
  };

  const handleAddRoom = () => {
    setRooms((prev) => [...prev, createDefaultRoom()]);
    notify('Bidang baru ditambahkan.');
  };

  const handleDuplicateRoom = (index: number) => {
    const source = rooms[index];
    if (!source) return;
    const copy: CurtainRoom = {
      ...source,
      id: createId('bidang'),
      namaBidang: source.namaBidang.trim()
        ? `${source.namaBidang.trim()} (Salinan)`
        : '',
    };
    setRooms((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
    notify('Bidang berhasil diduplikat.');
  };

  const handleDeleteRoom = (id: string) => {
    if (rooms.length <= 1) return;
    setRooms((prev) => prev.filter((room) => room.id !== id));
    notify('Bidang dihapus.');
  };

  const handleSaveProject = () => {
    const snapshot: ProjectEstimate = {
      id: projectId,
      estimateNumber,
      createdAt,
      updatedAt: new Date().toISOString(),
      customer: { ...customer },
      rooms: rooms.map((r) => ({ ...r })),
      totalProyek: totals.totalProyek,
      totalBidang: totals.totalBidang,
      totalUnit: totals.totalUnit,
      totalMeterGorden: totals.totalMeterGorden,
    };
    const nextHistory = saveProjectToHistory(snapshot);
    setHistory(nextHistory);
    notify(`Estimasi ${estimateNumber} tersimpan ke riwayat.`);
  };

  const handleNewProject = () => {
    setProjectId(createId('projek'));
    setEstimateNumber(generateEstimateNumber());
    setCreatedAt(new Date().toISOString());
    setCustomer({ ...EMPTY_CUSTOMER });
    setRooms([createDefaultRoom()]);
    setCustomerOpen(false);
    setActiveTab('measure');
    notify('Proyek baru siap diukur.');
  };

  const handleOpenHistoryProject = (project: ProjectEstimate) => {
    setProjectId(project.id);
    setEstimateNumber(project.estimateNumber);
    setCreatedAt(project.createdAt);
    setCustomer({ ...project.customer });
    setRooms(
      project.rooms.length > 0
        ? project.rooms.map((r) => ({ ...r }))
        : [createDefaultRoom()]
    );
    setCustomerOpen(false);
    setActiveTab('measure');
    notify(`Membuka estimasi ${project.estimateNumber}.`);
  };

  const handleDuplicateHistoryProject = (project: ProjectEstimate) => {
    const newNo = generateEstimateNumber();
    const duplicated: ProjectEstimate = {
      ...project,
      id: createId('projek'),
      estimateNumber: newNo,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customer: { ...project.customer },
      rooms: project.rooms.map((r) => ({ ...r, id: createId('bidang') })),
    };
    const nextHistory = saveProjectToHistory(duplicated);
    setHistory(nextHistory);
    notify(`Salinan disimpan dengan kode ${newNo}.`);
  };

  const handleDeleteHistoryProject = (id: string) => {
    const nextHistory = deleteProjectFromHistory(id);
    setHistory(nextHistory);
    notify('Estimasi dihapus dari riwayat.');
  };

  const handleRestoreBackup = (nextHistory: ProjectEstimate[], nextPricing: PricingConfig) => {
    setHistory(nextHistory);
    setPricing(nextPricing);
  };

  const runExport = useCallback(
    async (type: 'png' | 'pdf', payload: ExportProjectPayload, trackMainState: boolean) => {
      if (trackMainState) setExportingType(type);
      try {
        if (type === 'png') {
          await exportProjectAsPng(payload);
          notify('Ringkasan gambar (PNG) berhasil diunduh.');
        } else {
          await exportProjectAsPdf(payload);
          notify('Ringkasan PDF berhasil diunduh.');
        }
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal mengunduh file ringkasan.';
        notify(msg);
      } finally {
        if (trackMainState) setExportingType(null);
      }
    },
    [notify]
  );

  const handleExportCurrent = (type: 'png' | 'pdf') => {
    void runExport(
      type,
      { estimateNumber, createdAt, customer, rooms, pricing },
      true
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F5] text-[#18211C]">
      {/* Sticky Single-Row Top Header (3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E2E6E2]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('measure')}
            className="text-[20px] sm:text-[22px] font-bold tracking-tight text-[#11402C] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {APP_INFO.name}
          </button>

          {/* Zone 2: Desktop Single-Line Text Navigation */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6760]"
            aria-label="Navigasi utama"
          >
            <button
              type="button"
              onClick={() => setActiveTab('measure')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'measure'
                  ? 'border-[#11402C] text-[#11402C]'
                  : 'border-transparent hover:text-[#18211C]'
              }`}
            >
              Pengukuran
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'history'
                  ? 'border-[#11402C] text-[#11402C]'
                  : 'border-transparent hover:text-[#18211C]'
              }`}
            >
              Riwayat ({history.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-[#11402C] text-[#11402C]'
                  : 'border-transparent hover:text-[#18211C]'
              }`}
            >
              Tarif &amp; PWA
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleSaveProject}
              className="min-h-[40px] px-4 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12">
        {swUpdate.hasUpdate && (
          <div className="mb-4 rounded-2xl bg-[#F7F1E2] border border-[#E6D5AF] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#4D3A13]">
                Versi baru aplikasi tersedia
              </p>
              <p className="text-[11px] text-[#5E4718]">
                Muat ulang untuk memakai pembaruan terbaru. Data tersimpan aman.
              </p>
            </div>
            <button
              type="button"
              onClick={swUpdate.applyUpdate}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Muat Ulang
            </button>
          </div>
        )}
        {activeTab === 'measure' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Workspace Column: Customer + Multi-Bidang Cards */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#B89242]">
                    {APP_INFO.brand}
                  </p>
                  <h1
                    className="text-2xl sm:text-[28px] font-bold text-[#18211C] leading-tight"
                    style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
                  >
                    Kalkulator Survei Gorden Kain
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={handleNewProject}
                  className="min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] bg-white hover:bg-[#FAFBF9] text-xs font-medium text-[#18211C] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-[#11402C]" />
                  Proyek Baru
                </button>
              </div>

              {pwaState.isInstallable && !pwaState.isInstalled && (
                <div className="rounded-2xl bg-white border border-[#11402C]/25 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#11402C]">
                      Pasang {APP_INFO.name}
                    </p>
                    <p className="text-[11px] text-[#5A6760] truncate">
                      Bisa dibuka langsung dari layar utama &amp; dipakai offline.
                    </p>
                  </div>
                  <PWAInstallButton compact pwaState={pwaState} />
                </div>
              )}

              <CustomerAccordion
                isOpen={customerOpen}
                onToggle={() => setCustomerOpen((prev) => !prev)}
                estimateNumber={estimateNumber}
                createdAt={createdAt}
                customer={customer}
                onChange={setCustomer}
              />

              <div className="space-y-4">
                {rooms.map((room, index) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    index={index}
                    result={totals.results[index]}
                    pricing={pricing}
                    canDelete={rooms.length > 1}
                    onUpdate={(updated) => handleUpdateRoom(room.id, updated)}
                    onDuplicate={() => handleDuplicateRoom(index)}
                    onDelete={() => handleDeleteRoom(room.id)}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddRoom}
                className="w-full min-h-[52px] rounded-2xl border border-dashed border-[#11402C]/45 bg-white hover:bg-[#11402C]/[0.03] text-sm font-semibold text-[#11402C] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                Tambah Bidang
              </button>

              {/* Mobile Inline Total Summary Card */}
              <section className="lg:hidden rounded-2xl bg-white border border-[#E2E6E2] p-4 space-y-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wide text-[#5A6760]">
                    TOTAL PROYEK
                  </span>
                  <span className="text-2xl font-mono font-semibold text-[#11402C] tabular-nums">
                    {formatRupiah(totals.totalProyek)}
                  </span>
                </div>
                <p className="text-xs text-[#5A6760] font-mono tabular-nums">
                  {totals.totalBidang} bidang · {totals.totalUnit} unit · {formatMeter(totals.totalMeterGorden)} m gorden
                  {totals.totalMeterVitrase > 0
                    ? ` · ${formatMeter(totals.totalMeterVitrase)} m vitrase`
                    : ''}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveProject}
                    className="min-h-[48px] px-4 rounded-xl border border-[#11402C] text-[#11402C] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaModalOpen(true)}
                    className="min-h-[48px] px-4 rounded-xl bg-[#11402C] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Kirim WA
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={exportingType !== null}
                    onClick={() => handleExportCurrent('png')}
                    className="min-h-[44px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-semibold text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {exportingType === 'png' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#11402C]" />
                    ) : (
                      <ImageDown className="w-4 h-4 text-[#11402C]" />
                    )}
                    Unduh Gambar
                  </button>
                  <button
                    type="button"
                    disabled={exportingType !== null}
                    onClick={() => handleExportCurrent('pdf')}
                    className="min-h-[44px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-semibold text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {exportingType === 'pdf' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#11402C]" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#11402C]" />
                    )}
                    Unduh PDF
                  </button>
                </div>
              </section>
            </div>

            {/* Right Sticky Summary Column (Desktop) */}
            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[76px] space-y-4">
              <section className="rounded-2xl bg-white border border-[#E2E6E2] p-5 space-y-5">
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#EEF1EE]">
                  <div>
                    <p className="text-xs font-medium text-[#5A6760]">
                      Ringkasan Estimasi
                    </p>
                    <p className="font-mono text-sm font-semibold text-[#11402C] tabular-nums mt-0.5">
                      {estimateNumber}
                    </p>
                  </div>
                  <span className="text-xs text-[#5A6760] tabular-nums">
                    {totals.totalBidang} bidang · {totals.totalUnit} unit
                  </span>
                </div>

                <div className="divide-y divide-[#EEF1EE] max-h-[34vh] overflow-y-auto pr-1">
                  {totals.results.map((res) => (
                    <div
                      key={res.roomId}
                      className="py-2.5 flex items-baseline justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#18211C] truncate">
                          {res.displayName}
                        </p>
                        <p className="text-xs text-[#5A6760] font-mono tabular-nums">
                          {res.valid
                            ? `${formatMeter(res.gorden.totalMeter)} m · ${res.jumlahUnit} unit`
                            : 'Belum diisi'}
                        </p>
                      </div>
                      <span className="font-mono font-medium text-[#18211C] tabular-nums shrink-0">
                        {formatRupiah(res.subtotalBidang)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#DCE1DD] space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs text-[#5A6760] font-mono tabular-nums">
                    <span>Total Kain Gorden</span>
                    <span>{formatMeter(totals.totalMeterGorden)} m</span>
                  </div>
                  {totals.totalMeterVitrase > 0 && (
                    <div className="flex items-baseline justify-between text-xs text-[#5A6760] font-mono tabular-nums">
                      <span>Total Kain Vitrase</span>
                      <span>{formatMeter(totals.totalMeterVitrase)} m</span>
                    </div>
                  )}
                  <div className="pt-2 flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide text-[#5A6760]">
                      TOTAL PROYEK
                    </span>
                    <span className="text-2xl font-mono font-semibold text-[#11402C] tabular-nums">
                      {formatRupiah(totals.totalProyek)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setWaModalOpen(true)}
                    className="w-full min-h-[50px] px-5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Kirim Estimasi WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProject}
                    className="w-full min-h-[46px] px-5 rounded-xl border border-[#11402C] text-[#11402C] hover:bg-[#11402C]/5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Simpan ke Riwayat
                  </button>
                  <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                    <button
                      type="button"
                      disabled={exportingType !== null}
                      onClick={() => handleExportCurrent('png')}
                      className="min-h-[44px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-semibold text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {exportingType === 'png' ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#11402C]" />
                      ) : (
                        <ImageDown className="w-4 h-4 text-[#11402C]" />
                      )}
                      Gambar PNG
                    </button>
                    <button
                      type="button"
                      disabled={exportingType !== null}
                      onClick={() => handleExportCurrent('pdf')}
                      className="min-h-[44px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-semibold text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {exportingType === 'pdf' ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#11402C]" />
                      ) : (
                        <FileText className="w-4 h-4 text-[#11402C]" />
                      )}
                      Unduh PDF
                    </button>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            activeProjectId={projectId}
            onOpen={handleOpenHistoryProject}
            onDuplicate={handleDuplicateHistoryProject}
            onDelete={handleDeleteHistoryProject}
            onExportPng={(project) =>
              runExport(
                'png',
                {
                  estimateNumber: project.estimateNumber,
                  createdAt: project.updatedAt || project.createdAt,
                  customer: project.customer,
                  rooms: project.rooms,
                  pricing,
                },
                false
              )
            }
            onExportPdf={(project) =>
              runExport(
                'pdf',
                {
                  estimateNumber: project.estimateNumber,
                  createdAt: project.updatedAt || project.createdAt,
                  customer: project.customer,
                  rooms: project.rooms,
                  pricing,
                },
                false
              )
            }
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPwaView
            pricing={pricing}
            history={history}
            onUpdatePricing={setPricing}
            onRestoreBackup={handleRestoreBackup}
            onNotify={notify}
            pwaState={pwaState}
          />
        )}

        {/* Quiet Footer */}
        <footer className="mt-10 pt-5 border-t border-[#E2E6E2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6760]">
          <span>
            {APP_INFO.name} · {APP_INFO.brand}
          </span>
          <span className="font-mono">{APP_INFO.version}</span>
        </footer>
      </main>

      {/* Mobile Compact Fixed Bottom Navigation Bar (keeps sticky total well within 15% cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-[#E2E6E2] grid grid-cols-3"
        aria-label="Navigasi seluler"
      >
        <button
          type="button"
          onClick={() => setActiveTab('measure')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'measure' ? 'text-[#11402C]' : 'text-[#5A6760]'
          }`}
        >
          <Ruler className="w-5 h-5" />
          <span>Pengukuran</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'history' ? 'text-[#11402C]' : 'text-[#5A6760]'
          }`}
        >
          <History className="w-5 h-5" />
          <span>Riwayat ({history.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === 'settings' ? 'text-[#11402C]' : 'text-[#5A6760]'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Tarif &amp; PWA</span>
        </button>
      </nav>

      {/* WhatsApp Preview & Send Modal */}
      <WhatsAppModal
        isOpen={waModalOpen}
        onClose={() => setWaModalOpen(false)}
        estimateNumber={estimateNumber}
        customer={customer}
        rooms={rooms}
        pricing={pricing}
        onNotify={notify}
      />

      <OfflineIndicator />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#18211C] text-white text-xs font-medium px-4 py-2.5 shadow-lg whitespace-nowrap animate-slide-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
