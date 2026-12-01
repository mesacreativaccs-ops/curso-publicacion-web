/* Glosario interactivo: buscador, áreas, A-Z, tarjetas, repaso y test */
window.renderGlosario = function (box, ctx) {
  const G = window.GLOSARIO, esc = ctx.esc, reduce = ctx.reduce;
  const CAT = Object.fromEntries(G.cats.map(([id, l, c]) => [id, { l, c }]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const T = G.terms.map((x, i) => Object.assign({ i, key: norm(x.t) }, x)).sort((a, b) => a.key.replace(/^[^a-z0-9]+/, '').localeCompare(b.key.replace(/^[^a-z0-9]+/, ''), 'es'));
  const letter = x => { const c = norm(x.t).replace(/^[^a-z0-9]+/, '')[0] || '#'; return /[0-9]/.test(c) ? '#' : c.toUpperCase(); };
  const modFor = m => { if (!m) return null; if (m === 'final') return ctx.final; return ctx.mods.find(x => x.title.includes(m)) || null; };
  const st = { q: '', cat: '', doc: false, mode: 'list', fc: [], fi: 0, flip: false, known: new Set(), test: null };

  const filtered = () => {
    const q = norm(st.q.trim());
    return T.filter(x => (!st.cat || x.c === st.cat) && (!st.doc || x.doc) && (!q || norm(x.t + ' ' + (x.a || '') + ' ' + x.d + ' ' + (x.e || '')).includes(q)));
  };
  const hl = s => { const q = st.q.trim(); if (!q) return esc(s); const n = norm(s), nq = norm(q); let out = '', i = 0, j; while ((j = n.indexOf(nq, i)) >= 0) { out += esc(s.slice(i, j)) + '<mark>' + esc(s.slice(j, j + nq.length)) + '</mark>'; i = j + nq.length; } return out + esc(s.slice(i)); };
  const tag = x => '<span class="g-tag" style="--c:' + CAT[x.c].c + '">' + esc(CAT[x.c].l) + '</span>';

  box.innerHTML =
    '<section class="band top hero-b"><div class="wrap"><div class="mtop"><span class="chip-b">' + T.length + ' términos</span><span class="chip-b">' + G.cats.length + ' áreas</span><span class="chip-b">' + T.filter(x => x.doc).length + ' del glosario oficial MF0952_2</span></div>' +
    '<h1>Glosario de términos</h1><p class="lead">Todo el vocabulario del curso en un solo sitio: el glosario oficial del módulo MF0952_2 completado con los términos de la terminal, Git, Claude Code, Lighthouse, WampServer y FileZilla. Busca, filtra, repasa con tarjetas y ponte a prueba.</p></div></section>' +
    '<section class="band"><div class="wrap">' +
    '<div class="g-bar"><label class="g-search"><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 10l4 4" stroke="currentColor" stroke-width="1.6"/></svg><input id="g-q" type="search" placeholder="Busca un término o una palabra de la definición (atajo: /)" aria-label="Buscar en el glosario" autocomplete="off"></label>' +
    '<div class="g-modes" role="tablist" aria-label="Modo"><button type="button" data-mode="list" aria-pressed="true">Tarjetas</button><button type="button" data-mode="fc" aria-pressed="false">Repaso</button><button type="button" data-mode="test" aria-pressed="false">Ponte a prueba</button></div></div>' +
    '<div class="g-cats" id="g-cats"></div>' +
    '<div class="g-row"><label class="g-doc"><input type="checkbox" id="g-doc"> Solo el glosario oficial MF0952_2</label><span id="g-count" aria-live="polite"></span></div>' +
    '<nav class="g-az" id="g-az" aria-label="Índice alfabético"></nav>' +
    '<div id="g-main"></div></div></section>';
  const $ = id => box.querySelector('#' + id);

  function cats() {
    const base = T.filter(x => !st.doc || x.doc);
    $('g-cats').innerHTML = '<button type="button" data-cat="" aria-pressed="' + !st.cat + '">Todas <b>' + base.length + '</b></button>' +
      G.cats.map(([id, l, c]) => { const n = base.filter(x => x.c === id).length; return n ? '<button type="button" data-cat="' + id + '" style="--c:' + c + '" aria-pressed="' + (st.cat === id) + '"><i></i>' + esc(l) + ' <b>' + n + '</b></button>' : ''; }).join('');
  }
  function az(list) {
    const have = new Set(list.map(letter));
    $('g-az').hidden = st.mode !== 'list';
    $('g-az').innerHTML = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').map(l => have.has(l) ? '<a href="#g-l-' + l + '" data-l="' + l + '">' + l + '</a>' : '<span>' + l + '</span>').join('');
  }
  function listView(list) {
    if (!list.length) return '<p class="g-empty">Ningún término coincide con «' + esc(st.q) + '». Prueba con otra palabra o quita los filtros.</p>';
    let html = '', cur = '';
    list.forEach((x, k) => {
      const L = letter(x);
      if (L !== cur) { if (cur) html += '</div>'; cur = L; html += '<h2 class="g-letter" id="g-l-' + L + '">' + L + '</h2><div class="g-grid">'; }
      const mod = modFor(x.m);
      html += '<article class="g-card" style="--c:' + CAT[x.c].c + ';animation-delay:' + (reduce ? 0 : Math.min(k, 24) * 22) + 'ms" data-i="' + x.i + '">' +
        '<header><h3>' + hl(x.t) + '</h3>' + (x.a ? '<span class="g-alias">' + hl(x.a) + '</span>' : '') + '</header>' +
        '<div class="g-tags">' + tag(x) + (x.doc ? '<span class="g-off">Glosario oficial</span>' : '') + '</div>' +
        '<p>' + hl(x.d) + '</p>' +
        (x.e ? '<details class="g-ex"><summary>Ver ejemplo</summary><pre>' + hl(x.e) + '</pre></details>' : '') +
        (mod ? '<a class="g-mod" href="#' + mod.id + '">Practícalo en el módulo ' + mod.n + ': ' + esc(mod.title) + ' →</a>' : '') +
        '</article>';
    });
    return html + '</div>';
  }
  function fcView() {
    const list = st.fc; if (!list.length) return '<p class="g-empty">No hay términos con estos filtros.</p>';
    const x = list[st.fi], mod = modFor(x.m);
    return '<div class="fc-wrap"><div class="fc-prog"><span>Tarjeta ' + (st.fi + 1) + ' de ' + list.length + '</span><span>Ya me las sé: <b>' + list.filter(y => st.known.has(y.i)).length + '</b></span><div class="fc-bar"><i style="width:' + ((st.fi + 1) / list.length * 100) + '%"></i></div></div>' +
      '<button type="button" class="fc' + (st.flip ? ' flip' : '') + '" id="fc" style="--c:' + CAT[x.c].c + '" aria-label="Voltear la tarjeta"><span class="fc-in"><span class="fc-f">' + tag(x) + '<b>' + esc(x.t) + '</b>' + (x.a ? '<small>' + esc(x.a) + '</small>' : '') + '<em>Pulsa para ver la definición</em></span>' +
      '<span class="fc-b"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span>' + (x.e ? '<code>' + esc(x.e) + '</code>' : '') + (mod ? '<small>Módulo ' + mod.n + ': ' + esc(mod.title) + '</small>' : '') + '</span></span></button>' +
      '<div class="fc-ctl"><button type="button" data-fc="prev">← Anterior</button><button type="button" data-fc="flip">Voltear (espacio)</button><button type="button" data-fc="again" class="again">Repasar otra vez</button><button type="button" data-fc="know" class="know">' + (st.known.has(x.i) ? '✓ Me la sé' : 'Me la sé') + '</button><button type="button" data-fc="next">Siguiente →</button><button type="button" data-fc="shuffle">Barajar</button></div></div>';
  }
  function newTest() {
    const pool = filtered().length >= 4 ? filtered() : T;
    const qs = pool.slice().sort(() => Math.random() - .5).slice(0, Math.min(10, pool.length)).map(x => {
      const same = T.filter(y => y.c === x.c && y !== x), other = T.filter(y => y.c !== x.c);
      const opts = [x, ...same.sort(() => Math.random() - .5).slice(0, 2), ...other.sort(() => Math.random() - .5)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).sort(() => Math.random() - .5);
      return { x, opts, pick: null };
    });
    st.test = { qs, k: 0 };
  }
  function testView() {
    const t = st.test, ok = t.qs.filter(q => q.pick === q.x).length, done = t.qs.filter(q => q.pick).length;
    if (t.k >= t.qs.length) {
      const pct = Math.round(ok / t.qs.length * 100);
      return '<div class="gt-end"><div class="gt-score" style="--p:' + pct + '"><b>' + ok + '/' + t.qs.length + '</b></div><h3>' + (pct >= 80 ? '¡Dominas el vocabulario!' : pct >= 50 ? 'Vas bien, repasa los fallos' : 'Toca repasar con las tarjetas') + '</h3>' +
        '<ul class="gt-rev">' + t.qs.filter(q => q.pick !== q.x).map(q => '<li><b>' + esc(q.x.t) + '</b>: ' + esc(q.x.d) + '</li>').join('') + '</ul><button type="button" class="btn gold" data-t="again">Otra ronda</button></div>';
    }
    const q = t.qs[t.k];
    return '<div class="gt"><div class="fc-prog"><span>Pregunta ' + (t.k + 1) + ' de ' + t.qs.length + '</span><span>Aciertos: <b>' + ok + '</b> de ' + done + '</span><div class="fc-bar"><i style="width:' + (t.k / t.qs.length * 100) + '%"></i></div></div>' +
      '<p class="gt-q">¿Qué término corresponde a esta definición?</p><blockquote>' + esc(q.x.d.replace(new RegExp(q.x.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '___')) + '</blockquote>' +
      '<div class="gt-opts">' + q.opts.map((o, j) => '<button type="button" data-o="' + j + '"' + (q.pick ? ' disabled' : '') + ' class="' + (q.pick ? (o === q.x ? 'right' : o === q.pick ? 'wrong' : '') : '') + '">' + esc(o.t) + '</button>').join('') + '</div>' +
      (q.pick ? '<p class="gt-fb">' + (q.pick === q.x ? '✓ Correcto. ' : '✗ Era «' + esc(q.x.t) + '». ') + (q.x.e ? 'Ejemplo: ' + esc(q.x.e) : '') + '</p><button type="button" class="btn gold" data-t="next">' + (t.k + 1 < t.qs.length ? 'Siguiente pregunta' : 'Ver resultado') + '</button>' : '') + '</div>';
  }
  function draw() {
    const list = filtered();
    cats(); az(list);
    box.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)));
    $('g-count').textContent = st.mode === 'list' ? 'Mostrando ' + list.length + ' de ' + T.length + ' términos' : st.mode === 'fc' ? st.fc.length + ' tarjetas con estos filtros' : 'Preguntas sobre ' + (list.length >= 4 ? list.length : T.length) + ' términos';
    $('g-main').innerHTML = st.mode === 'list' ? listView(list) : st.mode === 'fc' ? fcView() : testView();
  }
  const resetFc = () => { st.fc = filtered(); st.fi = 0; st.flip = false; };
  const refresh = () => { if (st.mode === 'fc') resetFc(); if (st.mode === 'test') newTest(); draw(); };

  $('g-q').addEventListener('input', e => { st.q = e.target.value; if (st.mode !== 'list') { st.mode = 'list'; } draw(); });
  $('g-doc').addEventListener('change', e => { st.doc = e.target.checked; if (st.cat && !T.some(x => x.c === st.cat && (!st.doc || x.doc))) st.cat = ''; refresh(); });
  box.addEventListener('click', e => {
    const c = e.target.closest('[data-cat]'); if (c) { st.cat = c.dataset.cat; refresh(); return; }
    const m = e.target.closest('[data-mode]'); if (m) { st.mode = m.dataset.mode; if (st.mode === 'fc') resetFc(); if (st.mode === 'test') newTest(); draw(); return; }
    const l = e.target.closest('[data-l]'); if (l) { e.preventDefault(); const h = $('g-l-' + l.dataset.l); if (h) h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    if (e.target.closest('#fc')) { st.flip = !st.flip; $('fc').classList.toggle('flip', st.flip); return; }
    const f = e.target.closest('[data-fc]');
    if (f) {
      const a = f.dataset.fc, n = st.fc.length; if (!n) return;
      if (a === 'flip') { st.flip = !st.flip; $('fc').classList.toggle('flip', st.flip); return; }
      if (a === 'know') st.known.add(st.fc[st.fi].i);
      if (a === 'again') { st.known.delete(st.fc[st.fi].i); const x = st.fc.splice(st.fi, 1)[0]; st.fc.push(x); st.fi = Math.min(st.fi, n - 1); st.flip = false; draw(); return; }
      if (a === 'shuffle') { st.fc.sort(() => Math.random() - .5); st.fi = 0; }
      if (a === 'prev') st.fi = (st.fi - 1 + n) % n;
      if (a === 'next' || a === 'know') st.fi = (st.fi + 1) % n;
      st.flip = false; draw(); return;
    }
    const o = e.target.closest('[data-o]'); if (o && st.test) { const q = st.test.qs[st.test.k]; if (!q.pick) { q.pick = q.opts[+o.dataset.o]; draw(); } return; }
    const t = e.target.closest('[data-t]'); if (t) { if (t.dataset.t === 'next') st.test.k++; else newTest(); draw(); }
  });
  box.addEventListener('keydown', e => {
    if (st.mode !== 'fc' || e.target.matches('input')) return;
    if (e.key === ' ') { e.preventDefault(); st.flip = !st.flip; $('fc').classList.toggle('flip', st.flip); }
    if (e.key === 'ArrowRight') box.querySelector('[data-fc=next]').click();
    if (e.key === 'ArrowLeft') box.querySelector('[data-fc=prev]').click();
  });
  if (!window.__gSlash) { window.__gSlash = true; document.addEventListener('keydown', e => { const q = document.getElementById('g-q'); if (e.key === '/' && q && q.offsetParent && !e.target.matches('input,textarea')) { e.preventDefault(); q.focus(); } }); }
  draw();
};
