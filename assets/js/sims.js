/* Simuladores del curso: escritorio de Windows 11, asistente de instalación,
   navegador, FileZilla Client y WampServer. Todo es una simulación educativa:
   no se conecta a ningún servidor ni instala nada.
   Cada simulador recibe api = { log(texto, tipo), flag(nombre), user(), speed() }. */
(function () {
  const S = window.SIMS = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const kb = n => (n < 1024 ? n + ' B' : (n / 1024).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' KB');
  const num = n => n.toLocaleString('es-ES');
  const now = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  S.byDemo = false;

  /* ---------- Iconos ---------- */
  const I = {
    folder: s => '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M3 11a3 3 0 013-3h12l4 4h20a3 3 0 013 3v4H3z" fill="#e9a92f"/><path d="M3 17h42v20a3 3 0 01-3 3H6a3 3 0 01-3-3z" fill="#ffcb3d"/></svg>',
    file: s => '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M10 3h20l10 10v32H10z" fill="#fff" stroke="#8a90a2" stroke-width="3"/><path d="M30 3v10h10" fill="#eef0f5" stroke="#8a90a2" stroke-width="3"/></svg>',
    up: s => '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M3 11a3 3 0 013-3h12l4 4h20a3 3 0 013 3v4H3z" fill="#e9a92f"/><path d="M3 17h42v20a3 3 0 01-3 3H6a3 3 0 01-3-3z" fill="#ffcb3d"/><path d="M24 36V22m-7 6l7-7 7 7" stroke="#7a5200" stroke-width="3.5" fill="none"/></svg>',
    edge: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1583c7"/><path d="M6 13c0-4 3-6 6.5-6S19 9 19 12c0 1.6-1.2 2.6-3 2.6H9.6c.3 2.2 2.2 3.6 4.6 3.6 1.4 0 2.8-.4 3.8-1.1-1.3 2-3.5 3.2-6 3.2C8.5 20.3 6 17.3 6 13z" fill="#5fe0a5" opacity=".9"/></svg>',
    explorer: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 6a2 2 0 012-2h6l2 2h8a2 2 0 012 2v1H2z" fill="#e9a92f"/><path d="M2 9h20v9a2 2 0 01-2 2H4a2 2 0 01-2-2z" fill="#ffcb3d"/></svg>',
    fz: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#b8131a"/><path d="M7 6h10v2.6l-6.2 6.8H17V18H7v-2.6l6.2-6.8H7z" fill="#fff"/></svg>',
    wamp: c => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="1" y="2" width="22" height="20" rx="5" fill="' + c + '"/><path d="M4.5 7l2.6 10h1.6L12 10l3.3 7h1.6L19.5 7h-2.2l-1.7 7-3-6.6h-1.2l-3 6.6-1.7-7z" fill="#fff"/></svg>',
    setup: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="3" fill="#2b88d8"/><path d="M12 7v7m-3.5-3.5L12 14l3.5-3.5M7 17h10" stroke="#fff" stroke-width="1.8" fill="none"/></svg>',
    cmd: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="3" fill="#1e1e1e"/><path d="M6 9l3 3-3 3M11 15h6" stroke="#fff" stroke-width="1.8" fill="none"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="#5b6170"/><path d="M5 7V5a3 3 0 016 0v2" stroke="#5b6170" stroke-width="1.6" fill="none"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 2L1 21h22z" fill="#f2b632"/><path d="M12 9v5m0 3v.5" stroke="#1a1a1a" stroke-width="2.2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="#0067c0"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/></svg>'
  };
  S.I = I;

  /* ======================================================================
     Escritorio con barra de tareas, ventanas e iconos
     ====================================================================== */
  S.desktop = function (host, api) {
    const D = { wins: {}, active: null, onTray: null, api };
    host.classList.add('sim');
    host.innerHTML = '<div class="dk"><span class="dk-badge">Simulación</span><div class="dk-icons"></div><div class="dk-area"></div><div class="dk-pop" hidden></div>' +
      '<div class="dk-task"><button type="button" class="dk-start" title="Inicio" aria-label="Inicio"><svg viewBox="0 0 16 16" width="18" height="18"><rect x="1" y="1" width="6.5" height="6.5" fill="#0078d4"/><rect x="8.5" y="1" width="6.5" height="6.5" fill="#0078d4"/><rect x="1" y="8.5" width="6.5" height="6.5" fill="#0078d4"/><rect x="8.5" y="8.5" width="6.5" height="6.5" fill="#0078d4"/></svg></button><div class="dk-apps"></div><div class="dk-tray"></div><div class="dk-clock"></div></div></div>';
    const q = s => host.querySelector(s);
    const tick = () => { const d = new Date(); const c = q('.dk-clock'); if (c) c.innerHTML = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '<br>' + d.toLocaleDateString('es-ES'); };
    tick(); D.clock = setInterval(() => { if (!host.isConnected) clearInterval(D.clock); else tick(); }, 20000);
    D.add = (id, name, icon, opts = {}) => {
      const w = document.createElement('section');
      w.className = 'dk-win ' + (opts.cls || ''); w.dataset.win = id; w.hidden = true;
      w.innerHTML = '<div class="dk-tb"><span class="dk-ti">' + icon + '<span>' + esc(name) + '</span></span><span class="dk-ctl"><button type="button" data-dk="min" aria-label="Minimizar">&#8211;</button><button type="button" aria-label="Maximizar">&#9744;</button><button type="button" class="x" data-dk="close" aria-label="Cerrar">&#10005;</button></span></div><div class="dk-body"></div>';
      q('.dk-area').appendChild(w);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dk-app'; b.dataset.app = id; b.title = name; b.hidden = true; b.innerHTML = icon;
      q('.dk-apps').appendChild(b);
      D.wins[id] = { w, b, name, onClose: opts.onClose };
      return w.querySelector('.dk-body');
    };
    D.title = (id, t) => { const s = D.wins[id].w.querySelector('.dk-ti span'); if (s) s.textContent = t; };
    D.body = id => D.wins[id].w.querySelector('.dk-body');
    D.open = id => { Object.entries(D.wins).forEach(([k, v]) => { v.w.hidden = k !== id; v.b.classList.toggle('on', k === id); }); D.wins[id].b.hidden = false; D.active = id; D.pop(null); };
    D.close = id => { const v = D.wins[id]; if (!v) return; v.w.hidden = true; v.b.hidden = true; v.b.classList.remove('on'); if (D.active === id) { D.active = null; const o = Object.keys(D.wins).find(k => !D.wins[k].b.hidden); if (o) D.open(o); } if (v.onClose) v.onClose(); };
    D.isOpen = id => D.wins[id] && !D.wins[id].b.hidden;
    D.icon = (id, label, icon, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dk-ico'; b.dataset.ico = id; b.innerHTML = icon + '<span>' + esc(label) + '</span>'; b.addEventListener('click', e => { b.classList.add('sel'); if (e.detail >= 2) fn(); }); q('.dk-icons').appendChild(b); };
    D.clearIcons = () => { q('.dk-icons').innerHTML = ''; };
    D.tray = html => { q('.dk-tray').innerHTML = html; };
    D.pop = (html, cls) => { const p = q('.dk-pop'); if (!html) { p.hidden = true; p.innerHTML = ''; return; } p.className = 'dk-pop ' + (cls || ''); p.innerHTML = html; p.hidden = false; D.popT = Date.now(); return p; };
    D.toast = (t, b) => { const el = document.createElement('div'); el.className = 'dk-toast'; el.innerHTML = '<b>' + esc(t) + '</b><span>' + esc(b) + '</span>'; q('.dk').appendChild(el); setTimeout(() => el.remove(), 3800); };
    host.addEventListener('click', e => {
      const a = e.target.closest('[data-app]'); if (a) { D.open(a.dataset.app); return; }
      const k = e.target.closest('[data-dk]'); if (k) { const id = k.closest('[data-win]').dataset.win; if (k.dataset.dk === 'close') D.close(id); else { D.wins[id].w.hidden = true; D.wins[id].b.classList.remove('on'); D.active = null; } return; }
      if (!e.target.closest('.dk-ico')) host.querySelectorAll('.dk-ico.sel').forEach(b => b.classList.remove('sel'));
      if (!e.target.closest('.dk-pop,.dk-tray') && Date.now() - (D.popT || 0) > 60) D.pop(null);
    });
    /* Solo las acciones reales de la persona pausan la demostración */
    host.addEventListener('pointerdown', e => { if (e.isTrusted) api.user(); }, true);
    host.addEventListener('keydown', e => { if (e.isTrusted) api.user(); }, true);
    return D;
  };

  /* ======================================================================
     Asistente de instalación (estilo NSIS / Inno Setup)
     ====================================================================== */
  S.wizard = function (body, def, api, done) {
    let i = 0; const val = {};
    const draw = () => {
      const p = def.pages[i];
      let inner = '';
      if (p.type === 'license') inner = '<div class="wz-box">' + p.text.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' + (p.radio ? '<label class="wz-r"><input type="radio" name="lic" data-wz-v="yes"' + (val[p.id] ? ' checked' : '') + '> ' + esc(p.radio[0]) + '</label><label class="wz-r"><input type="radio" name="lic" data-wz-v="no"' + (!val[p.id] ? ' checked' : '') + '> ' + esc(p.radio[1]) + '</label>' : '');
      if (p.type === 'text') inner = '<div class="wz-text">' + p.html + '</div>';
      if (p.type === 'radio') inner = p.opts.map((o, k) => '<label class="wz-r"><input type="radio" name="r' + i + '" data-wz-v="' + k + '"' + ((val[p.id] ?? p.def ?? 0) === k ? ' checked' : '') + '> ' + esc(o) + '</label>').join('');
      if (p.type === 'checks') { val[p.id] = val[p.id] || p.items.map(x => !!x[1]); inner = '<div class="wz-checks">' + p.items.map((x, k) => '<label class="wz-c' + (x[2] ? ' fixed' : '') + '"><input type="checkbox" data-wz-c="' + k + '"' + (val[p.id][k] ? ' checked' : '') + (x[2] ? ' disabled' : '') + '> ' + esc(x[0]) + '</label>').join('') + '</div>' + (p.note ? '<p class="wz-note">' + esc(p.note) + '</p>' : ''); }
      if (p.type === 'path') { if (val[p.id] === undefined) val[p.id] = p.def; inner = '<p>' + esc(p.label) + '</p><div class="wz-path"><input type="text" data-wz-path value="' + esc(val[p.id]) + '" spellcheck="false" aria-label="Carpeta"><button type="button" class="wz-b" data-wz="browse">' + esc(def.browse || 'Examinar…') + '</button></div><p class="wz-warn" id="wz-warn" hidden></p>' + (p.space ? '<p class="wz-note">' + esc(p.space) + '</p>' : ''); }
      if (p.type === 'offer') inner = '<div class="wz-offer"><div class="wz-offer-ad"><b>' + esc(p.product) + '</b><span>' + esc(p.pitch) + '</span><small>' + esc(p.fine) + '</small></div></div><label class="wz-r"><input type="radio" name="of" data-wz-v="acc"' + (val[p.id] === 'acc' ? ' checked' : '') + '> ' + esc(p.accept) + '</label><label class="wz-r"><input type="radio" name="of" data-wz-v="dec"' + (val[p.id] === 'dec' ? ' checked' : '') + '> ' + esc(p.decline) + '</label>';
      if (p.type === 'progress') inner = '<p id="wz-st">' + esc(p.label) + '</p><div class="wz-bar"><i id="wz-bar"></i></div><pre class="wz-files" id="wz-files"></pre>';
      if (p.type === 'ask') inner = '<div class="wz-ask">' + I.warn + '<p>' + esc(p.q) + '</p></div><div class="wz-askb"><button type="button" class="wz-b pri" data-wz="yes">' + esc(p.yes) + '</button><button type="button" class="wz-b" data-wz="no">' + esc(p.no) + '</button></div>';
      if (p.type === 'finish') inner = '<p>' + esc(p.text) + '</p>' + (p.run ? '<label class="wz-c"><input type="checkbox" data-wz-run checked> ' + esc(p.run) + '</label>' : '');
      const side = p.type === 'finish' || p.first;
      const nextLabel = p.type === 'finish' ? (def.finish || 'Finish') : p.type === 'license' && !p.radio ? (def.agree || 'I Agree') : p.nextLabel || (def.next || 'Next >');
      body.innerHTML = '<div class="wz' + (side ? ' side' : '') + '" style="--wz:' + (def.color || '#2b88d8') + '">' +
        (side ? '<div class="wz-art">' + def.art + '</div>' : '<div class="wz-head"><div><b>' + esc(p.title) + '</b><span>' + esc(p.sub || '') + '</span></div><span class="wz-logo">' + def.logo + '</span></div>') +
        '<div class="wz-main">' + (side ? '<h3>' + esc(p.title) + '</h3>' : '') + inner + '</div>' +
        '<div class="wz-foot"><span class="wz-brand">' + esc(def.brand) + '</span><button type="button" class="wz-b" data-wz="back"' + (i === 0 || p.type === 'progress' || p.type === 'finish' ? ' disabled' : '') + '>' + esc(def.back || '< Back') + '</button>' +
        (p.type === 'ask' ? '' : '<button type="button" class="wz-b pri" data-wz="next"' + (p.type === 'progress' ? ' disabled' : '') + '>' + esc(nextLabel) + '</button>') +
        '<button type="button" class="wz-b" data-wz="cancel"' + (p.type === 'finish' ? ' disabled' : '') + '>' + esc(def.cancel || 'Cancel') + '</button></div></div>';
      if (p.say) api.log(p.say, 'info');
      if (p.type === 'progress') runProgress(p);
      if (p.type === 'path') checkPath(p);
      const nb = body.querySelector('[data-wz=next]');
      if (nb && p.type === 'license' && p.radio) nb.disabled = !val[p.id];
      if (nb && p.type === 'offer') nb.disabled = !val[p.id];
    };
    const checkPath = p => { const w = body.querySelector('#wz-warn'); const msg = p.check ? p.check(val[p.id]) : ''; if (w) { w.hidden = !msg; w.textContent = msg || ''; } return msg; };
    const runProgress = async p => {
      const bar = body.querySelector('#wz-bar'), fl = body.querySelector('#wz-files');
      for (let k = 0; k <= p.files.length; k++) {
        if (!body.isConnected || def.pages[i] !== p) return;
        bar.style.width = (k / p.files.length * 100) + '%';
        if (k < p.files.length) { fl.textContent = (p.verb || 'Extract: ') + p.files[k] + '\n' + fl.textContent.split('\n').slice(0, 5).join('\n'); }
        await sleep(260 / api.speed());
      }
      api.flag('wz:' + p.id);
      i++; draw();
    };
    const next = () => {
      const p = def.pages[i];
      if (p.type === 'path') { const m = checkPath(p); if (m && p.block) { api.log(m, 'warn'); return; } if (m) api.log(m, 'warn'); }
      if (p.type === 'offer') api.log(val[p.id] === 'dec' ? 'Has rechazado el programa adicional: solo se instalará FileZilla.' : 'Cuidado: has aceptado instalar un programa que no necesitas. Vuelve atrás y elige Decline.', val[p.id] === 'dec' ? 'ok' : 'warn');
      if (p.leave) p.leave(val[p.id], val);
      if (p.type === 'offer') api.flag('wz:' + p.id + '-' + val[p.id]);
      api.flag('wz:' + p.id);
      if (p.type === 'finish') { const r = body.querySelector('[data-wz-run]'); done(val, r ? r.checked : false); return; }
      i++; draw();
    };
    body.onclick = e => {
      const b = e.target.closest('[data-wz]'); if (!b || b.disabled) return;
      const a = b.dataset.wz, p = def.pages[i];
      if (a === 'next') next();
      if (a === 'back') { i = Math.max(0, i - 1); draw(); }
      if (a === 'cancel') api.log('Si cancelas, el programa no se instala. Pulsa Siguiente para continuar.', 'warn');
      if (a === 'browse') api.log('En el instalador real se abriría una ventana para elegir la carpeta. Aquí puedes escribir la ruta directamente.', 'info');
      if (a === 'yes' || a === 'no') { val[p.id] = a; if (p.leave) p.leave(a, val); api.flag('wz:' + p.id); api.log(a === 'yes' ? p.onYes : p.onNo, 'info'); i++; draw(); }
    };
    body.onchange = e => {
      const p = def.pages[i], t = e.target;
      if (t.dataset.wzV !== undefined) { val[p.id] = p.type === 'radio' ? +t.dataset.wzV : p.type === 'license' ? t.dataset.wzV === 'yes' : t.dataset.wzV; if (p.type === 'radio' && p.warn && p.warn[val[p.id]]) api.log(p.warn[val[p.id]], 'warn'); draw(); }
      if (t.dataset.wzC !== undefined) val[p.id][+t.dataset.wzC] = t.checked;
    };
    body.oninput = e => { const p = def.pages[i]; if (e.target.matches('[data-wz-path]')) { val[p.id] = e.target.value; checkPath(p); } };
    draw();
    return { get page() { return def.pages[i].id; }, val };
  };

  /* ======================================================================
     Navegador (estilo Microsoft Edge)
     ====================================================================== */
  S.browser = function (body, pages, api) {
    const B = { url: '', hist: [] };
    body.innerHTML = '<div class="br"><div class="br-bar"><button type="button" data-br="back" aria-label="Atrás">&#8592;</button><button type="button" data-br="reload" aria-label="Actualizar">&#10227;</button><label class="br-url">' + I.lock + '<input data-br-url spellcheck="false" aria-label="Dirección"></label></div><div class="br-page"></div><div class="br-dl" hidden></div></div>';
    const page = body.querySelector('.br-page'), urlIn = body.querySelector('[data-br-url]');
    B.go = (url, push = true) => {
      if (push && B.url) B.hist.push(B.url);
      B.url = url; urlIn.value = url;
      const r = pages(url, B);
      page.innerHTML = r && r.html ? r.html : '<div class="br-err"><h2>No se puede acceder a esta página</h2><p>Comprueba si hay un error de escritura en <b>' + esc(url) + '</b>.</p><p class="br-code">ERR_NAME_NOT_RESOLVED</p></div>';
      page.scrollTop = 0;
      if (r && r.say) api.log(r.say, r.kind || 'info');
      if (r && r.flag) api.flag(r.flag);
      if (r && r.after) r.after(page);
    };
    B.reload = () => B.go(B.url, false);
    B.download = (name, size, onOpen) => {
      const d = body.querySelector('.br-dl'); d.hidden = false;
      d.innerHTML = '<div class="br-dli">' + I.setup + '<div><b>' + esc(name) + '</b><span id="dlst">Descargando…</span><i class="br-dlbar"><i></i></i></div><button type="button" class="br-open" data-br="open" disabled>Abrir archivo</button></div>';
      api.log('Se descarga ' + name + ' (' + size + ') en la carpeta Descargas.', 'info');
      const bar = d.querySelector('.br-dlbar i');
      requestAnimationFrame(() => { bar.style.transition = 'width ' + (1.2 / api.speed()) + 's linear'; bar.style.width = '100%'; });
      setTimeout(() => { if (!d.isConnected) return; d.querySelector('#dlst').textContent = size + ' · Completado'; const o = d.querySelector('[data-br=open]'); o.disabled = false; B.onOpen = onOpen; api.flag('dl:' + name); }, 1250 / api.speed());
    };
    body.addEventListener('click', e => {
      const b = e.target.closest('[data-br]');
      if (b) { if (b.dataset.br === 'back' && B.hist.length) B.go(B.hist.pop(), false); if (b.dataset.br === 'reload') B.reload(); if (b.dataset.br === 'open' && B.onOpen) { body.querySelector('.br-dl').hidden = true; B.onOpen(); } return; }
      const l = e.target.closest('[data-href]'); if (l) { e.preventDefault(); B.go(l.dataset.href); return; }
      const d = e.target.closest('[data-dl]'); if (d) { e.preventDefault(); if (B.onDl) B.onDl(d.dataset.dl, d); }
    });
    urlIn.addEventListener('keydown', e => { if (e.key === 'Enter') { let u = urlIn.value.trim(); if (!/^https?:\/\//.test(u)) u = 'http://' + u; B.go(u); } });
    return B;
  };

  /* Ventana de consola (para check_vcredist y la prueba del puerto 80) */
  S.console = function (body, lines, api, onDone) {
    body.innerHTML = '<pre class="dk-con"></pre>';
    const pre = body.firstChild;
    (async () => { for (const l of lines) { if (!pre.isConnected) return; const s = document.createElement('span'); s.className = l[1] || ''; s.textContent = l[0] + '\n'; pre.appendChild(s); pre.scrollTop = pre.scrollHeight; await sleep(110 / api.speed()); } if (onDone) onDone(); })();
  };

  /* UAC: control de cuentas de usuario */
  const api0 = D => D.api;
  S.uac = function (D, app, publisher, onYes) {
    const pop = D.pop('<div class="uac"><div class="uac-h">Control de cuentas de usuario</div><div class="uac-b"><b>¿Quieres permitir que esta aplicación realice cambios en el dispositivo?</b><div class="uac-app">' + I.setup + '<span>' + esc(app) + '</span></div><p>Editor comprobado: ' + esc(publisher) + '<br>Origen del archivo: Unidad de disco duro en este equipo</p><div class="uac-f"><button type="button" class="pri" data-uac="yes">Sí</button><button type="button" data-uac="no">No</button></div></div></div>', 'center dim');
    pop.onclick = e => { const b = e.target.closest('[data-uac]'); if (!b) return; D.pop(null); if (b.dataset.uac === 'yes') onYes(); else api0(D).log('Has pulsado No: Windows no deja que el instalador haga cambios y no se instala nada.', 'warn'); };
  };

  /* ======================================================================
     Demostración automática: un puntero que hace los pasos por ti
     ====================================================================== */
  S.demo = function (wrap, api) {
    const cur = document.createElement('div'); cur.className = 'sim-cur'; cur.hidden = true;
    cur.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 11-6.5 1.2L16 21l-3 1.4-3.4-6.8L4 20z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    wrap.appendChild(cur);
    let x = 40, y = 40;
    const find = async (sel, my) => { for (let k = 0; k < 60; k++) { const el = wrap.querySelector(sel); if (el && el.offsetParent !== null && !el.disabled) return el; if (!api.alive(my)) return null; await sleep(100); } return null; };
    const moveTo = async (el, my) => {
      const wb = wrap.getBoundingClientRect(), eb = el.getBoundingClientRect();
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const eb2 = el.getBoundingClientRect();
      const tx = eb2.left - wb.left + Math.min(eb2.width / 2, 40), ty = eb2.top - wb.top + eb2.height / 2;
      cur.hidden = false;
      const d = Math.hypot(tx - x, ty - y), t = Math.min(900, 250 + d * .9) / api.speed();
      cur.style.transition = 'transform ' + t + 'ms cubic-bezier(.4,.1,.2,1)';
      cur.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
      x = tx; y = ty; void eb;
      await api.wait(t + 60, my);
    };
    const ripple = () => { const r = document.createElement('i'); r.className = 'sim-rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; wrap.appendChild(r); setTimeout(() => r.remove(), 600); };
    const fire = (el, ev) => { S.byDemo = true; try { el.dispatchEvent(ev); } finally { S.byDemo = false; } };
    const center = el => { const b = el.getBoundingClientRect(); return { clientX: b.left + Math.min(b.width / 2, 40), clientY: b.top + b.height / 2 }; };
    async function step(a, my) {
      const [type, sel, v] = a;
      if (type === 'wait') return api.wait(sel, my);
      if (type === 'flag') { for (let k = 0; k < 200; k++) { if (api.has(sel)) return true; if (!api.alive(my)) return false; await api.wait(100, my); } return false; }
      const el = await find(sel, my); if (!el) return false;
      await moveTo(el, my); if (!api.alive(my)) return false;
      if (type === 'click' || type === 'dbl') { ripple(); fire(el, new MouseEvent('click', Object.assign({ bubbles: true, cancelable: true, detail: 1 }, center(el)))); if (type === 'dbl') { await api.wait(140, my); const el2 = wrap.querySelector(sel) || el; ripple(); fire(el2, new MouseEvent('click', Object.assign({ bubbles: true, cancelable: true, detail: 2 }, center(el2)))); } }
      if (type === 'ctrl') { ripple(); fire(el, new MouseEvent('click', Object.assign({ bubbles: true, cancelable: true, detail: 1, ctrlKey: true }, center(el)))); }
      if (type === 'right') { ripple(); fire(el, new MouseEvent('contextmenu', Object.assign({ bubbles: true, cancelable: true }, center(el)))); }
      if (type === 'type') { el.focus(); fire(el, new MouseEvent('click', { bubbles: true, detail: 1 })); el.value = ''; for (const ch of String(v)) { el.value += ch; fire(el, new Event('input', { bubbles: true })); await api.wait(45, my); if (!api.alive(my)) return false; } fire(el, new Event('change', { bubbles: true })); }
      if (type === 'select') { el.value = v; fire(el, new Event('change', { bubbles: true })); }
      if (type === 'check') { ripple(); el.checked = v !== false; fire(el, new Event('change', { bubbles: true })); }
      if (type === 'key') { const [k, mod] = String(v).split('+').reverse(); fire(el, new KeyboardEvent('keydown', { key: k, bubbles: true, ctrlKey: mod === 'Ctrl' })); }
      if (type === 'drag') {
        const to = await find(v, my); if (!to) return false;
        cur.classList.add('drag'); await moveTo(to, my); cur.classList.remove('drag');
        fire(to, new CustomEvent('simdrop', { bubbles: true, detail: { from: el } }));
      }
      await api.wait(260, my);
      return true;
    }
    return { async run(list, my) { for (const a of list || []) { if (!api.alive(my)) return; await step(a, my); } }, hide() { cur.hidden = true; } };
  };
})();

/* ======================================================================
   FileZilla Client 3.72.1 (simulación)
   Servidor ficticio del aula: ftp.mesacreativa.test · alumno · Aula2026!
   ====================================================================== */
(function () {
  const S = window.SIMS, I = S.I;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const num = n => n.toLocaleString('es-ES');
  const SRV = { host: 'ftp.mesacreativa.test', ip: '203.0.113.25', user: 'alumno', pass: 'Aula2026!', web: 'www.mesacreativa.test' };
  S.FZ_SERVER = SRV;
  const stamp = d => { const p = x => String(x).padStart(2, '0'); return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const old = new Date(Date.now() - 9 * 864e5);
  const D_ = (name, kids, perm = 0o755) => ({ name, dir: true, kids: new Map((kids || []).map(k => [k.name, k])), t: stamp(old), perm });
  const F_ = (name, size, perm = 0o644) => ({ name, dir: false, size, t: stamp(old), perm });
  const clone = n => n.dir ? Object.assign(D_(n.name, [...n.kids.values()].map(clone), n.perm), {}) : Object.assign(F_(n.name, n.size, n.perm), { ours: n.ours });
  const typeOf = n => n.dir ? 'Directorio de archivos' : ({ html: 'Documento HTML', css: 'Hoja de estilos', js: 'Archivo JavaScript', webp: 'Archivo WEBP', svg: 'Imagen SVG', txt: 'Documento de texto', xml: 'Archivo XML', md: 'Archivo MD', log: 'Archivo LOG', json: 'Archivo JSON', exe: 'Aplicación' }[(n.name.split('.').pop() || '').toLowerCase()] || (n.name.startsWith('.') ? 'Archivo ' + n.name.slice(1).toUpperCase() : 'Archivo'));
  const permStr = n => (n.dir ? 'd' : '-') + [6, 3, 0].map(s => ((n.perm >> s) & 4 ? 'r' : '-') + ((n.perm >> s) & 2 ? 'w' : '-') + ((n.perm >> s) & 1 ? 'x' : '-')).join('');

  function localFS() {
    const site = D_('mi-web', [
      D_('assets', [D_('css', [F_('styles.css', 18432)]), D_('img', [F_('logo.webp', 6144), F_('equipo.webp', 48128), F_('hero.webp', 92160)]), D_('js', [F_('main.js', 7168)])]),
      D_('node_modules', [D_('linkinator', [F_('package.json', 2048)]), D_('lighthouse', [F_('package.json', 3072)])]),
      F_('index.html', 9216), F_('servicios.html', 7168), F_('contacto.html', 5120), F_('404.html', 1536),
      F_('robots.txt', 96), F_('sitemap.xml', 640), F_('favicon.svg', 443), F_('.env', 212), F_('.gitignore', 120), F_('README.md', 1800)
    ]);
    return D_('C:', [D_('Users', [D_('ana', [D_('Desktop', []), D_('Downloads', []), D_('Documents', [site, D_('copias', [])])])])]);
  }
  function remoteFS() {
    return D_('/', [D_('public_html', [D_('cgi-bin', []), Object.assign(F_('index.html', 1210), { placeholder: true }), F_('.htaccess', 180)]), D_('logs', [F_('access.log', 40960)]), D_('tmp', [])]);
  }
  const at = (root, parts) => { let n = root; for (const p of parts) { if (!n || !n.dir) return null; n = n.kids.get(p); } return n || null; };
  const sorted = n => [...n.kids.values()].sort((a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  const totals = n => { let f = 0, d = 0, b = 0; n.kids.forEach(c => { if (c.dir) d++; else { f++; b += c.size; } }); return { f, d, b }; };
  const sizeOf = n => n.dir ? [...n.kids.values()].reduce((a, c) => a + sizeOf(c), 0) : n.size;
  const lpath = p => p.length ? (p.length === 1 ? p[0] + '\\' : p.join('\\') + '\\') : '';
  const rpath = p => '/' + p.join('/');

  S.filezilla = function (host, api) {
    const D = S.desktop(host, api);
    const F = { D, flags: new Set() };
    let st;
    const flag = f => { if (!F.flags.has(f)) { F.flags.add(f); api.flag(f); } };
    F.flag = flag;
    const api2 = Object.assign({}, api, { flag: f => flag(f) });

    /* ----- Estado ----- */
    F.reset = () => {
      st = { local: localFS(), remote: remoteFS(), lcwd: ['C:', 'Users', 'ana', 'Documents'], rcwd: [], conn: null, log: [], q: [], ok: [], bad: [], qtab: 0, sel: { local: new Set(), remote: new Set() },
        qc: { host: '', user: '', pass: '', port: '' }, sites: [], site: null, dlg: null, menu: null, trustCert: false, trustKey: false, always: null, busy: false };
    };
    F.reset();

    /* ----- Apps del escritorio ----- */
    const fzBody = D.add('fz', 'FileZilla', I.fz, { cls: 'fzwin' });
    const brBody = D.add('edge', 'Microsoft Edge', I.edge);
    const wzBody = D.add('setup', 'FileZilla Client 3.72.1 Setup', I.setup, { cls: 'wzwin' });
    const B = S.browser(brBody, url => page(url), api2);

    function page(url) {
      const u = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (u.startsWith('filezilla-project.org/download')) return {
        html: '<div class="mock"><p class="mock-tag">Simulación educativa de la página de descarga (simplificada)</p><h1>Download FileZilla Client for Windows (64bit x86)</h1><p>The latest stable version of FileZilla Client is <b>3.72.1</b></p><p>Please select the file appropriate for your platform below.</p>' +
          '<button type="button" class="mock-dl" data-dl="fz">Download<br><small>FileZilla Client</small></button><p class="mock-small">The 64bit versions of Windows 8.1, 10 and 11 are supported.</p>' +
          '<div class="mock-warn">⚠ The installer may include bundled offers. Lee cada pantalla del instalador y rechaza lo que no necesites.</div>' +
          '<p><a href="#" data-href="https://filezilla-project.org/download.php?show_all=1">Show additional download options</a></p></div>',
        say: 'Esta es la página oficial de descarga: filezilla-project.org. Descarga siempre desde la web del proyecto, nunca desde portales de descargas.', flag: 'fz-page'
      };
      if (u.startsWith('filezilla-project.org/download.php?show_all')) return { html: '<div class="mock"><p class="mock-tag">Simulación educativa</p><h1>Download FileZilla Client</h1><p>The latest stable version of FileZilla Client is <b>3.72.1</b></p><table class="mock-t"><tr><td>Windows (64bit x86)</td><td><a href="#" data-dl="fz">FileZilla_3.72.1_win64-setup.exe</a></td></tr><tr><td>macOS (Apple Silicon)</td><td>FileZilla_3.72.1_macos-arm64.app.tar.bz2</td></tr><tr><td>Linux (64bit x86)</td><td>FileZilla_3.72.1_x86_64-linux-gnu.tar.xz</td></tr></table><p class="mock-small">Junto a cada archivo, la web publica su hash SHA-512 para comprobar que la descarga no se ha alterado.</p></div>', say: 'Las opciones adicionales muestran todos los sistemas y el hash de cada archivo.' };
      if (u === SRV.web || u === 'mesacreativa.test') return webPreview();
      return null;
    }
    B.onDl = () => B.download('FileZilla_3.72.1_win64-setup.exe', '13,1 MB', () => S.uac(D, 'FileZilla Client 3.72.1 Setup', 'Tim Kosse', () => { flag('uac'); api.log('Has dado permiso de administrador: el instalador puede escribir en Archivos de programa.', 'ok'); startWizard(); }));

    function webPreview() {
      const ph = at(st.remote, ['public_html']);
      const idx = ph && ph.kids.get('index.html');
      if (!idx) return { html: '<div class="srv-err"><h1>Forbidden</h1><p>You don\'t have permission to access this resource.</p><hr><i>Apache Server at ' + SRV.web + ' Port 443</i></div>', say: 'Error 403: en public_html no hay index.html, así que el servidor no sabe qué página mostrar.', kind: 'warn' };
      if (!(idx.perm & 0o004)) { flag('saw-403'); return { html: '<div class="srv-err"><h1>Forbidden</h1><p>You don\'t have permission to access this resource.</p><hr><i>Apache Server at ' + SRV.web + ' Port 443</i></div>', say: 'Error 403: index.html tiene permisos ' + idx.perm.toString(8) + ' (' + permStr(idx) + '): el servidor web no puede leerlo. Los archivos públicos necesitan 644.', kind: 'warn' }; }
      if (idx.placeholder) { flag('saw-placeholder'); return { html: '<div class="fz-ph"><h1>Próximamente</h1><p>Este dominio está alojado en el servidor del aula. El propietario aún no ha subido su web.</p></div>', say: 'Todavía se ve la página provisional del hosting: falta subir tu index.html a public_html.', kind: 'warn' }; }
      const css = at(st.remote, ['public_html', 'assets', 'css', 'styles.css']), logo = at(st.remote, ['public_html', 'assets', 'img', 'logo.webp']), hero = at(st.remote, ['public_html', 'assets', 'img', 'hero.webp']);
      const broken = alt => '<span class="brk" title="404">🖼 ' + esc(alt) + '</span>';
      const html = '<div class="site ' + (css ? 'styled' : 'plain') + '"><header>' + (logo ? '<span class="lg">MC</span>' : broken('Logo de Mesa Creativa')) + '<b>Mesa Creativa</b><nav><a>Inicio</a><a>Servicios</a><a>Contacto</a></nav></header>' +
        '<section class="hero">' + (hero ? '<div class="hi"></div>' : broken('Equipo trabajando en el taller')) + '<h1>Diseñamos y publicamos tu web</h1><p>Webs rápidas, accesibles y listas para Google.</p><a class="cta">Pide presupuesto</a></section></div>';
      const missing = [!css && 'la hoja de estilos', !logo && 'el logo', !hero && 'la imagen principal'].filter(Boolean);
      if (!missing.length) flag('web-ok'); else flag('saw-broken');
      return { html, say: missing.length ? 'La web carga, pero falta ' + missing.join(', ') + ': esos archivos no están en el servidor y dan error 404. Sube también la carpeta assets.' : '¡Tu web ya está publicada! El navegador pide index.html, styles.css y las imágenes, y el servidor los encuentra todos.', kind: missing.length ? 'warn' : 'ok' };
    }

    /* ----- Instalador ----- */
    const ART = '<div class="wz-artin">' + I.fz.replace('width="22" height="22"', 'width="64" height="64"') + '<b>FileZilla</b><span>3.72.1</span></div>';
    function startWizard() {
      D.open('setup');
      S.wizard(wzBody, {
        brand: 'Nullsoft Install System', color: '#b8131a', logo: I.fz, art: ART,
        pages: [
          { id: 'license', type: 'license', title: 'License Agreement', sub: 'Please review the license terms before installing FileZilla Client 3.72.1.', text: ['GNU GENERAL PUBLIC LICENSE · Version 2, June 1991', 'FileZilla Client es software libre: puedes usarlo, estudiarlo, compartirlo y modificarlo según la licencia GPL.', 'If you accept the terms of the agreement, click I Agree to continue.'], say: 'Licencia GPL: FileZilla es gratuito y de código abierto. Pulsa I Agree (Acepto).' },
          { id: 'offer', type: 'offer', title: 'Recommended offer', sub: 'Optional software', product: 'SuperOptimizer Toolbar 2026', pitch: '¡Acelera tu PC y navega más rápido!', fine: 'Este programa es opcional y no es necesario para usar FileZilla.', accept: 'Accept', decline: 'Decline', say: 'Esta pantalla es la «oferta incluida». No forma parte de FileZilla: marca Decline (Rechazar).' },
          { id: 'users', type: 'radio', title: 'Choose Installation Options', sub: 'Who should this application be installed for?', opts: ['Anyone who uses this computer (all users)', 'Only for me (ana)'], say: 'Para todos los usuarios del equipo (necesita administrador) o solo para ti.' },
          { id: 'components', type: 'checks', title: 'Choose Components', sub: 'Choose which features of FileZilla Client 3.72.1 you want to install.', items: [['FileZilla Client', true, true], ['Icon sets', true], ['Language files', true], ['Shell Extension', true], ['Desktop Icon', false]], note: 'Language files incluye el español. Desktop Icon pone un acceso directo en el escritorio.', say: 'Deja los idiomas marcados: así FileZilla se abre en español.' },
          { id: 'folder', type: 'path', title: 'Choose Install Location', sub: 'Choose the folder in which to install FileZilla Client 3.72.1.', label: 'Setup will install FileZilla Client 3.72.1 in the following folder.', def: 'C:\\Program Files\\FileZilla FTP Client', space: 'Space required: 42.9 MB', say: 'La carpeta por defecto, en Archivos de programa, es la correcta.' },
          { id: 'menu', type: 'path', title: 'Choose Start Menu Folder', sub: 'Choose a Start Menu folder for the FileZilla Client 3.72.1 shortcuts.', label: 'Select the Start Menu folder in which you would like to create the program\'s shortcuts.', def: 'FileZilla FTP Client', nextLabel: 'Install' },
          { id: 'install', type: 'progress', title: 'Installing', sub: 'Please wait while FileZilla Client 3.72.1 is being installed.', label: 'Extracting files…', files: ['filezilla.exe', 'fzsftp.exe', 'fzputtygen.exe', 'libfilezilla-47.dll', 'libgnutls-30.dll', 'resources\\default\\', 'locales\\es\\filezilla.mo', 'docs\\fzdefaults.xml', 'uninstall.exe'], say: 'Se copian los archivos del programa, incluidos fzsftp.exe (para SFTP) y la traducción al español.' },
          { id: 'finish', type: 'finish', first: true, title: 'Completing FileZilla Client 3.72.1 Setup', text: 'FileZilla Client 3.72.1 has been installed on your computer. Click Finish to close Setup.', run: 'Start FileZilla now' }
        ]
      }, api2, (val, run) => {
        D.close('setup'); flag('installed'); api.log('FileZilla Client 3.72.1 está instalado.', 'ok');
        D.clearIcons(); D.icon('fz', 'FileZilla', I.fz.replace('width="22" height="22"', 'width="40" height="40"'), () => launch());
        if (run) launch();
      });
    }
    function launch() { D.open('fz'); D.title('fz', 'FileZilla'); flag('fz-open'); render(); api.log('Se abre FileZilla: arriba el registro de mensajes, a la izquierda tu equipo (Sitio local) y a la derecha el servidor (Sitio remoto).', 'info'); }

    /* ----- Registro de mensajes ----- */
    const LOGC = { Estado: 'st', Comando: 'cm', Respuesta: 'rs', Error: 'er' };
    function L(kind, text) { st.log.push([kind, text]); const box = fzBody.querySelector('.fz-log'); if (box) { box.insertAdjacentHTML('beforeend', '<div class="' + LOGC[kind] + '"><b>' + kind + ':</b>\t' + esc(text) + '</div>'); box.scrollTop = box.scrollHeight; } }
    const pace = ms => sleep(ms / api.speed());

    /* ----- Diálogos ----- */
    let dlgResolve = null;
    const ask = d => new Promise(r => { st.dlg = d; dlgResolve = r; renderDlg(); });

    /* ----- Conexión ----- */
    async function connect(cfg) {
      if (st.busy) return;
      st.busy = true;
      if (st.conn) { L('Estado', 'Desconectado del servidor'); st.conn = null; }
      let h = (cfg.host || '').trim(), proto = cfg.proto || 'ftp';
      const m = h.match(/^(s?ftp):\/\//i); if (m) { proto = m[1].toLowerCase(); h = h.slice(m[0].length); }
      const port = +(cfg.port || (proto === 'sftp' ? 22 : 21));
      if (!h) { L('Error', 'No se ha indicado el servidor.'); api.log('Escribe el servidor: ' + SRV.host, 'warn'); st.busy = false; return; }
      L('Estado', 'Resolviendo la dirección de ' + h); await pace(260);
      if (![SRV.host, SRV.ip, 'mesacreativa.test'].includes(h.toLowerCase())) { L('Error', 'No se puede resolver el nombre del servidor ' + h); L('Error', 'No se pudo conectar al servidor'); api.log('El nombre del servidor está mal escrito o no existe (DNS no lo encuentra). Es ' + SRV.host + '.', 'warn'); flag('qc-fail'); st.busy = false; renderAll(); return; }
      L('Estado', 'Conectando a ' + SRV.ip + ':' + port + '...'); await pace(320);
      if ((proto === 'sftp' && port !== 22) || (proto === 'ftp' && port !== 21)) { L('Error', 'Conexión rechazada por el servidor'); L('Error', 'No se pudo conectar al servidor'); api.log('El puerto no corresponde al protocolo: FTP usa el 21 y SFTP el 22.', 'warn'); flag('qc-fail'); st.busy = false; renderAll(); return; }
      if (proto === 'sftp') {
        L('Estado', 'Conectando a ' + h + '...'); await pace(260);
        if (!st.trustKey) {
          const r = await ask({ t: 'Clave de servidor desconocida', kind: 'key' });
          if (r !== 'ok') { L('Error', 'Conexión cancelada por el usuario'); st.busy = false; renderAll(); return; }
          flag('hostkey'); api.log('Has aceptado la huella del servidor. FileZilla la guarda: si un día cambia, te avisará de un posible ataque.', 'ok');
        }
        L('Estado', 'Usando el nombre de usuario "' + cfg.user + '".'); await pace(220);
        if (cfg.user !== SRV.user || cfg.pass !== SRV.pass) return loginFail();
        L('Estado', 'Conectado a ' + h);
        st.conn = { proto: 'sftp', host: h, user: cfg.user, secure: true };
        flag('connected'); flag('connected-sftp');
      } else {
        L('Estado', 'Conexión establecida, esperando el mensaje de bienvenida...'); await pace(260);
        L('Respuesta', '220 Bienvenido al servidor FTP del aula de Mesa Creativa');
        let secure = false;
        if (cfg.enc !== 'plain') {
          L('Comando', 'AUTH TLS'); await pace(160); L('Respuesta', '234 Proceed with negotiation.');
          L('Estado', 'Inicializando TLS...'); await pace(260);
          if (!st.trustCert) {
            L('Estado', 'Verificando certificado...'); flag('cert-ask');
            const r = await ask({ t: 'Certificado desconocido', kind: 'cert' });
            if (r !== 'ok') { L('Error', 'Conexión cancelada por el usuario'); st.busy = false; renderAll(); return; }
            flag('cert'); api.log('Has aceptado el certificado: a partir de aquí usuario, contraseña y archivos viajan cifrados (FTPS).', 'ok');
          }
          L('Estado', 'Conexión TLS establecida.'); secure = true;
        }
        L('Comando', 'USER ' + cfg.user); await pace(180); L('Respuesta', '331 Please specify the password.');
        L('Comando', 'PASS ' + '*'.repeat((cfg.pass || '').length || 6)); await pace(220);
        if (cfg.user !== SRV.user || cfg.pass !== SRV.pass) return loginFail();
        L('Respuesta', '230 Login successful.');
        st.conn = { proto: 'ftp', host: h, user: cfg.user, secure };
        if (!secure) { await ask({ t: 'Conexión FTP insegura', kind: 'plain' }); flag('plain'); api.log('Con FTP plano la contraseña viaja sin cifrar y cualquiera en la red podría leerla. Usa FTPS o SFTP.', 'warn'); }
        L('Comando', 'PWD'); L('Respuesta', '257 "/" is the current directory');
        flag('connected'); if (secure) flag('connected-ftps');
      }
      L('Estado', 'Recuperando el listado del directorio...'); await pace(200);
      st.rcwd = cfg.rdir ? cfg.rdir.split('/').filter(Boolean) : [];
      if (st.conn.proto === 'ftp') { L('Comando', 'MLSD'); L('Respuesta', '226 Directory send OK.'); }
      L('Estado', 'Listado del directorio de "' + rpath(st.rcwd) + '" correcto');
      if (cfg.ldir) { const p = cfg.ldir.replace(/\\$/, '').split('\\'); if (at(st.local, p.slice(1)) || p.length === 1) st.lcwd = p; }
      api.log('Conectado a ' + h + ' por ' + (st.conn.proto === 'sftp' ? 'SFTP (puerto 22, cifrado con SSH)' : st.conn.secure ? 'FTPS (puerto 21 con TLS)' : 'FTP sin cifrar') + '. A la derecha ya ves las carpetas del servidor.', 'ok');
      st.busy = false; renderAll(); checkPlaces();
    }
    function loginFail() {
      L('Respuesta', '530 Login incorrect.'); L('Error', 'Error crítico: No se pudo conectar al servidor');
      api.log('Error 530: usuario o contraseña incorrectos. Revisa mayúsculas y símbolos: la contraseña es ' + SRV.pass, 'warn');
      flag('qc-fail'); st.busy = false; renderAll();
    }
    function disconnect() { if (!st.conn) return; st.conn = null; L('Estado', 'Desconectado del servidor'); api.log('Te has desconectado. Cierra siempre la sesión al terminar.', 'info'); flag('disconnected'); renderAll(); }

    /* ----- Navegación ----- */
    const node = side => side === 'local' ? (st.lcwd.length > 1 ? at(st.local, st.lcwd.slice(1)) : st.local) : at(st.remote, st.rcwd) || st.remote;
    function cd(side, name) {
      if (side === 'local') { if (name === '..') { if (st.lcwd.length > 1) st.lcwd.pop(); } else st.lcwd.push(name); }
      else { if (!st.conn) return; if (name === '..') st.rcwd.pop(); else st.rcwd.push(name); L('Estado', 'Recuperando el listado del directorio "' + rpath(st.rcwd) + '"...'); if (st.conn.proto === 'ftp') { L('Comando', 'CWD ' + rpath(st.rcwd)); L('Respuesta', '250 Directory successfully changed.'); } L('Estado', 'Listado del directorio de "' + rpath(st.rcwd) + '" correcto'); }
      st.sel[side] = new Set(); renderPanes(); checkPlaces();
    }
    function checkPlaces() {
      if (st.lcwd.join('\\') === 'C:\\Users\\ana\\Documents\\mi-web') flag('local-miweb');
      if (st.lcwd.join('\\') === 'C:\\Users\\ana\\Documents\\copias') flag('local-copias');
      if (st.conn && rpath(st.rcwd) === '/public_html') flag('remote-public');
    }

    /* ----- Transferencias ----- */
    function enqueue(dir, names) {
      if (!st.conn) { api.log('Primero conéctate al servidor.', 'warn'); return; }
      const src = dir === 'up' ? node('local') : node('remote'), dstBase = dir === 'up' ? st.rcwd.slice() : st.lcwd.slice();
      const add = (n, dst, srcPath) => {
        if (n.dir) { st.q.push({ mk: true, dir, name: n.name, dst: [...dst, n.name] }); sorted(n).forEach(c => add(c, [...dst, n.name], [...srcPath, n.name])); }
        else st.q.push({ dir, name: n.name, size: n.size, node: n, dst, src: srcPath, prog: 0 });
      };
      names.forEach(nm => { const n = src.kids.get(nm); if (n) add(n, dstBase, dir === 'up' ? st.lcwd : st.rcwd); });
      if (names.includes('node_modules') && dir === 'up') api.log('node_modules son herramientas de desarrollo (cientos de archivos): no se suben al servidor, no los necesita la web.', 'warn');
      st.qtab = 0; renderQueue(); runQueue();
    }
    let running = false;
    async function runQueue() {
      if (running) return; running = true;
      while (st.q.length) {
        const it = st.q[0];
        const root = it.dir === 'up' ? st.remote : st.local, base = it.dir === 'up' ? it.dst : it.dst.slice(1);
        const parent = it.mk ? at(root, base.slice(0, -1)) : at(root, base);
        if (!parent) { st.bad.push(Object.assign(it, { why: 'La carpeta de destino no existe' })); st.q.shift(); continue; }
        if (it.mk) {
          if (!parent.kids.has(it.name)) { parent.kids.set(it.name, D_(it.name, [])); parent.kids.get(it.name).t = stamp(new Date()); if (it.dir === 'up') { L('Comando', 'MKD ' + rpath(it.dst)); L('Respuesta', '257 "' + rpath(it.dst) + '" created'); } }
          st.q.shift(); renderPanes(); continue;
        }
        const exists = parent.kids.get(it.name);
        if (exists && !exists.dir) {
          let action = st.always;
          if (!action) { const r = await ask({ t: 'El archivo de destino ya existe', kind: 'exists', it, exists }); action = r.action; if (r.always) st.always = action; }
          if (action === 'skip') { L('Estado', 'Omitiendo la transferencia de ' + it.name); st.q.shift(); renderQueue(); continue; }
          if (action === 'rename') it.name = it.name.replace(/(\.[^.]+)?$/, ' (1)$1');
          if (action === 'overwrite') flag('overwrite');
        }
        const full = it.dir === 'up' ? lpath(st.lcwd).replace(/\\$/, '') : '';
        L('Estado', (it.dir === 'up' ? 'Iniciando la subida de ' + (it.src.join('\\') + '\\' + it.name) : 'Iniciando la descarga de ' + rpath([...it.src, it.name])));
        L('Comando', (it.dir === 'up' ? 'STOR ' : 'RETR ') + it.name); L('Respuesta', '150 Ok to send data.'); void full;
        for (let p = 0; p <= 100; p += 20) { it.prog = p; renderQueue(); await pace(70 + Math.min(it.size / 2000, 120)); }
        const nn = Object.assign(F_(it.name, it.size, it.dir === 'up' ? 0o644 : 0o644), { ours: true }); nn.t = stamp(new Date());
        parent.kids.set(it.name, nn);
        L('Respuesta', '226 Transfer complete.');
        L('Estado', 'Transferencia de archivos correcta, transferidos ' + num(it.size) + ' bytes en 1 segundo');
        st.q.shift(); st.ok.push(it); renderPanes(); renderQueue();
        if (it.dir === 'up') {
          if (rpath(it.dst) === '/public_html' && it.name === 'index.html') flag('up-index');
          if (it.name === '.env') { flag('leak'); api.log('⚠ Has subido .env: contiene claves privadas y ahora cualquiera podría descargarlo. Bórralo del servidor (clic derecho › Eliminar).', 'warn'); }
          if (at(st.remote, ['public_html', 'assets', 'css', 'styles.css']) && at(st.remote, ['public_html', 'assets', 'img', 'logo.webp'])) flag('up-assets');
          if (['servicios.html', 'contacto.html', '404.html'].every(n => at(st.remote, ['public_html', n]))) flag('up-pages');
        } else {
          if (it.dst.join('\\').startsWith('C:\\Users\\ana\\Documents\\copias')) flag('backup-file');
        }
      }
      running = false; st.always = null;
      if (st.ok.length) { renderQueue(); const ups = st.ok.filter(x => x.dir === 'up').length, downs = st.ok.filter(x => x.dir === 'down').length; api.log('Cola terminada: ' + (ups ? ups + ' archivos subidos' : '') + (ups && downs ? ' y ' : '') + (downs ? downs + ' descargados' : '') + '. Los verás en «Transferencias satisfactorias».', 'ok'); if (downs && at(st.local, ['Users', 'ana', 'Documents', 'copias', 'public_html', 'index.html'])) flag('backup'); }
    }
    function del(side, names) {
      const n = node(side);
      names.forEach(nm => { if (side === 'remote') { L('Comando', (n.kids.get(nm).dir ? 'RMD ' : 'DELE ') + nm); L('Respuesta', '250 Delete operation successful.'); } n.kids.delete(nm); if (side === 'remote' && nm === '.env') { flag('env-deleted'); api.log('Has borrado .env del servidor. Para que no vuelva a pasar, no lo pongas nunca en la carpeta que subes.', 'ok'); } });
      st.sel[side] = new Set(); renderPanes();
    }

    /* ----- Dibujo ----- */
    function rows(side) {
      const n = node(side);
      if (side === 'remote' && !st.conn) return '<p class="fz-none">No conectado a ningún servidor</p>';
      const list = sorted(n), atRoot = side === 'local' ? st.lcwd.length <= 1 : !st.rcwd.length;
      return (atRoot ? '' : '<div class="fz-r" data-side="' + side + '" data-n=".."><span class="nm">' + I.up(16) + '..</span><span></span><span></span><span></span>' + (side === 'remote' ? '<span></span>' : '') + '</div>') +
        list.map(c => '<div class="fz-r' + (st.sel[side].has(c.name) ? ' sel' : '') + (c.ours && side === 'remote' ? ' fresh' : '') + '" data-side="' + side + '" data-n="' + esc(c.name) + '" draggable="true"><span class="nm">' + (c.dir ? I.folder(16) : I.file(16)) + esc(c.name) + '</span><span class="sz">' + (c.dir ? '' : num(c.size)) + '</span><span>' + typeOf(c) + '</span><span>' + c.t + '</span>' + (side === 'remote' ? '<span class="pm">' + permStr(c) + '</span>' : '') + '</div>').join('');
    }
    function status(side) {
      if (side === 'remote' && !st.conn) return 'No conectado.';
      const t = totals(node(side)), sel = st.sel[side].size;
      return sel ? sel + (sel === 1 ? ' elemento seleccionado.' : ' elementos seleccionados.') : t.f + ' archivos y ' + t.d + ' directorios. Tamaño total: ' + num(t.b) + ' bytes';
    }
    function renderPanes() {
      const p = fzBody.querySelector('.fz-panes'); if (!p) return;
      ['local', 'remote'].forEach(side => {
        p.querySelector('[data-list=' + side + ']').innerHTML = rows(side);
        p.querySelector('[data-path=' + side + ']').value = side === 'local' ? lpath(st.lcwd) : st.conn ? rpath(st.rcwd) : '';
        p.querySelector('[data-st=' + side + ']').textContent = status(side);
      });
      const tb = fzBody.querySelector('.fz-tool'); if (tb) { tb.querySelector('[data-a=disconnect]').disabled = !st.conn; tb.querySelector('[data-a=reconnect]').disabled = !!st.conn || !st.last; }
    }
    function renderQueue() {
      const qb = fzBody.querySelector('.fz-q'); if (!qb) return;
      const tabs = [['Archivos en cola', st.q.filter(x => !x.mk)], ['Transferencias fallidas', st.bad], ['Transferencias satisfactorias', st.ok]];
      qb.innerHTML = '<div class="fz-qh"><span>Servidor/Archivo local</span><span>Dirección</span><span>Archivo remoto</span><span>Tamaño</span><span>Estado</span></div><div class="fz-qb">' +
        tabs[st.qtab][1].slice(-40).map(it => '<div class="fz-qr"><span>' + esc((it.dir === 'up' ? lpath(it.src) : lpath(it.dst)) + it.name) + '</span><span>' + (it.dir === 'up' ? '--&gt;&gt;' : '&lt;&lt;--') + '</span><span>' + esc(rpath(it.dir === 'up' ? [...it.dst, it.name] : [...it.src, it.name])) + '</span><span>' + num(it.size || 0) + '</span><span>' + (st.qtab === 0 ? '<i class="fz-pb"><i style="width:' + (it.prog || 0) + '%"></i></i>' : st.qtab === 1 ? esc(it.why || 'Error') : 'Correcto') + '</span></div>').join('') + '</div>' +
        '<div class="fz-qt">' + tabs.map((t, k) => '<button type="button" data-qt="' + k + '"' + (k === st.qtab ? ' class="on"' : '') + '>' + t[0] + (t[1].length ? ' (' + t[1].length + ')' : '') + '</button>').join('') + '</div>';
    }
    function renderDlg() {
      const box = fzBody.querySelector('.fz-dlgs'); if (!box) return;
      const d = st.dlg; if (!d) { box.innerHTML = ''; return; }
      let b = '';
      if (d.kind === 'cert') b = '<p>El certificado del servidor es desconocido. Por favor, examínelo cuidadosamente antes de confiar en él.</p><table class="fz-kv"><tr><td>Sujeto</td><td>CN=' + SRV.host + '</td></tr><tr><td>Emisor</td><td>Autoridad de certificación del aula</td></tr><tr><td>Válido desde</td><td>01/11/2026</td></tr><tr><td>Válido hasta</td><td>30/01/2027</td></tr><tr><td>Huella (SHA-256)</td><td class="mono">7c:41:9e:2b:aa:0d:63:f8:…</td></tr><tr><td>Cifrado</td><td>TLS 1.3, AES-256-GCM</td></tr></table><label class="fz-chk"><input type="checkbox" data-d="trust"> Confiar siempre en este certificado en futuras sesiones.</label>';
      if (d.kind === 'key') b = '<p>No hay garantía de que el servidor sea el equipo que cree que es. Detalles de la clave del servidor:</p><table class="fz-kv"><tr><td>Servidor</td><td>' + SRV.host + ':22</td></tr><tr><td>Algoritmo</td><td>ssh-ed25519 255</td></tr><tr><td>Huella</td><td class="mono">SHA256:Q2xhc2UgZGUgcHVibGljYWNpb24gd2Vi</td></tr></table><p>Si confía en este servidor, marque la casilla y pulse Aceptar.</p><label class="fz-chk"><input type="checkbox" data-d="trust"> Confiar siempre en este servidor, añadir clave a la caché</label>';
      if (d.kind === 'plain') b = '<div class="fz-warnb">' + I.warn + '<p>Este servidor admite FTP sobre TLS, pero has elegido <b>FTP plano</b>. Tu contraseña y tus archivos se envían sin cifrar y pueden ser interceptados.</p></div><p>Para cambiarlo: Gestor de sitios › Cifrado › Requiere FTP explícito sobre TLS.</p>';
      if (d.kind === 'exists') b = '<p>El archivo de destino ya existe. Por favor, elija una acción.</p><table class="fz-kv"><tr><td>Archivo origen</td><td>' + esc(d.it.name) + '<br>' + num(d.it.size) + ' bytes · ' + stamp(new Date()) + '</td></tr><tr><td>Archivo destino</td><td>' + esc(d.exists.name) + '<br>' + num(d.exists.size) + ' bytes · ' + d.exists.t + '</td></tr></table><div class="fz-acts">' + [['overwrite', 'Sobrescribir'], ['newer', 'Sobrescribir si el origen es más reciente'], ['rename', 'Renombrar'], ['skip', 'Omitir']].map(([v, l], k) => '<label><input type="radio" name="ex" value="' + v + '"' + (k === 0 ? ' checked' : '') + '> ' + l + '</label>').join('') + '</div><label class="fz-chk"><input type="checkbox" data-d="always"> Usar siempre esta acción (para el resto de la cola)</label>';
      if (d.kind === 'chmod') { const v = d.val; b = '<p>Por favor, seleccione los nuevos atributos para ' + (d.names.length > 1 ? 'los elementos seleccionados' : '«' + esc(d.names[0]) + '»') + '.</p>' + [['Permisos del propietario', 6], ['Permisos del grupo', 3], ['Permisos públicos', 0]].map(([l, s]) => '<fieldset class="fz-perm"><legend>' + l + '</legend>' + [['Leer', 4], ['Escribir', 2], ['Ejecutar', 1]].map(([n, bit]) => '<label><input type="checkbox" data-bit="' + (bit << s) + '"' + (v & (bit << s) ? ' checked' : '') + '> ' + n + '</label>').join('') + '</fieldset>').join('') + '<label class="fz-num">Valor numérico: <input data-d="num" value="' + v.toString(8).padStart(3, '0') + '" maxlength="3" inputmode="numeric"></label><p class="fz-hint">r = 4, w = 2, x = 1. Archivos: 644 · Carpetas: 755</p>'; }
      if (d.kind === 'sitemgr') b = siteMgr();
      if (d.kind === 'mkdir') b = '<p>' + esc(d.label || 'Por favor, introduzca el nombre del directorio que debería ser creado:') + '</p><input class="fz-in" data-d="name" value="' + esc(d.path) + '">';
      const btns = d.kind === 'sitemgr' ? '<button type="button" class="pri" data-d="connect">Conectar</button><button type="button" data-d="save">Aceptar</button><button type="button" data-d="cancel">Cancelar</button>' : d.kind === 'plain' ? '<button type="button" class="pri" data-d="ok">Aceptar</button>' : '<button type="button" class="pri" data-d="ok">Aceptar</button><button type="button" data-d="cancel">Cancelar</button>';
      box.innerHTML = '<div class="fz-dbg"><div class="fz-dlg ' + d.kind + '" role="dialog" aria-label="' + esc(d.t) + '"><div class="fz-dt">' + esc(d.t) + '</div><div class="fz-db">' + b + '</div><div class="fz-df">' + btns + '</div></div></div>';
    }
    function siteFlags() {
      const f = st.site && st.sites[st.site.k]; if (!f) return;
      if (f.name && f.name !== 'Nuevo sitio') flag('site-named');
      if (f.proto === 'sftp' && f.host === SRV.host && f.user === SRV.user && f.pass === SRV.pass) flag('site-filled');
      if (/mi-web$/i.test(f.ldir || '') && /public_html\/?$/.test(f.rdir || '')) flag('site-dirs-filled');
    }
    function siteMgr() {
      const s = st.site;
      const list = st.sites.map((x, k) => '<div class="fz-site' + (s && s.k === k ? ' on' : '') + '" data-site="' + k + '">' + I.fz.replace('width="22" height="22"', 'width="14" height="14"') + ' ' + esc(x.name) + '</div>').join('');
      const f = s ? st.sites[s.k] : null;
      const sel = (key, opts) => '<select data-sf="' + key + '">' + opts.map(([v, l]) => '<option value="' + v + '"' + (f && f[key] === v ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select>';
      const inp = (key, type = 'text') => '<input data-sf="' + key + '" type="' + type + '" value="' + esc(f ? f[key] || '' : '') + '" spellcheck="false">';
      return '<div class="fz-sm"><div class="fz-sml"><b>Seleccione una entrada:</b><div class="fz-tree"><div class="fz-site root">📁 Mis sitios</div>' + list + '</div><div class="fz-smb"><button type="button" data-d="newsite">Nuevo sitio</button><button type="button" data-d="delsite"' + (f ? '' : ' disabled') + '>Eliminar</button></div></div>' +
        '<div class="fz-smr">' + (f ? '<div class="fz-tabs"><button type="button" data-tab="0" class="' + (s.tab ? '' : 'on') + '">General</button><button type="button" data-tab="1" class="' + (s.tab ? 'on' : '') + '">Avanzado</button><span>Configuración de transferencia</span><span>Juego de caracteres</span></div>' +
        (s.tab ? '<div class="fz-grid"><label>Directorio local por defecto:</label>' + inp('ldir') + '<label>Directorio remoto por defecto:</label>' + inp('rdir') + '<p class="fz-hint" style="grid-column:1/-1">Al conectar, FileZilla abrirá estas dos carpetas: tu proyecto a la izquierda y public_html a la derecha.</p></div>' :
          '<div class="fz-grid"><label>Nombre:</label>' + inp('name') + '<label>Protocolo:</label>' + sel('proto', [['ftp', 'FTP - Protocolo de Transferencia de Archivos'], ['sftp', 'SFTP - SSH File Transfer Protocol']]) + '<label>Servidor:</label><div class="fz-hp">' + inp('host') + '<span>Puerto:</span>' + inp('port') + '</div>' +
          (f.proto === 'ftp' ? '<label>Cifrado:</label>' + sel('enc', [['explicit-if', 'Usar FTP explícito sobre TLS si está disponible'], ['explicit', 'Requiere FTP explícito sobre TLS'], ['plain', 'Usar solo FTP plano (inseguro)']]) : '') +
          '<label>Modo de acceso:</label>' + sel('mode', [['normal', 'Normal'], ['ask', 'Preguntar por la contraseña'], ['anon', 'Anónimo']]) + '<label>Usuario:</label>' + inp('user') + '<label>Contraseña:</label>' + inp('pass', 'password') + '</div>') : '<p class="fz-hint">Pulsa «Nuevo sitio» para guardar los datos de un servidor.</p>') + '</div></div>';
    }
    function menuHtml() {
      const m = st.menu; if (!m) return '';
      const items = m.side === 'local' ? [['up', 'Subir', !st.conn], ['queue', 'Añadir archivos a la cola', !st.conn], ['sep'], ['mkdir', 'Crear directorio'], ['del', 'Eliminar'], ['ren', 'Renombrar']] :
        [['down', 'Descargar'], ['queue-down', 'Añadir archivos a la cola'], ['sep'], ['mkdir', 'Crear directorio'], ['del', 'Eliminar'], ['ren', 'Renombrar'], ['url', 'Copiar URL al portapapeles'], ['chmod', 'Permisos de archivo…']];
      return '<div class="fz-menu-pop" style="left:' + m.x + 'px;top:' + m.y + 'px">' + items.map(([a, l, dis]) => a === 'sep' ? '<hr>' : '<button type="button" data-m="' + a + '"' + (dis ? ' disabled' : '') + '>' + l + '</button>').join('') + '</div>';
    }
    function render() {
      fzBody.innerHTML = '<div class="fz">' +
        '<div class="fz-mb"><span>Archivo</span><span>Edición</span><span>Ver</span><span>Transferencia</span><span>Servidor</span><span>Marcadores</span><span>Ayuda</span></div>' +
        '<div class="fz-tool"><button type="button" data-a="sitemgr" title="Abre el gestor de sitios (Ctrl+S)">🗂<i>▾</i></button><span class="sep"></span><button type="button" data-a="refresh" title="Actualizar">⟳</button><button type="button" data-a="process" title="Procesar cola">⇅</button><button type="button" data-a="cancelq" title="Cancelar operación actual">✕</button><button type="button" data-a="disconnect" title="Desconectar del servidor actual">⏏</button><button type="button" data-a="reconnect" title="Reconectar al último servidor usado">↻</button><span class="sep"></span><button type="button" data-a="browser" title="Ver la web publicada">🌐</button></div>' +
        '<div class="fz-qc"><label>Servidor: <input data-qc="host" value="' + esc(st.qc.host) + '" spellcheck="false"></label><label>Nombre de usuario: <input data-qc="user" value="' + esc(st.qc.user) + '" spellcheck="false"></label><label>Contraseña: <input data-qc="pass" type="password" value="' + esc(st.qc.pass) + '"></label><label>Puerto: <input data-qc="port" class="port" value="' + esc(st.qc.port) + '"></label><button type="button" data-a="qc">Conexión rápida</button></div>' +
        '<div class="fz-log">' + st.log.map(([k, t]) => '<div class="' + LOGC[k] + '"><b>' + k + ':</b>\t' + esc(t) + '</div>').join('') + '</div>' +
        '<div class="fz-panes">' + ['local', 'remote'].map(side => '<div class="fz-pane" data-pane="' + side + '"><label class="fz-path">' + (side === 'local' ? 'Sitio local:' : 'Sitio remoto:') + ' <input data-path="' + side + '" spellcheck="false"></label><div class="fz-hd"><span>Nombre de archivo</span><span>Tamaño</span><span>Tipo</span><span>Última modificación</span>' + (side === 'remote' ? '<span>Permisos</span>' : '') + '</div><div class="fz-list" data-list="' + side + '"></div><div class="fz-st" data-st="' + side + '"></div></div>').join('') + '</div>' +
        '<div class="fz-q"></div><div class="fz-dlgs"></div><div class="fz-menus"></div></div>';
      renderAll();
      const lg = fzBody.querySelector('.fz-log'); lg.scrollTop = lg.scrollHeight;
    }
    function renderAll() { renderPanes(); renderQueue(); renderDlg(); }

    /* ----- Eventos ----- */
    const closeMenu = () => { st.menu = null; const m = fzBody.querySelector('.fz-menus'); if (m) m.innerHTML = ''; };
    fzBody.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.qc) { st.qc[t.dataset.qc] = t.value; if (st.qc.host === SRV.host && st.qc.user === SRV.user) flag('qc-filled'); }
      if (t.dataset.sf && st.site) { st.sites[st.site.k][t.dataset.sf] = t.value; siteFlags(); if (t.dataset.sf === 'name') { const el = fzBody.querySelector('[data-site="' + st.site.k + '"]'); if (el) el.lastChild.textContent = ' ' + t.value; } }
      if (t.dataset.d === 'num' && st.dlg) { const v = parseInt(t.value, 8); if (/^[0-7]{3}$/.test(t.value)) { st.dlg.val = v; fzBody.querySelectorAll('[data-bit]').forEach(c => { c.checked = !!(v & +c.dataset.bit); }); } }
    });
    fzBody.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.sf && st.site) { const f = st.sites[st.site.k]; f[t.dataset.sf] = t.value; siteFlags(); if (t.dataset.sf === 'proto') { f.port = t.value === 'sftp' ? '22' : '21'; api.log(t.value === 'sftp' ? 'SFTP va por SSH en el puerto 22: todo viaja cifrado.' : 'FTP usa el puerto 21. Elige el cifrado TLS para que sea FTPS.', 'info'); } if (t.dataset.sf === 'enc' && t.value === 'plain') api.log('FTP plano no cifra nada: evítalo.', 'warn'); renderDlg(); }
      if (t.dataset.bit && st.dlg) { st.dlg.val ^= +t.dataset.bit; const n = fzBody.querySelector('[data-d=num]'); if (n) n.value = st.dlg.val.toString(8).padStart(3, '0'); }
    });
    fzBody.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.dataset.qc) { e.preventDefault(); fzBody.querySelector('[data-a=qc]').click(); }
      if (e.target.dataset.path) { const side = e.target.dataset.path, v = e.target.value.trim(); if (side === 'local') { const p = v.replace(/\\$/, '').split('\\'); if (p[0].toUpperCase() === 'C:' && at(st.local, p.slice(1))) { st.lcwd = ['C:', ...p.slice(1)]; renderPanes(); checkPlaces(); } } else if (st.conn) { const p = v.split('/').filter(Boolean); if (at(st.remote, p)) { st.rcwd = p; L('Estado', 'Listado del directorio de "' + rpath(p) + '" correcto'); renderPanes(); checkPlaces(); } else L('Error', 'Error al recuperar el listado del directorio'); } }
    });
    fzBody.addEventListener('dragstart', e => { const r = e.target.closest('.fz-r'); if (!r) return; e.dataTransfer.setData('text/plain', r.dataset.side + '|' + r.dataset.n); });
    fzBody.addEventListener('dragover', e => { if (e.target.closest('.fz-list')) e.preventDefault(); });
    const dropOn = (target, side, name) => {
      const list = target.closest('[data-list]'); if (!list || list.dataset.list === side) return;
      const names = st.sel[side].has(name) ? [...st.sel[side]] : [name];
      const row = target.closest('.fz-r');
      if (row && row.dataset.n !== '..') { const d = node(list.dataset.list).kids.get(row.dataset.n); if (d && d.dir) { if (list.dataset.list === 'remote') st.rcwd.push(d.name); else st.lcwd.push(d.name); } }
      enqueue(side === 'local' ? 'up' : 'down', names.filter(n => n !== '..'));
      if (row && row.dataset.n !== '..') { if (list.dataset.list === 'remote') st.rcwd.pop(); else st.lcwd.pop(); }
    };
    fzBody.addEventListener('drop', e => { e.preventDefault(); const [side, name] = (e.dataTransfer.getData('text/plain') || '').split('|'); if (side) dropOn(e.target, side, name); });
    fzBody.addEventListener('simdrop', e => { const r = e.detail.from.closest('.fz-r'); if (r) dropOn(e.target, r.dataset.side, r.dataset.n); });
    fzBody.addEventListener('contextmenu', e => {
      const r = e.target.closest('.fz-r'), list = e.target.closest('[data-list]'); if (!list) return;
      e.preventDefault(); const side = list.dataset.list; if (side === 'remote' && !st.conn) return;
      if (r && r.dataset.n !== '..' && !st.sel[side].has(r.dataset.n)) { st.sel[side] = new Set([r.dataset.n]); renderPanes(); }
      const hb = fzBody.querySelector('.fz').getBoundingClientRect();
      st.menu = { side, x: e.clientX - hb.left, y: e.clientY - hb.top };
      fzBody.querySelector('.fz-menus').innerHTML = menuHtml();
    });
    fzBody.addEventListener('click', async e => {
      const t = e.target;
      const mi = t.closest('[data-m]');
      if (!t.closest('.fz-menu-pop')) closeMenu();
      if (mi) {
        const side = st.menu ? st.menu.side : 'local', names = [...st.sel[side]], a = mi.dataset.m; closeMenu();
        if (a === 'up' || a === 'queue') enqueue('up', names);
        if (a === 'down' || a === 'queue-down') enqueue('down', names);
        if (a === 'del') { if (names.length) del(side, names); }
        if (a === 'mkdir') { const r = await ask({ t: 'Crear directorio', kind: 'mkdir', path: side === 'remote' ? rpath(st.rcwd) + '/nuevo directorio' : 'nuevo directorio' }); if (r && r.name) { const nm = r.name.split('/').pop(); node(side).kids.set(nm, D_(nm, [])); if (side === 'remote') { L('Comando', 'MKD ' + nm); L('Respuesta', '257 created'); } renderPanes(); } }
        if (a === 'ren' && names.length === 1) { const r = await ask({ t: 'Renombrar', kind: 'mkdir', label: 'Nuevo nombre:', path: names[0] }); const nm = r && r.name; if (nm && nm !== names[0]) { const n = node(side); const x = n.kids.get(names[0]); n.kids.delete(names[0]); x.name = nm; n.kids.set(nm, x); renderPanes(); } }
        if (a === 'url') api.log('URL copiada: ' + (st.conn ? st.conn.proto : 'ftp') + '://' + SRV.user + '@' + SRV.host + rpath([...st.rcwd, names[0] || '']), 'info');
        if (a === 'chmod' && names.length) { const n = node('remote').kids.get(names[0]); const r = await ask({ t: 'Cambiar atributos de archivo', kind: 'chmod', names, val: n.perm }); if (r && r.val !== undefined) { names.forEach(nm => { const x = node('remote').kids.get(nm); x.perm = r.val; L('Comando', 'SITE CHMOD ' + r.val.toString(8) + ' ' + nm); L('Respuesta', '200 SITE CHMOD command ok.'); if (!x.dir && r.val === 0o644) flag('chmod-file'); if (x.dir && r.val === 0o755) flag('chmod-dir'); }); const o = r.val.toString(8); api.log('Permisos ' + o + ' (' + permStr({ dir: n.dir, perm: r.val }) + '): ' + (o === '644' ? 'tú lees y escribes; el resto solo lee. Ideal para archivos.' : o === '755' ? 'tú todo; el resto lee y entra. Ideal para carpetas.' : o === '777' ? '¡Peligro! Cualquiera podría modificarlo.' : 'Comprueba que sea lo que quieres.'), o === '777' ? 'warn' : 'ok'); renderPanes(); } }
        return;
      }
      const qt = t.closest('[data-qt]'); if (qt) { st.qtab = +qt.dataset.qt; renderQueue(); return; }
      const dd = t.closest('[data-d]');
      if (dd && st.dlg && dd.tagName === 'BUTTON') {
        const a = dd.dataset.d, d = st.dlg;
        if (d.kind === 'sitemgr') {
          if (a === 'newsite') { st.sites.push({ name: 'Nuevo sitio', proto: 'ftp', host: '', port: '21', enc: 'explicit', mode: 'normal', user: '', pass: '', ldir: '', rdir: '' }); st.site = { k: st.sites.length - 1, tab: 0 }; api.log('Nuevo sitio creado. Ponle un nombre que reconozcas y rellena los datos que te da tu hosting.', 'info'); renderDlg(); return; }
          if (a === 'delsite' && st.site) { st.sites.splice(st.site.k, 1); st.site = null; renderDlg(); return; }
          if (a === 'cancel') { st.dlg = null; renderDlg(); return; }
          const f = st.site && st.sites[st.site.k];
          if (f) { flag('site-saved'); if (f.proto === 'sftp') flag('site-sftp'); if (f.ldir && f.rdir) flag('site-dirs'); }
          st.dlg = null; renderDlg();
          if (a === 'save') api.log('Sitio guardado. La próxima vez basta con elegirlo en la flecha del Gestor de sitios.', 'ok');
          if (a === 'connect' && f) { st.last = f; connect(f); }
          return;
        }
        const r = a === 'ok' ? (d.kind === 'exists' ? { action: (fzBody.querySelector('input[name=ex]:checked') || {}).value || 'overwrite', always: !!(fzBody.querySelector('[data-d=always]') || {}).checked } : d.kind === 'chmod' ? { val: d.val } : d.kind === 'mkdir' ? { name: (fzBody.querySelector('[data-d=name]') || {}).value } : 'ok') : (d.kind === 'exists' ? { action: 'skip' } : null);
        if (a === 'ok' && (d.kind === 'cert' || d.kind === 'key')) { const c = fzBody.querySelector('[data-d=trust]'); if (c && c.checked) { if (d.kind === 'cert') st.trustCert = true; else st.trustKey = true; } }
        st.dlg = null; renderDlg(); if (dlgResolve) { const f = dlgResolve; dlgResolve = null; f(r); }
        return;
      }
      const site = t.closest('[data-site]'); if (site) { st.site = { k: +site.dataset.site, tab: 0 }; renderDlg(); return; }
      const tab = t.closest('[data-tab]'); if (tab && st.site) { st.site.tab = +tab.dataset.tab; renderDlg(); return; }
      const b = t.closest('[data-a]');
      if (b && !b.disabled) {
        const a = b.dataset.a;
        if (a === 'qc') { const c = Object.assign({ enc: 'explicit-if' }, st.qc); st.last = c; connect(c); }
        if (a === 'sitemgr') { if (!st.sites.length) st.site = null; st.dlg = { t: 'Gestor de sitios', kind: 'sitemgr' }; flag('sitemgr'); renderDlg(); api.log('El Gestor de sitios guarda los datos de cada servidor para no escribirlos cada vez.', 'info'); }
        if (a === 'disconnect') disconnect();
        if (a === 'reconnect' && st.last) connect(st.last);
        if (a === 'refresh') { renderPanes(); if (st.conn) L('Estado', 'Listado del directorio de "' + rpath(st.rcwd) + '" correcto'); }
        if (a === 'browser') { D.open('edge'); B.go('https://' + SRV.web + '/'); }
        return;
      }
      const r = t.closest('.fz-r');
      if (r) {
        const side = r.dataset.side, nm = r.dataset.n;
        if (e.detail >= 2) {
          if (nm === '..') return cd(side, '..');
          const n = node(side).kids.get(nm); if (!n) return;
          if (n.dir) cd(side, nm); else enqueue(side === 'local' ? 'up' : 'down', [nm]);
          return;
        }
        if (nm === '..') return;
        if (e.ctrlKey || e.metaKey) { if (st.sel[side].has(nm)) st.sel[side].delete(nm); else st.sel[side].add(nm); } else st.sel[side] = new Set([nm]);
        renderPanes();
      }
    });

    /* ----- Misiones: estado inicial de cada una ----- */
    F.setup = async i => {
      F.reset(); F.flags.clear(); D.clearIcons();
      Object.keys(D.wins).forEach(k => D.close(k));
      const fzIcon = () => D.icon('fz', 'FileZilla', I.fz.replace('width="22" height="22"', 'width="40" height="40"'), () => launch());
      D.icon('edge', 'Microsoft Edge', I.edge.replace('width="22" height="22"', 'width="40" height="40"'), () => D.open('edge'));
      if (i === 0) { D.open('edge'); B.hist = []; B.go('https://filezilla-project.org/download.php?type=client'); return; }
      fzIcon(); launch();
      if (i >= 3) { st.sites = [{ name: 'Web de Mesa Creativa', proto: 'sftp', host: SRV.host, port: '22', enc: 'explicit', mode: 'normal', user: SRV.user, pass: SRV.pass, ldir: 'C:\\Users\\ana\\Documents\\mi-web', rdir: '/public_html' }]; st.trustKey = true; st.trustCert = true; }
      if (i >= 3) { st.lcwd = ['C:', 'Users', 'ana', 'Documents', 'mi-web']; st.conn = { proto: 'sftp', host: SRV.host, user: SRV.user, secure: true }; st.rcwd = ['public_html']; L('Estado', 'Conectado a ' + SRV.host); L('Estado', 'Listado del directorio de "/public_html" correcto'); }
      if (i >= 4) { const ph = at(st.remote, ['public_html']); const site = at(st.local, ['Users', 'ana', 'Documents', 'mi-web']); ['assets', 'index.html', 'servicios.html', 'contacto.html', '404.html', 'robots.txt', 'sitemap.xml', 'favicon.svg'].forEach(n => { const c = clone(site.kids.get(n)); const mark = x => { x.ours = true; x.t = stamp(new Date()); if (x.dir) x.kids.forEach(mark); }; mark(c); ph.kids.set(n, c); }); ph.kids.get('index.html').perm = 0o600; st.rcwd = []; }
      render();
    };
    F.has = f => F.flags.has(f);
    F.setPause = info => { const w = host.querySelector('.dk'); let b = w && w.querySelector('.sim-pause'); if (!info) { if (b) b.remove(); return; } if (!b && w) { w.insertAdjacentHTML('beforeend', '<div class="sim-pause"><span>⏸ Demostración en pausa: ahora controlas tú. Haz los pasos de la lista o deja que siga.</span><button type="button" data-sp="go">Continuar demostración</button></div>'); w.querySelector('[data-sp]').addEventListener('click', () => api.resume()); } };
    return F;
  };
})();

/* ======================================================================
   WampServer 3.4.3 (simulación)
   ====================================================================== */
(function () {
  const S = window.SIMS, I = S.I;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const PHPS = ['8.0.30', '8.1.34', '8.2.36', '8.3.37', '8.4.28', '8.5.13'];
  const COL = { off: '#d92d2d', partial: '#f08a00', on: '#2aa34a' };

  S.wamp = function (host, api) {
    const D = S.desktop(host, api);
    const W = { D, flags: new Set() };
    let st;
    const flag = f => { if (!W.flags.has(f)) { W.flags.add(f); api.flag(f); } };
    const api2 = Object.assign({}, api, { flag: f => flag(f) });
    W.has = f => W.flags.has(f);
    const base = () => 'http://localhost' + (st.port === 80 ? '' : ':' + st.port);

    const brBody = D.add('edge', 'Microsoft Edge', I.edge);
    const wzBody = D.add('setup', 'Instalar - Wampserver 3.4.3', I.setup, { cls: 'wzwin' });
    const conBody = D.add('con', 'Símbolo del sistema', I.cmd);
    const xpBody = D.add('xp', 'Explorador de archivos', I.explorer);
    xpBody.innerHTML = '<div class="xp win wxp"></div>';
    const X = window.makeExplorer(xpBody.firstChild);
    const B = S.browser(brBody, url => page(url), api2);

    W.reset = () => { st = { installed: false, vc: false, svc: 'off', port: 80, blocked: true, php: '8.3.37', dbs: ['information_schema', 'mysql', 'performance_schema', 'sys'], tables: {}, pma: false, pmaView: 'home', pmaDb: null, menu: null, sqlMsg: '' }; X.reset('cmd', 'wamp'); };

    /* ----- Páginas del navegador ----- */
    function page(url) {
      const u = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (u.startsWith('wampserver.aviatechno.net')) return { html: '<div class="mock"><p class="mock-tag">Simulación educativa de la página de descargas (simplificada)</p><h1>Wampserver 3.4.3 64 bit x64</h1><p><a href="#" data-dl="wamp">wampserver3.4.3_x64.exe</a> · Apache 2.4.71 · PHP 8.0.30 a 8.6.0 · MySQL 9.7.4 · MariaDB 11.4.14 · phpMyAdmin 5.2.3 · Adminer 6.3.0</p>' +
        '<div class="mock-warn">⚠ Wampserver necesita <b>todos</b> los paquetes Visual C++ Redistributable, en versión de 32 bits (x86) <b>y</b> de 64 bits (x64), actualizados. Apache 2.4.71 requiere VC++ 14.52.37029 o posterior.</div>' +
        '<h2>Visual C++ Redistributable Packages</h2><ul><li><a href="#" data-dl="vc">VisualCppRedist_AIO_x86_x64.exe</a> (instalador de abbodi1406, el método más sencillo)</li><li><a href="#" data-dl="check">check_vcredist.exe</a>: comprueba que los paquetes estén bien instalados. Descarga una copia nueva cada vez.</li></ul><p class="mock-small">Soporte para Windows 10 y 11 de 64 bits. Instala como administrador y abre Wampmanager desde su acceso directo.</p></div>', say: 'Página de descargas de WampServer. Antes de instalarlo hay que tener los paquetes Visual C++.', flag: 'wamp-page' };
      if (/^localhost(:\d+)?/.test(u) || /^127\.0\.0\.1/.test(u)) {
        const m = u.match(/^(?:localhost|127\.0\.0\.1)(?::(\d+))?(\/.*)?$/), port = +(m[1] || 80), path = (m[2] || '/').replace(/\/$/, '') || '/';
        if (!st.installed || st.svc === 'off' || port !== st.port || (st.port === 80 && st.blocked)) return st.port === 80 && st.blocked && st.svc !== 'off' ? { html: '<div class="srv-err"><h1>Server Error</h1><p>Internet Information Services (IIS) — 404 Not Found</p><hr><i>Microsoft-IIS/10.0</i></div>', say: 'Contesta IIS de Windows, no Apache: alguien ocupa el puerto 80.', kind: 'warn' } : { html: '<div class="br-err"><h2>No se puede acceder a este sitio</h2><p><b>localhost</b> ha rechazado la conexión.</p><p class="br-code">ERR_CONNECTION_REFUSED</p></div>', say: 'Conexión rechazada: Apache no está escuchando en ese puerto' + (st.port !== 80 ? ' (WampServer usa ahora el ' + st.port + ')' : '') + '.', kind: 'warn' };
        if (path === '/') return { html: home(), say: 'Esta es la página de inicio de WampServer: muestra las versiones, las herramientas y tus proyectos de la carpeta www.', flag: 'localhost', after: () => { if (projects().includes('mi-web')) flag('project-listed'); if (st.php === '8.4.28') flag('php-seen'); } };
        if (path === '/mi-web') { flag('project-open'); return { html: '<div class="site styled"><header><span class="lg">MC</span><b>Mesa Creativa</b><nav><a>Inicio</a><a>Servicios</a><a>Contacto</a></nav></header><section class="hero"><div class="hi"></div><h1>Diseñamos y publicamos tu web</h1><p>Versión de pruebas en tu servidor local.</p><a class="cta">Pide presupuesto</a></section></div>', say: 'Tu web funciona en el servidor local. Pruébala aquí antes de publicarla en Internet.', kind: 'ok' }; }
        if (path === '/phpinfo' || path === '/?phpinfo=-1') { flag('phpinfo'); return { html: '<div class="pinfo"><div class="pih"><b>PHP Version ' + st.php + '</b><span>php</span></div><table>' + [['System', 'Windows NT AULA 10.0 AMD64'], ['Server API', 'Apache 2.0 Handler'], ['Loaded Configuration File', 'C:\\wamp64\\bin\\apache\\apache2.4.71\\bin\\php.ini'], ['memory_limit', '512M'], ['upload_max_filesize', '64M'], ['display_errors', 'On'], ['date.timezone', 'Europe/Madrid']].map(r => '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table></div>', say: 'phpinfo() muestra la configuración completa de PHP: versión, php.ini cargado y límites como upload_max_filesize.' }; }
        if (path.startsWith('/phpmyadmin')) return pma();
        return { html: '<div class="srv-err"><h1>Not Found</h1><p>The requested URL was not found on this server.</p><hr><i>Apache/2.4.71 (Win64) PHP/' + st.php + ' Server at localhost Port ' + st.port + '</i></div>', say: 'Error 404: esa carpeta no existe en C:\\wamp64\\www.', kind: 'warn' };
      }
      return null;
    }
    const projects = () => (X.list('C:\\wamp64\\www') || []).filter(n => !/^(wamplangues|wampthemes)$/.test(n) && !/\./.test(n));
    function home() {
      const exts = ['bz2', 'curl', 'fileinfo', 'gd', 'intl', 'mbstring', 'mysqli', 'openssl', 'pdo_mysql', 'zip'];
      return '<div class="wh"><div class="wh-top"><b>WAMPSERVER</b><span>Versión 3.4.3 - 64 bit</span></div><div class="wh-cols"><section><h3>Configuración del servidor</h3><dl><dt>Versión de Apache:</dt><dd>2.4.71</dd><dt>Versión de PHP:</dt><dd><b class="wh-php">' + st.php + '</b></dd><dt>Software del servidor:</dt><dd>Apache/2.4.71 (Win64) PHP/' + st.php + ' - Puerto definido para Apache: ' + st.port + '</dd><dt>Extensiones cargadas:</dt><dd class="wh-ext">' + exts.map(e => '<span>' + e + '</span>').join('') + '</dd><dt>Versión de MySQL:</dt><dd>9.7.4</dd><dt>Versión de MariaDB:</dt><dd>11.4.14</dd></dl></section>' +
        '<section><h3>Herramientas</h3><ul><li><a href="#" data-href="' + base() + '/?phpinfo=-1">phpinfo()</a></li><li><a href="#" data-href="' + base() + '/phpmyadmin/">phpmyadmin 5.2.3</a></li><li><a href="#">Adminer 6.3.0</a></li><li><a href="#">Añadir un Virtual Host</a></li></ul><h3>Tus proyectos</h3><ul>' + (projects().map(p => '<li><a href="#" data-href="' + base() + '/' + esc(p) + '/">' + esc(p) + '</a></li>').join('') || '<li class="wh-none">Ningún proyecto. Crea una carpeta en www.</li>') + '</ul><h3>Tus alias</h3><ul><li>adminer</li><li>phpmyadmin</li><li>phpsysinfo</li></ul></section></div></div>';
    }
    /* ----- phpMyAdmin ----- */
    function pma() {
      if (!st.pma) return { html: '<div class="pma-login"><div class="pma-logo">php<b>MyAdmin</b></div><h2>Bienvenido a phpMyAdmin</h2><form class="pma-box"><b>Iniciar sesión</b><label>Usuario:<input data-pma="user" spellcheck="false"></label><label>Contraseña:<input data-pma="pass" type="password"></label><label>Elección del servidor:<select data-pma="srv"><option value="mysql">MySQL</option><option value="mariadb">MariaDB</option></select></label><button type="button" data-pma="login">Continuar</button></form><p class="pma-hint">En WampServer el usuario es <b>root</b> y la contraseña está vacía. Pon una en cuanto vayas a usarlo en serio.</p></div>', say: 'Pantalla de acceso de phpMyAdmin.', flag: 'pma' };
      const side = '<aside class="pma-side"><b>' + (st.srv === 'mariadb' ? 'MariaDB' : 'MySQL') + '</b><button type="button" data-pma="new">➕ Nueva</button>' + st.dbs.map(d => '<button type="button" data-pma="db:' + d + '"' + (st.pmaDb === d ? ' class="on"' : '') + '>🛢 ' + d + '</button>').join('') + '</aside>';
      const tabs = '<nav class="pma-tabs">' + [['home', 'Bases de datos'], ['sql', 'SQL'], ['export', 'Exportar']].map(([v, l]) => '<button type="button" data-pma="tab:' + v + '"' + (st.pmaView === v ? ' class="on"' : '') + '>' + l + '</button>').join('') + '</nav>';
      let main = '';
      if (st.pmaView === 'home' || st.pmaView === 'new') main = '<h3>Bases de datos</h3><div class="pma-form"><label>Crear base de datos</label><input data-pma="dbname" placeholder="Nombre de la base de datos" spellcheck="false"><select data-pma="col"><option>utf8mb4_unicode_ci</option><option>utf8mb4_general_ci</option><option>latin1_swedish_ci</option></select><button type="button" data-pma="create">Crear</button></div><table class="pma-t"><tr><th>Base de datos</th><th>Cotejamiento</th></tr>' + st.dbs.map(d => '<tr><td>' + d + '</td><td>' + (st.tables[d] ? 'utf8mb4_unicode_ci' : 'utf8mb4_0900_ai_ci') + '</td></tr>').join('') + '</table>';
      if (st.pmaView === 'sql') main = '<h3>Ejecutar consultas SQL en ' + (st.pmaDb ? 'la base de datos «' + st.pmaDb + '»' : 'el servidor') + '</h3><textarea data-pma="q" spellcheck="false" rows="5"></textarea><div><button type="button" data-pma="go">Continuar</button></div>' + (st.sqlMsg ? '<p class="pma-ok">' + esc(st.sqlMsg) + '</p>' : '') + (st.pmaDb && st.tables[st.pmaDb] ? '<p>Tablas: ' + st.tables[st.pmaDb].map(esc).join(', ') + '</p>' : '');
      if (st.pmaView === 'export') main = '<h3>Exportando ' + (st.pmaDb ? 'la base de datos «' + st.pmaDb + '»' : 'el servidor') + '</h3><p>Método de exportación: <b>Rápido</b></p><p>Formato: <b>SQL</b></p><button type="button" data-pma="exportgo">Exportar</button>';
      return { html: '<div class="pma">' + side + '<div class="pma-main">' + tabs + main + '</div></div>' };
    }
    brBody.addEventListener('click', e => {
      const b = e.target.closest('[data-pma]'); if (!b || b.tagName !== 'BUTTON') return;
      const a = b.dataset.pma, q = s => brBody.querySelector('[data-pma="' + s + '"]');
      if (a === 'login') { const u = q('user').value.trim(), p = q('pass').value; if (u !== 'root' || p) { api.log('Acceso denegado: en una instalación nueva el usuario es root y la contraseña va vacía.', 'warn'); return; } st.pma = true; st.srv = q('srv').value; flag('pma-login'); api.log('Has entrado en phpMyAdmin como root (' + (st.srv === 'mariadb' ? 'MariaDB' : 'MySQL') + '). A la izquierda, las bases de datos.', 'ok'); }
      if (a === 'new' || a === 'tab:home') { st.pmaView = 'home'; st.pmaDb = null; }
      if (a === 'tab:sql') st.pmaView = 'sql';
      if (a === 'tab:export') st.pmaView = 'export';
      if (a.startsWith('db:')) { st.pmaDb = a.slice(3); st.pmaView = 'sql'; }
      if (a === 'create') { const n = q('dbname').value.trim(); if (!/^[a-z0-9_]+$/i.test(n)) { api.log('Usa un nombre sin espacios ni tildes, por ejemplo mesa_creativa.', 'warn'); return; } if (!st.dbs.includes(n)) st.dbs.push(n); st.tables[n] = st.tables[n] || []; st.pmaDb = n; st.pmaView = 'sql'; flag('db'); api.log('Base de datos «' + n + '» creada con ' + q('col').value + ': admite tildes, eñes y emojis.', 'ok'); }
      if (a === 'go') { const sql = q('q').value; const m = sql.match(/create\s+table\s+(?:if\s+not\s+exists\s+)?`?(\w+)`?/i); if (!st.pmaDb) { api.log('Primero elige una base de datos a la izquierda.', 'warn'); return; } if (m) { st.tables[st.pmaDb] = st.tables[st.pmaDb] || []; if (!st.tables[st.pmaDb].includes(m[1])) st.tables[st.pmaDb].push(m[1]); st.sqlMsg = 'MySQL ha devuelto un conjunto de valores vacío (es decir: cero columnas). (La consulta tardó 0,0123 segundos.)'; flag('table'); api.log('Tabla «' + m[1] + '» creada en ' + st.pmaDb + '.', 'ok'); } else { st.sqlMsg = sql.trim() ? 'Consulta ejecutada.' : ''; } }
      if (a === 'exportgo') { flag('export'); B.download((st.pmaDb || 'localhost') + '.sql', '4 KB', () => api.log('El archivo .sql contiene la estructura y los datos: con él puedes restaurar la base de datos o pasarla al hosting.', 'info')); api.log('Exportar en SQL es la forma correcta de copiar o mover una base de datos (no copies las carpetas de datos).', 'ok'); }
      B.reload();
    });

    /* ----- Icono de bandeja y menús ----- */
    function tray() { D.tray(st.installed && st.running ? '<button type="button" class="wtray" data-wtray title="Wampserver - ' + ({ off: 'servicios detenidos', partial: 'algún servicio no arranca', on: 'todos los servicios en marcha' }[st.svc]) + '">' + I.wamp(COL[st.svc]) + '</button>' : ''); }
    const MI = (id, l, extra = '') => '<button type="button" data-wm="' + id + '"' + extra + '>' + l + '</button>';
    function menu() {
      const m = st.menu; if (!m) { D.pop(null); return; }
      const cols = [];
      if (m[0] === 'left') cols.push('<div class="wm">' + MI('localhost', '🏠 Localhost') + MI('pma', '🛢 phpMyAdmin 5.2.3') + MI('adminer', '🛢 Adminer 6.3.0') + MI('www', '📁 Directorio www') + '<hr>' + MI('apache', '▸ Apache' + (st.svc !== 'on' ? ' <i class="bad">detenido</i>' : '')) + MI('php', '▸ PHP') + MI('mysql', '▸ MySQL') + MI('mariadb', '▸ MariaDB') + '<hr>' + MI('start', 'Iniciar los servicios') + MI('stop', 'Detener los servicios') + MI('restart', 'Reiniciar los servicios') + '</div>');
      if (m[0] === 'right') cols.push('<div class="wm">' + MI('lang', 'Idioma ▸') + MI('help', 'Ayuda ▸') + MI('params', 'Parámetros de Wamp ▸') + MI('tools', '▸ Herramientas') + '<hr>' + MI('upd', 'Actualizar Wampserver') + MI('exit', 'Salir') + '</div>');
      if (m[1] === 'apache') cols.push('<div class="wm">' + MI('noop', 'Versión 2.4.71 ✓') + MI('noop', 'Servicio wampapache64: ' + (st.svc === 'on' ? 'en marcha' : 'detenido')) + MI('noop', 'httpd.conf') + MI('noop', 'Log de errores de Apache') + '</div>');
      if (m[1] === 'php') cols.push('<div class="wm">' + MI('phpv', '▸ Versión') + MI('noop', 'php.ini') + MI('noop', 'Extensiones de PHP ▸') + '</div>');
      if (m[2] === 'phpv') cols.push('<div class="wm">' + PHPS.map(v => MI('phpv:' + v, (v === st.php ? '✓ ' : '') + v)).join('') + '</div>');
      if (m[1] === 'mysql') cols.push('<div class="wm">' + MI('noop', 'Versión 9.7.4 ✓') + MI('noop', 'my.ini') + MI('noop', 'Consola de MySQL') + '</div>');
      if (m[1] === 'mariadb') cols.push('<div class="wm">' + MI('noop', 'Versión 11.4.14 ✓') + MI('noop', 'my.ini') + '</div>');
      if (m[1] === 'tools') cols.push('<div class="wm">' + MI('testport', 'Probar el puerto 80') + MI('useport', 'Usar un puerto distinto del 80') + MI('vccheck', 'Comprobar los paquetes VC++ instalados') + '</div>');
      if (m[2] === 'port') cols.push('<div class="wm wm-in"><b>Nuevo puerto para Apache</b><input data-wm-in value="" placeholder="8080" inputmode="numeric"><button type="button" data-wm="portok">Aceptar</button></div>');
      const p = D.pop('<div class="wmenu">' + cols.reverse().join('') + '</div>', 'tray');
      p.onclick = e => { const b = e.target.closest('[data-wm]'); if (b) menuAct(b.dataset.wm); };
    }
    async function setSvc(target, why) {
      st.svc = 'off'; tray(); await sleep(350 / api.speed());
      st.svc = 'partial'; tray(); await sleep(450 / api.speed());
      if (st.port === 80 && st.blocked) { api.log('MySQL y MariaDB arrancan, pero Apache no: el icono se queda naranja. ' + (why || ''), 'warn'); flag('orange'); return; }
      st.svc = 'on'; tray(); flag('green'); api.log('Icono verde: Apache, MySQL y MariaDB están en marcha.', 'ok');
    }
    function menuAct(a) {
      const m = st.menu || [];
      if (['apache', 'php', 'mysql', 'mariadb', 'tools'].includes(a)) { st.menu = [m[0], a]; if (a === 'apache' && st.svc !== 'on') api.log('El servicio de Apache (wampapache64) está detenido: por eso el icono no está verde.', 'warn'); flag('menu-' + a); menu(); return; }
      if (a === 'phpv') { st.menu = [m[0], 'php', 'phpv']; menu(); return; }
      if (a === 'useport') { st.menu = [m[0], 'tools', 'port']; menu(); return; }
      if (a === 'noop' || a === 'lang' || a === 'help' || a === 'params' || a === 'upd') { api.log('En la simulación esta opción solo se muestra.', 'info'); return; }
      const portVal = +((host.querySelector('[data-wm-in]') || {}).value || 0);
      st.menu = null; menu();
      if (a === 'localhost') { D.open('edge'); B.go(base() + '/'); }
      if (a === 'pma') { D.open('edge'); B.go(base() + '/phpmyadmin/'); }
      if (a === 'adminer') api.log('Adminer es una alternativa ligera a phpMyAdmin (un solo archivo).', 'info');
      if (a === 'www') { D.open('xp'); X.goPath('C:\\wamp64\\www'); flag('www-open'); api.log('Se abre C:\\wamp64\\www: es la carpeta raíz de tu servidor local. Lo que pongas aquí se ve en ' + base() + '/', 'info'); }
      if (a === 'start' || a === 'restart') setSvc('on', a === 'restart' ? '' : '');
      if (a === 'stop') { st.svc = 'off'; tray(); api.log('Servicios detenidos: icono rojo.', 'info'); }
      if (a === 'testport') { D.open('con'); D.title('con', 'Prueba del puerto 80'); S.console(conBody, [['***** Test which uses port 80 *****', 'hd'], ['===== Tested by command netstat filtered on port 80 =====', ''], ['Port 80 is used by the process with PID = 4', 'er'], ['===== Tested by attempting to open a socket on port 80 =====', ''], ['Your port 80 is actually used by :', 'er'], ['Server: Microsoft-IIS/10.0', 'er'], ['--- Do you want to copy the results into Clipboard?', ''], ['--- Type \'y\' to confirm - Press ENTER to continue...', 'wa']], api2, () => { flag('port-test'); api.log('El puerto 80 lo ocupa IIS (servidor web de Windows). Solución: usar otro puerto para Apache, por ejemplo 8080, o desactivar IIS.', 'warn'); }); }
      if (a === 'portok') { const v = portVal; if (!(v >= 1024 && v <= 65535)) { api.log('Elige un puerto libre entre 1024 y 65535: 8080 es el más habitual.', 'warn'); return; } st.port = v; flag('port-' + v); api.log('Apache escuchará en el puerto ' + v + '. A partir de ahora la dirección es ' + base() + '/', 'ok'); setSvc('on'); }
      if (a.startsWith('phpv:')) { const v = a.slice(5); if (v === st.php) return; st.php = v; flag('php' + v.replace(/\./g, '').slice(0, 2)); api.log('Cambiando a PHP ' + v + ': WampServer reinicia Apache con la nueva versión.', 'info'); setSvc('on'); }
      if (a === 'vccheck') { D.open('con'); S.console(conBody, [['Check Visual C++ Redistributable Packages', 'hd'], ['VC 2015-2022 x86 14.52.37029 : OK', 'ok'], ['VC 2015-2022 x64 14.52.37029 : OK', 'ok']], api2); }
      if (a === 'exit') { st.running = false; st.svc = 'off'; tray(); api.log('Has cerrado Wampmanager. Vuelve a abrirlo desde el escritorio.', 'info'); }
    }
    host.addEventListener('click', e => {
      if (e.target.closest('[data-wtray]')) { st.menu = st.menu && st.menu[0] === 'left' ? null : ['left']; if (st.menu) flag('menu-left'); menu(); }
    });
    host.addEventListener('contextmenu', e => { if (e.target.closest('[data-wtray]')) { e.preventDefault(); st.menu = ['right']; flag('menu-right'); menu(); } });

    /* ----- Descargas, consola e instalador ----- */
    B.onDl = name => {
      if (name === 'check') B.download('check_vcredist.exe', '52 KB', () => {
        D.open('con'); D.title('con', 'check_vcredist.exe');
        if (!st.vc) S.console(conBody, [['Check Visual C++ Redistributable Packages for Wampserver', 'hd'], ['VC 2008 SP1 x86 : OK', 'ok'], ['VC 2010 SP1 x64 : OK', 'ok'], ['VC 2013 x86 : NOT installed', 'er'], ['VC 2013 x64 : NOT installed', 'er'], ['VC 2015-2022 x86 14.52.37029 : NOT installed', 'er'], ['VC 2015-2022 x64 14.38.33130 : NOT up to date (14.52.37029 required)', 'er'], ['Some VC++ packages are missing or not up to date.', 'wa']], api2, () => { flag('vc-check1'); api.log('Faltan paquetes Visual C++ o están anticuados: si instalas WampServer así, Apache no arrancará.', 'warn'); });
        else S.console(conBody, [['Check Visual C++ Redistributable Packages for Wampserver', 'hd'], ['VC 2008 SP1 x86 / x64 : OK', 'ok'], ['VC 2010 SP1 x86 / x64 : OK', 'ok'], ['VC 2012 x86 / x64 : OK', 'ok'], ['VC 2013 x86 / x64 : OK', 'ok'], ['VC 2015-2022 x86 14.52.37029 : OK', 'ok'], ['VC 2015-2022 x64 14.52.37029 : OK', 'ok'], ['All VC Redistributable Packages (x86 and x64) are installed and up to date.', 'ok']], api2, () => { flag('vc-check2'); api.log('Todos los paquetes VC++ están bien. Ya se puede instalar WampServer.', 'ok'); });
      });
      if (name === 'vc') B.download('VisualCppRedist_AIO_x86_x64.exe', '34 MB', () => S.uac(D, 'Visual C++ Redistributable Runtimes All-in-One', 'abbodi1406', () => { D.open('con'); D.title('con', 'VisualCppRedist_AIO'); S.console(conBody, [['Installing Visual C++ Redistributable Runtimes...', 'hd'], ['VC++ 2005 x86/x64 ... done', ''], ['VC++ 2008 x86/x64 ... done', ''], ['VC++ 2010 x86/x64 ... done', ''], ['VC++ 2012 x86/x64 ... done', ''], ['VC++ 2013 x86/x64 ... done', ''], ['VC++ 2015-2022 x86 14.52.37029 ... done', ''], ['VC++ 2015-2022 x64 14.52.37029 ... done', ''], ['All done.', 'ok']], api2, () => { st.vc = true; flag('vc-ok'); api.log('Paquetes VC++ instalados en sus dos versiones, x86 y x64.', 'ok'); }); }));
      if (name === 'wamp') B.download('wampserver3.4.3_x64.exe', '612 MB', () => { if (!st.vc) api.log('Aún no has instalado los paquetes VC++: hazlo antes o Apache no arrancará.', 'warn'); S.uac(D, 'Wampserver 3.4.3', 'Wampserver', () => { flag('uac'); wizard(); }); });
    };
    const ART = '<div class="wz-artin">' + I.wamp('#d92d2d').replace('width="20" height="20"', 'width="64" height="64"') + '<b>Wampserver</b><span>3.4.3 · 64 bit</span></div>';
    function wizard() {
      D.open('setup');
      S.wizard(wzBody, {
        brand: 'Inno Setup', color: '#b9122a', logo: I.wamp('#d92d2d'), art: ART, next: 'Siguiente >', back: '< Atrás', cancel: 'Cancelar', finish: 'Finalizar',
        pages: [
          { id: 'lang', type: 'radio', first: true, title: 'Seleccione el idioma de la instalación', opts: ['Español', 'English', 'Français'], say: 'Elige Español: el instalador y el menú de Wampmanager saldrán en tu idioma.' },
          { id: 'license', type: 'license', title: 'Acuerdo de licencia', sub: 'Es importante que lea la siguiente información antes de continuar.', text: ['WampServer es software libre (licencia GPL).', 'Incluye Apache, PHP, MySQL, MariaDB y phpMyAdmin, cada uno con su propia licencia.'], radio: ['Acepto el acuerdo', 'No acepto el acuerdo'], say: 'Marca «Acepto el acuerdo» para poder seguir.' },
          { id: 'info', type: 'text', title: 'Información', sub: 'Lea esto antes de continuar.', html: '<ul class="wz-list"><li>Necesitas <b>todos</b> los paquetes Visual C++ Redistributable, x86 <b>y</b> x64, actualizados.</li><li>Instálalo en la raíz de un disco (<b>c:\\wamp64</b>), nunca en Archivos de programa: la ruta no debe tener espacios.</li><li>Si ya tenías otra versión, guarda antes tu carpeta www y exporta tus bases de datos.</li></ul>', say: 'Pantalla de avisos: el más importante es el de los paquetes Visual C++.' },
          { id: 'folder', type: 'path', title: 'Seleccione la carpeta de destino', sub: '¿Dónde debe instalarse Wampserver?', label: 'El programa se instalará en la siguiente carpeta.', def: 'c:\\wamp64', block: true, check: v => /\s/.test(v) || /program/i.test(v) ? 'WampServer debe instalarse en la raíz de un disco y sin espacios en la ruta (por ejemplo c:\\wamp64).' : !/^[a-z]:\\wamp64\\?$/i.test(v) ? 'Recomendado: c:\\wamp64 (o d:\\wamp64).' : '', say: 'Deja c:\\wamp64: sin espacios y en la raíz del disco.' },
          { id: 'components', type: 'checks', title: 'Seleccione los componentes', sub: '¿Qué componentes deben instalarse?', items: [['Wampserver 3.4.3 + Apache 2.4.71', true, true], ['PHP 8.3.37', true, true], ['PHP 8.4.28', true], ['PHP 8.5.13', false], ['MySQL 9.7.4', true], ['MariaDB 11.4.14', true], ['phpMyAdmin 5.2.3 y Adminer 6.3.0', true, true]], note: 'Puedes instalar varias versiones de PHP y cambiar entre ellas desde el icono de la bandeja.' },
          { id: 'menu', type: 'path', title: 'Seleccione la carpeta del menú Inicio', sub: '¿Dónde deben colocarse los accesos directos?', label: 'Se crearán los accesos directos en la siguiente carpeta del menú Inicio.', def: 'Wampserver64' },
          { id: 'ready', type: 'text', title: 'Listo para instalar', sub: 'Ya se puede instalar Wampserver.', html: '<pre class="wz-sum">Carpeta de destino:\n      c:\\wamp64\n\nCarpeta del menú Inicio:\n      Wampserver64</pre>', nextLabel: 'Instalar' },
          { id: 'install', type: 'progress', title: 'Instalando', sub: 'Espere mientras se instala Wampserver.', label: 'Extrayendo archivos…', verb: 'c:\\wamp64\\', files: ['bin\\apache\\apache2.4.71\\bin\\httpd.exe', 'bin\\php\\php8.3.37\\php.exe', 'bin\\php\\php8.4.28\\php.exe', 'bin\\mysql\\mysql9.7.4\\bin\\mysqld.exe', 'bin\\mariadb\\mariadb11.4.14\\bin\\mysqld.exe', 'apps\\phpmyadmin5.2.3\\index.php', 'apps\\adminer6.3.0\\index.php', 'www\\index.php', 'wampmanager.exe'] },
          { id: 'browser', type: 'ask', title: 'Navegador predeterminado', sub: 'Wampserver abrirá tus páginas con este navegador.', q: '¿Usar Microsoft Edge como navegador de Wampserver?', yes: 'Sí', no: 'No, elegir otro', onYes: 'Wampserver abrirá localhost con Microsoft Edge.', onNo: 'En la instalación real elegirías el .exe de tu navegador (Chrome, Firefox…).' },
          { id: 'editor', type: 'ask', title: 'Editor de texto', sub: 'Para abrir httpd.conf, php.ini y los registros.', q: '¿Usar el Bloc de notas (notepad.exe) como editor de texto?', yes: 'Sí', no: 'No, elegir otro', onYes: 'Los archivos de configuración se abrirán con el Bloc de notas.', onNo: 'Podrías elegir, por ejemplo, Visual Studio Code.' },
          { id: 'finish', type: 'finish', first: true, title: 'Completando la instalación de Wampserver', text: 'Wampserver 3.4.3 se ha instalado. Ábrelo desde el acceso directo Wampserver64 del escritorio.' }
        ]
      }, api2, () => { D.close('setup'); st.installed = true; flag('installed'); deskIcons(); api.log('WampServer instalado en c:\\wamp64. En el escritorio tienes el acceso Wampserver64.', 'ok'); });
    }
    function deskIcons() {
      D.clearIcons();
      D.icon('edge', 'Microsoft Edge', I.edge.replace('width="22" height="22"', 'width="40" height="40"'), () => D.open('edge'));
      D.icon('xp', 'Explorador', I.explorer.replace('width="22" height="22"', 'width="40" height="40"'), () => { D.open('xp'); });
      if (st.installed) D.icon('wamp', 'Wampserver64', I.wamp('#d92d2d').replace('width="20" height="20"', 'width="40" height="40"'), () => start());
    }
    async function start() {
      if (st.running) { api.log('Wampmanager ya está abierto: búscalo en el icono junto al reloj.', 'info'); return; }
      st.running = true; st.svc = 'off'; tray(); flag('started');
      api.log('Se abre Wampmanager: aparece su icono junto al reloj. Rojo = parado, naranja = algo falla, verde = todo en marcha.', 'info');
      await sleep(500 / api.speed()); setSvc('on', 'Mira qué pasa con el puerto 80.');
    }

    /* Copia de mi-web a www: se comprueba cada poco */
    W.timer = setInterval(() => {
      if (!host.isConnected) { clearInterval(W.timer); return; }
      if (X.exists('C:\\wamp64\\www\\mi-web\\index.html')) flag('copied');
      if (X.where && /\\wamp64\\www$/i.test(X.where())) flag('www-open');
    }, 300);

    /* ----- Misiones ----- */
    W.setup = async i => {
      W.reset(); W.flags.clear(); Object.keys(D.wins).forEach(k => D.close(k)); D.pop(null);
      st.running = false;
      if (i === 0) { deskIcons(); D.open('edge'); B.hist = []; B.go('https://wampserver.aviatechno.net/'); tray(); return; }
      st.installed = true; st.vc = true;
      if (i >= 2) { st.running = true; st.svc = 'on'; st.port = 8080; }
      deskIcons(); tray(); X.render();
      if (i === 3) { st.pma = false; }
    };
    W.setPause = info => { const w = host.querySelector('.dk'); let b = w && w.querySelector('.sim-pause'); if (!info) { if (b) b.remove(); return; } if (!b && w) { w.insertAdjacentHTML('beforeend', '<div class="sim-pause"><span>⏸ Demostración en pausa: ahora controlas tú. Haz los pasos de la lista o deja que siga.</span><button type="button" data-sp="go">Continuar demostración</button></div>'); w.querySelector('[data-sp]').addEventListener('click', () => api.resume()); } };
    W.reset();
    return W;
  };
})();

/* ======================================================================
   InfinityFree: hosting gratuito con subdominio (simulación)
   Datos ficticios: no se conecta a InfinityFree ni crea ninguna cuenta.
   ====================================================================== */
(function () {
  const S = window.SIMS, I = S.I;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const kb = n => (n < 1024 ? n + ' B' : (n / 1024).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' KB');
  const DASH = 'https://dash.infinityfree.com', FMURL = 'https://filemanager.ai/';
  const SUB = 'mesacreativa-curso', EXTS = ['infinityfreeapp.com', 'rf.gd', 'free.nf', 'wuaze.com', '42web.io', 'kesug.com'];
  const TAKEN = ['mesacreativa', 'miweb', 'web', 'test', 'demo', 'tienda'];
  const USER = 'if0_40123456', FTPPASS = 'Qm7xT2vLp9Za';
  const LOCAL_FILES = [['index.html', 6120], ['404.html', 1740], ['robots.txt', 68], ['sitemap.xml', 610], ['favicon.svg', 443], ['.env', 118], ['README.md', 2150]];
  const LOCAL_DIRS = [['assets', ['css/styles.css', 'img/logo-mesa-creativa.svg', 'img/portada.webp', 'js/main.js']], ['node_modules', []]];
  const SIZES = { 'css/styles.css': 18400, 'img/logo-mesa-creativa.svg': 457, 'img/portada.webp': 243000, 'js/main.js': 9800 };
  const mkDir = kids => ({ dir: true, kids: new Map(Object.entries(kids || {})) });
  const mkFile = (size, extra) => Object.assign({ dir: false, size }, extra || {});
  const ROOT_HT = '# NO EDITES ESTE ARCHIVO\n# Crea tu propio .htaccess dentro de htdocs.\nDirectoryIndex index.php index.html index.htm index2.html';

  S.infinity = function (host, api) {
    const D = S.desktop(host, api);
    const W = { D, flags: new Set() };
    let st, gen = 0;
    const flag = f => { if (!W.flags.has(f)) { W.flags.add(f); api.flag(f); } };
    W.has = f => W.flags.has(f);
    const api2 = Object.assign({}, api, { flag });
    const brBody = D.add('edge', 'Microsoft Edge', I.edge);
    const B = S.browser(brBody, url => page(url), api2);
    const urlIn = brBody.querySelector('[data-br-url]');

    const fresh = () => ({ form: { ext: 'infinityfreeapp.com', label: 'Web del curso' }, registered: false, verified: false, cw: 'plan', check: null, acc: null, tab: 'info', showPass: false,
      fs: mkDir({ 'DO NOT UPLOAD HERE': mkFile(0, { prot: 1 }), '.htaccess': mkFile(ROOT_HT.length, { prot: 1, text: ROOT_HT }), htdocs: mkDir({ 'index2.html': mkFile(3390) }) }),
      fmPath: [], sel: null, fmMode: null, edit: null, edText: '', siteSeen: false, iShown: false, lastUrl: '' });
    const dom = () => st.acc ? st.acc.dom : SUB + '.infinityfreeapp.com';
    const accUrl = () => DASH + '/accounts/' + USER;
    const at = parts => { let n = st.fs; for (const p of parts) { if (!n || !n.dir) return null; n = n.kids.get(p); } return n || null; };
    const addTree = (dir, rel, size) => { const parts = rel.split('/'); let n = dir; parts.forEach((p, k) => { if (k === parts.length - 1) n.kids.set(p, mkFile(size)); else { if (!n.kids.has(p)) n.kids.set(p, mkDir()); n = n.kids.get(p); } }); };
    const has = rel => !!at(['htdocs', ...rel.split('/')]);

    /* ---------- Páginas ---------- */
    function page(url) {
      const r = route(url) || null;
      if (r && url === st.lastUrl) delete r.say;
      st.lastUrl = url;
      return r;
    }
    function route(url) {
      const noq = url.replace(/[?#].*$/, '');
      const u = noq.replace(/^https?:\/\//, ''), hostName = u.split('/')[0].toLowerCase(), path = '/' + u.split('/').slice(1).join('/');
      if (hostName === 'www.infinityfree.com' || hostName === 'infinityfree.com') return landing();
      if (hostName === 'dash.infinityfree.com') return dash(path.replace(/\/$/, '') || '/');
      if (hostName === 'filemanager.ai') return fm();
      if (st.acc && hostName === dom()) return site(path);
      if (/\.(infinityfreeapp\.com|rf\.gd|free\.nf|wuaze\.com|42web\.io|kesug\.com)$/.test(hostName)) return { html: '<div class="br-err"><h2>No se puede acceder a este sitio</h2><p>No se encuentra la dirección DNS de <b>' + esc(hostName) + '</b>.</p><p class="br-code">DNS_PROBE_FINISHED_NXDOMAIN</p></div>', say: 'Ese subdominio todavía no existe (o aún no se ha propagado). Un subdominio nuevo puede tardar unos minutos en funcionar.', kind: 'warn' };
      return null;
    }
    const tag = '<p class="mock-tag">Simulación educativa (simplificada y en español)</p>';
    function landing() {
      return { html: '<div class="ifw">' + tag + '<div class="ifw-hero"><h1>Hosting gratuito con PHP y MySQL</h1><p>Sin anuncios en tu web, sin tarjeta de crédito y sin fecha de caducidad.</p><button type="button" class="ifw-cta" data-if-signup data-href="' + DASH + '/register">Sign Up Now</button></div>' +
        '<ul class="ifw-feat">' + [['5 GB', 'de espacio en disco'], ['Ilimitado', 'ancho de banda (con un límite de visitas diarias)'], ['Subdominio', 'gratis con más de 25 extensiones'], ['SSL', 'gratis: tu web con https'], ['PHP 8 y MySQL', 'hasta 400 bases de datos'], ['FTP', 'y administrador de archivos en el navegador']].map(([a, b]) => '<li><b>' + a + '</b><span>' + b + '</span></li>').join('') + '</ul></div>', say: 'Web de InfinityFree: hosting gratuito. Para empezar hay que crear un perfil con «Sign Up».' };
    }
    function shell(main, nav) {
      const items = [['home', 'Inicio', DASH + '/'], ['acc', 'Cuentas de hosting', DASH + '/accounts'], ['ssl', 'Certificados SSL', DASH + '/ssl'], ['help', 'Ayuda', DASH + '/help']];
      return '<div class="ifd"><aside class="ifd-side"><b class="ifd-logo">∞ InfinityFree</b><span class="ifd-sub">Área de cliente</span>' + items.map(([k, l, h]) => '<a href="#" data-href="' + h + '"' + (k === nav ? ' class="on"' : '') + '>' + l + '</a>').join('') + '<span class="ifd-user">' + esc(st.form.email || 'ana@ejemplo.com') + '</span></aside><main class="ifd-main">' + tag + main + '</main></div>';
    }
    const v = k => esc(st.form[k] || '');
    function dash(path) {
      if (path === '/register' || !st.registered) {
        if (path !== '/register') return { html: shell('<h2>Inicia sesión o crea tu perfil</h2><p><a href="#" data-href="' + DASH + '/register">Crear un perfil gratis</a></p>', ''), say: 'Necesitas un perfil del área de cliente para crear cuentas de hosting.' };
        flag('if-register');
        return { html: '<div class="ifr">' + tag + '<form class="ifr-box"><b class="ifd-logo">∞ InfinityFree</b><h2>Crea tu perfil gratis</h2>' +
          '<label>Correo electrónico<input data-if-in="email" type="email" value="' + v('email') + '" spellcheck="false" autocomplete="off"></label>' +
          '<label>Contraseña del área de cliente<input data-if-in="pass" type="password" value="' + v('pass') + '" autocomplete="new-password"></label><small>Mínimo 8 caracteres. Mezcla mayúsculas, números y símbolos.</small>' +
          '<label class="ifr-c"><input type="checkbox" data-if-in="human"' + (st.form.human ? ' checked' : '') + '> Verificación de que eres una persona (simulada)</label>' +
          '<label class="ifr-c"><input type="checkbox" data-if-in="terms"' + (st.form.terms ? ' checked' : '') + '> Acepto las condiciones del servicio</label>' +
          '<button type="button" class="ifd-btn" data-if="register">Register</button></form></div>', say: 'Formulario de registro: correo, contraseña del área de cliente y condiciones. No pide tarjeta.' };
      }
      if (path === '/verify' && !st.verified) return { html: '<div class="ifr">' + tag + '<div class="ifr-box"><b class="ifd-logo">∞ InfinityFree</b><h2>Revisa tu correo</h2><p>Te hemos enviado un enlace a <b>' + esc(st.form.email) + '</b> para confirmar que es tuyo.</p><div class="ifr-mail"><span>Bandeja de entrada (simulada)</span><b>InfinityFree · Verifica tu dirección de correo</b><p>Pulsa el botón para activar tu perfil.</p><button type="button" class="ifd-btn" data-if="verify">Verificar mi correo</button></div></div></div>', say: 'InfinityFree envía un correo de verificación. Sin confirmarlo no puedes crear la cuenta de hosting.' };
      if (!st.verified) return { html: shell('<h2>Verifica tu correo para continuar</h2><p><a href="#" data-href="' + DASH + '/verify">Volver a enviar</a></p>', '') };
      if (path === '/accounts/create') return create();
      if (path === '/accounts/' + USER && st.acc) return account();
      if (path === '/ssl') return { html: shell('<h2>Certificados SSL</h2><p class="ifd-ok">Los subdominios gratuitos ya tienen https de serie con un certificado compartido: no tienes que hacer nada.</p><p>Esta sección solo hace falta si conectas un dominio propio (por ejemplo, mesacreativa.es).</p>', 'ssl'), say: 'Con un subdominio gratuito, el https viene incluido. El certificado propio solo se pide para dominios propios.' };
      if (path === '/help') return { html: shell('<h2>Ayuda</h2><p>La ayuda de InfinityFree está en su foro y su documentación (en inglés). Antes de preguntar, busca el mensaje de error exacto.</p>', 'help') };
      const rows = st.acc ? '<tr><td><b>' + esc(st.acc.label) + '</b><br><small>' + USER + '</small></td><td>' + esc(st.acc.dom) + '</td><td><span class="ifd-st ' + st.acc.status + '">' + (st.acc.status === 'active' ? 'Active' : 'Creating…') + '</span></td><td><button type="button" class="ifd-btn sm" data-href="' + accUrl() + '">Manage</button></td></tr>' : '<tr><td colspan="4" class="ifd-empty">Aún no tienes cuentas de hosting. Puedes tener hasta 3 gratis.</td></tr>';
      return { html: shell('<div class="ifd-h"><h2>Cuentas de hosting</h2><button type="button" class="ifd-btn" data-if="create"' + (st.acc ? ' disabled title="En el curso basta con una cuenta"' : '') + '>+ Create Account</button></div><table class="ifd-t"><tr><th>Etiqueta</th><th>Dominio</th><th>Estado</th><th></th></tr>' + rows + '</table>', path === '/accounts' ? 'acc' : 'home'), say: st.acc ? 'Tu cuenta de hosting aparece en la lista. «Manage» abre su panel.' : 'Ya estás en el área de cliente. Desde aquí se crean las cuentas de hosting (hasta 3 por perfil).' };
    }
    function create() {
      const stepper = '<ol class="ifd-steps">' + [['plan', 'Plan'], ['domain', 'Dominio'], ['details', 'Detalles']].map(([k, l], j) => '<li' + (k === st.cw ? ' class="on"' : '') + '>' + (j + 1) + '. ' + l + '</li>').join('') + '</ol>';
      let main = '';
      if (st.cw === 'plan') main = '<div class="ifd-plans"><div class="ifd-plan"><b>Free Hosting</b><span class="ifd-price">0 $ / mes</span><ul><li>5 GB de disco</li><li>Subdominio gratis</li><li>SSL gratis</li></ul><button type="button" class="ifd-btn" data-if="free">Create Now</button></div><div class="ifd-plan alt"><b>Premium</b><span class="ifd-price">De pago</span><ul><li>Más recursos</li><li>Correo y soporte</li></ul><button type="button" class="ifd-btn ghost" data-if="premium">Ver planes</button></div></div>';
      if (st.cw === 'domain') {
        const c = st.check;
        main = '<h3>Elige el dominio de tu web</h3><div class="ifd-tabs"><span class="on">Subdominio gratis</span><span>Dominio propio</span></div><div class="ifd-dom"><input data-if-in="sub" value="' + v('sub') + '" placeholder="nombre-de-tu-web" spellcheck="false" autocomplete="off"><select data-if-in="ext">' + EXTS.map(x => '<option value="' + x + '"' + (st.form.ext === x ? ' selected' : '') + '>.' + x + '</option>').join('') + '</select><button type="button" class="ifd-btn" data-if="check">Comprobar disponibilidad</button></div><small>Solo letras minúsculas sin tildes, números y guiones. Este nombre formará la dirección de tu web.</small>' +
          (c ? '<div class="ifd-res ' + (c.ok ? 'ok' : 'bad') + '">' + (c.ok ? '✓ <b>' + esc(c.dom) + '</b> está disponible <button type="button" class="ifd-btn" data-if="usedomain">Continuar con este dominio</button>' : '✗ <b>' + esc(c.dom) + '</b> ' + esc(c.why)) + '</div>' : '');
      }
      if (st.cw === 'details') main = '<h3>Detalles de la cuenta</h3><dl class="ifd-dl"><dt>Dominio</dt><dd><b>' + esc(st.form.dom) + '</b></dd><dt>Etiqueta</dt><dd><input data-if-in="label" value="' + v('label') + '" spellcheck="false"></dd><dt>Contraseña de la cuenta de hosting</dt><dd><code>' + FTPPASS + '</code> <small>(generada al azar: es la que usarás en FTP y en el panel)</small></dd></dl><button type="button" class="ifd-btn" data-if="createacc">Create Account</button>';
      return { html: shell('<h2>Crear cuenta de hosting</h2>' + stepper + main, 'acc') };
    }
    function account() {
      const a = st.acc, act = a.status === 'active';
      if (st.siteSeen) flag('acc-back');
      const tabs = '<nav class="ifd-tabs">' + [['info', 'Resumen'], ['ftp', 'FTP Details'], ['dom', 'Dominios']].map(([k, l]) => '<button type="button" data-acc-tab="' + k + '"' + (st.tab === k ? ' class="on"' : '') + '>' + l + '</button>').join('') + '</nav>';
      let body = '';
      if (!act) body = '<div class="ifd-wait"><i class="ifd-spin"></i><p>Estamos preparando tu cuenta. Suele tardar unos minutos.</p></div>';
      else if (st.tab === 'ftp') body = '<table class="ifd-t kv"><tr><th>Servidor FTP (hostname)</th><td><code>ftpupload.net</code></td></tr><tr><th>Usuario FTP</th><td><code>' + USER + '</code></td></tr><tr><th>Contraseña FTP</th><td><code>' + (st.showPass ? FTPPASS : '••••••••••••') + '</code> <button type="button" class="ifd-btn sm" data-if="showpass">' + (st.showPass ? 'Hide' : 'Show') + '</button></td></tr><tr><th>Puerto FTP</th><td><code>21</code></td></tr></table><p class="ifd-note">Estos son los datos que pondrás en FileZilla. La contraseña FTP es la de la cuenta de hosting, <b>no</b> la de tu área de cliente.</p>';
      else if (st.tab === 'dom') body = '<table class="ifd-t"><tr><th>Dominio</th><th>Carpeta</th><th>HTTPS</th></tr><tr><td>' + esc(a.dom) + '</td><td><code>/htdocs</code></td><td class="ifd-ok">✓ Incluido</td></tr></table><p class="ifd-note">Cada dominio tiene su carpeta htdocs. Ahí es donde va tu web.</p>';
      else body = '<div class="ifd-cards"><button type="button" class="ifd-card" data-if="cpanel"><b>Control Panel</b><span>Bases de datos, PHP y más</span></button><button type="button" class="ifd-card" data-if="fm"><b>File Manager</b><span>Subir y editar archivos</span></button><button type="button" class="ifd-card" data-if-open data-href="https://' + esc(a.dom) + '/"><b>Abrir web</b><span>' + esc(a.dom) + '</span></button></div><table class="ifd-t kv"><tr><th>Usuario</th><td><code>' + USER + '</code></td></tr><tr><th>Plan</th><td>Free Hosting</td></tr><tr><th>Espacio</th><td>5 GB · hasta 30.000 archivos y carpetas (inodos)</td></tr></table>';
      return { html: shell('<div class="ifd-h"><h2>' + esc(a.label) + ' <small>' + USER + '</small></h2><span class="ifd-st ' + a.status + '">' + (act ? 'Active' : 'Creating…') + '</span></div>' + tabs + body, 'acc'), say: act ? 'Panel de tu cuenta de hosting: desde aquí abres el File Manager, la web y los datos de FTP.' : 'La cuenta se está creando. Espera a que pase a «Active».' };
    }

    /* ---------- Administrador de archivos ---------- */
    function fm() {
      if (!st.acc || st.acc.status !== 'active') return { html: '<div class="br-err"><h2>Sesión no válida</h2><p>Abre el File Manager desde el panel de tu cuenta.</p></div>' };
      const cwd = at(st.fmPath), pathTxt = '/' + st.fmPath.join('/');
      const tb = '<div class="fm-tb"><button type="button" data-fm="up"' + (st.fmPath.length ? '' : ' disabled') + '>⬆ Subir nivel</button><button type="button" data-fm="upf">⇪ Subir archivos</button><button type="button" data-fm="upd">⇪ Subir carpeta</button><button type="button" data-fm="new">＋ Nuevo archivo</button><button type="button" data-fm="ren"' + (st.sel ? '' : ' disabled') + '>✎ Renombrar</button><button type="button" data-fm="del"' + (st.sel ? '' : ' disabled') + '>🗑 Eliminar</button><button type="button" class="fm-view" data-fm-view data-href="https://' + esc(dom()) + '/">↗ Ver web</button></div>';
      let bar = '';
      if (st.fmMode === 'del') bar = '<div class="fm-bar warn">¿Eliminar <b>' + esc(st.sel) + '</b>? No hay papelera: no se puede deshacer. <button type="button" data-fm="delok">Eliminar</button><button type="button" data-fm="cancel">Cancelar</button></div>';
      if (st.fmMode === 'ren' || st.fmMode === 'new') bar = '<div class="fm-bar">' + (st.fmMode === 'ren' ? 'Nuevo nombre para <b>' + esc(st.sel) + '</b>:' : 'Nombre del archivo nuevo:') + ' <input data-fm-in value="' + (st.fmMode === 'ren' ? esc(st.sel) : '') + '" spellcheck="false" autocomplete="off"><button type="button" data-fm="' + st.fmMode + 'ok">Aceptar</button><button type="button" data-fm="cancel">Cancelar</button></div>';
      let main;
      if (st.edit) main = '<div class="fm-ed"><div class="fm-edh">Editando <b>' + esc(pathTxt.replace(/\/$/, '') + '/' + st.edit) + '</b></div><textarea data-fm-ed spellcheck="false" rows="9">' + esc(st.edText) + '</textarea><div class="fm-edf"><button type="button" class="ifd-btn" data-fm="save">Guardar</button><button type="button" data-fm="close">Cerrar</button></div></div>';
      else {
        const items = [...cwd.kids.entries()].sort((a, b) => (b[1].dir - a[1].dir) || a[0].localeCompare(b[0]));
        main = '<table class="fm-t"><tr><th>Nombre</th><th>Tamaño</th><th></th></tr>' + (st.fmPath.length ? '<tr data-fn=".."><td>' + I.up(18) + ' ..</td><td></td><td></td></tr>' : '') +
          items.map(([n, x]) => '<tr data-fn="' + esc(n) + '"' + (st.sel === n ? ' class="sel"' : '') + '><td>' + (x.dir ? I.folder(18) : I.file(18)) + ' ' + esc(n) + (x.prot ? ' <i class="fm-lock">🔒 protegido</i>' : '') + '</td><td>' + (x.dir ? '' : kb(x.size)) + '</td><td>' + (n === 'htdocs' ? '<i class="fm-hint">← aquí va tu web</i>' : '') + '</td></tr>').join('') + (items.length ? '' : '<tr><td colspan="3" class="fm-empty">Carpeta vacía</td></tr>') + '</table>';
      }
      return { html: '<div class="fm">' + tag + '<div class="fm-h"><b>Administrador de archivos</b><span>' + USER + ' · ' + esc(dom()) + '</span></div><div class="fm-path">📁 ' + esc(pathTxt) + '</div>' + tb + bar + main + '</div>', say: st.fmPath.length ? null : 'File Manager en la raíz de la cuenta. La web NO va aquí: va dentro de htdocs.' };
    }

    /* ---------- La web publicada ---------- */
    const STYLED = '<div class="site styled"><header><span class="lg">MC</span><b>Mesa Creativa</b><nav><a>Inicio</a><a>Servicios</a><a>Contacto</a></nav></header><section class="hero"><div class="hi"></div><h1>Diseñamos y publicamos tu web</h1><p>Publicada gratis en InfinityFree, con https.</p><a class="cta">Pide presupuesto</a></section></div>';
    const PLAIN = '<div class="site plain"><b>Mesa Creativa</b><nav><a>Inicio</a> <a>Servicios</a> <a>Contacto</a></nav><span class="brk">🖼 imagen no encontrada</span><div class="hero"><h1>Diseñamos y publicamos tu web</h1><a class="cta">Pide presupuesto</a></div></div>';
    function site(path) {
      if (st.acc.status !== 'active') return { html: '<div class="br-err"><h2>No se puede acceder a este sitio</h2><p>Todavía no se encuentra <b>' + esc(dom()) + '</b>.</p><p class="br-code">DNS_PROBE_FINISHED_NXDOMAIN</p></div>', say: 'La cuenta aún se está creando: el subdominio todavía no responde.', kind: 'warn' };
      st.siteSeen = true;
      const first = !st.iShown; st.iShown = true;
      const after = first ? () => { urlIn.value = urlIn.value.replace(/\/?$/, '/') + '?i=1'; api.log('La primera visita añade «?i=1» a la dirección: es la comprobación de seguridad de InfinityFree para saber que eres un navegador. Es normal.', 'info'); } : null;
      const out = (html, say, kind, f) => { if (f) flag(f); return { html, say, kind, after }; };
      const ht = at(['htdocs', '.htaccess']), custom404 = ht && /ErrorDocument\s+404\s+\/404\.html/i.test(ht.text || '');
      if (path === '/' || path === '/index.html') {
        if (has('index.html')) return has('assets/css/styles.css') ? out(STYLED, '¡Publicada! Tu web se ve en https://' + dom() + ' con su estilo y sus imágenes.', 'ok', 'live') : out(PLAIN, 'Se ve el HTML, pero sin estilo ni imágenes: falta subir la carpeta assets.', 'warn', 'saw-broken');
        if (has('index2.html')) return out('<div class="ifwel"><b>🚀</b><h1>Tu cuenta de hosting ya funciona</h1><p>Esta es la página de bienvenida (<code>index2.html</code>).</p><p>Sube tu web a la carpeta <b>htdocs</b> para sustituirla.</p><small>Página simulada</small></div>', at(['htdocs', 'Index.html']) ? 'Sigue saliendo la bienvenida: el servidor busca index.html en minúsculas e Index.html no le vale.' : 'Página de bienvenida: el servidor no encuentra tu index.html y muestra index2.html, la página de muestra.', 'warn', 'saw-welcome');
        return out('<div class="srv-err"><h1>403 Forbidden</h1><p>No hay ninguna página de inicio en htdocs.</p></div>', 'Error 403: htdocs no tiene página de inicio (index.html).', 'warn');
      }
      const rel = path.replace(/^\//, '');
      if (has(rel) && !at(['htdocs', ...rel.split('/')]).dir) return out('<pre class="ifd-raw">' + esc(rel.endsWith('.txt') ? 'User-agent: *\nAllow: /\nSitemap: https://' + dom() + '/sitemap.xml' : rel) + '</pre>', 'El servidor entrega el archivo ' + rel + ' tal cual.');
      if (custom404 && has('404.html')) return out('<div class="site styled"><header><span class="lg">MC</span><b>Mesa Creativa</b></header><section class="hero"><h1>404 · Esta página no existe</h1><p>Puede que el enlace esté mal escrito.</p><a class="cta">Volver al inicio</a></section></div>', 'Ahora los errores muestran tu propia página 404.html, gracias a la línea ErrorDocument del .htaccess.', 'ok', '404-ok');
      return out('<div class="srv-err"><h1>404 Not Found</h1><p>The requested URL was not found on this server.</p></div>', 'Error 404 genérico del servidor. Con un .htaccess en htdocs puedes mostrar tu 404.html.', 'warn', '404-default');
    }

    /* ---------- Acciones ---------- */
    brBody.addEventListener('input', e => {
      const t = e.target;
      if (t.dataset.ifIn) { st.form[t.dataset.ifIn] = t.value; if (/@.+\./.test(st.form.email || '') && (st.form.pass || '').length >= 8) flag('reg-filled'); }
      if (t.matches('[data-fm-ed]')) st.edText = t.value;
    });
    brBody.addEventListener('change', e => { const t = e.target; if (t.dataset.ifIn) st.form[t.dataset.ifIn] = t.type === 'checkbox' ? t.checked : t.value; });
    brBody.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-fm-in]')) { const b = brBody.querySelector('[data-fm$="ok"]'); if (b) b.click(); } });
    brBody.addEventListener('click', e => {
      if (e.target.closest('[data-href]')) return;
      const tab = e.target.closest('[data-acc-tab]');
      if (tab) { st.tab = tab.dataset.accTab; if (st.tab === 'ftp') { flag('ftp-details'); api.log('FTP Details: servidor ftpupload.net, puerto 21 y tu usuario ' + USER + '. Son los datos para FileZilla.', 'info'); } B.reload(); return; }
      const row = e.target.closest('[data-fn]');
      if (row) { fmRow(row.dataset.fn, e.detail >= 2); return; }
      const b = e.target.closest('[data-if],[data-fm]'); if (!b || b.disabled) return;
      if (b.dataset.if) ifAct(b.dataset.if); else fmAct(b.dataset.fm);
    });
    function ifAct(a) {
      const f = st.form;
      if (a === 'register') {
        if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(f.email || '')) return api.log('Escribe un correo válido: ahí llegará el enlace de verificación.', 'warn');
        if ((f.pass || '').length < 8 || !/\d/.test(f.pass)) return api.log('La contraseña es demasiado débil: al menos 8 caracteres con algún número.', 'warn');
        if (!f.human || !f.terms) return api.log('Marca la verificación y acepta las condiciones para continuar.', 'warn');
        st.registered = true; flag('reg-sent'); api.log('Perfil creado. Falta confirmar el correo.', 'ok'); B.go(DASH + '/verify'); return;
      }
      if (a === 'verify') { st.verified = true; flag('verified'); api.log('Correo verificado: ya puedes entrar en el área de cliente.', 'ok'); B.go(DASH + '/'); return; }
      if (a === 'create') { st.cw = 'plan'; st.check = null; flag('create'); B.go(DASH + '/accounts/create'); return; }
      if (a === 'free') { st.cw = 'domain'; flag('plan-free'); api.log('Plan gratuito elegido: 0 $, sin tarjeta.', 'ok'); B.reload(); return; }
      if (a === 'premium') { api.log('El plan de pago (iFastNet) da más recursos y soporte. Para el curso basta el gratuito.', 'info'); return; }
      if (a === 'check') {
        const s = (f.sub || '').trim(), ext = f.ext || EXTS[0], d = s + '.' + ext;
        if (!/^[a-z0-9]([a-z0-9-]{1,40})[a-z0-9]$/.test(s)) { st.check = { ok: false, dom: d, why: 'no es válido: usa minúsculas sin tildes ni espacios, números y guiones.' }; api.log('Nombre no válido: nada de tildes, eñes, espacios ni mayúsculas.', 'warn'); }
        else if (TAKEN.includes(s)) { st.check = { ok: false, dom: d, why: 'ya está ocupado. Prueba otro nombre.' }; flag('sub-taken'); api.log(d + ' ya lo usa otra persona. Añade algo que lo haga único, por ejemplo «-curso».', 'warn'); }
        else { st.check = { ok: true, dom: d }; f.dom = d; flag('sub-ok'); api.log(d + ' está libre.', 'ok'); }
        B.reload(); return;
      }
      if (a === 'usedomain') { st.cw = 'details'; B.reload(); return; }
      if (a === 'createacc') {
        const my = gen;
        st.acc = { dom: f.dom || SUB + '.infinityfreeapp.com', label: (f.label || 'Mi web').trim() || 'Mi web', status: 'setup' }; st.tab = 'info';
        flag('account-created'); api.log('Cuenta de hosting creada: ' + USER + ' para ' + st.acc.dom + '.', 'ok'); B.go(accUrl());
        setTimeout(() => { if (my !== gen || !host.isConnected || !st.acc) return; st.acc.status = 'active'; flag('active'); api.log('La cuenta ya está «Active». El subdominio funciona con https incluido.', 'ok'); if (B.url === accUrl()) B.reload(); }, 2600 / api.speed());
        return;
      }
      if (a === 'showpass') { st.showPass = !st.showPass; if (st.showPass) { flag('ftp-pass'); api.log('Contraseña FTP visible. No la compartas ni la dejes en capturas de pantalla.', 'warn'); } B.reload(); return; }
      if (a === 'fm') { st.fmPath = []; st.sel = null; st.fmMode = null; st.edit = null; flag('fm-open'); B.go(FMURL); return; }
      if (a === 'cpanel') { api.log('El Control Panel (VistaPanel) sirve para bases de datos MySQL, versión de PHP y dominios. Para una web estática basta el File Manager.', 'info'); return; }
    }
    function fmRow(n, dbl) {
      st.fmMode = null;
      if (n === '..') { if (dbl || true) { st.fmPath.pop(); st.sel = null; } B.reload(); return; }
      const x = at([...st.fmPath, n]); if (!x) return;
      if (dbl && x.dir) { st.fmPath.push(n); st.sel = null; if (st.fmPath.join('/') === 'htdocs') { flag('fm-htdocs'); api.log('Estás en htdocs: es la carpeta pública. Lo que haya aquí es lo que se ve en ' + dom() + '.', 'info'); } B.reload(); return; }
      if (dbl && !x.dir) { if (x.prot) { api.log('Ese archivo es del sistema: no lo edites.', 'warn'); } else if (/\.(html|txt|xml|htaccess)$|^\.htaccess$/.test(n)) { st.edit = n; st.edText = x.text || '<!-- ' + n + ' -->'; } B.reload(); return; }
      st.sel = n; if (n === 'DO NOT UPLOAD HERE') api.log('«DO NOT UPLOAD HERE» avisa de que no subas nada a la raíz: entra en htdocs.', 'warn');
      B.reload();
    }
    async function fmAct(a) {
      const cwd = at(st.fmPath);
      if (a === 'up') { st.fmPath.pop(); st.sel = null; st.fmMode = null; B.reload(); return; }
      if (a === 'cancel') { st.fmMode = null; B.reload(); return; }
      if (a === 'close') { st.edit = null; B.reload(); return; }
      if (a === 'del') { const x = cwd.kids.get(st.sel); if (x && x.prot) { api.log('«' + st.sel + '» está protegido: no se puede borrar.', 'warn'); return; } st.fmMode = 'del'; B.reload(); return; }
      if (a === 'delok') { const n = st.sel; cwd.kids.delete(n); st.sel = null; st.fmMode = null; if (n === 'index2.html') { flag('del-index2'); api.log('index2.html eliminado: era la página de bienvenida de muestra.', 'ok'); } else api.log(n + ' eliminado. Ojo: en el servidor no hay papelera.', 'info'); B.reload(); return; }
      if (a === 'ren' || a === 'new') { st.fmMode = a; B.reload(); const i = brBody.querySelector('[data-fm-in]'); if (i) i.focus(); return; }
      const val = ((brBody.querySelector('[data-fm-in]') || {}).value || '').trim();
      if (a === 'renok') {
        if (!val || /[\\/]/.test(val)) return api.log('Escribe un nombre válido.', 'warn');
        const x = cwd.kids.get(st.sel); if (!x) return;
        cwd.kids.delete(st.sel); cwd.kids.set(val, x);
        if (st.sel === 'Index.html' && val === 'index.html') { flag('renamed'); api.log('Renombrado a index.html, en minúsculas: en el servidor «Index.html» e «index.html» son archivos distintos.', 'ok'); } else api.log(st.sel + ' → ' + val, 'info');
        st.sel = val; st.fmMode = null; B.reload(); return;
      }
      if (a === 'newok') {
        if (!val || /[\\/]/.test(val)) return api.log('Escribe un nombre válido, por ejemplo .htaccess', 'warn');
        if (!cwd.kids.has(val)) cwd.kids.set(val, mkFile(0, { text: '' }));
        st.fmMode = null; st.sel = val; st.edit = val; st.edText = cwd.kids.get(val).text || '';
        if (val === '.htaccess' && !st.fmPath.length) api.log('Cuidado: estás en la raíz. Tu .htaccess debe ir dentro de htdocs.', 'warn');
        B.reload(); return;
      }
      if (a === 'save') {
        const x = cwd.kids.get(st.edit); if (!x) return;
        if (st.edit === '.htaccess' && st.edText.length > 10240) return api.log('Un .htaccess no puede pasar de 10 KB en InfinityFree.', 'warn');
        x.text = st.edText; x.size = st.edText.length;
        if (st.edit === '.htaccess' && st.fmPath.join('/') === 'htdocs' && /ErrorDocument\s+404\s+\/404\.html/i.test(st.edText)) { flag('htaccess'); api.log('.htaccess guardado en htdocs: los errores 404 mostrarán tu página 404.html.', 'ok'); } else api.log(st.edit + ' guardado.', 'ok');
        st.edit = null; B.reload(); return;
      }
      if (a === 'upf' || a === 'upd') return picker(a === 'upd');
    }
    function picker(dirs) {
      const list = dirs ? LOCAL_DIRS.map(d => [d[0], 0]) : LOCAL_FILES;
      const p = D.pop('<div class="fz-dlg pk"><div class="pk-h">' + (dirs ? 'Seleccionar carpeta' : 'Abrir') + '</div><div class="pk-path">📁 C:\\Users\\ana\\Documents\\mi-web</div><div class="pk-l">' + list.map(([n, s]) => '<label><input type="checkbox" data-pk="' + esc(n) + '"> ' + (dirs ? I.folder(16) : I.file(16)) + ' <span>' + esc(n) + '</span><small>' + (dirs ? 'Carpeta' : kb(s)) + '</small></label>').join('') + '</div><div class="fz-df"><button type="button" class="pri" data-pk-ok>' + (dirs ? 'Subir' : 'Abrir') + '</button><button type="button" data-pk-cancel>Cancelar</button></div></div>', 'center dim');
      p.onclick = e => {
        if (e.target.closest('[data-pk-cancel]')) { D.pop(null); return; }
        if (!e.target.closest('[data-pk-ok]')) return;
        const chosen = [...p.querySelectorAll('[data-pk]:checked')].map(c => c.dataset.pk);
        D.pop(null); upload(chosen, dirs);
      };
      p.onchange = e => { const c = e.target.closest('[data-pk]'); if (!c || !c.checked) return; if (c.dataset.pk === '.env') api.log('.env guarda claves privadas: no debe subirse nunca.', 'warn'); if (c.dataset.pk === 'node_modules') api.log('node_modules tiene miles de archivos: agotaría el límite de 30.000 inodos y no hace falta para la web.', 'warn'); };
    }
    async function upload(names, dirs) {
      const my = gen, cwd = at(st.fmPath), inHt = st.fmPath.join('/') === 'htdocs';
      const ok = names.filter(n => { if (n === '.env') { api.log('Se omite .env: las claves se quedan en tu equipo.', 'warn'); return false; } if (n === 'node_modules') { api.log('Se omite node_modules: no forma parte de la web publicada.', 'warn'); return false; } if (n === 'README.md') { api.log('README.md no hace falta en el servidor: se omite.', 'info'); return false; } return true; });
      if (!ok.length) return;
      if (!inHt) api.log('Estás subiendo a ' + ('/' + st.fmPath.join('/')) + ': fuera de htdocs, la web no lo verá.', 'warn');
      for (const n of ok) {
        if (my !== gen) return;
        if (dirs) { const d = LOCAL_DIRS.find(x => x[0] === n); const node = mkDir(); d[1].forEach(rel => addTree(node, rel, SIZES[rel] || 1000)); cwd.kids.set(n, node); api.log('Subiendo carpeta ' + n + ' (' + d[1].length + ' archivos)…', 'info'); }
        else { const f = LOCAL_FILES.find(x => x[0] === n); cwd.kids.set(n, mkFile(f[1])); api.log('Subido ' + n + ' (' + kb(f[1]) + ').', 'info'); }
        if (B.url === FMURL) B.reload();
        await sleep(380 / api.speed());
      }
      if (my !== gen) return;
      if (inHt && !dirs && ok.includes('index.html')) { flag('up-files'); api.log('Páginas subidas a htdocs.', 'ok'); }
      if (inHt && dirs && ok.includes('assets')) { flag('up-assets'); api.log('Carpeta assets subida con sus subcarpetas css, img y js.', 'ok'); }
    }

    /* ---------- Misiones ---------- */
    W.setup = async i => {
      gen++; st = fresh(); W.flags.clear(); D.pop(null); B.hist = [];
      D.clearIcons(); D.icon('edge', 'Microsoft Edge', I.edge.replace('width="22" height="22"', 'width="40" height="40"'), () => D.open('edge'));
      D.open('edge'); D.title('edge', 'Microsoft Edge');
      if (i === 0) { B.go('https://www.infinityfree.com/'); return; }
      st.registered = st.verified = true; st.form.email = 'ana@ejemplo.com';
      if (i === 1) { B.go(DASH + '/'); return; }
      st.acc = { dom: SUB + '.infinityfreeapp.com', label: 'Web del curso', status: 'active' };
      if (i === 4) {
        const h = at(['htdocs']);
        h.kids.set('Index.html', mkFile(6120)); h.kids.set('404.html', mkFile(1740)); h.kids.set('robots.txt', mkFile(68)); h.kids.set('sitemap.xml', mkFile(610));
        const as = mkDir(); LOCAL_DIRS[0][1].forEach(rel => addTree(as, rel, SIZES[rel])); h.kids.set('assets', as);
      }
      B.go(accUrl());
    };
    W.setPause = info => { const w = host.querySelector('.dk'); let b = w && w.querySelector('.sim-pause'); if (!info) { if (b) b.remove(); return; } if (!b && w) { w.insertAdjacentHTML('beforeend', '<div class="sim-pause"><span>⏸ Demostración en pausa: ahora controlas tú. Haz los pasos de la lista o deja que siga.</span><button type="button" data-sp="go">Continuar demostración</button></div>'); w.querySelector('[data-sp]').addEventListener('click', () => api.resume()); } };
    st = fresh();
    return W;
  };
})();

/* ======================================================================
   Canva (sitio web) y Visual Studio Code (simulaciones educativas)
   Nada se conecta a ningun servicio: es una maqueta para practicar.
   ====================================================================== */
(function () {
  const S = window.SIMS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function base(host, api) {
    const W = { flags: new Set() };
    host.classList.add('sim');
    W.flag = f => { if (!W.flags.has(f)) { W.flags.add(f); api.flag(f); } };
    W.has = f => W.flags.has(f);
    W.setPause = info => {
      W.paused = !!info;
      const w = host.querySelector('.xs'); let b = w && w.querySelector('.sim-pause');
      if (!info) { if (b) b.remove(); return; }
      if (!b && w) { w.insertAdjacentHTML('beforeend', '<div class="sim-pause"><span>⏸ Demostración en pausa: ahora controlas tú. Haz los pasos de la lista o deja que siga.</span><button type="button" data-sp="go">Continuar demostración</button></div>'); w.querySelector('[data-sp]').addEventListener('click', () => api.resume()); }
    };
    host.addEventListener('pointerdown', e => { if (e.isTrusted) api.user(); }, true);
    host.addEventListener('keydown', e => { if (e.isTrusted) api.user(); }, true);
    return W;
  }
  const qr = seed => {
    let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const N = 21, cell = 6; let out = '<svg viewBox="0 0 ' + N * cell + ' ' + N * cell + '" width="126" height="126" role="img" aria-label="Código QR de ejemplo"><rect width="100%" height="100%" fill="#fff"/>';
    const fin = (x, y) => '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + 7 * cell + '" height="' + 7 * cell + '" fill="#111"/><rect x="' + (x + 1) * cell + '" y="' + (y + 1) * cell + '" width="' + 5 * cell + '" height="' + 5 * cell + '" fill="#fff"/><rect x="' + (x + 2) * cell + '" y="' + (y + 2) * cell + '" width="' + 3 * cell + '" height="' + 3 * cell + '" fill="#111"/>';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      h = (h * 1103515245 + 12345) >>> 0; if ((h >> 16) & 1) out += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '" fill="#111"/>';
    }
    return out + fin(0, 0) + fin(14, 0) + fin(0, 14) + '</svg>';
  };

  /* ---------------------------------------------------------------- Canva */
  const PAL = [['Violeta', '#6d28d9', '#f5f0ff', '#1b1030'], ['Verde mar', '#0f766e', '#ecfdf5', '#042f2e'], ['Naranja', '#c2410c', '#fff7ed', '#431407']];
  const TPL = {
    portfolio: { name: 'Portafolio creativo', title: 'Hola, soy Ana', sub: 'Diseño gráfico y marca personal', sec: ['Portada', 'Sobre mí', 'Proyectos', 'Contacto'] },
    restaurant: { name: 'Restaurante de barrio', title: 'La Mesa de Ana', sub: 'Cocina casera en Valladolid', sec: ['Portada', 'Carta', 'Reservas'] },
    shop: { name: 'Tienda de flores', title: 'Flores del Pilar', sub: 'Ramos hechos a mano', sec: ['Portada', 'Catálogo', 'Contacto'] }
  };
  const BODY = {
    'Sobre mí': ['Sobre mí', 'Diseñadora gráfica. Cuento historias con color, tipografía y mucho café.'],
    'Proyectos': ['Proyectos', '<span class="cv-i">Marca</span><span class="cv-i">Cartel</span><span class="cv-i">Web</span>'],
    'Contacto': ['Contacto', 'Escríbeme: hola@ejemplo.com'],
    'Carta': ['Carta', '<span class="cv-i">Entrantes</span><span class="cv-i">Platos</span><span class="cv-i">Postres</span>'],
    'Reservas': ['Reservas', 'Reserva tu mesa por teléfono o por WhatsApp.'],
    'Catálogo': ['Catálogo', '<span class="cv-i">Rosas</span><span class="cv-i">Tulipanes</span><span class="cv-i">Plantas</span>'],
    'Galería': ['Galería', '<span class="cv-i">Foto 1</span><span class="cv-i">Foto 2</span><span class="cv-i">Foto 3</span>']
  };
  S.canva = function (host, api) {
    const W = base(host, api);
    let st;
    const fresh = () => ({ view: 'home', menu: false, tpl: null, title: '', sub: '', pal: 0, sec: [], sub2: '', dl: false, fmt: '', copied: false, domain: '' });
    const root = () => host.querySelector('.xs');
    const valid = s => /^[a-z0-9][a-z0-9-]{2,}$/.test(s);
    const page = () => {
      const p = PAL[st.pal];
      return '<div class="cv-page" style="--ac:' + p[1] + ';--bg:' + p[2] + ';--ink:' + p[3] + '">' + st.sec.map((n, i) => {
        if (n === 'Portada') return '<section class="cv-sec cv-hero"><input data-cv="el-title" aria-label="Título de la portada (haz clic y escribe)" value="' + esc(st.title) + '"><p>' + esc(st.sub) + '</p><span class="cv-btn">Ver más</span></section>';
        const b = BODY[n] || [n, ''];
        return '<section class="cv-sec"><h4>' + esc(b[0]) + '</h4><p>' + b[1] + '</p></section>';
      }).join('') + (st.live ? '' : '') + '</div>';
    };
    const draw = () => {
      let h = '';
      if (st.view === 'home') {
        h = '<div class="cv-home"><div class="cv-top"><b class="cv-logo">Canva</b><span class="cv-pill">Simulación educativa</span></div><div class="cv-hb"><h3>¿Qué vas a diseñar hoy?</h3><div class="cv-menuw"><button type="button" class="cv-pri" data-cv="create" aria-expanded="' + st.menu + '">Crear un diseño ▾</button>' +
          (st.menu ? '<ul class="cv-menu"><li><button type="button" data-cv="type-pres">Presentación</button></li><li><button type="button" data-cv="type-doc">Documento</button></li><li><button type="button" data-cv="type-web">Sitio web</button></li><li><button type="button" data-cv="type-ig">Publicación de Instagram</button></li></ul>' : '') + '</div><p class="cv-hint">Para construir una página elige <b>Sitio web</b>.</p></div></div>';
      } else if (st.view === 'tpls') {
        h = '<div class="cv-home"><div class="cv-top"><b class="cv-logo">Canva</b><span class="cv-pill">Sitio web · Plantillas</span></div><div class="cv-hb"><h3>Elige una plantilla de sitio web</h3><div class="cv-tpls">' + Object.entries(TPL).map(([k, t], i) => '<button type="button" class="cv-tpl" data-cv="tpl-' + k + '"><span class="cv-th t' + i + '"><i></i><i></i><i></i></span><b>' + esc(t.name) + '</b><small>' + t.sec.length + ' secciones</small></button>').join('') + '</div></div></div>';
      } else {
        const p = PAL[st.pal];
        h = '<div class="cv-ed"><div class="cv-top"><button type="button" class="cv-ghost" data-cv="home">← Inicio</button><b class="cv-name">' + esc(TPL[st.tpl].name) + '</b><span class="cv-sp"></span><button type="button" class="cv-ghost" data-cv="dl" aria-expanded="' + st.dl + '">Descargar</button><button type="button" class="cv-pri" data-cv="publish">Publicar sitio web</button></div>' +
          '<div class="cv-body"><aside class="cv-side"><div class="cv-h">Paletas de color</div><div class="cv-pals">' + PAL.map((q, i) => '<button type="button" class="cv-pal' + (i === st.pal ? ' on' : '') + '" data-cv="pal-' + i + '" aria-label="Paleta ' + q[0] + '" aria-pressed="' + (i === st.pal) + '"><i style="background:' + q[1] + '"></i><i style="background:' + q[2] + '"></i><i style="background:' + q[3] + '"></i></button>').join('') + '</div>' +
          '<div class="cv-h">Añadir sección</div><div class="cv-add"><button type="button" data-cv="add-contact">+ Contacto</button><button type="button" data-cv="add-gallery">+ Galería</button></div>' +
          '<p class="cv-cnt">Secciones: <b>' + st.sec.length + '</b> de 10 (límite del plan gratuito)</p>' +
          (st.copied ? '<div class="cv-hex"><b>Colores copiados</b><code>' + p[1] + ' ' + p[2] + ' ' + p[3] + '</code></div>' : '<button type="button" class="cv-ghost cv-cp" data-cv="copy-pal">Copiar colores (HEX)</button>') + '</aside>' +
          '<div class="cv-canvas">' + page() + '</div></div>' +
          (st.dl ? '<div class="cv-pop" role="dialog" aria-label="Descargar"><b>Descargar diseño</b><div class="cv-fm">' + ['PNG', 'JPG', 'SVG', 'PDF'].map(f => '<button type="button" data-cv="fmt-' + f.toLowerCase() + '"' + (st.fmt === f ? ' class="on"' : '') + '>' + f + '</button>').join('') + '</div>' + (st.fmt ? '<p class="cv-ok">✔ ' + (st.fmt === 'PNG' ? 'portada.png' : 'portada.' + st.fmt.toLowerCase()) + ' descargado en tu carpeta Descargas.</p>' : '<p class="cv-hint">Elige el formato: PNG para fotos y capturas.</p>') + '</div>' : '') +
          (st.view === 'publish' ? '<div class="cv-modal"><div class="cv-dlg" role="dialog" aria-label="Publicar sitio web"><h4>Publicar sitio web</h4><label>Dirección gratuita <span class="cv-dom"><input data-cv="sub" aria-label="Nombre de tu dirección" value="' + esc(st.domain) + '" placeholder="ana-portafolio" spellcheck="false" autocomplete="off"><span>.my.canva.site</span></span></label><p class="cv-hint">Solo minúsculas, números y guiones; mínimo 3 caracteres.</p><ul class="cv-pl"><li>Plan gratuito: dominio my.canva.site</li><li>Máximo 10 secciones por página</li><li>Aparece «Designed with Canva» en el pie</li><li>Dominio propio: requiere un plan de pago</li></ul><div class="cv-act"><button type="button" class="cv-ghost" data-cv="cancel">Cancelar</button><button type="button" class="cv-pri" data-cv="go"' + (valid(st.domain) ? '' : ' disabled') + '>Publicar</button></div></div></div>' : '') +
          (st.view === 'live' ? '<div class="cv-modal"><div class="cv-dlg" role="dialog" aria-label="Sitio publicado"><h4>🎉 ¡Tu sitio ya está en línea!</h4><div class="cv-lv"><div>' + qr(st.domain) + '<small>QR de ejemplo</small></div><div><code>https://' + esc(st.domain) + '.my.canva.site</code><p class="cv-hint">Comparte el enlace o el QR. Cada cambio nuevo se publica con «Actualizar».</p></div></div><div class="cv-act"><button type="button" class="cv-ghost" data-cv="close">Seguir editando</button></div></div></div>' : '') + '</div>';
      }
      root().innerHTML = h;
      const t = root().querySelector('[data-cv=el-title]');
      if (t) t.addEventListener('input', () => { st.title = t.value; if (t.value.length >= 6 && t.value !== TPL[st.tpl].title) W.flag('cv-text'); });
      const s = root().querySelector('[data-cv=sub]');
      if (s) { s.addEventListener('input', () => { st.domain = s.value.trim().toLowerCase(); const g = root().querySelector('[data-cv=go]'); if (g) g.disabled = !valid(st.domain); if (valid(st.domain)) W.flag('cv-domain'); }); }
      if (W.paused) W.setPause(true);
    };
    const open = k => { st.tpl = k; st.title = TPL[k].title; st.sub = TPL[k].sub; st.sec = TPL[k].sec.slice(); st.view = 'editor'; };
    host.innerHTML = '<div class="xs cvs"></div>';
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-cv]'); if (!b) { if (st && st.menu && !e.target.closest('.cv-menu')) { st.menu = false; draw(); } return; }
      const k = b.dataset.cv; if (b.disabled) return;
      if (k === 'create') { st.menu = !st.menu; W.flag('cv-create'); draw(); return; }
      if (k === 'type-web') { st.menu = false; st.view = 'tpls'; W.flag('cv-web'); draw(); return; }
      if (k.startsWith('type-')) { st.menu = false; draw(); api.log('Para construir una página elige «Sitio web»: las demás opciones sirven para otros diseños.', 'info'); return; }
      if (k.startsWith('tpl-')) { open(k.slice(4)); W.flag('cv-tpl'); api.log('Plantilla «' + TPL[st.tpl].name + '» abierta: cada bloque es una sección de la página.', 'ok'); draw(); return; }
      if (k === 'home') { st.view = 'home'; draw(); return; }
      if (k.startsWith('pal-')) { st.pal = +k.slice(4); W.flag('cv-color'); api.log('Paleta «' + PAL[st.pal][0] + '» aplicada a toda la página a la vez.', 'info'); draw(); return; }
      if (k === 'add-contact' || k === 'add-gallery') { const n = k === 'add-contact' ? 'Contacto' : 'Galería'; if (st.sec.length >= 10) { api.log('El plan gratuito permite 10 secciones por página como máximo.', 'warn'); return; } st.sec.push(n); W.flag('cv-section'); api.log('Sección «' + n + '» añadida al final de la página (' + st.sec.length + ' de 10).', 'ok'); draw(); return; }
      if (k === 'dl') { st.dl = !st.dl; st.fmt = ''; if (st.dl) W.flag('cv-dl'); draw(); return; }
      if (k.startsWith('fmt-')) { st.fmt = k.slice(4).toUpperCase(); if (st.fmt === 'PNG') W.flag('cv-png'); api.log('Descarga ' + st.fmt + ': ' + (st.fmt === 'SVG' ? 'ideal para logos y dibujos vectoriales.' : st.fmt === 'PDF' ? 'sirve para imprimir o enviar, no para la web.' : st.fmt === 'JPG' ? 'pesa menos que PNG pero no admite transparencia.' : 'sirve para fotos y capturas.'), 'info'); draw(); return; }
      if (k === 'copy-pal') { st.copied = true; W.flag('cv-copy'); api.log('Colores HEX copiados: pégalos en tu prompt o en tus variables CSS.', 'ok'); draw(); return; }
      if (k === 'publish') { st.view = 'publish'; st.dl = false; W.flag('cv-pub'); draw(); const s = root().querySelector('[data-cv=sub]'); if (s) s.focus(); return; }
      if (k === 'cancel' || k === 'close') { st.view = 'editor'; draw(); return; }
      if (k === 'go') { if (!valid(st.domain)) return; st.view = 'live'; W.flag('cv-live'); api.log('Publicado en https://' + st.domain + '.my.canva.site (dirección gratuita, con el pie de Canva).', 'ok'); draw(); }
    });
    W.setup = async i => {
      W.flags.clear(); st = fresh();
      if (i >= 1) { open('portfolio'); }
      if (i >= 2) { st.title = 'Portafolio de Ana Ruiz'; st.pal = 1; }
      draw();
    };
    st = fresh();
    return W;
  };

  /* -------------------------------------------------------- Visual Studio Code */
  const MESSY = '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Mi web</title><link rel="stylesheet" href="styles.css"></head><body><h1>Mesa Creativa</h1><p>Paginas web con IA</p></body></html>';
  const NEAT = '<!DOCTYPE html>\n<html lang="es">\n\n<head>\n  <meta charset="UTF-8">\n  <title>Mi web</title>\n  <link rel="stylesheet" href="styles.css">\n</head>\n\n<body>\n  <h1>Mesa Creativa</h1>\n  <p>Paginas web con IA</p>\n</body>\n\n</html>';
  const EMMET = '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Document</title>\n</head>\n<body>\n  \n</body>\n</html>';
  const CSS = ':root {\n  --color-principal: #1f4bff;\n  --color-fondo: #ffffff;\n}\n\nbody {\n  color: #0b1020;\n  background: var(--color-fondo);\n}\n\nh1 {\n  color: var(--color-principal);\n}\n';
  S.vscode = function (host, api) {
    const W = base(host, api);
    let st;
    const fresh = () => ({ folder: false, dlg: false, trust: null, file: 'index.html', files: { 'index.html': '', 'styles.css': CSS, 'main.js': '// JavaScript de la web\n', 'README.md': '# Mi web\n' }, view: 'explorer', pal: false, palq: '', term: false, tl: [], live: false, liveExt: false, installing: false, gl: false, search: '', msg: '', committed: false, formatted: false });
    const root = () => host.querySelector('.xs');
    const ed = () => root().querySelector('[data-vs=editor]');
    const cmds = [['Dar formato al documento', 'format', 'Mayús+Alt+F'], ['Alternar terminal integrada', 'term', 'Ctrl+`'], ['Abrir configuración', 'cfg', 'Ctrl+,'], ['Git: Confirmar todo', 'commit', '']];
    const preview = () => { const m = /<h1[^>]*>([^<]*)<\/h1>/i.exec(st.files['index.html']); return m ? m[1] : null; };
    const changed = () => (st.committed ? [] : [['index.html', 'M'], ['styles.css', 'M']]);
    const searchRes = () => {
      const q = st.search.toLowerCase(), res = q.length >= 3 ? Object.entries(st.files).flatMap(([f, t]) => t.split('\n').map((l, n) => [f, n + 1, l]).filter(r => r[2].toLowerCase().includes(q))) : [];
      return q.length >= 3 ? '<p class="vs-m">' + res.length + ' resultados en ' + new Set(res.map(r => r[0])).size + ' archivos</p>' + res.map(r => '<div class="vs-r"><b>' + r[0] + '</b> <span>' + r[1] + ': ' + esc(r[2].trim()) + '</span></div>').join('') : '<p class="vs-m">Escribe al menos 3 letras. Atajo: Ctrl+Mayús+F</p>';
    };
    const sideHtml = () => {
      if (!st.folder) return '<div class="vs-side"><div class="vs-h">EXPLORADOR</div><p class="vs-m">No has abierto ninguna carpeta todavía.</p><button type="button" class="vs-pri" data-vs="open-folder">Abrir carpeta</button></div>';
      if (st.view === 'explorer') return '<div class="vs-side"><div class="vs-h">EXPLORADOR</div><div class="vs-tree"><b>⌄ MI-WEB</b>' + Object.keys(st.files).map(f => '<button type="button" class="vs-f' + (f === st.file ? ' on' : '') + '" data-vs="f-' + f + '">' + (/\.html$/.test(f) ? '🌐 ' : /\.css$/.test(f) ? '🎨 ' : /\.js$/.test(f) ? '⚙ ' : '📄 ') + f + '</button>').join('') + '</div></div>';
      if (st.view === 'search') return '<div class="vs-side"><div class="vs-h">BUSCAR</div><input class="vs-in" data-vs="search-in" aria-label="Buscar en todos los archivos" placeholder="Buscar" value="' + esc(st.search) + '" spellcheck="false" autocomplete="off"><div class="vs-res" aria-live="polite">' + searchRes() + '</div></div>';
      if (st.view === 'scm') return '<div class="vs-side"><div class="vs-h">CONTROL DE CÓDIGO FUENTE</div><input class="vs-in" data-vs="msg-in" aria-label="Mensaje del commit" placeholder="Mensaje (Ctrl+Intro para confirmar)" value="' + esc(st.msg) + '" spellcheck="false" autocomplete="off"><button type="button" class="vs-pri" data-vs="commit"' + (st.msg.trim().length < 5 || st.committed ? ' disabled' : '') + '>✓ Confirmar</button><div class="vs-res"><p class="vs-m">Cambios (' + changed().length + ')</p>' + changed().map(c => '<div class="vs-r"><b>' + c[0] + '</b> <span class="vs-mod">' + c[1] + '</span></div>').join('') + (st.committed ? '<p class="vs-ok">✔ Commit creado en la rama main. Para enviarlo a GitHub: git push.</p>' : '') + '</div></div>';
      return '<div class="vs-side"><div class="vs-h">EXTENSIONES</div><div class="vs-res"><div class="vs-ex"><b>Live Server</b><span>Ritwick Dey · servidor local con recarga automática</span><button type="button" data-vs="install-live"' + (st.liveExt || st.installing ? ' disabled' : '') + '>' + (st.liveExt ? '✔ Instalada' : st.installing ? 'Instalando…' : 'Instalar') + '</button></div><div class="vs-ex"><b>Prettier</b><span>Da formato al código con un clic</span><button type="button" disabled>Instalar</button></div><p class="vs-m">Instala solo extensiones con muchas descargas y editor verificado.</p></div></div>';
    };
    const draw = () => {
      const keepSel = ed() ? [ed().selectionStart, ed().selectionEnd] : null; void keepSel;
      const nm = st.folder ? st.file : 'Bienvenido';
      root().innerHTML = '<div class="vs-tb"><span class="vs-dots"><i></i><i></i><i></i></span><button type="button" class="vs-cc" data-vs="palette-open">🔍 mi-web — Ctrl+Mayús+P</button><span class="vs-ttl">' + esc(nm) + ' — Visual Studio Code</span></div>' +
        '<div class="vs-main"><nav class="vs-act" aria-label="Barra de actividad"><button type="button" data-vs="act-explorer"' + (st.view === 'explorer' ? ' class="on"' : '') + ' aria-label="Explorador" title="Explorador">🗂</button><button type="button" data-vs="act-search"' + (st.view === 'search' ? ' class="on"' : '') + ' aria-label="Buscar" title="Buscar">🔎</button><button type="button" data-vs="act-scm"' + (st.view === 'scm' ? ' class="on"' : '') + ' aria-label="Control de código fuente" title="Control de código fuente">⎇</button><button type="button" data-vs="act-ext"' + (st.view === 'ext' ? ' class="on"' : '') + ' aria-label="Extensiones" title="Extensiones">🧩</button></nav>' +
        sideHtml() +
        '<div class="vs-ed">' + (st.folder && st.trust === false ? '<div class="vs-rm">Modo restringido: VS Code no ejecuta nada de esta carpeta. <button type="button" data-vs="trust-yes">Confiar en esta carpeta</button></div>' : '') +
        (st.folder ? '<div class="vs-tab">' + esc(st.file) + '</div><textarea class="vs-code" data-vs="editor" aria-label="Editor de ' + esc(st.file) + '" spellcheck="false" wrap="off"></textarea>' : '<div class="vs-wel"><h3>Visual Studio Code</h3><p>Abre una carpeta para empezar a trabajar.</p></div>') +
        (st.term ? '<div class="vs-term"><div class="vs-th">TERMINAL <span>PowerShell · mi-web</span></div><pre class="vs-tl">' + esc(st.tl.join('\n')) + '</pre><label class="vs-tp"><span>PS C:\\Users\\ana\\Documents\\mi-web&gt;</span><input data-vs="term-in" aria-label="Terminal integrada" spellcheck="false" autocomplete="off"></label></div>' : '') + '</div>' +
        (st.live ? '<div class="vs-pv"><div class="vs-pb">127.0.0.1:5500/index.html</div><div class="vs-pg">' + (preview() ? '<h1>' + esc(preview()) + '</h1><p>Esta vista se actualiza sola al guardar.</p>' : '<p>Página en blanco: escribe algo en el editor.</p>') + '</div></div>' : '') + '</div>' +
        '<div class="vs-sb"><span>⎇ main</span><button type="button" data-vs="term-toggle" aria-pressed="' + st.term + '">▣ Terminal</button><span class="vs-sp"></span>' + (st.liveExt ? '<button type="button" data-vs="golive">' + (st.live ? '⏹ Port: 5500' : '📡 Go Live') + '</button>' : '') + '<span>UTF-8</span><span>' + (st.file.split('.').pop().toUpperCase()) + '</span></div>' +
        (st.dlg ? '<div class="vs-modal"><div class="vs-dlg" role="dialog" aria-label="Abrir carpeta"><h4>Abrir carpeta</h4><button type="button" data-vs="pick-web">📁 Documentos\\mi-web</button><button type="button" data-vs="pick-dl">📁 Descargas\\archivos-desconocidos</button></div></div>' : '') +
        (st.folder && st.trust === null ? '<div class="vs-modal"><div class="vs-dlg" role="dialog" aria-label="Confianza en la carpeta"><h4>¿Confías en los autores de los archivos de esta carpeta?</h4><p>VS Code puede ejecutar código de esta carpeta (tareas, extensiones). Confía solo en carpetas que conoces.</p><button type="button" class="vs-pri" data-vs="trust-yes">Sí, confío en los autores</button><button type="button" data-vs="trust-no">No, no confío</button></div></div>' : '') +
        (st.pal ? '<div class="vs-pal" role="dialog" aria-label="Paleta de comandos"><input data-vs="pal-in" aria-label="Escribe un comando" placeholder="&gt; Escribe un comando" value="' + esc(st.palq) + '" spellcheck="false" autocomplete="off"><ul>' + cmds.filter(c => c[0].toLowerCase().includes(st.palq.toLowerCase().replace(/^>\s*/, ''))).map(c => '<li><button type="button" data-vs="cmd-' + c[1] + '"><span>' + c[0] + '</span><kbd>' + c[2] + '</kbd></button></li>').join('') + '</ul></div>' : '');
      const e = ed(); if (e) { e.value = st.files[st.file] || ''; }
      if (W.paused) W.setPause(true);
      const pi = root().querySelector('[data-vs=pal-in]'); if (pi) { pi.addEventListener('input', () => { st.palq = pi.value; const ul = root().querySelector('.vs-pal ul'); ul.innerHTML = cmds.filter(c => c[0].toLowerCase().includes(st.palq.toLowerCase().replace(/^>\s*/, ''))).map(c => '<li><button type="button" data-vs="cmd-' + c[1] + '"><span>' + c[0] + '</span><kbd>' + c[2] + '</kbd></button></li>').join(''); }); }
      const si = root().querySelector('[data-vs=search-in]'); if (si) si.addEventListener('input', () => { st.search = si.value; root().querySelector('.vs-res').innerHTML = searchRes(); if (st.search.length >= 3) W.flag('vs-search'); });
      const mi = root().querySelector('[data-vs=msg-in]'); if (mi) mi.addEventListener('input', () => { st.msg = mi.value; const b = root().querySelector('[data-vs=commit]'); if (b) b.disabled = st.msg.trim().length < 5 || st.committed; if (st.msg.trim().length >= 5) W.flag('vs-msg'); });
      const ti = root().querySelector('[data-vs=term-in]'); if (ti) ti.addEventListener('keydown', ev => { if (ev.key !== 'Enter') return; const c = ti.value.trim(); ti.value = ''; run(c); });
      if (e) {
        e.addEventListener('input', () => { st.files[st.file] = e.value; if (st.file === 'index.html' && st.live) { const g = root().querySelector('.vs-pg'); const p = preview(); if (g) g.innerHTML = p ? '<h1>' + esc(p) + '</h1><p>Esta vista se actualiza sola al guardar.</p>' : '<p>Página en blanco: escribe algo en el editor.</p>'; } });
        e.addEventListener('keydown', ev => { if (ev.key === 'Tab' && st.file === 'index.html' && /^(!|html:5)$/.test(e.value.trim())) { ev.preventDefault(); e.value = st.files[st.file] = EMMET; W.flag('vs-emmet'); api.log('Emmet: «!» + Tab escribe el esqueleto HTML completo. Cambia lang="en" por lang="es".', 'ok'); } });
      }
    };
    const run = c => {
      st.tl.push('PS C:\\Users\\ana\\Documents\\mi-web> ' + c);
      if (c === 'git status') { st.tl.push('On branch main', 'Changes not staged for commit:', '        modified:   index.html', '        modified:   styles.css'); W.flag('vs-git'); api.log('La terminal integrada ya está en la carpeta del proyecto: no hace falta hacer cd.', 'ok'); }
      else if (c === '') { /* nada */ } else if (c === 'ls' || c === 'dir') st.tl.push('index.html  styles.css  main.js  README.md');
      else { st.tl.push('El comando "' + c + '" no esta en este ejemplo. Prueba: git status'); }
      draw(); const t = root().querySelector('[data-vs=term-in]'); if (t) t.focus();
      const p = root().querySelector('.vs-tl'); if (p) p.scrollTop = p.scrollHeight;
    };
    const doCmd = k => {
      st.pal = false; st.palq = '';
      if (k === 'format') { if (st.file === 'index.html') { st.files['index.html'] = NEAT; st.formatted = true; W.flag('vs-format'); api.log('Formato aplicado: sangría y saltos de línea ordenados, sin cambiar lo que hace la página.', 'ok'); } else api.log('Abre index.html para dar formato a ese archivo.', 'warn'); }
      if (k === 'term') { st.term = !st.term; if (st.term) W.flag('vs-term'); }
      if (k === 'commit') { st.view = 'scm'; }
      draw();
    };
    host.innerHTML = '<div class="xs vss"></div>';
    host.addEventListener('keydown', e => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'P' || e.key === 'p')) { e.preventDefault(); st.pal = true; W.flag('vs-pal'); draw(); const p = root().querySelector('[data-vs=pal-in]'); if (p) p.focus(); }
      else if (e.key === 'Escape' && st.pal) { st.pal = false; draw(); }
      else if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.vs === 'msg-in' && e.ctrlKey) { const b = root().querySelector('[data-vs=commit]'); if (b && !b.disabled) b.click(); }
    });
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-vs]'); if (!b || b.disabled) return; const k = b.dataset.vs;
      if (k === 'open-folder') { st.dlg = true; draw(); return; }
      if (k === 'pick-web') { st.dlg = false; st.folder = true; W.flag('vs-open'); api.log('Carpeta mi-web abierta: aparece en el Explorador y es la raíz del proyecto.', 'ok'); draw(); return; }
      if (k === 'pick-dl') { st.dlg = false; api.log('Esa carpeta no es tu proyecto. Abre siempre la carpeta que contiene tu index.html.', 'warn'); draw(); return; }
      if (k === 'trust-yes') { st.trust = true; W.flag('vs-trust'); api.log('Confías en la carpeta: VS Code activa todas sus funciones. Hazlo solo con código tuyo o de fuentes de confianza.', 'ok'); draw(); return; }
      if (k === 'trust-no') { st.trust = false; api.log('Modo restringido: puedes leer los archivos, pero no se ejecuta nada. Es la opción segura con código desconocido.', 'info'); draw(); return; }
      if (k.startsWith('f-')) { st.file = k.slice(2); if (st.file === 'index.html') W.flag('vs-file'); draw(); return; }
      if (k === 'act-explorer') { st.view = 'explorer'; draw(); return; }
      if (k === 'act-search') { st.view = 'search'; draw(); return; }
      if (k === 'act-scm') { st.view = 'scm'; W.flag('vs-scm'); draw(); return; }
      if (k === 'act-ext') { st.view = 'ext'; W.flag('vs-ext'); draw(); return; }
      if (k === 'install-live') { st.installing = true; draw(); setTimeout(() => { if (!host.isConnected) return; st.installing = false; st.liveExt = true; W.flag('vs-liveext'); api.log('Live Server instalado: aparece «Go Live» en la barra de estado.', 'ok'); draw(); }, 900 / api.speed()); return; }
      if (k === 'golive') { st.live = !st.live; if (st.live) { W.flag('vs-golive'); api.log('Live Server abre 127.0.0.1:5500: tu página en el navegador, que se recarga al guardar.', 'ok'); } draw(); return; }
      if (k === 'palette-open') { st.pal = true; W.flag('vs-pal'); draw(); const p = root().querySelector('[data-vs=pal-in]'); if (p) p.focus(); return; }
      if (k.startsWith('cmd-')) { doCmd(k.slice(4)); return; }
      if (k === 'term-toggle') { st.term = !st.term; if (st.term) W.flag('vs-term'); draw(); const t = root().querySelector('[data-vs=term-in]'); if (t) t.focus(); return; }
      if (k === 'commit') { st.committed = true; W.flag('vs-commit'); api.log('Commit «' + st.msg.trim() + '» creado en local. Falta git push para subirlo a GitHub.', 'ok'); draw(); }
    });
    W.setup = async i => {
      W.flags.clear(); st = fresh();
      if (i >= 1) { st.folder = true; st.trust = true; }
      if (i === 1) { st.files['index.html'] = ''; }
      if (i >= 2) { st.files['index.html'] = i === 2 ? MESSY : NEAT; st.liveExt = true; }
      draw();
    };
    st = fresh();
    return W;
  };
})();
