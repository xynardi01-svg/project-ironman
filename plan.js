/* Data program latihan 14 minggu. Semua tanggal lokal (Asia/Jakarta). */
(function () {
  const DAY = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const W1_START = new Date(2026, 11, 21); // Senin 21 Des 2026
  const LES_START = new Date(2027, 0, 4); // Senin 4 Jan 2027

  const pad = (n) => String(n).padStart(2, '0');
  const ds = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const label = (d) => d.getDate() + ' ' + MON[d.getMonth()];
  const mmss = (s) => {
    const t = Math.round(s);
    return Math.floor(t / 60) + ':' + pad(t % 60);
  };

  const BASE = { run: 2.4, pu: 3, bw: 63.5 };
  const GOAL = { run: 2.7, pu: 15 };

  const PHASES = [
    { id: 'adaptasi', name: 'Fase Adaptasi', weeks: [1, 2], color: '#38bdf8',
      desc: 'Pengenalan alat gym, bangun kebiasaan. M1 intensitas 70–80%, M2 masuk intensitas penuh.' },
    { id: 'overload', name: 'Fase Progressive Overload', weeks: [3, 4, 5, 6, 7, 8, 9, 10, 11], color: '#34d399',
      desc: 'Naikkan volume, beban, dan kecepatan bertahap. M7 = minggu ringan untuk pemulihan.' },
    { id: 'simulasi', name: 'Fase Simulasi Tes', weeks: [12, 13], color: '#fbbf24',
      desc: 'Latihan tes lari 12 menit dan pull-up maksimal dalam kondisi segar.' },
    { id: 'taper', name: 'Fase Tapering / Deload', weeks: [14], color: '#a78bfa',
      desc: 'Volume turun, tubuh segar. Tes akhir di akhir minggu.' },
  ];
  const PHASE_TRANSISI = { id: 'transisi', name: 'Fase Transisi (Pemulihan)', color: '#94a3b8',
    desc: 'Pulihkan diri dari tes lari maksimal terakhir sebelum Minggu ke-1.' };

  // Parameter per minggu. int = [jumlah rep, detik per 400 m, istirahat]
  const W = [null,
    { int: [4, 120, '2:00'], tempo: [15, '5:20'], plank: '3×30 dtk', pull: '4×2', lat: '3×12 (ringan)', row: '3×12 (ringan)', curl: '2×12',
      neg: '3×3 (turun 3 dtk)', ass: '3×6', push: 'Push-up 3×8', leg: ['Goblet squat 2×10 (beban ringan 6–8 kg)', 'Lunges 2×8/kaki (tanpa beban)'], pu: 3,
      tgt: 'Selesai semua sesi dengan teknik rapi, tanpa memaksa. Kenali alat gym.' },
    { int: [5, 116, '1:30'], tempo: [15, '5:00'], plank: '3×35 dtk', pull: '5×2', lat: '3×10–12', row: '3×12', curl: '3×12',
      neg: '3×4 (turun 4 dtk)', ass: '3×8', push: 'Push-up 3×10', leg: ['Goblet squat 3×10', 'Lunges 2×10/kaki'], pu: 4,
      tgt: 'Intensitas penuh dimulai. Semua sesi tuntas, pace interval stabil.' },
    { int: [6, 114, '1:30'], tempo: [15, '4:55'], plank: '3×40 dtk', pull: '5×3', lat: '4×10', row: '3×10–12', curl: '3×10–12',
      neg: '4×3 (turun 5 dtk)', ass: '3×8', push: 'Bench press 3×10 (beban ringan)', leg: ['Goblet squat 3×12', 'Lunges 3×10/kaki'], pu: 4,
      tgt: 'Masa les aktif mulai: Selasa lari pagi 06.00–06.45.' },
    { int: [6, 112, '1:30'], test: { km: '2,45', pace: '4:54', label: 'Cek Progres: Tes Lari 12 Menit' }, plank: '3×45 dtk', pull: '4×3 + 1 set maks (tes)', lat: '4×10', row: '3×10–12', curl: '3×10–12',
      neg: '4×3 (turun 5 dtk)', ass: '4×6', push: 'Bench press 3×10', leg: null, pu: 5,
      tgt: 'Checkpoint 1: lari 12 mnt ≥ 2,45 km, pull-up maks ≥ 5.' },
    { int: [7, 110, '1:30'], tempo: [17, '4:50'], plank: '3×50 dtk', pull: '6×3', lat: '4×8–10', row: '4×10', curl: '3×10–12',
      neg: '4×4 (turun 5 dtk)', ass: '4×8', push: 'Bench press 3×8–10', leg: ['Goblet squat 3×12', 'Lunges 3×10/kaki'], pu: 6,
      tgt: 'Pace tempo turun ke 4:50/km, pull-up maks naik jadi 6.' },
    { int: [8, 108, '1:30'], tempo: [18, '4:48'], plank: '3×55 dtk', pull: '6×4', lat: '4×8–10', row: '4×10', curl: '3×10–12',
      neg: '4×4 (turun 5 dtk)', ass: '4×8', push: 'Bench press 3×8–10', leg: ['Goblet squat 3×12', 'Lunges 3×10/kaki'], pu: 7,
      tgt: 'Volume puncak blok pertama. Rep interval terakhir tetap ≤ target + 3 dtk.' },
    { int: [5, 110, '1:30'], tempo: [15, '4:50'], plank: '3×45 dtk', pull: '4×4', lat: '3×10', row: '3×10', curl: '2×12',
      neg: '3×3 (turun 3 dtk)', ass: '3×8', push: 'Bench press 3×8', leg: ['Goblet squat 2×10', 'Lunges 2×8/kaki'], pu: 7,
      tgt: 'MINGGU RINGAN (volume ±25% lebih rendah). Pulihkan tubuh, jangan tambah beban.' },
    { int: [8, 107, '1:15'], test: { km: '2,55', pace: '4:42', label: 'Cek Progres: Tes Lari 12 Menit' }, plank: '3×60 dtk', pull: '5×4 + 1 set maks (tes)', lat: '4×8', row: '4×8–10', curl: '3×8–10',
      neg: '4×5 (turun 5 dtk)', ass: '4×8', push: 'Bench press 4×6–8', leg: null, pu: 8,
      tgt: 'Checkpoint 2: lari 12 mnt ≥ 2,55 km, pull-up maks ≥ 8.' },
    { int: [8, 106, '1:15'], tempo: [19, '4:43'], plank: '3×60 dtk + side plank 2×30 dtk', pull: '6×4', lat: '4×8', row: '4×8–10', curl: '3×8–10',
      neg: '4×5 (turun 5 dtk)', ass: '4×10', push: 'Bench press 4×6–8', leg: ['Goblet squat 3×12', 'Lunges 2×10/kaki'], pu: 9,
      tgt: 'Interval di pace target tes (4:25/km). Pull-up maks 9.' },
    { int: [8, 105, '1:15'], tempo: [20, '4:40'], plank: '3×65 dtk + side plank 2×35 dtk', pull: '5×5', lat: '4×6–8', row: '4×8', curl: '3×8–10',
      neg: '5×4 (turun 5 dtk)', ass: '4×10', push: 'Bench press 4×6–8', leg: ['Goblet squat 3×12', 'Lunges 2×10/kaki'], pu: 10,
      tgt: 'Tempo 20 menit di ~4:40/km. Pull-up maks 10.' },
    { int: [8, 104, '1:30'], tempo: [20, '4:40'], plank: '3×70 dtk + side plank 2×40 dtk', pull: '5×6', lat: '4×6–8', row: '4×8', curl: '3×8–10',
      neg: '5×5 (turun 5 dtk)', ass: '4×10', push: 'Bench press 4×6–8', leg: ['Goblet squat 3×10', 'Lunges 2×10/kaki'], pu: 11,
      tgt: 'Puncak beban latihan. Setelah ini volume dikurangi untuk simulasi tes.' },
    { int: [6, 106, '1:30'], test: { km: '2,60', pace: '4:37', label: 'Simulasi Tes Lari 12 Menit', sim: true }, plank: '3×60 dtk', pull: 'Simulasi: 1 set maks (segar), lalu 4×5', lat: '3×8', row: '3×10', curl: '2×10',
      neg: '4×4 (turun 5 dtk)', ass: '3×8', push: 'Bench press 3×8', leg: null, pu: 12,
      tgt: 'Simulasi 1: lari 12 mnt ≥ 2,60 km, pull-up maks ≥ 12.' },
    { int: [5, 106, '1:30'], test: { km: '2,65', pace: '4:32', label: 'Simulasi Tes Lari 12 Menit', sim: true }, plank: '3×60 dtk', pull: 'Simulasi: 1 set maks (segar), lalu 3×5', lat: '3×8', row: '3×10', curl: '2×10',
      neg: '3×4 (turun 5 dtk)', ass: '3×6', push: 'Bench press 3×8 (ringan)', leg: null, pu: 13,
      tgt: 'Simulasi 2: lari 12 mnt ≥ 2,65 km, pull-up maks ≥ 13.' },
    { int: [4, 110, '1:30'], test: { km: '2,70', pace: '4:26', label: 'TES AKHIR: Lari 12 Menit', final: true }, plank: '2×45 dtk', pull: '3×4 (ringan)', lat: '2×10 (ringan)', row: '2×10 (ringan)', curl: '2×10',
      neg: '—', ass: '—', push: '—', leg: null, pu: 15,
      tgt: 'TARGET AKHIR: lari 12 mnt = 2,7 km (4:26/km), pull-up maks = 15.' },
  ];

  const SUN_OPTS = [
    { k: 'pagi', t: 'Acara pagi–12.00 siang', v: 'Geser Tempo Run ke Minggu sore (16.00–16.30) setelah istirahat siang. Latihan kaki dihapus.' },
    { k: 'siang', t: 'Acara siang/sore', v: 'Geser Tempo Run ke Minggu pagi (06.00–06.30). Latihan kaki dihapus.' },
    { k: 'penuh', t: 'Acara seharian penuh', v: 'Pindahkan Tempo Run ke Sabtu pagi (06.00–06.30). Minggu istirahat penuh.' },
    { k: 'mendadak', t: 'Acara mendadak (terlewat)', v: 'Jangan digabung ke Senin. Langsung lanjut jadwal Interval Senin.' },
  ];

  const phaseOf = (n) => (n === 0 ? PHASE_TRANSISI : PHASES.find((p) => p.weeks.includes(n)));
  const hasLes = (d) => d >= LES_START && [1, 3, 5].includes((d.getDay() + 6) % 7); // Sel, Kam, Sab

  function mondayOf(n) { return addDays(W1_START, 7 * (n - 1)); }

  function sundayRow(n, date, opt) {
    const p = W[n];
    const row = { kind: 'train', sun: true };
    if (p.test) {
      const t = p.test;
      row.focus = t.label;
      row.detail = [
        'Pemanasan jogging 10 mnt + drill + 3× strides pendek',
        t.final ? 'Lari 12 menit, kerahkan semua tenaga, bagi pace rata' : 'Lari 12 menit all-out terkontrol, bagi pace rata (jangan start terlalu cepat)',
        'Catat jarak lalu isi di tab Statistik → Catat tes',
        'Cooldown jalan/jog 5–10 mnt',
      ];
      row.target = `${t.km} km dalam 12 mnt (≈ ${t.pace}/km)`;
    } else {
      row.focus = 'Tempo Run' + (p.leg ? ' + Otot Kaki Ringan' : '');
      row.detail = [
        'Pemanasan 10 mnt jog ringan',
        `Tempo ${p.tempo[0]} menit @ ~${p.tempo[1]}/km${n === 1 ? ' (intensitas 70–80%)' : ''}`,
        'Cooldown 5–10 mnt',
      ];
      if (p.leg) p.leg.forEach((l) => row.detail.push(l));
      row.target = `Tempo ${p.tempo[0]} mnt tuntas di pace ${p.tempo[1]} ±5 dtk`;
    }
    row.opt = opt;
    return row;
  }

  function buildWeek(n) {
    if (n === 0) {
      const sat = new Date(2026, 11, 19), sun = new Date(2026, 11, 20);
      return [
        { day: 'Sabtu', date: ds(sat), lbl: label(sat), kind: 'rest', focus: 'Istirahat Penuh', detail: ['Hari terakhir les. Tidur cukup, makan dan minum cukup, tanpa latihan.'], target: 'Pulih' },
        { day: 'Minggu', date: ds(sun), lbl: label(sun), kind: 'train', sun: false, focus: 'Tes Pemulihan: Easy Run Ringan',
          detail: ['Easy run 20–25 mnt, pace 6:00–6:30/km', 'Tanpa tempo run, tanpa beban kaki', 'Hentikan jika sesak berlebih atau pusing'], target: 'Selesai tanpa sesak berlebih' },
      ];
    }
    const p = W[n];
    const mon = mondayOf(n);
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i);
      const base = { day: DAY[i], date: ds(d), lbl: label(d), les: hasLes(d), week: n };
      let r;
      if (i === 0) {
        const [reps, sec, rest] = p.int;
        r = { kind: 'train', focus: 'Lari Interval 400 m + Core',
          detail: [
            'Pemanasan 10 mnt jog + drill dinamis',
            `${reps}×400 m @ ${mmss(sec)} per 400 m (≈ ${mmss(sec * 2.5)}/km)${n === 1 ? ', intensitas 70–80%' : ''}`,
            `Istirahat jog/jalan ${rest} antar rep, cooldown 5 mnt`,
            `Core: Plank ${p.plank}`,
          ],
          target: `${reps} rep ≤ ${mmss(sec)} (selisih antar rep ≤ 3 dtk)` };
      } else if (i === 1) {
        const mins = n === 14 ? 20 : 30;
        const waktu = hasLes(d) ? 'WAJIB pagi 06.00–06.45 (les 16.30–20.00)' : 'Jam fleksibel (masa libur les)';
        r = { kind: 'train', focus: 'Easy Run',
          detail: [`Easy run ${mins} menit, pace 5:50–6:20/km (masih bisa ngobrol)`, waktu].concat(n === 1 ? ['Boleh 25 mnt jika masih capek'] : []),
          target: 'Napas nyaman, pace tidak lebih cepat dari 5:50/km' };
      } else if (i === 2) {
        const cek = n === 4 || n === 8;
        const sim = n === 12 || n === 13;
        const det = [
          `Pull-up reguler ${p.pull} (sisakan 1–2 rep, jangan sampai gagal)`,
          `Lat pulldown ${p.lat}`,
          `Seated cable row ${p.row}`,
          `Bicep curl ${p.curl}`,
          'Istirahat: pull-up 2–3 mnt, lainnya 60–90 dtk',
        ];
        if (n === 1) det.push('M1: kenali alat, pakai beban ringan, fokus teknik');
        r = { kind: 'train', focus: 'Gym Hari 1: Pull-Up & Punggung' + (cek ? ' + Tes Max' : sim ? ' (Simulasi Tes Max)' : ''),
          detail: det, target: cek || sim ? `Pull-up maksimal ≥ ${p.pu} rep` : `Semua set tuntas, target maks minggu ini ≥ ${p.pu}` };
      } else if (i === 3) {
        r = { kind: 'rest', focus: 'Istirahat Penuh', detail: ['Rest day total. Fokus tidur 7–9 jam, protein 100–125 g.'], target: 'Pulih' };
      } else if (i === 4) {
        if (n === 14) {
          r = { kind: 'train', focus: 'Tes Akhir Pull-Up Maksimal',
            detail: ['Pemanasan bahu, 2 set ringan 3–5 rep', '1 set pull-up maksimal (form bersih: dagu lewat palang, lengan lurus)', 'Selesai, tidak ada latihan tambahan'],
            target: 'Pull-up maksimal = 15 rep' };
        } else {
          r = { kind: 'train', focus: 'Gym Hari 2: Volume Pull-Up & Upper Body',
            detail: [
              `Negative pull-up ${p.neg}`,
              `Assisted pull-up ${p.ass}` + (n > 1 ? ' (kurangi bantuan 5 kg bila semua rep lancar)' : ''),
              p.push,
              'Istirahat: 90–120 dtk',
            ],
            target: 'Semua set tuntas, negatif terkontrol tanpa jatuh' };
        }
      } else if (i === 5) {
        r = { kind: 'rest', focus: 'Istirahat Penuh', detail: ['Rest day total.'], target: 'Pulih' };
      } else {
        r = sundayRow(n, d, true);
      }
      out.push(Object.assign(base, r));
    }
    return out;
  }

  const WEEKS = [];
  for (let n = 0; n <= 14; n++) {
    const ph = phaseOf(n);
    const info = { n, phase: ph, days: buildWeek(n) };
    if (n === 0) {
      info.title = 'Minggu 0 · Transisi'; info.range = '19–20 Des 2026';
      info.summary = 'Sabtu istirahat penuh, Minggu easy run pemulihan. Belum ada tempo run atau beban kaki.';
    } else {
      const m = mondayOf(n), s = addDays(m, 6);
      info.title = 'Minggu ' + n; info.range = label(m) + ' – ' + label(s) + ' ' + s.getFullYear();
      info.summary = W[n].tgt; info.pu = W[n].pu;
    }
    WEEKS.push(info);
  }

  // Terapkan pilihan acara hari Minggu (opt: pagi|siang|penuh|mendadak) ke minggu n
  function effective(n, sunOpt) {
    const wk = WEEKS[n];
    const days = wk.days.map((d) => Object.assign({}, d, { detail: d.detail.slice() }));
    if (n === 0) return days;
    const sun = days[6], sat = days[5];
    const o = sunOpt && sunOpt[sun.date];
    if (!o) return days;
    const o2 = SUN_OPTS.find((x) => x.k === o);
    sun.note = 'Opsi aktif: ' + o2.t;
    const tempoOnly = (row) => {
      row.detail = row.detail.filter((l) => !/^(Goblet|Lunges)/.test(l));
      row.focus = row.focus.replace(' + Otot Kaki Ringan', '');
    };
    if (o === 'pagi') {
      tempoOnly(sun);
      sun.detail.unshift('JADWAL BARU: Minggu sore 16.00–16.30 (setelah istirahat siang)');
    } else if (o === 'siang') {
      tempoOnly(sun);
      sun.detail.unshift('JADWAL BARU: Minggu pagi 06.00–06.30');
    } else if (o === 'penuh') {
      const moved = Object.assign({}, sun, { detail: sun.detail.slice() });
      tempoOnly(moved);
      moved.detail.unshift('PINDAHAN dari Minggu: Sabtu pagi 06.00–06.30');
      Object.assign(sat, { kind: 'train', focus: moved.focus + ' (pindahan)', detail: moved.detail, target: moved.target });
      Object.assign(sun, { kind: 'rest', focus: 'Istirahat Penuh (acara seharian)', detail: ['Tempo run sudah dipindah ke Sabtu pagi.'], target: 'Pulih' });
    } else if (o === 'mendadak') {
      Object.assign(sun, { kind: 'skip', focus: 'Terlewat (acara mendadak)', detail: ['Tidak digabung ke Senin. Langsung lanjut Interval Senin sesuai jadwal.'], target: '—' });
    }
    return days;
  }

  window.PLAN = {
    WEEKS, PHASES, SUN_OPTS, BASE, GOAL, W, DAY,
    ds, label, mmss, phaseOf, effective, hasLes, addDays,
    START: W1_START, LES_START,
    PRE_START: new Date(2026, 11, 19), END: addDays(mondayOf(14), 6),
    // Kurva target (untuk grafik): [minggu, nilai]
    RUN_PATH: [[0, 2.4], [4, 2.45], [8, 2.55], [12, 2.6], [13, 2.65], [14, 2.7]],
    PU_PATH: [[0, 3]].concat(W.slice(1).map((p, i) => [i + 1, p.pu])),
  };
})();
