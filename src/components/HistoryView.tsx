import { Copy, FileText, FolderOpen, ImageDown, Loader2, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MAX_HISTORY_PROJECTS } from '../config/pricing';
import { ProjectEstimate } from '../types/curtain';
import { formatDateId, formatMeter, formatRupiah } from '../utils/calculator';

interface HistoryViewProps {
  history: ProjectEstimate[];
  activeProjectId: string;
  onOpen: (project: ProjectEstimate) => void;
  onDuplicate: (project: ProjectEstimate) => void;
  onDelete: (projectId: string) => void;
  onExportPng?: (project: ProjectEstimate) => Promise<void>;
  onExportPdf?: (project: ProjectEstimate) => Promise<void>;
}

export function HistoryView({
  history,
  activeProjectId,
  onOpen,
  onDuplicate,
  onDelete,
  onExportPng,
  onExportPdf,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState<{ id: string; type: 'png' | 'pdf' } | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? history.filter((item) => {
        const haystack = [
          item.estimateNumber,
          item.customer.nama,
          item.customer.lokasi,
          item.customer.alamat,
          item.customer.whatsapp,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      })
    : history;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-[#E2E6E2] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#18211C]">Riwayat Estimasi</h2>
            <p className="text-xs text-[#5A6760] mt-0.5">
              Tersimpan lokal di perangkat ini (tidak tersinkron antarperangkat pada V1).
            </p>
          </div>
          <span className="text-xs font-mono text-[#11402C] tabular-nums">
            {history.length} / {MAX_HISTORY_PROJECTS} proyek
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8E9A93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor estimasi, nama customer, atau lokasi..."
            className="w-full min-h-[46px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] pl-10 pr-4 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
          />
        </div>

        {history.length >= MAX_HISTORY_PROJECTS - 5 && (
          <div className="rounded-xl bg-[#F7F1E2] border border-[#E6D5AF] px-3.5 py-2.5 text-xs text-[#5E4718] leading-relaxed">
            Kapasitas riwayat hampir penuh ({history.length}/{MAX_HISTORY_PROJECTS}). Buka tab <strong>Tarif &amp; PWA</strong> untuk mengunduh <strong>Export JSON</strong> sebagai arsip cadangan.
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E6E2] px-6 py-12 text-center space-y-2">
          <p className="text-sm font-medium text-[#18211C]">
            {history.length === 0
              ? 'Belum ada estimasi yang disimpan'
              : 'Tidak ada estimasi yang cocok dengan pencarian'}
          </p>
          <p className="text-xs text-[#5A6760] max-w-sm mx-auto">
            {history.length === 0
              ? 'Tekan tombol Simpan pada halaman Pengukuran untuk menyimpan proyek survei ke perangkat ini.'
              : 'Coba gunakan kata kunci lain seperti nama customer atau kode GK-.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => {
            const isActive = item.id === activeProjectId;
            const isConfirming = confirmDeleteId === item.id;
            return (
              <article
                key={item.id}
                className={`rounded-2xl bg-white border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isActive ? 'border-[#11402C]' : 'border-[#E2E6E2]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#18211C] truncate">
                        {item.customer.nama.trim() || 'Tanpa Nama Customer'}
                      </h3>
                      <p className="text-xs text-[#5A6760] font-mono tabular-nums mt-0.5">
                        {item.estimateNumber}
                        <span aria-hidden="true"> · </span>
                        {formatDateId(item.updatedAt || item.createdAt)}
                        {isActive ? ' · Aktif' : ''}
                      </p>
                    </div>
                    <span className="text-base font-mono font-semibold text-[#11402C] tabular-nums shrink-0">
                      {formatRupiah(item.totalProyek)}
                    </span>
                  </div>

                  <p className="text-xs text-[#5A6760] truncate">
                    {item.customer.lokasi.trim() || 'Lokasi belum diisi'}
                    <span aria-hidden="true"> · </span>
                    {item.totalBidang} bidang
                    <span aria-hidden="true"> · </span>
                    {item.totalUnit} unit
                    <span aria-hidden="true"> · </span>
                    {formatMeter(item.totalMeterGorden)} m kain
                  </p>
                </div>

                {isConfirming ? (
                  <div className="pt-3 border-t border-[#EEF1EE] flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-red-700">
                      Hapus estimasi ini?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] text-xs font-medium text-[#18211C] hover:bg-[#F6F7F5] cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDelete(item.id);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-[#EEF1EE] space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Buka &amp; Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(item)}
                        title="Duplikat proyek"
                        aria-label="Duplikat proyek"
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-[#DCE1DD] text-[#5A6760] hover:text-[#11402C] hover:bg-[#F6F7F5] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        title="Hapus estimasi"
                        aria-label="Hapus estimasi"
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-[#DCE1DD] text-[#5A6760] hover:text-red-700 hover:bg-red-50 hover:border-red-200 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {(onExportPng || onExportPdf) && (
                      <div className="grid grid-cols-2 gap-2">
                        {onExportPng && (
                          <button
                            type="button"
                            disabled={busyExport !== null}
                            onClick={async () => {
                              setBusyExport({ id: item.id, type: 'png' });
                              try {
                                await onExportPng(item);
                              } finally {
                                setBusyExport(null);
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-medium text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {busyExport?.id === item.id && busyExport.type === 'png' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#11402C]" />
                            ) : (
                              <ImageDown className="w-3.5 h-3.5 text-[#11402C]" />
                            )}
                            Gambar PNG
                          </button>
                        )}
                        {onExportPdf && (
                          <button
                            type="button"
                            disabled={busyExport !== null}
                            onClick={async () => {
                              setBusyExport({ id: item.id, type: 'pdf' });
                              try {
                                await onExportPdf(item);
                              } finally {
                                setBusyExport(null);
                              }
                            }}
                            className="min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] hover:bg-[#F6F7F5] text-xs font-medium text-[#18211C] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {busyExport?.id === item.id && busyExport.type === 'pdf' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#11402C]" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-[#11402C]" />
                            )}
                            PDF
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
