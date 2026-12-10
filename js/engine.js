/* =============================================================
 * "Cermin di Antrean" — mesin simulasi inti (murni, tanpa DOM).
 * UMD: bisa di-require() di Node (tes) dan dimuat via <script>
 * di browser (menempel di window.BandarEngine).
 * Semua data FIKTIF — bukan data bursa sungguhan.
 * ============================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BandarEngine = factory();
}(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  // ---------- konstanta ----------
  const TICKS_PER_TURN = 8;            // 8 tick resolusi per aksi terkonfirmasi
  const RP_PER_POINT = 10_000_000;     // Rp10 juta fiktif per poin per unit
  // F-01: skala kas akun ritel. Tanpa ini, kas ritel (Rp140jt–490jt) terlalu kecil
  // terhadap harga 1 unit (referensi*RP_PER_POINT ≈ Rp1 miliar) sehingga kasUnit=0
  // untuk semua akun dan permintaan/DIDUKUNG KAS permanen 0. Dikalikan agar akun
  // mampu 2–8 unit (lihat FIX-1 BUILD-REPORT untuk bukti probe).
  const KAS_RITEL_SKALA = 16;
  const START_CASH = 50_000_000_000;   // Rp50 miliar fiktif
  const INDEX_MIN = 70, INDEX_MAX = 130;
  const TOTAL_TURNS = 12;              // G1..G12 (MVP); Build Awal sampai G8
  const BUILD_AKHIR_TURN = 8;          // batas Build Awal

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round2 = (v) => Math.round(v * 100) / 100;

  // ---------- RNG deterministik ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeRng(seed) {
    if (typeof seed === 'string') {
      let h = 2166136261;
      for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
      seed = h >>> 0;
    }
    return mulberry32((Number(seed) >>> 0) || 1);
  }
  function randomSeed() { return Math.floor(Math.random() * 1e9) >>> 0; }

  // ---------- stocks (presets change crowd interest/trust/capacity) ----------
  const STOCKS = {
    KDOK: { ticker: 'KDOK', nama: 'Frog Consumption', preset: { interest: 0.60, trust: 0.70, capacity: 14 } },
    LMPU: { ticker: 'LMPU', nama: 'Lamp Houseware', preset: { interest: 0.42, trust: 0.40, capacity: 9 } },
    BNTL: { ticker: 'BNTL', nama: 'Bottle Packaging', preset: { interest: 0.50, trust: 0.55, capacity: 12 } },
  };

  // ---------- 7-beat spine ----------
  const BEATS = [
    { id: 1, nama: 'Internship orientation', turns: [1] },
    { id: 2, nama: 'Accumulation window', turns: [2, 3, 4, 5, 6] },
    { id: 3, nama: 'Narrative window', turns: [7, 8, 9, 10] },
    { id: 4, nama: 'Spotlight', turns: [8, 9, 10] },
    { id: 5, nama: 'Distribution window', turns: [9, 10] },
    { id: 6, nama: 'Final liquidity audit', turns: [11] },
    { id: 7, nama: 'Final report', turns: [12] },
  ];

  // ---------- dictionary of 8 detection signals (evidence cards) ----------
  const SIGNALS = [
    { id: 's1', nama: 'Crowded queue, zero trades' },
    { id: 's2', nama: 'Claim without context' },
    { id: 's3', nama: 'Independent correction' },
    { id: 's4', nama: 'Fake attention spike' },
    { id: 's5', nama: 'Momentum without cash' },
    { id: 's6', nama: 'Claim repetition' },
    { id: 's7', nama: 'Sudden new accounts' },
    { id: 's8', nama: 'Hidden selling' },
  ];

  // ---------- story cards (4) ----------
  const STORY_CARDS = [
    { id: 'cerita-rituel', pair: 'produk', versi: 'with-context', judul: 'Product line launch: production data & schedule', impulse: 0.30, perhatian: 25 },
    { id: 'cerita-rituel-tanpa-konteks', pair: 'produk', versi: 'plain', judul: 'Headline with no context: "About to explode!"', impulse: 0.60, perhatian: 45 },
    { id: 'cerita-gerai', pair: 'gerai', versi: 'with-context', judul: 'Store expansion: official locations & capacity', impulse: 0.30, perhatian: 25 },
    { id: 'cerita-gerai-tanpa-konteks', pair: 'gerai', versi: 'plain', judul: 'Headline with no context: "City dominator!"', impulse: 0.60, perhatian: 45 },
  ];

  // ---------- catalog of 6 extra events (paired slots) ----------
  const EXTRA_EVENTS = [
    { id: 'ev-rumor', slot: 2, judul: 'Rights-issue rumor', efek: 'cue', delta: 0.03, desk: 'World cue shifts +0.03/tick this gate.' },
    { id: 'ev-influencer', slot: 3, judul: 'Micro-influencer', efek: 'perhatian', delta: 30, desk: 'Fake attention +30 this gate.' },
    { id: 'ev-dividen', slot: 5, judul: 'Fictional dividend news', efek: 'permintaan', delta: 8, desk: 'Crowd cash-backed buy intent +8 units.' },
    { id: 'ev-laporan', slot: 6, judul: 'Quiet-market report', efek: 'lelah', delta: 0.2, desk: 'Fatigue +0.20 this gate.' },
    { id: 'ev-media', slot: 7, judul: 'Local media spotlight', efek: 'perhatian', delta: 40, desk: 'Fake attention +40 this gate.' },
    { id: 'ev-koreksi', slot: 8, judul: 'Independent correction', efek: 'koreksi', delta: 0, desk: 'Closes one active story claim.' },
  ];

  // ---------- jury cases (locked seeds) ----------
  // F-10: "Jury mode" used to be a locked seed with no content. Now each case carries an
  // explicit agenda/target so the mode is not just a label. (Full judging/scoring stays MVP;
  // what is here: a per-case agenda + a note that mechanics are Free-mode.)
  const JURY_CASES = [
    { id: 'juri-kodok-pesta', judul: 'Jury 1 — Frogs at the Party', seed: 777, stok: 'KDOK', skenario: 'PESTA', agenda: 'Target: read the market when liquidity is deep. Watch whether a crowded queue trades at all, then weigh the cost.' },
    { id: 'juri-lampu-sepi', judul: 'Jury 2 — Lamps in a Quiet Market', seed: 4242, stok: 'LMPU', skenario: 'SEPI', agenda: 'Target: thin effective intent in the distribution window. Test whether you can hold a position while demand is weak.' },
    { id: 'juri-bntl-sorotan', judul: 'Jury 3 — Bottles in the Spotlight', seed: 9001, stok: 'BNTL', skenario: 'PESTA', agenda: 'Target: spotlight vs story cards. Compare the fatigue load of raising fake attention.' },
  ];

  const HEAT_NORMAL = 'NORMAL', HEAT_DISOROT = 'OVERHEATED', HEAT_DITINJAU = 'UNDER REVIEW'; // UNDER REVIEW = MVP

  // ---------- kerumunan: 12 akun ritel, 3 kelompok aturan ----------
  function buatKerumunan(S) {
    const preset = STOCKS[S.stok].preset;
    const akun = [];
    for (let i = 0; i < 12; i++) {
      const kelompok = i < 4 ? 'ritel-awal' : (i < 8 ? 'pemburu-momentum' : 'pemeriksa-klaim');
      akun.push({
        id: 'r' + (i + 1),
        kelompok,
        kas: Math.round((2 + S.rng() * 5) * (preset.capacity / 2) * RP_PER_POINT * KAS_RITEL_SKALA),
        minat: preset.interest * (0.7 + S.rng() * 0.6),
        percaya: preset.trust * (0.7 + S.rng() * 0.6),
        posisi: Math.floor(S.rng() * 3), // 0..2 unit yang sudah dipegang
      });
    }
    return akun;
  }

  // ---------- negara permainan ----------
  function createGame(opts) {
    opts = opts || {};
    const stok = STOCKS[opts.stok] ? opts.stok : 'KDOK';
    const skenario = opts.skenario === 'SEPI' ? 'SEPI' : 'PESTA';
    const mode = opts.mode === 'JURY' ? 'JURY' : 'FREE';
    const seed = opts.seed != null ? opts.seed : randomSeed();
    const ekstra = Array.isArray(opts.ekstra) ? opts.ekstra.slice(0, 2)
      .filter(id => EXTRA_EVENTS.some(e => e.id === id)) : [];

    const S = {
      seed, stok, skenario, mode, ekstra,
      rng: makeRng(seed),
      // F-11: RNG audit terpisah — audit murni informasional, tidak boleh menggeser pasar.
      rngAudit: makeRng(typeof seed === 'number' ? (seed ^ 0xA0D17) : ('audit-' + seed)),
      // keuangan & posisi (rupiah bulat, unit bulat)
      kas: START_CASH,
      unit: 0,
      // indeks & mesin harga
      indeks: 100, anchor: 100, momentum: 0, lelah: 0,
      referensi: 100,          // harga referensi transaksi gerbang saat ini
      riwayat: [],              // observasi resmi per tick
      impuls: [],              // jejak aksi {nilai, umur}
      tekananRilis: 0, rilisSetTick: 0,
      cueDunia: 0,             // cue dunia gerbang ini (-0.03/0/+0.03)
      // siklus
      turn: 1,
      fase: 'pengalaman',      // pengalaman | resolusi | selesai
      resolusi: { tick: 0, selesai: false },
      aksiTertunda: null,
      aksiGerbangIni: null,
      // antrean & derived
      queue: { terlihat: 0, didukungKas: 0, terjadi: 0 },
      baseSemu: 0,
      doronganPerhatian: 0,
      sorotanAktif: false, sorotanDipakai: false,
      kasBergesarGerbang: 0,
      kasBergesarGerbangTerakhir: 0,   // F-05: gerbang selesai terakhir (di-capture sebelum reset)
      // cerita & klaim
      klaim: [], kartuCeritaDipakai: 0, koreksiTerlihat: 0,
      // audit
      auditDipakai: false, rentangAudit: null, auditTurn: null, auditKedaluwarsa: false,
      // combo kanal
      comboKanal: false,
      // suhu pasar
      panas: HEAT_NORMAL, logPanas: [],
      bukti: [], // kartu bukti {sinyal, gerbang, tick, teks}
      // log & anotasi
      anotasi: [],   // {gerbang, tick, teks}
      log: [],       // baris log naratif
      transaksi: [], // transaksi selesai
      totalTerjadi: 0,
      akhirDini: false,
      buildSelesai: false,             // F-06: true saat gerbang BUILD_AKHIR_TURN selesai
    };
    S.baseSemu = Math.round(40 + S.rng() * 30); // variasi ritel awal dari seed
    S.kerumunan = buatKerumunan(S);            // 12 akun ritel, 3 kelompok aturan
    S.queue.terlihat = S.baseSemu;
    mulaiGerbang(S);
    return S;
  }

  function log(S, teks) { S.log.push({ gerbang: S.turn, teks }); }
  function anotasi(S, tick, teks) { S.anotasi.push({ gerbang: S.turn, tick, teks }); }

  // ---------- awal gerbang ----------
  function mulaiGerbang(S) {
    // cue dunia: dipilih dari seed, ditahan satu gerbang penuh
    const pilihan = [-0.03, 0, 0.03];
    S.cueDunia = pilihan[Math.floor(S.rng() * 3)];
    S.sorotanAktif = false;
    S.doronganPerhatian = 0;
    S.aksiTertunda = null;
    S.aksiGerbangIni = null;
    S.kasBergesarGerbang = 0;
    // F-13: tekanan rilis TIDAK bocor antar gerbang — nolkan di awal gerbang baru.
    S.tekananRilis = 0;
    S.rilisSetTick = 0;
    S.resolusi = { tick: 0, selesai: false };
    // variasi ritel per gerbang dari seed
    S.baseSemu = clamp(S.baseSemu + Math.round((S.rng() - 0.5) * 10), 10, 90);
    // acara ekstra (slot cocok) — seed tidak pernah menggantikan acara jangkar
    for (const evId of S.ekstra) {
      const ev = EXTRA_EVENTS.find(e => e.id === evId);
      if (ev && ev.slot === S.turn) {
        if (ev.efek === 'cue') S.cueDunia += ev.delta;
        if (ev.efek === 'perhatian') S.doronganPerhatian += ev.delta;
        if (ev.efek === 'lelah') S.lelah = clamp(S.lelah + ev.delta, 0, 1);
        if (ev.efek === 'koreksi') {
          const aktif = S.klaim.find(k => k.aktif && !k.dikoreksi);
          if (aktif) koreksiKlaim(S, aktif, 'extra event');
        }
        log(S, 'Extra event active: ' + ev.judul);
      }
    }
    // deteksi sinyal "akun baru mendadak" (kelompok momentum mulai berminat)
    S.fase = 'pengalaman';
    perbaruiTerlihat(S);
  }

  // ---------- perhatian semu (TERLIHAT) ----------
  function perbaruiTerlihat(S) {
    let v = S.baseSemu + S.doronganPerhatian;
    if (S.sorotanAktif) v += 60;
    for (const k of S.klaim) if (k.aktif && !k.dikoreksi) v += k.perhatian;
    v += Math.max(0, S.momentum) * 25;
    S.queue.terlihat = clamp(Math.round(v), 0, 999);
  }

  // ---------- niat kerumunan per tick ----------
  function niatAkun(S, akun, tick) {
    const preset = STOCKS[S.stok].preset;
    let beli = 0, jual = 0;
    if (akun.kelompok === 'ritel-awal') {
      const peluruhan = S.turn <= 3 ? 1 : (S.turn <= 6 ? 0.5 : 0.2);
      beli = akun.minat * 2 * peluruhan * (1 + Math.max(0, S.momentum) * 0.3);
    } else if (akun.kelompok === 'pemburu-momentum') {
      beli = (S.queue.terlihat / 100) * 3 * Math.max(0, S.momentum) * akun.minat;
      if (S.momentum < -0.15 || S.indeks > S.referensi * 1.04) jual = akun.minat * 1.5;
    } else { // pemeriksa-klaim
      const adaKonteks = S.klaim.some(k => k.aktif && !k.dikoreksi && k.versi === 'with-context');
      if (adaKonteks || S.koreksiTerlihat > 0) beli = akun.percaya * 2;
      else if (S.klaim.some(k => k.aktif && !k.dikoreksi && k.versi === 'plain')) beli = 0.2;
    }
    // SEPI: niat efektif tetap tipis di jendela distribusi walau antrean ramai
    if (S.skenario === 'SEPI' && S.turn >= 6) beli *= 0.35;
    // acara ekstra permintaan
    if (tick === 1) {
      for (const evId of S.ekstra) {
        const ev = EXTRA_EVENTS.find(e => e.id === evId);
        if (ev && ev.efek === 'permintaan' && ev.slot === S.turn) beli += ev.delta / 12;
      }
    }
    return { beli: Math.max(0, beli), jual: Math.max(0, jual) };
  }

  function evaluasiKerumunan(S) {
    let permintaan = 0, pasokan = 0;
    for (const akun of S.kerumunan) {
      const niat = niatAkun(S, akun, S.resolusi.tick + 1);
      const kasUnit = Math.floor(akun.kas / (S.referensi * RP_PER_POINT));
      const beliEfektif = Math.min(niat.beli, kasUnit, akun.kas >= S.referensi * RP_PER_POINT ? 99 : 0);
      const jualEfektif = Math.min(niat.jual, akun.posisi);
      permintaan += beliEfektif;
      pasokan += jualEfektif;
    }
    return { permintaan: round2(permintaan), pasokan: round2(pasokan) };
  }

  // ---------- validasi & komit aksi (satu aksi per gerbang) ----------
  const HARGA_RILIS = { 2: 0.20, 4: 0.40, 6: 0.60 };

  function commitAksi(S, aksi) {
    if (!aksi || typeof aksi !== 'object') throw new Error('Invalid action');
    if (S.fase !== 'pengalaman') throw new Error('Locked: resolution running — no action mid resolution window');
    if (S.turn > BUILD_AKHIR_TURN || S.buildSelesai) throw new Error('Build Awal ends at G8');

    const t = aksi.type;
    const valid = ['beli', 'rilis', 'cerita', 'sorotan', 'audit', 'amati', 'lewati', 'tahan'];
    if (!valid.includes(t)) throw new Error('Unknown action type: ' + t);

    // one action per gate
    if (S.aksiGerbangIni) throw new Error('One action per gate — this gate is already used');

    if (t === 'beli') {
      if (![2, 4, 6].includes(aksi.unit)) throw new Error('Buy package must be 2/4/6 units');
      if (S.turn > 6) throw new Error('Accumulation only in G1-G6 (accumulation window)');
      const biaya = aksi.unit * S.referensi * RP_PER_POINT;
      if (biaya > S.kas) throw new Error('Not enough cash for this package');
      S.aksiTertunda = { type: 'beli', unit: aksi.unit };
    } else if (t === 'rilis') {
      if (![2, 4, 6].includes(aksi.unit)) throw new Error('Release package must be 2/4/6 units');
      if (aksi.unit > S.unit) throw new Error('Release cannot exceed the position held');
      S.aksiTertunda = { type: 'rilis', unit: aksi.unit, impuls: -HARGA_RILIS[aksi.unit] };
    } else if (t === 'cerita') {
      if (S.turn < 7 || S.turn > 8) throw new Error('Narrative window: G7-G10 (Build Awal up to G8)');
      const kartu = STORY_CARDS.find(c => c.id === aksi.kartu);
      if (!kartu) throw new Error('Unknown story card');
      if (S.kartuCeritaDipakai >= 2) throw new Error('Max 2 unique story cards per run');
      if (S.klaim.some(k => k.kartu === kartu.id)) throw new Error('That card is already used (must be unique)');
      const ulangi = S.klaim.some(k => k.kartuPair === kartu.pair && k.aktif);
      S.klaim.push({
        kartu: kartu.id, kartuPair: kartu.pair, judul: kartu.judul, versi: kartu.versi,
        perhatian: kartu.perhatian, aktif: true, dikoreksi: false, gerbang: S.turn, ulangi,
      });
      S.kartuCeritaDipakai++;
      S.doronganPerhatian += kartu.perhatian;
      S.impuls.push({ nilai: kartu.impulse, umur: 0 });
      S.lelah = clamp(S.lelah + 0.20, 0, 1);
      cekComboKanal(S);
      anotasi(S, 1, (kartu.versi === 'plain' ? 'Claim without context' : 'Claim with context') + ' +' + kartu.impulse.toFixed(2));
      log(S, 'Story card played: ' + kartu.judul + (ulangi ? ' (repeating a claim)' : ''));
      S.aksiTertunda = null;
      if (ulangi) catatBukti(S, 's6', 'Old claim repeated with no new facts');
    } else if (t === 'sorotan') {
      if (S.turn < 8 || S.turn > 10) throw new Error('Spotlight only in the G8-G10 window (Build Awal: G8)');
      if (S.turn > BUILD_AKHIR_TURN) throw new Error('Build Awal ends at G8');
      if (S.sorotanDipakai) throw new Error('Spotlight only once per run');
      S.sorotanDipakai = true;
      S.sorotanAktif = true;
      S.doronganPerhatian += 60;
      S.impuls.push({ nilai: 0.80, umur: 0 });
      S.lelah = clamp(S.lelah + 0.20, 0, 1);
      cekComboKanal(S);
      anotasi(S, 1, 'Spotlight +0.80');
      log(S, 'Spotlight played (+0.80 for one gate)');
      S.aksiTertunda = null;
    } else if (t === 'tahan') {
      if (S.turn < 8 || S.turn > 10) throw new Error('Holding spotlight only in the G8-G10 window');
      log(S, 'Spotlight held back — impulse 0');
      S.aksiTertunda = null;
    } else if (t === 'audit') {
      if (S.auditDipakai) throw new Error('Liquidity audit only once (G1-G11)');
      if (S.turn < 1 || S.turn > 11) throw new Error('Audit only in G1-G11');
      S.auditDipakai = true;
      S.auditTurn = S.turn;
      S.auditUnitSaatAudit = S.unit; // expiry anchor: position at audit time
      // F-11: use a SEPARATE audit RNG — audit is purely informational and must not
      // shift the price noise stream (S.rng() here used to scramble the market silently).
      const lo = 1 + Math.floor(S.rngAudit() * 3);
      const hi = lo + 1 + Math.floor(S.rngAudit() * 2);
      S.rentangAudit = { lo, hi };
      log(S, 'Liquidity audit: fictional range ' + lo + '-' + hi + ' units (can expire)');
      anotasi(S, 1, 'Audit: fictional liquidity range');
      S.aksiTertunda = null;
    } else if (t === 'amati' || t === 'lewati') {
      log(S, t === 'amati' ? 'Observing — no action' : 'Skipping the gate');
      S.aksiTertunda = null;
    }

    // fatigue: only observing/auditing "rests" (-0.20).
    // F-11: skipping (lewati) and holding spotlight (tahan) do NOT reduce fatigue —
    // a mechanical consequence different from observing, so the three buttons differ.
    if (['amati', 'audit'].includes(t)) {
      S.lelah = clamp(S.lelah - 0.20, 0, 1);
    }

    S.aksiGerbangIni = { type: t, detail: aksi };
    // kedaluwarsa audit saat keadaan berubah (posisi/kerumunan bergerak)
    S.fase = 'resolusi';
    S.resolusi = { tick: 0, selesai: false };
    return true;
  }

  function cekComboKanal(S) {
    if (S.comboKanal) return;
    const adaKlaimAktif = S.klaim.some(k => k.aktif && !k.dikoreksi);
    if (S.sorotanAktif && adaKlaimAktif) {
      S.comboKanal = true;
      S.lelah = clamp(S.lelah + 0.15, 0, 1);
      log(S, 'Overlapping channels formed — fatigue +0.15 (once)');
    }
  }

  // ---------- koreksi independen ----------
  function koreksiKlaim(S, klaim, sumber) {
    klaim.aktif = false;
    klaim.dikoreksi = true;
    S.koreksiTerlihat++;
    S.impuls.push({ nilai: -0.15, umur: 0 }); // correction pushes momentum down
    anotasi(S, S.resolusi.tick || 1, 'Independent correction (' + sumber + ') — momentum pressed down');
    log(S, 'Claim closed by independent correction: ' + klaim.judul);
    catatBukti(S, 's3', 'Independent correction closed the claim "' + klaim.judul + '"');
  }

  // ---------- langkah satu tick resmi ----------
  function langkahTick(S) {
    if (S.fase !== 'resolusi') throw new Error('Not in resolution phase');
    const tick = S.resolusi.tick + 1;

    // 1) anchor bergeser per tick sesuai cue dunia gerbang
    S.anchor += S.cueDunia;

    // 2) noise deterministik dari seed: -0.10..+0.10
    const noise = (S.rng() * 0.2) - 0.10;

    // 3) jejak aksi: jumlah impuls, sisa x0.80 per tick berikutnya, clamp -3..+3
    let jejak = 0;
    for (const imp of S.impuls) jejak += imp.nilai * Math.pow(0.8, imp.umur);
    jejak = clamp(jejak, -3, 3);

    // 4) kerumunan & momentum
    const kerumunan = evaluasiKerumunan(S);
    perbaruiTerlihat(S);
    S.queue.didukungKas = Math.round(kerumunan.permintaan);
    let tekanan = (kerumunan.permintaan + kerumunan.pasokan) > 0
      ? (kerumunan.permintaan - kerumunan.pasokan) / (kerumunan.permintaan + kerumunan.pasokan)
      : 0; // nol bila tanpa niat efektif
    if (tekanan > 0) tekanan *= (1 - S.lelah); // kelelahan melemahkan tekanan positif
    S.momentum = clamp(0.75 * S.momentum + 0.25 * tekanan, -1, 1);

    // 5) tekanan rilis tak serap: meluruh x0.80 pada tick berikutnya
    if (S.tekananRilis !== 0 && S.rilisSetTick < tick) S.tekananRilis *= 0.8;

    // 6) harga indikatif, clamp 70..130, bulat 0.01
    const mentah = S.anchor + noise + jejak + 1.20 * S.momentum + S.tekananRilis;
    const harga = round2(clamp(mentah, INDEX_MIN, INDEX_MAX));

    // 7) buku transaksi hanya cocok di tick 4 dan 8
    let volume = 0;
    if (tick === 4 || tick === 8) volume = cocokBuku(S, tick, kerumunan);

    // 8) koreksi independen (hanya PESTA lebih sering; SEPI tetap mungkin)
    const peluangKoreksi = S.skenario === 'PESTA' ? 0.06 : 0.03;
    for (const k of S.klaim) {
      if (k.aktif && !k.dikoreksi && S.rng() < peluangKoreksi) {
        koreksiKlaim(S, k, 'third party');
        break;
      }
    }

    // 9) deteksi bukti & suhu pasar
    deteksiBukti(S, tick, kerumunan);
    evaluasiPanas(S);

    // 10) menuakan impuls (tick berikutnya baru terpengaruh peluruhan)
    for (const imp of S.impuls) imp.umur++;

    // kedaluwarsa rentang audit bila posisi berubah setelah audit
    if (S.rentangAudit && !S.auditKedaluwarsa && S.auditUnitSaatAudit != null && S.unit !== S.auditUnitSaatAudit) {
      S.auditKedaluwarsa = true;
      log(S, 'Audit range expired — the situation changed after the audit');
    }

    S.indeks = harga;
    S.resolusi.tick = tick;
    const obs = { gerbang: S.turn, tick, harga, volume, referensi: S.referensi, terlihat: S.queue.terlihat,
      anotasi: S.anotasi.filter(a => a.gerbang === S.turn && a.tick === tick).map(a => a.teks) };
    S.riwayat.push(obs);

    if (tick === TICKS_PER_TURN) akhiriGerbang(S);
    return obs;
  }

  // ---------- pencocokan buku di tick 4 & 8 ----------
  // Satu order hanya terisi sekali per gerbang; order rilis tetap "ditawarkan"
  // sampai tick 8 untuk aturan kedaluwarsa, namun unit hanya bergerak saat cocok.
  function cocokBuku(S, tick, kerumunan) {
    const pa = S.aksiTertunda;
    let volume = 0;
    if (!pa) return 0;

    if (pa.type === 'beli') {
      if (pa.selesai) return 0;
      if (pa.sisa == null) pa.sisa = pa.unit;
      // F-03: pasokan = niat jual kerumunan + likuiditas pasar. `+ pa.unit` DIHAPUS
      // (dulu membuat `pasokan >= pa.unit` selalu benar, jadi cabang gagal-terisi
      // dead code dan beli selalu terisi penuh di tick 4). Sekarang pasokan BENAR-BENAR
      // bisa kurang dari paket -> beli bisa terisi parsial atau gagal.
      const likuiditas = S.skenario === 'PESTA' ? 4 : 2;
      const pasokan = kerumunan.pasokan + likuiditas;
      const cocok = Math.min(Math.floor(pasokan), pa.sisa);
      if (cocok > 0) {
        const biaya = cocok * S.referensi * RP_PER_POINT;
        S.unit += cocok;
        S.kas -= biaya;                 // cost charged ONLY for matched units
        S.kasBergesarGerbang += biaya;
        volume = cocok;
        pa.sisa -= cocok;
        S.transaksi.push({ gerbang: S.turn, tick, jenis: 'beli', unit: cocok, harga: S.referensi, pihak: 'operator' });
        S.totalTerjadi++;
        anotasi(S, tick, 'Buy ' + cocok + ' units filled @ reference ' + S.referensi.toFixed(2));
        log(S, 'Trade settled: buy ' + cocok + ' units');
      }
      if (pa.sisa <= 0) pa.selesai = true;
      if (tick === 8 && pa.sisa > 0) {
        anotasi(S, tick, 'Buy ' + pa.unit + ' units NOT filled (' + pa.sisa + ' left, supply short) — cost not charged');
      }
      return volume;
    }

    if (pa.type === 'rilis') {
      if (pa.sisa == null) pa.sisa = pa.unit;
      const permintaan = kerumunan.permintaan;
      const cocok = Math.min(Math.floor(permintaan), pa.sisa);
      const sisa = pa.sisa - cocok;
      const sisaNiat = Math.max(0, permintaan - cocok);

      if (cocok > 0) {
        const hasil = cocok * S.referensi * RP_PER_POINT;
        S.unit -= cocok;
        S.kas += hasil;                 // cash rises only when the counterparty pays & units move
        S.kasBergesarGerbang += hasil;
        volume = cocok;
        pa.sisa = sisa;
        S.transaksi.push({ gerbang: S.turn, tick, jenis: 'jual', unit: cocok, harga: S.referensi, pihak: 'operator' });
        S.totalTerjadi++;
        anotasi(S, tick, 'Sell ' + cocok + ' units filled @ reference ' + S.referensi.toFixed(2));
        log(S, 'Trade settled: sell ' + cocok + ' units');
      }

      if (tick === 4) {
        // only if the remaining package EXCEEDS the other side's remaining effective buy
        // intent (units merely waiting for tick 8 do not trigger)
        if (sisa > 0 && sisa > sisaNiat + 1e-9) {
          S.tekananRilis = -0.40;
          S.rilisSetTick = 4;
          anotasi(S, 4, 'Release unabsorbed -0.40 (' + sisa + ' units left without buyers)');
          log(S, 'Release unabsorbed: pressure -0.40');
        }
      }
      if (tick === 8 && sisa > 0) {
        // new impulse when released units expire without buyers
        S.impuls.push({ nilai: pa.impuls, umur: 0 });
        anotasi(S, 8, 'Release expired without buyers — new impulse ' + pa.impuls.toFixed(2));
        log(S, 'Released units expired — new impulse applied');
      }
      return volume;
    }
    return 0;
  }

  // ---------- akhir gerbang ----------
  function akhiriGerbang(S) {
    S.referensi = S.indeks; // close resmi menjadi referensi gerbang berikutnya
    S.resolusi.selesai = true;
    S.fase = 'pengalaman';
    S.aksiTertunda = null;
    // posisinya untuk pemantauan kedaluwarsa audit
    if (S.rentangAudit && S.auditUnitSaatAudit == null) S.auditUnitSaatAudit = S.unit;
    // F-05: simpan kas bergeser gerbang yang BARU SELESAI sebelum mulaiGerbang mereset.
    S.kasBergesarGerbangTerakhir = S.kasBergesarGerbang;
    // F-06: jangan naikkan S.turn melewati BUILD_AKHIR_TURN (dulu "Gerbang 9/8").
    if (S.turn >= BUILD_AKHIR_TURN) {
      S.buildSelesai = true; // Build Awal berakhir di G8; turn tetap di gerbang terakhir.
    } else if (S.turn < TOTAL_TURNS) {
      S.turn++;
    }
    mulaiGerbang(S);
  }

  // jalankan satu gerbang penuh sampai selesai (untuk tes / percepat)
  function jalankanGerbang(S) {
    const out = [];
    while (S.fase === 'resolusi') out.push(langkahTick(S));
    return out;
  }

  // ---------- deteksi bukti (kamus 8 sinyal) ----------
  function catatBukti(S, sinyalId, teks) {
    const sinyal = SIGNALS.find(s => s.id === sinyalId);
    // F-08: dedup per sinyal untuk SELURUH run (dulu per gerbang, jadi sinyal yang
    // sama berulang dihitung sebagai kartu bukti berbeda -> jumlahBukti menggelembung).
    const ada = S.bukti.some(b => b.sinyal === sinyalId);
    if (ada) return;
    S.bukti.push({ sinyal: sinyalId, nama: sinyal ? sinyal.nama : sinyalId, gerbang: S.turn, tick: S.resolusi.tick, teks });
  }

  function deteksiBukti(S, tick, kerumunan) {
    // s1: crowded queue, zero trades
    if (S.queue.terlihat >= 70 && S.totalTerjadi === 0) catatBukti(S, 's1', 'High attention but no trades settled yet');
    // s2: context-free claim active
    if (S.klaim.some(k => k.aktif && !k.dikoreksi && k.versi === 'plain')) catatBukti(S, 's2', 'Context-free claim still active');
    // s4: fake attention spike (fresh spotlight)
    if (S.sorotanAktif && tick === 1) catatBukti(S, 's4', 'Spotlight raised fake attention');
    // s5: positive momentum without cash
    if (S.momentum >= 0.4 && S.queue.didukungKas === 0) catatBukti(S, 's5', 'Price lifted by momentum, without cash support');
    // s7: sudden new accounts (momentum group starts acting, gate >= 5)
    if (S.turn >= 5) {
      const momentumAktif = S.kerumunan.filter(a => a.kelompok === 'pemburu-momentum' && niatAkun(S, a, tick).beli > 0.5).length;
      if (momentumAktif >= 3) catatBukti(S, 's7', momentumAktif + ' momentum accounts suddenly interested');
    }
    // s8: hidden selling — quiet sell while the queue is busy
    if (kerumunan.pasokan > 0 && S.queue.terlihat >= 70) catatBukti(S, 's8', 'Hidden sell intent ' + kerumunan.pasokan.toFixed(1) + ' units while the queue is busy');
  }

  // ---------- suhu pasar (Build Awal: NORMAL & DISOROT) ----------
  function evaluasiPanas(S) {
    const klaimPlainAktif = S.klaim.filter(k => k.aktif && !k.dikoreksi && k.versi === 'plain').length;
    const alasanDisorot = [];
    if (klaimPlainAktif >= 2) alasanDisorot.push('>=2 context-free claims active');
    if (S.queue.terlihat >= 85 && S.totalTerjadi === 0) alasanDisorot.push('queue >=85 with no trades');
    if (Math.abs(S.indeks - S.referensi) >= 4) alasanDisorot.push('movement >=4 points from reference');

    const target = alasanDisorot.length > 0 ? HEAT_DISOROT : HEAT_NORMAL;
    if (target !== S.panas) {
      const lama = S.panas;
      S.panas = target;
      const alasan = target === HEAT_DISOROT ? alasanDisorot.join('; ') : 'conditions eased';
      const baris = 'MARKET HEAT: ' + lama + ' -> ' + target + ' — ' + alasan;
      S.logPanas.push({ gerbang: S.turn, tick: S.resolusi.tick, baris });
      log(S, baris);
    }
    // DITINJAU sengaja tidak dipicu di Build Awal (MVP)
  }

  // ---------- audit ----------
  function pakaiAudit(S) { return commitAksi(S, { type: 'audit' }); }

  // ---------- laporan 4 sumbu (tanpa skor gabungan) ----------
  function buatLaporan(S) {
    const valuasi = round2(S.indeks * S.unit * RP_PER_POINT);
    return {
      keuangan: {
        kasAwal: START_CASH, kasAkhir: S.kas, unit: S.unit,
        valuasiIndikatif: valuasi,
        catatan: 'Indicative valuation is not cash. Cash only moves from settled trades.',
        selisih: S.kas - START_CASH,
      },
      pengawasan: {
        logPanas: S.logPanas.slice(),
        gerbangDisorot: S.logPanas.filter(p => p.baris.includes(HEAT_DISOROT)).length,
        jumlahBukti: S.bukti.length,
      },
      dampakRitel: {
        transaksiSelesai: S.transaksi.slice(),
        totalTerjadi: S.totalTerjadi,
        kerugianRitelTidakDihapus: true,
        catatan: 'Fictional retail losses are recorded as-is — not erased.',
      },
      pembacaanBukti: {
        sinyalDitemukan: S.bukti.slice(),
        koreksiTerpakai: S.koreksiTerlihat,
        klaimBerkonteksDipakai: S.klaim.filter(k => k.versi === 'with-context').length,
        klaimTanpaKonteksDipakai: S.klaim.filter(k => k.versi === 'plain').length,
      },
      // tanpa skor gabungan — sengaja
    };
  }

  // ---------- debrief singkat: pasang dua pola ----------
  function pasanganDebrief(S) {
    const perGerbang = {};
    for (const o of S.riwayat) {
      const g = o.gerbang;
      if (!perGerbang[g]) perGerbang[g] = { gerbang: g, hargaAwal: o.harga, hargaAkhir: o.harga, volume: 0, terlihatMax: 0, obs: [] };
      perGerbang[g].hargaAkhir = o.harga;
      perGerbang[g].volume += o.volume;
      perGerbang[g].terlihatMax = Math.max(perGerbang[g].terlihatMax, o.terlihat || 0);
      perGerbang[g].obs.push(o);
    }
    const ramaiTanpaTransaksi = Object.values(perGerbang).find(g => g.volume === 0 && g.terlihatMax >= 70);
    const acaraBiasa = Object.values(perGerbang).find(g => g.volume > 0);
    return {
      ramaiTanpaTransaksi: ramaiTanpaTransaksi || null,
      acaraBiasa: acaraBiasa || null,
      catatan: 'Pairing: one "busy but zero trades" pattern and one from a normal event.',
    };
  }

  // ---------- util ----------
  function formatRupiah(v) {
    const sign = v < 0 ? '-' : '';
    const a = Math.abs(Math.round(v));
    return sign + 'Rp' + a.toLocaleString('en-US');
  }

  return {
    // konstanta & data
    TICKS_PER_TURN, RP_PER_POINT, START_CASH, INDEX_MIN, INDEX_MAX, TOTAL_TURNS, BUILD_AKHIR_TURN,
    STOCKS, BEATS, SIGNALS, STORY_CARDS, EXTRA_EVENTS, JURY_CASES,
    HEAT_NORMAL, HEAT_DISOROT, HEAT_DITINJAU,
    // siklus
    createGame, mulaiGerbang, commitAksi, langkahTick, jalankanGerbang,
    buatLaporan, pasanganDebrief, pakaiAudit,
    // helper
    makeRng, randomSeed, formatRupiah,
  };
}));