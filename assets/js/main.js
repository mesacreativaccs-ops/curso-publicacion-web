{
const D = window.CURSO;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* La escritura animada y las carpetas que aparecen SON el contenido del curso: se muestran siempre,
   aunque Windows tenga desactivados los «Efectos de animación» (prefers-reduced-motion). */
const reduce = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* Las tipografias cargan sin bloquear el pintado: media=print y se activan al cargar (sin onload en linea, que la CSP prohibe) */
(() => { const gf = document.getElementById('gfonts'); if (!gf) return; const on = () => { gf.media = 'all'; }; if (gf.sheet) on(); else gf.addEventListener('load', on, { once: true }); })();
/* Los formularios de los simuladores son de mentira: ninguno envia nada (sustituye a onsubmit en linea, que la CSP prohibe) */
document.addEventListener('submit', e => e.preventDefault());
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------- Resaltado de sintaxis ---------- */
function tok(s, re, cls) {
  let o = '', i = 0, m; re.lastIndex = 0;
  while ((m = re.exec(s))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    if (m.index > i) o += esc(s.slice(i, m.index));
    let k = 1; while (m[k] === undefined) k++;
    o += '<span class="' + cls[k - 1] + '">' + esc(m[0]) + '</span>';
    i = m.index + m[0].length;
  }
  return o + esc(s.slice(i));
}
const reHtml = /(<!--.*?-->)|(<\/?[a-zA-Z][\w-]*)|([a-zA-Z][\w:-]*(?==))|("[^"]*"?)|(\/?>)/g;
const reCss = /(\/\*.*?\*\/)|([\w-]+(?=\s*:))|("[^"]*"?)|(url|[.#][\w-]+)/g;
const reSh = /("[^"]*"?|'[^']*'?)|(\s--?[\w-]+|\s\/[a-z-]+\b)|(\$\w+[:\w]*|%\w+%)|(\||&&|;|>)/g;
const hl = (s, lang) => lang === 'css' ? tok(s, reCss, ['cm', 'at', 'st', 'tg']) : tok(s, reHtml, ['cm', 'tg', 'at', 'st', 'tg']);
function cmdHtml(c) { const sp = c.indexOf(' '); const a = sp < 0 ? c : c.slice(0, sp), b = sp < 0 ? '' : c.slice(sp); return '<span class="cmdw">' + esc(a) + '</span>' + tok(b, reSh, ['st', 'fl', 'vr', 'pp']); }

/* ---------- Terminal ---------- */
const dirs = new Set(D.tree.filter(t => t[2]).map(t => t[0]));
const steps = D.steps;
let shell = ['ps', 'cmd', 'sh'].includes(store('shell')) ? store('shell') : 'ps';
window.__shell = () => shell;
document.documentElement.dataset.shell = shell;
let cur = 0, run = 0, paused = false, speed = 1;
const term = $('term');
const xp8 = window.makeExplorer($('xp8'));
/* Pausa automática: solo cuando se usa el Explorador. Si se deja de usar,
   la terminal sigue sola a los pocos segundos y el Explorador vuelve a su carpeta. */
const AUTO = 8, pz = { t: null, secs: 0, xp: null, btn: null };
function userPause(xp, btn) {
  if (paused && !pz.t) return;            /* pausa manual: se respeta */
  paused = true; $(btn).textContent = 'Reanudar';
  pz.xp = xp; pz.btn = btn; pz.secs = AUTO; xp.setPause({ auto: true, secs: pz.secs });
  clearInterval(pz.t);
  pz.t = setInterval(() => { pz.secs = xp.busy() ? AUTO : pz.secs - 1; if (pz.secs <= 0) doResume(); else xp.setPause({ auto: true, secs: pz.secs }); }, 1000);
}
function stopAuto() { clearInterval(pz.t); pz.t = null; if (pz.xp) pz.xp.setPause(null); }
function doResume() { const xp = pz.xp, follow = !!pz.t || paused; stopAuto(); paused = false; ['play', 'lplay'].forEach(id => { if ($(id)) $(id).textContent = 'Pausar'; }); if (xp && follow) xp.follow(); }
function togglePause(btn, xp) { if (paused) { if (!pz.xp) pz.xp = xp; doResume(); } else { stopAuto(); paused = true; $(btn).textContent = 'Reanudar'; } }
xp8.onUser = () => { if (active === 'm8') userPause(xp8, 'play'); };
xp8.onResume = doResume;

const CLEARS = new Set(['cls', 'clear', 'Clear-Host']);

/* ---- Glosario al pasar el ratón: las palabras técnicas se explican solas ---- */
const GL = (() => { try {
  const G = window.GLOSARIO; if (!G) return null;
  const list = G.terms.filter(x => x.t.length >= 3 && !/ \/ | y /.test(x.t) && !['Etiqueta', 'Contexto', 'Script', 'Opción o parámetro'].includes(x.t)).map(x => ({ x, re: x.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') })).sort((a, b) => b.x.t.length - a.x.t.length);
  /* Sin «lookbehind»: así funciona también en Safari y navegadores antiguos */
  return { list, re: new RegExp('(^|[^\\p{L}\\p{N}._-])(' + list.map(l => l.re).join('|') + ')(?![\\p{L}\\p{N}]|[.\\/-][\\p{L}\\p{N}])', 'iu'), by: t => list.find(l => l.x.t.toLowerCase() === t.toLowerCase()) };
} catch (err) { return null; } })();
let tipEl = null;
function glossify(root) { try { glossify2(root); } catch (err) { /* el glosario emergente nunca debe parar la animación */ } }
function glossify2(root) {
  if (!GL || !root) return;
  const used = new Set(), walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('code,pre,button,a,.gterm,input,textarea,.lv-c,h1,h2,h3,summary,.lf-rep') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const tn of nodes) {
    let t = tn.nodeValue, m, frag = null, last = 0, guard = 0;
    const re = new RegExp(GL.re.source, 'giu');
    while ((m = re.exec(t)) && guard++ < 20) {
      const start = m.index + m[1].length, word = m[2];
      const hit = GL.by(word); if (!hit || used.has(hit.x.t)) { re.lastIndex = start + 1; continue; }
      used.add(hit.x.t); frag = frag || document.createDocumentFragment();
      frag.appendChild(document.createTextNode(t.slice(last, start)));
      const sp = document.createElement('span'); sp.className = 'gterm'; sp.tabIndex = 0; sp.dataset.t = hit.x.t; sp.textContent = word; frag.appendChild(sp);
      last = start + word.length; re.lastIndex = last;
    }
    if (frag) { frag.appendChild(document.createTextNode(t.slice(last))); tn.parentNode.replaceChild(frag, tn); }
  }
}
function showTip(el) {
  const hit = GL && GL.by(el.dataset.t); if (!hit) return;
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'gtip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
  tipEl.innerHTML = '<b>' + esc(hit.x.t) + (hit.x.a ? ' <small>' + esc(hit.x.a) + '</small>' : '') + '</b><span>' + esc(hit.x.d) + '</span><a href="#glosario">Ver en el glosario →</a>';
  tipEl.hidden = false;
  const r = el.getBoundingClientRect(), w = Math.min(320, innerWidth - 20);
  tipEl.style.width = w + 'px';
  tipEl.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
  const h = tipEl.offsetHeight; tipEl.style.top = (r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px';
}
const hideTip = () => { if (tipEl) tipEl.hidden = true; };
document.addEventListener('mouseover', e => { const g = e.target.closest && e.target.closest('.gterm'); if (g) showTip(g); else if (!e.target.closest || !e.target.closest('.gtip')) hideTip(); });
document.addEventListener('focusin', e => { const g = e.target.closest && e.target.closest('.gterm'); if (g) showTip(g); });
document.addEventListener('click', e => { const g = e.target.closest('.gterm'); if (g) { showTip(g); return; } if (!e.target.closest('.gtip')) hideTip(); });
addEventListener('scroll', hideTip, { passive: true });

/* ---- Narración en directo: qué hace cada comando y qué cambia en el Explorador ---- */
function resultLines(xp, s0, outs, e) {
  if (e.kind !== '%' && CLEARS.has(e.c)) return ['🧹 Se limpia la pantalla de la terminal. El explorador no cambia.'];
  const r = xp && s0 ? xp.diff(s0) : [];
  if (r.length) return r;
  const o = outs.filter(x => x.trim() && !/^[#⏸✻]/.test(x)).map(x => x.trim());
  const first = o.length ? '«' + (o[0].length > 70 ? o[0].slice(0, 70) + '…' : o[0]) + '»' + (o.length > 1 ? ' y ' + (o.length - 1) + (o.length === 2 ? ' línea más' : ' líneas más') : '') : '';
  if (!xp) return [o.length ? 'La terminal responde: ' + first + '.' : 'No muestra nada: en Linux, si no hay mensaje, es que todo ha ido bien.'];
  return ['＝ El explorador no cambia: ' + (o.length ? 'este comando solo muestra información en la terminal (' + first + ').' : 'este comando no crea, mueve ni borra nada.')];
}
/* Frase en lenguaje de calle para un comando */
function plain(e) {
  const S = window.SENCILLO || {};
  if (e.kind === '%') { const w = e.c.trim().split(/\s+/)[0].toLowerCase(); if (w.startsWith('/')) return S[w] || S['/plugin'] || ''; return 'Le hablas a Claude Code como a una persona: él lee tus archivos, propone los cambios y los hace.'; }
  const t = e.c.trim().replace(/^\(/, '').split(/\s+/), a = (t[0] || '').toLowerCase(), b = (t[1] || '').toLowerCase().replace(/@.*$/, '');
  if (a.startsWith('"') || a.startsWith("'")) return S['set-content'] || '';
  return S[a + ' ' + b] || S[a] || (a === 'sudo' ? S[b] : '') || '';
}
/* Resumen de la lección: lo que ha cambiado de verdad */
function summaryHtml(all) {
  const seen = new Set(), keep = all.filter(r => /^[＋－➜✎📂👻🔌📊🟢🔴🟡📄📁👤👥⛔🔐]/u.test(r) && !seen.has(r) && seen.add(r));
  if (!keep.length) return '';
  return '<div class="lv-sum"><b>¿Qué acaba de pasar?</b><ul>' + keep.slice(-6).map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div>';
}
function liveHtml(st) {
  const e = st.e, pl = plain(e);
  return '<div class="lv-h"><span class="lv-dot' + (st.typing ? ' on' : '') + '"></span>' + (st.typing ? 'Escribiendo' : 'Ejecutado') + (st.n ? ' · comando ' + (st.k + 1) + ' de ' + st.n : '') + '</div>' +
    '<code class="lv-c">' + esc(e.kind === '%' ? '> ' + e.c : e.c) + '</code>' +
    (e.x ? '<p class="lv-x"><b>Qué hace:</b> ' + esc(e.x) + '</p>' : '') +
    (pl ? '<p class="lv-p"><b>En palabras sencillas:</b> ' + esc(pl) + '</p>' : '') +
    '<div class="lv-r"><b>' + (st.label ? st.label : st.xp ? (e.kind === '%' ? 'Lo que hace Claude en el explorador:' : 'En el explorador:') : 'Resultado:') + '</b>' +
    (st.typing ? '<p class="lv-wait">Se verá al pulsar Enter…</p>' : !st.res ? '<p class="lv-wait">Ejecutando… mirando qué cambia.</p>' : '<ul>' + st.res.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>') + '</div>';
}
/* El veredicto «el explorador no cambia» solo se da cuando el comando ha terminado de responder:
   mientras quedan líneas de salida por llegar, el panel espera (antes lo decía al pulsar Enter y luego se corregía). */
function narrator(box, xp, n, lines) {
  let st = null, s0 = null, outs = [];
  const pending = e => { if (!lines) return 0; let i = lines.indexOf(e) + 1, c = 0; while (i > 0 && i < lines.length && lines[i].c === undefined) { c++; i++; } return c; };
  const settle = () => { const r = resultLines(xp, s0, outs, st.e); st.res = st.left > 0 && r.length === 1 && r[0].startsWith('＝') ? null : r; };
  const all = [], push = () => { if (st && st.res) all.push(...st.res); };
  const draw = () => { box.innerHTML = liveHtml(st); glossify(box); };
  return {
    start(e, k) { if (!box) return; push(); s0 = xp ? xp.snap() : null; outs = []; st = { e, k, n, xp: !!xp, label: xp && xp.label, typing: true, res: [], left: pending(e) }; draw(); box.classList.remove('done'); },
    ran() { if (!st) return; st.typing = false; settle(); draw(); },
    out(o) { if (!st || st.typing) return false; outs.push(o); st.left--; settle(); draw(); return st.left === 0; },
    get res() { return st && st.res ? st.res : []; },
    end(msg) { if (box && msg) { push(); st = null; box.classList.add('done'); const h = box.querySelector('.lv-h'); if (h) h.innerHTML = '<span class="lv-dot ok"></span>' + msg; box.insertAdjacentHTML('beforeend', summaryHtml(all)); glossify(box); } }
  };
}
const icons = {
  ps: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="#012456" stroke="#5fb2ff"/><path d="M4 4.5l4 3.5-4 3.5M8.5 11.5h4" stroke="#fff" stroke-width="1.6" fill="none"/></svg>',
  cmd: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="#333"/><path d="M3.5 5l3 3-3 3M7.5 11h5" stroke="#fff" stroke-width="1.6" fill="none"/></svg>',
  sh: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="#e95420"/><path d="M3.5 5l3 3-3 3M7.5 11h5" stroke="#fff" stroke-width="1.6" fill="none"/></svg>'
};

$('steps').innerHTML = steps.map((s, i) => '<button type="button" role="tab" data-i="' + i + '"><span class="n">' + (i + 1) + '</span>' + esc(s.t) + '</button>').join('');

function parse(s) {
  let path = ''; const out = [];
  for (const l of s.split('\n')) {
    if (l[0] === '@') { path = l.slice(1); continue; }
    if (l.startsWith('$ ')) out.push({ p: path, c: l.slice(2) }); else out.push({ o: l });
  }
  return out;
}
function treeLine(l) {
  const m = l.match(/^([│├└─\s]*)(.*)$/);
  if (!m || !/[│├└]/.test(m[1]) && !/^(C:\.|\.)$/.test(l)) return null;
  const name = m[2], isDir = /───/.test(m[1]) || dirs.has(name) || name === 'C:.' || name === '.';
  return '<span class="tr">' + esc(m[1]) + '</span><span class="' + (isDir ? 'trd' : 'trf') + '">' + esc(name) + '</span>';
}
function outHtml(l, isTree) {
  if (isTree) { const t = treeLine(l); if (t) return t; }
  if (l.startsWith('#')) return '<span class="cm">' + esc(l) + '</span>';
  if (l.startsWith('✓')) return '<span class="ok">' + esc(l) + '</span>';
  if (l.startsWith('[404]')) return '<span class="err">' + esc(l) + '</span>';
  return '<span class="out">' + esc(l) + '</span>';
}
const promptHtml = p => '<span class="pr">' + esc(D.shells[shell].prompt(p)) + '</span>';
async function wait(ms, my) { await sleep(ms / speed); while (paused && my === run) await sleep(120); }

function scrollRow(row, btn) { if (btn) row.scrollTo({ left: btn.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' }); }

function gaugesHtml() {
  const v = [['Performance', 98], ['Accessibility', 100], ['Best Practices', 100], ['SEO', 100]];
  return v.map(([n, x]) => '<div class="gauge"><svg viewBox="0 0 64 64" role="img" aria-label="' + n + ' ' + x + '"><circle class="bgc" cx="32" cy="32" r="26"/><circle class="val" cx="32" cy="32" r="26" stroke-dasharray="163.4" stroke-dashoffset="163.4" data-v="' + x + '"/><text x="32" y="37" text-anchor="middle">0</text></svg><span>' + n + '</span></div>').join('');
}
function animateGauges() {
  $('gauges').innerHTML = gaugesHtml();
  const rings = [...document.querySelectorAll('#gauges .val')];
  requestAnimationFrame(() => rings.forEach(r => { r.style.strokeDashoffset = 163.4 * (1 - r.dataset.v / 100); }));
  const t0 = performance.now();
  const tick = t => {
    const k = reduce ? 1 : Math.min(1, (t - t0) / 1400);
    rings.forEach(r => { r.nextElementSibling.textContent = Math.round(r.dataset.v * (1 - (1 - k) ** 3)); });
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function burst() {
  if (reduce) return;
  const box = $('live'), cols = ['#f2b632', '#1f4bff', '#36d6f2', '#ff5a36'];
  for (let k = 0; k < 22; k++) {
    const i = document.createElement('i');
    const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90;
    i.style.background = cols[k % 4];
    i.style.setProperty('--x', Math.cos(a) * d + 'px');
    i.style.setProperty('--y', Math.sin(a) * d + 'px');
    box.appendChild(i);
    setTimeout(() => i.remove(), 1400);
  }
  box.classList.add('burst');
}

function side(i, fresh) {
  const s = steps[i];
  document.querySelectorAll('#steps button').forEach(b => { const k = +b.dataset.i; b.setAttribute('aria-current', String(k === i)); b.classList.toggle('done', k < i); });
  scrollRow($('steps'), document.querySelector('#steps button[data-i="' + i + '"]'));
  $('prog').style.width = ((i + 1) / steps.length * 100) + '%';
  $('s-title').textContent = (i + 1) + '. ' + s.t;
  $('s-desc').textContent = s.d;
  $('learn').textContent = s.learn;
  $('diff').textContent = s.diff;
  $('ex').textContent = s.ex;
  document.querySelectorAll('.teach .card p').forEach(glossify);
  $('chk').innerHTML = D.status.map(([t, k]) => '<li class="' + (k <= i ? 'on' : '') + '">' + esc(t) + '</li>').join('');
  $('live-wait').hidden = i >= 6; $('mini').hidden = i < 6;
  $('lh-wait').hidden = i >= 7;
  if (i < 7) $('gauges').innerHTML = '';
  else if (fresh || !$('gauges').innerHTML) animateGauges();
  if (i === 6 && fresh) burst();
}

async function play(i) {
  const my = ++run; cur = i;
  side(i, true);
  $('xp8').classList.remove('glow');
  term.innerHTML = '';
  const s = steps[i], L = parse(s[shell]);
  xp8.reset(shell);
  xp8.silent(() => { for (let k = 0; k < i; k++) parse(steps[k][shell]).forEach(e => e.c !== undefined ? xp8.cmd(e.c, e.p) : xp8.out(e.o)); const f = L.find(e => e.p); if (f) xp8.setPrompt(f.p); xp8.render(); });
  if (reduce) {
    term.innerHTML = L.map(e => '<div class="ln">' + (e.c !== undefined ? promptHtml(e.p) + cmdHtml(e.c) : outHtml(e.o, s.tree)) + '</div>').join('');
    L.forEach(e => e.c !== undefined ? xp8.cmd(e.c, e.p) : xp8.out(e.o));
    if (s.tree) $('xp8').classList.add('glow');
    return;
  }
  const cmds = L.filter(e => e.c !== undefined), nar = narrator($('flive'), xp8, cmds.length, L);
  $('flive').innerHTML = '<div class="lv-h"><span class="lv-dot on"></span>Empieza el paso ' + (i + 1) + '…</div><p class="lv-wait">Aquí verás cada comando y lo que cambia en el explorador.</p>';
  for (const e of L) {
    const d = document.createElement('div'); d.className = 'ln'; term.appendChild(d);
    if (e.c !== undefined) {
      nar.start(e, cmds.indexOf(e));
      let k = 0;
      while (k <= e.c.length) {
        if (my !== run) return;
        d.innerHTML = promptHtml(e.p) + esc(e.c.slice(0, k)) + '<span class="car"></span>';
        term.scrollTop = term.scrollHeight;
        const ch = e.c[k] || '';
        await wait(ch === ' ' ? 55 : 14 + Math.random() * 26, my);
        k += Math.random() < .3 ? 2 : 1;
      }
      d.innerHTML = promptHtml(e.p) + cmdHtml(e.c);
      xp8.cmd(e.c, e.p);
      nar.ran();
      await wait(600, my);
    } else {
      d.innerHTML = outHtml(e.o, s.tree);
      xp8.out(e.o);
      const fin = nar.out(e.o);
      term.scrollTop = term.scrollHeight;
      await wait(fin ? 900 : s.tree ? 75 : 85, my);
    }
    if (my !== run) return;
  }
  nar.end('Paso ' + (i + 1) + ' completado');
  if (s.tree) { $('xp8').classList.add('glow'); setTimeout(() => $('xp8').classList.remove('glow'), 2600); }
  const last = L.filter(e => e.p !== undefined).pop();
  const d = document.createElement('div'); d.className = 'ln';
  d.innerHTML = promptHtml(last ? last.p : '') + '<span class="car"></span>';
  term.appendChild(d); term.scrollTop = term.scrollHeight;
  await wait(s.tree ? 4500 : 1800, my);
  if (my === run && i < steps.length - 1) play(i + 1);
}
function resume() { stopAuto(); paused = false; $('play').textContent = 'Pausar'; }

function setShell(sh, replay) {
  shell = sh; store('shell', sh); document.documentElement.dataset.shell = sh;
  document.querySelectorAll('.shells button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shell === sh)));
  document.querySelectorAll('.win:not([data-fixed])').forEach(w => { w.classList.remove('ps', 'cmd', 'sh'); w.classList.add(sh); });
  document.querySelectorAll('.win:not([data-fixed]) .t-title').forEach(t => { t.textContent = D.shells[sh].title; });
  document.querySelectorAll('.win:not([data-fixed]) .t-ico').forEach(t => { t.innerHTML = icons[sh]; });
  $('cheat').dataset.shell = sh;
  renderFixCmd();
  if (replay) { resume(); if (active === 'm8') play(cur); else if (active === 'mod') labPlay(lab.li); }
}

$('steps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { resume(); play(+b.dataset.i); } });
document.querySelector('.shells').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.shell !== shell) setShell(b.dataset.shell, true); });
$('play').addEventListener('click', () => togglePause('play', xp8));
$('again').addEventListener('click', () => { resume(); play(cur); });
$('next').addEventListener('click', () => { resume(); play((cur + 1) % steps.length); });
$('speed').addEventListener('click', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; $('speed').textContent = 'Velocidad ' + speed + 'x'; });
function flash(b, t) { const o = b.textContent; b.textContent = t; setTimeout(() => { b.textContent = o; }, 1400); }
async function copyText(t, b) { try { await navigator.clipboard.writeText(t); flash(b, 'Copiado'); } catch (err) { flash(b, 'No se pudo copiar'); } }
$('copy').addEventListener('click', e => copyText(parse(steps[cur][shell]).filter(x => x.c !== undefined).map(x => x.c).join('\n'), e.currentTarget));

/* ---------- Doble pantalla ---------- */
const broken = '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M8 6h22l10 10v26H8z" fill="#fff" stroke="#9aa1b8" stroke-width="2"/><path d="M14 34l7-9 5 6 4-4 6 7z" fill="#cfd4e2"/><path d="M6 44L42 4" stroke="#d93a14" stroke-width="3"/></svg>';
const logo = '<svg viewBox="0 0 120 40" width="150" height="50" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#1f4bff"/><path d="M10 28V12l10 10 10-10v16" stroke="#fff" stroke-width="4" fill="none"/><text x="50" y="27" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="17" fill="#0b1020">Mi Web</text></svg>';
const team = '<svg viewBox="0 0 220 110" width="220" height="110" aria-hidden="true"><rect width="220" height="110" rx="8" fill="#dfe8ff"/>' + [34, 82, 130, 178].map((x, i) => '<circle cx="' + x + '" cy="44" r="15" fill="' + (i % 2 ? '#ff7a57' : '#1f4bff') + '"/><path d="M' + (x - 24) + ' 110a24 30 0 0148 0z" fill="' + (i % 2 ? '#1f4bff' : '#36d6f2') + '"/>').join('') + '</svg>';
const cap = t => '<div style="text-align:center;font-size:13px;color:#4a5470">' + t + '</div>';
const p404 = '<div style="text-align:center"><div style="font:700 44px Space Grotesk,sans-serif;color:#1a1f33">404</div><div style="font-size:14px;color:#4a5470">File not found</div></div>';
const link = t => '<u style="color:#1f4bff">' + t + '</u>';
const P = {
  logo: [ '<div style="display:flex;align-items:center;gap:16px">' + broken + link('Inicio') + '</div>', '<div style="display:flex;align-items:center;gap:16px">' + logo + link('Inicio') + '</div>' ],
  team: [ '<div style="display:grid;justify-items:center;gap:8px">' + broken + cap('Nuestro equipo') + '</div>', '<div style="display:grid;justify-items:center;gap:6px">' + team + cap('Nuestro equipo') + '</div>' ],
  contact: [ p404, '<div style="width:100%;max-width:260px"><div style="font:700 22px Space Grotesk,sans-serif;margin-bottom:8px">Contacto</div><div style="height:30px;border:1.5px solid #c9cede;border-radius:6px;margin-bottom:8px"></div><div style="height:30px;border:1.5px solid #c9cede;border-radius:6px;margin-bottom:10px"></div><span style="display:inline-block;background:#ff5a36;color:#fff;font-weight:600;font-size:13px;padding:7px 14px;border-radius:6px">Enviar</span></div>' ],
  styled: [ '<div style="font-family:Times New Roman,serif;color:#000;width:100%"><div style="font-size:26px;font-weight:700">Mi Web</div><div style="font-size:15px">Diseño web con IA</div><u style="color:#00e;font-size:15px">Empezar</u></div>', '<div style="width:100%;background:#1f4bff;color:#fff;border-radius:10px;padding:18px"><div style="font:700 24px Space Grotesk,sans-serif">Mi Web</div><div style="font-size:14px;color:#dfe6ff;margin-bottom:10px">Diseño web con IA</div><span style="background:#ff5a36;font-weight:600;font-size:13px;padding:7px 14px;border-radius:6px">Empezar</span></div>' ],
  hero: [ '<div style="width:100%;height:130px;border-radius:10px;background:#e9ecf3;display:grid;place-items:center;font:700 22px Space Grotesk,sans-serif;color:#1a1f33">Bienvenida</div>', '<div style="width:100%;height:130px;border-radius:10px;overflow:hidden;position:relative;display:grid;place-items:center"><svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4bff"/><stop offset="1" stop-color="#36d6f2"/></linearGradient></defs><rect width="300" height="130" fill="url(#sky)"/><circle cx="235" cy="38" r="18" fill="#ffd978"/><path d="M0 130L70 70l40 30 60-55 70 60 60-30v55z" fill="#0b2a8f"/><path d="M0 130l90-40 60 25 70-20 80 35z" fill="#ff5a36"/></svg><span style="position:relative;font:700 22px Space Grotesk,sans-serif;color:#fff">Bienvenida</span></div>' ],
  repo: [ p404, '<div style="width:100%;max-width:280px;border:1.5px solid #d6dbe8;border-radius:10px;padding:12px;font-size:13px"><div style="font-weight:600;color:#1f4bff;margin-bottom:8px">ana-dev / mi-web</div>' + ['assets/', 'pages/', 'index.html', 'README.md'].map(x => '<div style="border-top:1px solid #eceff6;padding:4px 0;font-family:JetBrains Mono,monospace">' + x + '</div>').join('') + '</div>' ],
  anchor: [ '<div style="width:100%;max-width:280px;font-size:14px"><div style="display:flex;justify-content:space-between;border-bottom:1px solid #e3e6ef;padding-bottom:8px">' + link('Escríbenos') + '<span style="color:#9aa1b8">↖ clic sin efecto</span></div><div style="font:700 20px Space Grotesk,sans-serif;margin-top:12px">Inicio</div><div style="height:8px;background:#eceff6;border-radius:4px;margin-top:8px"></div><div style="height:8px;width:70%;background:#eceff6;border-radius:4px;margin-top:6px"></div></div>', '<div style="width:100%;max-width:280px;border:2px solid #f2b632;border-radius:10px;padding:14px"><div style="font:700 22px Space Grotesk,sans-serif">Contacto</div><div style="font-size:13px;color:#4a5470;margin-top:4px">hola@mesacreativaccs.com</div><div style="height:28px;border:1.5px solid #c9cede;border-radius:6px;margin-top:10px"></div></div>' ],
  pdf: [ p404, '<div style="display:flex;align-items:center;gap:12px;border:1.5px solid #d6dbe8;border-radius:10px;padding:12px 14px"><svg viewBox="0 0 40 48" width="36" height="44" aria-hidden="true"><path d="M2 2h24l12 12v32H2z" fill="#ff5a36"/><path d="M26 2v12h12" fill="#ffb59f"/><text x="20" y="36" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="10" fill="#fff">PDF</text></svg><div style="font-size:13px"><div style="font-weight:600">catalogo-servicios-2026.pdf</div><div style="color:#4a5470">1,2 MB · descarga lista</div></div></div>' ]
};
const C = D.cases;
let ci = 0, crun = 0;
$('cases').innerHTML = C.map((c, i) => '<button type="button" role="tab" data-i="' + i + '">' + esc(c.n) + '</button>').join('');
function edHtml(code, lang, marks, cls, upto) {
  const lines = code.split('\n'); let left = Math.floor(upto), o = '';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]; let body;
    if (left > l.length || (left === l.length && upto >= code.length)) { body = hl(l, lang); left -= l.length + 1; }
    else if (left >= 0) { body = esc(l.slice(0, left)) + '<span class="car" style="background:#36d6f2"></span>'; left = -1; }
    else break;
    const m = upto >= code.length && marks.includes(i) ? ' ' + cls : '';
    o += '<span class="row' + m + '"><span class="no">' + (i + 1) + '</span><span class="tx">' + (body || ' ') + '</span></span>';
  }
  return o;
}
function renderFixCmd() {
  const c = C[ci];
  $('fixcmd').innerHTML = c.cmd ? '<p class="desc" style="margin-top:12px">Comando en ' + esc(D.shells[shell].name) + ':</p><pre>' + esc(c.cmd[shell]) + '</pre>' : '';
}
async function showCase(i) {
  const my = ++crun; ci = i; const c = C[i];
  document.querySelectorAll('#cases button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === i)));
  scrollRow($('cases'), document.querySelector('#cases button[data-i="' + i + '"]'));
  $('f-l').textContent = c.f; $('f-r').textContent = c.f; $('u-l').textContent = c.ul; $('u-r').textContent = c.ur;
  $('why').textContent = c.why;
  renderFixCmd();
  ['v-l', 'v-r'].forEach(v => { $(v).classList.add('wait'); $(v).classList.remove('scan'); });
  $('v-l').innerHTML = P[c.preview][0]; $('v-r').innerHTML = P[c.preview][1];
  $('c-l').textContent = ''; $('c-r').textContent = '';
  const n = c.good.length;
  if (!reduce) {
    for (let k = 0; k < n; k += 2) {
      if (my !== crun) return;
      $('ed-l').innerHTML = edHtml(c.bad, c.lang, c.bl, 'bad', Math.min(k * c.bad.length / n, c.bad.length - 1));
      $('ed-r').innerHTML = edHtml(c.good, c.lang, c.gl, 'fix', Math.min(k, n - 1));
      await sleep(14);
    }
  }
  if (my !== crun) return;
  $('ed-l').innerHTML = edHtml(c.bad, c.lang, c.bl, 'bad', c.bad.length);
  $('ed-r').innerHTML = edHtml(c.good, c.lang, c.gl, 'fix', n);
  $('v-l').classList.remove('wait'); $('v-l').classList.add('scan');
  $('c-l').textContent = '✕ ' + c.cl;
  if (!reduce) await sleep(500);
  if (my !== crun) return;
  $('v-r').classList.remove('wait'); $('v-r').classList.add('scan');
  $('c-r').textContent = '✓ ' + c.cr;
}
$('cases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showCase(+b.dataset.i); });
$('replay').addEventListener('click', () => showCase(ci));
$('copyfix').addEventListener('click', e => copyText(C[ci].good, e.currentTarget));

/* ---------- Chuleta ---------- */
const heads = ['Acción', 'PowerShell', 'CMD', 'Linux'], cols = ['', 'c-ps', 'c-cmd', 'c-sh'];
$('cheat-b').innerHTML = D.cheat.map(r => '<tr>' + r.map((v, j) => '<td class="' + cols[j] + '" data-l="' + heads[j] + '">' + (j ? '<code>' + esc(v) + '</code>' : esc(v)) + '</td>').join('') + '</tr>').join('');

/* ---------- Quiz ---------- */
const Q = D.quiz;
function renderQuiz() {
  $('qz').innerHTML = Q.map(([q, opts], i) => '<div class="card q" data-q="' + i + '"><h3>' + (i + 1) + '. ' + esc(q) + '</h3><div class="opts">' + opts.map((o, j) => '<button type="button" data-o="' + j + '">' + esc(o) + '</button>').join('') + '</div><p class="fb" aria-live="polite"></p></div>').join('');
  score();
}
function score() {
  const ok = document.querySelectorAll('#qz .q[data-ok="1"]').length;
  $('score').textContent = ok + ' de ' + Q.length;
  $('meter').style.width = ok / Q.length * 100 + '%';
}
$('qz').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const card = b.closest('.q'), qi = +card.dataset.q, oi = +b.dataset.o, [, , right, expl] = Q[qi];
  card.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === right) x.classList.add('right'); });
  if (oi !== right) b.classList.add('wrong');
  card.dataset.ok = oi === right ? '1' : '0';
  card.querySelector('.fb').textContent = (oi === right ? 'Correcto. ' : 'No es esa. ') + expl;
  score();
});
$('qreset').addEventListener('click', renderQuiz);
$('qz').addEventListener('click', () => { const ok = document.querySelectorAll('#qz .q[data-ok="1"]').length, all = document.querySelectorAll('#qz .q[data-ok]').length; if (all === Q.length && ok >= 6) markDone(D.final.n); });

/* ---------- Teclado en las pestañas ---------- */
document.addEventListener('keydown', e => {
  const tl = e.target.closest && e.target.closest('[role=tablist]');
  if (!tl || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  const bs = [...tl.querySelectorAll('button')];
  let k = bs.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1);
  k = (k + bs.length) % bs.length; bs[k].focus(); bs[k].click();
});

/* ---------- Inicio ---------- */
renderQuiz();


/* =================== Curso por módulos =================== */
const MODS = D.modules;
/* Lecciones con página propia (dirección independiente, p. ej. /filezilla/). Las genera tools/build-paginas.mjs */
const PAGES = { filezilla: 'filezilla/' };
const SOLO = document.body.dataset.solo || ''; // en una página propia: el nombre fijo del módulo que muestra
const ONLINE = /^https?:$/.test(location.protocol); // la edición sin conexión (file://) no tiene páginas propias
let active = 'home';
/* Al insertar el módulo del prompt como número 1, el progreso guardado de versiones anteriores se desplaza una posición. */
/* localStorage es editable por cualquiera: se aceptan solo enteros de modulo validos (se usan luego en selectores) */
const cleanDone = a => Array.isArray(a) ? a.filter(n => Number.isInteger(n) && n >= 1 && n <= 99) : [];
try { const r = store('rev'); if (r !== '4') { let d = cleanDone(JSON.parse(store('done') || '[]')); if (r !== '2' && r !== '3') d = d.map(n => n + 1); if (r !== '3') { const M3 = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 11, 6: 5, 7: 6, 8: 7, 9: 8, 10: 14, 11: 10, 12: 12, 13: 13, 14: 9 }; d = d.map(n => M3[n] || n); } const M4 = { 1: 1, 2: 3, 3: 4, 4: 5, 5: 7, 6: 8, 7: 9, 8: 10, 9: 11, 10: 12, 11: 13, 12: 14, 13: 15, 14: 17, 15: 18 }; d = [...new Set(d.map(n => M4[n] || n))]; if (d.length) store('done', JSON.stringify(d)); store('rev', '4'); } } catch (e) { }
const doneSet = () => { try { return new Set(cleanDone(JSON.parse(store('done') || '[]'))); } catch (e) { return new Set(); } };
function markDone(n) { const d = doneSet(); if (d.has(n)) return; d.add(n); store('done', JSON.stringify([...d])); renderRoute(); document.querySelectorAll('.dots a[data-n="' + n + '"]').forEach(a => a.classList.add('done')); }
const ridge = '<svg class="ridge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120V86c90-14 150-40 230-58 60-14 95 18 160 6 70-14 110-46 190-40 80 6 120 44 200 50 70 6 120-30 200-34 90-4 150 36 240 46 90 10 150-10 220 2v62z" fill="#1a40e0"/><path d="M0 120v-18c120-10 210-30 330-26 110 4 190 24 300 20 120-4 200-28 330-26 130 2 220 24 340 22 60-1 100-6 140-10v38z" fill="#1636c8"/></svg>';

/* ---- Guiones con rutas por terminal y explicaciones ---- */
function parseLab(src) {
  let path = ''; const out = [];
  for (const raw of src.split('\n')) {
    if (raw[0] === '@') { const k = raw.slice(1); path = D.paths[k] ? D.paths[k][shell] : k; continue; }
    const kind = raw.startsWith('$ ') ? '$' : raw.startsWith('% ') ? '%' : '';
    if (kind) { const body = raw.slice(2), at = body.indexOf(' ## '); out.push({ kind, p: path, c: at < 0 ? body : body.slice(0, at), x: at < 0 ? '' : body.slice(at + 4) }); }
    else out.push({ o: raw });
  }
  while (out.length && out[out.length - 1].o === '') out.pop();
  return out;
}
const labSrc = l => l.all || l[shell];
function labOut(l) {
  if (l.startsWith('#')) return '<span class="cm">' + esc(l) + '</span>';
  if (l.startsWith('✓')) return '<span class="ok">' + esc(l) + '</span>';
  if (l.startsWith('⚠')) return '<span class="warn">' + esc(l) + '</span>';
  if (/Permission denied/.test(l)) return '<span class="err">' + esc(l) + '</span>';
  if (l.startsWith('⏸')) return '<span class="cplan">' + esc(l) + '</span>';
  if (l.startsWith('●')) return '<span class="ctool">' + esc(l) + '</span>';
  if (l.startsWith('✻')) return '<span class="ccp">' + esc(l) + '</span>';
  return '<span class="out">' + esc(l) + '</span>';
}
const promptFor = p => p && p[0] === '=' ? '<span class="pr">' + esc(p.slice(1).trimEnd()) + ' </span>' : promptHtml(p);
const labPrompt = e => e.kind === '%' ? '<span class="ccp">&gt; </span>' : promptFor(e.p);
const labCmd = e => e.kind === '%' ? '<span class="cin">' + esc(e.c) + '</span>' : cmdHtml(e.c);
const clears = CLEARS;

/* ---- Laboratorio del módulo ---- */
const lab = { m: null, li: 0, ev: [], k: 0 };
function labSide(L) {
  const items = L.filter(e => e.x);
  $('cmdlist').innerHTML = items.map((e, k) => '<li data-k="' + k + '"><code>' + esc(e.kind === '%' ? '> ' + e.c : e.c) + '</code><p>' + esc(e.x) + '</p></li>').join('') || '<li class="ok"><p>Esta lección solo muestra salidas.</p></li>';
  glossify($('cmdlist'));
  return items;
}
async function labPlay(i) {
  const m = lab.m; if (!m) return;
  const my = ++run; lab.li = i; active = 'mod';
  document.querySelectorAll('#lessons button').forEach(b => { const k = +b.dataset.i; b.setAttribute('aria-current', String(k === i)); b.classList.toggle('done', k < i); });
  const L = parseLab(labSrc(m.lessons[i])), items = labSide(L), lis = [...document.querySelectorAll('#cmdlist li')];
  const t = $('lterm'); t.innerHTML = '';
  const xp = lab.xp;
  if (xp) {
    xp.reset(shell, 'mi-web');
    xp.silent(() => { for (let k = 0; k < i; k++) parseLab(labSrc(m.lessons[k])).forEach(e => e.kind === '$' ? xp.cmd(e.c, e.p) : e.o !== undefined && xp.out(e.o)); const f = L.find(e => e.p); if (f) xp.setPrompt(f.p); xp.render(); });
  }
  const cmds = L.filter(e => e.c !== undefined), nar = narrator($('llive'), xp, cmds.length, L);
  const resTo = k => { if (k < 0 || !lis[k]) return; const old = lis[k].querySelector('.res'); if (old) old.remove(); lis[k].insertAdjacentHTML('beforeend', '<ul class="res">' + nar.res.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>'); };
  $('llive').innerHTML = '<div class="lv-h"><span class="lv-dot on"></span>La lección empieza…</div><p class="lv-wait">Aquí verás qué hace cada comando mientras se escribe y qué cambia en el explorador.</p>';
  const mark = (k, cls) => { lis.forEach((li, j) => { li.classList.toggle('act', j === k && cls === 'act'); if (j < k || (j === k && cls === 'ok')) li.classList.add('ok'); }); };
  if (reduce) {
    t.innerHTML = L.map(e => '<div class="ln">' + (e.c !== undefined ? labPrompt(e) + labCmd(e) : labOut(e.o)) + '</div>').join(''); lis.forEach(li => li.classList.add('ok'));
    let rk = -1; L.forEach(e => { if (e.c !== undefined) { if (rk >= 0) resTo(rk); rk = e.x ? items.indexOf(e) : -1; nar.start(e, cmds.indexOf(e)); if (xp && e.kind === '$') xp.cmd(e.c, e.p); nar.ran(); } else { if (xp) xp.out(e.o); nar.out(e.o); } }); resTo(rk); nar.end('Lección completada');
    return;
  }
  let k = -1, rk = -1;
  for (const e of L) {
    const d = document.createElement('div'); d.className = 'ln'; t.appendChild(d);
    if (e.c !== undefined) {
      if (rk >= 0) resTo(rk);
      rk = e.x ? items.indexOf(e) : -1;
      if (e.x) { k = items.indexOf(e); mark(k, 'act'); }
      nar.start(e, cmds.indexOf(e));
      let c = 0;
      while (c <= e.c.length) {
        if (my !== run) return;
        d.innerHTML = labPrompt(e) + esc(e.c.slice(0, c)) + '<span class="car"></span>';
        t.scrollTop = t.scrollHeight;
        await wait(e.c[c] === ' ' ? 55 : 16 + Math.random() * 28, my);
        c += Math.random() < .3 ? 2 : 1;
      }
      d.innerHTML = labPrompt(e) + labCmd(e);
      if (xp && e.kind === '$') xp.cmd(e.c, e.p);
      nar.ran();
      await wait(e.x ? 1100 : 500, my);
      if (my !== run) return;
      if (e.kind === '$' && clears.has(e.c)) { t.innerHTML = ''; }
      if (e.x) mark(k, 'ok');
    } else {
      d.innerHTML = labOut(e.o); t.scrollTop = t.scrollHeight;
      if (xp) xp.out(e.o);
      const fin = nar.out(e.o);
      await wait(fin ? 900 : 95, my);
    }
    if (my !== run) return;
  }
  resTo(rk); nar.end('Lección completada · pasa a la siguiente en unos segundos');
  const last = L.filter(e => e.kind === '$').pop();
  const d = document.createElement('div'); d.className = 'ln'; d.innerHTML = promptFor(last ? last.p : '') + '<span class="car"></span>'; t.appendChild(d); t.scrollTop = t.scrollHeight;
  await wait(2400, my);
  if (my === run && i < m.lessons.length - 1) labPlay(i + 1);
}

/* ---- Resaltado de los bloques de código ---- */
function hlBlock(line, lang) {
  if (lang === 'gi') {
    if (/^\s*#/.test(line)) return '<span class="k-cm">' + esc(line) + '</span>';
    if (/^\s*!/.test(line)) return '<span class="k-ex">' + esc(line) + '</span>';
    return tok(line, /(\s+export-ignore)|(\*\*?|\/)/g, ['k-key', 'k-sp']);
  }
  if (lang === 'yaml') return tok(line, /(#.*$)|(^\s*-?\s*[\w.-]+(?=:))|("[^"]*"|\[[^\]]*\])/g, ['k-cm', 'k-key', 'k-st']);
  if (lang === 'md') { if (/^#/.test(line)) return '<span class="k-h">' + esc(line) + '</span>'; return tok(line, /(^- )|(\b(?:feat|fix|docs):)/g, ['k-sp', 'k-st']); }
  return esc(line);
}
const codeRows = (code, lang) => code.split('\n').map((l, i) => '<span class="row" style="animation-delay:' + (reduce ? 0 : i * 35) + 'ms"><span class="no">' + (i + 1) + '</span><span>' + (hlBlock(l, lang) || ' ') + '</span></span>').join('');

function blockHtml(b, bi) {
  const h = '<h3 class="bt">' + esc(b.title) + '</h3>';
  if (b.type === 'cards') return '<div class="blk">' + h + '<div class="cardsg">' + b.items.map(([t, d], i) => '<div class="card" style="animation-delay:' + i * 60 + 'ms"><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></div>').join('') + '</div></div>';
  if (b.type === 'tips') return '<div class="blk">' + h + '<ul class="tipl">' + b.items.map(([t, d]) => '<li><b>' + esc(t) + '</b><span>' + esc(d) + '</span></li>').join('') + '</ul></div>';
  if (b.type === 'table') return '<div class="blk">' + h + '<div class="tablew"><table class="stack"><thead><tr>' + b.head.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map(r => '<tr>' + r.map((v, j) => '<td data-l="' + esc(b.head[j]) + '">' + ((b.cc || []).includes(j) && v ? '<code>' + esc(v) + '</code>' : esc(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></div>';
  if (b.type === 'code') return '<div class="blk">' + h + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') + '<div class="codebox"><div class="codebar"><span>' + esc(b.file) + '</span><button type="button" data-copyblk="' + bi + '">Copiar</button></div><pre>' + codeRows(b.code, b.lang) + '</pre></div></div>';
  if (b.type === 'note') return '<div class="blk"><div class="card notec"><h3 class="bt">' + esc(b.title) + '</h3><p>' + esc(b.text) + '</p>' + (b.href ? '<a class="btn gold" href="' + esc(b.href) + '"' + (/^https?:/.test(b.href) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(b.label) + '</a><p class="desc" style="margin-top:8px">' + esc(b.href) + '</p>' : '') + '</div></div>';
  if (b.type === 'csslive') return '<div class="blk">' + h + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') + '<div class="cl" data-csslive="' + bi + '"><div class="cl-ed"><div class="cl-bar"><span>styles.css</span><span class="cl-step"></span></div><pre class="cl-code"></pre></div><div class="cl-pv"><div class="cl-bar"><span>Vista previa</span><span class="cl-tg"><button type="button" data-cv="movil">📱 Móvil</button><button type="button" data-cv="pc" class="on">🖥 Ordenador</button><button type="button" data-cv="tema">🌙 Modo oscuro</button></span></div><div class="cl-frame"><iframe title="Vista previa de la página" sandbox="allow-same-origin"></iframe></div></div><div class="cl-nar"><div class="cl-steps">' + b.steps.map((x, i) => '<button type="button" data-cs="' + i + '">' + (i + 1) + '. ' + esc(x[0]) + '</button>').join('') + '</div><div class="cl-say" aria-live="polite"></div><div class="cl-ctl"><button type="button" data-cc="play" class="pri">Pausar</button><button type="button" data-cc="again">Empezar de nuevo</button></div></div></div></div>';
  if (b.type === 'lhfix') { const CATS = ['Performance', 'Accessibility', 'Best Practices', 'SEO']; return '<div class="blk">' + h + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') + '<div class="lf" data-lhfix="' + bi + '"><div class="lf-rep"><div class="lf-bar"><span>Lighthouse · mi-web · móvil</span><span class="gh-sim">Simulación</span></div><div class="lf-gs">' + CATS.map((c, i) => '<div class="lf-g" data-g="' + i + '"><span class="lf-ring"><b>' + b.start[i] + '</b></span><small>' + c + '</small></div>').join('') + '</div><div class="lf-list"><p class="lf-h">Sugerencias para mejorar</p>' + b.steps.map((x, k) => '<button type="button" class="lf-it ' + x.sev + '" data-ls="' + k + '"><i class="ic"></i><span class="t">' + esc(x.en) + '</span><small>' + CATS[x.cat] + ' · ' + esc(x.es) + '</small><span class="det">' + esc(x.det) + '</span></button>').join('') + '</div></div><div class="lf-ed"><div class="cl-bar"><span class="lf-file">index.html</span><span class="lf-st"></span></div><pre class="cl-code lf-code"></pre><div class="lf-run" hidden>⟳ Volviendo a medir con Lighthouse…</div></div><div class="cl-nar lf-nar"><div class="cl-say lf-say" aria-live="polite"></div><div class="cl-ctl"><button type="button" data-lc="play" class="pri">Pausar</button><button type="button" data-lc="again">Empezar de nuevo</button></div></div></div></div>'; }
  if (b.type === 'checklist') return '<div class="blk">' + h + '<div class="ck" data-check="' + bi + '"><p class="cnote">' + esc(b.intro || '') + '</p><ul>' + b.items.map(([t, d], i) => '<li><label><input type="checkbox" data-ci="' + i + '"><span><b>' + esc(t) + '</b>' + esc(d) + '</span></label></li>').join('') + '</ul><div class="ck-res" aria-live="polite"><div class="ck-bar"><i></i></div><p></p></div></div></div>';
  if (b.type === 'ghupload') return '<div class="blk">' + h + '<div class="ghup" data-gh="' + bi + '"><ol class="gh-steps">' + b.steps.map(([t, d], i) => '<li><button type="button" data-ghs="' + i + '"><span class="n">' + (i + 1) + '</span><b>' + esc(t) + '</b><span class="d">' + esc(d) + '</span></button></li>').join('') + '</ol><div class="gh-view"><div class="gh-bar"><span class="gh-dots"><i></i><i></i><i></i></span><span class="gh-url">github.com/ana-dev/mi-web</span><span class="gh-sim">Simulación</span></div><div class="gh-screen" aria-live="polite"></div><div class="gh-ctl"><button type="button" data-gha="prev">← Anterior</button><button type="button" data-gha="play" class="pri">Pausar</button><button type="button" data-gha="next">Siguiente →</button><i class="gh-prog"><i></i></i></div></div></div></div>';
  if (b.type === 'promptlab') return plabHtml(b, bi);
  if (b.type === 'photolab') return photoHtml(b);
  if (b.type === 'seolab') return seoHtml(b, bi);
  if (b.type === 'wplab') return wplHtml(b, bi);
  if (b.type === 'rlslab') return rlsHtml(b, bi);
  if (ANIM[b.type]) return ANIM[b.type].html(b, bi);
  if (b.type === 'versus') return '<div class="blk">' + h + '<div class="vs"><div class="card bad"><span class="lbl">Prompt flojo</span><blockquote>' + esc(b.bad[0]) + '</blockquote><p class="desc">' + esc(b.bad[1]) + '</p></div><div class="card good"><span class="lbl">Prompt eficaz</span><blockquote>' + esc(b.good[0]) + '</blockquote><p class="desc">' + esc(b.good[1]) + '</p></div></div></div>';
  return '';
}
function compareHtml(c) {
  const side = (s, cls) => '<div class="card ' + cls + '"><div class="hd"><h3>' + esc(s.name) + '</h3><span class="size">' + esc(s.size) + '</span></div><ul>' + s.files.map(([f, n, x], i) => '<li class="' + (x ? 'x' : '') + '" style="animation-delay:' + (reduce ? 0 : i * 110) + 'ms">' + esc((x ? '⚠ ' : '✓ ') + f) + (n ? '<span>' + esc(n) + '</span>' : '') + '</li>').join('') + '</ul></div>';
  return '<div class="blk"><h3 class="bt">' + esc(c.title) + '</h3><div class="cmp">' + side(c.bad, 'bad') + side(c.good, 'good') + '</div></div>';
}
function metricsHtml(ms) {
  return '<div class="blk"><h3 class="bt">Las cinco métricas de Performance y su peso en la nota</h3><div class="mets">' + ms.map(([a, n, w, g, p]) => '<div class="met"><b>' + esc(a) + '</b><div>' + esc(n) + '<small>' + esc(w) + '</small></div><div class="good">Bueno: ' + esc(g) + '</div><div class="wbar"><i data-w="' + (p / 30 * 100) + '"></i><span>' + p + ' %</span></div></div>').join('') + '</div></div>';
}

/* ---- Constructor de prompt: se elige a la izquierda y la web cambia a la derecha ---- */
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = h => { const [r, g, b] = hex2rgb(h).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + .05) / (lo + .05); };
function flowerSvg(cx, cy, s, petal) { return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">' + [0, 60, 120, 180, 240, 300].map(a => '<ellipse cx="0" cy="-17" rx="9.5" ry="16" transform="rotate(' + a + ')" fill="' + petal + '"/>').join('') + '<circle r="9" fill="#f2b632"/></g>'; }
function plabHtml(b, bi) {
  const grp = (g, items, fn) => '<fieldset class="pl-g"><legend>' + g + '</legend><div class="pl-ch" data-g="' + g[0] + '">' + items.map(fn).join('') + '</div></fieldset>';
  return '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') +
    '<div class="cl pl" data-plab="' + bi + '"><div class="cl-ed pl-ed"><div class="cl-bar"><span>PROMPT-WEB.txt</span><span class="cl-tg"><button type="button" data-pc="copy">Copiar prompt</button></span></div>' +
    '<div class="pl-opts">' +
    grp('Negocio', b.sectors, (s, i) => '<button type="button" data-v="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(s.name) + '</button>') +
    grp('Objetivo', b.goals, (s, i) => '<button type="button" data-v="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(s.name) + '</button>') +
    grp('Paleta', b.palettes, (p, i) => '<button type="button" data-v="' + i + '"' + (i === 0 ? ' class="on"' : '') + '><i class="sw" style="background:' + p.dom[0] + '"></i><i class="sw" style="background:' + p.comp[0] + '"></i><i class="sw" style="background:' + p.acc[0] + '"></i>' + esc(p.name) + '</button>') +
    '</div><pre class="cl-code pl-code" aria-live="off"></pre></div>' +
    '<div class="cl-pv pl-pv"><div class="cl-bar"><span>Vista previa · mi-web</span><span class="cl-tg"><button type="button" data-pv="movil">📱 Móvil</button><button type="button" data-pv="pc" class="on">🖥 Ordenador</button><button type="button" data-pv="reg">Ver 40-40-20</button></span></div>' +
    '<div class="pl-view"><div class="pl-web"></div></div><div class="pl-meter"></div></div></div></div>';
}
function plabPrompt(b, s, g, p) {
  return ['Quiero crear una web de ' + s.name.toLowerCase() + ' en una sola pagina.', '',
    'CONTEXTO', '- Que ofrezco: ' + s.ofrece, '- Publico: ' + s.publico, '- Mensaje: ' + s.mensaje, '- Accion principal del visitante: ' + g.accion, '',
    'ESTRUCTURA (en este orden)', '1. Portada: titular, una frase y un boton "' + g.short + '".', '2. Servicios: tres tarjetas (' + s.servs.join(', ') + ').', '3. Galeria: tres fotos reales con texto alternativo.', '4. Opiniones: dos frases cortas.', '5. Contacto: boton "' + g.cta + '", telefono y direccion.', '',
    'COLORES (regla 40-40-20, colores complementarios: ' + p.name.toLowerCase() + ')', '- 40% dominante: ' + p.dom[0] + ' en cabecera y portada', '- 40% complementario: ' + p.comp[0] + ' en secciones y tarjetas', '- 20% acento: ' + p.acc[0] + ' en botones y llamada final', '- Variables CSS y contraste del texto de 4.5 o mas.', '',
    'TEXTOS', '- Solo lo imprescindible. Lo largo, en paginas aparte con enlace "Saber mas".', '',
    'FOTOS', '- Buena calidad y composicion: regla de tercios, luz natural, un protagonista.', '- WebP con alt, width y height.', '',
    'SEO', '- title de 50 a 60 caracteres con "' + s.name.toLowerCase() + '" al principio y meta description de unos 150.', '- Open Graph con imagen de 1200 por 630, robots.txt y sitemap.xml. Sin meta keywords.', '- charset, viewport, robots con max-snippet:-1 y max-image-preview:large, canonical y favicon de 48 pixeles.', '',
    'Antes de empezar, hazme las preguntas que necesites.'].join('\n');
}
function plabWeb(s, g, p, mobile) {
  const v = '--d:' + p.dom[0] + ';--di:' + p.dom[1] + ';--c:' + p.comp[0] + ';--ci:' + p.comp[1] + ';--a:' + p.acc[0] + ';--ai:' + p.acc[1];
  return '<div class="plw" style="' + v + '"><div class="plw-d" data-p="40 %"><div class="plw-top"><b>' + esc(s.brand) + '</b><span>Inicio · Servicios · Contacto</span></div><div class="plw-hero"><div><h4>' + esc(s.titular) + '</h4><p>' + esc(s.sub) + '</p><span class="plw-btn">' + esc(g.short) + '</span></div>' +
    '<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" rx="8" fill="rgba(255,255,255,.14)"/><line x1="0" y1="86" x2="160" y2="86" stroke="rgba(255,255,255,.35)" stroke-width="2"/>' + flowerSvg(108, 40, .9, p.acc[0]) + '<rect x="100" y="64" width="16" height="22" rx="4" fill="' + p.comp[0] + '"/></svg></div></div>' +
    '<div class="plw-c" data-p="40 %"><h5>Servicios</h5><div class="plw-cards">' + s.servs.map(x => '<div><i></i><b>' + esc(x) + '</b><span>Una linea clara.</span></div>').join('') + '</div><p class="plw-op">“' + esc(s.ops[0]) + '”</p></div>' +
    '<div class="plw-a" data-p="20 %"><b>' + esc(g.cta) + '</b><span class="plw-btn2">Saber mas</span></div></div>';
}
function bindPromptLab(root, b) {
  const sel = { Negocio: 0, Objetivo: 0, Paleta: 0 }, names = ['Negocio', 'Objetivo', 'Paleta'];
  const code = root.querySelector('.pl-code'), web = root.querySelector('.pl-web'), meter = root.querySelector('.pl-meter'), view = root.querySelector('.pl-view');
  let my = 0, text = '';
  const hl = t => t.split('\n').map(l => /^[A-Z][A-Z ]+( \(.*\))?$/.test(l) ? '<i class="s">' + esc(l) + '</i>' : esc(l).replace(/(#[0-9a-fA-F]{6})/g, '<i class="v">$1</i>').replace(/\b(40%|20%)/g, '<i class="p">$1</i>')).join('\n');
  const cur = () => [b.sectors[sel.Negocio], b.goals[sel.Objetivo], b.palettes[sel.Paleta]];
  const ratio = (a, c) => contrast(a, c).toFixed(1).replace('.', ',');
  function paint() {
    const [s, g, p] = cur(), mob = view.classList.contains('movil');
    web.innerHTML = plabWeb(s, g, p, mob);
    const rows = [['Dominante', p.dom], ['Complementario', p.comp], ['Acento', p.acc]], pc = [40, 40, 20];
    meter.innerHTML = '<div class="pl-bar" role="img" aria-label="40 % dominante, 40 % complementario, 20 % acento">' + rows.map((r, i) => '<span style="flex:' + pc[i] + ';background:' + r[1][0] + ';color:' + r[1][1] + '">' + pc[i] + ' %</span>').join('') + '</div><ul class="pl-leg">' + rows.map((r, i) => '<li><i class="sw" style="background:' + r[1][0] + '"></i><b>' + pc[i] + ' % ' + r[0] + '</b> <code>' + r[1][0] + '</code> <span class="' + (contrast(r[1][0], r[1][1]) >= 4.5 ? 'ok' : 'ko') + '">texto ' + ratio(r[1][0], r[1][1]) + ':1 ' + (contrast(r[1][0], r[1][1]) >= 4.5 ? '✓' : '✗') + '</span></li>').join('') + '</ul>';
  }
  async function type() {
    const run = ++my, [s, g, p] = cur(); text = plabPrompt(b, s, g, p);
    paint();
    for (let k = 0; k <= text.length; k += 7) { if (run !== my) return; code.innerHTML = hl(text.slice(0, k)) + '<span class="car"></span>'; code.scrollTop = code.scrollHeight; await sleep(14 / speed); }
    if (run === my) { code.innerHTML = hl(text); code.scrollTop = 0; }
  }
  root.addEventListener('click', e => {
    const o = e.target.closest('.pl-ch button');
    if (o) { const grp = names.find(n => n[0] === o.parentNode.dataset.g); sel[grp] = +o.dataset.v; o.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === o)); type(); return; }
    const c = e.target.closest('[data-pc=copy]'); if (c) { copyText(text, c); return; }
    const v = e.target.closest('[data-pv]');
    if (v) {
      if (v.dataset.pv === 'reg') { const on = !web.classList.contains('reg'); web.classList.toggle('reg', on); v.classList.toggle('on', on); return; }
      root.querySelectorAll('[data-pv=movil],[data-pv=pc]').forEach(x => x.classList.toggle('on', x === v)); view.classList.toggle('movil', v.dataset.pv === 'movil');
    }
  });
  type();
}

/* ---- Metadatos de SEO: se escribe a la izquierda y se ve cómo saldrá en Google y en WhatsApp ---- */
const seoNorm = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function seoHtml(b, bi) {
  return '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') +
    '<div class="cl se" data-seo="' + bi + '"><div class="cl-ed se-ed"><div class="cl-bar"><span>index.html · &lt;head&gt;</span><span class="cl-tg"><button type="button" data-sc="copy">Copiar código</button></span></div>' +
    '<div class="se-f"><label>Palabra clave principal<input data-f="kw" value="' + esc(b.kw) + '"></label>' +
    '<label><span>Título de la página (title) <b class="se-n" data-n="t"></b></span><input data-f="t" maxlength="90" value="' + esc(b.title_) + '"></label>' +
    '<label><span>Descripción de la página <b class="se-n" data-n="d"></b></span><textarea data-f="d" rows="3" maxlength="220">' + esc(b.desc) + '</textarea></label></div>' +
    '<pre class="cl-code se-code"></pre></div>' +
    '<div class="cl-pv se-pv"><div class="cl-bar"><span>Así se verá</span><span class="cl-tg"><button type="button" data-sv="g" class="on">Google</button><button type="button" data-sv="w">WhatsApp</button></span></div>' +
    '<div class="se-view"><div class="se-g"></div><div class="se-w" hidden></div></div><ul class="se-check" aria-live="polite"></ul></div></div></div>';
}
function bindSeo(root, b) {
  const $f = k => root.querySelector('[data-f=' + k + ']'), code = root.querySelector('.se-code'), g = root.querySelector('.se-g'), w = root.querySelector('.se-w'), chk = root.querySelector('.se-check');
  const cut = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  const q = x => String(x).replace(/"/g, '&quot;');
  const hlc = t => esc(t).replace(/(&lt;\/?)([a-z]+)/g, '$1<i class="s">$2</i>').replace(/(&quot;.*?&quot;)/g, '<i class="v">$1</i>');
  let text = '';
  function upd() {
    const kw = $f('kw').value, t = $f('t').value, d = $f('d').value, dom = b.domain;
    text = ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>' + t + '</title>', '<meta name="description" content="' + q(d) + '">', '<link rel="canonical" href="https://' + dom + '/">', '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">', '<link rel="icon" href="/favicon.ico" sizes="48x48">', '<link rel="icon" href="/favicon.svg" type="image/svg+xml">', '<meta property="og:type" content="website">', '<meta property="og:title" content="' + q(t) + '">', '<meta property="og:description" content="' + q(d) + '">', '<meta property="og:image" content="https://' + dom + '/assets/img/og-image.png">', '<meta name="twitter:card" content="summary_large_image">'].join('\n');
    code.innerHTML = hlc(text);
    const nt = root.querySelector('[data-n=t]'), nd = root.querySelector('[data-n=d]'), okT = t.length >= 30 && t.length <= 60, okD = d.length >= 110 && d.length <= 160;
    nt.textContent = t.length + ' / 60'; nt.className = 'se-n ' + (okT ? 'ok' : 'ko'); nd.textContent = d.length + ' / 160'; nd.className = 'se-n ' + (okD ? 'ok' : 'ko');
    g.innerHTML = '<div class="se-gs"><span class="se-gi">' + esc(b.site[0]) + '</span><div><b>' + esc(b.site) + '</b><small>https://' + esc(dom) + '</small></div></div><div class="se-gt">' + esc(cut(t, 60)) + '</div><div class="se-gd">' + esc(cut(d, 160)) + '</div>';
    w.innerHTML = '<div class="se-wb"><div class="se-wi"><b>' + esc(b.site) + '</b></div><div class="se-wt">' + esc(cut(t, 70)) + '</div><div class="se-wd">' + esc(cut(d, 110)) + '</div><small>' + esc(dom) + '</small></div>';
    const k = seoNorm(kw), pt = seoNorm(t), pd = seoNorm(d);
    const items = [[okT, 'Título de 30 a 60 caracteres (ahora ' + t.length + ')'], [okD, 'Descripción de 110 a 160 caracteres (ahora ' + d.length + ')'], [!!k && pt.startsWith(k), 'La palabra clave está al principio del título'], [!!k && pd.includes(k), 'La palabra clave aparece en la descripción'], [seoNorm(d) !== pt && d.length > 0, 'Título y descripción no repiten lo mismo']];
    chk.innerHTML = items.map(([ok, x]) => '<li class="' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✓ ' : '✗ ') + esc(x) + '</li>').join('');
  }
  root.addEventListener('input', upd);
  root.addEventListener('click', e => {
    const c = e.target.closest('[data-sc=copy]'); if (c) { copyText(text, c); return; }
    const v = e.target.closest('[data-sv]'); if (!v) return;
    root.querySelectorAll('[data-sv]').forEach(x => x.classList.toggle('on', x === v)); g.hidden = v.dataset.sv !== 'g'; w.hidden = v.dataset.sv !== 'w';
  });
  upd();
}

/* ---- WordPress: recorrido práctico por el panel, con mini prácticas en cada sección ---- */
function wplHtml(b, bi) {
  return '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') +
    '<div class="wpl" data-wpl="' + bi + '"><div class="wpl-top"><span>tu-web.infinityfreeapp.com/wp-admin</span><span class="gh-sim">Simulación</span><b class="wpl-prog" aria-live="polite"></b></div>' +
    '<div class="wpl-body"><nav class="wpl-nav" aria-label="Menú del panel de WordPress">' + b.sections.map((s, i) => '<button type="button" data-wi="' + i + '"><span class="wi" aria-hidden="true">' + s.ic + '</span><em>' + esc(s.name) + '</em><i aria-hidden="true"></i></button>').join('') + '</nav><div class="wpl-main"></div></div></div></div>';
}
function bindWpl(root, b) {
  const main = root.querySelector('.wpl-main'), navs = root.querySelectorAll('.wpl-nav button'), prog = root.querySelector('.wpl-prog');
  const done = b.sections.map(s => s.tasks.map(() => false)), total = done.reduce((a, d) => a + d.length, 0);
  const st = { sel: 0, pg: {}, plug: new Set(), perma: 0, style: 0, serif: false, blocks: [{ t: 'h1' }, { t: 'p' }] };
  const BL = { h1: 'Encabezado 1', p: 'Párrafo', img: 'Imagen', btn: 'Botón', cols: 'Columnas' };
  const refresh = () => {
    const n = done.flat().filter(Boolean).length; prog.textContent = n + ' de ' + total + ' tareas';
    navs.forEach((x, i) => { x.classList.toggle('on', i === st.sel); x.classList.toggle('dn', done[i].every(Boolean)); x.setAttribute('aria-current', i === st.sel ? 'page' : 'false'); });
  };
  /* --- mini prácticas --- */
  const wPag = () => '<p class="wpl-q">¿Qué crearías para cada contenido? Toca «Entrada» o «Página».</p><ul class="wpl-pg">' + b.pages.map(([t, k], i) => { const a = st.pg[i]; return '<li class="' + (a ? (a === k ? 'ok' : 'ko') : '') + '"><span class="n">' + esc(t) + '</span><span class="bt2"><button type="button" data-pg="' + i + '" data-v="e" aria-pressed="' + (a === 'e') + '">Entrada</button><button type="button" data-pg="' + i + '" data-v="p" aria-pressed="' + (a === 'p') + '">Página</button></span><small>' + (a ? (a === k ? '✓ Correcto' : '✗ Era ' + (k === 'p' ? 'una página' : 'una entrada')) : '') + '</small></li>'; }).join('') + '</ul><p class="wpl-hint"><b>Entradas</b>: novedades con fecha, categorías y comentarios (el blog). <b>Páginas</b>: contenido fijo que cuelga del menú.</p>';
  const blkChecks = () => {
    const h = st.blocks.filter(x => x.t === 'h1').length, im = st.blocks.filter(x => x.t === 'img'), bt = st.blocks.some(x => x.t === 'btn');
    return [[h === 1, 'Un único Encabezado 1 (ahora ' + h + ')'], [im.length > 0 && im.every(x => (x.alt || '').trim().length > 2), 'Cada imagen tiene texto alternativo (y hay al menos una)'], [bt, 'Hay un botón que lleva a la acción']];
  };
  const blkCanvas = () => st.blocks.map((x, i) => '<div class="wpl-bk ' + x.t + '"><span class="tag">' + BL[x.t] + '</span><button type="button" class="rm" data-brm="' + i + '" aria-label="Quitar bloque ' + BL[x.t] + '">×</button>' +
    (x.t === 'h1' ? '<h5>Flores de temporada</h5>' : x.t === 'p' ? '<p>Ramos frescos cada mañana, hechos a mano en el barrio.</p>' : x.t === 'img' ? '<div class="ph"></div><label>Texto alternativo<input data-balt="' + i + '" value="' + esc(x.alt || '') + '" placeholder="Describe la foto para quien no la ve"></label>' : x.t === 'btn' ? '<span class="fb">Reservar un ramo</span>' : '<div class="two"><span></span><span></span></div>') + '</div>').join('') || '<p class="wpl-hint">La página está vacía. Añade bloques con los botones de arriba.</p>';
  const blkRes = () => { const c = blkChecks(); return c.map(([ok, t]) => '<li class="' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✓ ' : '✗ ') + esc(t) + '</li>').join(''); };
  const wBlk = () => '<div class="wpl-add" role="group" aria-label="Añadir bloque">' + Object.keys(BL).map(k => '<button type="button" data-badd="' + k + '">+ ' + BL[k] + '</button>').join('') + '</div><div class="wpl-canvas">' + blkCanvas() + '</div><ul class="wpl-chk" aria-live="polite">' + blkRes() + '</ul>';
  const stl = () => b.styles[st.style], fnt = () => st.serif ? 'Georgia,"Times New Roman",serif' : 'Inter,Arial,sans-serif';
  const wSty = () => { const s = stl(), c1 = contrast(s.bg, s.ink), c2 = contrast(s.ac, s.aci), f = (v) => v.toFixed(1).replace('.', ',');
    return '<div class="wpl-sty" role="group" aria-label="Estilos">' + b.styles.map((x, i) => '<button type="button" data-sty="' + i + '" class="' + (i === st.style ? 'on' : '') + '"><i style="background:' + x.bg + '"></i><i style="background:' + x.ink + '"></i><i style="background:' + x.ac + '"></i>' + esc(x.n) + '</button>').join('') +
      '<button type="button" data-ser="1" class="' + (st.serif ? 'on' : '') + '">' + (st.serif ? 'Letra con serifa' : 'Letra sin serifa') + '</button></div>' +
      '<div class="wpl-pvw" style="background:' + s.bg + ';color:' + s.ink + ';font-family:' + fnt() + '"><b class="nm">Flora · floristería</b><h5>Flores de temporada</h5><p>Ramos frescos cada mañana, hechos a mano en el barrio.</p><span class="fb" style="background:' + s.ac + ';color:' + s.aci + '">Reservar un ramo</span></div>' +
      '<ul class="wpl-chk"><li class="' + (c1 >= 4.5 ? 'ok' : 'ko') + '">' + (c1 >= 4.5 ? '✓ ' : '✗ ') + 'Contraste del texto: ' + f(c1) + ' a 1 (mínimo 4,5)</li><li class="' + (c2 >= 4.5 ? 'ok' : 'ko') + '">' + (c2 >= 4.5 ? '✓ ' : '✗ ') + 'Contraste del botón: ' + f(c2) + ' a 1 (mínimo 4,5)</li></ul>'; };
  const wPlug = () => { const on = b.plugins.filter((_, i) => st.plug.has(i)), n = on.length, w = on.reduce((a, p) => a + p[2], 0), bad = on.filter(p => p[3] === 'bad'), lv = w <= 7 ? ['Ligera', 'ok'] : w <= 12 ? ['Normal', 'mid'] : ['Lenta', 'ko'];
    return '<ul class="wpl-pl">' + b.plugins.map(([t, d, , k], i) => '<li class="' + (k === 'bad' ? 'bad' : '') + (st.plug.has(i) ? ' on' : '') + '"><div><b>' + esc(t) + '</b><small>' + esc(d) + '</small></div><button type="button" data-pl="' + i + '" aria-pressed="' + st.plug.has(i) + '">' + (st.plug.has(i) ? 'Desactivar' : 'Activar') + '</button></li>').join('') + '</ul>' +
      '<div class="wpl-meter"><span>Plugins activos: <b>' + n + '</b></span><span class="lv ' + lv[1] + '">Web ' + lv[0].toLowerCase() + '</span><span class="bar"><i style="width:' + Math.min(100, w * 100 / 18) + '%"></i></span></div>' +
      '<p class="wpl-hint" aria-live="polite">' + (bad.length ? '⚠ ' + esc(bad[0][4]) : n > 6 ? 'Demasiados plugins: cada uno añade código y consultas. En un plan gratuito se nota enseguida.' : n === 0 ? 'Activa los que te harían falta de verdad.' : 'Buen equilibrio: pocos plugins y todos con un motivo.') + '</p>'; };
  const wPer = () => '<div class="wpl-per" role="radiogroup" aria-label="Estructura de los enlaces permanentes">' + b.perma.map(([n, u], i) => '<label class="' + (i === st.perma ? 'on' : '') + '"><input type="radio" name="wpper" data-per="' + i + '"' + (i === st.perma ? ' checked' : '') + '><span><b>' + esc(n) + '</b><code>' + esc(u) + '</code></span></label>').join('') + '</div>' +
    '<div class="wpl-ser"><small>floristeria-flora.es › ' + esc(b.perma[st.perma][1].replace(/^\//, '')) + '</small><b>Rosas de temporada | Flora</b></div><p class="wpl-hint" aria-live="polite">' + esc(b.perma[st.perma][2]) + '</p>';
  const W = { paginas: wPag, bloques: wBlk, estilos: wSty, plugins: wPlug, enlaces: wPer };
  const draw = () => {
    const s = b.sections[st.sel];
    main.innerHTML = '<h4>' + s.ic + ' ' + esc(s.name) + '</h4><p class="wpl-say">' + esc(s.say) + '</p>' + (s.w ? '<div class="wpl-w">' + W[s.w]() + '</div>' : '') +
      '<div class="wpl-t"><b>Practica en tu WordPress</b><ul>' + s.tasks.map((t, i) => '<li><label><input type="checkbox" data-t="' + i + '"' + (done[st.sel][i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>').join('') + '</ul></div>' +
      (st.sel < b.sections.length - 1 ? '<button type="button" class="wpl-nx" data-nx="1">Siguiente: ' + esc(b.sections[st.sel + 1].name) + ' →</button>' : '<p class="wpl-fin">' + (done.flat().every(Boolean) ? '🎉 ¡Recorrido completo! Tu WordPress está bien montado.' : 'Marca todas las tareas para completar el recorrido.') + '</p>');
    refresh();
  };
  const redraw = () => { const w = main.querySelector('.wpl-w'); if (w) w.innerHTML = W[b.sections[st.sel].w](); };
  root.querySelector('.wpl-nav').addEventListener('click', e => { const x = e.target.closest('[data-wi]'); if (x) { st.sel = +x.dataset.wi; draw(); } });
  main.addEventListener('click', e => {
    const t = e.target, q = a => t.closest('[' + a + ']');
    let x;
    if ((x = q('data-pg'))) { st.pg[x.dataset.pg] = x.dataset.v; redraw(); return; }
    if ((x = q('data-badd'))) { st.blocks.push({ t: x.dataset.badd, alt: '' }); redraw(); return; }
    if ((x = q('data-brm'))) { st.blocks.splice(+x.dataset.brm, 1); redraw(); return; }
    if ((x = q('data-sty'))) { st.style = +x.dataset.sty; redraw(); return; }
    if (q('data-ser')) { st.serif = !st.serif; redraw(); return; }
    if ((x = q('data-pl'))) { const i = +x.dataset.pl; st.plug.has(i) ? st.plug.delete(i) : st.plug.add(i); redraw(); return; }
    if (q('data-nx')) { st.sel++; draw(); main.scrollIntoView({ block: 'nearest' }); }
  });
  main.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.per != null) { st.perma = +t.dataset.per; redraw(); return; }
    if (t.dataset.t != null) { done[st.sel][+t.dataset.t] = t.checked; refresh(); const f = main.querySelector('.wpl-fin'); if (f) f.textContent = done.flat().every(Boolean) ? '🎉 ¡Recorrido completo! Tu WordPress está bien montado.' : 'Marca todas las tareas para completar el recorrido.'; }
  });
  main.addEventListener('input', e => { const t = e.target; if (t.dataset.balt != null) { st.blocks[+t.dataset.balt].alt = t.value; const l = main.querySelector('.wpl-chk'); if (l) l.innerHTML = blkRes(); } });
  draw();
}

/* ---- RLS: la misma tabla vista por tres usuarios, con el interruptor de seguridad ---- */
function rlsHtml(b, bi) {
  return '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') +
    '<div class="rls" data-rls="' + bi + '"><div class="rls-ctl"><div role="radiogroup" aria-label="Estado de la seguridad">' +
    b.modes.map((m, i) => '<button type="button" role="radio" data-rm="' + i + '" aria-checked="false">' + esc(m[0]) + '</button>').join('') + '</div>' +
    '<div role="radiogroup" aria-label="Quién mira la tabla">' + b.users.map((u, i) => '<button type="button" role="radio" data-ru="' + i + '" aria-checked="false">' + u[2] + ' ' + esc(u[1]) + '</button>').join('') + '</div></div>' +
    '<div class="rls-bd"><div class="rls-tb"><div class="rls-h"><b>Tabla pedidos</b><span class="rls-who"></span></div><div class="rls-rows"></div><p class="rls-v" aria-live="polite"></p></div>' +
    '<div class="rls-sq"><div class="cl-bar"><span>SQL en Supabase</span><span class="cl-tg"><button type="button" data-rc="copy">Copiar</button></span></div><pre class="cl-code"></pre></div></div></div></div>';
}
function bindRls(root, b) {
  const st = { m: 0, u: 0 }, rows = root.querySelector('.rls-rows'), v = root.querySelector('.rls-v'), who = root.querySelector('.rls-who'), pre = root.querySelector('pre');
  const sql = ['-- RLS apagado: la tabla esta abierta a todos\nalter table pedidos disable row level security;', '-- RLS encendido y sin politicas: nadie puede leer\nalter table pedidos enable row level security;', b.sql];
  const draw = () => {
    const u = b.users[st.u], see = st.m === 0 ? b.rows : st.m === 1 ? [] : b.rows.filter(r => r[1] === u[0]);
    root.querySelectorAll('[data-rm]').forEach((x, i) => x.setAttribute('aria-checked', i === st.m));
    root.querySelectorAll('[data-ru]').forEach((x, i) => x.setAttribute('aria-checked', i === st.u));
    who.textContent = 'Ve ' + u[2] + ' ' + u[1];
    rows.innerHTML = b.rows.map(r => { const ok = see.includes(r); return '<div class="rls-r ' + (ok ? 'on' : 'off') + (st.m === 0 && r[1] !== u[0] ? ' leak' : '') + '"><span>' + r[0] + '</span><span>' + esc(r[1]) + '</span><span>' + esc(r[2]) + '</span></div>'; }).join('');
    v.className = 'rls-v ' + b.modes[st.m][2]; v.textContent = b.modes[st.m][1].replace('{n}', see.length);
    pre.textContent = sql[st.m];
  };
  root.addEventListener('click', e => {
    const m = e.target.closest('[data-rm]'), u = e.target.closest('[data-ru]'), c = e.target.closest('[data-rc=copy]');
    if (m) st.m = +m.dataset.rm; else if (u) st.u = +u.dataset.ru; else if (c) { copyText(sql[st.m], c); return; } else return;
    draw();
  });
  draw();
}

/* ======================================================================
   Laboratorios animados. Cada uno es un tipo de bloque: ANIM[tipo] = { html, bind }.
   Los comandos y salidas de terminal van sin tildes. Los textos explicativos pueden llevarlas.
   ====================================================================== */
const ANIM = {};
const alBox = (b, inner) => '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') + inner + '</div>';
const alRoot = (t, bi, inner) => '<div class="al al-' + t + '" data-anim="' + t + '" data-bi="' + bi + '">' + inner + '</div>';
const alCtl = '<div class="al-ctl"><button type="button" data-a="prev">← Anterior</button><button type="button" data-a="play" class="pri">▶ Reproducir</button><button type="button" data-a="next">Siguiente →</button><button type="button" data-a="reset">Reiniciar</button><span class="al-st" aria-live="polite"></span></div>';
function alStep(root, n, draw, ms) {
  let st = 0, tm = null; const N = () => typeof n === 'function' ? n() : n;
  const pb = () => root.querySelector('[data-a=play]');
  const set = i => { st = Math.max(0, Math.min(N() - 1, i)); draw(st); root.querySelector('.al-st').textContent = 'Paso ' + (st + 1) + ' de ' + N(); };
  const stop = () => { clearInterval(tm); tm = null; if (pb()) pb().textContent = '▶ Reproducir'; };
  const play = () => {
    if (tm) { stop(); return; }
    if (st >= N() - 1) set(0);
    pb().textContent = '⏸ Pausar';
    tm = setInterval(() => { if (!root.isConnected || st >= N() - 1) { stop(); return; } set(st + 1); }, ms || 2800);
  };
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
    if (k === 'prev') { stop(); set(st - 1); } else if (k === 'next') { stop(); set(st + 1); } else if (k === 'reset') { stop(); set(0); } else if (k === 'play') play();
  });
  set(0);
}
let alTy = 0;
function alType(el, text) {
  const my = ++alTy; el.textContent = '';
  if (!text) return;
  let i = 0; const t = setInterval(() => { if (my !== alTy || !el.isConnected) { clearInterval(t); return; } el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, 22);
}

/* ---- Git: cuatro zonas por las que viaja un archivo ---- */
ANIM.gitzones = {
  html: (b, bi) => alBox(b, alRoot('gitzones', bi,
    '<div class="gz-w"><div class="gz"><div class="gz-z"><b>💻 Carpeta de trabajo</b><small>Tus archivos</small></div><div class="gz-z"><b>📋 Staging</b><small>Preparado para el commit</small></div><div class="gz-z"><b>🗄 Repositorio local</b><small>La carpeta .git</small><div class="gz-c" data-c="l"></div></div><div class="gz-z"><b>☁ GitHub</b><small>Repositorio remoto</small><div class="gz-c" data-c="r"></div></div><span class="gz-tk">index.html</span></div></div>' +
    '<div class="al-cmd"><span class="pr">$</span><code></code></div><p class="al-say" aria-live="polite"></p>' + alCtl)),
  bind(root) {
    const S = [
      ['', 'Tienes index.html en tu carpeta de trabajo, igual que en el último commit. Todo está limpio.', 0, 'ok', 'index.html'],
      ['', 'Editas index.html. Git ve que ha cambiado, pero todavía no lo ha guardado en ningún sitio.', 0, 'mod', 'index.html ✎ modificado'],
      ['git add index.html', 'git add lo pasa al área de preparación (staging): tú eliges qué cambios entrarán en el próximo commit.', 1, 'stg', 'index.html + preparado'],
      ['git commit -m "feat: portada nueva"', 'git commit saca una foto permanente en el repositorio local, con un mensaje. Todavía solo está en tu ordenador.', 2, 'com', 'index.html ● guardado'],
      ['git push', 'git push envía tus commits a GitHub. Desde ahora tu equipo y GitHub Pages pueden verlos.', 3, 'rem', 'index.html ☁ publicado'],
      ['git pull', 'Luis subió un cambio a GitHub. git pull lo trae a tu ordenador y lo mezcla con tu carpeta de trabajo.', 0, 'ok', 'index.html (actualizado)']
    ];
    const tk = root.querySelector('.gz-tk'), cl = root.querySelector('[data-c=l]'), cr = root.querySelector('[data-c=r]'), say = root.querySelector('.al-say');
    alStep(root, S.length, i => {
      const [cmd, txt, z, cls, lab] = S[i];
      tk.style.setProperty('--z', z); tk.className = 'gz-tk ' + cls; tk.textContent = lab; say.textContent = txt; alType(root.querySelector('.al-cmd code'), cmd);
      root.querySelectorAll('.gz-z').forEach((x, k) => x.classList.toggle('on', k === z));
      const mine = '<i>a1b2c3 feat: portada nueva</i>', luis = '<i class="nw">f4e5d6 fix: telefono (Luis)</i>';
      cl.innerHTML = (i >= 3 ? mine : '') + (i >= 5 ? luis : ''); cr.innerHTML = (i >= 4 ? mine : '') + (i >= 5 ? luis : '');
    });
  }
};

/* ---- Git: ramas que se separan y se fusionan ---- */
ANIM.gitbranches = {
  html: (b, bi) => alBox(b, alRoot('gitbranches', bi,
    '<div class="gb-w"><svg class="gb" viewBox="0 0 580 190" role="img" aria-label="Historial de commits con una rama que se separa de main y se fusiona después"></svg></div><div class="al-cmd"><span class="pr">$</span><code></code></div><p class="al-say" aria-live="polite"></p>' + alCtl)),
  bind(root) {
    const M = 50, R = 135;
    const C = [['a', 40, M, 0], ['b', 130, M, 0], ['c', 220, M, 0], ['d', 310, R, 2], ['e', 400, R, 3], ['f', 310, M, 4], ['g', 490, M, 5]];
    const Lns = [[40, M, 130, M, 0], [130, M, 220, M, 0], [220, M, 310, R, 2], [310, R, 400, R, 3], [220, M, 310, M, 4], [310, M, 490, M, 5], [400, R, 490, M, 5]];
    const S = [
      ['', 'main tiene tres commits (a, b y c). La web funciona y está publicada: no queremos romperla.', 'HEAD → main', 220, M],
      ['git switch -c nueva-seccion', 'Creas una rama. Es un camino paralelo que nace del último commit y no toca main.', 'HEAD → nueva-seccion', 220, M],
      ['git commit -m "feat: seccion contacto"', 'Trabajas en la rama: el commit d solo existe en nueva-seccion.', 'HEAD → nueva-seccion', 310, R],
      ['git commit -m "feat: formulario"', 'Otro commit en la rama (e). main sigue igual, protegida.', 'HEAD → nueva-seccion', 400, R],
      ['git switch main', 'Mientras tanto alguien corrige un detalle en main (commit f). Las dos historias avanzan por separado.', 'HEAD → main', 310, M],
      ['git merge nueva-seccion', 'Fusionas: Git une las dos historias en un commit nuevo (g) que contiene el trabajo de ambas.', 'HEAD → main', 490, M],
      ['git branch -d nueva-seccion', 'Borras la rama ya fusionada. El trabajo sigue en main; solo desaparece la etiqueta.', 'HEAD → main', 490, M]
    ];
    const svg = root.querySelector('.gb'), say = root.querySelector('.al-say');
    alStep(root, S.length, i => {
      const [cmd, txt, head, hx, hy] = S[i];
      let h = '<text x="6" y="' + (M + 40) + '" class="gb-l">main</text>';
      Lns.forEach(([a, b, c, d, at]) => { if (at <= i) h += '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" class="gb-ln' + (at === i ? ' nw' : '') + (b === R || d === R ? ' br' : '') + '"/>'; });
      C.forEach(([id, x, y, at]) => { if (at <= i) h += '<g class="gb-c' + (at === i ? ' nw' : '') + (y === R ? ' br' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="15"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle">' + id + '</text></g>'; });
      if (i >= 1 && i <= 5) h += '<g class="gb-tag"><rect x="' + (i >= 3 ? 340 : 250) + '" y="' + (R + 22) + '" width="140" height="22" rx="11"/><text x="' + (i >= 3 ? 410 : 320) + '" y="' + (R + 37) + '" text-anchor="middle">nueva-seccion</text></g>';
      h += '<g class="gb-hd" style="transform:translate(' + hx + 'px,' + (hy - 30) + 'px)"><rect x="-62" y="-14" width="124" height="22" rx="11"/><text y="1" text-anchor="middle">' + head + '</text></g>';
      svg.innerHTML = h; say.textContent = txt; alType(root.querySelector('.al-cmd code'), cmd);
    });
  }
};

/* ---- Terminal: tuberías y redirecciones con datos que fluyen ---- */
ANIM.pipelab = {
  html: (b, bi) => alBox(b, alRoot('pipelab', bi,
    '<div class="pp-ch" role="group" aria-label="Elige un ejemplo">' + b.presets.map((p, i) => '<button type="button" data-pp="' + i + '">' + esc(p.name) + '</button>').join('') + '</div>' +
    '<div class="al-cmd"><span class="pr">$</span><code class="pp-cmd"></code></div><div class="pp-row"></div><p class="al-say" aria-live="polite"></p><div class="al-ctl"><button type="button" data-a="run" class="pri">▶ Ejecutar de nuevo</button></div>')),
  bind(root, b) {
    const row = root.querySelector('.pp-row'), say = root.querySelector('.al-say'); let sel = 0, tm = [];
    const run = () => {
      tm.forEach(clearTimeout); tm = []; const p = b.presets[sel];
      root.querySelectorAll('[data-pp]').forEach((x, i) => x.classList.toggle('on', i === sel));
      root.querySelector('.pp-cmd').textContent = p.cmd;
      let h = '';
      p.stages.forEach((s, i) => { h += (i ? '<span class="pp-ar" data-i="' + i + '">' + (s.op || '|') + '</span>' : '') + '<div class="pp-st" data-i="' + i + '"><b>' + esc(s.c) + '</b><ul>' + s.out.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul></div>'; });
      if (p.file) h += '<span class="pp-ar" data-i="' + p.stages.length + '">' + p.file.op + '</span><div class="pp-st pp-f" data-i="' + p.stages.length + '"><b>📄 ' + esc(p.file.name) + '</b><ul>' + p.file.lines.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul></div>';
      row.innerHTML = h; say.textContent = '';
      const n = p.stages.length + (p.file ? 1 : 0);
      for (let i = 0; i < n; i++) tm.push(setTimeout(() => { row.querySelectorAll('[data-i="' + i + '"]').forEach(x => x.classList.add('show')); }, 400 + i * 900));
      tm.push(setTimeout(() => { say.textContent = p.ex; }, 400 + n * 900));
    };
    root.addEventListener('click', e => {
      const x = e.target.closest('[data-pp]'); if (x) { sel = +x.dataset.pp; run(); return; }
      if (e.target.closest('[data-a=run]')) run();
    });
    run();
  }
};

/* ---- Cómo viaja una web: navegador, DNS y servidor ---- */
ANIM.webflow = {
  html: (b, bi) => alBox(b, alRoot('webflow', bi,
    '<div class="wf-ch" role="group" aria-label="Dónde está la web"><button type="button" data-wm="0" class="on">🌍 En Internet (hosting)</button><button type="button" data-wm="1">💻 En tu ordenador (localhost)</button></div>' +
    '<div class="wf-w"><svg class="wf" viewBox="-40 0 680 210" role="img" aria-label="Recorrido de una petición web"></svg></div><div class="al-cmd"><span class="pr">›</span><code></code></div><p class="al-say" aria-live="polite"></p>' + alCtl)),
  bind(root, b) {
    const MODES = [
      { nodes: ['🖥 Tu navegador', '📒 DNS (la agenda)', '🗄 Servidor del hosting'], steps: [
        [-1, -1, '', 'Escribes la dirección de tu web y pulsas Intro. El navegador solo conoce el nombre, no sabe dónde está.', 'mesacreativa-curso.infinityfreeapp.com'],
        [0, 1, '¿Qué IP tiene este nombre?', 'Primero pregunta al DNS, la agenda de internet que convierte nombres en números.', ''],
        [1, 0, 'Es la 203.0.113.25', 'El DNS responde con la dirección IP del servidor. Un cambio de DNS puede tardar horas en llegar a todos.', ''],
        [0, 2, 'GET /  (dame la portada)', 'Con la IP, el navegador pide la página al servidor del hosting.', ''],
        [2, 0, 'index.html + CSS + imágenes', 'El servidor busca index.html dentro de htdocs y lo devuelve. Si no existe, enseña la página de bienvenida.', ''],
        [-1, -1, '', 'El navegador lee el HTML, pide también el CSS y las imágenes y dibuja tu página. Ese recorrido dura menos de un segundo.', '✔ Web visible']
      ], file: 'htdocs/index.html' },
      { nodes: ['🖥 Tu navegador', '🏠 localhost = tu propio equipo', '⚙ Apache de WampServer'], steps: [
        [-1, -1, '', 'Escribes http://localhost/mi-web. La palabra localhost significa «este mismo ordenador».', 'http://localhost/mi-web'],
        [0, 1, 'localhost = 127.0.0.1', 'No hace falta DNS: localhost siempre apunta a tu propio equipo.', ''],
        [1, 2, 'GET /mi-web/', 'La petición no sale de tu ordenador: la recibe Apache, el servidor que instala WampServer.', ''],
        [2, 0, 'index.html + CSS + imágenes', 'Apache busca la carpeta mi-web dentro de C:\\wamp64\\www y devuelve su index.html.', ''],
        [-1, -1, '', 'El navegador dibuja la página. Solo la ves tú: nadie más puede entrar. Por eso se usa para probar antes de publicar.', '✔ Web visible solo para ti']
      ], file: 'www/mi-web/index.html' }
    ];
    const svg = root.querySelector('.wf'), say = root.querySelector('.al-say'), X = [75, 300, 525]; let mode = 0, ctl = null;
    const draw = i => {
      const m = MODES[mode], s = m.steps[i], [f, t, lab, txt, cmd] = s;
      let h = '<line x1="75" y1="95" x2="525" y2="95" class="wf-ln"/>';
      m.nodes.forEach((n, k) => { const act = k === f || k === t; h += '<g class="wf-n' + (act ? ' on' : '') + '" style="transform:translate(' + X[k] + 'px,95px)"><rect x="-66" y="-38" width="132" height="76" rx="14"/><text y="-6" text-anchor="middle">' + n.split(' ')[0] + '</text><text y="16" text-anchor="middle" class="s">' + esc(n.slice(n.indexOf(' ') + 1)) + '</text></g>'; });
      if (i >= m.steps.length - 2 && m.file) h += '<g class="wf-f"><rect x="' + (X[2] - 66) + '" y="140" width="132" height="26" rx="6"/><text x="' + X[2] + '" y="157" text-anchor="middle">' + m.file + '</text></g>';
      if (f >= 0 && t >= 0) h += '<g class="wf-pk" style="transform:translate(' + X[f] + 'px,95px)"><g class="mv" style="--dx:' + (X[t] - X[f]) + 'px"><rect x="' + (-(lab.length * 3.4 + 12)) + '" y="-72" width="' + (lab.length * 6.8 + 24) + '" height="22" rx="11"/><text y="-57" text-anchor="middle">' + esc(lab) + '</text><circle r="9" cy="0"/></g></g>';
      svg.innerHTML = h; say.textContent = txt; alType(root.querySelector('.al-cmd code'), cmd);
    };
    alStep(root, () => MODES[mode].steps.length, draw);
    root.addEventListener('click', e => {
      const x = e.target.closest('[data-wm]'); if (!x) return; mode = +x.dataset.wm;
      root.querySelectorAll('[data-wm]').forEach(y => y.classList.toggle('on', y === x)); root.querySelector('[data-a=reset]').click();
    });
  }
};

/* ---- ¿Dónde publico mi web? Árbol de decisión animado ---- */
ANIM.hostchooser = {
  html: (b, bi) => alBox(b, alRoot('hostchooser', bi, '<div class="hc-path" aria-label="Tus respuestas"></div><div class="hc-card" aria-live="polite"></div>')),
  bind(root, b) {
    const Q = b.tree, path = root.querySelector('.hc-path'), card = root.querySelector('.hc-card'); let trail = [], node = 'q1';
    const draw = () => {
      path.innerHTML = trail.map(t => '<span class="hc-chip">' + esc(t) + '</span>').join('<i>›</i>');
      const q = Q[node];
      if (q.res) card.innerHTML = '<div class="hc-res pop"><span class="lbl">Te conviene</span><h4>' + esc(q.res) + '</h4><p>' + esc(q.why) + '</p>' + (q.next ? '<p class="hc-nx">' + esc(q.next) + '</p>' : '') + '<button type="button" data-hc="reset">Volver a empezar</button></div>';
      else card.innerHTML = '<div class="hc-q pop"><h4>' + esc(q.q) + '</h4><div class="hc-o">' + q.o.map((o, i) => '<button type="button" data-hc="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div>' + (trail.length ? '<button type="button" class="hc-back" data-hc="back">← Volver atrás</button>' : '') + '</div>';
    };
    const hist = [];
    root.addEventListener('click', e => {
      const x = e.target.closest('[data-hc]'); if (!x) return; const k = x.dataset.hc;
      if (k === 'reset') { trail = []; node = 'q1'; hist.length = 0; } else if (k === 'back') { node = hist.pop(); trail.pop(); } else { const o = Q[node].o[+k]; hist.push(node); trail.push(o[0]); node = o[1]; }
      draw();
    });
    draw();
  }
};

/* ---- Canva y otras herramientas: esqueleto de una página, sección a sección ---- */
ANIM.pagebuilder = {
  html: (b, bi) => alBox(b, alRoot('pagebuilder', bi, '<div class="pb-tabs" role="group" aria-label="Elige un ejemplo">' + b.examples.map((x, i) => '<button type="button" data-pbx="' + i + '">' + esc(x.name) + '</button>').join('') + '</div><div class="pb-grid"><div class="pb-wire" aria-label="Esqueleto de la página"></div><div class="pb-info" aria-live="polite"></div></div>')),
  bind(root, b) {
    let ex = 0, sc = 0;
    const wire = root.querySelector('.pb-wire'), info = root.querySelector('.pb-info');
    const draw = () => {
      const x = b.examples[ex], s = x.sections[sc];
      root.querySelectorAll('[data-pbx]').forEach((t, i) => { t.classList.toggle('on', i === ex); t.setAttribute('aria-pressed', String(i === ex)); });
      wire.innerHTML = x.sections.map((q, i) => '<button type="button" class="pb-s' + (i === sc ? ' on' : '') + (i === 0 ? ' hero' : '') + '" data-pbs="' + i + '" aria-pressed="' + (i === sc) + '"><b>' + (i + 1) + '. ' + esc(q[0]) + '</b></button>').join('');
      info.innerHTML = '<p class="pb-goal"><b>Objetivo de la página:</b> ' + esc(x.goal) + '</p><div class="pb-det pop"><h4>' + esc(s[0]) + '</h4><p><b>Qué lleva:</b> ' + esc(s[1]) + '</p><p><b>Ejemplo:</b> ' + esc(s[2]) + '</p></div>' +
        '<div class="pb-pal" aria-label="Paleta sugerida">' + x.palette.map(c => '<span style="background:' + c[0] + ';color:' + c[1] + '">' + c[0] + '</span>').join('') + '</div>' +
        '<p class="pb-cnt">Secciones: <b>' + x.sections.length + '</b> de 10 posibles en el plan gratuito de Canva.</p><p class="pb-tip">' + esc(x.tip) + '</p>';
    };
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-pbx]'), s = e.target.closest('[data-pbs]');
      if (t) { ex = +t.dataset.pbx; sc = 0; draw(); } else if (s) { sc = +s.dataset.pbs; draw(); }
    });
    draw();
  }
};

/* ---- Seguridad: el mismo comentario, sin proteger y con escape (nada se ejecuta de verdad) ---- */
ANIM.xsslab = {
  html: (b, bi) => alBox(b, alRoot('xsslab', bi, '<div class="xl-pre" role="group" aria-label="Ejemplos de comentario">' + b.samples.map((s, i) => '<button type="button" data-xp="' + i + '">' + esc(s[0]) + '</button>').join('') + '</div><label class="xl-l">Comentario del visitante<input class="xl-in" type="text" spellcheck="false" autocomplete="off" maxlength="120"></label>' +
    '<div class="xl-mode" role="group" aria-label="Modo"><button type="button" data-xm="bad" class="on">Sin proteger</button><button type="button" data-xm="ok">Con escape</button></div>' +
    '<div class="xl-two"><div><span class="lbl">Código de tu web</span><div class="al-cmd"><code class="xl-code"></code></div></div><div><span class="lbl">Lo que ve la gente</span><div class="xl-out" aria-live="polite"></div></div></div><p class="al-say xl-say"></p>')),
  bind(root, b) {
    let mode = 'bad';
    const inp = root.querySelector('.xl-in'), out = root.querySelector('.xl-out'), say = root.querySelector('.xl-say'), code = root.querySelector('.xl-code');
    const danger = /<\s*(script|img|iframe|svg|a|body|input|link|style)\b|\bon\w+\s*=|javascript:/i;
    const draw = () => {
      const v = inp.value; out.textContent = '';
      code.textContent = mode === 'bad' ? 'caja.innerHTML = comentario' : 'caja.textContent = comentario';
      root.querySelectorAll('[data-xm]').forEach(x => x.classList.toggle('on', x.dataset.xm === mode));
      if (!v) { say.className = 'al-say xl-say'; say.textContent = 'Escribe un comentario o elige un ejemplo.'; return; }
      if (mode === 'ok') { out.textContent = v; say.className = 'al-say xl-say'; say.textContent = 'Con escape, el navegador trata todo como texto: lo que escribas se muestra tal cual y nunca se ejecuta. Es la defensa básica.'; return; }
      if (danger.test(v)) {
        const w = document.createElement('div'); w.className = 'xl-hit'; w.textContent = '⚠ Aquí el navegador ejecutaría el código del atacante (en esta simulación no se ejecuta nada).'; out.appendChild(w);
        say.className = 'al-say xl-say bad'; say.textContent = 'Sin proteger, el texto se interpreta como HTML. Con un código así, un atacante podría robar sesiones, redirigir a otra web o cambiar lo que ve el visitante. Esto se llama XSS.'; return;
      }
      v.split(/(<\/?(?:b|i)>)/i).reduce((cur, p) => { const m = /^<(\/?)(b|i)>$/i.exec(p); if (m) { if (m[1]) return cur === out ? out : cur.parentNode; const el = document.createElement(m[2].toLowerCase()); cur.appendChild(el); return el; } cur.appendChild(document.createTextNode(p)); return cur; }, out);
      say.className = 'al-say xl-say'; say.textContent = 'Este texto es inofensivo, pero sin escape cualquier etiqueta se interpretaría. Prueba ahora el ejemplo del atacante.';
    };
    root.addEventListener('click', e => {
      const p = e.target.closest('[data-xp]'), m = e.target.closest('[data-xm]');
      if (p) { inp.value = b.samples[+p.dataset.xp][1]; draw(); } else if (m) { mode = m.dataset.xm; draw(); }
    });
    inp.addEventListener('input', draw); draw();
  }
};

/* ---- Seguridad: cabeceras HTTP con nota y archivo _headers generado ---- */
ANIM.headerslab = {
  html: (b, bi) => alBox(b, alRoot('headerslab', bi, '<div class="hl-host" role="group" aria-label="Dónde publicas"><button type="button" data-hh="cf" class="on">Cloudflare (archivo _headers)</button><button type="button" data-hh="gh">GitHub Pages</button></div><div class="hl-grid"><ul class="hl-list">' +
    b.hdrs.map((h, i) => '<li><label><input type="checkbox" data-hk="' + i + '"><span><b>' + esc(h.name) + '</b><small>' + esc(h.why) + '</small></span></label></li>').join('') + '</ul><div class="hl-res"><div class="hl-grade" aria-live="polite"><b class="hl-g">F</b><span class="hl-pt"></span></div><div class="codebox"><div class="codebar"><span class="hl-file">_headers</span></div><pre class="hl-pre"></pre></div></div></div><p class="al-say hl-say"></p>')),
  bind(root, b) {
    let host = 'cf';
    const g = root.querySelector('.hl-g'), pt = root.querySelector('.hl-pt'), pre = root.querySelector('.hl-pre'), say = root.querySelector('.hl-say'), file = root.querySelector('.hl-file');
    const draw = () => {
      const on = [...root.querySelectorAll('[data-hk]')].map(c => c.checked);
      root.querySelectorAll('[data-hh]').forEach(x => x.classList.toggle('on', x.dataset.hh === host));
      const gh = host === 'gh';
      root.querySelectorAll('[data-hk]').forEach((c, i) => { c.disabled = gh && !b.hdrs[i].meta; });
      const pts = b.hdrs.reduce((a, h, i) => a + (on[i] && (!gh || h.meta) ? h.pts : 0), 0);
      const L = pts >= 90 ? 'A' : pts >= 70 ? 'B' : pts >= 50 ? 'C' : pts >= 30 ? 'D' : 'F';
      g.textContent = L; g.className = 'hl-g g' + L; pt.textContent = pts + ' de 100 puntos';
      if (gh) {
        file.textContent = 'index.html (dentro de <head>)';
        pre.textContent = b.hdrs.some((h, i) => on[i] && h.meta) ? b.hdrs.filter((h, i) => on[i] && h.meta).map(h => h.meta).join('\n') : '<!-- Activa alguna casilla para ver la etiqueta meta -->';
        say.textContent = 'GitHub Pages no te deja elegir cabeceras HTTP. Sí aplica HTTPS (activa «Enforce HTTPS») y puedes poner la política CSP con una etiqueta meta, que cubre parte de la protección. Para el resto, pon Cloudflare delante.';
      } else {
        file.textContent = '_headers';
        pre.textContent = on.some(Boolean) ? '/*\n' + b.hdrs.filter((h, i) => on[i]).map(h => '  ' + h.line).join('\n') : '# Marca casillas para generar tu archivo _headers';
        say.textContent = 'Con Cloudflare, el archivo _headers en la raíz de tu proyecto añade estas cabeceras a todas las páginas. Después, compruébalo en securityheaders.com.';
      }
    };
    root.addEventListener('change', e => { if (e.target.matches('[data-hk]')) draw(); });
    root.addEventListener('click', e => { const h = e.target.closest('[data-hh]'); if (h) { host = h.dataset.hh; draw(); } });
    draw();
  }
};

/* ---- Seguridad: alertas de GitHub (Dependabot, secretos, CodeQL) ---- */
ANIM.alertlab = {
  html: (b, bi) => alBox(b, alRoot('alertlab', bi, '<div class="alr-grid"><fieldset class="alr-sw"><legend>Seguridad del repositorio (Settings → Advanced Security)</legend>' + b.switches.map((s, i) => '<label><input type="checkbox" data-as="' + i + '"><span><b>' + esc(s[0]) + '</b><small>' + esc(s[1]) + '</small></span></label>').join('') + '<button type="button" data-aa="all">Activar todas</button><button type="button" data-aa="none">Desactivar todas</button></fieldset>' +
    '<div class="alr-sc"><span class="lbl">Ahora ocurre esto…</span><div class="alr-btns">' + b.events.map((s, i) => '<button type="button" data-ae="' + i + '">' + esc(s[0]) + '</button>').join('') + '</div><div class="alr-out" aria-live="polite"><p class="al-say">Activa o apaga protecciones y lanza un suceso para ver cómo reacciona GitHub.</p></div><p class="alr-n"></p></div></div>')),
  bind(root, b) {
    const sw = () => [...root.querySelectorAll('[data-as]')].map(c => c.checked), out = root.querySelector('.alr-out'), n = root.querySelector('.alr-n');
    const cnt = () => { const k = sw().filter(Boolean).length; n.textContent = 'Protecciones activas: ' + k + ' de ' + b.switches.length; };
    root.addEventListener('change', e => { if (e.target.matches('[data-as]')) cnt(); });
    root.addEventListener('click', e => {
      const a = e.target.closest('[data-aa]'), v = e.target.closest('[data-ae]');
      if (a) { root.querySelectorAll('[data-as]').forEach(c => { c.checked = a.dataset.aa === 'all'; }); cnt(); return; }
      if (!v) return;
      const ev = b.events[+v.dataset.ae], r = ev[1](sw());
      out.innerHTML = '<div class="alr-card pop ' + r[0] + '"><b>' + esc(r[1]) + '</b><p>' + esc(r[2]) + '</p></div>';
    });
    cnt();
  }
};

/* ---- Seguridad: ¿esta clave puede ir en la web o no? ---- */
ANIM.keylab = {
  html: (b, bi) => alBox(b, alRoot('keylab', bi, '<ul class="kl-list">' + b.keys.map((k, i) => '<li data-kk="' + i + '"><div class="kl-k"><b>' + esc(k[0]) + '</b><code>' + esc(k[1]) + '</code></div><div class="kl-b"><button type="button" data-kc="web">🌐 Puede ir en la web</button><button type="button" data-kc="sec">🔒 Solo servidor</button></div><p class="kl-f" aria-live="polite"></p></li>').join('') + '</ul><p class="al-say kl-sc"></p><div class="al-ctl"><button type="button" data-kr="1">Reiniciar</button></div>')),
  bind(root, b) {
    const done = new Map(), sc = root.querySelector('.kl-sc');
    const upd = () => { const ok = [...done.values()].filter(Boolean).length; sc.className = 'al-say kl-sc'; sc.textContent = done.size ? 'Aciertos: ' + ok + ' de ' + done.size + ' respondidas (' + b.keys.length + ' en total).' : 'Decide dónde puede vivir cada dato.'; };
    root.addEventListener('click', e => {
      const r = e.target.closest('[data-kr]'); if (r) { done.clear(); root.querySelectorAll('.kl-list li').forEach(li => { li.className = ''; li.querySelector('.kl-f').textContent = ''; li.querySelectorAll('button').forEach(x => { x.disabled = false; }); }); upd(); return; }
      const c = e.target.closest('[data-kc]'); if (!c) return;
      const li = c.closest('li'), k = b.keys[+li.dataset.kk], ok = c.dataset.kc === k[2];
      done.set(+li.dataset.kk, ok); li.className = ok ? 'ok' : 'ko';
      li.querySelector('.kl-f').textContent = (ok ? '✔ Correcto. ' : '✘ No. ') + k[3];
      li.querySelectorAll('button').forEach(x => { x.disabled = true; }); upd();
    });
    upd();
  }
};

/* ---- Cloudflare: el viaje de una visita, protección a protección ---- */
ANIM.cflab = {
  html: (b, bi) => alBox(b, alRoot('cflab', bi, '<ol class="cf-row" aria-label="Recorrido de la visita">' + b.nodes.map((n, i) => '<li data-cn="' + i + '"><span>' + n[0] + '</span><b>' + esc(n[1]) + '</b></li>').join('') + '</ol><p class="al-say cf-say" aria-live="polite"></p>' + alCtl)),
  bind(root, b) {
    const say = root.querySelector('.cf-say'), nodes = [...root.querySelectorAll('[data-cn]')];
    alStep(root, b.nodes.length, st => { nodes.forEach((n, i) => { n.classList.toggle('on', i === st); n.classList.toggle('past', i < st); }); say.textContent = b.nodes[st][2]; }, 3600);
  }
};

/* ---- Permisos: calculadora chmod con casillas ---- */
ANIM.chmodlab = {
  html: (b, bi) => {
    const who = ['Propietario', 'Grupo', 'Otros'];
    return alBox(b, alRoot('chmodlab', bi,
      '<div class="cm"><div class="cm-l"><div class="cm-g"><span></span><b>Leer<small>r = 4</small></b><b>Escribir<small>w = 2</small></b><b>Ejecutar<small>x = 1</small></b>' +
      who.map((w, r) => '<b class="rl">' + w + '</b>' + [0, 1, 2].map(c => '<label class="cm-c"><input type="checkbox" data-cm="' + (r * 3 + c) + '" aria-label="' + w + ': ' + ['leer', 'escribir', 'ejecutar'][c] + '"><span></span></label>').join('')).join('') +
      '</div><div class="cm-pr" role="group" aria-label="Valores habituales">' + b.presets.map((p, i) => '<button type="button" data-cp="' + i + '">' + esc(p[0]) + ' · ' + esc(p[1]) + '</button>').join('') + '</div></div>' +
      '<div class="cm-r"><div class="cm-num" aria-live="polite"><b></b><b></b><b></b></div><code class="cm-ls"></code><div class="cm-tg"><button type="button" data-ck="-" class="on">Archivo</button><button type="button" data-ck="d">Carpeta</button></div><div class="al-cmd"><span class="pr">$</span><code class="cm-cmd"></code></div><p class="al-say"></p></div></div>'));
  },
  bind(root, b) {
    const bits = Array(9).fill(false), cb = root.querySelectorAll('[data-cm]'), digs = root.querySelectorAll('.cm-num b'); let kind = '-';
    const set = s => { s.split('').forEach((d, r) => { const v = +d; bits[r * 3] = !!(v & 4); bits[r * 3 + 1] = !!(v & 2); bits[r * 3 + 2] = !!(v & 1); }); };
    const draw = () => {
      cb.forEach((x, i) => { x.checked = bits[i]; });
      const o = [0, 1, 2].map(r => (bits[r * 3] ? 4 : 0) + (bits[r * 3 + 1] ? 2 : 0) + (bits[r * 3 + 2] ? 1 : 0)), code = o.join('');
      digs.forEach((d, i) => { if (d.textContent !== String(o[i])) { d.textContent = o[i]; d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); } });
      root.querySelector('.cm-ls').textContent = kind + bits.map((v, i) => v ? 'rwx'[i % 3] : '-').join('') + '  ana  grupo  index.html';
      root.querySelector('.cm-cmd').textContent = 'chmod ' + code + (kind === 'd' ? ' carpeta' : ' index.html');
      const p = b.presets.find(x => x[0] === code), say = root.querySelector('.al-say');
      say.className = 'al-say' + (bits[7] ? ' bad' : '');
      say.textContent = bits[7] ? '⚠ Cualquiera puede modificar este archivo. En un hosting es una puerta abierta: evítalo.' : p ? p[2] : o[2] === 0 && o[1] === 0 ? 'Solo el propietario puede usarlo. Si es un archivo de la web, el servidor no podrá leerlo y verás un error 403.' : 'Combinación personalizada: revisa quién puede leer, escribir y ejecutar.';
    };
    root.addEventListener('change', e => { const x = e.target.closest('[data-cm]'); if (x) { bits[+x.dataset.cm] = x.checked; draw(); } });
    root.addEventListener('click', e => {
      const p = e.target.closest('[data-cp]'), k = e.target.closest('[data-ck]');
      if (p) { set(b.presets[+p.dataset.cp][0]); draw(); } else if (k) { kind = k.dataset.ck; root.querySelectorAll('[data-ck]').forEach(y => y.classList.toggle('on', y === k)); draw(); }
    });
    set('644'); draw();
  }
};

/* ---- FTP, FTPS y SFTP: qué ve quien escucha en la red ---- */
ANIM.ftpsec = {
  html: (b, bi) => alBox(b, alRoot('ftpsec', bi,
    '<div class="fs-ch" role="group" aria-label="Protocolo">' + b.protos.map((p, i) => '<button type="button" data-fp="' + i + '"' + (i ? '' : ' class="on"') + '>' + esc(p.n) + '</button>').join('') + '</div>' +
    '<div class="fs"><div class="fs-n">🖥<small>Tu equipo<br>FileZilla</small></div><div class="fs-cab"><span class="fs-pk"></span><span class="fs-spy">👀</span></div><div class="fs-n">🗄<small>Servidor<br>del hosting</small></div></div>' +
    '<div class="fs-see"><b>Lo que ve quien espía la conexión:</b><code></code></div><dl class="fs-in"></dl><p class="al-say" aria-live="polite"></p><div class="al-ctl"><button type="button" data-a="send" class="pri">▶ Enviar usuario y contraseña</button></div>')),
  bind(root, b) {
    let sel = 0; const pk = root.querySelector('.fs-pk'), see = root.querySelector('.fs-see code'), say = root.querySelector('.al-say');
    const scr = () => { const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#$%&*+=?'; let s = ''; for (let i = 0; i < 34; i++) s += c[Math.floor(Math.random() * c.length)]; return s; };
    const info = () => { const p = b.protos[sel]; root.querySelector('.fs-in').innerHTML = [['Puerto', p.port], ['Cifrado', p.enc], ['Cuándo usarlo', p.use]].map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>').join(''); say.textContent = ''; see.textContent = '…'; see.className = ''; };
    const send = () => {
      const p = b.protos[sel]; pk.className = 'fs-pk'; void pk.offsetWidth; pk.className = 'fs-pk go ' + (p.safe ? 'ok' : 'ko'); see.textContent = '…'; see.className = '';
      setTimeout(() => { see.textContent = p.safe ? scr() + '\n' + scr() : 'USER ana\nPASS Curso2026!web'; see.className = p.safe ? 'ok' : 'ko'; say.className = 'al-say' + (p.safe ? '' : ' bad'); say.textContent = p.say; }, 900);
    };
    root.addEventListener('click', e => { const x = e.target.closest('[data-fp]'); if (x) { sel = +x.dataset.fp; root.querySelectorAll('[data-fp]').forEach(y => y.classList.toggle('on', y === x)); pk.className = 'fs-pk'; info(); return; } if (e.target.closest('[data-a=send]')) send(); });
    info();
  }
};

/* ---- Versionado semántico con contador ---- */
ANIM.verlab = {
  html: (b, bi) => alBox(b, alRoot('verlab', bi,
    '<div class="vl"><div class="vl-n" aria-live="polite">v<b data-d="0">1</b>.<b data-d="1">4</b>.<b data-d="2">2</b></div><div class="vl-b">' + b.kinds.map((k, i) => '<button type="button" data-vk="' + i + '"><b>' + esc(k[0]) + '</b><small>' + esc(k[1]) + '</small></button>').join('') + '<button type="button" data-vk="r" class="rs">Reiniciar</button></div></div>' +
    '<div class="al-cmd"><span class="pr">$</span><code class="vl-cmd"></code></div><ul class="vl-h"></ul>')),
  bind(root, b) {
    const v = [1, 4, 2], h = root.querySelector('.vl-h'), ds = root.querySelectorAll('[data-d]'); const log = [];
    const draw = (ch) => {
      ds.forEach((d, i) => { d.textContent = v[i]; if (ch === i || (ch !== undefined && i > ch)) { d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); } });
      const t = 'v' + v.join('.'); root.querySelector('.vl-cmd').textContent = log.length ? 'git tag ' + t + ' && gh release create ' + t + ' --generate-notes' : '';
      h.innerHTML = log.slice().reverse().map(l => '<li><b>' + l[0] + '</b> ' + esc(l[1]) + '</li>').join('');
    };
    root.addEventListener('click', e => {
      const x = e.target.closest('[data-vk]'); if (!x) return;
      if (x.dataset.vk === 'r') { v[0] = 1; v[1] = 4; v[2] = 2; log.length = 0; draw(0); return; }
      const k = +x.dataset.vk, pos = [2, 1, 0][k]; v[pos]++; for (let i = pos + 1; i < 3; i++) v[i] = 0;
      log.push(['v' + v.join('.'), b.kinds[k][2]]); draw(pos);
    });
    draw();
  }
};

/* ---- .gitignore: qué archivos se suben según tus reglas ---- */
function giIgnored(path, pats) {
  const rx = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*').replace(/\?/g, '[^/]') + '$');
  const segs = path.split('/'); let ig = false;
  for (let p of pats) {
    let neg = false; if (p[0] === '!') { neg = true; p = p.slice(1); }
    const dir = p.endsWith('/'); if (dir) p = p.slice(0, -1);
    const anch = p.startsWith('/'); if (anch) p = p.slice(1);
    const full = anch || p.includes('/'), r = rx(p); let m = false;
    if (dir) { for (let k = 0; k < segs.length - 1; k++) if (r.test(full ? segs.slice(0, k + 1).join('/') : segs[k])) { m = true; break; } }
    else m = r.test(full ? path : segs[segs.length - 1]) || (!full && segs.slice(0, -1).some(s => r.test(s)));
    if (m) ig = !neg;
  }
  return ig;
}
ANIM.ignorelab = {
  html: (b, bi) => alBox(b, alRoot('ignorelab', bi,
    '<div class="ig"><div class="ig-ed"><div class="cl-bar"><span>.gitignore</span></div><textarea spellcheck="false" aria-label="Contenido de .gitignore" rows="9">' + esc(b.start) + '</textarea><div class="ig-pr" role="group" aria-label="Añadir una regla">' + b.presets.map(p => '<button type="button" data-ip="' + esc(p) + '">+ ' + esc(p) + '</button>').join('') + '</div></div>' +
    '<div class="ig-tr"><div class="cl-bar"><span>Archivos del proyecto</span><b class="ig-n"></b></div><ul></ul></div></div>')),
  bind(root, b) {
    const ta = root.querySelector('textarea'), ul = root.querySelector('ul'), n = root.querySelector('.ig-n');
    const draw = () => {
      const pats = ta.value.split('\n').map(x => x.trim()).filter(x => x && x[0] !== '#');
      let up = 0, kb = 0, tot = 0; ul.innerHTML = b.files.map(([f, s]) => { const ig = giIgnored(f, pats); tot += s; if (!ig) { up++; kb += s; } return '<li class="' + (ig ? 'ig' : 'ok') + '"><code>' + esc(f) + '</code><small>' + (s >= 1000 ? (s / 1000).toFixed(1).replace('.', ',') + ' MB' : s + ' KB') + '</small><i>' + (ig ? 'ignorado' : 'se sube') + '</i></li>'; }).join('');
      const fmt = x => x >= 1000 ? (x / 1000).toFixed(1).replace('.', ',') + ' MB' : x + ' KB';
      n.textContent = 'Se suben ' + up + ' de ' + b.files.length + ' · ' + fmt(kb) + ' de ' + fmt(tot);
    };
    ta.addEventListener('input', draw);
    root.addEventListener('click', e => { const x = e.target.closest('[data-ip]'); if (!x) return; const l = ta.value.split('\n').map(y => y.trim()); if (!l.includes(x.dataset.ip)) { ta.value = ta.value.replace(/\n*$/, '\n') + x.dataset.ip + '\n'; draw(); } });
    draw();
  }
};

/* ---- Claude Code: el ciclo pedir, planificar, cambiar, revisar y guardar ---- */
ANIM.claudeloop = {
  html: (b, bi) => alBox(b, alRoot('claudeloop', bi,
    '<label class="cx-t"><input type="checkbox" data-cx="1"> Simular que Claude se equivoca</label><div class="cx"><div class="cx-row">' + b.nodes.map((n, i) => (i ? '<i class="cx-ar">→</i>' : '') + '<div class="cx-n" data-n="' + i + '"><span>' + n[0] + '</span><b>' + esc(n[1]) + '</b></div>').join('') + '</div><div class="cx-back"><span>↩ Se corrige y se vuelve a pedir</span></div></div><p class="al-say" aria-live="polite"></p>' + alCtl)),
  bind(root, b) {
    let bad = false, api; const say = root.querySelector('.al-say');
    const steps = () => bad ? b.bad : b.ok;
    const draw = i => {
      const s = steps()[Math.min(i, steps().length - 1)];
      root.querySelectorAll('.cx-n').forEach((x, k) => { x.classList.toggle('on', k === s[0]); x.classList.toggle('ko', k === s[0] && s[2] === 'bad'); x.classList.toggle('go', k === s[0] && s[2] === 'ok'); });
      root.querySelector('.cx-back').classList.toggle('on', s[2] === 'back');
      say.className = 'al-say' + (s[2] === 'bad' ? ' bad' : ''); say.textContent = s[1];
    };
    alStep(root, () => steps().length, draw, 3200);
    root.querySelector('[data-cx]').addEventListener('change', e => { bad = e.target.checked; root.querySelector('[data-a=reset]').click(); });
  }
};

/* ---- Lighthouse: línea de tiempo de carga con deslizador ---- */
ANIM.loadlab = {
  html: (b, bi) => alBox(b, alRoot('loadlab', bi,
    '<div class="ll-o"><label><input type="checkbox" data-lo="img" checked> Imagen optimizada (WebP, 90 KB)</label><label><input type="checkbox" data-lo="size" checked> Reservar el tamaño de la imagen (width y height)</label></div>' +
    '<div class="ll"><div class="ll-pg"><div class="ll-nav"></div><h5 class="ll-t">Flores de temporada</h5><div class="ll-hero"></div><p class="ll-p">Ramos frescos cada mañana, hechos a mano en el barrio.</p><span class="ll-b">Reservar un ramo</span></div>' +
    '<div class="ll-m"><div class="ll-mt"><b>Tiempo</b><output class="ll-time">0,0 s</output></div><input type="range" class="ll-sl" min="0" max="60" value="0" aria-label="Tiempo transcurrido desde que empieza la carga"><div class="ll-mk"></div><ul class="ll-mx"></ul><button type="button" data-a="play" class="pri">▶ Reproducir la carga</button></div></div>')),
  bind(root, b) {
    const sl = root.querySelector('.ll-sl'), pg = root.querySelector('.ll-pg'), mx = root.querySelector('.ll-mx'); let tm = null;
    const f = x => x.toFixed(1).replace('.', ',');
    const draw = () => {
      const t = +sl.value / 10, opt = root.querySelector('[data-lo=img]').checked, rs = root.querySelector('[data-lo=size]').checked;
      const fcp = 1.2, lcp = opt ? 2.1 : 4.8, cls = rs ? 0 : 0.25;
      root.querySelector('.ll-time').textContent = f(t) + ' s';
      pg.classList.toggle('s-nav', t >= 0.5); pg.classList.toggle('s-txt', t >= fcp); pg.classList.toggle('s-img', t >= lcp); pg.classList.toggle('s-shift', t >= lcp && !rs); pg.classList.toggle('s-res', rs);
      const lv = (x, g, m) => x <= g ? 'ok' : x <= m ? 'mid' : 'ko';
      const row = (n, v, c, d) => '<li class="' + c + '"><b>' + n + '</b><span>' + v + '</span><small>' + d + '</small></li>';
      mx.innerHTML =
        (t >= fcp ? row('FCP · primer contenido', f(fcp) + ' s', 'ok', 'Bueno: hasta 1,8 s') : row('FCP · primer contenido', '…', 'wt', 'Esperando')) +
        (t >= lcp ? row('LCP · contenido principal', f(lcp) + ' s', lv(lcp, 2.5, 4), 'Bueno hasta 2,5 s · malo desde 4 s') : row('LCP · contenido principal', '…', 'wt', 'Esperando la imagen')) +
        (t >= lcp ? row('CLS · saltos de diseño', cls === 0 ? '0' : '0,25', lv(cls, 0.1, 0.25), cls === 0 ? 'Nada se mueve' : 'El texto salta al cargar la imagen') : row('CLS · saltos de diseño', '…', 'wt', 'Se mide al cargar'));
    };
    sl.addEventListener('input', draw); root.addEventListener('change', e => { if (e.target.closest('[data-lo]')) draw(); });
    root.addEventListener('click', e => {
      if (!e.target.closest('[data-a=play]')) return; const bt = e.target.closest('[data-a=play]');
      if (tm) { clearInterval(tm); tm = null; bt.textContent = '▶ Reproducir la carga'; return; }
      sl.value = 0; draw(); bt.textContent = '⏸ Pausar';
      tm = setInterval(() => { if (!root.isConnected || +sl.value >= 60) { clearInterval(tm); tm = null; bt.textContent = '▶ Reproducir la carga'; return; } sl.value = +sl.value + 1; draw(); }, 110);
    });
    draw();
  }
};


/* ======================================================================
   Terminal de práctica: un mini sistema de archivos virtual y un intérprete con los
   comandos esenciales de PowerShell, CMD y Bash. Valida cada ejercicio con el estado
   de los archivos y no con el texto exacto, así sirve cualquier forma correcta.
   Todo lo que se escribe y se muestra en las terminales va sin tildes.
   ====================================================================== */
function makeTermEngine(shell, seed) {
  const win = shell !== 'sh', ps = shell === 'ps', cmdw = shell === 'cmd';
  const K = n => (win ? n.toLowerCase() : n);
  const D = n => ({ n, d: true, k: new Map(), t: new Date() }), F = (n, txt) => ({ n, d: false, txt: txt || '', t: new Date() });
  const root = D('');
  const home = win ? ['C:', 'Users', 'ana'] : ['home', 'ana'];
  const NM = win ? { docs: 'Documents', down: 'Downloads', desk: 'Desktop' } : { docs: 'Documentos', down: 'Descargas', desk: 'Escritorio' };
  const sub = (p, o) => p.map(x => x.replace(/^\{(\w+)\}$/, (m, k) => NM[k] || m));
  const get = segs => { let n = root; for (const s of segs) { if (!n || !n.d) return null; n = n.k.get(K(s)); } return n || null; };
  const mk = segs => { let n = root; for (const s of segs) { let c = n.k.get(K(s)); if (!c) { c = D(s); n.k.set(K(s), c); } if (!c.d) return null; n = c; } return n; };
  const put = (segs, txt) => { const par = mk(segs.slice(0, -1)); if (par) par.k.set(K(segs[segs.length - 1]), F(segs[segs.length - 1], txt)); };
  mk(home.concat(NM.desk)); put(home.concat(NM.docs, 'notas.txt'), 'Reunion el lunes a las 10'); put(home.concat(NM.down, 'foto.jpg'), '(imagen)'); put(home.concat(NM.down, 'lista.txt'), 'pan, leche, flores');
  (seed || []).forEach(([p, t]) => { const segs = sub(p.split('/')); t === null ? mk(home.concat(segs)) : put(home.concat(segs), t); });
  let cwd = home.slice(); const hist = []; let ops = [];
  const pstr = segs => (win ? (segs.length === 1 ? segs[0] + '\\' : segs.join('\\')) : '/' + segs.join('/'));
  const short = segs => { const h = home.join('/'), c = segs.join('/'); if (!win && (c === h || c.startsWith(h + '/'))) return '~' + c.slice(h.length); return pstr(segs); };
  const prompt = () => (ps ? 'PS ' + pstr(cwd) + '> ' : cmdw ? pstr(cwd) + '>' : 'ana@pc:' + short(cwd) + '$ ');
  function resolve(str) {
    let base = cwd.slice(), parts;
    if (win) {
      const s = str.replace(/\//g, '\\'); parts = s.split('\\').filter(Boolean);
      if (/^[a-z]:/i.test(s)) { base = ['C:']; if (/^[a-z]:$/i.test(parts[0])) parts.shift(); else parts[0] = parts[0].slice(2); } else if (s[0] === '\\') base = ['C:'];
      else if (ps && parts[0] === '~') { base = home.slice(); parts.shift(); }
    } else {
      parts = str.split('/').filter(Boolean);
      if (str[0] === '/') base = []; else if (parts[0] === '~') { base = home.slice(); parts.shift(); }
    }
    const min = win ? 1 : 0;
    for (const p of parts) { if (p === '.') continue; if (p === '..') { if (base.length > min) base.pop(); continue; } base.push(p); }
    return base;
  }
  const dstr = d => { const z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
  const lsd = d => ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()] + ' ' + String(d.getDate()).padStart(2) + ' ' + dstr(d).slice(11);
  const sorted = n => [...n.k.values()].sort((a, b) => (cmdw && a.d !== b.d ? (a.d ? -1 : 1) : a.n.toLowerCase().localeCompare(b.n.toLowerCase())));
  const pre = (a, b) => b.length <= a.length && b.every((x, i) => K(x) === K(a[i]));
  const copyNode = (n, name) => { const c = n.d ? D(name) : F(name, n.txt); if (n.d) n.k.forEach((v, k) => c.k.set(k, copyNode(v, v.n))); return c; };
  const MAP = {
    sh: { pwd: 'pwd', cd: 'cd', ls: 'ls', mkdir: 'mkdir', touch: 'touch', echo: 'echo', cat: 'cat', cp: 'cp', mv: 'mv', rm: 'rm', rmdir: 'rmdir', clear: 'clear', whoami: 'whoami', help: 'help' },
    cmd: { cd: 'cd', chdir: 'cd', dir: 'ls', mkdir: 'mkdir', md: 'mkdir', echo: 'echo', type: 'cat', copy: 'cp', xcopy: 'xcopy', move: 'mv', ren: 'ren', rename: 'ren', del: 'rm', erase: 'rm', rmdir: 'rmdir', rd: 'rmdir', cls: 'clear', whoami: 'whoami', help: 'help' },
    ps: { pwd: 'pwd', 'get-location': 'pwd', gl: 'pwd', cd: 'cd', sl: 'cd', 'set-location': 'cd', chdir: 'cd', ls: 'ls', dir: 'ls', gci: 'ls', 'get-childitem': 'ls', mkdir: 'mkdir', md: 'mkdir', 'new-item': 'new', ni: 'new', echo: 'echo', 'write-output': 'echo', cat: 'cat', type: 'cat', gc: 'cat', 'get-content': 'cat', cp: 'cp', copy: 'cp', cpi: 'cp', 'copy-item': 'cp', mv: 'mv', move: 'mv', mi: 'mv', 'move-item': 'mv', ren: 'ren', rni: 'ren', 'rename-item': 'ren', rm: 'rm', del: 'rm', ri: 'rm', erase: 'rm', 'remove-item': 'rm', rmdir: 'rm', rd: 'rm', cls: 'clear', clear: 'clear', 'clear-host': 'clear', 'set-content': 'set', sc: 'set', 'add-content': 'add', ac: 'add', whoami: 'whoami', help: 'help' }
  }[shell];
  const HELP = { sh: 'Comandos disponibles: pwd, cd, ls (-l -a), mkdir (-p), touch, echo, cat, cp (-r), mv, rm (-r), rmdir, clear, whoami.\nUsa > para guardar la salida en un archivo.', cmd: 'Comandos disponibles: cd, dir, mkdir, echo, type, copy, xcopy, move, ren, del, rmdir (/s /q), cls, whoami.\nUsa > para guardar la salida en un archivo.', ps: 'Comandos disponibles: pwd, cd, ls o dir, mkdir, New-Item, echo, cat, copy, move, ren, del o rm (-Recurse), Set-Content, Add-Content, cls, whoami.\nUsa > para guardar la salida en un archivo.' }[shell];
  function tok(s) {
    const t = []; let cur = '', q = null, has = false;
    const flush = () => { if (cur || has) { t.push(cur); cur = ''; has = false; } };
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === q) q = null; else cur += c; continue; }
      if (c === '"' || c === "'") { q = c; has = true; continue; }
      if (c === ' ' || c === '\t') { flush(); continue; }
      if (c === '>') { flush(); if (s[i + 1] === '>') { t.push({ r: '>>' }); i++; } else t.push({ r: '>' }); continue; }
      if (c === '|') { flush(); t.push({ r: '|' }); continue; }
      cur += c;
    }
    flush(); return t;
  }
  function exec(line) {
    const out = [], P = (t, c) => out.push({ t, c: c || '' }), E = t => P(t, 'err');
    let s = line.trim(); if (!s) return { out };
    if (cmdw) s = s.replace(/^cd\.\./i, 'cd ..').replace(/^cd\\/i, 'cd \\');
    const tk = tok(s); if (tk.some(x => x.r === '|')) { P('Este simulador no admite tuberias todavia: las veras en el modulo de comandos intermedios.'); return { out }; }
    let name = tk[0]; if (typeof name !== 'string') { E('Comando no valido.'); return { out }; }
    const rest = tk.slice(1); let redir = null, args = [];
    for (let i = 0; i < rest.length; i++) { if (rest[i].r) { redir = { m: rest[i].r, f: rest[i + 1] }; i++; } else args.push(rest[i]); }
    const key = win ? name.toLowerCase() : name, op = Object.prototype.hasOwnProperty.call(MAP, key) ? MAP[key] : null;
    if (!op) {
      if (ps) E(name + ' : El termino \'' + name + '\' no se reconoce como nombre de un cmdlet, funcion, archivo de script o programa ejecutable.');
      else if (cmdw) { E("'" + name + "' no se reconoce como un comando interno o externo,"); E('programa o archivo por lotes ejecutable.'); } else E('bash: ' + name + ': command not found');
      return { out, bad: true };
    }
    // banderas y parámetros con nombre
    const fl = new Set(), pos = [], named = {}; const VAL = ['-itemtype', '-name', '-value', '-path', '-destination', '-literalpath'];
    for (let i = 0; i < args.length; i++) {
      const a = args[i], l = a.toLowerCase();
      if (ps && VAL.includes(l)) { named[l.slice(1)] = args[++i]; continue; }
      if (!cmdw && a[0] === '-' && a.length > 1) { if (ps) fl.add(l.slice(1)); else a.slice(1).split('').forEach(c => fl.add(c)); continue; }
      if (cmdw && /^\/[a-z]$/i.test(a)) { fl.add(l[1]); continue; }
      pos.push(a);
    }
    if (named.path && !pos.length) pos.push(named.path); if (named.destination && pos.length === 1) pos.push(named.destination);
    const nf = (p, ctx) => { const full = pstr(resolve(p)); if (ps) E(name + ' : No se encuentra la ruta de acceso \'' + full + '\' porque no existe.'); else if (cmdw) E(['file', 'cat', 'cp', 'mv'].includes(ctx) ? 'El sistema no puede encontrar el archivo especificado.' : 'El sistema no puede encontrar la ruta especificada.'); else E(({ ls: 'ls: cannot access', cat: 'cat:', cd: 'bash: cd:', cp: 'cp: cannot stat', mv: 'mv: cannot stat', rm: 'rm: cannot remove', rmdir: 'rmdir: failed to remove' }[ctx] || name + ':') + " '" + p + "': No such file or directory"); };
    const writeTo = text => { // redirección
      const segs = resolve(redir.f || ''); const par = get(segs.slice(0, -1)); if (!par || !par.d) { nf(redir.f || '', 'file'); return false; }
      const last = segs[segs.length - 1], ex = par.k.get(K(last)); if (ex && ex.d) { E('No se puede escribir en una carpeta.'); return false; }
      if (ex && redir.m === '>>') ex.txt = ex.txt ? ex.txt + '\n' + text : text; else par.k.set(K(last), F(last, text)); ops.push({ op: 'write' }); return true;
    };
    const emit = lines => { if (redir) { if (!redir.f) { E('Falta el nombre del archivo despues de >.'); return; } writeTo(lines.join('\n')); } else lines.forEach(l => P(l)); };
    let ok = true;
    switch (op) {
      case 'pwd': if (cmdw) emit([pstr(cwd)]); else emit(ps ? ['', 'Path', '----', pstr(cwd), ''] : [pstr(cwd)]); ops.push({ op: 'pwd' }); break;
      case 'cd': {
        if (!pos.length) { if (cmdw) { P(pstr(cwd)); ops.push({ op: 'pwd' }); } else if (!ps) cwd = home.slice(); break; }
        const t = resolve(pos.join(' ')), n = get(t); if (!n) { ok = false; if (ps) E('Set-Location : No se encuentra la ruta de acceso \'' + pstr(t) + '\' porque no existe.'); else if (cmdw) E('El sistema no puede encontrar la ruta especificada.'); else E('bash: cd: ' + pos[0] + ': No such file or directory'); } else if (!n.d) { ok = false; E(ps ? 'Set-Location : El elemento no es una carpeta.' : cmdw ? 'El nombre del directorio no es valido.' : 'bash: cd: ' + pos[0] + ': Not a directory'); } else { cwd = t; ops.push({ op: 'cd' }); }
        break;
      }
      case 'ls': {
        const t = pos.length ? resolve(pos[0]) : cwd, n = get(t); if (!n) { ok = false; nf(pos[0] || '', 'ls'); break; }
        const items = n.d ? sorted(n) : [n], base = n.d ? t : t.slice(0, -1); let L = [];
        if (ps) { if (items.length) { L = ['', '    Directory: ' + pstr(base), '', 'Mode'.padEnd(8) + 'LastWriteTime'.padEnd(20) + 'Length'.padStart(8) + ' Name', '----'.padEnd(8) + '-------------'.padEnd(20) + '------'.padStart(8) + ' ----']; items.forEach(x => L.push((x.d ? 'd-----' : '-a----').padEnd(8) + dstr(x.t).padEnd(20) + String(x.d ? '' : x.txt.length).padStart(8) + ' ' + x.n)); L.push(''); } }
        else if (cmdw) { let nf_ = 0, nd = 0, by = 0; L = [' El volumen de la unidad C no tiene etiqueta.', ' Directorio de ' + pstr(base), '']; if (n.d && t.length > 1) { L.push(dstr(n.t) + '    <DIR>          .'); L.push(dstr(n.t) + '    <DIR>          ..'); nd += 2; } items.forEach(x => { if (x.d) { nd++; L.push(dstr(x.t) + '    <DIR>          ' + x.n); } else { nf_++; by += x.txt.length; L.push(dstr(x.t) + String(x.txt.length).padStart(18) + ' ' + x.n); } }); L.push(String(nf_).padStart(16) + ' archivos' + String(by).padStart(14) + ' bytes'); L.push(String(nd).padStart(16) + ' dirs'); }
        else {
          const all = fl.has('a'); let it = items.filter(x => all || x.n[0] !== '.');
          if (fl.has('l')) { L = ['total ' + it.length * 4]; if (all && n.d) { L.push('drwxr-xr-x 2 ana ana 4096 ' + lsd(n.t) + ' .'); } it.forEach(x => L.push((x.d ? 'drwxr-xr-x' : '-rw-r--r--') + ' 1 ana ana ' + String(x.d ? 4096 : x.txt.length).padStart(5) + ' ' + lsd(x.t) + ' ' + x.n)); } else L = [(all && n.d ? ['.', '..'] : []).concat(it.map(x => x.n)).join('  ')];
        }
        emit(L); ops.push({ op: 'ls' }); break;
      }
      case 'mkdir': {
        if (!pos.length) { ok = false; E(ps ? 'mkdir : Falta el parametro Path.' : cmdw ? 'La sintaxis del comando no es correcta.' : 'mkdir: missing operand'); break; }
        pos.forEach(p => { const t = resolve(p), ex = get(t); if (ex) { ok = false; E(ps ? 'mkdir : Ya existe un elemento con el nombre especificado: ' + pstr(t) + '.' : cmdw ? 'Ya existe un subdirectorio o un archivo ' + p + '.' : "mkdir: cannot create directory '" + p + "': File exists"); return; } if (!win && !fl.has('p') && !get(t.slice(0, -1))) { ok = false; E("mkdir: cannot create directory '" + p + "': No such file or directory"); return; } mk(t); ops.push({ op: 'mkdir' }); });
        break;
      }
      case 'new': {
        const kind = (named.itemtype || 'file').toLowerCase(), p = pos[0] || named.name; if (!p) { ok = false; E('New-Item : Falta el parametro Path.'); break; }
        const t = resolve(p); if (get(t)) { ok = false; E('New-Item : Ya existe el elemento ' + pstr(t) + '.'); break; }
        if (kind.startsWith('dir')) mk(t); else { const par = get(t.slice(0, -1)); if (!par) { ok = false; nf(p, 'x'); break; } put(t, ''); } ops.push({ op: 'mkdir' }); break;
      }
      case 'touch': pos.forEach(p => { const t = resolve(p), ex = get(t); if (ex) { ex.t = new Date(); return; } if (!get(t.slice(0, -1))) { ok = false; E("touch: cannot touch '" + p + "': No such file or directory"); return; } put(t, ''); ops.push({ op: 'mkdir' }); }); break;
      case 'echo': {
        const txt = pos.join(' '); if (cmdw && !pos.length && !redir) { P('ECHO esta activado.'); break; } emit([txt]); ops.push({ op: 'echo' }); break;
      }
      case 'set': case 'add': {
        const p = pos[0], v = named.value !== undefined ? named.value : pos.slice(1).join(' '); if (!p) { ok = false; E('Falta el parametro Path.'); break; }
        const t = resolve(p), par = get(t.slice(0, -1)); if (!par) { ok = false; nf(p, 'x'); break; } const ex = get(t), last = t[t.length - 1];
        if (op === 'add' && ex && !ex.d) ex.txt = ex.txt ? ex.txt + '\n' + v : v; else par.k.set(K(last), F(last, v)); ops.push({ op: 'write' }); break;
      }
      case 'cat': {
        if (cmdw && pos[0] && pos[0].toLowerCase() === 'nul' && redir) { writeTo(''); break; }
        if (!pos.length) { ok = false; E(cmdw ? 'La sintaxis del comando no es correcta.' : 'Falta el nombre del archivo.'); break; }
        pos.forEach(p => { const t = resolve(p), n = get(t); if (!n) { ok = false; nf(p, 'cat'); return; } if (n.d) { ok = false; E(win ? 'Acceso denegado.' : 'cat: ' + p + ': Is a directory'); return; } emit(n.txt === '' ? [] : n.txt.split('\n')); ops.push({ op: 'cat' }); });
        break;
      }
      case 'cp': case 'xcopy': case 'mv': {
        const isMv = op === 'mv'; if (pos.length < 2) { ok = false; E(ps ? name + ' : Falta el destino.' : cmdw ? 'La sintaxis del comando no es correcta.' : (isMv ? 'mv' : 'cp') + ': missing destination file operand after \'' + (pos[0] || '') + "'"); break; }
        const st = resolve(pos[0]), sn = get(st); if (!sn) { ok = false; nf(pos[0], isMv ? 'mv' : 'cp'); break; }
        let dt = resolve(pos[1]); const dn = get(dt); if (dn && dn.d) dt = dt.concat(sn.n);
        const rec = fl.has('r') || fl.has('recurse') || op === 'xcopy' || fl.has('e');
        if (sn.d && !isMv && !rec && !ps && !cmdw) { ok = false; E("cp: -r not specified; omitting directory '" + pos[0] + "'"); break; }
        if (sn.d && !isMv && cmdw && op === 'cp') { ok = false; E('El sistema no puede encontrar el archivo especificado.'); break; }
        if (dt.join('/') === st.join('/')) { ok = false; E(win ? 'El archivo no se puede copiar sobre si mismo.' : 'cp: same file'); break; }
        if (sn.d && dt.join('/').startsWith(st.join('/') + '/')) { ok = false; E('No se puede copiar una carpeta dentro de si misma.'); break; }
        const par = get(dt.slice(0, -1)); if (!par || !par.d) { ok = false; nf(pos[1], 'x'); break; }
        const nn = dt[dt.length - 1]; let c = copyNode(sn, nn); if (sn.d && !isMv && ps && !rec) c = D(nn);
        par.k.set(K(nn), c); if (isMv) { const sp = get(st.slice(0, -1)); sp.k.delete(K(sn.n)); if (st.join('/') === cwd.slice(0, st.length).join('/') && cwd.length >= st.length) cwd = dt.concat(cwd.slice(st.length)); }
        if (cmdw) P(isMv ? '        1 archivos movidos.' : '        1 archivo(s) copiado(s).'); ops.push({ op: isMv ? 'mv' : 'cp' }); break;
      }
      case 'ren': {
        if (pos.length < 2) { ok = false; E('La sintaxis del comando no es correcta.'); break; }
        const st = resolve(pos[0]), sn = get(st); if (!sn) { ok = false; nf(pos[0], 'x'); break; } const nn = pos[1], par = get(st.slice(0, -1));
        if (par.k.get(K(nn))) { ok = false; E(win ? 'Ya existe un archivo con ese nombre o no se encuentra el archivo.' : 'Ya existe.'); break; }
        par.k.delete(K(sn.n)); sn.n = nn; par.k.set(K(nn), sn); ops.push({ op: 'mv' }); break;
      }
      case 'rm': case 'rmdir': {
        if (!pos.length) { ok = false; E(ps ? 'Remove-Item : Falta el parametro Path.' : cmdw ? 'La sintaxis del comando no es correcta.' : name + ': missing operand'); break; }
        const rec = fl.has('r') || fl.has('recurse') || fl.has('s') || fl.has('R');
        pos.forEach(p => {
          const t = resolve(p), n = get(t); if (!n) { ok = false; if (cmdw) E(op === 'rmdir' ? 'El sistema no puede encontrar el archivo especificado.' : 'No se pudo encontrar ' + pstr(t)); else nf(p, op === 'rmdir' ? 'rmdir' : 'rm'); return; }
          if (pre(home, t)) { ok = false; E('No se puede borrar una carpeta de la que cuelga tu carpeta personal.'); return; }
          if (pre(cwd, t)) { ok = false; E(win ? 'El proceso no tiene acceso al archivo porque esta siendo utilizado por otro proceso.' : 'No puedes borrar la carpeta en la que estas: sal antes con cd ..'); return; }
          if (n.d) {
            const empty = n.k.size === 0;
            if (!win && op === 'rm' && !rec) { ok = false; E("rm: cannot remove '" + p + "': Is a directory"); return; }
            if (!win && op === 'rmdir' && !empty) { ok = false; E("rmdir: failed to remove '" + p + "': Directory not empty"); return; }
            if (cmdw && op === 'rm') { ok = false; E('Acceso denegado: del borra archivos. Para una carpeta usa rmdir.'); return; }
            if (cmdw && !empty && !rec) { ok = false; E('El directorio no esta vacio.'); return; }
            if (ps && !empty && !rec) { ok = false; E('Remove-Item : El elemento ' + pstr(t) + ' tiene elementos secundarios y no se especifico el parametro Recurse.'); return; }
          }
          get(t.slice(0, -1)).k.delete(K(n.n)); ops.push({ op: 'rm' });
        });
        break;
      }
      case 'clear': ops.push({ op: 'clear' }); return { out: [], clear: true };
      case 'whoami': emit([win ? 'pc\\ana' : 'ana']); break;
      case 'help': HELP.split('\n').forEach(l => P(l)); break;
    }
    return { out, bad: !ok };
  }
  const state = { get, home, NM, sub, resolve, exec, prompt, cwd: () => cwd.slice(), ops: () => ops, resetOps: () => { ops = []; } };
  return state;
}

ANIM.termlab = {
  html: (b, bi) => alBox(b, alRoot('termlab', bi,
    '<div class="tl-sh" role="tablist" aria-label="Sistema operativo">' + [['ps', 'PowerShell (Windows)'], ['cmd', 'CMD (Windows)'], ['sh', 'Bash (Linux)']].map(([k, n]) => '<button type="button" role="tab" data-ts="' + k + '">' + n + '</button>').join('') + '</div>' +
    '<div class="tl-bd"><div class="tl-term"><div class="tl-out" role="log" aria-live="polite" tabindex="0"></div><label class="tl-in"><span class="tl-pr"></span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Escribe un comando y pulsa Intro"></label></div>' +
    '<div class="tl-tk"><div class="tl-pg"><i></i></div><p class="tl-n"></p><ol class="tl-ls"></ol><div class="tl-ac"><button type="button" data-t="hint">💡 Pista</button><button type="button" data-t="sol">👁 Ver la solución</button><button type="button" data-t="reset">↺ Reiniciar</button></div><p class="tl-hint" aria-live="polite"></p></div></div>')),
  bind(root, b) {
    let shell = (typeof window.__shell === 'function' ? window.__shell() : 'ps'); if (!['ps', 'cmd', 'sh'].includes(shell)) shell = 'ps';
    let E, cur = 0, used = 0, hist = [], hp = 0;
    const out = root.querySelector('.tl-out'), inp = root.querySelector('input'), pr = root.querySelector('.tl-pr'), ls = root.querySelector('.tl-ls'), hint = root.querySelector('.tl-hint'), n = root.querySelector('.tl-n'), bar = root.querySelector('.tl-pg i');
    const T = s => String(s).replace(/\{(\w+)\}/g, (m, k) => E.NM[k] || m);
    const sol = t => T(typeof t.sol === 'string' ? t.sol : t.sol[shell]);
    const okTask = t => {
      if (t.op) return E.ops().some(o => o.op === t.op);
      const rel = p => E.home.concat(E.sub(p));
      if (t.cwd) { const a = E.cwd().join('/'), r = rel(t.cwd).join('/'); return shell === 'sh' ? a === r : a.toLowerCase() === r.toLowerCase(); }
      let r = true;
      if (t.dir) { const x = E.get(rel(t.dir)); r = r && !!x && x.d; }
      if (t.file) { const x = E.get(rel(t.file)); r = r && !!x && !x.d && [].concat(t.has || []).every(h => x.txt.toLowerCase().includes(h.toLowerCase())); }
      if (t.absent) r = r && !E.get(rel(t.absent));
      return r;
    };
    const paintList = () => {
      ls.innerHTML = b.tasks.map((t, i) => '<li class="' + (i < cur ? 'ok' : i === cur ? 'on' : '') + '"><span class="ck">' + (i < cur ? '✓' : i + 1) + '</span><span>' + esc(T(t.say)) + (i < cur && t.why ? '<small>' + esc(T(t.why)) + '</small>' : '') + '</span></li>').join('');
      bar.style.width = (cur / b.tasks.length * 100) + '%';
      n.textContent = cur >= b.tasks.length ? '🎉 ¡Ejercicio completo!' + (used ? ' Has usado ' + used + ' ayuda' + (used > 1 ? 's' : '') + '.' : ' Sin ayudas: perfecto.') : 'Ejercicio ' + (cur + 1) + ' de ' + b.tasks.length;
      n.classList.toggle('fin', cur >= b.tasks.length);
      root.querySelector('.tl-ac').hidden = cur >= b.tasks.length && false;
    };
    const log = (t, c) => { const d = document.createElement('div'); d.className = 'tl-l ' + (c || ''); d.textContent = t; out.appendChild(d); out.scrollTop = out.scrollHeight; };
    const start = () => {
      E = makeTermEngine(shell, b.seed); cur = 0; used = 0; hint.textContent = ''; out.innerHTML = '';
      root.querySelectorAll('[data-ts]').forEach(x => { const on = x.dataset.ts === shell; x.setAttribute('aria-selected', on); x.classList.toggle('on', on); });
      root.querySelector('.tl-term').className = 'tl-term ' + shell;
      log(shell === 'ps' ? 'Windows PowerShell (practica). Escribe help para ver los comandos.' : shell === 'cmd' ? 'Microsoft Windows [practica]. Escribe help para ver los comandos.' : 'Terminal Linux (practica). Escribe help para ver los comandos.', 'dim');
      pr.textContent = E.prompt(); E.resetOps(); paintList(); if (cur === 0) inp.value = '';
    };
    const run = line => {
      log(E.prompt() + line, 'cmd'); const r = E.exec(line);
      if (r.clear) out.innerHTML = ''; else r.out.forEach(o => log(o.t, o.c));
      pr.textContent = E.prompt();
      if (cur < b.tasks.length && okTask(b.tasks[cur]) && !r.bad) {
        cur++; hint.textContent = ''; E.resetOps(); paintList();
        const d = document.createElement('div'); d.className = 'tl-l good'; d.textContent = cur >= b.tasks.length ? '✔ ¡Todos los ejercicios completados!' : '✔ Correcto. Siguiente ejercicio.'; out.appendChild(d); out.scrollTop = out.scrollHeight;
      }
    };
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const v = inp.value; if (v.trim()) { hist.push(v); hp = hist.length; } run(v); inp.value = ''; }
      else if (e.key === 'ArrowUp') { if (hp > 0) { hp--; inp.value = hist[hp] || ''; } e.preventDefault(); }
      else if (e.key === 'ArrowDown') { if (hp < hist.length) { hp++; inp.value = hist[hp] || ''; } e.preventDefault(); }
    });
    root.querySelector('.tl-term').addEventListener('click', e => { if (!window.getSelection().toString()) inp.focus(); });
    root.addEventListener('click', e => {
      const s = e.target.closest('[data-ts]'); if (s) { shell = s.dataset.ts; start(); return; }
      const a = e.target.closest('[data-t]'); if (!a) return; const t = b.tasks[cur];
      if (a.dataset.t === 'reset') { start(); return; }
      if (!t) return; used++;
      if (a.dataset.t === 'hint') hint.textContent = '💡 ' + T(typeof t.hint === 'object' ? t.hint[shell] : t.hint || 'Piensa qué comando hace justo esto. Si dudas, escribe help.'); else { hint.textContent = '👁 Solución para este sistema: ' + sol(t); inp.value = sol(t); inp.focus(); }
      paintList();
    });
    start();
  }
};

/* ---- Fotografía: la misma escena sin planificar y bien compuesta ---- */
function photoHtml(b) {
  const clutter = '<rect x="20" y="30" width="70" height="46" fill="#8b6f6f"/><rect x="380" y="20" width="60" height="70" fill="#6f8b82"/><rect x="330" y="150" width="90" height="30" fill="#c9c04a"/><circle cx="70" cy="130" r="22" fill="#a05a5a"/><path d="M0 200 L480 120" stroke="#222" stroke-width="3"/>';
  return '<div class="blk"><h3 class="bt">' + esc(b.title) + '</h3>' + (b.note ? '<p class="cnote">' + esc(b.note) + '</p>' : '') +
    '<div class="pho" data-photo="1" data-state="mal"><div class="pho-stage"><svg viewBox="0 0 480 320" role="img" aria-label="Escena con una flor en un jarrón, sin planificar y bien compuesta">' +
    '<defs><linearGradient id="phw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf4e8"/><stop offset="1" stop-color="#e3d2b8"/></linearGradient><linearGradient id="pht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7b184"/><stop offset="1" stop-color="#b98c5f"/></linearGradient><radialGradient id="phl" cx=".1" cy=".05" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="ph-mal"><g transform="rotate(7 240 160) translate(-30 -20) scale(1.12)"><rect width="480" height="340" fill="#5e5e68"/>' + clutter + '<rect y="165" width="480" height="175" fill="#7a6a5a"/><rect x="225" y="170" width="28" height="30" rx="5" fill="#3f6b5a"/><line x1="239" y1="170" x2="239" y2="140" stroke="#3b7a52" stroke-width="3"/>' + flowerSvg(239, 130, .5, '#ff8fb1') + '<ellipse cx="236" cy="182" rx="12" ry="5" fill="#fff" opacity=".85"/></g></g>' +
    '<g class="ph-bien"><rect width="480" height="320" fill="url(#phw)"/><rect y="213" width="480" height="107" fill="url(#pht)"/><ellipse cx="322" cy="216" rx="34" ry="7" fill="#000" opacity=".16"/><rect x="302" y="164" width="40" height="50" rx="9" fill="#1f6b52"/><rect x="306" y="170" width="6" height="38" rx="3" fill="#fff" opacity=".22"/><line x1="322" y1="132" x2="322" y2="166" stroke="#2f8f5d" stroke-width="5" stroke-linecap="round"/><ellipse cx="338" cy="150" rx="14" ry="6" transform="rotate(-30 338 150)" fill="#2f8f5d"/>' + flowerSvg(322, 100, 1.1, '#ff8fb1') + '<rect width="480" height="320" fill="url(#phl)"/></g>' +
    '<g class="ph-grid" stroke="#fff" stroke-width="1.6" fill="none" opacity="0"><line x1="160" y1="0" x2="160" y2="320"/><line x1="320" y1="0" x2="320" y2="320"/><line x1="0" y1="106.7" x2="480" y2="106.7"/><line x1="0" y1="213.3" x2="480" y2="213.3"/><g fill="#f2b632" stroke="#1a1a1a"><circle cx="160" cy="106.7" r="6"/><circle cx="320" cy="106.7" r="6"/><circle cx="160" cy="213.3" r="6"/><circle cx="320" cy="213.3" r="6"/></g></g></svg></div>' +
    '<div class="pho-side"><div class="cl-tg"><button type="button" data-ph="mal" class="on">Sin planificar</button><button type="button" data-ph="bien">Bien compuesta</button><button type="button" data-ph="grid">Regla de tercios</button></div><ul class="pho-list" aria-live="polite"></ul></div></div></div>';
}
function bindPhotoLab(root) {
  const L = { mal: ['Protagonista pequeño y en el centro: la mirada no sabe adónde ir.', 'Horizonte inclinado: la imagen parece un error.', 'Fondo con objetos que distraen.', 'Luz dura y plana, con un reflejo que tapa el detalle.'], bien: ['Protagonista en una intersección de la regla de tercios.', 'Horizonte recto sobre la línea inferior.', 'Fondo limpio, con espacio vacío a su izquierda.', 'Luz suave y lateral que da volumen.'] };
  const ul = root.querySelector('.pho-list'), btns = [...root.querySelectorAll('[data-ph]')];
  const draw = () => { const st = root.dataset.state; ul.innerHTML = L[st].map(x => '<li class="' + (st === 'bien' ? 'ok' : 'ko') + '">' + (st === 'bien' ? '✓ ' : '✗ ') + esc(x) + '</li>').join(''); btns.forEach(x => { if (x.dataset.ph !== 'grid') x.classList.toggle('on', x.dataset.ph === st); }); };
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    if (b.dataset.ph === 'grid') { const on = root.dataset.grid !== '1'; root.dataset.grid = on ? '1' : '0'; b.classList.toggle('on', on); return; }
    root.dataset.state = b.dataset.ph; draw();
  });
  draw();
}

/* ---- CSS en directo: se escribe a la izquierda y la página cambia a la derecha ---- */
function bindCssLive(root, b) {
  const code = root.querySelector('.cl-code'), fr = root.querySelector('iframe'), say = root.querySelector('.cl-say'), stepL = root.querySelector('.cl-step'), btns = [...root.querySelectorAll('[data-cs]')], playB = root.querySelector('[data-cc=play]');
  fr.srcdoc = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style id="s"></style></head><body>' + b.html + '</body></html>';
  let my = 0, playing = !reduce, cur = -1;
  const doc = () => fr.contentDocument, styleEl = () => doc() && doc().getElementById('s');
  const frame = root.querySelector('.cl-frame');
  /* Con CSP estricta no se puede escribir texto dentro de un <style> en caliente: se inserta cada regla por CSSOM (insertRule), que la CSP permite */
  const rulesOf = css => { const out = []; let depth = 0, cur = ''; css.replace(/\/\*[\s\S]*?\*\//g, '').split('').forEach(ch => { cur += ch; if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { out.push(cur.trim()); cur = ''; } }); return out; };
  const setCss = (s, css) => { const sh = s.sheet; if (!sh) { s.textContent = css; return; } while (sh.cssRules.length) sh.deleteRule(0); rulesOf('body{margin:0}\n' + css).forEach(r => { try { sh.insertRule(r, sh.cssRules.length); } catch (e) { } }); };
  const apply = css => { const s = styleEl(); if (!s) return; setCss(s, css); if (css && frame) { frame.classList.remove('flash'); void frame.offsetWidth; frame.classList.add('flash'); } };
  const hl = t => esc(t).replace(/(\/\*.*?\*\/)/g, '<i class="c">$1</i>').replace(/([.#][\w-]+|:[\w-]+|\[[^\]]+\])(?=[^{}]*\{)/g, '<i class="s">$1</i>').replace(/([\w-]+)(\s*:)(?![^{]*\{)/g, '<i class="p">$1</i>$2').replace(/(--[\w-]+)/g, '<i class="v">$1</i>');
  const mark = i => { btns.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.toggle('done', j < i); }); stepL.textContent = 'Paso ' + (i + 1) + ' de ' + b.steps.length; say.innerHTML = '<b>' + esc(b.steps[i][0]) + '</b><p>' + esc(b.steps[i][1]) + '</p>'; glossify(say); };
  const until = i => b.steps.slice(0, i).map(x => x[2]).join('\n\n');
  let running = false;
  async function play(from) {
    const run2 = ++my; running = true;
    const stop = () => { if (run2 === my) running = false; };
    let done = until(from);
    for (let i = from; i < b.steps.length; i++) {
      cur = i; mark(i);
      const add = (done ? '\n\n' : '') + b.steps[i][2];
      for (let k = 0; k <= add.length; k++) {
        if (run2 !== my) return stop();
        while (!playing && run2 === my) await sleep(150);
        const t = done + add.slice(0, k);
        code.innerHTML = hl(t) + '<span class="car"></span>';
        code.scrollTop = code.scrollHeight;
        if (add[k - 1] === '}' || k === add.length) apply(t);
        await sleep((add[k] === '\n' ? 60 : 18) / speed);
      }
      done += add; code.innerHTML = hl(done);
      if (b.steps[i][3] === 'tema') { const tb = root.querySelector('[data-cv=tema]'), w = doc() && doc().querySelector('.web'); if (w) { w.dataset.tema = 'oscuro'; tb.classList.add('on'); } }
      for (let w = 0; w < 26; w++) { if (run2 !== my) return stop(); await sleep(150 / speed); while (!playing && run2 === my) await sleep(150); }
    }
    running = false; playB.textContent = 'Reproducir'; playing = false;
    say.insertAdjacentHTML('beforeend', '<p class="cl-end">✓ Listo. Pulsa los botones de arriba para verla en móvil o en modo oscuro.</p>');
  }
  const jump = i => { my++; running = false; const t = until(i + 1); code.innerHTML = hl(t); apply(t); cur = i; mark(i); playing = false; playB.textContent = 'Reproducir'; };
  root.addEventListener('click', e => {
    const s2 = e.target.closest('[data-cs]'); if (s2) { jump(+s2.dataset.cs); return; }
    const c = e.target.closest('[data-cc]');
    if (c && c.dataset.cc === 'play') { if (!running) { if (cur >= b.steps.length - 1) cur = -1; playing = true; playB.textContent = 'Pausar'; play(cur + 1); return; } playing = !playing; playB.textContent = playing ? 'Pausar' : 'Reproducir'; return; }
    if (c && c.dataset.cc === 'again') { playing = true; playB.textContent = 'Pausar'; play(0); return; }
    const v = e.target.closest('[data-cv]');
    if (v) {
      const f = root.querySelector('.cl-frame');
      if (v.dataset.cv === 'tema') { const w = doc().querySelector('.web'); if (w) { const on = w.dataset.tema !== 'oscuro'; w.dataset.tema = on ? 'oscuro' : 'claro'; v.classList.toggle('on', on); v.classList.remove('pulse'); } }
      else { root.querySelectorAll('[data-cv=movil],[data-cv=pc]').forEach(x => x.classList.toggle('on', x === v)); f.classList.toggle('movil', v.dataset.cv === 'movil'); }
    }
  });
  const start = () => { apply(''); play(0); };
  if (fr.contentDocument && fr.contentDocument.readyState === 'complete' && styleEl()) start(); else fr.addEventListener('load', start, { once: true });
}
/* ---- Revisar y corregir las sugerencias de Lighthouse ---- */
function bindLhFix(root, b) {
  const CATS = ['Performance', 'Accessibility', 'Best Practices', 'SEO'];
  const code = root.querySelector('.lf-code'), file = root.querySelector('.lf-file'), stl = root.querySelector('.lf-st'), say = root.querySelector('.lf-say'), runEl = root.querySelector('.lf-run'), items = [...root.querySelectorAll('[data-ls]')], playB = root.querySelector('[data-lc=play]');
  const gs = [...root.querySelectorAll('.lf-g')];
  let scores = b.start.slice(), my = 0, playing = !reduce, running = false, cur = -1;
  const paint = (i, v) => { const g = gs[i]; g.style.setProperty('--v', v); g.classList.toggle('ok', v >= 90); g.classList.toggle('mid', v >= 50 && v < 90); g.classList.toggle('bad', v < 50); g.querySelector('b').textContent = Math.round(v); };
  scores.forEach((v, i) => paint(i, v));
  const hl = t => esc(t).replace(/(&lt;\/?[\w-]+)/g, '<i class="s">$1</i>').replace(/([\w-]+)(=)(&quot;)/g, '<i class="p">$1</i>$2$3').replace(/(\/\*.*?\*\/)/g, '<i class="c">$1</i>');
  const pause = async (ms, r) => { const t0 = performance.now(); while (performance.now() - t0 < ms / speed) { if (r !== my) return false; await sleep(60); while (!playing && r === my) await sleep(150); } return r === my; };
  const animateTo = (to, r) => new Promise(res => { const from = scores.slice(), t0 = performance.now(), D = reduce ? 1 : 1100 / speed; const f = t => { if (r !== my) return res(); const k = Math.min(1, (t - t0) / D), e = 1 - (1 - k) ** 3; to.forEach((v, i) => paint(i, from[i] + (v - from[i]) * e)); if (k < 1) requestAnimationFrame(f); else { scores = to.slice(); res(); } }; requestAnimationFrame(f); });
  const mark = i => {
    items.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.toggle('fixed', j < i); });
    const it = items[i]; if (it) { const l = it.parentElement; l.scrollTop = it.offsetTop - l.offsetTop - 40; }
    const st = b.steps[i]; file.textContent = st.file; stl.textContent = 'Arreglo ' + (i + 1) + ' de ' + b.steps.length;
    say.innerHTML = '<b>' + esc(st.es) + ' <small>(' + CATS[st.cat] + ')</small></b><p><b>Qué dice el informe:</b> ' + esc(st.det) + '</p><p class="lv-p"><b>En palabras sencillas:</b> ' + esc(st.plain) + '</p>'; glossify(say);
  };
  async function play(from) {
    const r = ++my; running = true;
    for (let i = from; i < b.steps.length; i++) {
      cur = i; mark(i); const st = b.steps[i];
      if (!(await pause(1400, r))) return;
      for (let k = 0; k <= st.code.length; k++) { if (r !== my) return; while (!playing && r === my) await sleep(150); code.innerHTML = hl(st.code.slice(0, k)) + '<span class="car"></span>'; await sleep((st.code[k] === '\n' ? 70 : 20) / speed); }
      code.innerHTML = hl(st.code);
      runEl.hidden = false; if (!(await pause(1100, r))) return; runEl.hidden = true;
      await animateTo(st.after, r); if (r !== my) return;
      items[i].classList.add('fixed'); items[i].classList.remove('on');
      say.insertAdjacentHTML('beforeend', '<p class="cl-end">✓ Superada. ' + CATS.map((c, j) => st.after[j] !== (i ? b.steps[i - 1].after : b.start)[j] ? c + ' ' + (i ? b.steps[i - 1].after : b.start)[j] + ' → ' + st.after[j] : '').filter(Boolean).join(' · ') + '</p>');
      if (!(await pause(2600, r))) return;
    }
    running = false; playing = false; playB.textContent = 'Reproducir';
    say.innerHTML = '<b>Resultado final</b><p>Performance ' + b.start[0] + ' → ' + scores[0] + ' · Accessibility ' + b.start[1] + ' → ' + scores[1] + ' · Best Practices ' + b.start[2] + ' → ' + scores[2] + ' · SEO ' + b.start[3] + ' → ' + scores[3] + '.</p><p class="lv-p"><b>En palabras sencillas:</b> no hace falta arreglarlo todo de golpe. Lee cada sugerencia, corrige una, vuelve a medir y sigue con la siguiente.</p>'; glossify(say);
  }
  const jump = i => { my++; running = false; playing = false; playB.textContent = 'Reproducir'; runEl.hidden = true; const to = i ? b.steps[i - 1].after : b.start; scores = to.slice(); scores.forEach((v, j) => paint(j, v)); cur = i - 1; mark(i); code.innerHTML = hl(b.steps[i].code); };
  root.addEventListener('click', e => {
    const it = e.target.closest('[data-ls]'); if (it) { jump(+it.dataset.ls); return; }
    const c = e.target.closest('[data-lc]'); if (!c) return;
    if (c.dataset.lc === 'again') { scores = b.start.slice(); scores.forEach((v, j) => paint(j, v)); items.forEach(x => x.classList.remove('fixed', 'on')); playing = true; playB.textContent = 'Pausar'; play(0); return; }
    if (!running) { if (cur >= b.steps.length - 1) { cur = -1; scores = b.start.slice(); scores.forEach((v, j) => paint(j, v)); items.forEach(x => x.classList.remove('fixed')); } playing = true; playB.textContent = 'Pausar'; play(cur + 1); return; }
    playing = !playing; playB.textContent = playing ? 'Pausar' : 'Reproducir';
  });
  const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { io.disconnect(); if (!reduce) play(0); else jump(0); } }, { threshold: .25 });
  io.observe(root);
}

/* ---- Lista de comprobación: ¿me fío de este conector o skill? ---- */
function bindChecklist(root, b) {
  const boxes = [...root.querySelectorAll('[data-ci]')], bar = root.querySelector('.ck-bar i'), p = root.querySelector('.ck-res p');
  const upd = () => { const n = boxes.filter(x => x.checked).length, k = n / boxes.length; bar.style.width = (k * 100) + '%'; bar.style.background = k === 1 ? '#1f9d6b' : k >= .6 ? '#f2b632' : '#e5484d'; const v = b.verdicts.find(([min]) => n >= min); p.textContent = n + ' de ' + boxes.length + ' comprobaciones. ' + (v ? v[1] : ''); };
  root.addEventListener('change', upd); upd();
}

/* ---- Recorrido animado: subir un parche con Upload files ---- */
const GH_FILES = [['📁', 'assets', 'fix: estilos del menu', '3 days ago'], ['📁', '.github/workflows', 'ci: publicar con Actions', 'last week'], ['📄', '.gitignore', 'chore: ignorar node_modules', 'last week'], ['📄', '404.html', 'feat: pagina 404', 'last week'], ['📄', 'index.html', 'feat: landing', '3 days ago'], ['📄', 'README.md', 'docs: instrucciones', 'last week']];
const PATCH = [['assets/css/styles.css', '18 KB'], ['assets/js/main.js', '7 KB'], ['index.html', '9 KB']];
function ghScreen(k) {
  const head = '<div class="gh-head"><b>ana-dev / mi-web</b><span class="gh-pub">Public</span></div>';
  const bar = (menu, hi) => '<div class="gh-row"><span class="gh-branch">⑂ main ▾</span><span class="gh-sp"></span><span class="gh-btn' + (hi ? ' hi' : '') + '">Add file ▾</span><span class="gh-btn green">&lt;&gt; Code ▾</span>' + (menu ? '<div class="gh-menu"><span>＋ Create new file</span><span class="hi">⤴ Upload files</span></div>' : '') + '</div>';
  const list = '<div class="gh-files">' + GH_FILES.map(f => '<div><span>' + f[0] + ' ' + f[1] + '</span><span class="m">' + f[2] + '</span><span class="m">' + f[3] + '</span></div>').join('') + '</div>';
  if (k === 'repo') return head + bar(false, true) + list;
  if (k === 'menu') return head + bar(true, true) + list;
  if (k === 'drop') return head + '<div class="gh-path">mi-web / <b>Upload files</b></div><div class="gh-drop on"><div class="gh-fly"><span>📁 assets</span><span>📄 index.html</span></div><b>Drag files here to add them to your repository</b><span>Or choose your files</span></div>';
  if (k === 'files') return head + '<div class="gh-path">mi-web / <b>Upload files</b></div><div class="gh-drop small"><b>Drag additional files here</b></div><div class="gh-up">' + PATCH.map((f, i) => '<div style="animation-delay:' + i * 180 + 'ms"><span>📄 ' + f[0] + '</span><span class="m">' + f[1] + '</span><span class="ok">✓</span></div>').join('') + '</div>';
  if (k === 'commit') return '<div class="gh-commit"><b>Commit changes</b><input value="fix: corregir ruta del logo y estilos del menu" readonly><textarea readonly>Parche v1.0.1: logo en minusculas y menu responsive.</textarea><label><input type="radio" disabled> Commit directly to the <code>main</code> branch.</label><label class="sel"><input type="radio" checked disabled> Create a <b>new branch</b> for this commit and start a pull request.</label><div class="gh-newb">⑂ parche-v1.0.1</div><span class="gh-btn green big">Propose changes</span></div>';
  if (k === 'pr') return '<div class="gh-pr"><b>Open a pull request</b><div class="gh-cmp">base: <code>main</code> ← compare: <code>parche-v1.0.1</code> <span class="ok">✓ Able to merge</span></div><div class="gh-diff"><div class="f">index.html</div><div class="del">- &lt;img src="img/Logo.PNG" alt="Mesa Creativa"&gt;</div><div class="add">+ &lt;img src="assets/img/logo.webp" alt="Mesa Creativa"&gt;</div><div class="f">assets/css/styles.css</div><div class="del">-   .menu { display: flex; }</div><div class="add">+   .menu { display: flex; flex-wrap: wrap; }</div></div><span class="gh-btn green big">Create pull request</span></div>';
  if (k === 'merge') return '<div class="gh-pr"><b>fix: corregir ruta del logo y estilos del menu <span class="m">#7</span></b><div class="gh-checks"><span class="ok">✓</span> All checks have passed<br><span class="m">deploy · lighthouse · linkinator</span></div><span class="gh-btn green big pulse">Merge pull request</span><div class="gh-merged">⑃ Pull request successfully merged and closed</div></div>';
  return '<div class="gh-pr"><b>Actions · Deploy to GitHub Pages</b><div class="gh-run"><span class="ok">✓</span> fix: corregir ruta del logo y estilos del menu <span class="m">main · 41s</span></div><div class="gh-live"><span>🌐 ana-dev.github.io/mi-web</span><b>Web actualizada</b></div><pre class="gh-term">git pull\nUpdating b19f0a4..d4e8a17\nFast-forward</pre></div>';
}
function bindGhUpload(root, b) {
  const steps = b.steps, scr = root.querySelector('.gh-screen'), btns = [...root.querySelectorAll('[data-ghs]')], prog = root.querySelector('.gh-prog i'), playB = root.querySelector('[data-gha=play]');
  let i = 0, playing = !reduce, t0 = 0, raf = 0;
  const DUR = 5200;
  const show = k => { i = (k + steps.length) % steps.length; btns.forEach((x, j) => { x.classList.toggle('on', j === i); x.classList.toggle('done', j < i); }); scr.innerHTML = '<div class="gh-in">' + ghScreen(steps[i][2]) + '</div>'; t0 = performance.now(); };
  const tick = t => { if (!root.isConnected) return; if (playing) { const k = Math.min(1, (t - t0) / (DUR / speed)); prog.style.width = (k * 100) + '%'; if (k >= 1) show(i + 1); } raf = requestAnimationFrame(tick); };
  const setPlay = v => { playing = v; playB.textContent = v ? 'Pausar' : 'Reproducir'; t0 = performance.now(); if (!v) prog.style.width = '0%'; };
  root.addEventListener('click', e => { const s = e.target.closest('[data-ghs]'); if (s) { setPlay(false); show(+s.dataset.ghs); return; } const a = e.target.closest('[data-gha]'); if (!a) return; if (a.dataset.gha === 'play') setPlay(!playing); else { setPlay(false); show(i + (a.dataset.gha === 'next' ? 1 : -1)); } });
  show(0); setPlay(playing); raf = requestAnimationFrame(tick); void raf;
}

/* ---- Cuestionario genérico ---- */
function quizHtml(qs) {
  return qs.map(([q, opts], i) => '<div class="card q" data-q="' + i + '"><h3>' + (i + 1) + '. ' + esc(q) + '</h3><div class="opts">' + opts.map((o, j) => '<button type="button" data-o="' + j + '">' + esc(o) + '</button>').join('') + '</div><p class="fb" aria-live="polite"></p></div>').join('');
}
function bindQuiz(box, qs, onScore) {
  box.addEventListener('click', e => {
    const b = e.target.closest('.opts button'); if (!b || b.disabled) return;
    const card = b.closest('.q'), qi = +card.dataset.q, oi = +b.dataset.o, [, , right, expl] = qs[qi];
    card.querySelectorAll('.opts button').forEach((x, j) => { x.disabled = true; if (j === right) x.classList.add('right'); });
    if (oi !== right) b.classList.add('wrong');
    card.dataset.ok = oi === right ? '1' : '0';
    card.querySelector('.fb').textContent = (oi === right ? 'Correcto. ' : 'No es esa. ') + expl;
    onScore(box.querySelectorAll('.q[data-ok="1"]').length, box.querySelectorAll('.q[data-ok]').length);
  });
}

/* ---- Vista de un módulo ---- */
function renderModule(m) {
  lab.m = m; const n = m.n, done = doneSet();
  const prev = n > 1 ? '#modulo-' + (n - 1) : '#inicio', next = '#modulo-' + (n + 1);
  const nextName = n < MODS.length ? MODS[n].title : D.final.title;
  const all = [...MODS, D.final];
  const blocks = (m.compare ? compareHtml(m.compare) : '') + (m.metrics ? metricsHtml(m.metrics) : '') + m.blocks.map(blockHtml).join('');
  $('mod-view').innerHTML =
    '<section class="band top hero-b">' + ridge + '<div class="wrap"><div class="mtop"><span class="chip-b">Módulo ' + n + ' de ' + D.total + '</span>' + (m.group ? '<span class="chip-b grp">' + esc(m.group) + '</span>' : '') + '<span class="chip-b">' + esc(m.level) + '</span><span class="chip-b">' + esc(m.time) + '</span></div>' +
    (SOLO ? '<p class="solo-back"><a href="../#ruta">← Índice del curso</a></p>' : '') +
    '<h1>' + esc(m.title) + '</h1><p class="lead">' + esc(m.goal) + '</p>' +
    (!SOLO && ONLINE && PAGES[m.slug] ? '<p class="solo-link"><a href="' + PAGES[m.slug] + '">Abrir esta lección en su propia página</a></p>' : '') +
    '<a class="btn gold tolab" href="#lab-sec" data-tolab>▶ Ir al laboratorio</a><nav class="dots" aria-label="Módulos">' + all.map(x => '<a href="#' + x.id + '" data-n="' + x.n + '" title="' + esc(x.title) + '"' + (x.n === n ? ' aria-current="page"' : '') + (done.has(x.n) ? ' class="done"' : '') + '>' + x.n + '</a>').join('') + '</nav></div></section>' +
    '<section class="band labband" id="lab-sec"><div class="wrap"><div class="sec-h"><h2>Laboratorio</h2><p>' + esc(m.intro) + '</p></div>' +
    '<div class="lessons" id="lessons" role="tablist" aria-label="Lecciones">' + m.lessons.map((l, i) => '<button type="button" role="tab" data-i="' + i + '">' + (i + 1) + '. ' + esc(l.t) + '</button>').join('') + '</div>' +
    (m.sim ? simLabHtml(m) : '<div class="lab xpmode"><div class="win ' + (m.fixed ? 'sh' : shell) + '"' + (m.fixed ? ' data-fixed="1"' : '') + '><div class="bar"><div class="tab"><span class="t-ico">' + icons[m.fixed ? 'sh' : shell] + '</span><span class="t-title">' + (m.fixed ? 'JSLinux · Alpine Linux 3.12' : esc(D.shells[shell].title)) + '</span></div><div class="ctl" aria-hidden="true"><span>&#8211;</span><span>&#9633;</span><span>&#10005;</span></div></div>' +
    '<div class="tbody" id="lterm" aria-live="polite"></div><div class="tools"><button class="pri" id="lplay" type="button">Pausar</button><button id="lagain" type="button">Repetir lección</button><button id="lnext" type="button">Siguiente lección</button><button id="lspeed" type="button">Velocidad ' + speed + 'x</button><button id="lfull" class="sp" type="button" data-full title="Pantalla completa (Esc para salir)">⛶ Pantalla completa</button><button id="lcopy" type="button">Copiar comandos</button></div></div>' +
    (m.fixed ? '<div class="perm" id="lperm" aria-label="Quién puede hacer qué"></div>' : '<div class="xp win" id="lxp" aria-label="Explorador de archivos sincronizado con la terminal"></div>') + '<aside class="card cmdpanel"><h3>Comandos de esta lección</h3><div class="live-n" id="llive" aria-live="polite"></div><ol class="cmdlist" id="cmdlist"></ol><p class="shellnote">' + (m.fixed ? 'Este laboratorio usa Linux en JSLinux, sea cual sea la terminal elegida arriba.' : 'Cambia de terminal en la barra superior: PowerShell, CMD o Linux.') + '</p></aside></div></div>') + '</section>' +
    '<section class="band alt"><div class="wrap blocks">' + blocks + '</div></section>' +
    '<section class="band"><div class="wrap"><div class="sec-h"><h2>Cuestionario del módulo ' + n + '</h2><p>' + m.quiz.length + ' preguntas. Con tres aciertos, el módulo queda completado y se marca en dorado en la ruta.</p></div>' +
    '<div class="quiz" id="mquiz">' + quizHtml(m.quiz) + '</div>' +
    '<div class="qres" id="mres"><p id="mres-t">Responde las cuatro preguntas para ver tu resultado.</p><button type="button" id="mreset">Repetir cuestionario</button><a class="btn gold" href="' + next + '">Siguiente: ' + esc(nextName) + '</a></div>' +
    '<div class="mnav" style="margin-top:28px"><a class="btn" href="' + prev + '">' + (n > 1 ? 'Módulo anterior' : 'Volver a la ruta') + '</a><a class="btn" href="#inicio">Ruta de aprendizaje</a></div></div></section>';
  const go = i => (m.sim ? simPlay(i) : labPlay(i));
  const lp = () => { resume(); $('lplay').textContent = m.sim ? 'Pausar demostración' : 'Pausar'; if (lab.sim) lab.sim.setPause(null); };
  const toLab = () => { const l = $('lessons'), hd = document.querySelector('.site'); if (!l) return; const y = l.getBoundingClientRect().top + window.scrollY - (hd ? hd.offsetHeight : 0) - 10; window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' }); };
  $('mod-view').querySelector('[data-tolab]').addEventListener('click', e => { e.preventDefault(); toLab(); });
  $('lessons').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { lp(); go(+b.dataset.i); toLab(); } });
  $('lnext').addEventListener('click', toLab);
  $('lfull').addEventListener('click', () => toggleFull($('lab-sec')));
  $('lplay').addEventListener('click', () => { if (m.sim) { if (paused) simResume(); else simPause(); } else togglePause('lplay', lab.xp); });
  $('lagain').addEventListener('click', () => { lp(); go(lab.li); });
  $('lnext').addEventListener('click', () => { lp(); go((lab.li + 1) % m.lessons.length); });
  $('lspeed').addEventListener('click', e => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; e.currentTarget.textContent = 'Velocidad ' + speed + 'x'; $('speed').textContent = 'Velocidad ' + speed + 'x'; });
  if ($('lcopy')) $('lcopy').addEventListener('click', e => copyText(parseLab(labSrc(m.lessons[lab.li])).filter(x => x.kind === '$').map(x => x.c).join('\n'), e.currentTarget));
  glossify($('mod-view').querySelector('.blocks'));
  $('mod-view').querySelectorAll('[data-csslive]').forEach(el => bindCssLive(el, m.blocks[+el.dataset.csslive]));
  $('mod-view').querySelectorAll('[data-lhfix]').forEach(el => bindLhFix(el, m.blocks[+el.dataset.lhfix]));
  $('mod-view').querySelectorAll('[data-check]').forEach(el => bindChecklist(el, m.blocks[+el.dataset.check]));
  $('mod-view').querySelectorAll('[data-plab]').forEach(el => bindPromptLab(el, m.blocks[+el.dataset.plab]));
  $('mod-view').querySelectorAll('[data-photo]').forEach(el => bindPhotoLab(el));
  $('mod-view').querySelectorAll('[data-seo]').forEach(el => bindSeo(el, m.blocks[+el.dataset.seo]));
  $('mod-view').querySelectorAll('[data-rls]').forEach(el => bindRls(el, m.blocks[+el.dataset.rls]));
  $('mod-view').querySelectorAll('[data-anim]').forEach(el => ANIM[el.dataset.anim].bind(el, m.blocks[+el.dataset.bi]));
  $('mod-view').querySelectorAll('[data-wpl]').forEach(el => bindWpl(el, m.blocks[+el.dataset.wpl]));
  $('mod-view').querySelectorAll('[data-gh]').forEach(el => bindGhUpload(el, m.blocks[+el.dataset.gh]));
  $('mod-view').querySelectorAll('[data-copyblk]').forEach(b => b.addEventListener('click', () => copyText(m.blocks[+b.dataset.copyblk].code, b)));
  const setRes = (ok, all) => {
    const r = $('mres'), t = $('mres-t');
    if (all < m.quiz.length) { t.textContent = ok + ' aciertos de ' + all + ' respondidas. Sigue.'; return; }
    const pass = ok >= 3; r.classList.toggle('pass', pass);
    t.textContent = pass ? ok + ' de ' + m.quiz.length + ': módulo completado. Ya puedes pasar al siguiente.' : ok + ' de ' + m.quiz.length + '. Repasa el laboratorio y vuelve a intentarlo.';
    if (pass) markDone(n);
  };
  bindQuiz($('mquiz'), m.quiz, setRes);
  $('mreset').addEventListener('click', () => { $('mquiz').innerHTML = quizHtml(m.quiz); $('mres').classList.remove('pass'); $('mres-t').textContent = 'Responde las cuatro preguntas para ver tu resultado.'; });
  lab.sim = null;
  lab.xp = m.sim ? null : m.fixed ? makePerm($('lperm')) : window.makeExplorer($('lxp'));
  if (lab.xp) { lab.xp.onUser = () => { if (active === 'mod') userPause(lab.xp, 'lplay'); }; lab.xp.onResume = doResume; }
  requestAnimationFrame(() => document.querySelectorAll('.wbar i').forEach(i => { i.style.width = i.dataset.w + '%'; }));
  if (m.sim) { lab.sim = window.SIMS[m.sim]($('simhost'), simApi); lab.demo = window.SIMS.demo($('simwrap'), simApi); simPlay(0); } else labPlay(0);
}

/* ---- Pantalla lateral de permisos (laboratorio de Linux) ---- */
function makePerm(host) {
  const P = { label: 'En la tabla de permisos:' };
  let st;
  P.reset = () => { st = { ent: new Map(), order: [], user: 'root', groups: new Map(), denied: '', flash: '' }; };
  P.reset();
  const base = p => p.replace(/\/+$/, '').split('/').pop() || p;
  const up = (name, o) => { const k = base(name); const e = st.ent.get(k) || { name: k, path: name, type: /\.\w+$/.test(k) ? '-' : 'd', perm: 'rw-r--r--', sg: false, owner: 'root', group: 'root' }; Object.assign(e, o); st.ent.set(k, e); st.order = [k, ...st.order.filter(x => x !== k)]; st.flash = k; };
  const toPerm = d => d.split('').map(n => ((+n & 4) ? 'r' : '-') + ((+n & 2) ? 'w' : '-') + ((+n & 1) ? 'x' : '-')).join('');
  P.cmd = (c) => {
    const t = c.trim().split(/\s+/), a = t[0];
    if (a === 'su') st.user = t[t.length - 1];
    if (a === 'exit') st.user = 'root';
    if (a === 'chmod' && t[2]) { const m = t[1].match(/^(\d)?(\d{3})$/); if (m) t.slice(2).forEach(f => up(f, { perm: toPerm(m[2]), sg: m[1] === '2' })); }
    if (a === 'chown' && t[2]) { const [o, g] = t[1].split(':'); t.slice(2).forEach(f => up(f, Object.assign({ owner: o }, g ? { group: g } : {}))); }
    if (a === 'addgroup' && t.length === 2) st.groups.set(t[1], st.groups.get(t[1]) || new Set());
    if (a === 'addgroup' && t.length === 3) { const g = st.groups.get(t[2]) || new Set(); g.add(t[1]); st.groups.set(t[2], g); }
    if (a === 'delgroup' && t.length === 3) { const g = st.groups.get(t[2]); if (g) g.delete(t[1]); }
    if (a === 'adduser') st.groups.set(t[t.length - 1], st.groups.get(t[t.length - 1]) || new Set([t[t.length - 1]]));
    const w = c.match(/^printf .*?(>>?)\s*(\S+)$/) || c.match(/^touch\s+(\S+)$/);
    if (w) { const f = w[2] || w[1]; if (!st.ent.has(base(f)) && !/evidencias|Permission/.test(f)) up(f, { type: '-', owner: st.user, group: st.user === 'root' ? 'root' : 'lectura', perm: 'rw-r--r--' }); }
    P.render();
  };
  P.out = line => {
    const m = line.match(/^([d-])([rwxsS-]{9})\s+\d+\s+(\S+)\s+(\S+)\s+\d+\s+\w+\s+\d+\s+[\d:]+\s+(.+)$/);
    if (m) { const raw = m[2]; up(m[5], { type: m[1], perm: raw.replace(/s/g, 'x').replace(/S/g, '-'), sg: /[sS]/.test(raw[5]), owner: m[3], group: m[4] }); }
    if (/Permission denied|can't cd/i.test(line)) st.denied = st.user + ': ' + line.replace(/^.*?:\s*/, '');
    P.render();
  };
  P.setPrompt = () => {}; P.setPause = () => {}; P.busy = () => false; P.follow = () => {};
  P.silent = fn => { fn(); st.flash = ''; st.denied = ''; };
  const verbs = (tri, dir) => { const v = []; if (tri[0] === 'r') v.push(dir ? 'ver lo que hay' : 'leer'); if (tri[1] === 'w') v.push(dir ? 'crear y borrar dentro' : 'modificar'); if (tri[2] === 'x') v.push(dir ? 'entrar' : 'ejecutar'); return v.length ? v.join(', ') : 'nada'; };
  const who = e => { const u = st.user; if (u === 'root') return -1; if (u === e.owner) return 0; const g = st.groups.get(e.group); if (g && g.has(u)) return 1; return 2; };
  P.sentence = e => { const d = e.type === 'd'; return (d ? '📁 ' : '📄 ') + e.name + ': ' + e.owner + ' puede ' + verbs(e.perm.slice(0, 3), d) + '; el grupo ' + e.group + ', ' + verbs(e.perm.slice(3, 6), d) + '; los demás, ' + verbs(e.perm.slice(6), d) + '.'; };
  P.snap = () => ({ json: JSON.stringify([...st.ent.values()]), ents: new Map([...st.ent].map(([k, v]) => [k, JSON.stringify(v)])), user: st.user, groups: JSON.stringify([...st.groups].map(([g, s]) => [g, [...s]])), denied: st.denied });
  P.diff = s0 => {
    const out = [];
    if (st.user !== s0.user) out.push('👤 Ahora trabajas como ' + st.user + (st.user === 'root' ? ' (administrador: puede con todo).' : '. Cuenta lo que diga su fila de la tabla.'));
    const g1 = JSON.stringify([...st.groups].map(([g, s]) => [g, [...s]]));
    if (g1 !== s0.groups) { const before = new Map(JSON.parse(s0.groups).map(([g, a]) => [g, new Set(a)])); st.groups.forEach((s, g) => { const b = before.get(g); if (!b) out.push('👥 Se crea el grupo ' + g + '.'); else { s.forEach(u => { if (!b.has(u)) out.push('👥 ' + u + ' entra en el grupo ' + g + '.'); }); b.forEach(u => { if (!s.has(u)) out.push('👥 ' + u + ' sale del grupo ' + g + '.'); }); } }); }
    st.ent.forEach((v, k) => { if (s0.ents.get(k) !== JSON.stringify(v)) out.push(P.sentence(v)); });
    if (st.denied && st.denied !== s0.denied) out.push('⛔ Permiso denegado para ' + st.user + ': su fila de la tabla no tiene ese permiso.');
    return out;
  };
  P.render = () => {
    const rows = st.order.slice(0, 4).map(k => st.ent.get(k));
    const W = (tri, dir) => [['r', dir ? 'Ver' : 'Leer'], ['w', dir ? 'Crear' : 'Escribir'], ['x', dir ? 'Entrar' : 'Ejecutar']].map(([l, n], i) => '<span class="pc ' + (tri[i] === l ? 'on' : '') + '">' + (tri[i] === l ? '✓ ' : '✗ ') + n + '</span>').join('');
    host.innerHTML = '<div class="pm-head"><b>¿Quién puede hacer qué?</b><span class="pm-user">' + (st.user === 'root' ? '👑 Eres root (administrador)' : '👤 Eres ' + esc(st.user)) + '</span></div>' +
      (st.groups.size ? '<div class="pm-groups">' + [...st.groups].filter(([g, s]) => s.size && !(s.size === 1 && s.has(g))).map(([g, s]) => '<span>👥 ' + esc(g) + ': ' + [...s].map(esc).join(', ') + '</span>').join('') + '</div>' : '') +
      (rows.length ? rows.map(e => { const d = e.type === 'd', me = who(e); return '<div class="pm-card' + (st.flash === e.name ? ' flash' : '') + '"><div class="pm-name">' + (d ? '📁' : '📄') + ' <b>' + esc(e.name) + '</b><code>' + (d ? 'd' : '-') + e.perm.slice(0, 5) + (e.sg ? 's' : e.perm[5]) + e.perm.slice(6) + '</code></div>' +
        [['Propietario', e.owner, 0], ['Grupo', e.group, 1], ['Los demás', '', 2]].map(([l, n, i]) => '<div class="pm-row' + (me === i ? ' me' : '') + '"><span class="pm-who">' + l + (n ? ' <i>' + esc(n) + '</i>' : '') + (me === i ? ' <em>← tú</em>' : '') + '</span>' + W(e.perm.slice(i * 3, i * 3 + 3), d) + '</div>').join('') + '</div>'; }).join('') : '<p class="pm-empty">Aquí verás los permisos de cada archivo y carpeta en cuanto la terminal los muestre (ls -l) o los cambie (chmod, chown).</p>') +
      (st.denied ? '<div class="pm-deny">⛔ ' + esc(st.denied) + '</div>' : '');
  };
  P.render();
  return P;
}

/* ---- Pantalla completa del laboratorio: terminal, pantalla lateral y explicaciones a la vez ---- */
function toggleFull(el) {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (el.classList.contains('stage')) { el.classList.remove('stage'); document.body.classList.remove('staged'); syncFull(); return; }
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) { Promise.resolve(req.call(el)).catch(() => { el.classList.add('stage'); document.body.classList.add('staged'); syncFull(); }); }
  else { el.classList.add('stage'); document.body.classList.add('staged'); syncFull(); }
}
function syncFull() {
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement || document.querySelector('.stage'));
  document.querySelectorAll('[data-full]').forEach(b => { b.textContent = on ? '✕ Salir de pantalla completa' : '⛶ Pantalla completa'; });
}
document.addEventListener('fullscreenchange', syncFull);
document.addEventListener('webkitfullscreenchange', syncFull);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const st = document.querySelector('.stage'); if (st) { st.classList.remove('stage'); document.body.classList.remove('staged'); syncFull(); } } });
window.addEventListener('hashchange', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); const st = document.querySelector('.stage'); if (st) { st.classList.remove('stage'); document.body.classList.remove('staged'); } });

/* ---- Laboratorio con simulador (FileZilla, WampServer) ---- */
function simLabHtml(m) {
  return '<div class="lab simmode"><div class="simcol"><div class="simwrap" id="simwrap"><div id="simhost"></div></div>' +
    '<div class="tools sim-tools"><button class="pri" id="lplay" type="button">Pausar demostración</button><button id="lagain" type="button">Repetir misión</button><button id="lnext" type="button">Siguiente misión</button><button id="lspeed" type="button">Velocidad ' + speed + 'x</button><button id="lfull" type="button" data-full title="Pantalla completa (Esc para salir)">⛶ Pantalla completa</button><span class="sim-tip">Toca el simulador cuando quieras para hacerlo tú.</span></div></div>' +
    '<aside class="card cmdpanel"><h3>Pasos de esta misión</h3><div class="live-n" id="llive" aria-live="polite"></div><ol class="cmdlist" id="cmdlist"></ol><p class="shellnote">' + esc(m.simNote || 'La demostración hace cada paso sola. Si tocas el simulador, se pausa y lo haces tú: la lista se marca igual.') + '</p></aside></div>';
}
const simApi = {
  log(t, kind) { if (!lab.sim) return; lab.ev.push([t, kind || 'info']); simLive(); },
  flag(f) { if (!lab.m || !lab.m.sim) return; const steps = lab.m.lessons[lab.li].steps; steps.forEach((s, k) => { if (s.f === f) { const li = document.querySelector('#cmdlist li[data-k="' + k + '"]'); if (li) { li.classList.add('ok'); li.classList.remove('act'); } } }); simLive(); },
  user() { if (active === 'mod' && lab.sim && !paused) simPause(); },
  resume() { simResume(); },
  speed: () => speed,
  wait: (ms, my) => wait(ms, my),
  alive: my => my === run,
  has: f => !!(lab.sim && lab.sim.has(f))
};
function simPause() { paused = true; $('lplay').textContent = 'Continuar demostración'; if (lab.sim) lab.sim.setPause(true); simLive(); }
function simResume() { paused = false; $('lplay').textContent = 'Pausar demostración'; if (lab.sim) lab.sim.setPause(null); simLive(); }
function simLive() {
  const box = $('llive'); if (!box || !lab.m || !lab.m.sim) return;
  const ms = lab.m.lessons[lab.li], s = ms.steps[lab.k] || null, n = ms.steps.length;
  const done = s && lab.sim && lab.sim.has(s.f);
  const ev = lab.ev.slice(-3).reverse();
  if (!s) { box.classList.add('done'); box.innerHTML = '<div class="lv-h"><span class="lv-dot ok"></span>Misión completada</div><p class="lv-x">' + esc(ms.end || 'Has completado todos los pasos.') + '</p>' + (ev.length ? '<div class="lv-r"><b>Lo último que ha pasado:</b><ul>' + ev.map(([t, k]) => '<li class="k-' + k + '">' + esc(t) + '</li>').join('') + '</ul></div>' : ''); return; }
  box.classList.toggle('done', !!done);
  box.innerHTML = '<div class="lv-h"><span class="lv-dot' + (done ? ' ok' : paused ? '' : ' on') + '"></span>Paso ' + (lab.k + 1) + ' de ' + n + ' · ' + (done ? 'hecho' : paused ? 'tu turno' : 'demostración') + '</div>' +
    '<code class="lv-c lv-step">' + esc(s.d) + '</code><p class="lv-x"><b>Por qué:</b> ' + esc(s.x) + '</p>' +
    '<div class="lv-r"><b>Lo que está pasando:</b>' + (ev.length ? '<ul>' + ev.map(([t, k]) => '<li class="k-' + k + '">' + esc(t) + '</li>').join('') + '</ul>' : '<p class="lv-wait">Esperando la primera acción…</p>') + '</div>';
  glossify(box);
}
async function simPlay(i) {
  const m = lab.m; if (!m || !lab.sim) return;
  const my = ++run, sim = lab.sim; lab.li = i; active = 'mod'; lab.k = 0; lab.ev = [];
  document.querySelectorAll('#lessons button').forEach(b => { const k = +b.dataset.i; b.setAttribute('aria-current', String(k === i)); b.classList.toggle('done', k < i); });
  const ms = m.lessons[i];
  $('cmdlist').innerHTML = ms.steps.map((s, k) => '<li data-k="' + k + '"><code>' + esc(s.d) + '</code><p>' + esc(s.x) + '</p></li>').join('');
  glossify($('cmdlist'));
  const lis = [...document.querySelectorAll('#cmdlist li')];
  if (ms.intro) lab.ev.push([ms.intro, 'info']);
  await sim.setup(i);
  if (my !== run) return;
  simLive();
  for (let k = 0; k < ms.steps.length; k++) {
    const s = ms.steps[k]; lab.k = k;
    lis.forEach((li, j) => li.classList.toggle('act', j === k));
    simLive();
    await wait(500, my); if (my !== run) return;
    if (!sim.has(s.f)) await lab.demo.run(s.demo, my);
    while (!sim.has(s.f)) { if (my !== run) return; await wait(150, my); }
    lis[k].classList.add('ok'); lis[k].classList.remove('act');
    simLive();
    await wait(1100, my); if (my !== run) return;
  }
  lab.k = ms.steps.length; lab.demo.hide(); simLive();
  await wait(4000, my);
  if (my === run && i < m.lessons.length - 1) simPlay(i + 1);
}

/* ---- Portada: ruta y mini terminales ---- */
function renderRoute() {
  const done = doneSet(), all = [...MODS, D.final];
  let pg = ''; $('route').innerHTML = all.map((m, i) => { const g = m.group || 'Proyecto final', head = g !== pg ? '<li class="rgrp"><span>' + esc(g) + '</span></li>' : ''; pg = g; return head + '<li class="' + (done.has(m.n) ? 'done' : '') + '" style="animation-delay:' + i * 70 + 'ms"><a href="#' + m.id + '"><span class="num">' + m.n + '</span><h3>' + esc(m.title) + '</h3><p>' + esc(m.goal) + '</p><span class="meta"><span class="tagc l-' + esc(m.level) + '">' + esc(m.level) + '</span><span class="tagc">' + esc(m.time) + '</span>' + (m.tags || []).map(t => '<span class="tagc tagk">' + esc(t) + '</span>').join('') + '</span></a></li>'; }).join('');
  const k = all.filter(m => done.has(m.n)).length;
  $('route-meter').style.width = (k / all.length * 100) + '%';
  $('home-prog').textContent = k ? 'Has completado ' + k + ' de ' + D.total + ' módulos.' : D.total + ' módulos, de básico a avanzado.';
  const firstOpen = all.find(m => !done.has(m.n));
  const cta = $('cta-start');
  if (firstOpen && k) { cta.href = '#' + firstOpen.id; cta.textContent = 'Seguir con el módulo ' + firstOpen.n; }
}
/* Miniterminales de la portada: son decoracion, asi que aqui SI se respeta «reducir movimiento».
   Con esa preferencia no arrancan solas; el boton Pausar/Reproducir las detiene o las pone en marcha.
   Parado o sin animar, cada terminal muestra sus tres comandos completos como texto. */
let miniRun = 0;
const miniRM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let miniPaused = !!(miniRM && miniRM.matches);
const MINI_SEQ = { ps: ['Get-Location', 'Get-ChildItem -Name', 'git status'], cmd: ['cd', 'dir /b', 'git status'], sh: ['pwd', 'ls', 'git status'] };
const MINI_PR = { ps: 'PS C:\\Users\\ana> ', cmd: 'C:\\Users\\ana>', sh: 'ana@pc:~$ ' };
const miniBoxes = () => [...document.querySelectorAll('.mini-t')];
const miniKind = b => [...b.classList].find(c => MINI_SEQ[c]);
function miniStatic() { miniBoxes().forEach(b => { const s = miniKind(b); b.querySelector('.mt-b').textContent = MINI_SEQ[s].map(c => MINI_PR[s] + c).join('\n'); }); }
function miniButton() { const btn = $('mini-ctl'); if (!btn) return; btn.hidden = false; btn.textContent = miniPaused ? 'Reproducir' : 'Pausar'; btn.setAttribute('aria-label', (miniPaused ? 'Reproducir' : 'Pausar') + ' la animación de las terminales'); }
async function minis() {
  const my = ++miniRun;
  miniButton();
  if (miniPaused) { miniStatic(); return; }
  for (let r = 0; my === miniRun; r = (r + 1) % 3) {
    await Promise.all(miniBoxes().map(async (b, bi) => {
      const s = miniKind(b), c = MINI_SEQ[s][r], el = b.querySelector('.mt-b');
      await sleep(bi * 350);
      for (let i = 0; i <= c.length; i++) { if (my !== miniRun) return; el.textContent = MINI_PR[s] + c.slice(0, i) + '▌'; await sleep(70); }
      el.textContent = MINI_PR[s] + c;
    }));
    if (my !== miniRun) return;
    await sleep(1600);
  }
}
{ const btn = $('mini-ctl'); if (btn) btn.addEventListener('click', () => { miniPaused = !miniPaused; minis(); }); }
if (miniRM) { const f = e => { if (e.matches) { miniPaused = true; if ($('mini-ctl') && !$('mini-ctl').closest('[hidden]')) minis(); } }; miniRM.addEventListener ? miniRM.addEventListener('change', f) : miniRM.addListener(f); }

/* ---- Enrutador ---- */
function show(view) {
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
  document.querySelectorAll('.nav a').forEach(a => a.removeAttribute('aria-current'));
}
function route() {
  let h = 'inicio'; try { h = decodeURIComponent(location.hash.slice(1)) || 'inicio'; } catch (e) { /* hash mal formado: se vuelve al inicio */ }
  run++; miniRun++; resume();
  if (SOLO) { soloRoute(h); return; }
  const m = MODS.find(x => x.id === h);
  if (h === 'inicio') { show('inicio'); active = 'home'; renderRoute(); minis(); window.scrollTo(0, 0); return; }
  if (m) { show('modulo'); renderModule(m); window.scrollTo(0, 0); return; }
  if (h === 'glosario') { show('glosario'); active = 'glos'; if (!$('glos-view').dataset.ok) { window.renderGlosario($('glos-view'), { esc, reduce, mods: MODS, final: D.final }); $('glos-view').dataset.ok = '1'; } document.querySelector('.nav a[href="#glosario"]').setAttribute('aria-current', 'page'); window.scrollTo(0, 0); return; }
  if (h === D.final.id) { show('final'); active = 'm8'; window.scrollTo(0, 0); play(0); showCase(ci); return; }
  const el = document.getElementById(h);
  if (el) {
    const v = el.closest('.view');
    if (v) { show(v.dataset.view); if (v.dataset.view === 'inicio') { active = 'home'; renderRoute(); minis(); } if (v.dataset.view === 'final') { active = 'm8'; play(cur); showCase(ci); } }
    else if (active === 'mod' && lab.m) labPlay(lab.li); else if (active === 'm8') play(cur); else if (active === 'home') minis();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
}
/* Página propia de una lección: muestra siempre ese módulo; los enlaces al resto del curso llevan al índice (../#...) */
function soloRoute(h) {
  const sm = MODS.find(x => x.slug === SOLO);
  if (!sm) { location.replace('../'); return; }
  if (lab.m !== sm) {
    show('modulo'); renderModule(sm);
    $('mod-view').querySelectorAll('a[href^="#"]').forEach(a => { const id = a.getAttribute('href').slice(1); if (!document.getElementById(id)) a.setAttribute('href', '../#' + id); });
    window.scrollTo(0, 0);
  }
  const el = h && document.getElementById(h);
  if (el && !el.closest('[hidden]')) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}
if (SOLO) document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
  if (el && !el.closest('[hidden]')) return; // ancla de esta misma página
  e.preventDefault(); location.href = '../#' + id;
}, true);
$('fin-chip').textContent = 'Módulo ' + D.total + ' de ' + D.total;
document.querySelectorAll('a[data-final]').forEach(a => { a.setAttribute('href', (SOLO ? '../#' : '#') + D.final.id); });
$('ffull').addEventListener('click', () => toggleFull($('terminal')));
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.jump === 'terminal' ? document.querySelector('#terminal .steptop') : $(b.dataset.jump), hd = document.querySelector('.site'); const y = t.getBoundingClientRect().top + window.scrollY - (hd ? hd.offsetHeight : 0) - 8; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }));
window.addEventListener('hashchange', route);
setShell(shell, false);
route();
}

/* ---- Accesibilidad: titulos sin saltos de nivel y zonas con scroll accesibles por teclado ---- */
(function () {
  let t = 0;
  function fix() {
    let prev = 0;
    document.body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
      if (!h.getClientRects().length) return;
      const a = +h.tagName[1]; let l = a;
      if (prev) { if (a === 1) l = Math.min(prev + 1, 6); if (l > prev + 1) l = prev + 1; }
      if (l !== a) { if (h.getAttribute('aria-level') !== String(l)) h.setAttribute('aria-level', l); }
      else if (h.hasAttribute('aria-level')) h.removeAttribute('aria-level');
      prev = l;
    });
    document.body.querySelectorAll('main *, aside *').forEach(e => {
      if (e.tabIndex >= 0 || e.closest('svg')) return;
      const st = getComputedStyle(e);
      if (!/(auto|scroll)/.test(st.overflowY + st.overflowX)) return;
      if (e.scrollHeight <= e.clientHeight + 2 && e.scrollWidth <= e.clientWidth + 2) return;
      if (e.querySelector('a[href],button,input,select,textarea,[tabindex]')) return;
      e.tabIndex = 0;
    });
  }
  const run = () => { if (!t) t = setTimeout(() => { t = 0; fix(); }, 500); };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', run);
  run();
})();
