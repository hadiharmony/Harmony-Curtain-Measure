import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export interface PWAInstallState {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  install: () => Promise<boolean>;
}

interface PWAInstallButtonProps {
  compact?: boolean;
  pwaState?: PWAInstallState;
}

export function PWAInstallButton({ compact = false, pwaState }: PWAInstallButtonProps) {
  const localState = usePWAInstall();
  const { isInstallable, isInstalled, isIOS, install } = pwaState ?? localState;
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="rounded-xl bg-[#F6F7F5] border border-[#E2E6E2] px-4 py-3 text-xs text-[#11402C] font-medium text-center">
        Aplikasi sudah terpasang di perangkat ini.
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'min-h-[40px] px-3 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'min-h-[48px] w-full px-5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        Install Aplikasi
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] text-xs font-medium text-[#18211C] hover:bg-[#F6F7F5] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'min-h-[48px] w-full px-5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer'
        }
      >
        <Smartphone className="w-4 h-4" />
        {isIOS ? 'Install di iOS' : 'Install di HP (Panduan)'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#18211C]">
                {isIOS ? 'Install di iPhone / iPad' : 'Cara Install di Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#5A6760] list-decimal list-inside leading-relaxed">
                <li>Buka tautan aplikasi langsung di <strong className="text-[#18211C]">Safari</strong>.</li>
                <li>Ketuk tombol <strong className="text-[#18211C]">Bagikan (Share)</strong> di bilah bawah.</li>
                <li>Gulir lalu pilih <strong className="text-[#18211C]">Tambahkan ke Layar Utama</strong>.</li>
                <li>Ketuk <strong className="text-[#18211C]">Tambah</strong> untuk menyelesaikan instalasi.</li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-[#5A6760] leading-relaxed">
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Pastikan tautan Vercel dibuka langsung di <strong className="text-[#18211C]">Google Chrome</strong> (bukan di browser dalam WhatsApp, mode Incognito, atau bingkai preview).</li>
                  <li>Ketuk ikon <strong className="text-[#18211C]">titik tiga (⋮)</strong> di pojok kanan atas Chrome.</li>
                  <li>Pilih <strong className="text-[#18211C]">Install aplikasi</strong> atau <strong className="text-[#18211C]">Tambahkan ke layar utama</strong>.</li>
                </ol>
                <p className="text-xs bg-[#F6F7F5] rounded-xl p-3 text-[#5A6760]">
                  Jika sebelumnya popup pernah ditutup/dibatalkan, Chrome menahan tombol otomatis sementara — gunakan menu titik tiga (⋮) di atas untuk memasangnya langsung.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[46px] rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
