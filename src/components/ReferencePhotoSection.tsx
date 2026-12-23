import { Camera, Trash2, X } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MAX_PHOTOS_PER_ROOM } from '../config/pricing';
import { ReferencePhoto } from '../types/curtain';
import { compressImageFile } from '../utils/imageCompress';

interface ReferencePhotoSectionProps {
  roomName: string;
  photos: ReferencePhoto[];
  onChange: (next: ReferencePhoto[]) => void;
}

export function ReferencePhotoSection({
  roomName,
  photos,
  onChange,
}: ReferencePhotoSectionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const activePhoto = previewId ? photos.find((p) => p.id === previewId) || null : null;

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhoto]);

  const handleSelectFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (!files.length) return;

    const remaining = MAX_PHOTOS_PER_ROOM - photos.length;
    if (remaining <= 0) {
      setError(`Maksimal ${MAX_PHOTOS_PER_ROOM} foto per bidang.`);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const toProcess = files.slice(0, remaining);
      const compressed: ReferencePhoto[] = [];
      for (const file of toProcess) {
        const photo = await compressImageFile(file);
        compressed.push(photo);
      }
      onChange([...photos, ...compressed]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat foto.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (id: string) => {
    onChange(photos.filter((p) => p.id !== id));
    if (previewId === id) setPreviewId(null);
  };

  const handleCaptionChange = (id: string, caption: string) => {
    onChange(photos.map((p) => (p.id === id ? { ...p, caption } : p)));
  };

  return (
    <div className="pt-1 border-t border-[#EEF1EE] space-y-2.5">
      <div className="pt-2 flex items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-medium text-[#5A6760]">
            Foto Referensi Lapangan (opsional)
          </span>
          <span className="block text-[11px] text-[#8E9A93]">
            Jendela, box plafon, hambatan AC, atau label kain · maks. {MAX_PHOTOS_PER_ROOM} foto
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#5A6760] tabular-nums shrink-0">
          {photos.length}/{MAX_PHOTOS_PER_ROOM}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setPreviewId(photo.id)}
            aria-label={`Lihat foto ${idx + 1} ${roomName}`}
            className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#DCE1DD] bg-[#FAFBF9] hover:border-[#11402C] transition-colors cursor-pointer shrink-0 group"
          >
            <img
              src={photo.dataUrl}
              alt={photo.caption || `Foto referensi ${idx + 1} ${roomName}`}
              className="w-full h-full object-cover"
            />
            {photo.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-black/55 text-white text-[9px] px-1 py-0.5 truncate">
                {photo.caption}
              </span>
            )}
          </button>
        ))}

        {photos.length < MAX_PHOTOS_PER_ROOM && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="w-20 h-20 rounded-xl border border-dashed border-[#11402C]/45 bg-[#FAFBF9] hover:bg-[#11402C]/[0.04] text-[#11402C] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span className="text-[10px] font-semibold leading-tight text-center px-1">
              {busy ? 'Proses...' : 'Tambah Foto'}
            </span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelectFiles}
          className="hidden"
          aria-label={`Tambah foto referensi untuk ${roomName}`}
        />
      </div>

      {error && <p className="text-xs text-red-700">{error}</p>}

      {activePhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-[#0B2A1D]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto referensi"
            onClick={() => setPreviewId(null)}
          >
            <div
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E6E2] overflow-hidden max-h-[92vh] flex flex-col animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-[#EEF1EE] flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#11402C] truncate">
                  Foto Referensi · {roomName}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  aria-label="Tutup pratinjau foto"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-3">
                <div className="rounded-xl overflow-hidden bg-[#F6F7F5] border border-[#E2E6E2]">
                  <img
                    src={activePhoto.dataUrl}
                    alt={activePhoto.caption || `Foto referensi ${roomName}`}
                    className="w-full max-h-[55vh] object-contain mx-auto"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`caption-${activePhoto.id}`}
                    className="block text-xs font-medium text-[#5A6760] mb-1"
                  >
                    Catatan foto (opsional)
                  </label>
                  <input
                    id={`caption-${activePhoto.id}`}
                    type="text"
                    value={activePhoto.caption || ''}
                    onChange={(e) => handleCaptionChange(activePhoto.id, e.target.value)}
                    placeholder="Contoh: Ada AC di kanan atas, sisa plafon 12 cm"
                    className="w-full min-h-[44px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
                  />
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#EEF1EE] bg-[#FAFBF9] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(activePhoto.id)}
                  className="min-h-[44px] px-4 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus Foto
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewId(null)}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#11402C] text-white text-sm font-semibold hover:bg-[#0B2A1D] cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
