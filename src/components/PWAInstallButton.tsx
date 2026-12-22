import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'min-h-[40px] px-3 rounded-xl border border-[#11402C] text-xs font-semibold text-[#11402C] hover:bg-[#11402C]/5 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'min-h-[48px] w-full px-5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer'
        }
      >
        <Download className="w-4 h-4" />
        Install Aplikasi
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'min-h-[40px] px-3 rounded-xl border border-[#DCE1DD] text-xs font-medium text-[#18211C] hover:bg-[#F6F7F5] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
              : 'min-h-[48px] w-full px-5 rounded-xl border border-[#11402C] text-[#11402C] hover:bg-[#11402C]/5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer'
          }
        >
          <Smartphone className="w-4 h-4" />
          Install di iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#18211C]">
                  Install di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#5A6760] list-decimal list-inside">
                <li>Ketuk tombol <strong className="text-[#18211C]">Bagikan (Share)</strong> di bilah Safari.</li>
                <li>Gulir ke bawah lalu pilih <strong className="text-[#18211C]">Tambahkan ke Layar Utama</strong>.</li>
                <li>Ketuk <strong className="text-[#18211C]">Tambah</strong> untuk menyelesaikan instalasi.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[46px] rounded-xl bg-[#11402C] text-white text-sm font-semibold cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
