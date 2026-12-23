import JSZip from 'jszip';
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

function buildStandaloneIndexHtml(pricing: PricingConfig): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${APP_INFO.name} — ${APP_INFO.brand}</title>
  <meta name="description" content="Aplikasi internal ${APP_INFO.brand} untuk pengukuran dan estimasi gorden kain custom." />
  <meta name="theme-color" content="#11402C" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="${APP_INFO.shortName}" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
  <style>
    :root {
      --green: #11402C;
      --green-dark: #0B2A1D;
      --gold: #B89242;
      --gold-tint: #F7F1E2;
      --canvas: #F6F7F5;
      --surface: #FFFFFF;
      --ink: #18211C;
      --muted: #5A6760;
      --line: #E2E6E2;
      --danger: #B42318;
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0; padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--canvas); color: var(--ink);
      line-height: 1.5;
    }
    header {
      position: sticky; top: 0; z-index: 30;
      background: rgba(255,255,255,0.95); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--line);
      padding: 12px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .brand { font-family: Georgia, serif; font-size: 19px; font-weight: 700; color: var(--green); white-space: nowrap; }
    .nav { display: flex; gap: 6px; }
    .nav button {
      border: 0; background: transparent; padding: 8px 12px; border-radius: 10px;
      font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; min-height: 40px;
    }
    .nav button.active { background: var(--green); color: #fff; }
    main { max-width: 960px; margin: 0 auto; padding: 16px 16px 130px; }
    .card {
      background: var(--surface); border: 1px solid var(--line);
      border-radius: 16px; margin-bottom: 14px; overflow: hidden;
    }
    .card-hd {
      padding: 14px 16px; border-bottom: 1px solid #EEF1EE;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .card-bd { padding: 16px; }
    .accordion-btn {
      width: 100%; border: 0; background: transparent; text-align: left;
      padding: 14px 16px; display: flex; align-items: center; justify-content: space-between;
      cursor: pointer; min-height: 58px; color: var(--ink);
    }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
    .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    @media (max-width: 520px) { .grid3 { grid-template-columns: 1fr 1fr; } }
    label.lbl { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 5px; }
    input[type="text"], input[type="tel"], input[type="number"], textarea {
      width: 100%; min-height: 46px; border: 1px solid #DCE1DD; border-radius: 12px;
      padding: 10px 12px; font-size: 15px; background: #FAFBF9; color: var(--ink);
    }
    input:focus, textarea:focus { outline: 2px solid var(--green); outline-offset: 0; background: #fff; }
    .num { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
    .chip {
      min-height: 44px; border: 1px solid #DCE1DD; background: #FAFBF9; color: var(--ink);
      border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .chip.active { background: var(--green); color: #fff; border-color: var(--green); }
    .chip.gold.active { background: var(--gold-tint); color: #6E541E; border-color: var(--gold); }
    .btn {
      min-height: 48px; border-radius: 12px; border: 0; padding: 0 18px;
      font-size: 14px; font-weight: 700; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      text-decoration: none;
    }
    .btn-primary { background: var(--green); color: #fff; width: 100%; }
    .btn-outline { background: #fff; color: var(--green); border: 1px solid var(--green); width: 100%; }
    .btn-ghost { background: #F2F4F2; color: var(--ink); min-height: 40px; padding: 0 12px; font-size: 12px; }
    .btn-danger { background: #FEE4E2; color: var(--danger); min-height: 40px; padding: 0 12px; font-size: 12px; }
    .chk-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 8px; min-height: 46px; border-radius: 10px; cursor: pointer;
    }
    .chk-row input { width: 20px; height: 20px; accent-color: var(--green); margin-right: 10px; }
    .row { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 0; font-size: 13px; border-bottom: 1px solid #EEF1EE; }
    .row:last-child { border-bottom: 0; }
    .summary-bar {
      position: fixed; bottom: 0; left: 0; right: 0; z-index: 35;
      background: rgba(255,255,255,0.97); border-top: 1px solid var(--line);
      padding: 10px 16px max(10px, env(safe-area-inset-bottom));
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .total-val { font-size: 19px; font-weight: 700; color: var(--green); }
    .muted { color: var(--muted); font-size: 12px; }
    .hide { display: none !important; }
    .toast {
      position: fixed; top: 72px; left: 50%; transform: translateX(-50%);
      background: var(--ink); color: #fff; padding: 10px 18px; border-radius: 12px;
      font-size: 13px; z-index: 60; box-shadow: 0 6px 20px rgba(0,0,0,0.18);
    }
    pre.wa-preview {
      background: var(--canvas); border: 1px solid var(--line); border-radius: 12px;
      padding: 12px; font-size: 12px; white-space: pre-wrap; max-height: 45vh; overflow: auto;
    }
    .modal-bg {
      position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .modal {
      background: #fff; border-radius: 18px; max-width: 500px; width: 100%; padding: 18px;
      max-height: 90vh; overflow: auto;
    }
    .info-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 19px; height: 19px; border-radius: 999px;
      border: 1px solid #C6CFC9; background: #fff; color: var(--green);
      font-family: Georgia, serif; font-style: italic; font-weight: 700; font-size: 11px;
      line-height: 1; padding: 0; margin-left: 5px; cursor: pointer; vertical-align: middle;
    }
    .info-btn:hover { background: var(--green); color: #fff; border-color: var(--green); }
    .motif-box {
      background: #FAFBF9; border: 1px solid var(--line); border-radius: 12px;
      padding: 10px; margin-bottom: 10px;
    }
    .info-bullet {
      background: #FAFBF9; border: 1px solid var(--line); border-radius: 10px;
      padding: 8px 10px; margin-bottom: 7px; font-size: 12px;
    }
    .info-ex {
      background: var(--gold-tint); border: 1px solid #E6D5AF; border-radius: 10px;
      padding: 8px 10px; font-size: 12px; color: #5E4718; margin-top: 8px;
    }
    footer { text-align: center; color: var(--muted); font-size: 12px; padding: 20px 0; }
  </style>
</head>
<body>
  <header>
    <div class="brand">${APP_INFO.name}</div>
    <nav class="nav">
      <button id="tab-measure" class="active" onclick="switchTab('measure')">Ukur</button>
      <button id="tab-history" onclick="switchTab('history')">Riwayat</button>
      <button id="tab-settings" onclick="switchTab('settings')">Tarif</button>
    </nav>
  </header>

  <main>
    <section id="view-measure">
      <div id="install-banner" class="card hide" style="border-color:rgba(17,64,44,0.3);padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--green);">Pasang ${APP_INFO.name}</div>
          <div class="muted">Bisa dibuka dari layar utama &amp; dipakai offline.</div>
        </div>
        <button class="btn btn-primary" style="width:auto;min-height:40px;padding:0 14px;font-size:12px;white-space:nowrap;" onclick="installApp()">Install</button>
      </div>
      <div class="card">
        <button class="accordion-btn" onclick="toggleCustomer()">
          <div>
            <div style="font-weight:700;font-size:14px;">Data Customer &amp; Proyek · <span id="est-no" class="num" style="color:var(--green)"></span></div>
            <div id="cust-summary" class="muted"></div>
          </div>
          <span id="acc-arrow" style="color:var(--green);font-weight:700;">▼</span>
        </button>
        <div id="cust-body" class="card-bd hide" style="border-top:1px solid var(--line);">
          <div class="grid2" style="margin-bottom:10px;">
            <div><label class="lbl">Nama Customer</label><input id="c-nama" type="text" placeholder="Ibu Rina Wijaya" oninput="updateCust('nama',this.value)" /></div>
            <div><label class="lbl">Nomor WhatsApp</label><input id="c-wa" type="tel" inputmode="tel" placeholder="081234567890" oninput="updateCust('whatsapp',this.value)" /></div>
          </div>
          <div class="grid2" style="margin-bottom:10px;">
            <div><label class="lbl">Lokasi Proyek</label><input id="c-lokasi" type="text" placeholder="Rumah / Kantor / Hotel" oninput="updateCust('lokasi',this.value)" /></div>
            <div><label class="lbl">Tanggal Estimasi</label><input id="c-tgl" type="text" readonly style="background:#F2F4F2;" /></div>
          </div>
          <div style="margin-bottom:10px;"><label class="lbl">Alamat Proyek</label><textarea id="c-alamat" rows="2" placeholder="Alamat lengkap lokasi survei" oninput="updateCust('alamat',this.value)"></textarea></div>
          <div><label class="lbl">Catatan Survey</label><textarea id="c-catatan" rows="2" placeholder="Catatan lapangan..." oninput="updateCust('catatan',this.value)"></textarea></div>
        </div>
      </div>

      <div id="rooms-container"></div>

      <button class="btn btn-outline" onclick="addRoom()" style="margin-bottom:12px;">+ Tambah Bidang</button>

      <div class="card">
        <div class="card-bd">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;">
            <span style="font-size:13px;font-weight:700;color:var(--muted);">TOTAL PROYEK</span>
            <span id="project-total-main" class="total-val num">Rp 0</span>
          </div>
          <div id="project-meta-main" class="muted" style="margin-bottom:12px;"></div>
          <div class="grid2">
            <button class="btn btn-outline" onclick="saveCurrentProject()">Simpan Estimasi</button>
            <button class="btn btn-primary" onclick="openWaModal()">Kirim WhatsApp</button>
          </div>
          <button class="btn btn-ghost" onclick="newProject()" style="width:100%;margin-top:8px;">Mulai Proyek Baru</button>
        </div>
      </div>
    </section>

    <section id="view-history" class="hide">
      <div class="card">
        <div class="card-hd"><strong>Riwayat Estimasi</strong><span id="hist-count" class="muted num"></span></div>
        <div class="card-bd" id="history-list"></div>
      </div>
      <p class="muted" style="text-align:center;">Data tersimpan lokal di perangkat ini (maks. ${MAX_HISTORY_PROJECTS} proyek, tidak tersinkron antarperangkat).</p>
    </section>

    <section id="view-settings" class="hide">
      <div class="card">
        <div class="card-hd"><strong>Konfigurasi Harga Dasar</strong><button class="btn btn-ghost" onclick="resetPricing()">Reset Standar</button></div>
        <div class="card-bd">
          <div class="grid2" style="margin-bottom:10px;">
            <div><label class="lbl">Gorden Kain (/meter)</label><input id="p-gorden" type="number" inputmode="numeric" oninput="updatePrice('gordenPerMeter',this.value)" /></div>
            <div><label class="lbl">Vitrase Lapis Dalam (/meter)</label><input id="p-vitrase" type="number" inputmode="numeric" oninput="updatePrice('vitrasePerMeter',this.value)" /></div>
          </div>
          <div class="grid2">
            <div><label class="lbl">Rel / Tiang Gorden (/meter)</label><input id="p-rel" type="number" inputmode="numeric" oninput="updatePrice('relPerMeter',this.value)" /></div>
            <div><label class="lbl">Tassel &amp; Hook (/pasang)</label><input id="p-tassel" type="number" inputmode="numeric" oninput="updatePrice('tasselPerPasang',this.value)" /></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><strong>Backup &amp; Restore Data</strong></div>
        <div class="card-bd">
          <p class="muted" style="margin:0 0 10px;">Simpan riwayat &amp; tarif ke file JSON agar aman saat ganti HP atau bersihkan cache browser.</p>
          <div class="grid2">
            <button class="btn btn-primary" onclick="exportBackup()">Export JSON</button>
            <button class="btn btn-outline" onclick="document.getElementById('backup-file').click()">Import JSON</button>
          </div>
          <input id="backup-file" type="file" accept="application/json,.json" class="hide" onchange="importBackup(this)" />
        </div>
      </div>
      <div class="card">
        <div class="card-hd"><strong>Standar Perhitungan</strong></div>
        <div class="card-bd muted" style="font-size:13px;line-height:1.7;">
          Fullness Gorden Utama: <strong>${FULLNESS_STANDARD.toFixed(1).replace('.', ',')}×</strong><br/>
          Fullness Vitrase: <strong>${VITRASE_FULLNESS_STANDARD.toFixed(1).replace('.', ',')}×</strong><br/>
          Toleransi Standar: <strong>${STANDARD_ALLOWANCE} cm</strong><br/>
          Toleransi Hemat Kain: <strong>10 / 15 / 20 / 25 cm</strong> (pemberat dari kain sisa)<br/>
          Panjang Rel/Tiang: <strong>Lebar Bidang + ${RAIL_EXTRA_CM} cm</strong>
        </div>
      </div>
    </section>

    <footer>${APP_INFO.name} · ${APP_INFO.brand} · ${APP_INFO.version}</footer>
  </main>

  <div class="summary-bar">
    <div>
      <div class="muted">TOTAL PROYEK</div>
      <div id="bar-total" class="total-val num">Rp 0</div>
    </div>
    <button class="btn btn-primary" style="width:auto;padding:0 18px;" onclick="openWaModal()">Kirim WA</button>
  </div>

  <div id="wa-modal" class="modal-bg hide">
    <div class="modal">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Kirim Estimasi WhatsApp</strong>
        <button class="btn btn-ghost" onclick="closeWaModal()">Tutup</button>
      </div>
      <pre id="wa-preview" class="wa-preview num"></pre>
      <div class="grid2" style="margin-top:12px;">
        <button class="btn btn-outline" onclick="copyWa()">Salin Pesan</button>
        <a id="wa-link" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Buka WhatsApp</a>
      </div>
    </div>
  </div>

  <div id="info-modal" class="modal-bg hide" onclick="closeInfoModal()">
    <div class="modal" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
        <div>
          <div id="info-title" style="font-family:Georgia,serif;font-size:19px;font-weight:700;color:var(--green);"></div>
          <div id="info-sub" class="muted"></div>
        </div>
        <button class="btn btn-ghost" onclick="closeInfoModal()">Tutup</button>
      </div>
      <div id="info-body" style="font-size:13px;line-height:1.55;"></div>
      <button class="btn btn-primary" style="margin-top:12px;" onclick="closeInfoModal()">Mengerti</button>
    </div>
  </div>

  <div id="photo-modal" class="modal-bg hide" onclick="closePhotoModal()">
    <div class="modal" onclick="event.stopPropagation()">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Foto Referensi</strong>
        <button class="btn btn-ghost" onclick="closePhotoModal()">Tutup</button>
      </div>
      <img id="photo-preview-img" src="" alt="Foto referensi" style="width:100%;max-height:52vh;object-fit:contain;border-radius:10px;background:#F6F7F5;margin-bottom:10px;" />
      <label class="lbl">Catatan foto (opsional)</label>
      <input id="photo-preview-cap" type="text" placeholder="Contoh: Ada AC di kanan atas" oninput="updatePhotoCaption(this.value)" />
      <div class="grid2" style="margin-top:12px;">
        <button class="btn btn-danger" onclick="deleteActivePhoto()">Hapus Foto</button>
        <button class="btn btn-primary" onclick="closePhotoModal()">Selesai</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast hide"></div>

  <script>
    const FULLNESS = ${FULLNESS_STANDARD};
    const VITRASE_FULLNESS = ${VITRASE_FULLNESS_STANDARD};
    const MAX_HIST = ${MAX_HISTORY_PROJECTS};
    const DEF_PRICING = ${JSON.stringify(pricing)};
    const STORAGE = { HIST: 'harmony_curtain_history_v1', DRAFT: 'harmony_curtain_draft_v1', PRICE: 'harmony_curtain_pricing_v1' };

    let pricing = loadJSON(STORAGE.PRICE, { ...DEF_PRICING });
    let state = loadJSON(STORAGE.DRAFT, null) || createProject();
    let custOpen = false;

    function loadJSON(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } }
    function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg; el.classList.remove('hide');
      clearTimeout(window._t); window._t = setTimeout(() => el.classList.add('hide'), 2400);
    }
    function estNo() {
      const d = new Date();
      const ymd = d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let s = ''; for (let i=0;i<4;i++) s += chars[Math.floor(Math.random()*chars.length)];
      return 'GK-' + ymd + '-' + s;
    }
    function uid() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,6); }
    function makeRoom() {
      return { id: uid(), namaBidang: '', lebarCm: '', tinggiCm: '', jumlahUnit: 1, fabricWidthOption: 280, customFabricWidthCm: '', vitraseWidthOption: 280, vitraseCustomWidthCm: '', fullnessOption: 2.5, customFullness: '', vitraseFullness: '', patternType: 'polos', patternMatch: 'straight', patternRepeatCm: '', headingStyle: 'smokering', openingType: 'center', mountingType: 'outside', fabricCode: '', vitraseCode: '', referencePhotos: [], sewingMethod: 'standar', hematAllowance: 15, includeVitrase: false, includeRel: false, includeTassel: false, hargaGordenPerMeter: '', hargaVitrasePerMeter: '', hargaRelPerMeter: '', hargaTasselPerPasang: '', includePemasangan: false, biayaPemasanganPerUnit: '' };
    }
    function createProject() {
      return { id: uid(), estimateNumber: estNo(), createdAt: new Date().toISOString(), customer: { nama:'', whatsapp:'', lokasi:'', alamat:'', catatan:'' }, rooms: [makeRoom()] };
    }
    function pNum(v) { const n = parseFloat(String(v||'').replace(',','.')); return isFinite(n) && n > 0 ? n : 0; }
    function pRp(v, fb) { var s = String(v === undefined || v === null ? '' : v).replace(/\\D/g, ''); if (!s) return fb; var n = parseInt(s, 10); return isFinite(n) && n >= 0 ? n : fb; }
    function fmtRp(n) { return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n || 0)); }
    function fmtM(n) { return new Intl.NumberFormat('id-ID', { minimumFractionDigits:2, maximumFractionDigits:2 }).format(n || 0); }
    function fmtF(n) { var r1 = Math.round(n*10)/10; var dec = Math.abs(n-r1) < 1e-6 ? 1 : 2; return new Intl.NumberFormat('id-ID', { minimumFractionDigits:dec, maximumFractionDigits:dec }).format(n || 2.5); }
    function fmtD(iso) { try { return new Intl.DateTimeFormat('id-ID',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(iso)); } catch { return iso; } }
    function esc(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

    function calcFabric(L, T, W, A, F, Q, pType, pMatch, pRepeat) {
      const needW = L * F, cutH = T + A;
      const pt = pType === 'bermotif' ? 'bermotif' : 'polos';
      const pm = (pMatch === 'half-drop' || pMatch === 'railroaded') ? pMatch : 'straight';
      const pr = (pt === 'bermotif' && pRepeat > 0) ? pRepeat : 0;
      if (L <= 0 || T <= 0 || W <= 0) return { valid:false, mode:'utuh', panels:0, perUnit:0, total:0, needW, cutH, adjH:cutH, pt, pm, pr, rep:0, forced:false, waste:0 };
      const isVertPat = pt === 'bermotif' && pr > 0 && (pm === 'straight' || pm === 'half-drop');
      const forced = isVertPat && cutH < W;
      const usePanel = isVertPat || cutH >= W;
      if (!usePanel) {
        const baseU = needW / 100;
        if (pt === 'bermotif' && pr > 0 && pm === 'railroaded') {
          const rep = Math.ceil(needW / pr);
          const perUnit = (rep * pr) / 100;
          return { valid:true, mode:'utuh', panels:1, perUnit, total:perUnit*Q, needW, cutH, adjH:cutH, pt, pm, pr, rep, forced:false, waste:Math.max(0, perUnit-baseU) };
        }
        return { valid:true, mode:'utuh', panels:1, perUnit:baseU, total:baseU*Q, needW, cutH, adjH:cutH, pt, pm, pr, rep:0, forced:false, waste:0 };
      }
      const panels = Math.ceil(needW / W);
      const baseU = panels * (cutH / 100);
      if (pt === 'bermotif' && pr > 0) {
        const baseRep = Math.ceil(cutH / pr);
        const rep = pm === 'half-drop' ? baseRep + 1 : baseRep;
        const adjH = rep * pr;
        const perUnit = panels * (adjH / 100);
        return { valid:true, mode:'panel', panels, perUnit, total:perUnit*Q, needW, cutH, adjH, pt, pm, pr, rep, forced, waste:Math.max(0, perUnit-baseU) };
      }
      return { valid:true, mode:'panel', panels, perUnit:baseU, total:baseU*Q, needW, cutH, adjH:cutH, pt, pm, pr, rep:0, forced:false, waste:0 };
    }

    function fmtHeading(h) {
      if (h === 'plisket') return 'Lipit / Plisket (Pinch Pleat)';
      if (h === 's-fold') return 'S-Fold (Ripple Fold)';
      if (h === 'hook') return 'Cantol / Hook';
      return 'Smokering (Eyelet)';
    }
    function fmtOpening(o) {
      if (o === 'one-way-left') return 'Satu Arah (Tarik Kiri)';
      if (o === 'one-way-right') return 'Satu Arah (Tarik Kanan)';
      return 'Belah Tengah';
    }
    function fmtMounting(m) {
      if (m === 'inside') return 'Dalam Kusen (Inside Mount)';
      if (m === 'ceiling') return 'Plafon / Box Gorden';
      return 'Luar Kusen (Outside Mount)';
    }
    function calcRoom(r, idx) {
      const name = (r.namaBidang||'').trim() || ('Bidang ' + (idx+1));
      const L = pNum(r.lebarCm), T = pNum(r.tinggiCm), Q = Math.max(1, parseInt(r.jumlahUnit,10)||1);
      const W = r.fabricWidthOption === 'custom' ? pNum(r.customFabricWidthCm) : Number(r.fabricWidthOption);
      const vOpt = r.vitraseWidthOption === undefined ? 280 : r.vitraseWidthOption;
      const vW = vOpt === 'custom' ? pNum(r.vitraseCustomWidthCm) : Number(vOpt);
      const A = r.sewingMethod === 'standar' ? ${STANDARD_ALLOWANCE} : Number(r.hematAllowance);
      const fG = r.fullnessOption === 'custom' ? (pNum(r.customFullness) || FULLNESS) : (Number(r.fullnessOption) > 0 ? Number(r.fullnessOption) : FULLNESS);
      const fV = pNum(r.vitraseFullness) || VITRASE_FULLNESS;
      const pType = r.patternType === 'bermotif' ? 'bermotif' : 'polos';
      const pMatch = (r.patternMatch === 'half-drop' || r.patternMatch === 'railroaded') ? r.patternMatch : 'straight';
      const pRep = pNum(r.patternRepeatCm);
      const hStyle = r.headingStyle || 'smokering';
      const oType = r.openingType || 'center';
      const mType = r.mountingType || 'outside';
      const fCode = (r.fabricCode || '').trim();
      const vCode = (r.vitraseCode || '').trim();
      const g = calcFabric(L, T, W, A, fG, Q, pType, pMatch, pRep);
      const v = calcFabric(L, T, vW, A, fV, Q, 'polos', 'straight', 0);
      const hG = pRp(r.hargaGordenPerMeter, pricing.gordenPerMeter);
      const hV = pRp(r.hargaVitrasePerMeter, pricing.vitrasePerMeter);
      const hR = pRp(r.hargaRelPerMeter, pricing.relPerMeter);
      const hT = pRp(r.hargaTasselPerPasang, pricing.tasselPerPasang);
      const isOneWay = oType !== 'center';
      const incP = Boolean(r.includePemasangan);
      const bP = incP ? pRp(r.biayaPemasanganPerUnit, 0) : 0;
      const bG = g.valid ? g.perUnit * hG : 0;
      const bV = (g.valid && r.includeVitrase) ? v.perUnit * hV : 0;
      const relM = L > 0 ? (L + ${RAIL_EXTRA_CM}) / 100 : 0;
      const bR = (L > 0 && r.includeRel) ? relM * hR : 0;
      const bT = r.includeTassel ? (isOneWay ? Math.round(hT / 2) : hT) : 0;
      const subU = bG + bV + bR + bT + bP;
      return { name, L, T, Q, W, vW, A, fG, fV, hStyle, oType, mType, fCode, vCode, isOneWay, g, v, hG, hV, hR, hT, bG, bV, relM, bR, bT, incP, bP, subU, sub: subU*Q, method: r.sewingMethod, incV: r.includeVitrase, incR: r.includeRel, incT: r.includeTassel };
    }

    function persistDraft() { saveJSON(STORAGE.DRAFT, state); }

    function renderCustomer() {
      document.getElementById('est-no').textContent = state.estimateNumber;
      const c = state.customer;
      document.getElementById('cust-summary').textContent = (c.nama||'Belum ada nama customer') + (c.lokasi?' · '+c.lokasi:'') + ' · ' + fmtD(state.createdAt);
      document.getElementById('c-nama').value = c.nama;
      document.getElementById('c-wa').value = c.whatsapp;
      document.getElementById('c-lokasi').value = c.lokasi;
      document.getElementById('c-tgl').value = fmtD(state.createdAt);
      document.getElementById('c-alamat').value = c.alamat;
      document.getElementById('c-catatan').value = c.catatan;
    }

    function renderRooms() {
      const box = document.getElementById('rooms-container');
      let total = 0, totalM = 0, totalU = 0;
      box.innerHTML = state.rooms.map((r, i) => {
        const res = calcRoom(r, i);
        total += res.sub; totalU += res.Q; if (res.g.valid) totalM += res.g.total;
        const widths = [280,240,200,140,'custom'].map(function(w) {
          var isAct = r.fabricWidthOption === w;
          var label = w === 'custom' ? 'Custom' : String(w);
          return '<button class="chip ' + (isAct ? 'active' : '') + '" data-idx="' + i + '" data-val="' + label.toLowerCase() + '" onclick="onWidthClick(this)">' + label + '</button>';
        }).join('');
        const fOpts = [2, 2.5, 3, 'custom'].map(function(f) {
          var cur = r.fullnessOption === undefined ? 2.5 : r.fullnessOption;
          var isAct = cur === f;
          var lbl = f === 'custom' ? 'Custom' : (fmtF(f) + '×');
          var val = f === 'custom' ? 'custom' : String(f);
          return '<button class="chip ' + (isAct ? 'active' : '') + '" data-idx="' + i + '" data-val="' + val + '" onclick="onFullnessClick(this)">' + lbl + '</button>';
        }).join('');
        const hemt = [10,15,20,25].map(function(a) {
          var isAct = Number(r.hematAllowance) === a;
          return '<button class="chip gold ' + (isAct ? 'active' : '') + '" data-idx="' + i + '" data-val="' + a + '" onclick="onHematClick(this)">' + a + ' cm</button>';
        }).join('');
        const curPat = r.patternType === 'bermotif' ? 'bermotif' : 'polos';
        const curMat = (r.patternMatch === 'half-drop' || r.patternMatch === 'railroaded') ? r.patternMatch : 'straight';
        const matchBtns = [
          { v: 'straight', l: 'Straight' },
          { v: 'half-drop', l: 'Half-Drop' },
          { v: 'railroaded', l: 'Railroaded' }
        ].map(function(m) {
          return '<button class="chip ' + (curMat === m.v ? 'active' : '') + '" data-idx="' + i + '" data-val="' + m.v + '" onclick="onMatchClick(this)">' + m.l + '</button>';
        }).join('');
        const repHint = curMat === 'railroaded'
          ? 'Isi repeat horizontal (R_H). Jika T+A < lebar kain, panjang dibulatkan ke kelipatan R_H.'
          : (curMat === 'half-drop'
            ? 'Isi repeat vertikal (R_V). Sistem menambahkan +1 repeat per panel untuk keamanan.'
            : 'Isi repeat vertikal (R_V). Kain dipotong panel vertikal agar arah motif tetap tegak.');
        return '<article class="card" id="room-card-'+i+'"><div class="card-hd"><input type="text" value="'+esc(r.namaBidang)+'" placeholder="Bidang '+(i+1)+'" style="border:0;background:transparent;padding:0;font-weight:700;min-height:36px;" data-idx="'+i+'" oninput="setRoomField(this, 0)" />'+
          '<div style="display:flex;gap:6px;"><button class="btn btn-ghost" onclick="dupRoom('+i+')">Duplikat</button><button class="btn btn-danger" '+(state.rooms.length<=1?'disabled':'')+' onclick="delRoom('+i+')">Hapus</button></div></div>'+
          '<div class="card-bd">'+
          '<div class="grid3" style="margin-bottom:12px;">'+
            '<div><label class="lbl">Lebar (cm)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.lebarCm)+'" placeholder="275" data-idx="'+i+'" oninput="setRoomField(this, 1)" /></div>'+
            '<div><label class="lbl">Tinggi Jadi (cm)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.tinggiCm)+'" placeholder="185" data-idx="'+i+'" oninput="setRoomField(this, 2)" /></div>'+
            '<div><label class="lbl">Jumlah Unit</label><input class="num" type="number" inputmode="numeric" min="1" value="'+r.jumlahUnit+'" data-idx="'+i+'" oninput="setRoomField(this, 3)" /></div>'+
          '</div>'+
          '<label class="lbl">Lebar Kain (cm)</label><div class="grid5" style="margin-bottom:10px;">'+widths+'</div>'+
          (r.fabricWidthOption==='custom' ? '<div style="margin-bottom:10px;"><label class="lbl">Lebar Kain Custom (cm)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.customFabricWidthCm)+'" data-idx="'+i+'" oninput="setRoomField(this, 4)" /></div>' : '')+
          '<label class="lbl">Fullness Gorden (Standar 2,5×) · Aktif <span id="f-lbl-'+i+'">'+fmtF(res.fG)+'</span>×<button type="button" class="info-btn" data-topic="fullness" onclick="openInfoModal(this)" aria-label="Penjelasan Fullness">i</button></label><div class="grid4" style="margin-bottom:10px;">'+fOpts+'</div>'+
          (r.fullnessOption==='custom' ? '<div style="margin-bottom:10px;"><label class="lbl">Rasio Fullness Custom (contoh: 1,8 atau 2,8)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.customFullness||'')+'" placeholder="2,5" data-idx="'+i+'" oninput="setRoomField(this, 10)" /></div>' : '')+
          '<label class="lbl">Motif Kain<button type="button" class="info-btn" data-topic="patternType" onclick="openInfoModal(this)" aria-label="Penjelasan Motif Kain">i</button></label><div class="grid2" style="margin-bottom:10px;">'+
            '<button class="chip '+(curPat==='polos'?'active':'')+'" data-idx="'+i+'" data-val="polos" onclick="onPatternClick(this)">Polos</button>'+
            '<button class="chip '+(curPat==='bermotif'?'active':'')+'" data-idx="'+i+'" data-val="bermotif" onclick="onPatternClick(this)">Bermotif</button>'+
          '</div>'+
          (curPat==='bermotif' ? '<div class="motif-box">'+
            '<label class="lbl">Jenis Sambungan<button type="button" class="info-btn" data-topic="patternMatch" onclick="openInfoModal(this)" aria-label="Penjelasan Jenis Sambungan">i</button></label><div class="grid3" style="margin-bottom:10px;">'+matchBtns+'</div>'+
            '<label class="lbl">Pattern Repeat (cm)<button type="button" class="info-btn" data-topic="patternRepeat" onclick="openInfoModal(this)" aria-label="Penjelasan Pattern Repeat">i</button></label><input class="num" type="text" inputmode="decimal" value="'+esc(r.patternRepeatCm||'')+'" placeholder="Contoh: 64" data-idx="'+i+'" oninput="setRoomField(this, 12)" />'+
            '<p class="muted" style="margin:6px 0 0;">'+repHint+'</p></div>' : '')+
          '<label class="lbl">Metode Jahit<button type="button" class="info-btn" data-topic="sewing" onclick="openInfoModal(this)" aria-label="Penjelasan Metode Jahit">i</button></label><div class="grid2" style="margin-bottom:10px;">'+
            '<button class="chip '+(r.sewingMethod==='standar'?'active':'')+'" data-idx="'+i+'" data-val="standar" onclick="onMethodClick(this)">Standar (30 cm)</button>'+
            '<button class="chip '+(r.sewingMethod==='hemat'?'active':'')+'" data-idx="'+i+'" data-val="hemat" onclick="onMethodClick(this)">Hemat Kain</button>'+
          '</div>'+
          (r.sewingMethod==='hemat' ? '<div class="grid4" style="margin-bottom:6px;">'+hemt+'</div><p class="muted" style="margin:0 0 10px;">Pemberat bawah memakai kain sisa potongan utama.</p>' : '')+
          '<label class="lbl">Model Kepala / Jahitan<button type="button" class="info-btn" data-topic="headingStyle" onclick="openInfoModal(this)" aria-label="Penjelasan Model Kepala">i</button></label><div class="grid4" style="margin-bottom:10px;">'+
            ['smokering','plisket','s-fold','hook'].map(function(h){ var lbl=h==='smokering'?'Smokering':(h==='plisket'?'Plisket':(h==='s-fold'?'S-Fold':'Hook')); return '<button class="chip '+((r.headingStyle||'smokering')===h?'active':'')+'" data-idx="'+i+'" data-val="'+h+'" onclick="onHeadingClick(this)">'+lbl+'</button>'; }).join('')+
          '</div>'+
          '<label class="lbl">Tipe Bukaan<button type="button" class="info-btn" data-topic="openingType" onclick="openInfoModal(this)" aria-label="Penjelasan Tipe Bukaan">i</button></label><div class="grid3" style="margin-bottom:10px;">'+
            '<button class="chip '+((r.openingType||'center')==='center'?'active':'')+'" data-idx="'+i+'" data-val="center" onclick="onOpeningClick(this)">Belah Tengah</button>'+
            '<button class="chip '+(r.openingType==='one-way-left'?'active':'')+'" data-idx="'+i+'" data-val="one-way-left" onclick="onOpeningClick(this)">Tarik Kiri</button>'+
            '<button class="chip '+(r.openingType==='one-way-right'?'active':'')+'" data-idx="'+i+'" data-val="one-way-right" onclick="onOpeningClick(this)">Tarik Kanan</button>'+
          '</div>'+
          '<label class="lbl">Tipe Pasang Rel<button type="button" class="info-btn" data-topic="mountingType" onclick="openInfoModal(this)" aria-label="Penjelasan Tipe Pasang">i</button></label><div class="grid3" style="margin-bottom:10px;">'+
            '<button class="chip '+(r.mountingType==='inside'?'active':'')+'" data-idx="'+i+'" data-val="inside" onclick="onMountingClick(this)">Dalam Kusen</button>'+
            '<button class="chip '+((r.mountingType||'outside')==='outside'?'active':'')+'" data-idx="'+i+'" data-val="outside" onclick="onMountingClick(this)">Luar Kusen</button>'+
            '<button class="chip '+(r.mountingType==='ceiling'?'active':'')+'" data-idx="'+i+'" data-val="ceiling" onclick="onMountingClick(this)">Plafon / Box</button>'+
          '</div>'+
          '<div style="margin-bottom:10px;"><label class="lbl">Kode / Warna Kain Gorden (opsional)</label><input type="text" value="'+esc(r.fabricCode||'')+'" placeholder="Contoh: Blackout BL-04 Grey" data-idx="'+i+'" oninput="setRoomField(this, 13)" /></div>'+
          '<div style="margin-bottom:10px;"><label class="lbl">Harga Kain Gorden / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaGordenPerMeter||'')+'" placeholder="'+pricing.gordenPerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 5)" /></div>'+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeVitrase?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 0)" />Vitrase Lapis Dalam (L '+res.vW+' cm · <span id="fv-lbl-'+i+'">'+fmtF(res.fV)+'</span>×)</span><span id="v-amt-'+i+'" class="num muted">'+(res.incV&&res.g.valid?fmtRp(res.bV*res.Q):'')+'</span></label>'+
          (r.includeVitrase ? '<div style="padding:0 8px 10px 34px;"><label class="lbl">Lebar Kain Vitrase (cm)</label><div class="grid5" style="margin-bottom:8px;">'+
            [280,240,200,140,'custom'].map(function(vw){ var curVW=r.vitraseWidthOption===undefined?280:r.vitraseWidthOption; var lbl=vw==='custom'?'Custom':String(vw); return '<button class="chip '+(curVW===vw?'active':'')+'" style="min-height:38px;font-size:11px;" data-idx="'+i+'" data-val="'+lbl.toLowerCase()+'" onclick="onVitWidthClick(this)">'+lbl+'</button>'; }).join('')+
          '</div>'+
          ((r.vitraseWidthOption==='custom') ? '<input class="num" style="margin-bottom:8px;" type="text" inputmode="decimal" value="'+esc(r.vitraseCustomWidthCm||'')+'" placeholder="Lebar vitrase custom (cm)" data-idx="'+i+'" oninput="setRoomField(this, 14)" />' : '')+
          '<div style="margin-bottom:8px;"><label class="lbl">Kode / Warna Vitrase (opsional)</label><input type="text" value="'+esc(r.vitraseCode||'')+'" placeholder="Contoh: Sheer VT-01 Putih" data-idx="'+i+'" oninput="setRoomField(this, 15)" /></div>'+
          '<div class="grid2"><div><label class="lbl">Harga Vitrase / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaVitrasePerMeter||'')+'" placeholder="'+pricing.vitrasePerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 6)" /></div><div><label class="lbl">Fullness Vitrase (×)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.vitraseFullness||'')+'" placeholder="2,0" data-idx="'+i+'" oninput="setRoomField(this, 11)" /></div></div></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeRel?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 1)" />Rel / Tiang Gorden (+20 cm)</span><span id="r-amt-'+i+'" class="num muted">'+(res.incR&&res.L>0?fmtRp(res.bR*res.Q):'')+'</span></label>'+
          (r.includeRel ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Harga Rel / Tiang / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaRelPerMeter||'')+'" placeholder="'+pricing.relPerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 7)" /></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeTassel?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 2)" />Tassel &amp; Hook ('+(res.isOneWay?'1 pcs/unit':'1 psg/unit')+')</span><span id="t-amt-'+i+'" class="num muted">'+(res.incT?fmtRp(res.bT*res.Q):'')+'</span></label>'+
          (r.includeTassel ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Harga Tassel &amp; Hook / pasang (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaTasselPerPasang||'')+'" placeholder="'+pricing.tasselPerPasang+'" data-idx="'+i+'" oninput="setRoomField(this, 8)" /></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includePemasangan?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 3)" />Biaya Pemasangan (per unit)</span><span id="p-amt-'+i+'" class="num muted">'+(res.incP&&res.bP>0?fmtRp(res.bP*res.Q):'')+'</span></label>'+
          (r.includePemasangan ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Nominal Pemasangan / unit (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.biayaPemasanganPerUnit||'')+'" placeholder="100000" data-idx="'+i+'" oninput="setRoomField(this, 9)" /></div>' : '')+
          '<div style="margin-top:10px;padding-top:10px;border-top:1px solid #EEF1EE;">'+
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span class="lbl" style="margin:0;">Foto Referensi (maks. 3)</span><span class="muted num">'+((r.referencePhotos||[]).length)+'/3</span></div>'+
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">'+
              (r.referencePhotos||[]).map(function(ph, pi){ return '<button type="button" style="width:68px;height:68px;padding:0;border:1px solid #DCE1DD;border-radius:10px;overflow:hidden;background:#FAFBF9;cursor:pointer;" data-idx="'+i+'" data-pi="'+pi+'" onclick="openPhotoModal(this)"><img src="'+ph.dataUrl+'" alt="Foto '+(pi+1)+'" style="width:100%;height:100%;object-fit:cover;" /></button>'; }).join('')+
              (((r.referencePhotos||[]).length < 3) ? '<label style="width:68px;height:68px;border:1px dashed rgba(17,64,44,0.45);border-radius:10px;background:#FAFBF9;color:#11402C;font-size:10px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;text-align:center;">+ Foto<input type="file" accept="image/*" multiple class="hide" data-idx="'+i+'" onchange="onAddPhoto(this)" /></label>' : '')+
            '</div>'+
          '</div>'+
          '<div id="room-out-'+i+'">'+buildRoomSummaryHtml(res)+'</div>'+
          '</div></article>';
      }).join('');
      document.getElementById('project-total-main').textContent = fmtRp(total);
      document.getElementById('bar-total').textContent = fmtRp(total);
      document.getElementById('project-meta-main').textContent = state.rooms.length + ' bidang · ' + totalU + ' unit · Total kain gorden ' + fmtM(totalM) + ' m';
    }

    function buildRoomSummaryHtml(res) {
      if (!res.g.valid) return '<p class="muted" style="margin-top:10px;">Isi lebar &amp; tinggi jadi gorden untuk melihat rincian.</p>';
      var repTag = (res.g.pt === 'bermotif' && res.g.rep > 0) ? (' · ' + res.g.rep + ' rep') : '';
      var wasteNote = (res.g.pt === 'bermotif' && res.g.waste > 0.001)
        ? '<div class="muted" style="color:#7D6124;font-size:11px;padding-bottom:6px;">' + (res.g.forced ? 'Dipotong vertikal agar motif tegak · ' : '') + 'Selisih sambung motif +' + fmtM(res.g.waste) + ' m/unit' + (res.g.pm === 'half-drop' ? ' (termasuk +1 repeat half-drop)' : '') + '</div>'
        : '';
      var tasTxt = res.isOneWay ? (res.Q + ' pcs (satu arah) × ' + fmtRp(Math.round(res.hT/2))) : (res.Q + ' psg × ' + fmtRp(res.hT));
      return '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line);">'+
        '<div class="row"><span>Gorden ('+(res.g.mode==='panel'?res.g.panels+' panel':'utuh')+repTag+' · '+fmtM(res.g.perUnit)+' m/unit · '+fmtRp(res.hG)+'/m)</span><strong class="num">'+fmtRp(res.bG*res.Q)+'</strong></div>'+
        wasteNote+
        (res.incV?'<div class="row"><span>Vitrase (L '+res.vW+' · '+fmtM(res.v.perUnit)+' m/unit · '+fmtRp(res.hV)+'/m)</span><strong class="num">'+fmtRp(res.bV*res.Q)+'</strong></div>':'')+
        (res.incR?'<div class="row"><span>Rel / Tiang ('+fmtM(res.relM)+' m/unit · '+fmtRp(res.hR)+'/m)</span><strong class="num">'+fmtRp(res.bR*res.Q)+'</strong></div>':'')+
        (res.incT?'<div class="row"><span>Tassel &amp; Hook ('+tasTxt+')</span><strong class="num">'+fmtRp(res.bT*res.Q)+'</strong></div>':'')+
        (res.incP&&res.bP>0?'<div class="row"><span>Biaya Pemasangan ('+res.Q+' unit × '+fmtRp(res.bP)+')</span><strong class="num">'+fmtRp(res.bP*res.Q)+'</strong></div>':'')+
        '<div class="row" style="padding-top:10px;"><strong>Subtotal '+esc(res.name)+'</strong><strong class="num" style="font-size:16px;color:var(--green);">'+fmtRp(res.sub)+'</strong></div></div>';
    }

    function updateOutputsOnly() {
      var total = 0, totalM = 0, totalU = 0;
      state.rooms.forEach(function(r, i) {
        var res = calcRoom(r, i);
        total += res.sub; totalU += res.Q; if (res.g.valid) totalM += res.g.total;
        var out = document.getElementById('room-out-' + i);
        if (out) out.innerHTML = buildRoomSummaryHtml(res);
        var va = document.getElementById('v-amt-' + i);
        if (va) va.textContent = (res.incV && res.g.valid) ? fmtRp(res.bV * res.Q) : '';
        var ra = document.getElementById('r-amt-' + i);
        if (ra) ra.textContent = (res.incR && res.L > 0) ? fmtRp(res.bR * res.Q) : '';
        var ta = document.getElementById('t-amt-' + i);
        if (ta) ta.textContent = res.incT ? fmtRp(res.bT * res.Q) : '';
        var pa = document.getElementById('p-amt-' + i);
        if (pa) pa.textContent = (res.incP && res.bP > 0) ? fmtRp(res.bP * res.Q) : '';
        var fl = document.getElementById('f-lbl-' + i);
        if (fl) fl.textContent = fmtF(res.fG);
        var fvl = document.getElementById('fv-lbl-' + i);
        if (fvl) fvl.textContent = fmtF(res.fV);
      });
      document.getElementById('project-total-main').textContent = fmtRp(total);
      document.getElementById('bar-total').textContent = fmtRp(total);
      document.getElementById('project-meta-main').textContent = state.rooms.length + ' bidang · ' + totalU + ' unit · Total kain gorden ' + fmtM(totalM) + ' m';
    }

    function onWidthClick(el) {
      var i = Number(el.dataset.idx);
      var v = el.dataset.val;
      state.rooms[i].fabricWidthOption = v === 'custom' ? 'custom' : Number(v);
      persistDraft(); renderRooms();
    }
    function onFullnessClick(el) {
      var i = Number(el.dataset.idx);
      var v = el.dataset.val;
      state.rooms[i].fullnessOption = v === 'custom' ? 'custom' : Number(v);
      persistDraft(); renderRooms();
    }
    function onHematClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].hematAllowance = Number(el.dataset.val);
      persistDraft(); renderRooms();
    }
    function onMethodClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].sewingMethod = el.dataset.val;
      persistDraft(); renderRooms();
    }
    function onPatternClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].patternType = el.dataset.val;
      persistDraft(); renderRooms();
    }
    function onMatchClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].patternMatch = el.dataset.val;
      persistDraft(); renderRooms();
    }
    function onHeadingClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].headingStyle = el.dataset.val;
      persistDraft(); renderRooms();
    }
    function onOpeningClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].openingType = el.dataset.val;
      persistDraft(); renderRooms();
    }
    function onMountingClick(el) {
      var i = Number(el.dataset.idx);
      state.rooms[i].mountingType = el.dataset.val;
      persistDraft(); renderRooms();
    }
    var _activePhoto = null;
    function onAddPhoto(input) {
      var i = Number(input.dataset.idx);
      var files = input.files ? Array.prototype.slice.call(input.files) : [];
      input.value = '';
      if (!files.length) return;
      if (!Array.isArray(state.rooms[i].referencePhotos)) state.rooms[i].referencePhotos = [];
      var rem = 3 - state.rooms[i].referencePhotos.length;
      if (rem <= 0) { toast('Maksimal 3 foto per bidang.'); return; }
      files.slice(0, rem).forEach(function(file) {
        var rd = new FileReader();
        rd.onload = function() {
          var img = new Image();
          img.onload = function() {
            var w = img.width, h = img.height, maxD = 720;
            if (w > maxD || h > maxD) { if (w >= h) { h = Math.round(h*maxD/w); w = maxD; } else { w = Math.round(w*maxD/h); h = maxD; } }
            var c = document.createElement('canvas'); c.width = Math.max(1,w); c.height = Math.max(1,h);
            var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(img,0,0,c.width,c.height);
            state.rooms[i].referencePhotos.push({ id: uid(), dataUrl: c.toDataURL('image/jpeg', 0.62), caption: '', createdAt: new Date().toISOString() });
            persistDraft(); renderRooms();
          };
          img.src = String(rd.result || '');
        };
        rd.readAsDataURL(file);
      });
    }
    function openPhotoModal(el) {
      var ri = Number(el.dataset.idx), pi = Number(el.dataset.pi);
      var ph = (state.rooms[ri].referencePhotos || [])[pi];
      if (!ph) return;
      _activePhoto = { ri: ri, pi: pi };
      document.getElementById('photo-preview-img').src = ph.dataUrl;
      document.getElementById('photo-preview-cap').value = ph.caption || '';
      document.getElementById('photo-modal').classList.remove('hide');
    }
    function updatePhotoCaption(val) {
      if (!_activePhoto) return;
      var ph = (state.rooms[_activePhoto.ri].referencePhotos || [])[_activePhoto.pi];
      if (ph) { ph.caption = val; persistDraft(); }
    }
    function deleteActivePhoto() {
      if (!_activePhoto) return;
      state.rooms[_activePhoto.ri].referencePhotos.splice(_activePhoto.pi, 1);
      persistDraft(); closePhotoModal(); renderRooms(); toast('Foto dihapus.');
    }
    function closePhotoModal() { _activePhoto = null; document.getElementById('photo-modal').classList.add('hide'); }
    function onVitWidthClick(el) {
      var i = Number(el.dataset.idx);
      var v = el.dataset.val;
      state.rooms[i].vitraseWidthOption = v === 'custom' ? 'custom' : Number(v);
      persistDraft(); renderRooms();
    }
    function setRoomField(el, field) {
      var i = Number(el.dataset.idx);
      var keys = ['namaBidang', 'lebarCm', 'tinggiCm', 'jumlahUnit', 'customFabricWidthCm', 'hargaGordenPerMeter', 'hargaVitrasePerMeter', 'hargaRelPerMeter', 'hargaTasselPerPasang', 'biayaPemasanganPerUnit', 'customFullness', 'vitraseFullness', 'patternRepeatCm', 'fabricCode', 'vitraseCustomWidthCm', 'vitraseCode'];
      var k = keys[field];
      state.rooms[i][k] = k === 'jumlahUnit' ? Math.max(1, parseInt(el.value, 10) || 1) : el.value;
      persistDraft(); updateOutputsOnly();
    }
    function setRoomBool(el, field) {
      var i = Number(el.dataset.idx);
      var keys = ['includeVitrase', 'includeRel', 'includeTassel', 'includePemasangan'];
      state.rooms[i][keys[field]] = el.checked;
      persistDraft(); renderRooms();
    }

    function toggleCustomer() {
      custOpen = !custOpen;
      document.getElementById('cust-body').classList.toggle('hide', !custOpen);
      document.getElementById('acc-arrow').textContent = custOpen ? '▲' : '▼';
    }
    function updateCust(k, v) { state.customer[k] = v; persistDraft(); renderCustomer(); }
    function setRoom(i, k, v) {
      state.rooms[i][k] = v;
      persistDraft();
      renderRooms();
    }
    function addRoom() { state.rooms.push(makeRoom()); persistDraft(); renderRooms(); }
    function dupRoom(i) { const c = JSON.parse(JSON.stringify(state.rooms[i])); c.id = uid(); c.namaBidang = c.namaBidang ? c.namaBidang + ' (Salinan)' : ''; state.rooms.splice(i+1,0,c); persistDraft(); renderRooms(); toast('Bidang diduplikat.'); }
    function delRoom(i) { if (state.rooms.length <= 1) return; state.rooms.splice(i,1); persistDraft(); renderRooms(); toast('Bidang dihapus.'); }

    function buildWaText() {
      const c = state.customer;
      let total = 0;
      const lines = ['ESTIMASI GORDEN KAIN CUSTOM','','Harmony Interior','','Estimasi: '+state.estimateNumber,'Customer: '+(c.nama||'-'),'WhatsApp: '+(c.whatsapp||'-'),'Lokasi: '+(c.lokasi||'-'),'Alamat: '+(c.alamat||'-'),'','--------------------------------',''];
      state.rooms.forEach((r,i) => {
        const res = calcRoom(r,i); total += res.sub;
        lines.push(res.name);
        lines.push('Ukuran: '+res.L+' × '+res.T+' cm');
        lines.push('Jumlah: '+res.Q+' unit');
        lines.push('Lebar Kain: '+res.W+' cm');
        lines.push('Model Kepala: '+fmtHeading(res.hStyle));
        lines.push('Bukaan: '+fmtOpening(res.oType));
        lines.push('Tipe Pasang: '+fmtMounting(res.mType));
        if (res.fCode) lines.push('Kode Kain: '+res.fCode);
        lines.push('Metode: '+(res.method==='standar'?'Standar (toleransi 30 cm)':'Hemat Kain (toleransi '+res.A+' cm)'));
        lines.push('Fullness: '+fmtF(res.fG)+'×');
        if (res.g.valid && res.g.pt==='bermotif' && res.g.pr>0) {
          var mLbl = res.g.pm==='straight' ? 'Straight Match (Sejajar)' : (res.g.pm==='half-drop' ? 'Half-Drop Match (Selang-seling)' : 'Railroaded (Horizontal)');
          lines.push('Motif: Bermotif — '+mLbl+', repeat '+res.g.pr+' cm');
        }
        if (res.g.valid && res.g.mode==='panel') {
          var rInfo = res.g.rep>0 ? (' ('+res.g.rep+' repeat · '+res.g.adjH+' cm/panel)') : '';
          lines.push('Jumlah Panel: '+res.g.panels+' panel'+rInfo);
        }
        lines.push('');
        lines.push('• Gorden Kain: '+fmtM(res.g.perUnit)+' mtr/unit (@ '+fmtRp(res.hG)+') = '+fmtRp(res.bG));
        if (res.incV) lines.push('• Vitrase: '+fmtM(res.v.perUnit)+' mtr/unit (@ '+fmtRp(res.hV)+' · L '+res.vW+' cm'+(Math.abs(res.fV-VITRASE_FULLNESS)>1e-6?' · fullness '+fmtF(res.fV)+'×':'')+(res.vCode?' · '+res.vCode:'')+') = '+fmtRp(res.bV));
        if (res.incR) lines.push('• Rel / Tiang: '+fmtM(res.relM)+' mtr/unit (@ '+fmtRp(res.hR)+') = '+fmtRp(res.bR));
        if (res.incT) lines.push('• Tassel & Hook: '+(res.isOneWay?'1 pcs/unit (satu arah)':'1 pasang/unit')+' = '+fmtRp(res.bT));
        if (res.incP && res.bP > 0) lines.push('• Pemasangan: '+fmtRp(res.bP)+'/unit');
        lines.push('');
        lines.push('Subtotal: '+fmtRp(res.sub));
        lines.push('','--------------------------------','');
      });
      lines.push('TOTAL PROYEK: '+fmtRp(total),'','Terima kasih atas kepercayaan Anda.');
      return lines.join('\\n');
    }

    function openWaModal() {
      const msg = buildWaText();
      document.getElementById('wa-preview').textContent = msg;
      const digits = (state.customer.whatsapp||'').replace(/\\D/g,'');
      const phone = digits.startsWith('0') ? '62'+digits.slice(1) : digits;
      document.getElementById('wa-link').href = phone ? 'https://wa.me/'+phone+'?text='+encodeURIComponent(msg) : 'https://wa.me/?text='+encodeURIComponent(msg);
      document.getElementById('wa-modal').classList.remove('hide');
    }
    function closeWaModal() { document.getElementById('wa-modal').classList.add('hide'); }
    function copyWa() { navigator.clipboard.writeText(buildWaText()).then(()=>toast('Pesan disalin.')).catch(()=>toast('Salin manual dari kotak pratinjau.')); }

    const INFO_TOPICS = {
      fullness: {
        t: 'Fullness Gorden (Kerutan)',
        s: 'Rasio lebar kain terhadap lebar bidang jendela',
        p: ['Fullness menentukan kerapatan gelombang lipatan gorden. Standar Harmony Interior adalah 2,5× (contoh: lebar 200 cm → kebutuhan lebar 500 cm).'],
        b: [
          ['2,0× (Ringkas)', 'Lipatan lebih landai, cocok untuk vitrase atau desain minimalis.'],
          ['2,5× (Standar Harmony)', 'Proporsi gelombang rapi untuk sebagian besar gorden kain.'],
          ['3,0× (Penuh / Mewah)', 'Kerutan rapat untuk ruang tamu besar atau hotel.']
        ]
      },
      sewing: {
        t: 'Metode Jahit & Toleransi',
        s: 'Tambahan tinggi kain untuk lipatan atas & bawah',
        p: ['Tinggi potong ditambah toleransi (A) untuk lipatan kepala atas dan kelim pemberat bawah.'],
        b: [
          ['Standar · 30 cm', 'Toleransi tetap 30 cm untuk lipatan bawah lebar & cadangan lantai.'],
          ['Hemat Kain (10–25 cm)', 'Pemberat bawah memakai sisa potongan utama tanpa menambah meter kain.']
        ]
      },
      patternType: {
        t: 'Motif Kain',
        s: 'Perbedaan hitung kain polos dan bermotif',
        p: ['Pada kain bermotif, motif tidak boleh terpotong di sambungan panel maupun tepi atas/bawah sehingga panjang potong dibulatkan ke kelipatan repeat.'],
        b: [
          ['Polos', 'Perhitungan standar tanpa pembulatan repeat motif.'],
          ['Bermotif', 'Wajib memilih jenis sambungan & mengisi Pattern Repeat (cm).']
        ]
      },
      patternMatch: {
        t: 'Jenis Sambungan Motif',
        s: 'Cara motif bertemu antar panel bersebelahan',
        p: ['Cek label sampel kain (Straight, Half-Drop, atau Railroaded) untuk menghindari kekurangan bahan saat produksi.'],
        svg: '<div class="info-bullet" style="text-align:center;"><svg viewBox="0 0 264 62" style="width:100%;height:auto;" role="img" aria-label="Perbandingan Straight, Half-Drop, dan Railroaded"><rect x="2" y="2" width="36" height="44" fill="#eef3ef" stroke="#11402C"/><rect x="40" y="2" width="36" height="44" fill="#eef3ef" stroke="#11402C"/><line x1="0" y1="16" x2="78" y2="16" stroke="#B89242" stroke-dasharray="2 2"/><polygon points="20,10 26,16 20,22 14,16" fill="#11402C"/><polygon points="58,10 64,16 58,22 52,16" fill="#11402C"/><polygon points="20,28 26,34 20,40 14,34" fill="#11402C"/><polygon points="58,28 64,34 58,40 52,34" fill="#11402C"/><text x="39" y="57" text-anchor="middle" font-size="9" fill="#11402C" font-weight="700">Straight</text><rect x="94" y="2" width="36" height="44" fill="#eef3ef" stroke="#11402C"/><rect x="132" y="2" width="36" height="44" fill="#eef3ef" stroke="#11402C"/><line x1="112" y1="16" x2="150" y2="25" stroke="#B89242" stroke-dasharray="2 2"/><polygon points="112,10 118,16 112,22 106,16" fill="#11402C"/><polygon points="150,19 156,25 150,31 144,25" fill="#B89242"/><polygon points="112,28 118,34 112,40 106,34" fill="#11402C"/><text x="131" y="57" text-anchor="middle" font-size="9" fill="#11402C" font-weight="700">Half-Drop</text><rect x="186" y="6" width="76" height="36" fill="#eef3ef" stroke="#11402C"/><polygon points="202,18 208,24 202,30 196,24" fill="#11402C"/><polygon points="224,18 230,24 224,30 218,24" fill="#11402C"/><polygon points="246,18 252,24 246,30 240,24" fill="#11402C"/><text x="224" y="57" text-anchor="middle" font-size="9" fill="#11402C" font-weight="700">Railroaded</text></svg></div>',
        b: [
          ['Straight Match (Sejajar)', 'Motif kiri-kanan sejajar lurus. Dipotong vertikal (panel) dengan pembulatan ke repeat vertikal.'],
          ['Half-Drop (Selang-seling)', 'Motif bergeser setengah repeat. Sistem menambah +1 repeat penuh per panel untuk keamanan pemesanan.'],
          ['Railroaded (Horizontal)', 'Motif memanjang menyamping. Jika T+A < lebar kain, tetap utuh horizontal dan dibulatkan ke repeat horizontal.']
        ],
        ex: 'Contoh T=220, A=25, Repeat=64 cm: Straight = 4 repeat (256 cm/panel). Half-Drop aman = 5 repeat (320 cm/panel).'
      },
      patternRepeat: {
        t: 'Pattern Repeat (cm)',
        s: 'Jarak pengulangan satu siklus motif',
        p: ['Angka ini tertulis di hangtag/katalog kain. Jika tidak ada, ukur dengan meteran dari satu titik motif ke titik motif identik berikutnya.'],
        b: [
          ['Straight & Half-Drop', 'Masukkan repeat vertikal (R_V) dari atas ke bawah gorden.'],
          ['Railroaded', 'Masukkan repeat horizontal (R_H) menyamping mengikuti lebar gorden.']
        ],
        ex: 'Contoh T+A = 245 cm, Repeat = 64 cm → ceil(245 ÷ 64) = 4 repeat → 256 cm/panel.'
      },
      headingStyle: {
        t: 'Model Kepala / Jahitan',
        s: 'Jenis lipatan atas gorden & kesesuaian rel',
        p: ['Model kepala gorden memengaruhi tampilan lipatan dan jenis rel/tiang yang dipakai.'],
        b: [
          ['Smokering (Eyelet)', 'Ring lubang untuk rel pipa bundar.'],
          ['Lipit / Plisket', 'Lipatan cubit dengan kawat S/hook, cocok untuk rel kotak/box plafon.'],
          ['S-Fold (Ripple Fold)', 'Gelombang simetris S modern dengan rel & pita khusus.'],
          ['Cantol / Hook', 'Pita polos ekonomis untuk vitrase atau anggaran ringkas.']
        ]
      },
      openingType: {
        t: 'Tipe Bukaan & Tassel',
        s: 'Arah tarik gorden & jumlah pengikat',
        p: ['Membantu pembagian panel dan otomatis menyesuaikan hitungan Tassel & Hook.'],
        b: [
          ['Belah Tengah', 'Membuka ke kiri & kanan. Tassel dihitung 1 pasang (2 pcs)/unit.'],
          ['Satu Arah (Kiri / Kanan)', 'Ditarik ke satu sisi. Tassel dihitung 1 pcs (½ pasang)/unit.']
        ]
      },
      mountingType: {
        t: 'Tipe Pasang Rel',
        s: 'Posisi dudukan rel terhadap kusen atau plafon',
        p: ['Membantu tim pemasangan menyiapkan bracket dan memeriksa ruang untuk double rail.'],
        b: [
          ['Dalam Kusen (Inside)', 'Dipasang di dalam rongga kusen; cek kedalaman ±10–12 cm untuk double rail.'],
          ['Luar Kusen (Outside)', 'Menempel dinding di atas/luar kusen (paling umum).'],
          ['Plafon / Box Gorden', 'Menempel plafon atau tersembunyi di dalam drop ceiling / box gorden.']
        ]
      }
    };
    function exportBackup() {
      var payload = { app: 'Harmony Curtain Measure', version: '${APP_INFO.version}', exportedAt: new Date().toISOString(), pricing: pricing, history: loadJSON(STORAGE.HIST, []), draft: state };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'Harmony-Curtain-Backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
      toast('Backup JSON diunduh.');
    }
    function importBackup(input) {
      var f = input.files && input.files[0]; input.value = '';
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function() {
        try {
          var obj = JSON.parse(String(reader.result || ''));
          if (!obj || typeof obj !== 'object') throw new Error('invalid');
          if (obj.pricing && typeof obj.pricing === 'object') {
            ['gordenPerMeter','vitrasePerMeter','relPerMeter','tasselPerPasang'].forEach(function(k){
              var n = Number(obj.pricing[k]);
              if (isFinite(n) && n >= 0) pricing[k] = Math.round(n);
            });
            saveJSON(STORAGE.PRICE, pricing);
          }
          var added = 0;
          if (Array.isArray(obj.history)) {
            var cur = loadJSON(STORAGE.HIST, []);
            var map = {};
            cur.forEach(function(x){ if (x && x.id) map[x.id] = x; });
            obj.history.forEach(function(x){ if (x && x.id && Array.isArray(x.rooms)) { if (!map[x.id]) added++; map[x.id] = x; } });
            var merged = Object.keys(map).map(function(k){ return map[k]; }).sort(function(a,b){ return (Date.parse(b.updatedAt||b.createdAt||'')||0) - (Date.parse(a.updatedAt||a.createdAt||'')||0); }).slice(0, MAX_HIST);
            saveJSON(STORAGE.HIST, merged);
          }
          renderSettings(); renderRooms();
          toast('Backup dipulihkan (' + added + ' proyek baru).');
        } catch {
          toast('File backup JSON tidak valid.');
        }
      };
      reader.readAsText(f);
    }
    function openInfoModal(el) {
      var d = INFO_TOPICS[el.dataset.topic];
      if (!d) return;
      document.getElementById('info-title').textContent = d.t;
      document.getElementById('info-sub').textContent = d.s;
      var html = d.p.map(function(x){ return '<p style="margin:0 0 8px;">'+esc(x)+'</p>'; }).join('');
      if (d.svg) html += d.svg;
      if (d.b) html += d.b.map(function(it){ return '<div class="info-bullet"><strong style="color:var(--green);">'+esc(it[0])+'</strong><div class="muted" style="margin-top:2px;">'+esc(it[1])+'</div></div>'; }).join('');
      if (d.ex) html += '<div class="info-ex"><strong>Contoh:</strong> '+esc(d.ex)+'</div>';
      document.getElementById('info-body').innerHTML = html;
      document.getElementById('info-modal').classList.remove('hide');
    }
    function closeInfoModal() { document.getElementById('info-modal').classList.add('hide'); }

    function saveCurrentProject() {
      let total=0, totalU=0, totalM=0;
      state.rooms.forEach((r,i) => { const res=calcRoom(r,i); total+=res.sub; totalU+=res.Q; if(res.g.valid) totalM+=res.g.total; });
      const snap = { ...JSON.parse(JSON.stringify(state)), updatedAt: new Date().toISOString(), totalProyek: total, totalBidang: state.rooms.length, totalUnit: totalU, totalMeterGorden: totalM };
      const hist = loadJSON(STORAGE.HIST, []).filter(x => x.id !== snap.id);
      hist.unshift(snap);
      saveJSON(STORAGE.HIST, hist.slice(0, MAX_HIST));
      toast('Estimasi ' + state.estimateNumber + ' tersimpan.');
    }

    function newProject() { state = createProject(); persistDraft(); renderCustomer(); renderRooms(); toast('Proyek baru siap diisi.'); }

    function renderHistory() {
      const hist = loadJSON(STORAGE.HIST, []);
      document.getElementById('hist-count').textContent = hist.length + ' / ' + MAX_HIST;
      const box = document.getElementById('history-list');
      if (!hist.length) { box.innerHTML = '<p class="muted" style="text-align:center;">Belum ada estimasi tersimpan.</p>'; return; }
      box.innerHTML = hist.map((p, i) =>
        '<div style="padding:12px 0;border-bottom:1px solid #EEF1EE;">'+
        '<div style="display:flex;justify-content:space-between;gap:8px;"><strong>'+esc(p.customer.nama||'Tanpa Nama')+'</strong><strong class="num" style="color:var(--green);">'+fmtRp(p.totalProyek)+'</strong></div>'+
        '<div class="muted" style="margin:4px 0 8px;">'+esc(p.estimateNumber)+' · '+fmtD(p.updatedAt||p.createdAt)+' · '+p.totalBidang+' bidang</div>'+
        '<div style="display:flex;gap:8px;"><button class="btn btn-ghost" onclick="openHist('+i+')">Buka / Edit</button><button class="btn btn-danger" onclick="delHist('+i+')">Hapus</button></div></div>'
      ).join('');
    }
    function openHist(i) { const hist=loadJSON(STORAGE.HIST,[]); if(!hist[i])return; state=JSON.parse(JSON.stringify(hist[i])); persistDraft(); renderCustomer(); renderRooms(); switchTab('measure'); toast('Estimasi dibuka.'); }
    function delHist(i) { const hist=loadJSON(STORAGE.HIST,[]); hist.splice(i,1); saveJSON(STORAGE.HIST,hist); renderHistory(); toast('Estimasi dihapus.'); }

    function renderSettings() {
      document.getElementById('p-gorden').value = pricing.gordenPerMeter;
      document.getElementById('p-vitrase').value = pricing.vitrasePerMeter;
      document.getElementById('p-rel').value = pricing.relPerMeter;
      document.getElementById('p-tassel').value = pricing.tasselPerPasang;
    }
    function updatePrice(k, v) { pricing[k] = Math.max(0, Number(v)||0); saveJSON(STORAGE.PRICE, pricing); renderRooms(); }
    function resetPricing() { pricing = { ...DEF_PRICING }; saveJSON(STORAGE.PRICE, pricing); renderSettings(); renderRooms(); toast('Harga dikembalikan ke standar.'); }

    function switchTab(t) {
      ['measure','history','settings'].forEach(id => {
        document.getElementById('view-'+id).classList.toggle('hide', id !== t);
        document.getElementById('tab-'+id).classList.toggle('active', id === t);
      });
      if (t === 'history') renderHistory();
      if (t === 'settings') renderSettings();
    }

    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', function(e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      var banner = document.getElementById('install-banner');
      if (banner) banner.classList.remove('hide');
    });
    window.addEventListener('appinstalled', function() {
      deferredInstallPrompt = null;
      var banner = document.getElementById('install-banner');
      if (banner) banner.classList.add('hide');
      toast('Aplikasi berhasil dipasang.');
    });
    function installApp() {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function(choice) {
        if (choice && choice.outcome === 'accepted') {
          var banner = document.getElementById('install-banner');
          if (banner) banner.classList.add('hide');
        }
        deferredInstallPrompt = null;
      });
    }

    if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{})); }
    renderCustomer();
    renderRooms();
  </script>
</body>
</html>`;
}

function buildStandaloneSw(): string {
  return `const CACHE_NAME = 'harmony-curtain-measure-standalone-v1.2.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) =>
      cached ||
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    )
  );
});
`;
}

export async function downloadPwaZipPackage(pricing: PricingConfig = DEFAULT_PRICING): Promise<void> {
  const zip = new JSZip();

  zip.file('index.html', buildStandaloneIndexHtml(pricing));
  zip.file('sw.js', buildStandaloneSw());
  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        id: './',
        name: APP_INFO.name,
        short_name: APP_INFO.shortName,
        description:
          'Aplikasi internal Harmony Interior untuk pengukuran bidang jendela, perhitungan kebutuhan kain, dan estimasi biaya gorden kain custom.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#11402C',
        background_color: '#11402C',
        lang: 'id',
        icons: [
          { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: './icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      null,
      2
    )
  );

  zip.file(
    'PANDUAN-INSTALASI.txt',
    `HARMONY CURTAIN MEASURE — ${APP_INFO.version}
${APP_INFO.brand}

ISI PAKET PWA:
- index.html             (Aplikasi lengkap HTML/CSS/JavaScript murni, tanpa backend/API)
- manifest.json          (Konfigurasi instalasi PWA Android & desktop)
- sw.js                  (Service Worker untuk caching dan mode offline)
- icon-192.png           (Ikon aplikasi 192x192 px)
- icon-512.png           (Ikon aplikasi 512x512 px)
- icon-maskable-512.png  (Ikon maskable Android 512x512 px)
- apple-touch-icon.png   (Ikon iOS Safari 180x180 px)

CARA PASANG:
1. Upload seluruh isi folder ke hosting statis HTTPS (Netlify, Vercel, GitHub Pages, atau server internal).
2. Buka alamat HTTPS aplikasi menggunakan Chrome di Android.
3. Pilih menu browser -> "Install aplikasi" atau "Tambahkan ke layar utama".
4. Setelah dibuka sekali saat online, seluruh fitur pengukuran dapat berjalan offline.
`
  );

  const iconFiles = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
  await Promise.all(
    iconFiles.map(async (file) => {
      const response = await fetch(`/${file}`);
      if (response.ok) {
        const blob = await response.blob();
        zip.file(file, blob);
      }
    })
  );

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Harmony-Curtain-Measure-PWA-${APP_INFO.version}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
