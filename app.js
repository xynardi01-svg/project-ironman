/* Pemantau Program 14 Minggu — vanilla JS, data tersimpan di localStorage (offline). */
(function () {
  'use strict';
  const P = window.PLAN;
  const KEY = 'pl14_v1';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const km2 = (v) => Number(v).toFixed(2).replace('.', ',');
  const num = (v) => parseFloat(String(v).replace(',', '.'));
  const todayStr = () => P.ds(new Date());
  const dayDiff = (a, b) => { // selisih hari antara string tanggal a dan b (YYYY-MM-DD)
    const f = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((f(a) - f(b)) / 86400000);
  };
  const W1 = P.ds(P.START);
  const END = P.ds(P.END);
  const weekOf = (d) => Math.max(0, Math.min(14, Math.floor(dayDiff(d, W1) / 7) + 1));
  const xOf = (d) => Math.max(0, (dayDiff(d, W1) + 1) / 7);

  const defaults = () => ({ checks: {}, notes: {}, cond: {}, sunOpt: {}, weights: [], protein: {}, habit: {}, tests: [], theme: null });
  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = defaults(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Gagal menyimpan data'); } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function toast(m) {
    const t = $('#toast'); t.textContent = m; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- tema ----------
  function applyTheme() {
    const t = S.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = t;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'light' ? '#ffffff' : '#111a2e';
  }

  // ---------- turunan data ----------
  const currentWeek = () => { const t = todayStr(); return t < W1 ? 0 : weekOf(t); };
  const ui = { tab: 'program', week: currentWeek() };

  function rowsOf(n) { return P.effective(n, S.sunOpt); }
  function allRows() { let r = []; for (let n = 0; n <= 14; n++) r = r.concat(rowsOf(n)); return r; }
  function weekStats(n) {
    const tr = rowsOf(n).filter((r) => r.kind === 'train');
    const done = tr.filter((r) => S.checks[r.date]).length;
    return { done, total: tr.length, pct: tr.length ? Math.round((done / tr.length) * 100) : 0 };
  }
  function totals() {
    const tr = allRows().filter((r) => r.kind === 'train');
    const done = tr.filter((r) => S.checks[r.date]).length;
    return { done, total: tr.length, pct: Math.round((done / tr.length) * 100) };
  }
  function streak() {
    const t = todayStr();
    const tr = allRows().filter((r) => r.kind === 'train' && r.date <= t).reverse();
    let s = 0;
    for (const r of tr) { if (S.checks[r.date]) s++; else if (r.date === t) continue; else break; }
    return s;
  }
  const best = (type) => S.tests.filter((t) => t.type === type).reduce((m, t) => Math.max(m, t.v), type === 'run' ? P.BASE.run : P.BASE.pu);
  function sesakAlert() {
    const ks = Object.keys(S.cond).filter((d) => S.cond[d].s !== undefined || S.cond[d].e !== undefined).sort();
    const last = ks.slice(-2).map((d) => S.cond[d]);
    const sesak = last.length === 2 && last.every((c) => c.s);
    const lelah = ks.slice(-3).length === 3 && ks.slice(-3).every((d) => S.cond[d].e && S.cond[d].e <= 2);
    return { sesak, lelah };
  }

  // ---------- grafik SVG ----------
  function chart(o) {
    const W = 340, H = 180, L = 36, R = 10, T = 10, B = 22;
    const X = (x) => L + ((x - o.x0) / (o.x1 - o.x0)) * (W - L - R);
    const Y = (y) => T + (1 - (y - o.y0) / (o.y1 - o.y0)) * (H - T - B);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || 'grafik')}">`;
    for (let i = 0; i <= 4; i++) {
      const v = o.y0 + ((o.y1 - o.y0) * i) / 4;
      s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 4}" y="${Y(v) + 3}" text-anchor="end">${v.toFixed(o.dec == null ? 1 : o.dec)}</text>`;
    }
    (o.xt || []).forEach((t) => { s += `<text x="${X(t[0])}" y="${H - 6}" text-anchor="middle">${esc(t[1])}</text>`; });
    (o.hl || []).forEach((h) => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.c}" stroke-dasharray="5 4"/><text x="${W - R}" y="${Y(h.y) - 3}" text-anchor="end" style="fill:${h.c}">${esc(h.t)}</text>`; });
    o.series.forEach((se) => {
      if (se.pts.length > 1) s += `<polyline fill="none" stroke="${se.c}" stroke-width="2.2" ${se.dash ? 'stroke-dasharray="5 4"' : ''} points="${se.pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
      if (se.dots) se.pts.forEach((p) => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${se.c}"/>`; });
    });
    return s + '</svg>';
  }
  const WK_TICKS = [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10'], [12, '12'], [14, '14']];

  // ---------- Tab: Program ----------
  function rowHtml(r) {
    const c = !!S.checks[r.date], today = r.date === todayStr();
    const cd = S.cond[r.date] || {};
    const so = (S.sunOpt && S.sunOpt[r.date]) || '';
    let more = `<details class="more" data-d="${r.date}"><summary>Catatan, kondisi${r.sun ? ' &amp; opsi acara' : ''}</summary>
      <div class="frm" style="margin-top:8px">
        <label class="sm mut">Energi hari ini<select data-cond="e" data-d="${r.date}"><option value="">—</option>${[1, 2, 3, 4, 5].map((i) => `<option value="${i}" ${cd.e === i ? 'selected' : ''}>${i}${i === 1 ? ' (habis)' : i === 5 ? ' (prima)' : ''}</option>`).join('')}</select></label>
        <label class="sm mut">Sesak napas berlebih?<select data-cond="s" data-d="${r.date}"><option value="">—</option><option value="0" ${cd.s === false ? 'selected' : ''}>Tidak</option><option value="1" ${cd.s === true ? 'selected' : ''}>Ya</option></select></label>
        <textarea class="full" data-note data-d="${r.date}" placeholder="Catatan: pace, beban, rasa tubuh…">${esc(S.notes[r.date] || '')}</textarea>
      </div>`;
    if (r.sun) {
      more += `<div class="sm mut" style="margin-top:8px"><b>Ada acara di hari Minggu?</b> Pilih opsi cadangan:</div>
        <label class="opt ${so === '' ? 'sel' : ''}"><input type="radio" name="so-${r.date}" data-sun="${r.date}" value="" ${so === '' ? 'checked' : ''}> <b>Tidak ada acara (jadwal normal)</b></label>` +
        P.SUN_OPTS.map((o) => `<label class="opt ${so === o.k ? 'sel' : ''}"><input type="radio" name="so-${r.date}" data-sun="${r.date}" value="${o.k}" ${so === o.k ? 'checked' : ''}> <b>${esc(o.t)}</b><span class="sm mut" style="display:block;margin-left:22px">${esc(o.v)}</span></label>`).join('');
    }
    more += '</details>';
    const les = r.les ? `<span class="badge les" title="Les 16.30–20.00, siap-siap 15.30">LES 16.30</span>` : '';
    return `<tr class="${r.kind}${c ? ' done' : ''}${today ? ' today' : ''}">
      <td data-l="Hari"><b>${r.day}</b><small class="mut">${r.lbl}</small>${today ? '<span class="badge">HARI INI</span>' : ''}${les}</td>
      <td data-l="Fokus"><span class="ftxt">${esc(r.focus)}</span>${r.note ? `<div class="sm mut">${esc(r.note)}</div>` : ''}</td>
      <td data-l="Detail"><ul>${r.detail.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>${more}</td>
      <td data-l="Target" class="tgt">${esc(r.target || '—')}</td>
      <td class="ck"><input type="checkbox" data-ck="${r.date}" ${c ? 'checked' : ''} aria-label="Selesai ${esc(r.day)}"><small>${r.kind === 'rest' ? 'istirahat' : r.kind === 'skip' ? 'lewat' : 'selesai'}</small></td></tr>`;
  }

  function viewProgram() {
    const n = ui.week, wk = P.WEEKS[n], ph = wk.phase, days = rowsOf(n), st = weekStats(n);
    const cw = currentWeek(), al = sesakAlert();
    let h = `<div style="--ph:${ph.color}">`;
    if (al.sesak) h += `<div class="card warn"><b>⚠️ Sesak napas tercatat 2 hari berturut-turut.</b><div class="sm">Turunkan intensitas (jogging santai saja) dan istirahat dulu. Kalau berlanjut, ada nyeri dada, pusing, atau berdebar tidak wajar, hentikan latihan dan periksa ke dokter.</div></div>`;
    else if (al.lelah) h += `<div class="card info"><b>😮‍💨 Energi rendah 3 hari berturut-turut.</b><div class="sm">Cek tidur, makan, dan protein. Pertimbangkan hari ringan atau tambah satu hari istirahat.</div></div>`;
    const todayRow = rowsOf(cw).find((r) => r.date === todayStr());
    if (todayRow && n === cw) {
      const c = !!S.checks[todayRow.date];
      h += `<div class="card row sp" style="border-color:var(--ph)"><div><div class="sm mut">Hari ini · ${todayRow.day}, ${todayRow.lbl}</div><b>${esc(todayRow.focus)}</b><div class="sm mut">🎯 ${esc(todayRow.target || '')}</div></div>
        <button data-tg="${todayRow.date}" class="${c ? 'ghost' : ''}">${c ? '✓ Selesai' : 'Tandai selesai'}</button></div>`;
    }
    h += '<div class="chips">' + P.WEEKS.map((w) => {
      const s = weekStats(w.n);
      return `<button class="chip${w.n === n ? ' on' : ''}${w.n === cw ? ' now' : ''}${s.total && s.done === s.total ? ' full' : ''}" style="--c:${w.phase.color}" data-wk="${w.n}">${w.n === 0 ? 'T' : w.n}</button>`;
    }).join('') + '</div>';
    h += `<div class="card phase"><div class="row sp"><b style="font-size:17px">${wk.title}</b><span class="badge">${esc(ph.name)}</span></div>
      <div class="sm mut">${esc(wk.range)}${n === 0 ? '' : ' · target maks pull-up ≥ ' + wk.pu}</div>
      <p style="margin:8px 0">${esc(wk.summary)}</p><div class="sm mut">${esc(ph.desc)}</div>
      <div class="row sp sm" style="margin:10px 0 4px"><span>Progres minggu ini</span><b>${st.done}/${st.total} sesi · ${st.pct}%</b></div>
      <div class="bar"><i style="width:${st.pct}%"></i></div></div>`;
    h += `<table class="tbl"><thead><tr><th>Hari</th><th>Fokus Latihan</th><th>Detail Set / Rep / Pace</th><th>Target Progres</th><th>Ceklis</th></tr></thead><tbody>${days.map(rowHtml).join('')}</tbody></table>`;
    h += `<div class="row sp"><button class="ghost sm" data-wk="${Math.max(0, n - 1)}">‹ Minggu sebelumnya</button><button class="ghost sm" data-wk="${Math.min(14, n + 1)}">Minggu berikutnya ›</button></div></div>`;
    return h;
  }

  // ---------- Tab: Statistik ----------
  function viewStats() {
    const t = totals(), br = best('run'), bp = best('pu');
    const runPct = Math.max(0, Math.min(100, ((br - P.BASE.run) / (P.GOAL.run - P.BASE.run)) * 100));
    const puPct = Math.max(0, Math.min(100, ((bp - P.BASE.pu) / (P.GOAL.pu - P.BASE.pu)) * 100));
    const runs = S.tests.filter((x) => x.type === 'run').sort((a, b) => a.date.localeCompare(b.date));
    const pus = S.tests.filter((x) => x.type === 'pu').sort((a, b) => a.date.localeCompare(b.date));
    const rp = [[0, P.BASE.run]].concat(runs.map((x) => [xOf(x.date), x.v]));
    const pp = [[0, P.BASE.pu]].concat(pus.map((x) => [xOf(x.date), x.v]));
    let h = `<div class="grid c4">
      <div class="stat"><b>${t.pct}%</b><span>Sesi selesai (${t.done}/${t.total})</span></div>
      <div class="stat"><b>${streak()} 🔥</b><span>Streak sesi beruntun</span></div>
      <div class="stat"><b>${km2(br)} km</b><span>Lari 12 mnt terbaik · ${P.mmss(720 / br)}/km</span></div>
      <div class="stat"><b>${bp} rep</b><span>Pull-up maks terbaik</span></div></div>
      <div class="card" style="margin-top:12px"><div class="row sp sm"><span>Lari 12 menit: ${km2(P.BASE.run)} → ${km2(P.GOAL.run)} km (4:26/km)</span><b>${Math.round(runPct)}%</b></div><div class="bar thin"><i style="width:${runPct}%"></i></div>
      <div class="row sp sm" style="margin-top:10px"><span>Pull-up maks: ${P.BASE.pu} → ${P.GOAL.pu} rep</span><b>${Math.round(puPct)}%</b></div><div class="bar thin"><i style="width:${puPct}%"></i></div></div>
      <div class="grid c2d"><div class="card"><b>Lari 12 menit (km)</b><div class="sm mut">Garis putus-putus = jalur target</div>${chart({ x0: 0, x1: 14, y0: 2.3, y1: 2.8, dec: 2, xt: WK_TICKS, aria: 'Grafik lari 12 menit', hl: [{ y: P.GOAL.run, t: 'target 2,70', c: 'var(--warn)' }], series: [{ pts: P.RUN_PATH, c: 'var(--mut)', dash: true }, { pts: rp, c: 'var(--acc)', dots: true }] })}</div>
      <div class="card"><b>Pull-up maksimal (rep)</b><div class="sm mut">Sumbu X = minggu program</div>${chart({ x0: 0, x1: 14, y0: 0, y1: 16, dec: 0, xt: WK_TICKS, aria: 'Grafik pull-up maksimal', hl: [{ y: P.GOAL.pu, t: 'target 15', c: 'var(--warn)' }], series: [{ pts: P.PU_PATH, c: 'var(--mut)', dash: true }, { pts: pp, c: 'var(--acc)', dots: true }] })}</div></div>
      <div class="card"><b>Konsistensi per minggu</b><div class="mini" style="margin-top:8px">${P.WEEKS.slice(1).map((w) => { const s = weekStats(w.n); return `<div><i style="height:${Math.max(2, s.pct * 0.55)}px;background:${w.phase.color}"></i>${w.n}</div>`; }).join('')}</div></div>`;
    h += `<h2>Catat hasil tes</h2><div class="card"><div class="frm">
      <select id="t-type"><option value="run">Lari 12 menit (km)</option><option value="pu">Pull-up maksimal (rep)</option></select>
      <input type="text" inputmode="decimal" id="t-val" placeholder="Hasil, mis. 2,45 atau 5">
      <input type="date" id="t-date" class="full" value="${todayStr()}"><button class="full" data-act="addtest">Simpan hasil tes</button></div>
      <ul class="list" style="margin-top:10px">${S.tests.slice().sort((a, b) => b.date.localeCompare(a.date)).map((x) => `<li><span>${x.date} · ${x.type === 'run' ? 'Lari 12 mnt' : 'Pull-up maks'}</span><span><b>${x.type === 'run' ? km2(x.v) + ' km (' + P.mmss(720 / x.v) + '/km)' : x.v + ' rep'}</b> <button class="ghost sm" data-deltest="${x.id}">✕</button></span></li>`).join('') || '<li class="mut">Belum ada tes. Baseline: 2,40 km &amp; 3 pull-up.</li>'}</ul></div>`;
    const cps = [[4, 2.45], [8, 2.55], [12, 2.6], [13, 2.65], [14, 2.7]];
    h += `<h2>Checkpoint</h2><div class="card"><ul class="list">${cps.map(([n, kmT]) => {
      const tt = S.tests.filter((x) => weekOf(x.date) === n);
      const r = tt.filter((x) => x.type === 'run').reduce((m, x) => Math.max(m, x.v), 0), p = tt.filter((x) => x.type === 'pu').reduce((m, x) => Math.max(m, x.v), 0);
      const ok = (v, g) => (v ? (v >= g ? '✅' : '❌') : '⏳');
      return `<li><span>Minggu ${n}</span><span class="sm">Lari ≥ ${km2(kmT)} ${ok(r, kmT)} · Pull-up ≥ ${P.W[n].pu} ${ok(p, P.W[n].pu)}</span></li>`;
    }).join('')}</ul></div>`;
    return h;
  }

  // ---------- Tab: Tubuh & nutrisi ----------
  const FOODS = [['Telur 1 btr', 6], ['Dada ayam 100 g', 30], ['Tempe 100 g', 19], ['Tahu 100 g', 8], ['Ikan 100 g', 22], ['Susu 250 ml', 8], ['Whey 1 scoop', 24], ['Nasi 1 porsi', 4]];
  function viewBody() {
    const td = todayStr(), items = S.protein[td] || [], tot = items.reduce((a, b) => a + b.g, 0);
    const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    const last3 = ws.slice(-3), avg = last3.length ? last3.reduce((a, b) => a + b.kg, 0) / last3.length : null;
    const low = avg !== null && last3.length >= 2 && avg < P.BASE.bw - 0.5;
    const hb = S.habit[td] || {};
    const pct = Math.min(100, (tot / 100) * 100);
    let h = `<div class="card"><div class="row sp"><b>Protein hari ini</b><b>${tot} g <span class="mut sm">/ 100–125 g</span></b></div>
      <div class="bar" style="margin:8px 0"><i style="width:${pct}%;${tot > 125 ? 'background:var(--warn)' : ''}"></i></div>
      <div class="sm mut">${tot < 100 ? 'Kurang ' + (100 - tot) + ' g untuk batas bawah.' : tot <= 125 ? 'Di zona target 👍' : 'Sudah melewati 125 g, cukup.'} Nilai makanan di bawah hanya perkiraan; sesuaikan dengan label kemasan.</div>
      <div class="qa">${FOODS.map((f, i) => `<button class="sm" data-food="${i}">+${f[1]} g · ${esc(f[0])}</button>`).join('')}</div>
      <div class="frm"><input type="text" id="p-n" placeholder="Nama makanan"><input type="text" id="p-g" placeholder="Protein (g)" inputmode="decimal"><button class="full ghost" data-act="addprot">Tambah manual</button></div>
      <ul class="list">${items.map((x, i) => `<li><span>${esc(x.n)}</span><span>${x.g} g <button class="ghost sm" data-delprot="${i}">✕</button></span></li>`).join('')}</ul></div>
      <div class="card"><b>Kebiasaan hari ini</b>
      <label class="row" style="margin-top:8px"><input type="checkbox" data-habit="kal" ${hb.kal ? 'checked' : ''}> Kalori cukup (surplus tipis tercapai)</label>
      <label class="row" style="margin-top:6px"><input type="checkbox" data-habit="tdr" ${hb.tdr ? 'checked' : ''}> Tidur ≥ 7 jam</label></div>
      <div class="card"><b>Protein 7 hari terakhir</b><div class="mini" style="margin-top:8px">${Array.from({ length: 7 }, (_, i) => { const d = P.ds(P.addDays(new Date(), i - 6)); const g = (S.protein[d] || []).reduce((a, b) => a + b.g, 0); return `<div><i style="height:${Math.min(60, g * 0.5)}px;${g >= 100 ? '' : 'background:var(--mut)'}"></i>${g || '·'}</div>`; }).join('')}</div></div>`;
    h += `<h2>Berat badan</h2>`;
    if (low) h += `<div class="card warn"><b>⚠️ Rata-rata berat turun di bawah ${P.BASE.bw - 0.5} kg.</b><div class="sm">Tujuan program: berat tidak turun. Tambah ±200–300 kcal/hari (nasi, susu, kacang) dan cek protein.</div></div>`;
    h += `<div class="card"><div class="frm"><input type="date" id="w-date" value="${td}"><input type="text" inputmode="decimal" id="w-kg" placeholder="kg, mis. 63,5"><button class="full" data-act="addw">Simpan berat</button></div>`;
    if (ws.length) {
      const d0 = ws[0].date, mx = Math.max(1, dayDiff(ws[ws.length - 1].date, d0));
      const ys = ws.map((w) => w.kg), y0 = Math.floor(Math.min(P.BASE.bw - 1.5, ...ys)), y1 = Math.ceil(Math.max(P.BASE.bw + 1.5, ...ys));
      h += `<div style="margin-top:10px">${chart({ x0: 0, x1: mx, y0, y1, dec: 1, aria: 'Grafik berat badan', hl: [{ y: P.BASE.bw, t: '63,5', c: 'var(--warn)' }], series: [{ pts: ws.map((w) => [dayDiff(w.date, d0), w.kg]), c: 'var(--acc)', dots: true }] })}</div>`;
    }
    h += `<ul class="list" style="margin-top:8px">${ws.slice().reverse().slice(0, 8).map((w) => `<li><span>${w.date}</span><span><b>${String(w.kg).replace('.', ',')} kg</b> <button class="ghost sm" data-delw="${w.id}">✕</button></span></li>`).join('') || '<li class="mut">Awal: 63,5 kg (TB 175 cm). Timbang pagi hari, kondisi sama.</li>'}</ul></div>`;
    return h;
  }

  // ---------- Tab: Alat ----------
  const tm = { end: 0, fired: true, int: null, ctx: null };
  function beep() {
    try {
      const a = tm.ctx; if (!a) return;
      [0, 0.35].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t + 0.3); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.3); });
    } catch (e) { /* abaikan */ }
  }
  function tick() {
    const left = Math.max(0, Math.ceil((tm.end - Date.now()) / 1000));
    const el = document.getElementById('tm');
    if (el) { el.textContent = P.mmss(left); el.classList.toggle('end', left === 0 && tm.end > 0); }
    if (left === 0 && !tm.fired) { tm.fired = true; clearInterval(tm.int); beep(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); toast('Istirahat selesai, lanjut set berikutnya!'); }
  }
  function startTimer(s) {
    try { tm.ctx = tm.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (tm.ctx.state === 'suspended') tm.ctx.resume(); } catch (e) { /* abaikan */ }
    tm.end = Date.now() + s * 1000; tm.fired = false; clearInterval(tm.int); tm.int = setInterval(tick, 250); tick();
  }
  function viewTools() {
    const left = Math.max(0, Math.ceil((tm.end - Date.now()) / 1000));
    return `<div class="card"><b>⏱ Timer istirahat antar set</b><div class="timer" id="tm">${P.mmss(left)}</div>
      <div class="qa" style="justify-content:center">${[[60, '1:00'], [90, '1:30'], [120, '2:00'], [180, '3:00']].map((x) => `<button data-timer="${x[0]}">${x[1]}</button>`).join('')}<button class="ghost" data-timer="0">Reset</button></div>
      <div class="sm mut" style="text-align:center">Pull-up 2–3 mnt · aksesori 60–90 dtk · interval lari 60–90 dtk. Biarkan layar tetap menyala.</div></div>
      <div class="card"><b>🧮 Kalkulator pace 12 menit</b>
      <div class="frm" style="margin-top:8px"><label class="sm mut">Jarak (km)<input type="text" inputmode="decimal" id="pc-km" placeholder="2,7"></label><label class="sm mut">Pace (mm:ss /km)<input type="text" id="pc-pace" placeholder="4:26"></label></div>
      <div id="pc-out" class="sm" style="margin-top:8px">Isi salah satu kolom.</div></div>
      <div class="card"><b>🏁 Panduan split interval 400 m</b><ul class="list">${[['5:00', 'M1'], ['4:50', 'M2'], ['4:40', 'M4'], ['4:30', 'M6'], ['4:25', 'M9'], ['4:20', 'M11']].map((x) => { const sec = +x[0].split(':')[0] * 60 + +x[0].split(':')[1]; return `<li><span>${x[1]} · ${x[0]}/km</span><b>${P.mmss(sec * 0.4)} / 400 m · ${P.mmss(sec * 0.2)} / 200 m</b></li>`; }).join('')}</ul></div>`;
  }
  function pace() {
    const km = num($('#pc-km').value), ps = $('#pc-pace').value.trim(), out = $('#pc-out');
    const m = /^(\d+):(\d{1,2})$/.exec(ps);
    if (document.activeElement && document.activeElement.id === 'pc-km' && km > 0) out.innerHTML = `Jarak <b>${km2(km)} km</b> dalam 12 mnt = pace <b>${P.mmss(720 / km)}/km</b> · 400 m ≈ ${P.mmss((720 / km) * 0.4)}`;
    else if (m) { const sec = +m[1] * 60 + +m[2]; if (sec > 0) out.innerHTML = `Pace <b>${ps}/km</b> selama 12 mnt = <b>${km2(720 / sec)} km</b> · 400 m ≈ ${P.mmss(sec * 0.4)}`; }
    else if (km > 0) out.innerHTML = `Jarak <b>${km2(km)} km</b> = pace <b>${P.mmss(720 / km)}/km</b>`;
  }

  // ---------- Tab: Setelan ----------
  let deferred = null;
  function viewSettings() {
    return `<div class="card"><b>Tampilan</b><div class="qa"><button data-theme="">Ikuti sistem</button><button data-theme="dark">Gelap</button><button data-theme="light">Terang</button></div></div>
      <div class="card"><b>Pasang di HP</b><p class="sm mut">${deferred ? 'Tekan tombol untuk memasang aplikasi.' : 'Chrome Android: menu ⋮ → “Instal aplikasi” / “Tambahkan ke layar utama”.'}</p>${deferred ? '<button data-act="install">Instal aplikasi</button>' : ''}</div>
      <div class="card"><b>Cadangan data</b><p class="sm mut">Data tersimpan di browser HP ini saja. Ekspor berkala (mis. tiap Minggu) supaya aman kalau data browser terhapus.</p>
      <div class="qa"><button data-act="export">Ekspor JSON</button><button class="ghost" data-act="import">Impor JSON</button></div><input type="file" id="imp" accept="application/json" hidden></div>
      <div class="card"><b>Aturan program</b><ul class="sm mut" style="padding-left:18px"><li>Berat badan jangan turun; surplus kalori tipis; protein 100–125 g/hari.</li><li>Les Selasa, Kamis, Sabtu 16.30–20.00 mulai 4 Jan 2027 (siap-siap 15.30). Easy run Selasa wajib pagi 06.00–06.45.</li><li>Target realistis perlu dijaga: pull-up 3 → 15 itu sangat ambisius. Jalur target ada di tab Statistik; kalau checkpoint meleset, sesuaikan, jangan dipaksa.</li><li>Pace tempo ~4:40/km dicapai bertahap (mulai 5:20/km di M1), karena lebih cepat dari pace tes awal 5:00/km.</li></ul></div>
      <div class="card"><b>Zona bahaya</b><p class="sm mut">Hapus semua ceklis, catatan, dan data.</p><button class="danger" data-act="reset">Reset semua data</button></div>`;
  }

  // ---------- render ----------
  const TABS = { program: viewProgram, stats: viewStats, body: viewBody, tools: viewTools, set: viewSettings };
  function render() {
    const open = new Set([...document.querySelectorAll('details.more[open]')].map((d) => d.dataset.d));
    const y = window.scrollY;
    $('#view').innerHTML = TABS[ui.tab]();
    open.forEach((d) => { const el = document.querySelector(`details.more[data-d="${d}"]`); if (el) el.open = true; });
    window.scrollTo(0, y);
    document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === ui.tab));
    const t = totals(), cw = currentWeek(), dleft = dayDiff(END, todayStr());
    $('#hsub').textContent = (cw === 0 ? 'Transisi' : 'Minggu ' + cw) + ' · ' + t.pct + '% selesai' + (dleft >= 0 ? ' · tes akhir H-' + dleft : '');
    $('#hbar').style.width = t.pct + '%';
    if (ui.tab === 'tools') tick();
  }

  // ---------- event ----------
  const view = $('#view');
  view.addEventListener('change', (e) => {
    const t = e.target, d = t.dataset;
    if (d.ck) { toggle(d.ck, t.checked); }
    else if (d.note !== undefined) { S.notes[d.d] = t.value; save(); }
    else if (d.cond) {
      const c = (S.cond[d.d] = S.cond[d.d] || {});
      if (d.cond === 'e') { if (t.value) c.e = +t.value; else delete c.e; }
      else if (t.value === '') delete c.s; else c.s = t.value === '1';
      save(); render();
    } else if (d.sun !== undefined) {
      if (t.value) S.sunOpt[d.sun] = t.value; else delete S.sunOpt[d.sun];
      save(); render();
    } else if (d.habit) { const h = (S.habit[todayStr()] = S.habit[todayStr()] || {}); h[d.habit] = t.checked; save(); }
    else if (t.id === 'imp') { importFile(t.files[0]); }
  });
  view.addEventListener('input', (e) => { if (e.target.id === 'pc-km' || e.target.id === 'pc-pace') pace(); });
  function toggle(date, on) { if (on) S.checks[date] = true; else delete S.checks[date]; save(); render(); }

  view.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.wk !== undefined) { ui.week = +d.wk; render(); window.scrollTo(0, 0); }
    else if (d.tg) toggle(d.tg, !S.checks[d.tg]);
    else if (d.timer !== undefined) { +d.timer ? startTimer(+d.timer) : (clearInterval(tm.int), tm.end = 0, tm.fired = true, render()); }
    else if (d.food !== undefined) { const f = FOODS[+d.food], k = todayStr(); (S.protein[k] = S.protein[k] || []).push({ n: f[0], g: f[1] }); save(); render(); }
    else if (d.delprot !== undefined) { S.protein[todayStr()].splice(+d.delprot, 1); save(); render(); }
    else if (d.deltest) { S.tests = S.tests.filter((x) => x.id !== d.deltest); save(); render(); }
    else if (d.delw) { S.weights = S.weights.filter((x) => x.id !== d.delw); save(); render(); }
    else if (d.theme !== undefined) { S.theme = d.theme || null; save(); applyTheme(); }
    else if (d.act === 'addprot') {
      const n = $('#p-n').value.trim() || 'Lainnya', g = num($('#p-g').value);
      if (!(g > 0)) return toast('Isi gram protein dulu');
      const k = todayStr(); (S.protein[k] = S.protein[k] || []).push({ n, g: Math.round(g) }); save(); render();
    } else if (d.act === 'addw') {
      const kg = num($('#w-kg').value), date = $('#w-date').value;
      if (!(kg > 30 && kg < 200) || !date) return toast('Isi tanggal dan berat yang valid');
      S.weights.push({ id: uid(), date, kg: Math.round(kg * 10) / 10 }); save(); render();
    } else if (d.act === 'addtest') {
      const type = $('#t-type').value, v = num($('#t-val').value), date = $('#t-date').value;
      if (!(v > 0) || !date) return toast('Isi hasil dan tanggal');
      if (type === 'run' && (v < 1 || v > 5)) return toast('Jarak lari 12 menit dalam km, mis. 2,45');
      S.tests.push({ id: uid(), date, type, v }); save(); render(); toast('Hasil tes tersimpan');
    } else if (d.act === 'export') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
      a.download = 'program-latihan-backup-' + todayStr() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } else if (d.act === 'import') $('#imp').click();
    else if (d.act === 'reset') { if (confirm('Hapus SEMUA data? Tidak bisa dibatalkan.')) { S = defaults(); save(); applyTheme(); render(); toast('Data direset'); } }
    else if (d.act === 'install' && deferred) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; render(); }); }
  });
  function importFile(f) {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const o = JSON.parse(r.result); if (typeof o !== 'object' || !o || !o.checks) throw 0; S = Object.assign(defaults(), o); save(); applyTheme(); render(); toast('Data berhasil diimpor'); } catch (e) { toast('File cadangan tidak valid'); } };
    r.readAsText(f);
  }
  $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { ui.tab = b.dataset.tab; render(); window.scrollTo(0, 0); } });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (ui.tab === 'set') render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { ui.week = ui.week; render(); } });

  applyTheme(); render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
