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
      return { id: uid(), namaBidang: '', lebarCm: '', tinggiCm: '', jumlahUnit: 1, fabricWidthOption: 280, customFabricWidthCm: '', fullnessOption: 2.5, customFullness: '', vitraseFullness: '', sewingMethod: 'standar', hematAllowance: 15, includeVitrase: false, includeRel: false, includeTassel: false, hargaGordenPerMeter: '', hargaVitrasePerMeter: '', hargaRelPerMeter: '', hargaTasselPerPasang: '', includePemasangan: false, biayaPemasanganPerUnit: '' };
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

    function calcFabric(L, T, W, A, F, Q) {
      const needW = L * F, cutH = T + A;
      if (L <= 0 || T <= 0 || W <= 0) return { valid:false, mode:'utuh', panels:0, perUnit:0, total:0, needW, cutH };
      if (cutH < W) {
        const perUnit = needW / 100;
        return { valid:true, mode:'utuh', panels:1, perUnit, total:perUnit*Q, needW, cutH };
      }
      const panels = Math.ceil(needW / W);
      const perUnit = panels * (cutH / 100);
      return { valid:true, mode:'panel', panels, perUnit, total:perUnit*Q, needW, cutH };
    }

    function calcRoom(r, idx) {
      const name = (r.namaBidang||'').trim() || ('Bidang ' + (idx+1));
      const L = pNum(r.lebarCm), T = pNum(r.tinggiCm), Q = Math.max(1, parseInt(r.jumlahUnit,10)||1);
      const W = r.fabricWidthOption === 'custom' ? pNum(r.customFabricWidthCm) : Number(r.fabricWidthOption);
      const A = r.sewingMethod === 'standar' ? ${STANDARD_ALLOWANCE} : Number(r.hematAllowance);
      const fG = r.fullnessOption === 'custom' ? (pNum(r.customFullness) || FULLNESS) : (Number(r.fullnessOption) > 0 ? Number(r.fullnessOption) : FULLNESS);
      const fV = pNum(r.vitraseFullness) || VITRASE_FULLNESS;
      const g = calcFabric(L, T, W, A, fG, Q);
      const v = calcFabric(L, T, W, A, fV, Q);
      const hG = pRp(r.hargaGordenPerMeter, pricing.gordenPerMeter);
      const hV = pRp(r.hargaVitrasePerMeter, pricing.vitrasePerMeter);
      const hR = pRp(r.hargaRelPerMeter, pricing.relPerMeter);
      const hT = pRp(r.hargaTasselPerPasang, pricing.tasselPerPasang);
      const incP = Boolean(r.includePemasangan);
      const bP = incP ? pRp(r.biayaPemasanganPerUnit, 0) : 0;
      const bG = g.valid ? g.perUnit * hG : 0;
      const bV = (g.valid && r.includeVitrase) ? v.perUnit * hV : 0;
      const relM = L > 0 ? (L + ${RAIL_EXTRA_CM}) / 100 : 0;
      const bR = (L > 0 && r.includeRel) ? relM * hR : 0;
      const bT = r.includeTassel ? hT : 0;
      const subU = bG + bV + bR + bT + bP;
      return { name, L, T, Q, W, A, fG, fV, g, v, hG, hV, hR, hT, bG, bV, relM, bR, bT, incP, bP, subU, sub: subU*Q, method: r.sewingMethod, incV: r.includeVitrase, incR: r.includeRel, incT: r.includeTassel };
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
          '<label class="lbl">Fullness Gorden (Standar 2,5×) · Aktif <span id="f-lbl-'+i+'">'+fmtF(res.fG)+'</span>×</label><div class="grid4" style="margin-bottom:10px;">'+fOpts+'</div>'+
          (r.fullnessOption==='custom' ? '<div style="margin-bottom:10px;"><label class="lbl">Rasio Fullness Custom (contoh: 1,8 atau 2,8)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.customFullness||'')+'" placeholder="2,5" data-idx="'+i+'" oninput="setRoomField(this, 10)" /></div>' : '')+
          '<label class="lbl">Metode Jahit</label><div class="grid2" style="margin-bottom:10px;">'+
            '<button class="chip '+(r.sewingMethod==='standar'?'active':'')+'" data-idx="'+i+'" data-val="standar" onclick="onMethodClick(this)">Standar (30 cm)</button>'+
            '<button class="chip '+(r.sewingMethod==='hemat'?'active':'')+'" data-idx="'+i+'" data-val="hemat" onclick="onMethodClick(this)">Hemat Kain</button>'+
          '</div>'+
          (r.sewingMethod==='hemat' ? '<div class="grid4" style="margin-bottom:6px;">'+hemt+'</div><p class="muted" style="margin:0 0 10px;">Pemberat bawah memakai kain sisa potongan utama.</p>' : '')+
          '<div style="margin-bottom:10px;"><label class="lbl">Harga Kain Gorden / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaGordenPerMeter||'')+'" placeholder="'+pricing.gordenPerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 5)" /></div>'+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeVitrase?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 0)" />Vitrase Lapis Dalam (<span id="fv-lbl-'+i+'">'+fmtF(res.fV)+'</span>×)</span><span id="v-amt-'+i+'" class="num muted">'+(res.incV&&res.g.valid?fmtRp(res.bV*res.Q):'')+'</span></label>'+
          (r.includeVitrase ? '<div class="grid2" style="padding:0 8px 8px 34px;"><div><label class="lbl">Harga Vitrase / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaVitrasePerMeter||'')+'" placeholder="'+pricing.vitrasePerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 6)" /></div><div><label class="lbl">Fullness Vitrase (×)</label><input class="num" type="text" inputmode="decimal" value="'+esc(r.vitraseFullness||'')+'" placeholder="2,0" data-idx="'+i+'" oninput="setRoomField(this, 11)" /></div></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeRel?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 1)" />Rel / Tiang Gorden (+20 cm)</span><span id="r-amt-'+i+'" class="num muted">'+(res.incR&&res.L>0?fmtRp(res.bR*res.Q):'')+'</span></label>'+
          (r.includeRel ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Harga Rel / Tiang / meter (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaRelPerMeter||'')+'" placeholder="'+pricing.relPerMeter+'" data-idx="'+i+'" oninput="setRoomField(this, 7)" /></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includeTassel?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 2)" />Tassel &amp; Hook</span><span id="t-amt-'+i+'" class="num muted">'+(res.incT?fmtRp(res.bT*res.Q):'')+'</span></label>'+
          (r.includeTassel ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Harga Tassel &amp; Hook / pasang (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.hargaTasselPerPasang||'')+'" placeholder="'+pricing.tasselPerPasang+'" data-idx="'+i+'" oninput="setRoomField(this, 8)" /></div>' : '')+
          '<label class="chk-row"><span><input type="checkbox" '+(r.includePemasangan?'checked':'')+' data-idx="'+i+'" onchange="setRoomBool(this, 3)" />Biaya Pemasangan (per unit)</span><span id="p-amt-'+i+'" class="num muted">'+(res.incP&&res.bP>0?fmtRp(res.bP*res.Q):'')+'</span></label>'+
          (r.includePemasangan ? '<div style="padding:0 8px 8px 34px;"><label class="lbl">Nominal Pemasangan / unit (Rp)</label><input class="num" type="number" inputmode="numeric" value="'+esc(r.biayaPemasanganPerUnit||'')+'" placeholder="100000" data-idx="'+i+'" oninput="setRoomField(this, 9)" /></div>' : '')+
          '<div id="room-out-'+i+'">'+buildRoomSummaryHtml(res)+'</div>'+
          '</div></article>';
      }).join('');
      document.getElementById('project-total-main').textContent = fmtRp(total);
      document.getElementById('bar-total').textContent = fmtRp(total);
      document.getElementById('project-meta-main').textContent = state.rooms.length + ' bidang · ' + totalU + ' unit · Total kain gorden ' + fmtM(totalM) + ' m';
    }

    function buildRoomSummaryHtml(res) {
      if (!res.g.valid) return '<p class="muted" style="margin-top:10px;">Isi lebar &amp; tinggi jadi gorden untuk melihat rincian.</p>';
      return '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line);">'+
        '<div class="row"><span>Gorden ('+(res.g.mode==='panel'?res.g.panels+' panel':'utuh')+' · '+fmtM(res.g.perUnit)+' m/unit · '+fmtRp(res.hG)+'/m)</span><strong class="num">'+fmtRp(res.bG*res.Q)+'</strong></div>'+
        (res.incV?'<div class="row"><span>Vitrase ('+fmtM(res.v.perUnit)+' m/unit · '+fmtRp(res.hV)+'/m)</span><strong class="num">'+fmtRp(res.bV*res.Q)+'</strong></div>':'')+
        (res.incR?'<div class="row"><span>Rel / Tiang ('+fmtM(res.relM)+' m/unit · '+fmtRp(res.hR)+'/m)</span><strong class="num">'+fmtRp(res.bR*res.Q)+'</strong></div>':'')+
        (res.incT?'<div class="row"><span>Tassel &amp; Hook ('+res.Q+' psg × '+fmtRp(res.hT)+')</span><strong class="num">'+fmtRp(res.bT*res.Q)+'</strong></div>':'')+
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
    function setRoomField(el, field) {
      var i = Number(el.dataset.idx);
      var keys = ['namaBidang', 'lebarCm', 'tinggiCm', 'jumlahUnit', 'customFabricWidthCm', 'hargaGordenPerMeter', 'hargaVitrasePerMeter', 'hargaRelPerMeter', 'hargaTasselPerPasang', 'biayaPemasanganPerUnit', 'customFullness', 'vitraseFullness'];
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
        lines.push('Metode: '+(res.method==='standar'?'Standar (toleransi 30 cm)':'Hemat Kain (toleransi '+res.A+' cm)'));
        lines.push('Fullness: '+fmtF(res.fG)+'×');
        if (res.g.valid && res.g.mode==='panel') lines.push('Jumlah Panel: '+res.g.panels+' panel');
        lines.push('');
        lines.push('• Gorden Kain: '+fmtM(res.g.perUnit)+' mtr/unit (@ '+fmtRp(res.hG)+') = '+fmtRp(res.bG));
        if (res.incV) lines.push('• Vitrase: '+fmtM(res.v.perUnit)+' mtr/unit (@ '+fmtRp(res.hV)+(Math.abs(res.fV-VITRASE_FULLNESS)>1e-6?' · fullness '+fmtF(res.fV)+'×':'')+') = '+fmtRp(res.bV));
        if (res.incR) lines.push('• Rel / Tiang: '+fmtM(res.relM)+' mtr/unit (@ '+fmtRp(res.hR)+') = '+fmtRp(res.bR));
        if (res.incT) lines.push('• Tassel & Hook: 1 pasang/unit = '+fmtRp(res.bT));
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
  return `const CACHE_NAME = 'harmony-curtain-measure-standalone-v1.0.0';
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
