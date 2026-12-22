import { ChevronDown } from 'lucide-react';
import { CustomerInfo } from '../types/curtain';
import { formatDateId } from '../utils/calculator';

interface CustomerAccordionProps {
  isOpen: boolean;
  onToggle: () => void;
  estimateNumber: string;
  createdAt: string;
  customer: CustomerInfo;
  onChange: (next: CustomerInfo) => void;
}

export function CustomerAccordion({
  isOpen,
  onToggle,
  estimateNumber,
  createdAt,
  customer,
  onChange,
}: CustomerAccordionProps) {
  const summaryName = customer.nama.trim() || 'Belum ada nama customer';
  const summaryLocation = customer.lokasi.trim() || null;

  return (
    <section className="rounded-2xl bg-white border border-[#E2E6E2] overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full min-h-[60px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBF9] transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h2 className="text-[15px] font-semibold text-[#18211C] whitespace-nowrap">
              Data Customer &amp; Proyek
            </h2>
            <span aria-hidden="true" className="text-[#C1C9C4]">·</span>
            <span className="font-mono text-xs text-[#11402C] tabular-nums">
              {estimateNumber}
            </span>
          </div>
          <p className="text-xs text-[#5A6760] mt-0.5 truncate">
            {summaryName}
            {summaryLocation ? ` · ${summaryLocation}` : ''} · {formatDateId(createdAt)}
          </p>
        </div>

        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F5] text-[#11402C] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#E2E6E2] space-y-4 animate-slide-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="cust-nama"
                className="block text-xs font-medium text-[#5A6760] mb-1.5"
              >
                Nama Customer
              </label>
              <input
                id="cust-nama"
                type="text"
                value={customer.nama}
                onChange={(e) => onChange({ ...customer, nama: e.target.value })}
                placeholder="Contoh: Ibu Rina Wijaya"
                className="w-full min-h-[46px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="cust-wa"
                className="block text-xs font-medium text-[#5A6760] mb-1.5"
              >
                Nomor WhatsApp
              </label>
              <input
                id="cust-wa"
                type="tel"
                inputMode="tel"
                value={customer.whatsapp}
                onChange={(e) => onChange({ ...customer, whatsapp: e.target.value })}
                placeholder="Contoh: 081234567890"
                className="w-full min-h-[46px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm font-mono tabular-nums text-[#18211C] placeholder:font-sans placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="cust-lokasi"
                className="block text-xs font-medium text-[#5A6760] mb-1.5"
              >
                Lokasi Proyek
              </label>
              <input
                id="cust-lokasi"
                type="text"
                value={customer.lokasi}
                onChange={(e) => onChange({ ...customer, lokasi: e.target.value })}
                placeholder="Rumah / Kantor / Hotel / Gedung"
                className="w-full min-h-[46px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="cust-tanggal"
                className="block text-xs font-medium text-[#5A6760] mb-1.5"
              >
                Tanggal Estimasi
              </label>
              <input
                id="cust-tanggal"
                type="text"
                readOnly
                value={formatDateId(createdAt)}
                className="w-full min-h-[46px] rounded-xl border border-[#E2E6E2] bg-[#F2F4F2] px-3.5 text-sm text-[#5A6760] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cust-alamat"
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Alamat Proyek
            </label>
            <textarea
              id="cust-alamat"
              rows={2}
              value={customer.alamat}
              onChange={(e) => onChange({ ...customer, alamat: e.target.value })}
              placeholder="Alamat lengkap lokasi survei"
              className="w-full rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="cust-catatan"
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Catatan Survey
            </label>
            <textarea
              id="cust-catatan"
              rows={2}
              value={customer.catatan}
              onChange={(e) => onChange({ ...customer, catatan: e.target.value })}
              placeholder="Misal: warna kain, jenis box gorden, akses pemasangan, dll."
              className="w-full rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#18211C] placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C] transition-colors resize-none"
            />
          </div>
        </div>
      )}
    </section>
  );
}
