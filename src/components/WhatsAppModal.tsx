import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PricingConfig } from '../config/pricing';
import { CustomerInfo, CurtainRoom } from '../types/curtain';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/calculator';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  estimateNumber: string;
  customer: CustomerInfo;
  rooms: CurtainRoom[];
  pricing: PricingConfig;
  onNotify: (msg: string) => void;
}

export function WhatsAppModal({
  isOpen,
  onClose,
  estimateNumber,
  customer,
  rooms,
  pricing,
  onNotify,
}: WhatsAppModalProps) {
  const [recipientPhone, setRecipientPhone] = useState(customer.whatsapp);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRecipientPhone(customer.whatsapp);
      setCopied(false);
    }
  }, [isOpen, customer.whatsapp]);

  if (!isOpen) return null;

  const message = buildWhatsAppMessage(
    { estimateNumber, customer, rooms },
    pricing
  );
  const effectivePhone = recipientPhone.trim() || customer.whatsapp;
  const waUrl = buildWhatsAppUrl(effectivePhone, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      onNotify('Pesan estimasi berhasil disalin.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan salin manual dari kotak teks.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-xl animate-slide-up">
        {/* Grab handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1.5 rounded-full bg-[#DCE1DD]" />
        </div>

        <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#11402C]" />
            <h3 id="wa-modal-title" className="text-base font-semibold text-[#18211C]">
              Kirim Estimasi WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div>
            <label
              htmlFor="wa-recipient"
              className="block text-xs font-medium text-[#5A6760] mb-1.5"
            >
              Nomor Tujuan WhatsApp (opsional)
            </label>
            <input
              id="wa-recipient"
              type="tel"
              inputMode="tel"
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder={customer.whatsapp || 'Kosongkan untuk memilih kontak di WhatsApp'}
              className="w-full min-h-[46px] rounded-xl border border-[#DCE1DD] bg-[#FAFBF9] px-3.5 text-sm font-mono tabular-nums text-[#18211C] placeholder:font-sans placeholder:text-[#8E9A93] focus:bg-white focus:border-[#11402C]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5A6760] mb-1.5">
              Pratinjau Pesan
            </span>
            <pre className="w-full max-h-[42vh] overflow-y-auto rounded-xl border border-[#E2E6E2] bg-[#F6F7F5] p-3.5 text-xs font-mono text-[#18211C] whitespace-pre-wrap leading-relaxed">
              {message}
            </pre>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-[#E2E6E2] bg-white flex flex-col sm:flex-row gap-2.5 pb-safe">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[48px] px-4 rounded-xl border border-[#DCE1DD] text-sm font-medium text-[#18211C] hover:bg-[#F6F7F5] flex items-center justify-center gap-2 transition-colors cursor-pointer sm:flex-1 whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-[#11402C]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Tersalin' : 'Salin Pesan'}
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onNotify('Membuka WhatsApp...')}
            className="min-h-[48px] px-5 rounded-xl bg-[#11402C] hover:bg-[#0B2A1D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors sm:flex-[1.5] whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" />
            Buka WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
