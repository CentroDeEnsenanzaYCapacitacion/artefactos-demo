/* Dragones Sport · Backoffice demo. Sin dependencias ni build. */
(function () {
  const D = window.DS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => Math.round(n).toLocaleString('es-ES') + ' €';
  const ini = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const hh = h => String(h).padStart(2, '0') + ':00';
  const stMap = {}; D.students.forEach(s => stMap[s.id] = s);
  const inMap = {}; D.INSTR.forEach(i => inMap[i.id] = i);
  const stu = id => stMap[id], ins = id => inMap[id];
  const NOV = 'Nov';
  const root = $('#view');
  const busiest = D.INSTR.map(i => [i, Object.values(D.classes).filter(c => c.instr === i.id && c.day === 0).length]).sort((a, b) => b[1] - a[1])[0][0].id;
  const state = { alumnos: { q: '', spec: 'all', n: 30 }, pagos: { q: '', st: 'all', m: NOV }, cal: { metric: 'disp', spec: 'all', sel: { d: 0, h: 18 } }, phone: null, teacher: busiest, tday: 0, att: new Set(), spec: {} };

  const IC = {
    dash: '<path d="M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z"/>',
    users: '<path d="M16 11a4 4 0 1 0-8 0m-5 9a7 7 0 0 1 14 0m2-9a3 3 0 0 0 0-6m3 15a6 6 0 0 0-4-5.6"/>',
    whistle: '<circle cx="9" cy="14" r="6"/><path d="M13 9l8-4v6l-4 1M9 11v3"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    pay: '<path d="M4 4h16v16l-3-2-2 2-3-2-3 2-2-2-3 2zM8 9h8M8 13h5"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4m8-4v4"/>',
    clip: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M9 12l2 2 4-4"/>',
    wave: '<path d="M2 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M8 4a3 3 0 1 1 3 3l-2 4"/>',
    bike: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-8h5l3 8M10 8L9 5H7m8 3l1-2h2"/>',
    dance: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v6m0 0l-3 7m3-7l3 7M5 6l4 4m10-4l-4 4"/>',
    yoga: '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v5M5 20c0-3 3-5 7-5s7 2 7 5M4 11l8 2 8-2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  const icon = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${IC[n]}</svg>`;
  const SPEC_IC = { natacion: 'wave', spinning: 'bike', zumba: 'dance', yoga: 'yoga' };
  const tagSpec = id => `<span class="tag" style="--c:${D.spec(id).color}">${D.spec(id).name}</span>`;
  const av = (name, color, cls = '') => `<span class="av ${cls}" style="--c:${color}">${ini(name)}</span>`;
  const stag = s => `<span class="tag s-${s}">${s[0].toUpperCase() + s.slice(1)}</span>`;
  const payOf = (sid, m) => D.payments.find(p => p.student === sid && p.month === m);
  const classesOf = sid => Object.values(D.classes).filter(c => c.students.includes(sid)).sort((a, b) => a.day - b.day || a.hour - b.hour);
  const activeSt = () => D.students.filter(s => s.status === 'activo');

  /* ---------- UI helpers ---------- */
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('#toasts').appendChild(t); setTimeout(() => { t.style.transition = '.3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 2600);
  }
  function modal(html, wide) {
    closeModal();
    const m = document.createElement('div'); m.className = 'scrim'; m.id = 'modal';
    m.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
    m.addEventListener('mousedown', e => { if (e.target === m) closeModal(); });
    m.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(m); const f = $('input,select', m); if (f) f.focus(); return m;
  }
  const closeModal = () => { const m = $('#modal'); if (m) m.remove(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#side').classList.remove('open'); } });

  function animate(el) {
    $$('[data-count]', el).forEach(n => {
      const to = +n.dataset.count, f = n.dataset.fmt, t0 = performance.now(), dur = 1100;
      const fmt = v => f === 'eur' ? eur(v) : f === 'pct' ? Math.round(v) + '%' : Math.round(v).toLocaleString('es-ES');
      (function tick(t) { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); n.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(tick); })(t0);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.bar i[data-w]', el).forEach(b => b.style.width = b.dataset.w + '%')));
  }
  const bar = (p, c) => `<div class="bar"><i style="--c:${c}" data-w="${Math.min(100, Math.round(p))}"></i></div>`;
  const head = (title, sub, actions = '') => `<div class="pagehead"><div><h1>${title}</h1><p>${sub}</p></div><div class="sp"></div>${actions}</div>`;
  const fill = (spec) => { const cs = Object.values(D.classes).filter(c => !spec || c.spec === spec); return sum(cs, c => c.students.length) / sum(cs, c => D.spec(c.spec).cap) * 100; };

  /* ---------- Alta de alumno: inscripción automática ---------- */
  function autoEnroll(st) {
    st.specs.forEach(sid => {
      const sp = D.spec(sid);
      const c = Object.values(D.classes).filter(c => c.spec === sid && st.avail.has(c.day + '-' + c.hour) && c.students.length < sp.cap).sort((a, b) => D.peak(b.hour) - D.peak(a.hour));
      c.slice(0, st.freq).forEach(x => x.students.push(st.id));
    });
  }

  /* ================= DASHBOARD ================= */
  function revenueChart() {
    const data = D.MONTHS.map(m => { const ps = D.payments.filter(p => p.month === m); return { m, paid: sum(ps.filter(p => p.status === 'pagado'), p => p.amount), open: sum(ps.filter(p => p.status !== 'pagado'), p => p.amount) }; });
    const W = 560, H = 250, L = 46, B = 28, T = 10, max = Math.ceil(Math.max(...data.map(d => d.paid + d.open)) / 2000) * 2000;
    const y = v => T + (H - T - B) * (1 - v / max), bw = 44, step = (W - L) / data.length;
    let g = '<g class="grid">'; for (let i = 0; i <= 4; i++) { const v = max / 4 * i; g += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${Math.round(v / 1000)}k</text>`; } g += '</g>';
    const bars = data.map((d, i) => { const x = L + step * i + (step - bw) / 2;
      return `<rect class="gr" style="--i:${i}" x="${x}" y="${y(d.paid)}" width="${bw}" height="${y(0) - y(d.paid)}" rx="5" fill="url(#gp)"/>` +
        (d.open ? `<rect class="gr" style="--i:${i}" x="${x}" y="${y(d.paid + d.open)}" width="${bw}" height="${y(d.paid) - y(d.paid + d.open) - 2}" rx="5" fill="var(--warn)" opacity=".55"/>` : '') +
        `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${d.m}</text>`; }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ingresos de los últimos 6 meses"><defs><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d2e"/><stop offset="1" stop-color="#ff4a2b"/></linearGradient></defs>${g}${bars}</svg>`;
  }
  function viewDashboard() {
    const act = activeSt().length, nov = D.payments.filter(p => p.month === NOV), oct = D.payments.filter(p => p.month === 'Oct' && p.status === 'pagado');
    const cob = sum(nov.filter(p => p.status === 'pagado'), p => p.amount), pen = sum(nov.filter(p => p.status !== 'pagado'), p => p.amount), octv = sum(oct, p => p.amount);
    const delta = (cob / octv - 1) * 100, net = sum(D.payrolls, p => p.net);
    const today = Object.values(D.classes).filter(c => c.day === D.TODAY).sort((a, b) => a.hour - b.hour);
    const debts = nov.filter(p => p.status !== 'pagado').sort((a, b) => (a.status === 'vencido' ? 0 : 1) - (b.status === 'vencido' ? 0 : 1)).slice(0, 6);
    const gaps = Object.values(D.classes).map(c => { const sp = D.spec(c.spec), free = sp.cap - c.students.length, unmet = activeSt().filter(s => s.specs.includes(c.spec) && s.avail.has(c.day + '-' + c.hour) && !c.students.includes(s.id)).length; return { c, free, unmet, sc: Math.min(free, unmet) }; }).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 4);
    root.innerHTML = `<div class="view">
      ${head('Panel general', 'Lunes, 30 de noviembre de 2026 · Resumen del centro en tiempo real.', '<button class="btn pri" data-a="newst">' + icon('plus') + ' Alta de alumno</button>')}
      <div class="grid g4">
        <div class="card kpi glow" style="--c:var(--accent)"><div class="l">Alumnos activos</div><div class="v num" data-count="${act}">0</div><div class="d muted">${D.students.length - act} en pausa</div></div>
        <div class="card kpi glow" style="--c:var(--ok)"><div class="l">Cobrado en noviembre</div><div class="v num" data-count="${cob}" data-fmt="eur">0</div><div class="d muted">${Math.round(cob / (cob + pen) * 100)}% de las cuotas del mes ya cobradas</div></div>
        <div class="card kpi glow" style="--c:var(--natacion)"><div class="l">Ocupación media</div><div class="v num" data-count="${fill()}" data-fmt="pct">0</div><div class="d muted">${sum(Object.values(D.classes), c => c.students.length)} plazas ocupadas por semana</div></div>
        <div class="card kpi glow" style="--c:var(--yoga)"><div class="l">Nóminas del mes (neto)</div><div class="v num" data-count="${net}" data-fmt="eur">0</div><div class="d muted">${D.payrolls.filter(p => p.status === 'pendiente').length} pendientes de pago</div></div>
      </div>
      <div class="grid g-main" style="margin-top:16px">
        <div class="card"><div class="cardhead"><h2>Ingresos por mes</h2><div class="sp"></div><div class="legend"><span><i style="background:var(--accent)"></i>Cobrado</span><span><i style="background:var(--warn);opacity:.6"></i>Pendiente</span></div></div>${revenueChart()}</div>
        <div class="card"><div class="cardhead"><h2>Ocupación por especialidad</h2></div>
          ${D.SPECS.map(s => { const p = fill(s.id); return `<div class="hbar"><a href="#${s.id}"><span class="sdot" style="--c:${s.color}"></span>${s.name}</a>${bar(p, s.color)}<b class="num">${Math.round(p)}%</b></div>`; }).join('')}
          <p class="muted" style="font-size:12.5px;margin:14px 0 0">Plazas ocupadas sobre el aforo de todas las clases semanales. Pulsa una especialidad para ver su sala.</p></div>
      </div>
      <div class="grid g-main" style="margin-top:16px">
        <div class="card"><div class="cardhead"><h2>Clases de hoy</h2><div class="sp"></div><a class="btn sm ghost" href="#profesor">Vista profesor</a></div><div class="list">
          ${today.map(c => { const s = D.spec(c.spec), live = c.hour === 18; return `<div class="li"><div class="time">${hh(c.hour).slice(0, 5)}</div><span class="sdot" style="--c:${s.color}"></span><div class="sp"><b>${s.name}</b><span class="sub">${esc(ins(c.instr).name)}</span></div><div style="width:120px">${bar(c.students.length / s.cap * 100, s.color)}</div><b class="num" style="width:44px;text-align:right">${c.students.length}/${s.cap}</b>${live ? '<span class="tag" style="--c:var(--ok)">En curso</span>' : ''}</div>`; }).join('')}</div></div>
        <div class="card"><div class="cardhead"><h2>Pagos por revisar</h2><div class="sp"></div><a class="btn sm ghost" href="#pagos">Ver todos</a></div><div class="list">
          ${debts.map(p => { const s = stu(p.student); return `<div class="li"><div class="person sp">${av(s.name, s.color)}<div><b>${esc(s.name)}</b><span class="sub">${eur(p.amount)} · ${p.month}</span></div></div>${stag(p.status)}</div>`; }).join('')}</div></div>
      </div>
      <div class="card" style="margin-top:16px"><div class="cardhead"><h2>Huecos con demanda</h2><span class="muted">Clases con plazas libres y alumnos que declararon disponibilidad sin estar inscritos</span></div>
        <div class="grid g4">${gaps.map(x => { const s = D.spec(x.c.spec); return `<div class="card glow" style="background:var(--panel2)"><span class="tag" style="--c:${s.color}">${s.name}</span><div class="big" style="margin:10px 0 2px">${D.DAYS[x.c.day]} ${hh(x.c.hour).slice(0, 5)}</div><div class="muted" style="font-size:12.5px">${x.free} plazas libres · ${x.unmet} alumnos disponibles sin plaza</div><button class="btn sm" style="margin-top:12px" data-a="gap" data-s="${x.c.spec}" data-d="${x.c.day}" data-h="${x.c.hour}">Abrir clase</button></div>`; }).join('')}</div></div>
    </div>`;
    animate(root);
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'newst') newStudent();
      if (a.dataset.a === 'gap') { state.spec[a.dataset.s] = { d: +a.dataset.d, h: +a.dataset.h }; location.hash = a.dataset.s; } };
  }

  /* ================= ALUMNOS ================= */
  function newStudent() {
    const m = modal(`<h2>Alta de alumno</h2><form id="f" class="form">
      <label class="f full">Nombre completo<input class="input" id="n" required placeholder="Ej. Marta Iglesias"></label>
      <label class="f">Email<input class="input" id="e" type="email" placeholder="marta@correo.com"></label>
      <label class="f">Teléfono<input class="input" id="t" placeholder="600 000 000"></label>
      <div class="full"><div class="muted" style="font-size:12px;margin-bottom:6px">Especialidades</div><div class="chips" id="sp">${D.SPECS.map((s, i) => `<label class="chip ${i === 0 ? 'on' : ''}" style="cursor:pointer"><input type="checkbox" value="${s.id}" ${i === 0 ? 'checked' : ''} hidden>${s.name}</label>`).join('')}</div></div>
      <label class="f">Disponibilidad inicial<select class="input" id="av"><option value="m">Mañanas (7-12h)</option><option value="c">Mediodía (12-16h)</option><option value="t" selected>Tardes (16-21h)</option></select></label>
      <label class="f">Sesiones por semana<select class="input" id="fq"><option>2</option><option>3</option></select></label>
      <div class="actions full"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Dar de alta</button></div></form>`);
    $('#sp', m).onclick = e => { const l = e.target.closest('label'); if (!l) return; e.preventDefault(); const c = $('input', l); c.checked = !c.checked; l.classList.toggle('on', c.checked); };
    $('#f', m).onsubmit = e => { e.preventDefault();
      const specs = $$('#sp input', m).filter(i => i.checked).map(i => i.value); if (!specs.length) return toast('Elige al menos una especialidad');
      const rng = { m: [7, 11], c: [12, 15], t: [16, 20] }[$('#av', m).value], avail = new Set();
      for (let d = 0; d < 6; d++) for (let h = rng[0]; h <= rng[1]; h++) avail.add(d + '-' + h);
      const price = Math.round(specs.reduce((t, id, i) => t + D.spec(id).price * (i ? .8 : 1), 0));
      const st = { id: 's' + (D.students.length + 1), name: $('#n', m).value.trim(), specs, price, avail, email: $('#e', m).value || 'sin-email@correo.demo', phone: $('#t', m).value || '—', since: '2026-11', status: 'activo', freq: +$('#fq', m).value, color: D.COLORS[D.students.length % D.COLORS.length] };
      D.students.push(st); stMap[st.id] = st; autoEnroll(st);
      D.payments.push({ id: 'p' + (D.payments.length + 1), student: st.id, month: NOV, amount: price, method: 'Domiciliación', status: 'pendiente', date: null });
      closeModal(); toast(`${st.name} dado de alta e inscrito en ${classesOf(st.id).length} clases`); route(); };
  }
  function studentDetail(id) {
    const s = stu(id), cl = classesOf(id);
    const mini = `<div class="pgrid" style="grid-template-columns:30px repeat(6,1fr)"><span></span>${D.DAYS.map(d => `<span class="hd">${d}</span>`).join('')}${D.HOURS.map(h => `<span class="hl">${h}</span>${D.DAYS.map((d, i) => `<span class="pc ${s.avail.has(i + '-' + h) ? 'on' : ''}" style="height:14px;cursor:default"></span>`).join('')}`).join('')}</div>`;
    modal(`<div class="person" style="margin-bottom:16px">${av(s.name, s.color, 'lg')}<div><h2 style="margin:0">${esc(s.name)}</h2><span class="sub">${esc(s.email)} · ${esc(s.phone)}</span><div style="margin-top:6px">${s.specs.map(tagSpec).join(' ')} ${stag(s.status)}</div></div></div>
      <div class="grid g2"><div><h3 style="margin-bottom:8px">Clases inscritas</h3><div class="list">${cl.length ? cl.map(c => `<div class="li" style="padding:5px 8px"><span class="sdot" style="--c:${D.spec(c.spec).color}"></span><div class="sp">${D.DAYS[c.day]} ${hh(c.hour)}<span class="sub">${D.spec(c.spec).name} · ${esc(ins(c.instr).name)}</span></div></div>`).join('') : '<div class="muted">Sin clases asignadas.</div>'}</div>
        <h3 style="margin:14px 0 8px">Pagos</h3><div class="chips">${D.MONTHS.map(m => { const p = payOf(id, m); return `<span class="tag s-${p ? p.status : 'pausa'}">${m}</span>`; }).join('')}</div><p class="muted" style="margin:8px 0 0">Cuota mensual: <b style="color:var(--fg)">${eur(s.price)}</b> · Alta ${s.since}</p></div>
        <div><h3 style="margin-bottom:4px">Disponibilidad (app)</h3><div class="muted" style="font-size:12px">Horario que el alumno marcó como posible</div>${mini}</div></div>
      <div class="actions"><button class="btn pri" data-close>Cerrar</button></div>`, true);
  }
  function viewAlumnos() {
    const f = state.alumnos;
    const list = D.students.filter(s => (f.spec === 'all' || s.specs.includes(f.spec)) && s.name.toLowerCase().includes(f.q.toLowerCase()));
    root.innerHTML = `<div class="view">${head('Alumnos', `${D.students.length} alumnos registrados en ${D.SPECS.length} especialidades.`, '<button class="btn pri" data-a="new">' + icon('plus') + ' Alta de alumno</button>')}
      <div class="card"><div class="toolbar"><input class="input" id="q" placeholder="Buscar alumno…" value="${esc(f.q)}" aria-label="Buscar alumno"><div class="chips">${[['all', 'Todos'], ...D.SPECS.map(s => [s.id, s.name])].map(x => `<button class="chip ${f.spec === x[0] ? 'on' : ''}" data-a="spec" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><span class="muted" style="margin-left:auto">${list.length} resultados</span></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Alumno</th><th>Especialidades</th><th>Clases/sem.</th><th class="r">Cuota</th><th>Pago nov.</th><th>Estado</th><th>Alta</th></tr></thead><tbody>
      ${list.slice(0, f.n).map((s, i) => { const p = payOf(s.id, NOV); return `<tr class="click" data-a="open" data-id="${s.id}" style="--i:${i % 30}"><td><div class="person">${av(s.name, s.color)}<div><b>${esc(s.name)}</b><span class="sub">${esc(s.email)}</span></div></div></td><td>${s.specs.map(tagSpec).join(' ')}</td><td class="num">${classesOf(s.id).length}</td><td class="r num">${eur(s.price)}</td><td>${p ? stag(p.status) : '—'}</td><td>${stag(s.status)}</td><td class="muted">${s.since}</td></tr>`; }).join('')}
      </tbody></table></div>${list.length > f.n ? `<div style="text-align:center;margin-top:14px"><button class="btn" data-a="more">Mostrar más</button></div>` : ''}${!list.length ? '<div class="empty">Ningún alumno coincide con la búsqueda.</div>' : ''}</div></div>`;
    const q = $('#q'); q.oninput = () => { f.q = q.value; f.n = 30; const pos = q.selectionStart; viewAlumnos(); const q2 = $('#q'); q2.focus(); q2.setSelectionRange(pos, pos); };
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'new') newStudent(); if (k === 'spec') { f.spec = a.dataset.v; f.n = 30; viewAlumnos(); } if (k === 'more') { f.n += 40; viewAlumnos(); } if (k === 'open') studentDetail(a.dataset.id); };
  }

  /* ================= INSTRUCTORES ================= */
  function viewInstructores() {
    root.innerHTML = `<div class="view">${head('Instructores', `${D.INSTR.length} profesionales. Pulsa una ficha para abrir su cuadro de alumnos.`, '<button class="btn pri" data-a="new">' + icon('plus') + ' Alta de instructor</button>')}
      <div class="grid g3">${D.INSTR.map((i, k) => { const s = D.spec(i.spec), p = D.payrolls.find(x => x.instr === i.id) || D.payroll(i);
        return `<button class="card glow icard" style="--c:${s.color};cursor:pointer;animation:rowin .5s both;animation-delay:${k * 50}ms" data-a="open" data-id="${i.id}"><div class="person">${av(i.name, s.color, 'lg')}<div><h2 style="margin:0">${esc(i.name)}</h2><span class="sub">${i.contract} · desde ${i.since}</span><div style="margin-top:6px">${tagSpec(i.spec)} <span class="tag" style="--c:var(--accent2)">★ ${i.rating}</span></div></div></div>
        <div class="stats"><div><b>${p.weekly}</b><span>Clases/sem</span></div><div><b>${p.att}</b><span>Plazas/sem</span></div><div><b>${i.rate}€</b><span>Por hora</span></div></div>
        <div style="margin-top:14px">${bar(p.att / (p.weekly * s.cap) * 100, s.color)}<span class="muted" style="font-size:12px">Ocupación de sus clases ${Math.round(p.att / (p.weekly * s.cap) * 100)}%</span></div></button>`; }).join('')}</div></div>`;
    animate(root);
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'open') { state.teacher = a.dataset.id; location.hash = 'profesor'; }
      if (a.dataset.a === 'new') { const m = modal(`<h2>Alta de instructor</h2><form id="f" class="form"><label class="f full">Nombre completo<input class="input" id="n" required></label><label class="f">Especialidad<select class="input" id="s">${D.SPECS.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label><label class="f">Tarifa (€/hora)<input class="input" id="r" type="number" min="10" max="60" value="21"></label><label class="f">Contrato<select class="input" id="c"><option>Contrato parcial</option><option>Autónomo</option><option>Jornada completa</option></select></label><label class="f">Email<input class="input" id="e" type="email"></label><div class="actions full"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Dar de alta</button></div></form>`);
        $('#f', m).onsubmit = ev => { ev.preventDefault(); const i = { id: 'i' + (D.INSTR.length + 1), name: $('#n', m).value.trim(), spec: $('#s', m).value, rate: +$('#r', m).value, since: 2026, contract: $('#c', m).value, email: $('#e', m).value || 'nuevo@dragonessport.demo', rating: '—', status: 'activo' }; D.INSTR.push(i); inMap[i.id] = i; D.payrolls.push(D.payroll(i)); closeModal(); toast(i.name + ' añadido al equipo'); viewInstructores(); }; } };
  }

  /* ================= PAGOS ================= */
  function viewPagos() {
    const f = state.pagos, all = D.payments.filter(p => p.month === f.m), cob = sum(all.filter(p => p.status === 'pagado'), p => p.amount);
    const list = all.filter(p => (f.st === 'all' || p.status === f.st) && stu(p.student).name.toLowerCase().includes(f.q.toLowerCase())).sort((a, b) => ['vencido', 'pendiente', 'pagado'].indexOf(a.status) - ['vencido', 'pendiente', 'pagado'].indexOf(b.status));
    const kp = (l, v, c) => `<div class="card kpi" style="--c:${c}"><div class="l">${l}</div><div class="v num" style="font-size:34px" data-count="${v}" data-fmt="eur">0</div></div>`;
    root.innerHTML = `<div class="view">${head('Pagos de alumnos', 'Cuotas mensuales, método de cobro y estado de cada alumno.', '<button class="btn pri" data-a="new">' + icon('plus') + ' Registrar pago</button>')}
      <div class="grid g4" style="margin-bottom:16px">${kp('Cobrado ' + f.m, cob, 'var(--ok)')}${kp('Pendiente', sum(all.filter(p => p.status === 'pendiente'), p => p.amount), 'var(--warn)')}${kp('Vencido', sum(all.filter(p => p.status === 'vencido'), p => p.amount), 'var(--bad)')}<div class="card kpi" style="--c:var(--natacion)"><div class="l">Tasa de cobro</div><div class="v num" style="font-size:34px" data-count="${cob / sum(all, p => p.amount) * 100}" data-fmt="pct">0</div></div></div>
      <div class="card"><div class="toolbar"><input class="input" id="q" placeholder="Buscar alumno…" value="${esc(f.q)}" aria-label="Buscar alumno"><select class="input" id="m" style="width:auto;flex:none" aria-label="Mes">${D.MONTHS.map(m => `<option ${m === f.m ? 'selected' : ''}>${m}</option>`).join('')}</select><div class="chips">${[['all', 'Todos'], ['pagado', 'Pagados'], ['pendiente', 'Pendientes'], ['vencido', 'Vencidos']].map(x => `<button class="chip ${f.st === x[0] ? 'on' : ''}" data-a="st" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Alumno</th><th>Concepto</th><th class="r">Importe</th><th>Método</th><th>Fecha</th><th>Estado</th><th></th></tr></thead><tbody>
      ${list.slice(0, 40).map((p, i) => { const s = stu(p.student); return `<tr style="--i:${i}"><td><div class="person">${av(s.name, s.color)}<b>${esc(s.name)}</b></div></td><td>${s.specs.map(id => D.spec(id).name).join(' + ')}</td><td class="r num">${eur(p.amount)}</td><td>${p.method}</td><td class="muted">${p.date || '—'}</td><td>${stag(p.status)}</td><td class="r">${p.status !== 'pagado' ? `<button class="btn sm" data-a="cobrar" data-id="${p.id}">Registrar cobro</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      ${list.length > 40 ? `<p class="muted" style="margin:12px 0 0;text-align:center">Mostrando 40 de ${list.length}. Filtra para acotar.</p>` : ''}${!list.length ? '<div class="empty">No hay pagos con estos filtros.</div>' : ''}</div></div>`;
    animate(root);
    const q = $('#q'); q.oninput = () => { f.q = q.value; const pos = q.selectionStart; viewPagos(); const q2 = $('#q'); q2.focus(); q2.setSelectionRange(pos, pos); };
    $('#m').onchange = e => { f.m = e.target.value; viewPagos(); };
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'st') { f.st = a.dataset.v; viewPagos(); }
      if (a.dataset.a === 'cobrar') { const p = D.payments.find(x => x.id === a.dataset.id); p.status = 'pagado'; p.date = '2026-11-30'; toast('Cobro de ' + stu(p.student).name + ' registrado'); viewPagos(); }
      if (a.dataset.a === 'new') { const m = modal(`<h2>Registrar pago</h2><form id="f" class="form"><label class="f full">Alumno<select class="input" id="s">${D.students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><label class="f">Mes<select class="input" id="mm">${D.MONTHS.map(x => `<option ${x === NOV ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="f">Importe (€)<input class="input" id="a" type="number" min="0"></label><label class="f full">Método<select class="input" id="me"><option>Domiciliación</option><option>Tarjeta</option><option>Bizum</option><option>Efectivo</option></select></label><div class="actions full"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Registrar</button></div></form>`);
        const setAmt = () => $('#a', m).value = stu($('#s', m).value).price; setAmt(); $('#s', m).onchange = setAmt;
        $('#f', m).onsubmit = ev => { ev.preventDefault(); const sid = $('#s', m).value, mo = $('#mm', m).value; let p = payOf(sid, mo);
          if (!p) { p = { id: 'p' + (D.payments.length + 1), student: sid, month: mo }; D.payments.push(p); }
          Object.assign(p, { amount: +$('#a', m).value, method: $('#me', m).value, status: 'pagado', date: '2026-11-30' }); closeModal(); toast('Pago registrado'); state.pagos.m = mo; viewPagos(); }; } };
  }

  /* ================= NÓMINAS ================= */
  function payslip(p) {
    const i = ins(p.instr), s = D.spec(i.spec), max = Math.max(...p.history.map(h => h.net), p.net);
    const row = (a, b, c) => `<tr><td>${a}</td><td class="r muted">${b}</td><td class="r num" ${c && c[0] === '-' ? 'style="color:var(--bad)"' : ''}>${c}</td></tr>`;
    modal(`<div class="person" style="margin-bottom:14px">${av(i.name, s.color, 'lg')}<div><h2 style="margin:0">Nómina de noviembre 2026</h2><span class="sub">${esc(i.name)} · ${s.name} · ${i.contract}</span></div></div>
      <table class="tbl"><tbody>${row('Horas (lectivas + apoyo)', p.hours + ' h × ' + i.rate + ' €', eur(p.base))}${row('Plus por asistencia', p.att + ' plazas/sem', eur(p.bonus))}${row('<b>Total bruto</b>', '', '<b>' + eur(p.gross) + '</b>')}${row('Retención IRPF', '15 %', '-' + eur(p.irpf))}${row('Seguridad Social', '6,35 %', '-' + eur(p.ss))}${row('<b>Líquido a percibir</b>', '', '<b style="font-size:18px">' + eur(p.net) + '</b>')}</tbody></table>
      <h3 style="margin:16px 0 8px">Últimos meses (neto)</h3><div style="display:flex;gap:8px;align-items:flex-end;height:90px">${p.history.concat([{ m: NOV, net: p.net }]).map(h => `<div style="flex:1;text-align:center"><div style="height:${h.net / max * 70}px;background:linear-gradient(180deg,var(--accent2),var(--accent));border-radius:6px 6px 0 0;margin-bottom:4px"></div><span class="muted" style="font-size:11px">${h.m}</span></div>`).join('')}</div>
      <div class="actions"><button class="btn" data-close>Cerrar</button>${p.status === 'pendiente' ? '<button class="btn pri" data-pay>Marcar como pagada</button>' : ''}</div>`, true)
      .addEventListener('click', e => { if (e.target.closest('[data-pay]')) { p.status = 'pagada'; closeModal(); toast('Nómina de ' + i.name + ' pagada'); viewNominas(); } });
  }
  function viewNominas() {
    const P = D.payrolls, tot = k => sum(P, p => p[k]);
    root.innerHTML = `<div class="view">${head('Nóminas de instructores', 'Noviembre 2026. Horas impartidas, plus por asistencia y retenciones.', '<button class="btn pri" data-a="all">Pagar todas las pendientes</button>')}
      <div class="grid g4" style="margin-bottom:16px">${[['Total bruto', tot('gross'), 'var(--accent2)'], ['IRPF', tot('irpf'), 'var(--dim)'], ['Seguridad Social', tot('ss'), 'var(--dim)'], ['Neto a pagar', tot('net'), 'var(--ok)']].map(k => `<div class="card kpi" style="--c:${k[2]}"><div class="l">${k[0]}</div><div class="v num" style="font-size:34px" data-count="${k[1]}" data-fmt="eur">0</div></div>`).join('')}</div>
      <div class="card"><div class="tblwrap"><table class="tbl"><thead><tr><th>Instructor</th><th>Especialidad</th><th class="r">Horas</th><th class="r">Tarifa</th><th class="r">Plus</th><th class="r">Bruto</th><th class="r">Retenciones</th><th class="r">Neto</th><th>Estado</th><th></th></tr></thead><tbody>
      ${P.map((p, k) => { const i = ins(p.instr), s = D.spec(i.spec); return `<tr class="click" data-a="open" data-id="${p.instr}" style="--i:${k}"><td><div class="person">${av(i.name, s.color)}<b>${esc(i.name)}</b></div></td><td>${tagSpec(i.spec)}</td><td class="r num">${p.hours}</td><td class="r num">${i.rate} €</td><td class="r num">${eur(p.bonus)}</td><td class="r num">${eur(p.gross)}</td><td class="r num muted">-${eur(p.irpf + p.ss)}</td><td class="r num"><b>${eur(p.net)}</b></td><td>${stag(p.status)}</td><td class="r">${p.status === 'pendiente' ? `<button class="btn sm" data-a="pay" data-id="${p.instr}">Pagar</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div></div></div>`;
    animate(root);
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'pay') { const p = P.find(x => x.instr === a.dataset.id); p.status = 'pagada'; toast('Nómina de ' + ins(p.instr).name + ' pagada'); viewNominas(); }
      else if (k === 'all') { const n = P.filter(p => p.status === 'pendiente').length; P.forEach(p => p.status = 'pagada'); toast(n + ' nóminas pagadas'); viewNominas(); }
      else if (k === 'open') payslip(P.find(x => x.instr === a.dataset.id)); };
  }

  /* ================= CALENDARIO / HUECOS ================= */
  function cellInfo(d, h, sp) {
    const cs = Object.values(D.classes).filter(c => c.day === d && c.hour === h && (sp === 'all' || c.spec === sp));
    const avail = activeSt().filter(s => s.avail.has(d + '-' + h) && (sp === 'all' || s.specs.includes(sp))).length;
    const cap = sum(cs, c => D.spec(c.spec).cap), occ = sum(cs, c => c.students.length);
    return { cs, avail, cap, occ, free: cap - occ };
  }
  function viewCalendario() {
    const f = state.cal; if (!state.phone) { const s = D.students[0]; state.phone = { id: s.id, draft: new Set(s.avail) }; }
    const grid = D.HOURS.map(h => D.DAYS.map((_, d) => ({ d, h, ...cellInfo(d, h, f.spec) })));
    const flat = grid.flat(), mx = { disp: Math.max(...flat.map(c => c.avail)), huecos: Math.max(...flat.map(c => c.free)), ocup: 100 }[f.metric];
    const val = c => f.metric === 'disp' ? c.avail : f.metric === 'huecos' ? c.free : (c.cap ? c.occ / c.cap * 100 : 0);
    const mn = f.metric === 'ocup' ? 0 : Math.min(...flat.filter(c => f.metric === 'disp' || c.cap).map(val));
    const bg = c => { if (!c.cap && f.metric !== 'disp') return ''; const t = f.metric === 'ocup' ? Math.min(1, val(c) / mx) : Math.max(0, Math.min(1, (val(c) - mn) / ((mx - mn) || 1))); if (f.metric === 'ocup') return `background:hsla(${150 - 150 * t},80%,50%,${.18 + .6 * t})`; return `background:rgba(255,${Math.round(157 - 83 * t)},${Math.round(46 - 3 * t)},${.1 + .8 * t})`; };
    const sel = f.sel, si = cellInfo(sel.d, sel.h, f.spec);
    const unmet = activeSt().filter(s => s.avail.has(sel.d + '-' + sel.h)).filter(s => !si.cs.some(c => c.students.includes(s.id)));
    const ph = state.phone, ps = stu(ph.id);
    root.innerHTML = `<div class="view">${head('Calendario y huecos', 'Los alumnos marcan desde la app cuándo pueden asistir. El centro ve la demanda y las plazas libres para abrir o mover clases.')}
      <div class="cal-layout"><div class="grid" style="min-width:0">
        <div class="card"><div class="toolbar"><div class="chips">${[['disp', 'Alumnos disponibles'], ['ocup', 'Ocupación de clases'], ['huecos', 'Plazas libres']].map(x => `<button class="chip ${f.metric === x[0] ? 'on' : ''}" data-a="metric" data-v="${x[0]}">${x[1]}</button>`).join('')}</div><select class="input" id="sp" style="width:auto;flex:none;margin-left:auto" aria-label="Especialidad"><option value="all">Todas las especialidades</option>${D.SPECS.map(s => `<option value="${s.id}" ${f.spec === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select></div>
          <div class="heat"><span></span>${D.DAYS.map(d => `<span class="hd">${d}</span>`).join('')}${grid.map((row, ri) => `<span class="hl">${hh(D.HOURS[ri])}</span>${row.map((c, ci) => `<button class="cell ${c.d === sel.d && c.h === sel.h ? 'sel' : ''}" style="--i:${ri + ci};${bg(c)}" data-a="cell" data-d="${c.d}" data-h="${c.h}" title="${D.DAYS[c.d]} ${hh(c.h)}">${f.metric === 'ocup' ? (c.cap ? Math.round(val(c)) + '%' : '') : val(c) || ''}</button>`).join('')}`).join('')}</div>
          <div class="scale" style="margin-top:14px"><span>Menos</span><i></i><span>Más</span><span style="margin-left:auto">Pulsa una celda para ver el detalle</span></div></div>
        <div class="card"><div class="cardhead"><h2>${D.DAYS_LONG[sel.d]} · ${hh(sel.h)}</h2><div class="sp"></div><span class="tag" style="--c:var(--accent2)">${si.avail} alumnos disponibles</span></div>
          ${si.cs.length ? si.cs.map(c => { const s = D.spec(c.spec); return `<div class="li"><span class="sdot" style="--c:${s.color}"></span><div class="sp"><b>${s.name}</b><span class="sub">${esc(ins(c.instr).name)}</span></div><div style="width:110px">${bar(c.students.length / s.cap * 100, s.color)}</div><b class="num" style="width:50px;text-align:right">${c.students.length}/${s.cap}</b><button class="btn sm" data-a="gap" data-s="${c.spec}">Abrir</button></div>`; }).join('') : '<div class="muted" style="padding:8px 0">No hay clases programadas en esta franja. Con <b style="color:var(--fg)">' + si.avail + '</b> alumnos disponibles podría abrirse una nueva.</div>'}
          <p class="muted" style="margin:12px 0 0">${unmet.length} alumnos disponibles aún no tienen plaza en esta franja${si.free > 0 ? ` y quedan <b style="color:var(--fg)">${si.free}</b> plazas libres` : ''}.</p></div></div>
        <div><div class="phone"><div class="scr"><div class="notch"></div><div style="font-family:var(--f-display);font-size:20px;font-weight:800;font-style:italic;text-transform:uppercase">Mi horario</div><div class="muted" style="font-size:12px">App del alumno · toca las horas en las que puedes venir</div>
          <select class="input" id="ps" style="margin-top:10px;padding:6px 10px;font-size:12.5px" aria-label="Alumno de la app">${D.students.slice(0, 40).map(s => `<option value="${s.id}" ${s.id === ph.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
          <div class="pgrid"><span></span>${D.DAYS.map(d => `<span class="hd">${d[0]}</span>`).join('')}${D.HOURS.map(h => `<span class="hl">${h}</span>${D.DAYS.map((_, d) => `<button class="pc ${ph.draft.has(d + '-' + h) ? 'on' : ''}" data-a="pc" data-k="${d}-${h}" aria-label="${D.DAYS[d]} ${hh(h)}"></button>`).join('')}`).join('')}</div>
          <button class="btn pri" style="width:100%;justify-content:center;margin-top:12px" data-a="save">Guardar disponibilidad</button><div class="muted" style="text-align:center;font-size:11.5px;margin-top:8px">${ph.draft.size} franjas marcadas · ${ps.specs.map(id => D.spec(id).name).join(', ')}</div></div></div></div>
      </div></div>`;
    animate(root);
    $('#sp').onchange = e => { f.spec = e.target.value; viewCalendario(); };
    $('#ps').onchange = e => { const s = stu(e.target.value); state.phone = { id: s.id, draft: new Set(s.avail) }; viewCalendario(); };
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'metric') { f.metric = a.dataset.v; viewCalendario(); }
      if (k === 'cell') { f.sel = { d: +a.dataset.d, h: +a.dataset.h }; viewCalendario(); }
      if (k === 'pc') { const key = a.dataset.k; ph.draft.has(key) ? ph.draft.delete(key) : ph.draft.add(key); a.classList.toggle('on'); }
      if (k === 'save') { ps.avail = new Set(ph.draft); toast('Disponibilidad de ' + ps.name + ' actualizada'); viewCalendario(); }
      if (k === 'gap') location.hash = a.dataset.s; };
  }

  /* ================= ESPECIALIDADES (representación gráfica) ================= */
  function shuffled(arr, seed) { const a = arr.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) & 0x7fffffff; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const first = n => n.split(' ')[0];
  const sceneOf = {
    natacion(c, s) {
      const names = ['Iniciación', 'Intermedio', 'Avanzado', 'Libre'], lanes = [[], [], [], []];
      c.students.forEach((id, i) => lanes[i % 4].push(id));
      return `<div class="scene pool">${lanes.map((l, k) => `<div class="lane ${k % 2 ? 'rev' : ''}"><div class="lbl">Carril ${k + 1}<small>${names[k]}</small></div><div class="water">${l.map((id, j) => { const st = stu(id); return `<div class="swimmer" data-name="${esc(st.name)}" style="--d:${11 + (k * 3 + j * 2) % 6}s;--dl:-${(j * 4.3 + k * 1.7).toFixed(1)}s;--cap:${st.color}"><div class="body"><div class="foam"></div><div class="torso"></div><div class="arm"></div><div class="arm b"></div><div class="head"></div></div></div>`; }).join('')}<span class="free">${l.length}/3 · ${3 - l.length} libres</span></div></div>`).join('')}</div>`;
    },
    spinning(c, s) {
      const order = shuffled([...Array(s.cap).keys()], c.day * 31 + c.hour), seat = {}; c.students.forEach((id, i) => seat[order[i]] = id);
      const bike = (id, i) => { const st = id && stu(id), col = st ? st.color : s.color, dl = ((i * .13) % .5).toFixed(2);
        return `<div class="unit ${st ? 'occ' : 'free'}" style="--i:${i};--c:${s.color}" ${st ? `data-name="${esc(st.name)}" title="${esc(st.name)}"` : ''}><svg viewBox="0 0 100 110"><ellipse cx="52" cy="104" rx="38" ry="4" fill="rgba(255,255,255,.08)"/><circle cx="68" cy="78" r="19" fill="none" stroke="${s.color}" stroke-width="3"/><g style="transform-box:view-box;transform-origin:68px 78px;animation:rot ${st ? (0.7 + (i % 4) * .15) : 0}s linear infinite"><line x1="68" y1="60" x2="68" y2="96" stroke="${s.color}" stroke-width="2"/><line x1="50" y1="78" x2="86" y2="78" stroke="${s.color}" stroke-width="2"/></g><path d="M68 78L36 50M68 78L78 40M36 50v-8M28 42h16M78 40h10M28 100h60" stroke="${s.color}" stroke-width="4" stroke-linecap="round" fill="none"/>${st ? `<g class="rider" style="--dl:${dl}s"><circle cx="64" cy="18" r="9" fill="${col}"/><path d="M38 42L62 28M62 28L80 38M38 42L52 66L50 84" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>` : ''}</svg><span class="nm">${st ? esc(first(st.name)) + ' ' + esc(st.name.split(' ')[1][0]) + '.' : 'Libre'}</span></div>`; };
      return `<div class="scene studio" style="--c:${s.color}"><div class="stage">Pantalla · Instructor: ${esc(ins(c.instr).name)}</div><div class="units" style="grid-template-columns:repeat(7,minmax(0,1fr))">${[...Array(s.cap).keys()].map(i => bike(seat[i], i)).join('')}</div></div>`;
    },
    zumba(c, s) {
      const order = shuffled([...Array(s.cap).keys()], c.day * 17 + c.hour), seat = {}; c.students.forEach((id, i) => seat[order[i]] = id);
      const dancer = (id, i) => { const st = id && stu(id), col = st ? st.color : s.color;
        return `<div class="unit ${st ? 'occ' : 'free'}" style="--i:${i};--c:${col}" ${st ? `title="${esc(st.name)}"` : ''}><svg viewBox="0 0 60 90"><ellipse cx="30" cy="82" rx="22" ry="6" fill="${col}" opacity=".35"/>${st ? `<g class="dancer" style="--dl:-${(i * .17).toFixed(2)}s;--ds:${.55 + (i % 3) * .12}s"><circle cx="30" cy="16" r="8" fill="${col}"/><rect x="22" y="27" width="16" height="30" rx="8" fill="${col}"/><g class="armL" style="--dl:-${(i * .11).toFixed(2)}s"><line x1="22" y1="33" x2="8" y2="15" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g><g class="armR" style="--dl:-${(i * .11).toFixed(2)}s"><line x1="38" y1="33" x2="52" y2="15" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g><line x1="26" y1="56" x2="22" y2="78" stroke="${col}" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="56" x2="38" y2="78" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g>` : `<circle cx="30" cy="40" r="14" fill="none" stroke="${s.color}" stroke-width="2" stroke-dasharray="3 4"/>`}</svg><span class="nm">${st ? esc(first(st.name)) : 'Libre'}</span></div>`; };
      return `<div class="scene floor" style="--c:${s.color};padding:16px 14px 20px"><div class="stage" style="position:relative"><div class="eq">${[...Array(7)].map((_, k) => `<i style="--k:${k}"></i>`).join('')}</div>Escenario · ${esc(ins(c.instr).name)}<div class="eq">${[...Array(7)].map((_, k) => `<i style="--k:${6 - k}"></i>`).join('')}</div></div><div class="units" style="position:relative;grid-template-columns:repeat(5,minmax(0,1fr))">${[...Array(s.cap).keys()].map(i => dancer(seat[i], i)).join('')}</div></div>`;
    },
    yoga(c, s) {
      const order = shuffled([...Array(s.cap).keys()], c.day * 13 + c.hour), seat = {}; c.students.forEach((id, i) => seat[order[i]] = id);
      const mat = (id, i) => { const st = id && stu(id), col = st ? st.color : s.color;
        return `<div class="unit ${st ? 'occ' : 'free'}" style="--i:${i};--c:${col}" ${st ? `title="${esc(st.name)}"` : ''}><svg viewBox="0 0 80 74"><rect x="4" y="56" width="72" height="14" rx="4" fill="${col}" opacity=".28" stroke="${col}" stroke-width="1.5"/>${st ? `<g class="breath" style="--dl:-${(i * .6).toFixed(1)}s"><circle cx="40" cy="16" r="8" fill="${col}"/><path d="M30 28q10-5 20 0l3 22H27z" fill="${col}"/><ellipse cx="40" cy="52" rx="24" ry="7" fill="${col}"/><path d="M27 34l-8 14M53 34l8 14" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g>` : ''}</svg><span class="nm">${st ? esc(first(st.name)) : 'Libre'}</span></div>`; };
      return `<div class="scene mat-room studio" style="--c:${s.color}"><div class="stage">Frente de sala · ${esc(ins(c.instr).name)}</div><div class="units" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 8px">${[...Array(s.cap).keys()].map(i => mat(seat[i], i)).join('')}</div></div>`;
    }
  };
  function enrollModal(c) {
    const s = D.spec(c.spec), key = c.day + '-' + c.hour;
    const cand = activeSt().filter(x => x.specs.includes(c.spec) && !c.students.includes(x.id)).sort((a, b) => b.avail.has(key) - a.avail.has(key)).slice(0, 14);
    const m = modal(`<h2>Inscribir en ${s.name} · ${D.DAYS[c.day]} ${hh(c.hour)}</h2><p class="muted" style="margin:-8px 0 12px">Primero aparecen los alumnos que marcaron esta franja como disponible.</p><div class="list">${cand.map(x => `<div class="li">${av(x.name, x.color)}<div class="sp"><b>${esc(x.name)}</b><span class="sub">${x.avail.has(key) ? 'Disponible en esta franja' : 'Sin disponibilidad marcada'}</span></div><button class="btn sm ${x.avail.has(key) ? 'pri' : ''}" data-id="${x.id}">Inscribir</button></div>`).join('')}</div><div class="actions"><button class="btn" data-close>Cerrar</button></div>`);
    m.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; c.students.push(b.dataset.id); closeModal(); toast(stu(b.dataset.id).name + ' inscrito'); route(); });
  }
  function viewSpec(id) {
    const s = D.spec(id), st = state.spec[id] || (state.spec[id] = { d: 0, h: s.wd.includes(18) ? 18 : s.wd[0] });
    const hrs = d => d === 5 ? s.sat : s.wd; if (!hrs(st.d).includes(st.h)) st.h = hrs(st.d)[0];
    const c = D.classes[D.ckey(id, st.d, st.h)], n = c.students.length, i = ins(c.instr);
    root.innerHTML = `<div class="view" style="--c:${s.color}"><div class="spechero"><div class="badge">${icon(SPEC_IC[id])}</div><div><h1>${s.name}</h1><p class="muted" style="margin:4px 0 0">${s.desc} Ocupación semanal ${Math.round(fill(id))}%.</p></div></div>
      <div class="sel-row"><div class="daytabs">${D.DAYS.map((d, k) => `<button class="daytab ${k === st.d ? 'on' : ''}" data-a="day" data-v="${k}"><b>${d}</b><span>${hrs(k).length} clases</span></button>`).join('')}</div></div>
      <div class="hours" style="margin-bottom:16px">${hrs(st.d).map(h => { const q = D.classes[D.ckey(id, st.d, h)].students.length; return `<button class="hbtn ${h === st.h ? 'on' : ''}" style="--c:${s.color};--p:${q / s.cap * 100}%" data-a="hour" data-v="${h}"><b>${hh(h).slice(0, 5)}</b><span>${q}/${s.cap}${q >= s.cap ? ' · completo' : ''}</span></button>`; }).join('')}</div>
      <div class="spec-layout"><div>${sceneOf[id](c, s)}</div>
      <div class="card"><div class="cap"><div class="big num">${n}<span class="muted" style="font-size:24px">/${s.cap}</span></div><div><b>${n >= s.cap ? 'Clase completa' : (s.cap - n) + ' plazas libres'}</b><span class="sub">${D.DAYS_LONG[st.d]} · ${hh(st.h)}</span></div></div>
        <div style="margin:12px 0">${bar(n / s.cap * 100, s.color)}</div>
        <div class="person" style="margin:14px 0">${av(i.name, s.color)}<div><b>${esc(i.name)}</b><span class="sub">Instructor de la sesión</span></div></div>
        <div class="cardhead"><h3>Alumnos inscritos</h3><div class="sp"></div><button class="btn sm pri" data-a="enroll" ${n >= s.cap ? 'disabled style="opacity:.4;cursor:not-allowed"' : ''}>+ Inscribir</button></div>
        <div class="roster">${n ? c.students.map(sid => { const x = stu(sid); return `<div class="li">${av(x.name, x.color)}<div class="sp">${esc(x.name)}</div><button class="x" data-a="rm" data-id="${sid}" aria-label="Quitar a ${esc(x.name)}">×</button></div>`; }).join('') : '<div class="empty">Sin alumnos en esta clase.</div>'}</div></div></div></div>`;
    animate(root);
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'day') { st.d = +a.dataset.v; viewSpec(id); } if (k === 'hour') { st.h = +a.dataset.v; viewSpec(id); }
      if (k === 'enroll' && n < s.cap) enrollModal(c);
      if (k === 'rm') { c.students = c.students.filter(x => x !== a.dataset.id); toast('Alumno retirado de la clase'); viewSpec(id); } };
  }

  /* ================= VISTA PROFESOR ================= */
  function viewProfesor() {
    const i = ins(state.teacher), s = D.spec(i.spec), day = state.tday;
    const mine = Object.values(D.classes).filter(c => c.instr === i.id && c.day === day).sort((a, b) => a.hour - b.hour);
    const tot = sum(mine, c => c.students.length), checked = sum(mine, c => c.students.filter(x => state.att.has(D.ckey(c.spec, c.day, c.hour) + x)).length);
    let tl = '', prev = null, k = 0;
    mine.forEach(c => {
      if (prev !== null && c.hour - prev > 1) tl += `<div class="slot idle" style="--i:${k++}"><div class="t"><small>${hh(prev + 1)} – ${hh(c.hour)}</small></div><div class="box">Hueco libre · ${c.hour - prev - 1} h sin clase</div></div>`;
      const key = D.ckey(c.spec, c.day, c.hour), ok = c.students.filter(x => state.att.has(key + x)).length;
      tl += `<div class="slot ${day === 0 && c.hour === 18 ? 'now' : ''}" style="--i:${k++};--c:${s.color}"><div class="t">${hh(c.hour).slice(0, 5)}<small>${hh(c.hour + 1).slice(0, 5)}</small></div><div class="box"><div class="cardhead" style="margin-bottom:10px"><h3>${s.name}</h3>${day === 0 && c.hour === 18 ? '<span class="tag" style="--c:var(--ok)">En curso</span>' : ''}<div class="sp"></div><span class="muted num">Asistencia ${ok}/${c.students.length} · Aforo ${c.students.length}/${s.cap}</span></div>${c.students.length ? c.students.map(sid => { const x = stu(sid); return `<button class="stud ${state.att.has(key + sid) ? 'ok' : ''}" data-a="att" data-k="${key + sid}" style="--c:${s.color}">${av(x.name, x.color)}${esc(x.name)}</button>`; }).join('') : '<span class="muted">Sin alumnos inscritos.</span>'}</div></div>`;
      prev = c.hour;
    });
    root.innerHTML = `<div class="view">${head('Vista del profesor', 'Cuadro diario de alumnos por franja horaria. Toca un alumno para pasar lista.')}
      <div class="toolbar"><select class="input" id="t" style="width:auto;flex:none;min-width:230px" aria-label="Instructor">${D.INSTR.map(x => `<option value="${x.id}" ${x.id === i.id ? 'selected' : ''}>${esc(x.name)} · ${D.spec(x.spec).name}</option>`).join('')}</select><div class="daytabs">${D.DAYS.map((d, n) => `<button class="daytab ${n === day ? 'on' : ''}" data-a="day" data-v="${n}"><b>${d}</b><span>${n === 0 ? 'Hoy · 30 nov' : n + ' dic'}</span></button>`).join('')}</div></div>
      <div class="grid g3" style="margin-bottom:16px"><div class="card kpi" style="--c:${s.color}"><div class="l">Clases del día</div><div class="v num">${mine.length}</div></div><div class="card kpi" style="--c:var(--accent2)"><div class="l">Alumnos citados</div><div class="v num">${tot}</div></div><div class="card kpi" style="--c:var(--ok)"><div class="l">Asistencia marcada</div><div class="v num">${checked}<span class="muted" style="font-size:22px">/${tot}</span></div></div></div>
      <div class="card"><div class="tl">${tl || `<div class="empty">${esc(i.name)} no tiene clases este día.</div>`}</div></div></div>`;
    $('#t').onchange = e => { state.teacher = e.target.value; viewProfesor(); };
    root.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'day') { state.tday = +a.dataset.v; viewProfesor(); }
      if (a.dataset.a === 'att') { const k = a.dataset.k; state.att.has(k) ? state.att.delete(k) : state.att.add(k); const y = scrollY; viewProfesor(); scrollTo(0, y); } };
  }

  /* ================= Router ================= */
  const ROUTES = { dashboard: viewDashboard, alumnos: viewAlumnos, instructores: viewInstructores, pagos: viewPagos, nominas: viewNominas, calendario: viewCalendario, profesor: viewProfesor };
  const LABEL = { dashboard: 'Panel', alumnos: 'Gestión', instructores: 'Gestión', pagos: 'Finanzas', nominas: 'Finanzas', calendario: 'Planificación', profesor: 'Planificación', natacion: 'Especialidades', spinning: 'Especialidades', zumba: 'Especialidades', yoga: 'Especialidades' };
  function route() {
    const h = (location.hash || '#dashboard').slice(1), name = ROUTES[h] || D.spec(h) ? h : 'dashboard';
    $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === name));
    $('#crumb').textContent = LABEL[name];
    $('#side').classList.remove('open');
    closeModal();
    (ROUTES[name] || (() => viewSpec(name)))();
  }
  window.addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
  const setTheme = t => { document.documentElement.dataset.theme = t; $('#themelbl').textContent = t === 'dark' ? 'Modo claro' : 'Modo oscuro'; try { localStorage.setItem('ds-theme', t); } catch (e) {} };
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  $('#burger').onclick = () => $('#side').classList.toggle('open');
  route();
})();
