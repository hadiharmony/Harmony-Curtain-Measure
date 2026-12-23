import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export type InfoTopic =
  | 'fullness'
  | 'sewing'
  | 'patternType'
  | 'patternMatch'
  | 'patternRepeat'
  | 'headingStyle'
  | 'openingType'
  | 'mountingType';

interface TopicContent {
  title: string;
  subtitle: string;
  paragraphs: string[];
  bullets?: { label: string; desc: string }[];
  example?: string;
}

const TOPIC_MAP: Record<InfoTopic, TopicContent> = {
  fullness: {
    title: 'Fullness Gorden (Kerutan)',
    subtitle: 'Rasio lebar kain terhadap lebar bidang jendela',
    paragraphs: [
      'Fullness menentukan seberapa rapat dan jatuh gelombang lipatan gorden saat terpasang. Makin besar angkanya, makin banyak kain yang dipakai dan makin mewah tampilannya.',
      'Standar resmi Harmony Interior adalah 2,5×. Contoh: untuk jendela lebar 200 cm, kebutuhan lebar kain menjadi 200 × 2,5 = 500 cm.',
    ],
    bullets: [
      { label: '2,0× (Ringkas)', desc: 'Lipatan lebih landai, ekonomis untuk ruang minimalis atau vitrase.' },
      { label: '2,5× (Standar Harmony)', desc: 'Gelombang proporsional dan rapi untuk hampir semua model gorden.' },
      { label: '3,0× (Penuh / Mewah)', desc: 'Kerutan sangat rapat, cocok untuk ruang tamu besar, aula, atau hotel.' },
    ],
  },
  sewing: {
    title: 'Metode Jahit & Toleransi',
    subtitle: 'Tambahan tinggi kain untuk lipatan atas dan bawah',
    paragraphs: [
      'Tinggi potong kain selalu ditambah toleransi (A) di luar tinggi jadi gorden agar penjahit memiliki sisa untuk lipatan kepala atas (buckram/smokering) dan kelim pemberat bawah.',
    ],
    bullets: [
      { label: 'Standar · 30 cm', desc: 'Toleransi tetap 30 cm. Umum dipakai untuk lipatan bawah lebar dan cadangan susut/perapian lantai.' },
      { label: 'Hemat Kain (10–25 cm)', desc: 'Dipakai agar tinggi potong tetap masuk ke dalam lebar kain atau menekan pemakaian bahan. Pemberat bawah memanfaatkan sisa potongan utama sehingga tidak menambah meter kain.' },
    ],
  },
  patternType: {
    title: 'Motif Kain',
    subtitle: 'Perbedaan perhitungan kain polos dan kain bermotif',
    paragraphs: [
      'Pada kain polos, tinggi potong cukup dihitung dari Tinggi Jadi + Toleransi (T + A). Jika muat dalam lebar kain, kain dapat dipasang melintang (utuh).',
      'Pada kain bermotif, motif tidak boleh terpotong di sambungan antar panel maupun di batas atas/bawah. Karena itu, panjang potong dibulatkan ke kelipatan utuh pengulangan motif (pattern repeat).',
    ],
    bullets: [
      { label: 'Polos', desc: 'Perhitungan standar tanpa pembulatan repeat motif.' },
      { label: 'Bermotif', desc: 'Wajib mengisi jarak repeat dan memilih jenis sambungan agar motif tetap nyambung.' },
    ],
  },
  patternMatch: {
    title: 'Jenis Sambungan (Metode Sambung)',
    subtitle: 'Cara motif kain bertemu antar panel yang bersebelahan',
    paragraphs: [
      'Informasi ini biasanya tertera pada label belakang sampel kain (Straight, Half-Drop, atau Railroaded). Memilih jenis sambungan yang tepat mencegah kekurangan kain saat produksi.',
    ],
    bullets: [
      {
        label: 'Straight Match (Sejajar)',
        desc: 'Motif pada panel kiri dan kanan sejajar lurus secara horizontal. Kain wajib dipotong vertikal (Metode Panel) dengan panjang potong dibulatkan ke kelipatan repeat vertikal.',
      },
      {
        label: 'Half-Drop Match (Selang-seling)',
        desc: 'Motif panel sebelah bergeser setengah repeat ke bawah (membentuk pola zig-zag/diagonal). Untuk keamanan pemesanan di workshop, kalkulator menambahkan +1 repeat penuh pada setiap panel.',
      },
      {
        label: 'Railroaded (Horizontal)',
        desc: 'Motif sengaja dicetak menyamping mengikuti panjang gulungan. Jika T + A < lebar kain, kain tetap dipotong utuh horizontal tanpa sambungan vertikal, lalu lebar kebutuhan dibulatkan ke kelipatan repeat horizontal.',
      },
    ],
    example:
      'Rumus cepat (T = 220 cm, A = 25 cm, Repeat = 64 cm): Straight butuh 4 repeat (256 cm/panel). Half-Drop aman butuh 4 + 1 = 5 repeat (320 cm/panel).',
  },
  patternRepeat: {
    title: 'Pattern Repeat (cm)',
    subtitle: 'Jarak pengulangan satu siklus motif pada kain',
    paragraphs: [
      'Pattern repeat adalah jarak (dalam cm) dari satu titik motif hingga motif yang sama muncul kembali secara persis.',
      'Angka ini biasanya tertulis pada hangtag atau katalog pabrik kain. Jika tidak tercantum, ukur manual dengan meteran dari ujung satu motif ke ujung motif identik berikutnya.',
    ],
    bullets: [
      { label: 'Straight & Half-Drop', desc: 'Masukkan repeat vertikal (R_V) — arah memanjang gulungan / atas ke bawah gorden.' },
      { label: 'Railroaded', desc: 'Masukkan repeat horizontal (R_H) — arah menyamping mengikuti lebar jadi gorden (jika T + A < W). Jika T + A ≥ W, sistem otomatis kembali ke potongan panel.' },
    ],
    example:
      'Contoh: jika bunga besar berulang setiap 64 cm, isi 64. Jika T + A = 245 cm, ceil(245 ÷ 64) = 4 repeat → 4 × 64 = 256 cm per panel.',
  },
  headingStyle: {
    title: 'Model Kepala / Jahitan',
    subtitle: 'Jenis lipatan atas gorden & kesesuaian rel',
    paragraphs: [
      'Model kepala gorden memengaruhi tampilan gelombang lipatan, jenis rel/tiang yang dibutuhkan, serta catatan kerja untuk tim jahit.',
    ],
    bullets: [
      { label: 'Smokering (Eyelet)', desc: 'Ring lubang di bagian atas kain. Menggunakan rel pipa bundar dan mudah digeser.' },
      { label: 'Lipit / Plisket (Pinch Pleat)', desc: 'Lipatan cubit rapi dengan kawat S/hook. Cocok untuk rel kotak (track) maupun box plafon.' },
      { label: 'S-Fold (Ripple Fold)', desc: 'Gelombang simetris berbentuk huruf S yang modern dan mewah. Memakai rel & pita khusus ripple.' },
      { label: 'Cantol / Hook', desc: 'Model pita polos dengan pengait biasa, praktis untuk anggaran ekonomis atau vitrase.' },
    ],
  },
  openingType: {
    title: 'Tipe Bukaan & Penyesuaian Tassel',
    subtitle: 'Arah tarik gorden saat dibuka & jumlah pengikat',
    paragraphs: [
      'Menentukan tipe bukaan sejak survei membantu tim jahit membagi panel serta mencegah kelebihan pembelian tassel dan hook.',
    ],
    bullets: [
      { label: 'Belah Tengah (Center Open)', desc: 'Gorden membuka ke sisi kiri dan kanan. Tassel & Hook otomatis dihitung 1 pasang (2 pcs) per unit.' },
      { label: 'Satu Arah (Tarik Kiri / Kanan)', desc: 'Seluruh kain ditarik ke satu sisi saja (cocok untuk pintu sempit atau sudut dinding). Tassel & Hook otomatis dihitung 1 pcs (½ pasang) per unit.' },
    ],
  },
  mountingType: {
    title: 'Tipe Pasang Rel',
    subtitle: 'Posisi dudukan rel terhadap kusen atau plafon',
    paragraphs: [
      'Menentukan tipe pasang sejak survei membantu tim pemasangan menyiapkan bracket yang tepat serta memastikan ruang cukup untuk double rail (gorden + vitrase).',
    ],
    bullets: [
      { label: 'Dalam Kusen (Inside Mount)', desc: 'Rel dipasang di dalam rongga kusen jendela. Periksa kedalaman kusen (minimal ±10–12 cm untuk double rail) dan pastikan gagang jendela tidak mentok.' },
      { label: 'Luar Kusen (Outside Mount)', desc: 'Rel dipasang menempel dinding di atas/luar kusen (paling umum). Lebar rel biasanya dilebihkan ±10 cm kiri & kanan.' },
      { label: 'Plafon / Box Gorden', desc: 'Rel menempel langsung di plafon atau tersembunyi di dalam drop ceiling / box gorden untuk tampilan rapi dari atas ke lantai.' },
    ],
  },
};

function PatternMatchDiagram() {
  return (
    <div className="rounded-xl bg-[#F6F7F5] border border-[#E2E6E2] p-3">
      <p className="text-[11px] font-medium text-[#5A6760] mb-2.5">
        Ilustrasi Sambungan Motif Antar Panel
      </p>
      <div className="grid grid-cols-3 gap-2">
        {/* Straight Match */}
        <div className="text-center">
          <svg
            viewBox="0 0 84 68"
            className="w-full h-auto rounded-lg bg-white border border-[#DCE1DD]"
            role="img"
            aria-label="Diagram Straight Match sejajar horizontal"
          >
            <rect x="4" y="4" width="36" height="60" fill="#11402C" fillOpacity="0.06" stroke="#11402C" strokeWidth="1" />
            <rect x="44" y="4" width="36" height="60" fill="#11402C" fillOpacity="0.06" stroke="#11402C" strokeWidth="1" />
            {/* Horizontal align guides */}
            <line x1="2" y1="20" x2="82" y2="20" stroke="#B89242" strokeWidth="0.9" strokeDasharray="2 2" />
            <line x1="2" y1="44" x2="82" y2="44" stroke="#B89242" strokeWidth="0.9" strokeDasharray="2 2" />
            {/* Diamonds aligned */}
            <polygon points="22,12 29,20 22,28 15,20" fill="#11402C" fillOpacity="0.75" />
            <polygon points="22,36 29,44 22,52 15,44" fill="#11402C" fillOpacity="0.75" />
            <polygon points="62,12 69,20 62,28 55,20" fill="#11402C" fillOpacity="0.75" />
            <polygon points="62,36 69,44 62,52 55,44" fill="#11402C" fillOpacity="0.75" />
          </svg>
          <span className="block text-[11px] font-semibold text-[#11402C] mt-1.5">
            Straight
          </span>
          <span className="block text-[10px] text-[#5A6760] leading-tight">
            Sejajar lurus
          </span>
        </div>

        {/* Half-Drop Match */}
        <div className="text-center">
          <svg
            viewBox="0 0 84 68"
            className="w-full h-auto rounded-lg bg-white border border-[#DCE1DD]"
            role="img"
            aria-label="Diagram Half-Drop Match selang-seling setengah repeat"
          >
            <rect x="4" y="4" width="36" height="60" fill="#11402C" fillOpacity="0.06" stroke="#11402C" strokeWidth="1" />
            <rect x="44" y="4" width="36" height="60" fill="#11402C" fillOpacity="0.06" stroke="#11402C" strokeWidth="1" />
            {/* Shift guide */}
            <line x1="22" y1="20" x2="62" y2="32" stroke="#B89242" strokeWidth="1" strokeDasharray="2 2" />
            {/* Left column */}
            <polygon points="22,12 29,20 22,28 15,20" fill="#11402C" fillOpacity="0.75" />
            <polygon points="22,36 29,44 22,52 15,44" fill="#11402C" fillOpacity="0.75" />
            {/* Right column shifted down half repeat */}
            <polygon points="62,24 69,32 62,40 55,32" fill="#B89242" fillOpacity="0.9" />
            <polygon points="62,48 69,56 62,64 55,56" fill="#B89242" fillOpacity="0.9" />
          </svg>
          <span className="block text-[11px] font-semibold text-[#11402C] mt-1.5">
            Half-Drop
          </span>
          <span className="block text-[10px] text-[#5A6760] leading-tight">
            Geser ½ repeat
          </span>
        </div>

        {/* Railroaded */}
        <div className="text-center">
          <svg
            viewBox="0 0 84 68"
            className="w-full h-auto rounded-lg bg-white border border-[#DCE1DD]"
            role="img"
            aria-label="Diagram Railroaded horizontal tanpa sambungan panel"
          >
            <rect x="4" y="10" width="76" height="48" fill="#11402C" fillOpacity="0.06" stroke="#11402C" strokeWidth="1" />
            {/* Horizontal arrow */}
            <line x1="10" y1="51" x2="74" y2="51" stroke="#B89242" strokeWidth="1" />
            <polyline points="70,48 74,51 70,54" fill="none" stroke="#B89242" strokeWidth="1" />
            {/* Horizontal repeating motifs */}
            <polygon points="20,21 27,29 20,37 13,29" fill="#11402C" fillOpacity="0.75" />
            <polygon points="42,21 49,29 42,37 35,29" fill="#11402C" fillOpacity="0.75" />
            <polygon points="64,21 71,29 64,37 57,29" fill="#11402C" fillOpacity="0.75" />
          </svg>
          <span className="block text-[11px] font-semibold text-[#11402C] mt-1.5">
            Railroaded
          </span>
          <span className="block text-[10px] text-[#5A6760] leading-tight">
            Utuh menyamping
          </span>
        </div>
      </div>
    </div>
  );
}

interface InfoTriggerProps {
  topic: InfoTopic;
  label?: string;
}

export function InfoTrigger({ topic, label }: InfoTriggerProps) {
  const [open, setOpen] = useState(false);
  const content = TOPIC_MAP[topic];

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={label || `Penjelasan ${content.title}`}
        title={`Penjelasan ${content.title}`}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-[#C6CFC9] bg-white text-[#11402C] text-[11px] font-serif italic font-bold leading-none hover:bg-[#11402C] hover:text-white hover:border-[#11402C] transition-colors cursor-pointer shrink-0 align-middle"
      >
        i
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-[#0B2A1D]/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`info-title-${topic}`}
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E6E2] max-h-[88vh] flex flex-col overflow-hidden animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#EEF1EE] flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3
                    id={`info-title-${topic}`}
                    className="font-serif text-xl font-semibold text-[#11402C] leading-snug"
                  >
                    {content.title}
                  </h3>
                  <p className="text-xs text-[#5A6760] mt-0.5">{content.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup penjelasan"
                  className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#5A6760] hover:bg-[#F6F7F5] hover:text-[#11402C] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="px-5 py-4 overflow-y-auto space-y-3.5 text-sm text-[#18211C] leading-relaxed">
                {content.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}

                {topic === 'patternMatch' && <PatternMatchDiagram />}

                {content.bullets && content.bullets.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {content.bullets.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-[#FAFBF9] border border-[#E2E6E2] px-3.5 py-2.5"
                      >
                        <p className="text-xs font-semibold text-[#11402C]">{item.label}</p>
                        <p className="text-xs text-[#5A6760] mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {content.example && (
                  <div className="rounded-xl bg-[#F7F1E2] border border-[#E6D5AF] px-3.5 py-2.5 text-xs text-[#5E4718] leading-relaxed">
                    <span className="font-semibold text-[#4D3A13]">Contoh hitungan: </span>
                    {content.example}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-[#EEF1EE] bg-[#FAFBF9]">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full min-h-[46px] rounded-xl bg-[#11402C] text-white text-sm font-semibold hover:bg-[#0B2A1D] transition-colors cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
