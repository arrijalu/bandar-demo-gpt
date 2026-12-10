/* =============================================================
 * ui.js — rendering chart canvas, avatar kode, dan panel bantu.
 * Semua digambar dengan kode (canvas) — tanpa aset gambar eksternal.
 * Nuansa dunia bawah laut: palet laut dalam, karakter ayam &
 * hiu-paus digambar sederhana.
 * ============================================================= */
(function (root) {
  'use strict';
  const E = root.BandarEngine;

  const PALET = {
    latar: '#062a3d',
    panel: '#0a3550',
    garis: '#7fd4e8',
    garisAlt: '#f2b04a',
    semu: '#9aa7b2',
    teks: '#d9f2fa',
    redup: '#5b7d8d',
    bahaya: '#ff8f6b',
    volume: '#2e6f8e',
    lilinNaik: '#57c78a',
    lilinTurun: '#e0705e',
    sorotan: '#ffd76b',
  };

  // F-04: ambang badge ARA/ARB. Rentang indeks yang benar-benar tercapai hanya ~3,5 poin,
  // jadi ambang lama (2 poin) tidak pernah tersentuh. Diturunkan ke 0,8 poin supaya
  // badge (selalu berlabel "(ilustrasi)") benar-benar bisa muncul.
  const AMBANG_BADGE = 0.8;

  // ---------- avatar hewan (digambar dengan kode) ----------
  function gambarAyam(ctx, x, y, skala, warnaBadan, gaya) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(skala, skala);
    // badan
    ctx.fillStyle = warnaBadan;
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
    // kepala
    ctx.beginPath(); ctx.arc(10, -10, 8, 0, Math.PI * 2); ctx.fill();
    // pial
    ctx.fillStyle = '#e05548';
    ctx.beginPath(); ctx.moveTo(6, -17); ctx.lineTo(9, -22); ctx.lineTo(12, -17); ctx.closePath(); ctx.fill();
    // paruh
    ctx.fillStyle = '#f2a33c';
    ctx.beginPath(); ctx.moveTo(17, -10); ctx.lineTo(23, -8); ctx.lineTo(17, -6); ctx.closePath(); ctx.fill();
    // mata
    ctx.fillStyle = '#08222e';
    ctx.beginPath(); ctx.arc(12, -11, 1.6, 0, Math.PI * 2); ctx.fill();
    if (gaya === 'magang') {
      // dasi anak magang
      ctx.fillStyle = '#2f8fb3';
      ctx.beginPath(); ctx.moveTo(-2, 8); ctx.lineTo(2, 8); ctx.lineTo(3, 16); ctx.lineTo(-3, 16); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function gambarHiuPaus(ctx, x, y, skala) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(skala, skala);
    ctx.fillStyle = '#3f7d99';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2); ctx.fill(); // badan
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-40, -8); ctx.lineTo(-40, 8); ctx.closePath(); ctx.fill(); // ekor
    ctx.fillStyle = '#d9f2fa';
    ctx.beginPath(); ctx.ellipse(6, 5, 18, 6, 0, 0, Math.PI); ctx.fill(); // mulut/punggung terang
    ctx.fillStyle = '#08222e';
    ctx.beginPath(); ctx.arc(18, -4, 2, 0, Math.PI * 2); ctx.fill(); // mata
    // mentor: kacamata
    ctx.strokeStyle = '#d9f2fa'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(18, -4, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function gambarAvatarPemain(ctx, x, y, skala, gaya) {
    // gaya 0..2: variasi warna/aksori ayam magang
    const warna = ['#f4d8a8', '#e8c07d', '#f7e6c4'][gaya % 3];
    gambarAyam(ctx, x, y, skala, warna, 'magang');
  }

  // ---------- chart utama ----------
  function buatChart(kanvas) {
    const ctx = kanvas.getContext('2d');
    let state = { riwayat: [], semu: null, anotasi: [], pause: false, lilin: false, kompak: false };
    let w = 0, h = 0, dpr = 1;

    function resize() {
      const rect = kanvas.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      w = rect.width; h = rect.height;
      kanvas.width = Math.round(w * dpr);
      kanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function area() {
      return { kiri: 46, kanan: w - 14, atas: 18, bawah: h - 46 };
    }

    function skalaX(i, total) {
      const a = area();
      return a.kiri + (i / Math.max(1, total - 1)) * (a.kanan - a.kiri);
    }
    function skalaY(harga, min, max) {
      const a = area();
      return a.bawah - ((harga - min) / (max - min)) * (a.bawah - a.atas);
    }

    function gambar(opts) {
      state = Object.assign(state, opts || {});
      const obs = state.riwayat;
      resize();
      ctx.clearRect(0, 0, w, h);

      // latar laut dalam
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#08344c'); grad.addColorStop(1, PALET.latar);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      // gelembung dekoratif (statis di mode kompak)
      if (!state.kompak) {
        ctx.fillStyle = 'rgba(127,212,232,0.06)';
        for (let i = 0; i < 14; i++) {
          const bx = (i * 97) % w, by = h - ((Date.now() / 40 + i * 60) % (h + 40));
          ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 4), 0, Math.PI * 2); ctx.fill();
        }
      }

      const total = Math.max(obs.length + 2, 20);
      const semua = obs.map(o => o.harga);
      if (state.semu) semua.push(state.semu.harga);
      // F-04: sumbu-Y mengikuti data (dulu dipaku 94..106 lewat Math.min(96,..)/Math.max(104,..),
      // sehingga chart tampak datar padahal indeks bergerak). Beri padding 1 poin.
      const semuaHarga = semua.length ? semua : [100];
      let loData = Math.min(...semuaHarga), hiData = Math.max(...semuaHarga);
      if (hiData - loData < 1) { const tengah = (loData + hiData) / 2; loData = tengah - 0.5; hiData = tengah + 0.5; }
      const min = loData - 1;
      const max = hiData + 1;

      // grid & label harga
      ctx.strokeStyle = 'rgba(127,212,232,0.12)'; ctx.lineWidth = 1;
      ctx.fillStyle = PALET.redup; ctx.font = '11px monospace'; ctx.textAlign = 'right';
      for (let p = Math.ceil(min / 5) * 5; p <= max; p += 5) {
        const y = skalaY(p, min, max);
        ctx.beginPath(); ctx.moveTo(area().kiri, y); ctx.lineTo(area().kanan, y); ctx.stroke();
        ctx.fillText(p.toFixed(0), area().kiri - 6, y + 3);
      }

      // referensi gerbang (garis putus-putus)
      if (obs.length) {
        const refY = skalaY(obs[obs.length - 1].referensi, min, max);
        ctx.save();
        ctx.strokeStyle = 'rgba(242,176,74,0.5)'; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(area().kiri, refY); ctx.lineTo(area().kanan, refY); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = PALET.garisAlt; ctx.textAlign = 'left';
        ctx.fillText('reference ' + obs[obs.length - 1].referensi.toFixed(2), area().kiri + 4, refY - 5);
      }

      // bar volume (nol di tick selain 4 & 8)
      const maksVol = Math.max(1, ...obs.map(o => o.volume));
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i];
        const x = skalaX(i, total);
        const v = o.volume || 0;
        const tinggi = (v / maksVol) * 34;
        ctx.fillStyle = v > 0 ? PALET.volume : 'rgba(46,111,142,0.25)';
        ctx.fillRect(x - 2, area().bawah - tinggi, 4, Math.max(1, tinggi));
      }

      // lilin fiktif (4 titik indikatif per lilin) — toggle
      if (state.lilin && obs.length >= 4) {
        for (let g = 0; g + 3 < obs.length; g += 4) {
          const empat = obs.slice(g, g + 4);
          const buka = empat[0].harga, tutup = empat[3].harga;
          const tinggi = Math.max(...empat.map(e => e.harga)), rendah = Math.min(...empat.map(e => e.harga));
          const x1 = skalaX(g, total), x2 = skalaX(g + 3, total);
          const xc = (x1 + x2) / 2;
          const naik = tutup >= buka;
          ctx.strokeStyle = ctx.fillStyle = naik ? PALET.lilinNaik : PALET.lilinTurun;
          ctx.beginPath(); ctx.moveTo(xc, skalaY(tinggi, min, max)); ctx.lineTo(xc, skalaY(rendah, min, max)); ctx.stroke();
          const yb = skalaY(Math.max(buka, tutup), min, max), yt = skalaY(Math.min(buka, tutup), min, max);
          ctx.fillRect(xc - 5, yb, 10, Math.max(1, yt - yb));
        }
      }

      // garis resmi per tick
      if (obs.length > 1) {
        ctx.strokeStyle = PALET.garis; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < obs.length; i++) {
          const x = skalaX(i, total), y = skalaY(obs[i].harga, min, max);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // badge ARA/ARB (>= 2 poin dari referensi gerbang) — teks, bukan hanya warna
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i];
        const dev = o.harga - o.referensi;
        if (Math.abs(dev) >= AMBANG_BADGE) {
          const x = skalaX(i, total), y = skalaY(o.harga, min, max);
          ctx.fillStyle = dev > 0 ? PALET.lilinNaik : PALET.lilinTurun;
          ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
          ctx.fillText((dev > 0 ? 'LIMIT-UP' : 'LIMIT-DOWN') + ' (illustrative)', x, y - 10);
        }
      }

      // titik resmi + anotasi yang terbaca
      ctx.font = '10px monospace';
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i];
        const x = skalaX(i, total), y = skalaY(o.harga, min, max);
        ctx.fillStyle = PALET.garis;
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
        if (o.anotasi && o.anotasi.length) {
          ctx.fillStyle = PALET.sorotan; ctx.textAlign = 'left';
          ctx.fillText('▪ ' + o.anotasi[0], x + 5, y + 12);
        }
      }

      // titik pratinjau (stream terpisah, label "Pratinjau")
      if (state.semu) {
        const i = obs.length;
        const x = skalaX(Math.min(i, total - 1), total);
        const y = skalaY(state.semu.harga, min, max);
        const denyut = state.kompak || state.pause ? 1 : (0.55 + 0.45 * Math.abs(Math.sin(Date.now() / 300)));
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.5 * denyut;
        ctx.strokeStyle = PALET.semu; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = PALET.semu;
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = PALET.semu; ctx.textAlign = 'left'; ctx.font = '10px monospace';
        ctx.fillText('Preview ' + state.semu.harga.toFixed(2), x + 8, y - 6);
      }

      // legenda non-warna
      ctx.textAlign = 'left'; ctx.font = '10px monospace'; ctx.fillStyle = PALET.redup;
      ctx.fillText('solid line = official · grey dot = preview · ▪ = effect annotation', area().kiri, h - 8);
      ctx.fillText('volume bars: only tick 4 & 8 (other ticks zero)', area().kiri + 300, h - 8);
    }

    return { gambar, area, skalaX, skalaY, resize };
  }

  // ---------- tooltip: nilai/status/bukti ----------
  function tooltipTeks(chart, obs, mx, my) {
    const a = chart.area();
    if (mx < a.kiri || mx > a.kanan || my < a.atas || my > a.bawah) return null;
    const total = Math.max(obs.length + 2, 20);
    let terbaik = null, jarakTerbaik = 18;
    for (let i = 0; i < obs.length; i++) {
      const x = chart.skalaX(i, total);
      const d = Math.abs(x - mx);
      if (d < jarakTerbaik) { jarakTerbaik = d; terbaik = i; }
    }
    if (terbaik == null) return null;
    const o = obs[terbaik];
    const dev = o.harga - o.referensi;
    const status = dev >= AMBANG_BADGE ? 'LIMIT-UP (illustrative)' : dev <= -AMBANG_BADGE ? 'LIMIT-DOWN (illustrative)' : 'normal';
    const bukti = o.anotasi && o.anotasi.length ? o.anotasi.join(' | ') : 'no effect recorded';
    return 'G' + o.gerbang + ' tick ' + o.tick + ' — price ' + o.harga.toFixed(2) +
      ' · status: ' + status + ' · volume: ' + (o.volume || 0) + ' units · evidence: ' + bukti;
  }

  root.BandarUI = { PALET, gambarAvatarPemain, gambarAyam, gambarHiuPaus, buatChart, tooltipTeks };
}(typeof self !== 'undefined' ? self : globalThis));