/* Datos ficticios de la demo. Todo se genera con una semilla fija para que la demo sea siempre igual. */
(function () {
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = rng(20261130);
  const pick = a => a[Math.floor(R() * a.length)];

  const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const DAYS_LONG = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const HOURS = []; for (let h = 7; h <= 20; h++) HOURS.push(h);
  const MONTHS = ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'];

  const SPECS = [
    { id: 'natacion', name: 'Natación', color: '#27c4ff', cap: 12, wd: [7, 8, 18, 19, 20], sat: [9, 10], price: 42, desc: 'Piscina de 4 carriles, 3 nadadores por carril.' },
    { id: 'spinning', name: 'Spinning', color: '#ff4a2b', cap: 14, wd: [7, 8, 13, 18, 19, 20], sat: [10, 11], price: 38, desc: 'Sala con 14 bicicletas y pantalla de ritmo.' },
    { id: 'zumba', name: 'Zumba', color: '#ff3da0', cap: 20, wd: [9, 10, 18, 19, 20], sat: [10, 11], price: 34, desc: 'Pista de baile para 20 personas.' },
    { id: 'yoga', name: 'Yoga', color: '#a78bfa', cap: 12, wd: [8, 9, 17, 18, 19], sat: [9, 10], price: 36, desc: 'Sala con 12 esterillas.' }
  ];
  const spec = id => SPECS.find(s => s.id === id);

  const INSTR = [
    ['Lucía Ferrer', 'natacion', 24], ['Marcos Vidal', 'natacion', 22], ['Irene Soto', 'natacion', 21],
    ['Daniel Ortega', 'spinning', 23], ['Paula Navarro', 'spinning', 21],
    ['Carla Mendoza', 'zumba', 20], ['Hugo Salinas', 'zumba', 19],
    ['Elena Rivas', 'yoga', 22], ['Sergio Campos', 'yoga', 20]
  ].map((a, i) => ({ id: 'i' + (i + 1), name: a[0], spec: a[1], rate: a[2], since: 2019 + (i % 6), contract: i % 3 === 2 ? 'Autónomo' : 'Contrato parcial', email: a[0].split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@dragonessport.demo', rating: (4.5 + (i % 5) * 0.1).toFixed(1), status: 'activo' }));

  const FIRST = ['Álvaro', 'Beatriz', 'Carlos', 'Diana', 'Eduardo', 'Fátima', 'Gonzalo', 'Helena', 'Iván', 'Julia', 'Kevin', 'Laura', 'Mario', 'Noelia', 'Óscar', 'Patricia', 'Raúl', 'Sara', 'Tomás', 'Úrsula', 'Víctor', 'Wendy', 'Ximena', 'Yago', 'Zoe', 'Adrián', 'Bárbara', 'Cristian', 'Dolores', 'Emilio', 'Gloria', 'Ismael', 'Lorena', 'Nicolás', 'Rocío', 'Samuel'];
  const LAST = ['García', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Gómez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Alonso', 'Gutiérrez', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil'];
  const COLORS = ['#27c4ff', '#ff4a2b', '#ff3da0', '#a78bfa', '#2ee59d', '#ffb02e', '#5eead4', '#f472b6', '#fb923c', '#60a5fa'];

  const peak = h => (h === 7 || h === 8 || h >= 18) ? 4 : 1;

  // ---- Clases (sesiones semanales) ----
  const classes = {};
  const ckey = (s, d, h) => s + '|' + d + '|' + h;
  SPECS.forEach(s => {
    const ins = INSTR.filter(i => i.spec === s.id);
    for (let d = 0; d < 6; d++) (d === 5 ? s.sat : s.wd).forEach(h => {
      classes[ckey(s.id, d, h)] = { spec: s.id, day: d, hour: h, instr: ins[(d * 3 + h) % ins.length].id, students: [] };
    });
  });

  // ---- Alumnos ----
  const students = [];
  const used = new Set();
  const N = 380;
  while (students.length < N) {
    const name = pick(FIRST) + ' ' + pick(LAST);
    if (used.has(name)) continue; used.add(name);
    const k = students.length;
    const nspec = R() < 0.35 ? 2 : 1;
    const specs = [pick(SPECS).id]; if (nspec === 2) { const o = pick(SPECS).id; if (o !== specs[0]) specs.push(o); }
    const pat = [[7, 8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19, 20]];
    const pats = R() < 0.3 ? [pat[0], pat[2]] : [pick(pat)];
    const days = []; for (let d = 0; d < 6; d++) if (R() < 0.62) days.push(d); if (!days.length) days.push(0, 2, 4);
    const avail = new Set();
    days.forEach(d => pats.forEach(p => p.forEach(h => { if (R() < 0.88) avail.add(d + '-' + h); })));
    const price = specs.reduce((t, id, i) => t + spec(id).price * (i ? 0.8 : 1), 0);
    const year = 2022 + Math.floor(R() * 5), mon = 1 + Math.floor(R() * 12);
    students.push({
      id: 's' + (k + 1), name, specs, price: Math.round(price), avail,
      email: name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + (k + 1) + '@correo.demo',
      phone: '6' + String(10000000 + Math.floor(R() * 89999999)),
      since: year + '-' + String(mon).padStart(2, '0'), status: R() < 0.05 ? 'pausa' : 'activo',
      freq: R() < 0.5 ? 3 : 4, color: COLORS[k % COLORS.length]
    });
  }

  // ---- Inscripción en clases: prioriza franjas pico y respeta disponibilidad ----
  students.forEach(st => {
    if (st.status === 'pausa') return;
    st.specs.forEach(sid => {
      const sp = spec(sid);
      const cands = Object.values(classes).filter(c => c.spec === sid && st.avail.has(c.day + '-' + c.hour))
        .map(c => ({ c, w: peak(c.hour) * (0.4 + R()) })).sort((a, b) => b.w - a.w);
      let n = 0;
      for (const x of cands) { if (n >= st.freq) break; if (x.c.students.length < sp.cap) { x.c.students.push(st.id); n++; } }
    });
  });

  // ---- Pagos ----
  const payments = []; let pid = 1;
  const METHODS = ['Domiciliación', 'Tarjeta', 'Bizum', 'Efectivo'];
  students.forEach(st => {
    MONTHS.forEach((m, mi) => {
      const last = mi === MONTHS.length - 1;
      if (st.status === 'pausa' && last) return;
      let status = 'pagado'; const r = R();
      if (last) status = r < 0.76 ? 'pagado' : r < 0.9 ? 'pendiente' : 'vencido';
      else if (mi === MONTHS.length - 2 && r < 0.04) status = 'vencido';
      payments.push({ id: 'p' + (pid++), student: st.id, month: m, amount: st.price, method: pick(METHODS), status, date: status === 'pagado' ? '2026-' + String(6 + mi).padStart(2, '0') + '-' + String(1 + Math.floor(R() * 9)).padStart(2, '0') : null });
    });
  });

  // ---- Nóminas (mes actual: noviembre) ----
  function payroll(i) {
    const cls = Object.values(classes).filter(c => c.instr === i.id);
    const weekly = cls.length, att = cls.reduce((t, c) => t + c.students.length, 0);
    const hours = Math.round(weekly * 4.3) + 30; // lectivas + apoyo y preparación
    const base = hours * i.rate, bonus = Math.round(att * 4.3 * 0.55);
    const gross = base + bonus, irpf = Math.round(gross * 0.15), ss = Math.round(gross * 0.0635);
    return { instr: i.id, hours, weekly, att, base, bonus, gross, irpf, ss, net: gross - irpf - ss, status: 'pendiente', history: [0.93, 0.96, 0.99, 0.97, 1.02].map((f, k) => ({ m: MONTHS[k], net: Math.round((gross - irpf - ss) * f) })) };
  }
  const payrolls = INSTR.map(payroll);

  window.DS = { DAYS, DAYS_LONG, HOURS, MONTHS, SPECS, spec, INSTR, students, classes, ckey, payments, payrolls, payroll, COLORS, peak, TODAY: 0 /* lunes 30 nov 2026 */ };
})();
