/* Explorador de archivos simulado.
   Mantiene un sistema de archivos virtual y aplica los comandos que escribe la terminal
   (CMD, PowerShell o Bash): la carpeta aparece en el Explorador en el mismo momento. */
window.makeExplorer = function (host) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = false; /* ver main.js: las animaciones del Explorador forman parte de la explicación */
  const X = { shell: 'ps', root: null, cwd: [], fresh: new Set(), touched: new Set(), seed: '', animate: true };
  const win = () => X.shell !== 'sh';
  const K = n => (win() ? n.toLowerCase() : n);
  const stamp = () => X.seeding ? new Date(Date.now() - 2 * 864e5 - 3.6e6 * 3) : new Date();
  const dir = name => ({ name, dir: true, kids: new Map(), t: stamp() });
  const file = name => ({ name, dir: false, t: stamp() });
  const home = () => (win() ? ['C:', 'Users', 'ana'] : ['home', 'ana']);
  const homeStr = () => (win() ? 'C:\\Users\\ana' : '/home/ana');
  const key = parts => parts.map(K).join('/');

  function get(parts) {
    let n = X.root;
    for (const p of parts) { if (!n || !n.dir) return null; n = n.kids.get(K(p)); }
    return n || null;
  }
  function ensure(parts) {
    let n = X.root, path = [];
    for (const p of parts) {
      path.push(p);
      let c = n.kids.get(K(p));
      if (!c) { c = dir(p); n.kids.set(K(p), c); X.fresh.add(key(path)); for (let i = 1; i < path.length; i++) X.open.add(key(path.slice(0, i))); }
      else if (!c.dir) return null;
      n = c;
    }
    return n;
  }
  function put(parentParts, node) {
    const par = ensure(parentParts); if (!par) return;
    const existed = par.kids.has(K(node.name));
    par.kids.set(K(node.name), node);
    (existed ? X.touched : X.fresh).add(key([...parentParts, node.name]));
    for (let i = 1; i <= parentParts.length; i++) X.open.add(key(parentParts.slice(0, i)));
  }
  function writeFile(parts) {
    if (!parts || !parts.length) return;
    const n = get(parts);
    if (n) { n.t = stamp(); X.touched.add(key(parts)); return; }
    put(parts.slice(0, -1), file(parts[parts.length - 1]));
  }
  const clone = n => n.dir ? Object.assign(dir(n.name), { kids: new Map([...n.kids].map(([k, v]) => [k, clone(v)])) }) : Object.assign(file(n.name), n.kb ? { kb: n.kb } : {}, n.opt ? { opt: true } : {});
  function remove(parts) {
    const par = get(parts.slice(0, -1)); if (!par || !par.dir) return false;
    const k = K(parts[parts.length - 1]);
    if (!par.kids.has(k)) return false;
    par.kids.delete(k);
    if (key(parts.slice(0, -1)) === key(X.cwd)) X.gone.add(k);
    return true;
  }

  /* ---- Sistema de archivos inicial ---- */
  const MIWEB = ['.git/', '.github/workflows/deploy.yml', 'assets/css/styles.css', 'assets/img/logo.png', 'assets/js/main.js', 'docs/', 'pages/contacto.html', 'pages/servicios.html', 'supabase/migrations/', 'node_modules/', '.env', '.env.example', '.gitignore', '404.html', 'index.html', 'README.md'];
  X.reset = function (shell, seed) {
    X.shell = shell || X.shell; X.seed = seed || '';
    X.seeding = true; X.root = dir(''); X.open = new Set();
    const h = home();
    ensure(h);
    const kids = win() ? [['Desktop', ['logo.PNG', 'panoramica.jpg', 'producto-cafe.jpg']], ['Documents', []], ['Downloads', ['optimizar_imagenes.py', 'optimizar-imagenes.yml']], ['Music', []], ['Pictures', []], ['Videos', []]] : [['Documentos', []], ['Escritorio', ['logo.png', 'panoramica.jpg', 'producto-cafe.jpg']], ['Descargas', ['optimizar_imagenes.py', 'optimizar-imagenes.yml']], ['Imágenes', []], ['Música', []], ['Vídeos', []]];
    kids.forEach(([d, fs]) => { ensure([...h, d]); fs.forEach(f => put([...h, d], Object.assign(file(f), f === 'panoramica.jpg' ? { kb: 5698 } : f === 'producto-cafe.jpg' ? { kb: 5850 } : {}))); });
    if (X.seed === 'mi-web') {
      const base = [...h, win() ? 'Documents' : 'Documentos', 'mi-web'];
      MIWEB.forEach(p => { const parts = p.replace(/\/$/, '').split('/'); if (p.endsWith('/')) ensure([...base, ...parts]); else writeFile([...base, ...parts]); });
    }
    if (X.seed === 'wamp') {
      ['www/index.php', 'www/add_vhost.php', 'www/favicon.ico', 'www/test_sockets.php', 'www/wamplangues/', 'www/wampthemes/', 'bin/apache/apache2.4.71/', 'bin/php/php8.3.37/', 'bin/php/php8.4.28/', 'bin/mysql/mysql9.7.4/', 'bin/mariadb/mariadb11.4.14/', 'apps/phpmyadmin5.2.3/', 'apps/adminer6.3.0/', 'logs/apache_error.log', 'logs/php_error.log', 'tmp/', 'wampmanager.exe', 'wampmanager.ini', 'wampmanager.conf', 'unins000.exe'].forEach(p => { const parts = p.replace(/\/$/, '').split('/'); if (p.endsWith('/')) ensure(['C:', 'wamp64', ...parts]); else writeFile(['C:', 'wamp64', ...parts]); });
      const base = [...h, 'Documents', 'mi-web'];
      ['assets/css/styles.css', 'assets/img/logo.webp', 'assets/js/main.js', 'index.html', 'servicios.html', 'contacto.html', '404.html'].forEach(p => writeFile([...base, ...p.split('/')]));
    }
    X.seeding = false; X.cwd = h; X.fresh.clear(); X.touched.clear(); X.gone = new Set(); X.open = new Set();
    X.ign = new Map(); X.lh = null; X.notes = []; X.tabs = [{ cwd: h, back: [], fwd: [] }]; X.ti = 0; X.sel = new Set(); X.search = ''; X.menu = null; X.dialog = null; X.renaming = null; X.editAddr = false; X.closed = new Set();
  };

  /* ---- Rutas ---- */
  function resolve(arg, from) {
    if (arg == null) return null;
    let a = String(arg).replace(/^["']|["']$/g, '').replace(/,$/, '');
    if (!a) return null;
    a = a.replace(/%USERPROFILE%/ig, homeStr()).replace(/\$env:USERPROFILE/ig, homeStr()).replace(/\$HOME\b/g, homeStr());
    if (a === '~' || /^~[\\/]/.test(a)) a = homeStr() + a.slice(1);
    let parts;
    if (win() && /^[A-Za-z]:/.test(a)) { parts = [a.slice(0, 2).toUpperCase()]; a = a.slice(2); }
    else if (!win() && a.startsWith('/')) parts = [];
    else parts = (from || X.cwd).slice();
    for (const seg of a.split(/[\\/]+/)) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { if (parts.length > (win() ? 1 : 0)) parts.pop(); }
      else parts.push(seg);
    }
    return parts;
  }
  X.setPrompt = p => {
    if (!p || p[0] === '=') return;
    const parts = resolve(p, []);
    if (parts && get(parts)) { X.termCwd = parts; if (key(parts) !== key(X.cwd)) go(parts); }
  };

  /* ---- Intérprete ---- */
  const expand = t => { const m = t.match(/^(.*?)\{([^{}]*,[^{}]*)\}(.*)$/); return m ? m[2].split(',').flatMap(x => expand(m[1] + x + m[3])) : [t]; };
  function tokens(s) {
    const raw = s.match(/"[^"]*"|'[^']*'|[^\s]+/g) || [];
    const out = [];
    raw.forEach(t => {
      if (/^["']/.test(t)) out.push(t.replace(/,$/, ''));
      else if (win() && t.includes(',') && !t.startsWith('-')) t.split(',').filter(Boolean).forEach(x => out.push(x));
      else if (!win()) expand(t).forEach(x => out.push(x));
      else out.push(t);
    });
    return out;
  }
  const VAL = new Set(['-encoding', '-value', '-filter', '-include', '-pattern', '-itemtype', '-m', '--title', '--body', '--gitignore', '-o']);
  function positional(args) {
    const out = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i], al = a.toLowerCase();
      if (al === '-path' || al === '-destination' || al === '-literalpath') { out.push(args[++i]); continue; }
      if (al.startsWith('-')) { if (VAL.has(al)) i++; continue; }
      if (win() && /^\/-?[a-z?]{1,3}$/i.test(a)) continue;
      out.push(a);
    }
    return out;
  }
  const parent = p => p.slice(0, -1);
  function copyLike(src, dst, move) {
    const sp = resolve(src), node = sp && get(sp); if (!node) return;
    let dp = dst ? resolve(dst) : X.cwd.slice();
    const dn = get(dp);
    const item = move ? node : clone(node);
    if (move) remove(sp);
    if (dn && dn.dir) put(dp, Object.assign(item, { name: node.name }));
    else { item.name = dp[dp.length - 1]; put(parent(dp), item); }
  }
  function run(part) {
    const tk = tokens(part); if (!tk.length) return;
    const name = tk[0].replace(/^\(/, '').toLowerCase(), args = tk.slice(1), lo = args.map(a => a.toLowerCase());
    const pos = positional(args);
    if (['mkdir', 'md'].includes(name) || (name === 'new-item' && lo.includes('directory'))) { pos.forEach(p => ensure(resolve(p))); return; }
    if (['cd', 'chdir', 'set-location', 'sl', 'pushd'].includes(name)) {
      if (!pos.length) return;
      const p = resolve(pos[0]);
      if (!get(p) && (/^[A-Z]:$/.test(p.join('')) || p[0] === 'media')) ensure(p);
      if (get(p)) go(p);
      return;
    }
    if (['ni', 'new-item', 'touch'].includes(name)) { pos.forEach(p => writeFile(resolve(p))); return; }
    if (['set-content', 'add-content', 'out-file', 'sc', 'ac'].includes(name)) { if (pos[0]) writeFile(resolve(pos[0])); return; }
    if (['copy', 'copy-item', 'cp', 'cpi'].includes(name)) { copyLike(pos[0], pos[1], false); return; }
    if (name === 'xcopy') {
      if (lo.includes('/l')) return;
      const sn = get(resolve(pos[0])); if (!sn) return;
      const dp = resolve(pos[1]); ensure(dp);
      if (sn.dir) sn.kids.forEach(v => put(dp, clone(v))); else put(dp, clone(sn));
      return;
    }
    if (['move', 'move-item', 'mv', 'mi'].includes(name)) { copyLike(pos[0], pos[1], true); return; }
    if (['ren', 'rename', 'rename-item', 'rni'].includes(name)) {
      const sp = resolve(pos[0]), n = sp && get(sp); if (!n || !pos[1]) return;
      remove(sp); n.name = pos[1].replace(/^["']|["']$/g, ''); put(parent(sp), n); return;
    }
    if (['del', 'erase', 'rm', 'remove-item', 'ri', 'rmdir', 'rd'].includes(name)) {
      pos.forEach(p => {
        if (p.includes('*')) {
          const pp = resolve(p), d = get(parent(pp)); if (!d || !d.dir) return;
          const re = new RegExp('^' + pp[pp.length - 1].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
          [...d.kids.values()].filter(v => re.test(v.name)).forEach(v => remove([...parent(pp), v.name]));
        } else remove(resolve(p));
      });
      return;
    }
    if (name === 'git') {
      if (lo[0] === 'init') ensure([...X.cwd, '.git']);
      else if (lo[0] === 'mv') copyLike(positional(args.slice(1))[0], positional(args.slice(1))[1], true);
      else if (lo[0] === 'clone') { const p2 = positional(args.slice(1)); const d = p2[1] || (p2[0] || '').split('/').pop().replace(/\.git$/, ''); if (d) { const b = resolve(d); ensure(b); ensure([...b, '.git']); writeFile([...b, 'index.html']); writeFile([...b, 'README.md']); } }
      else if (lo[0] === 'archive') { const i = lo.indexOf('-o'); if (i > 0) writeFile(resolve(args[i + 1])); }
      return;
    }
    if (name === 'gh' && lo[0] === 'repo' && lo[1] === 'create' && lo.includes('--clone')) { const d = positional(args.slice(2))[0]; if (d) { const b = resolve(d); ensure(b); ensure([...b, '.git']); if (lo.includes('--gitignore')) writeFile([...b, '.gitignore']); } return; }
    if (name === 'npx' && lo.includes('skills') && lo.includes('add')) {
      const i = lo.indexOf('--skill'), sk = i >= 0 ? args[i + 1] : null;
      if (sk) { ensure([...X.cwd, '.claude', 'skills', sk]); writeFile([...X.cwd, '.claude', 'skills', sk, 'SKILL.md']); go([...X.cwd, '.claude', 'skills']); }
      return;
    }
    if (name === 'uvx' && /^snyk-agent-scan|^mcp-scan/.test(lo[0] || '')) { const p = pos[1] && resolve(pos[1]); if (p && get(p) && get(p).dir) go(p); return; }
    if (name === 'claude' && lo[0] === 'mcp' && (lo[1] === 'add' || lo[1] === 'remove')) { writeFile([...home(), '.claude.json']); X.notes.push('🔌 La conexión se guarda en la configuración de Claude Code (.claude.json, en tu carpeta de usuario).'); return; }
    if (name === 'npx') {
      if (lo[0] === 'supabase' && lo[1] === 'init') { writeFile([...X.cwd, 'supabase', 'config.toml']); return; }
      if (lo[0] === 'lighthouse') { const a = args.find(x => /^--output-path=/.test(x)); const i = lo.indexOf('--output-path'); const p = a ? a.split('=')[1] : (i > 0 ? args[i + 1] : null); if (p) writeFile(resolve(p)); }
      return;
    }
    if (name === 'tar') { const i = lo.findIndex(a => /^-\w*f$/.test(a)); if (i >= 0) writeFile(resolve(args[i + 1])); }
  }
  X.ign = X.ign || new Map(); X.notes = X.notes || [];
  function readIgnore(c) {
    let m, pats = null, target = null, append = false;
    if ((m = c.match(/^((?:\s*"[^"]*"\s*,?)+)\|\s*(set-content|add-content|out-file)\s+(\S+)/i))) { pats = [...m[1].matchAll(/"([^"]*)"/g)].map(x => x[1]); target = m[3]; append = /add/i.test(m[2]); }
    else if ((m = c.match(/^\((.*)\)\s*(>>?)\s*(\S+)$/))) { pats = m[1].split(/&\s*/).map(x => x.replace(/^\s*echo\s+/i, '').trim()).filter(Boolean); target = m[3]; append = m[2] === '>>'; }
    else if ((m = c.match(/^printf\s+'([^']*)'\s*(>>?)\s*(\S+)/))) { pats = m[1].split('\\n').filter(Boolean); target = m[3]; append = m[2] === '>>'; }
    else if ((m = c.match(/^echo\s+(.+?)\s*(>>?)\s*(\S+)$/i))) { pats = [m[1].replace(/^["']|["']$/g, '')]; target = m[3]; append = m[2] === '>>'; }
    if (!pats || !/(^|[\\/])\.gitignore$/.test(target.replace(/["']/g, ''))) return;
    const tp = resolve(target.replace(/["']/g, '')), dk = key(tp.slice(0, -1));
    X.ign.set(dk, (append ? (X.ign.get(dk) || []) : []).concat(pats));
    X.ignNew = true;
  }
  const globRe = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
  function ignored(parts) {
    let res = false;
    for (let a = 0; a < parts.length; a++) {
      const pats = X.ign.get(key(parts.slice(0, a))); if (!pats) continue;
      const rel = parts.slice(a);
      for (const raw of pats) {
        const neg = raw.startsWith('!'), p = raw.replace(/^!/, '').replace(/^\//, ''), dirOnly = p.endsWith('/'), g = globRe(p.replace(/\/$/, ''));
        const hit = rel.some((seg, i) => g.test(seg) && (!dirOnly || i < rel.length - 1 || (get([...parts.slice(0, a), ...rel.slice(0, i + 1)]) || {}).dir));
        if (hit) res = !neg;
      }
    }
    return res;
  }
  X.ignored = ignored;
  X.cmd = function (c, p) {
    X.setPrompt(p);
    if (!/lighthouse/i.test(c)) X.lh = null;
    readIgnore(c.trim());
    const fm = c.match(/^for %(\w) in \((.*?)\) do @?type nul > %\1$/i);
    if (fm) { fm[2].split(/\s+/).filter(Boolean).forEach(f => writeFile(resolve(f))); X.termCwd = X.cwd; return X.render(); }
    for (const seg of c.split(/\s*(?:&&|\|\||;)\s*/)) {
      if (/-whatif\b/i.test(seg)) continue;
      const rm = seg.match(/(?:^|[^\d\-=])(>>?)\s*("[^"]+"|'[^']+'|[^\s|&;<()]+)/);
      if (rm) writeFile(resolve(rm[2]));
      seg.split('|').forEach(part => run(part.trim()));
    }
    X.termCwd = X.cwd;
    X.render();
  };
  X.out = function (line) {
    const lh = [...line.matchAll(/(Performance|Accessibility|Best Practices|SEO)\s+(\d{1,3})/g)];
    if (lh.length) { X.lh = lh.map(m => [m[1], +m[2]]); X.notes.push('📊 Lighthouse puntúa: ' + X.lh.map(([a, b]) => a + ' ' + b).join(', ') + '. Verde = 90 o más.'); X.render(); return; }
    const bin = line.match(/^\s*(\S+)\s*\|\s*Bin (\d+) -> (\d+) bytes/);
    if (bin) {
      const p = [...(X.termCwd || X.cwd), ...bin[1].split('/')]; let n = get(p);
      if (!n) { writeFile(p); n = get(p); }
      if (n) { const a = Math.round(+bin[2] / 1024), b = Math.round(+bin[3] / 1024), th = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); n.kb = b; n.opt = Math.round((1 - b / a) * 100); n.optNew = true; n.t = new Date(); X.touched.add(key(p)); writeFile([...p.slice(0, -1), '.optimizadas.txt']); X.notes.push('🗜 ' + n.name + ' adelgaza de ' + th(a) + ' KB a ' + th(b) + ' KB (' + n.opt + ' % menos). Mira la columna Tamaño.'); go(p.slice(0, -1)); X.render(); }
      return;
    }
    const sc = line.match(/^\s*([✓✗⚠])\s+([\w.-]+)/);
    if (sc) {
      const st = sc[1] === '✓' ? 'ok' : sc[1] === '✗' ? 'bad' : 'warn';
      const find = n => { for (const c of n.kids.values()) { if (c.dir && c.name === sc[2]) return c; if (c.dir) { const r = find(c); if (r) return r; } } return null; };
      const node = find(get(X.cwd) || X.root);
      if (node) { node.scan = st; X.notes.push((st === 'ok' ? '🟢 «' : st === 'bad' ? '🔴 «' : '🟡 «') + sc[2] + '» queda marcada ' + (st === 'ok' ? 'en verde: el escáner no encuentra problemas.' : st === 'bad' ? 'en rojo: el escáner ha encontrado algo peligroso.' : 'en amarillo: revísala antes de usarla.')); X.render(); }
      return;
    }
    let m = line.match(/^● (?:Write|Update)\(([^)]+)\)/) || line.match(/^Created new migration at (\S+)/);
    if (m) { writeFile(resolve(m[1])); X.render(); }
  };

  /* ======================================================================
     Interfaz: Explorador de archivos de Windows 11 / Archivos de Ubuntu
     Todo funciona: historial, direcciones, panel, menús, portapapeles,
     renombrar, eliminar, propiedades, búsqueda, pestañas y ventana.
     ====================================================================== */
  const KNOWN = { desktop: 'Escritorio', documents: 'Documentos', downloads: 'Descargas', pictures: 'Imágenes', music: 'Música', videos: 'Vídeos', users: 'Usuarios' };
  const shown = (n, parts) => win() && parts && parts.length >= 2 && KNOWN[K(n)] && (K(n) === 'users' ? parts.length === 2 : key(parts.slice(0, -1)) === key(home())) ? KNOWN[K(n)] : n;
  const EXT = {
    html: ['Documento HTML de Microsoft Edge', '#1b7fd6', 2], css: ['Documento de hoja de estilos en cascada', '#2965f1', 4], js: ['Archivo JavaScript', '#c9a100', 3],
    json: ['Archivo JSON', '#6b7280', 1], md: ['Archivo MD', '#374151', 2], txt: ['Documento de texto', '#6b7280', 1], png: ['Archivo PNG', '#16a34a', 18],
    jpg: ['Archivo JPG', '#16a34a', 96], webp: ['Archivo WEBP', '#16a34a', 42], svg: ['Documento HTML de Microsoft Edge', '#16a34a', 2], yml: ['Archivo YML', '#cb171e', 1],
    py: ['Archivo de Python', '#3776ab', 3], sql: ['Archivo SQL', '#0f766e', 1], toml: ['Archivo TOML', '#9c4221', 1], gz: ['Archivo GZ', '#7c3aed', 3], zip: ['Carpeta comprimida (en zip)', '#7c3aed', 64], pdf: ['Documento PDF de Microsoft Edge', '#d93a14', 1200]
  };
  const extOf = n => { const i = n.lastIndexOf('.'); return i > 0 ? n.slice(i + 1).toLowerCase() : (i === 0 ? n.slice(1).toLowerCase() : ''); };
  const typeOf = n => n.drive ? (n.name === 'C:' ? 'Disco local' : 'Unidad USB') : n.dir ? 'Carpeta de archivos' : (EXT[extOf(n.name)] ? EXT[extOf(n.name)][0] : (extOf(n.name) ? 'Archivo ' + extOf(n.name).toUpperCase() : 'Archivo'));
  const kb = n => n.dir ? 0 : n.kb || (EXT[extOf(n.name)] ? EXT[extOf(n.name)][2] : 1);
  const sizeOf = n => n.dir ? '' : kb(n).toLocaleString('es-ES') + ' KB';
  const pad = x => String(x).padStart(2, '0');
  const fdate = d => d ? pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : '';
  const sv = (p, s = 16) => '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" aria-hidden="true">' + p + '</svg>';
  const ICO = {
    folder: (s, sh) => '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M3 11a3 3 0 013-3h12l4 4h20a3 3 0 013 3v4H3z" fill="' + (sh ? '#c46a1d' : '#e9a92f') + '"/><path d="M3 17h42v20a3 3 0 01-3 3H6a3 3 0 01-3-3z" fill="' + (sh ? '#f19b40' : '#ffcb3d') + '"/><path d="M3 17h42v3H3z" fill="' + (sh ? '#ffb46a' : '#ffe07a') + '"/></svg>',
    file: (s, name) => { const e = extOf(name), c = EXT[e] ? EXT[e][1] : '#8a90a2', lab = EXT[e] && s > 20 ? e.slice(0, 4).toUpperCase() : '', w = s > 20 ? 1.5 : 3; return '<svg viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M10 3h20l10 10v32H10z" fill="#fff" stroke="#a9b0bf" stroke-width="' + w + '"/><path d="M30 3v10h10" fill="#eef0f5" stroke="#a9b0bf" stroke-width="' + w + '"/>' + (s > 20 ? (lab ? '<rect x="6" y="27" width="28" height="11" rx="2" fill="' + c + '"/><text x="20" y="35.5" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="7.5" font-weight="700" fill="#fff">' + esc(lab) + '</text>' : '') : '<rect x="14" y="28" width="22" height="9" rx="1.5" fill="' + c + '"/>') + '</svg>'; },
    drive: s => '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" aria-hidden="true"><rect x="1" y="5" width="14" height="7" rx="1.5" fill="#e9edf2" stroke="#7a8597"/><rect x="3" y="7" width="1.6" height="1.6" fill="#f25022"/><rect x="4.8" y="7" width="1.6" height="1.6" fill="#7fba00"/><rect x="3" y="8.8" width="1.6" height="1.6" fill="#00a4ef"/><rect x="4.8" y="8.8" width="1.6" height="1.6" fill="#ffb900"/><circle cx="12.5" cy="10" r=".8" fill="#2ecc71"/></svg>',
    usb: s => '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" aria-hidden="true"><rect x="1" y="5" width="14" height="7" rx="1.5" fill="#e9edf2" stroke="#7a8597"/><path d="M4 8.5h6" stroke="#7a8597"/><circle cx="12.5" cy="10" r=".8" fill="#2ecc71"/></svg>',
    home: sv('<path d="M2 7.5L8 2.5l6 5V14H10V10H6v4H2z" fill="none" stroke="#2b6cb0" stroke-width="1.3" stroke-linejoin="round"/>'),
    gallery: sv('<rect x="1.5" y="3" width="11" height="9" rx="1.5" fill="#d9ecff" stroke="#2b88d8"/><path d="M3 11l3-3 2 2 2-2 2.5 3" fill="none" stroke="#2b88d8"/><path d="M14.5 5v8.5H4" fill="none" stroke="#2b88d8"/>'),
    desktop: sv('<rect x="1.5" y="2.5" width="13" height="9" rx="1" fill="#3b9ae1"/><path d="M5 14h6M8 11.5V14" stroke="#555" stroke-width="1.2"/>'),
    downloads: sv('<path d="M8 2v8M4.5 7L8 10.5 11.5 7" fill="none" stroke="#1e9e57" stroke-width="1.6" stroke-linecap="round"/><path d="M3 13.5h10" stroke="#1e9e57" stroke-width="1.6" stroke-linecap="round"/>'),
    documents: sv('<path d="M3.5 1.5h6l3 3v10h-9z" fill="#e8f1fb" stroke="#5f7d9c"/><path d="M5.5 7h5M5.5 9h5M5.5 11h3.5" stroke="#5f7d9c"/>'),
    pictures: sv('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5" fill="#cfe9f7" stroke="#1d8fc7"/><circle cx="5.5" cy="6" r="1.3" fill="#f5a623"/><path d="M2 12l4-3.5 3 2.5 2-1.5 3 2.5" fill="none" stroke="#1d8fc7"/>'),
    music: sv('<path d="M6 12V3.5l7-1.5V10" fill="none" stroke="#e8590c" stroke-width="1.3"/><circle cx="4.5" cy="12" r="1.8" fill="#e8590c"/><circle cx="11.5" cy="10.5" r="1.8" fill="#e8590c"/>'),
    videos: sv('<rect x="1.5" y="3" width="13" height="10" rx="1.5" fill="#ede4ff" stroke="#7c4dff"/><path d="M6.5 6v4l3.5-2z" fill="#7c4dff"/>'),
    pc: sv('<rect x="1.5" y="2" width="13" height="9" rx="1" fill="#e6f2fc" stroke="#2b88d8"/><path d="M5 14h6M8 11v3" stroke="#2b88d8"/>'),
    search: sv('<circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="#5b6170" stroke-width="1.4"/><path d="M10 10l4 4" stroke="#5b6170" stroke-width="1.4"/>', 14),
    trash: sv('<path d="M3 4h10M6 4V2.5h4V4M4.5 4l.7 10h5.6l.7-10" fill="none" stroke="#5b6170" stroke-width="1.2"/>'),
    recent: sv('<circle cx="8" cy="8" r="6" fill="none" stroke="#5b6170" stroke-width="1.2"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="#5b6170" stroke-width="1.2"/>'),
    star: sv('<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="none" stroke="#5b6170" stroke-width="1.1"/>'),
    plus: sv('<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.3"/>'),
    cut: sv('<path d="M4 3l8 10M12 3L4 13" stroke="currentColor" stroke-width="1.2"/><circle cx="4" cy="13" r="1.6" fill="none" stroke="currentColor"/><circle cx="12" cy="13" r="1.6" fill="none" stroke="currentColor"/>'),
    copy: sv('<rect x="5" y="5" width="8" height="9" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M3 11V3a1 1 0 011-1h6" fill="none" stroke="currentColor" stroke-width="1.2"/>'),
    paste: sv('<rect x="3" y="3" width="10" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="6" y="1.5" width="4" height="3" rx=".8" fill="#fff" stroke="currentColor"/>'),
    rename: sv('<path d="M2 12h12M4 9l6-6 2 2-6 6H4z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'),
    share: sv('<path d="M10 3l4 3-4 3M14 6H7a4 4 0 00-4 4v3" fill="none" stroke="currentColor" stroke-width="1.2"/>'),
    del: sv('<path d="M3 4h10M6 4V2.5h4V4M4.5 4l.7 10h5.6l.7-10" fill="none" stroke="currentColor" stroke-width="1.2"/>'),
    props: sv('<rect x="2" y="2" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5 6h6M5 9h6M5 12h3" stroke="currentColor" stroke-width="1.2"/>'),
    open: sv('<path d="M2 4h4l1.5 1.5H14V13H2z" fill="none" stroke="currentColor" stroke-width="1.2"/>'),
    refresh: sv('<path d="M13 8a5 5 0 11-1.5-3.5M13 2.5V5h-2.5" fill="none" stroke="currentColor" stroke-width="1.3"/>')
  };
  const hiddenItem = n => n.name.startsWith('.') && (!win() || n.name === '.git');

  /* ---- Navegación con historial ---- */
  function syncTab() { const t = X.tabs[X.ti]; if (t) t.cwd = X.cwd; }
  function go(parts, how) {
    if (!parts) return;
    if (parts.length && !(get(parts) && get(parts).dir)) return;
    if (key(parts) === key(X.cwd) && how !== 'force') return;
    const t = X.tabs[X.ti];
    if (how !== 'hist' && t) { t.back.push(X.cwd); t.fwd = []; }
    X.cwd = parts; syncTab();
    X.sel = new Set(); X.search = ''; X.renaming = null; X.navd = true;
  }
  const back = () => { const t = X.tabs[X.ti]; if (!t.back.length) return; t.fwd.push(X.cwd); go(t.back.pop(), 'hist'); };
  const fwd = () => { const t = X.tabs[X.ti]; if (!t.fwd.length) return; t.back.push(X.cwd); go(t.fwd.pop(), 'hist'); };
  const up = () => { if (X.cwd.length) go(X.cwd.slice(0, win() ? -1 : -1)); };

  /* ---- Elementos de la carpeta actual ---- */
  function rootItems() {
    if (win()) return [...X.root.kids.values()].map(d => Object.assign(Object.create(d), { drive: true }));
    return [...X.root.kids.values()];
  }
  function listing() {
    const cur = X.cwd.length ? get(X.cwd) : null;
    let items = X.cwd.length ? (cur ? [...cur.kids.values()] : []) : rootItems();
    if (!X.showHidden) items = items.filter(n => win() ? n.name !== '.git' : !n.name.startsWith('.'));
    const by = X.sort.by, dirm = X.sort.asc ? 1 : -1;
    const val = n => by === 'date' ? (n.t ? n.t.getTime() : 0) : by === 'type' ? typeOf(n) : by === 'size' ? kb(n) : shown(n.name, [...X.cwd, n.name]);
    items.sort((a, b) => (b.dir - a.dir) || (typeof val(a) === 'number' ? (val(a) - val(b)) : String(val(a)).localeCompare(String(val(b)), 'es', { sensitivity: 'base', numeric: true })) * dirm);
    return items;
  }
  function searchResults(q) {
    const out = [], ql = q.toLowerCase();
    const walk = (parts, node) => node.kids.forEach(c => {
      const p = [...parts, c.name];
      if ((X.showHidden || !hiddenItem(c)) && c.name.toLowerCase().includes(ql)) out.push({ n: c, parts: p });
      if (c.dir) walk(p, c);
    });
    const start = X.cwd.length ? get(X.cwd) : X.root;
    if (start) walk(X.cwd, start);
    return out.slice(0, 200);
  }
  const loc = parts => (win() ? (parts.length ? parts.join('\\').replace(/^([A-Z]:)$/, '$1\\') : 'Este equipo') : '/' + parts.join('/'));
  const titleOf = parts => {
    if (win()) { if (!parts.length) return 'Este equipo'; if (parts.length === 1) return parts[0] === 'C:' ? 'Disco local (C:)' : 'USB (' + parts[0] + ')'; return shown(parts[parts.length - 1], parts); }
    if (!parts.length) return 'Equipo'; return key(parts) === key(home()) ? 'Carpeta personal' : parts[parts.length - 1];
  };
  const selNodes = () => { const cur = X.cwd.length ? get(X.cwd) : null; return cur ? [...X.sel].map(k => cur.kids.get(k)).filter(Boolean) : []; };
  function uniqueName(dirNode, base, ext, sep) {
    let name = base + ext, i = 2;
    while (dirNode.kids.has(K(name))) name = base + sep(i++) + ext;
    return name;
  }
  const BAD = /[\\/:*?"<>|]/;

  /* ---- Acciones ---- */
  function toast(msg) { X.msg = msg; clearTimeout(X.mt); X.mt = setTimeout(() => { X.msg = ''; X.render(); }, 3200); }
  function newItem(isDir) {
    const cur = get(X.cwd); if (!X.cwd.length || !cur) return toast('Abre una carpeta para crear elementos.');
    const name = isDir ? uniqueName(cur, win() ? 'Nueva carpeta' : 'Carpeta sin título', '', i => ' (' + i + ')') : uniqueName(cur, win() ? 'Nuevo documento de texto' : 'Documento sin título', '.txt', i => ' (' + i + ')');
    put(X.cwd, isDir ? dir(name) : file(name));
    X.sel = new Set([K(name)]); X.renaming = K(name);
  }
  function copySel(mode) { const ns = selNodes(); if (!ns.length) return; X.clip = { mode, items: ns.map(n => [...X.cwd, n.name]) }; toast((mode === 'cut' ? 'Cortado: ' : 'Copiado: ') + ns.length + (ns.length === 1 ? ' elemento' : ' elementos')); }
  function paste() {
    const cur = X.cwd.length ? get(X.cwd) : null;
    if (!X.clip || !cur) return;
    const names = [];
    for (const sp of X.clip.items) {
      const n = get(sp); if (!n) continue;
      if (n.dir && (key(X.cwd) + '/').startsWith(key(sp) + '/')) { X.dialog = { t: 'Interrumpir operación', b: 'La carpeta de destino es una subcarpeta de la carpeta de origen.' }; continue; }
      if (X.clip.mode === 'cut' && key(sp.slice(0, -1)) === key(X.cwd)) { names.push(n.name); continue; }
      const i = n.name.lastIndexOf('.'), base = n.dir || i <= 0 ? n.name : n.name.slice(0, i), ext = n.dir || i <= 0 ? '' : n.name.slice(i);
      const copyName = cur.kids.has(K(n.name)) ? uniqueName(cur, win() ? base + ' - copia' : base + ' (copia)', ext, j => ' (' + j + ')') : n.name;
      const item = X.clip.mode === 'cut' ? n : clone(n);
      if (X.clip.mode === 'cut') remove(sp);
      item.name = copyName; put(X.cwd, item); names.push(copyName);
    }
    if (X.clip.mode === 'cut') X.clip = null;
    X.sel = new Set(names.map(K));
  }
  function delSel() {
    const ns = selNodes(); if (!ns.length) return;
    ns.forEach(n => remove([...X.cwd, n.name]));
    X.sel = new Set();
    toast(win() ? 'Se ha movido a la Papelera de reciclaje.' : 'Se ha movido a la papelera.');
  }
  function commitRename(val) {
    const k = X.renaming; X.renaming = null;
    const cur = get(X.cwd), n = cur && cur.kids.get(k); if (!n) return;
    val = (val || '').trim();
    if (!val || val === n.name) return;
    if (win() && BAD.test(val)) { X.renaming = k; X.balloon = 'Un nombre de archivo no puede contener ninguno de los caracteres siguientes:  \\ / : * ? " < > |'; return; }
    if (!win() && val.includes('/')) { X.renaming = k; X.balloon = 'Los nombres no pueden contener «/».'; return; }
    if (cur.kids.has(K(val)) && K(val) !== k) { X.renaming = k; X.balloon = 'Ya hay un elemento con el nombre «' + val + '» en esta ubicación.'; return; }
    cur.kids.delete(k); n.name = val; n.t = new Date(); cur.kids.set(K(val), n);
    X.sel = new Set([K(val)]); X.touched.add(key([...X.cwd, val]));
  }
  function openItem(n, parts) {
    if (!n) return;
    if (n.dir || n.drive) { go(parts || [...X.cwd, n.name]); return; }
    X.dialog = { t: n.name, b: (win() ? 'En Windows, «' + n.name + '» se abriría con su programa predeterminado' + (EXT[extOf(n.name)] && /Edge/.test(EXT[extOf(n.name)][0]) ? ' (Microsoft Edge).' : '.') : 'En Ubuntu, «' + n.name + '» se abriría con la aplicación predeterminada.') + ' Esta simulación solo guarda la estructura de carpetas, no el contenido de los archivos.' };
  }
  function props(n, parts) {
    const p = parts || X.cwd;
    let files = 0, dirs = 0, size = 0;
    const walk = d => d.kids.forEach(c => { if (c.dir) { dirs++; walk(c); } else { files++; size += kb(c); } });
    if (n && n.dir) walk(n); else if (!n && get(p)) walk(get(p));
    const nm = n ? n.name : titleOf(p), where = n ? loc(p.slice(0, -1)) : loc(p.slice(0, -1));
    const rows = [['Tipo:', n ? typeOf(n) : 'Carpeta de archivos'], ['Ubicación:', where], ['Tamaño:', n && !n.dir ? sizeOf(n) : size.toLocaleString('es-ES') + ' KB']];
    if (!n || n.dir) rows.push(['Contiene:', files + ' archivos, ' + dirs + ' carpetas']);
    rows.push(['Modificado:', fdate((n || get(p) || {}).t)]);
    X.dialog = { t: 'Propiedades: ' + nm, props: rows, icon: !n || n.dir };
  }
  function itemsInView() { return X.search ? searchResults(X.search).map(r => r.n) : listing(); }

  /* ---- Menús ---- */
  const MI = (act, label, icon, opts = {}) => '<button type="button" class="mi' + (opts.dis ? ' dis' : '') + '" data-act="' + act + '"' + (opts.dis ? ' disabled' : '') + '>' + '<span class="mic">' + (opts.check ? '✓' : icon || '') + '</span><span>' + esc(label) + '</span>' + (opts.kbd ? '<kbd>' + opts.kbd + '</kbd>' : '') + '</button>';
  const SEP = '<hr>';
  function menuHtml() {
    const m = X.menu; if (!m) return '';
    const hasSel = X.sel.size > 0, canPaste = !!X.clip && X.cwd.length > 0;
    let body = '';
    if (m.type === 'new') body = MI('newdir', win() ? 'Carpeta' : 'Nueva carpeta', ICO.folder(16, !win()), { kbd: 'Ctrl+Mayús+N' }) + MI('newtxt', win() ? 'Documento de texto' : 'Documento vacío', ICO.file(16, 'a.txt'));
    if (m.type === 'sort') body = [['name', 'Nombre'], ['date', 'Fecha de modificación'], ['type', 'Tipo'], ['size', 'Tamaño']].map(([b, l]) => MI('sort:' + b, l, '', { check: X.sort.by === b })).join('') + SEP + MI('asc', 'Ascendente', '', { check: X.sort.asc }) + MI('desc', 'Descendente', '', { check: !X.sort.asc });
    if (m.type === 'view') body = MI('view:icons', 'Iconos grandes', '', { check: X.view === 'icons' }) + MI('view:details', 'Detalles', '', { check: X.view === 'details' }) + SEP + MI('hidden', 'Elementos ocultos', '', { check: X.showHidden, kbd: win() ? '' : 'Ctrl+H' });
    if (m.type === 'more') body = MI('all', 'Seleccionar todo', '', { kbd: 'Ctrl+A' }) + MI('none', 'No seleccionar nada') + MI('invert', 'Invertir selección') + SEP + MI('props', 'Propiedades', ICO.props, { kbd: 'Alt+Entrar' });
    if (m.type === 'crumbs') body = (X.hiddenCrumbs || []).map(i => '<button type="button" class="mi" data-crumb="' + i + '"><span class="mic">' + (i ? ICO.folder(16) : ICO.pc) + '</span><span>' + esc(X.crumbs[i].l) + '</span></button>').join('');
    if (m.type === 'ham') body = MI('newdir', 'Nueva carpeta…', ICO.folder(16, true), { kbd: 'Mayús+Ctrl+N' }) + MI('newtxt', 'Documento vacío', ICO.file(16, 'a.txt')) + SEP + MI('all', 'Seleccionar todo', '', { kbd: 'Ctrl+A' }) + MI('hidden', 'Mostrar archivos ocultos', '', { check: X.showHidden, kbd: 'Ctrl+H' }) + SEP + MI('props', 'Propiedades', ICO.props);
    if (m.type === 'ctx-item') body = (win() ? '<div class="ctxbar">' + ['cut', 'copy', 'rename', 'share', 'del'].map(a => '<button type="button" data-act="' + a + '" title="' + { cut: 'Cortar', copy: 'Copiar', rename: 'Cambiar nombre', share: 'Compartir', del: 'Eliminar' }[a] + '">' + ICO[a] + '</button>').join('') + '</div>' : '') +
      MI('open', 'Abrir', ICO.open, { kbd: 'Entrar' }) + SEP + MI('cut', 'Cortar', ICO.cut, { kbd: 'Ctrl+X' }) + MI('copy', 'Copiar', ICO.copy, { kbd: 'Ctrl+C' }) + MI('rename', 'Cambiar nombre', ICO.rename, { kbd: 'F2', dis: X.sel.size !== 1 }) + MI('del', 'Eliminar', ICO.del, { kbd: 'Supr' }) + SEP + MI('props', 'Propiedades', ICO.props, { kbd: 'Alt+Entrar' });
    if (m.type === 'ctx-bg') body = MI('view:' + (X.view === 'icons' ? 'details' : 'icons'), X.view === 'icons' ? 'Ver como detalles' : 'Ver como iconos grandes', '') + MI('refresh', 'Actualizar', ICO.refresh, { kbd: 'F5' }) + SEP + MI('paste', 'Pegar', ICO.paste, { kbd: 'Ctrl+V', dis: !canPaste }) + MI('newdir', win() ? 'Nueva carpeta' : 'Nueva carpeta…', ICO.folder(16, !win()), { kbd: 'Ctrl+Mayús+N', dis: !X.cwd.length }) + MI('newtxt', win() ? 'Nuevo documento de texto' : 'Documento vacío', ICO.file(16, 'a.txt'), { dis: !X.cwd.length }) + SEP + MI('props', 'Propiedades', ICO.props);
    return '<div class="xmenu" style="left:' + m.x + 'px;top:' + m.y + 'px" role="menu">' + body + '</div>';
  }
  function dialogHtml() {
    const d = X.dialog; if (!d) return '';
    const inner = d.props ? '<div class="pd-head">' + (d.icon ? ICO.folder(32, !win()) : ICO.file(32, d.t)) + '<b>' + esc(d.t.replace('Propiedades: ', '')) + '</b></div><table>' + d.props.map(([a, b]) => '<tr><td>' + esc(a) + '</td><td>' + esc(b) + '</td></tr>').join('') + '</table>' : '<p>' + esc(d.b) + '</p>';
    return '<div class="xdlg-bg"><div class="xdlg" role="dialog" aria-label="' + esc(d.t) + '"><div class="xdlg-t">' + esc(d.t) + '</div><div class="xdlg-b">' + inner + '</div><div class="xdlg-f"><button type="button" data-act="ok" class="pri">Aceptar</button></div></div></div>';
  }

  /* ---- Panel de navegación ---- */
  const navT = [];
  function navRow(ico, label, depth, opts) {
    const i = navT.push({ go: opts.go, tk: opts.tk }) - 1;
    const tog = opts.chev ? '<span class="chev" data-tog="' + i + '">' + opts.chev + '</span>' : '<span class="chev"></span>';
    return '<div class="nr' + (opts.cur ? ' cur' : '') + (opts.fresh ? ' fresh' : '') + '" data-nav="' + i + '" style="padding-left:' + (4 + depth * 14) + 'px">' + tog + ico + '<span class="lb">' + esc(label) + '</span>' + (opts.pin ? '<span class="pin">' + sv('<path d="M6 2h4l-.5 4 2 2H4.5l2-2zM8 8v6" fill="none" stroke="#8a90a2" stroke-width="1.1"/>', 12) + '</span>' : '') + '</div>';
  }
  function winTree() {
    navT.length = 0;
    const ck = key(X.cwd), h = home();
    let out = navRow(ICO.home, 'Inicio', 0, { go: h, cur: false }) + navRow(ICO.gallery, 'Galería', 0, { go: [...h, 'Pictures'] }) + '<hr>';
    [['desktop', 'Desktop'], ['downloads', 'Downloads'], ['documents', 'Documents'], ['pictures', 'Pictures'], ['music', 'Music'], ['videos', 'Videos']].forEach(([ic, f]) => { out += navRow(ICO[ic], KNOWN[ic], 0, { go: [...h, f], pin: true, cur: ck === key([...h, f]) }); });
    out += '<hr>';
    const pcOpen = !X.closed.has('#pc');
    out += navRow(ICO.pc, 'Este equipo', 0, { go: [], cur: !X.cwd.length, chev: pcOpen ? '⌄' : '›', tk: '#pc' });
    if (!pcOpen) return out;
    const walk = (parts, depth) => {
      const n = get(parts); if (!n || !n.dir) return;
      const k = key(parts);
      const subs = [...n.kids.values()].filter(c => c.dir && (X.showHidden || !hiddenItem(c))).sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
      const expand = !X.closed.has(k) && (ck === k || ck.startsWith(k + '/') || X.open.has(k));
      const last = parts[parts.length - 1];
      const ico = parts.length === 1 ? (last === 'C:' ? ICO.drive(16) : ICO.usb(16)) : (KNOWN[K(last)] && ICO[K(last)] && key(parts.slice(0, -1)) === key(h) ? ICO[K(last)] : ICO.folder(16));
      out += navRow(ico, titleOf(parts), depth, { go: parts, tk: k, cur: ck === k, fresh: X.fresh.has(k), chev: subs.length ? (expand ? '⌄' : '›') : '' });
      if (expand && depth < 10) subs.forEach(c => walk([...parts, c.name], depth + 1));
    };
    X.root.kids.forEach(v => walk([v.name], 1));
    return out;
  }
  function shSide() {
    navT.length = 0;
    const ck = key(X.cwd), h = home();
    const row = (ico, label, parts, msg) => { const i = navT.push(parts ? { go: parts } : { msg }) - 1; return '<div class="nr' + (parts && key(parts) === ck ? ' cur' : '') + '" data-nav="' + i + '">' + ico + '<span class="lb">' + esc(label) + '</span></div>'; };
    return row(ICO.recent, 'Recientes', null, 'Recientes no está disponible en esta simulación.') + row(ICO.star, 'Favoritos', null, 'No hay favoritos en esta simulación.') + row(ICO.home, 'Carpeta personal', h) + row(ICO.documents, 'Documentos', [...h, 'Documentos']) + row(ICO.downloads, 'Descargas', [...h, 'Descargas']) + row(ICO.desktop, 'Escritorio', [...h, 'Escritorio']) + row(ICO.pictures, 'Imágenes', [...h, 'Imágenes']) + row(ICO.music, 'Música', [...h, 'Música']) + row(ICO.videos, 'Vídeos', [...h, 'Vídeos']) + row(ICO.trash, 'Papelera', null, 'La papelera está vacía en esta simulación.') + '<hr>' + row(ICO.plus, 'Otras ubicaciones', []);
  }

  /* ---- Dibujo ---- */
  X.view = null; X.sort = { by: 'name', asc: true }; X.showHidden = false; X.state = 'normal'; X.msg = '';
  X.render = function () {
    if (!host) return;
    if (!X.view) X.view = win() ? 'details' : 'icons';
    if (X.state === 'closed') {
      host.className = 'xp xp-closed ' + (win() ? 'win' : 'sh');
      host.innerHTML = '<button type="button" class="reopen" data-act="reopen">' + ICO.folder(28, !win()) + '<span>' + (win() ? 'Abrir el Explorador de archivos' : 'Abrir Archivos') + '</span><small>' + (win() ? 'Win + E' : 'Super + E') + '</small></button>';
      return;
    }
    const searching = !!X.search;
    const results = searching ? searchResults(X.search) : null;
    const items = searching ? results.map(r => r.n) : listing();
    const touchedAnc = k => [...X.fresh, ...X.touched].some(f => f !== k && f.startsWith(k + '/'));
    const cls = (n, parts) => { const k = key(parts); return (X.fresh.has(k) ? ' new' : (X.touched.has(k) || touchedAnc(k)) ? ' touch' : '') + (hiddenItem(n) ? ' hid' : '') + (!searching && X.sel.has(K(n.name)) ? ' sel' : '') + (X.clip && X.clip.mode === 'cut' && X.clip.items.some(p => key(p) === k) ? ' cutd' : '') + (X.ign.size && ignored(parts) ? ' ign' : '') + (n.scan ? ' scan-' + n.scan : ''); };
    const icon = (n, s) => n.drive ? (n.name === 'C:' ? ICO.drive(s) : ICO.usb(s)) : n.dir ? ICO.folder(s, !win()) : ICO.file(s, n.name);
    const nameCell = (n, parts) => (X.renaming === K(n.name) && !searching ? '<input class="ren" value="' + esc(n.name) + '" aria-label="Nuevo nombre" spellcheck="false">' + (X.balloon ? '<span class="balloon">' + esc(X.balloon) + '</span>' : '') : '<span class="nm">' + esc(n.drive ? titleOf([n.name]) : shown(n.name, parts)) + '</span>' + (X.ign.size && ignored(parts) ? '<span class="igt">ignorado</span>' : '') + (n.scan ? '<span class="sct ' + n.scan + '">' + ({ ok: '✓ fiable', bad: '✗ peligro', warn: '⚠ revisar' }[n.scan]) + '</span>' : '') + (n.opt ? '<span class="sct ok" title="Optimizada">🗜 −' + n.opt + ' %</span>' : ''));
    const sortI = b => X.sort.by === b ? '<i>' + (X.sort.asc ? '˄' : '˅') + '</i>' : '';
    let main;
    if (!items.length) main = '<p class="xp-empty">' + (searching ? 'Ningún elemento coincide con el criterio de búsqueda.' : 'Esta carpeta está vacía.') + '</p>';
    else if (X.view === 'details') {
      main = '<div class="dt"><div class="dh"><button type="button" class="c-name" data-act="sort:name">Nombre ' + sortI('name') + '</button><button type="button" class="c-date" data-act="sort:date">' + (searching ? 'Carpeta' : 'Fecha de modificación') + ' ' + sortI('date') + '</button><button type="button" class="c-type" data-act="sort:type">Tipo ' + sortI('type') + '</button><button type="button" class="c-size" data-act="sort:size">Tamaño ' + sortI('size') + '</button></div>' +
        items.map((n, i) => { const parts = searching ? results[i].parts : [...X.cwd, n.name]; return '<div class="dr' + cls(n, parts) + '" data-k="' + esc(K(n.name)) + '" data-i="' + i + '" title="' + esc(n.name) + '"><span class="c-name">' + icon(n, 16) + nameCell(n, parts) + '</span><span class="c-date">' + (searching ? esc(loc(parts.slice(0, -1))) : fdate(n.t)) + '</span><span class="c-type">' + esc(typeOf(n)) + '</span><span class="c-size' + (n.opt ? ' shrink' : '') + '">' + (n.drive ? '' : sizeOf(n)) + '</span></div>'; }).join('') + '</div>';
    } else {
      main = '<div class="xp-grid">' + items.map((n, i) => { const parts = searching ? results[i].parts : [...X.cwd, n.name]; return '<div class="xi' + cls(n, parts) + '" data-k="' + esc(K(n.name)) + '" data-i="' + i + '" title="' + esc(searching ? loc(parts) : n.name) + '">' + icon(n, 48) + nameCell(n, parts) + '</div>'; }).join('') + '</div>';
    }
    const viewBtns = '<span class="vbtns"><button type="button" data-act="view:details" aria-pressed="' + (X.view === 'details') + '" title="Detalles"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.4"/></svg></button><button type="button" data-act="view:icons" aria-pressed="' + (X.view === 'icons') + '" title="Iconos grandes"><svg viewBox="0 0 16 16" width="14" height="14"><rect x="2" y="2" width="5" height="5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="2" width="5" height="5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2" y="9" width="5" height="5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="9" width="5" height="5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button></span>';
    const t = X.tabs[X.ti] || { back: [], fwd: [] };
    const nb = (act, label, sym, dis) => '<button type="button" class="w-nb" data-act="' + act + '" title="' + label + '"' + (dis ? ' disabled' : '') + '>' + sym + '</button>';
    const ns = selNodes(), selTxt = ns.length ? ' &nbsp;|&nbsp; ' + ns.length + (ns.length === 1 ? ' elemento seleccionado' : ' elementos seleccionados') + (ns.length === 1 && !ns[0].dir ? ' &nbsp;' + sizeOf(ns[0]) : '') : '';
    const status = '<span>' + items.length + (items.length === 1 ? ' elemento' : ' elementos') + selTxt + (X.msg ? ' &nbsp;·&nbsp; <b>' + esc(X.msg) + '</b>' : '') + '</span>';
    let html;
    if (win()) {
      const tabs = X.tabs.map((tb, i) => '<div class="w-tab' + (i === X.ti ? ' on' : '') + '" data-tab="' + i + '">' + ICO.folder(16) + '<span class="lb">' + esc(titleOf(tb.cwd)) + '</span><button type="button" class="w-x" data-act="closetab:' + i + '" title="Cerrar pestaña">✕</button></div>').join('');
      const crumbs = [{ l: 'Este equipo', p: [] }, ...X.cwd.map((x, i) => ({ l: titleOf(X.cwd.slice(0, i + 1)), p: X.cwd.slice(0, i + 1) }))];
      const addr = X.editAddr ? '<input class="w-addr-in" value="' + esc(loc(X.cwd)) + '" aria-label="Dirección" spellcheck="false">' : '<div class="w-addr" data-act="editaddr" title="Escribe una ruta: Alt+D"><button type="button" class="w-more" data-act="menu:crumbs" title="Ubicaciones anteriores" hidden>«</button>' + ICO.pc + crumbs.map((c, i) => '<span class="sep">›</span><button type="button" class="crumb" data-crumb="' + i + '">' + esc(c.l) + '</button>').join('') + '</div>';
      X.crumbs = crumbs;
      html = '<div class="w-title">' + tabs + '<button type="button" class="w-plus" data-act="newtab" title="Nueva pestaña (Ctrl+T)">+</button><div class="w-ctl"><button type="button" data-act="min" title="Minimizar">&#8211;</button><button type="button" data-act="max" title="' + (X.state === 'max' ? 'Restaurar' : 'Maximizar') + '">' + (X.state === 'max' ? '&#10697;' : '&#9744;') + '</button><button type="button" class="close" data-act="close" title="Cerrar">&#10005;</button></div></div>' +
        (X.state === 'min' ? '' :
        '<div class="w-addrrow">' + nb('back', 'Atrás (Alt+Flecha izquierda)', '&#8592;', !t.back.length) + nb('fwd', 'Adelante (Alt+Flecha derecha)', '&#8594;', !t.fwd.length) + nb('up', 'Subir un nivel (Alt+Flecha arriba)', '&#8593;', !X.cwd.length) + nb('refresh', 'Actualizar (F5)', '&#10227;') + addr + '<label class="w-search">' + ICO.search + '<input class="w-search-in" value="' + esc(X.search) + '" placeholder="Buscar en ' + esc(titleOf(X.cwd)) + '" aria-label="Buscar" spellcheck="false"></label></div>' +
        '<div class="w-cmd"><button type="button" class="w-new" data-act="menu:new">' + ICO.plus + 'Nuevo <i>⌄</i></button><span class="w-sep"></span>' +
        ['cut', 'copy', 'paste', 'rename', 'share', 'del'].map(a => { const dis = a === 'paste' ? !(X.clip && X.cwd.length) : a === 'rename' ? X.sel.size !== 1 : !X.sel.size; return '<button type="button" class="w-ic" data-act="' + a + '" title="' + { cut: 'Cortar (Ctrl+X)', copy: 'Copiar (Ctrl+C)', paste: 'Pegar (Ctrl+V)', rename: 'Cambiar nombre (F2)', share: 'Compartir', del: 'Eliminar (Supr)' }[a] + '"' + (dis ? ' disabled' : '') + '>' + ICO[a] + '</button>'; }).join('') +
        '<span class="w-sep"></span><button type="button" class="w-dd" data-act="menu:sort">⇅ Ordenar <i>⌄</i></button><button type="button" class="w-dd" data-act="menu:view">☰ Ver <i>⌄</i></button><button type="button" class="w-dd" data-act="menu:more" title="Ver más">···</button></div>' +
        '<div class="xp-body"><nav class="xp-tree" aria-label="Panel de navegación">' + winTree() + '</nav><div class="xp-main" data-bg="1">' + main + '</div></div>' +
        '<div class="xp-status">' + status + viewBtns + '</div>');
    } else {
      const base = key(X.cwd.slice(0, home().length)) === key(home()) ? home() : [];
      const parts = base.length ? [{ l: 'Carpeta personal', p: home() }, ...X.cwd.slice(home().length).map((x, i) => ({ l: x, p: X.cwd.slice(0, home().length + i + 1) }))] : [{ l: '/', p: [] }, ...X.cwd.map((x, i) => ({ l: x, p: X.cwd.slice(0, i + 1) }))];
      X.crumbs = parts;
      const path = X.editAddr ? '<input class="w-search-in n-in" value="' + esc(X.search) + '" placeholder="Buscar en ' + esc(titleOf(X.cwd)) + '" aria-label="Buscar" spellcheck="false">' : parts.map((c, i) => '<button type="button" class="pill crumb' + (i === parts.length - 1 ? ' on' : '') + '" data-crumb="' + i + '">' + esc(c.l) + '</button>').join('<span class="sl">/</span>');
      html = '<div class="n-head">' + nb('back', 'Atrás', '&#8249;', !t.back.length) + nb('fwd', 'Adelante', '&#8250;', !t.fwd.length) + '<div class="n-path">' + path + '</div>' + nb('nsearch', 'Buscar (Ctrl+F)', ICO.search) + viewBtns + nb('menu:ham', 'Menú', '&#9776;') + '<div class="n-ctl"><button type="button" data-act="min" title="Minimizar">&#8211;</button><button type="button" data-act="max" title="Maximizar">&#9633;</button><button type="button" data-act="close" title="Cerrar">&#10005;</button></div></div>' +
        (X.state === 'min' ? '' : '<div class="xp-body"><nav class="xp-tree n-side" aria-label="Lugares">' + shSide() + '</nav><div class="xp-main" data-bg="1">' + main + (!X.showHidden && !searching ? (() => { const c = X.cwd.length ? get(X.cwd) : null; const h = c ? [...c.kids.values()].filter(n => n.name.startsWith('.')).length : 0; return h ? '<p class="n-hid">' + h + (h === 1 ? ' archivo oculto' : ' archivos ocultos') + ' (Ctrl+H para verlos)</p>' : ''; })() : '') + '</div></div>' +
        '<div class="xp-status">' + status + '</div>');
    }
    if (X.lh) html += '<div class="xp-lh" role="status"><b>Informe de Lighthouse</b><div>' + X.lh.map(([a, v]) => '<span class="g ' + (v >= 90 ? 'ok' : v >= 50 ? 'mid' : 'bad') + '" style="--v:' + v + '"><i>' + v + '</i><small>' + esc(a) + '</small></span>').join('') + '</div></div>';
    html += pauseHtml();
    html += menuHtml() + dialogHtml();
    const focusSel = X.focusSel; X.focusSel = null;
    const doIt = () => {
      host.className = 'xp ' + (win() ? 'win' : 'sh') + (X.navd && X.animate && !reduce ? ' xnav' : '') + (host.classList.contains('glow') ? ' glow' : '') + (X.state === 'max' ? ' xmax' : '') + (X.state === 'min' ? ' xmin' : '');
      const hadFocus = host.contains(document.activeElement);
      const om = host.querySelector('.xp-main'), ot = host.querySelector('.xp-tree');
      const scroll = om && !X.navd ? [om.scrollTop, ot ? ot.scrollTop : 0] : null;
      host.innerHTML = html;
      if (hadFocus && !host.contains(document.activeElement)) host.focus({ preventScroll: true });
      if (!host.hasAttribute('tabindex')) host.tabIndex = 0;
      X.navd = false;
      if (!X.animate || reduce) host.querySelectorAll('.new,.touch,.fresh').forEach(e => e.classList.remove('new', 'touch', 'fresh'));
      const wa = host.querySelector('.w-addr');
      if (wa) { X.hiddenCrumbs = []; const cs = [...wa.querySelectorAll('.crumb')], more = wa.querySelector('.w-more'); let i = 0; while (wa.scrollWidth > wa.clientWidth + 1 && i < cs.length - 1) { more.hidden = false; cs[i].style.display = 'none'; if (cs[i].previousElementSibling && cs[i].previousElementSibling.classList.contains('sep')) cs[i].previousElementSibling.style.display = 'none'; X.hiddenCrumbs.push(i); i++; } if (X.hiddenCrumbs.length) wa.querySelector(':scope > svg').style.display = 'none'; }
      const reveal = (box, el, m) => { if (!box || !el) return; const bb = box.getBoundingClientRect(), eb = el.getBoundingClientRect(); if (eb.top < bb.top) box.scrollTop += eb.top - bb.top - m; else if (eb.bottom > bb.bottom) box.scrollTop += eb.bottom - bb.bottom + m; };
      if (scroll) { const mm = host.querySelector('.xp-main'), tt = host.querySelector('.xp-tree'); if (mm) mm.scrollTop = scroll[0]; if (tt) tt.scrollTop = scroll[1]; }
      reveal(host.querySelector('.xp-tree'), host.querySelector('.xp-tree .cur'), 30);
      reveal(host.querySelector('.xp-main'), host.querySelector('.xp-main .new,.xp-main .touch,.xp-main .sel,.xp-main .ren'), 8);
      const ren = host.querySelector('.ren'); if (ren) { ren.focus(); const i = ren.value.lastIndexOf('.'); ren.setSelectionRange(0, i > 0 ? i : ren.value.length); }
      if (focusSel) { const f = host.querySelector(focusSel); if (f) { f.focus(); if (f.setSelectionRange) { const l = f.value.length; f.setSelectionRange(focusSel === '.w-addr-in' ? 0 : l, l); } } }
      const m = host.querySelector('.xmenu'); if (m) { const hb = host.getBoundingClientRect(), mb = m.getBoundingClientRect(); if (mb.right > hb.right - 4) m.style.left = Math.max(4, X.menu.x - (mb.right - hb.right) - 8) + 'px'; if (mb.bottom > hb.bottom - 4) m.style.top = Math.max(4, X.menu.y - mb.height) + 'px'; }
    };
    X.fresh.clear(); X.touched.clear(); X.balloon = '';
    if (X.gone.size && X.animate && !reduce) {
      host.querySelectorAll('[data-k]').forEach(el => { if (X.gone.has(el.dataset.k)) el.classList.add('gone'); });
      X.gone.clear();
      clearTimeout(X.tm); X.tm = setTimeout(doIt, 380);
    } else { X.gone.clear(); doIt(); }
  };

  function pauseHtml() { const i = X.pauseInfo; return i ? '<div class="xp-pause" role="status"><span class="pz">⏸</span><span class="pt">' + (i.auto ? 'Terminal en pausa mientras exploras. Sigue sola en <b>' + i.secs + '</b> s' : 'Terminal en pausa') + '</span><button type="button" data-act="resume">Reanudar ahora</button></div>' : ''; }
  /* ---- Eventos ---- */
  const user = () => { if (X.onUser) X.onUser(); };
  function doAct(act, ev) {
    const [a, arg] = act.split(':');
    X.menu = a.startsWith('menu') ? X.menu : null;
    switch (a) {
      case 'back': back(); break;
      case 'fwd': fwd(); break;
      case 'up': up(); break;
      case 'refresh': X.navd = true; break;
      case 'editaddr': X.editAddr = true; X.focusSel = '.w-addr-in'; break;
      case 'nsearch': X.editAddr = !X.editAddr; if (!X.editAddr) X.search = ''; X.focusSel = '.n-in'; break;
      case 'menu': { const b = ev.target.closest('button'), hb = host.getBoundingClientRect(), bb = b.getBoundingClientRect(); X.menu = X.menu && X.menu.type === arg ? null : { type: arg, x: bb.left - hb.left, y: bb.bottom - hb.top + 2 }; break; }
      case 'newdir': newItem(true); break;
      case 'newtxt': newItem(false); break;
      case 'cut': copySel('cut'); break;
      case 'copy': copySel('copy'); break;
      case 'paste': paste(); break;
      case 'rename': if (X.sel.size === 1) X.renaming = [...X.sel][0]; break;
      case 'share': toast('Compartir no está disponible en esta simulación.'); break;
      case 'del': delSel(); break;
      case 'open': { const ns = selNodes(); if (ns[0]) openItem(ns[0]); break; }
      case 'props': { const ns = selNodes(); props(ns[0] || null, ns[0] ? [...X.cwd, ns[0].name] : X.cwd); break; }
      case 'all': { const c = X.cwd.length ? get(X.cwd) : null; X.sel = new Set(c ? listing().map(n => K(n.name)) : []); break; }
      case 'none': X.sel = new Set(); break;
      case 'invert': { const c = listing().map(n => K(n.name)); X.sel = new Set(c.filter(k => !X.sel.has(k))); break; }
      case 'sort': if (X.sort.by === arg) X.sort.asc = !X.sort.asc; else X.sort = { by: arg, asc: true }; break;
      case 'asc': X.sort.asc = true; break;
      case 'desc': X.sort.asc = false; break;
      case 'view': X.view = arg; break;
      case 'hidden': X.showHidden = !X.showHidden; break;
      case 'ok': X.dialog = null; break;
      case 'min': X.state = X.state === 'min' ? 'normal' : 'min'; break;
      case 'max': X.state = X.state === 'max' ? 'normal' : 'max'; break;
      case 'close': X.state = 'closed'; break;
      case 'reopen': X.state = 'normal'; break;
      case 'newtab': syncTab(); X.tabs.push({ cwd: home(), back: [], fwd: [] }); X.ti = X.tabs.length - 1; X.cwd = home(); X.sel = new Set(); X.search = ''; X.navd = true; break;
      case 'closetab': { const i = +arg; if (X.tabs.length === 1) { X.state = 'closed'; break; } X.tabs.splice(i, 1); if (X.ti >= X.tabs.length) X.ti = X.tabs.length - 1; else if (i < X.ti) X.ti--; X.cwd = X.tabs[X.ti].cwd; X.sel = new Set(); X.navd = true; break; }
    }
    X.render();
  }
  if (host) {
    host.addEventListener('pointerdown', e => { if (!e.target.closest('.xmenu') && X.menu && !e.target.closest('[data-act^="menu"]')) { X.menu = null; X.render(); } });
    host.addEventListener('click', e => {
      if (e.target.closest('[data-act="resume"]')) { if (X.onResume) X.onResume(); return; }
      if (e.target.closest('[data-act],[data-tog],[data-crumb],[data-tab],[data-nav],[data-k],.ren,.w-addr-in,.w-search-in')) user();
      if (e.target.closest('.ren,.w-addr-in,.w-search-in')) return;
      const actEl = e.target.closest('[data-act]');
      const tog = e.target.closest('[data-tog]');
      if (tog) { const tgt = navT[+tog.dataset.tog]; if (tgt && tgt.tk) { const k = tgt.tk; const isOpen = tog.textContent === '⌄'; if (isOpen) { X.closed.add(k); X.open.delete(k); } else { X.closed.delete(k); X.open.add(k); } } X.render(); return; }
      const crumb = e.target.closest('[data-crumb]');
      if (crumb) { go(X.crumbs[+crumb.dataset.crumb].p); X.editAddr = false; X.render(); return; }
      if (actEl && !actEl.disabled) { doAct(actEl.dataset.act, e); return; }
      const tab = e.target.closest('[data-tab]');
      if (tab) { syncTab(); X.ti = +tab.dataset.tab; X.cwd = X.tabs[X.ti].cwd; X.sel = new Set(); X.search = ''; X.navd = true; X.render(); return; }
      const nr = e.target.closest('[data-nav]');
      if (nr) { const tgt = navT[+nr.dataset.nav]; if (tgt && tgt.go) { X.closed.delete(tgt.tk || ''); go(tgt.go); } else if (tgt && tgt.msg) toast(tgt.msg); X.editAddr = false; X.render(); return; }
      if (X.editAddr && win() && !e.target.closest('.w-addr-in')) { X.editAddr = false; }
      const it = e.target.closest('[data-k]');
      if (it && X.search && e.detail >= 2) { const r = searchResults(X.search)[+it.dataset.i]; if (r) openItem(r.n, r.parts); X.render(); return; }
      if (it && !X.search) {
        const k = it.dataset.k;
        if (e.detail >= 2 && !e.ctrlKey && !e.metaKey) { const n = listing()[+it.dataset.i]; if (n) openItem(n, n.drive ? [n.name] : null); X.render(); return; }
        if (e.ctrlKey || e.metaKey) { if (X.sel.has(k)) X.sel.delete(k); else X.sel.add(k); } else X.sel = new Set([k]);
        X.render(); return;
      }
      if (e.target.closest('[data-bg]') && !it) { X.sel = new Set(); X.render(); }
    });
    host.addEventListener('contextmenu', e => {
      if (e.target.closest('input')) return;
      const main = e.target.closest('.xp-main'); if (!main) return;
      e.preventDefault(); user();
      const it = e.target.closest('[data-k]'), hb = host.getBoundingClientRect();
      if (it && !X.search) { if (!X.sel.has(it.dataset.k)) X.sel = new Set([it.dataset.k]); X.menu = { type: 'ctx-item', x: e.clientX - hb.left, y: e.clientY - hb.top }; }
      else { X.sel = new Set(); X.menu = { type: 'ctx-bg', x: e.clientX - hb.left, y: e.clientY - hb.top }; }
      X.render();
    });
    host.addEventListener('input', e => {
      if (e.target.matches('.w-search-in')) { X.search = e.target.value; X.sel = new Set(); X.focusSel = e.target.classList.contains('n-in') ? '.n-in' : '.w-search-in'; X.render(); }
    });
    host.addEventListener('focusout', e => {
      if (e.target.matches('.ren') && X.renaming) { const v = e.target.value; setTimeout(() => { if (X.renaming) { commitRename(v); X.render(); } }, 0); }
      if (e.target.matches('.w-addr-in')) setTimeout(() => { if (X.editAddr && !host.contains(document.activeElement)) { X.editAddr = false; X.render(); } }, 0);
    });
    host.addEventListener('keydown', e => {
      const tgt = e.target;
      if (tgt.matches('input')) user();
      if (tgt.matches('.ren')) {
        if (e.key === 'Enter') { e.preventDefault(); commitRename(tgt.value); X.render(); }
        else if (e.key === 'Escape') { X.renaming = null; X.render(); }
        e.stopPropagation(); return;
      }
      if (tgt.matches('.w-addr-in')) {
        if (e.key === 'Enter') {
          e.preventDefault();
          const v = tgt.value.trim();
          if (/^este equipo$/i.test(v)) { go([]); X.editAddr = false; }
          else { const p = resolve(v, []); const n = p && (p.length ? get(p) : X.root); if (n && n.dir) { go(p); X.editAddr = false; } else if (n) { openItem(n, p); X.editAddr = false; } else X.dialog = { t: 'Explorador de archivos', b: 'Windows no encuentra «' + v + '». Compruebe la ortografía e inténtelo de nuevo.' }; }
          X.render();
        } else if (e.key === 'Escape') { X.editAddr = false; X.render(); }
        e.stopPropagation(); return;
      }
      if (tgt.matches('.w-search-in')) { if (e.key === 'Escape') { X.search = ''; X.editAddr = false; X.render(); host.focus(); } return; }
      const ctrl = e.ctrlKey || e.metaKey;
      const k = e.key;
      let handled = true;
      if (X.dialog && (k === 'Enter' || k === 'Escape')) X.dialog = null;
      else if (k === 'Escape') { X.menu = null; X.sel = new Set(); }
      else if (e.altKey && k === 'ArrowLeft' || (k === 'Backspace' && win())) back();
      else if (e.altKey && k === 'ArrowRight') fwd();
      else if (e.altKey && k === 'ArrowUp') up();
      else if (e.altKey && k === 'Enter') doAct('props', e);
      else if (e.altKey && (k === 'd' || k === 'D')) { X.editAddr = win(); X.focusSel = '.w-addr-in'; }
      else if (ctrl && (k === 'e' || k === 'E' || k === 'f' || k === 'F')) { if (!win()) X.editAddr = true; X.focusSel = win() ? '.w-search-in' : '.n-in'; }
      else if (ctrl && e.shiftKey && (k === 'N' || k === 'n')) newItem(true);
      else if (ctrl && (k === 'a' || k === 'A')) doAct('all', e);
      else if (ctrl && (k === 'c' || k === 'C')) copySel('copy');
      else if (ctrl && (k === 'x' || k === 'X')) copySel('cut');
      else if (ctrl && (k === 'v' || k === 'V')) paste();
      else if (ctrl && (k === 'h' || k === 'H') && !win()) X.showHidden = !X.showHidden;
      else if (ctrl && (k === 't' || k === 'T')) doAct('newtab', e);
      else if (ctrl && (k === 'w' || k === 'W')) doAct('closetab:' + X.ti, e);
      else if (k === 'F2') { if (X.sel.size === 1) X.renaming = [...X.sel][0]; }
      else if (k === 'Delete') delSel();
      else if (k === 'F5') X.navd = true;
      else if (k === 'Enter') { const ns = selNodes(); if (ns[0]) openItem(ns[0], ns[0].drive ? [ns[0].name] : null); else if (!X.cwd.length && X.sel.size) { const d = [...X.sel][0]; go([d.toUpperCase()]); } }
      else if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(k)) {
        const list = itemsInView(); if (!list.length) return;
        const cols = X.view === 'icons' ? Math.max(1, Math.floor((host.querySelector('.xp-grid')?.clientWidth || 300) / 92)) : 1;
        let i = list.findIndex(n => X.sel.has(K(n.name)));
        const step = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: X.view === 'icons' ? 1 : 0, ArrowLeft: X.view === 'icons' ? -1 : 0 }[k];
        i = k === 'Home' ? 0 : k === 'End' ? list.length - 1 : i < 0 ? 0 : Math.min(list.length - 1, Math.max(0, i + step));
        X.sel = new Set([K(list[i].name)]);
      } else handled = false;
      if (handled) { e.preventDefault(); user(); X.render(); }
    });
  }
  /* Consultas para los simuladores */
  X.list = path => { const n = get(resolve(path, [])); return n && n.dir ? [...n.kids.values()].map(c => c.name) : null; };
  X.exists = path => !!get(resolve(path, []));
  X.goPath = path => { const p = resolve(path, []); if (p && get(p)) { go(p); X.render(); } };
  X.where = () => loc(X.cwd);
  /* ---- Narración: qué ha cambiado en el explorador ---- */
  X.snap = function (keep) {
    const m = new Map();
    const walk = (parts, n) => n.kids.forEach(c => { const p = [...parts, c.name]; m.set(key(p), { n: c, parts: p, dir: c.dir, t: c.t ? c.t.getTime() : 0 }); if (c.dir) walk(p, c); });
    walk([], X.root);
    if (!keep) { X.notes = []; X.ignNew = false; m.forEach(e => { e.n.optNew = false; }); }
    return { m, cwd: (X.termCwd || X.cwd).slice() };
  };
  X.diff = function (s0) {
    const s1 = X.snap(true), out = [];
    const where = parts => '«' + titleOf(parts.slice(0, -1)) + '»';
    const what = e => (e.dir ? 'la carpeta' : 'el archivo') + (e.n.name.startsWith('.') ? (e.dir ? ' oculta' : ' oculto') : '') + ' «' + shown(e.n.name, e.parts) + '»';
    const added = [...s1.m].filter(([k]) => !s0.m.has(k)).map(([, e]) => e);
    const gone = [...s0.m].filter(([k]) => !s1.m.has(k)).map(([, e]) => e);
    const top = (list, all) => list.filter(e => !all.some(o => o !== e && key(e.parts).startsWith(key(o.parts) + '/')));
    let A = top(added, added), G = top(gone, gone);
    const inside = (e, list) => list.filter(o => key(o.parts).startsWith(key(e.parts) + '/')).length;
    /* renombrados y movidos (mismo objeto) */
    for (const g of [...G]) {
      const a = A.find(x => x.n === g.n);
      if (!a) continue;
      A = A.filter(x => x !== a); G = G.filter(x => x !== g);
      if (key(a.parts.slice(0, -1)) === key(g.parts.slice(0, -1))) out.push('✎ ' + what(g).replace(/^./, c => c.toUpperCase()) + ' pasa a llamarse «' + a.n.name + '».');
      else out.push('➜ ' + what(a).replace(/^./, c => c.toUpperCase()) + ' se mueve de ' + where(g.parts) + ' a ' + where(a.parts) + '.');
    }
    /* renombrado con el mismo tipo en la misma carpeta */
    if (A.length === 1 && G.length === 1 && A[0].dir === G[0].dir && key(A[0].parts.slice(0, -1)) === key(G[0].parts.slice(0, -1))) { out.push('✎ ' + what(G[0]).replace(/^./, c => c.toUpperCase()) + ' pasa a llamarse «' + A[0].n.name + '».'); A = []; G = []; }
    const byName = new Set([...s0.m.values()].map(e => K(e.n.name) + (e.dir ? '/' : '')));
    const addTxt = e => { const c = e.dir ? inside(e, added) : 0; const copy = byName.has(K(e.n.name) + (e.dir ? '/' : '')) && !gone.some(g => K(g.n.name) === K(e.n.name)); return '＋ Aparece ' + (copy ? 'una copia de ' : '') + what(e) + ' en ' + where(e.parts) + (c ? ', con ' + c + (c === 1 ? ' elemento' : ' elementos') + ' dentro' : '') + '.'; };
    if (A.length > 4) { const par = A[0].parts.slice(0, -1); const same = A.every(e => key(e.parts.slice(0, -1)) === key(par)); out.push('＋ Aparecen ' + A.length + ' elementos nuevos' + (same ? ' en «' + titleOf(par) + '»' : '') + ': ' + A.slice(0, 6).map(e => e.n.name).join(', ') + (A.length > 6 ? '…' : '') + '.'); }
    else A.forEach(e => out.push(addTxt(e)));
    G.forEach(e => { const c = e.dir ? inside(e, gone) : 0; out.push('－ Desaparece ' + what(e) + ' de ' + where(e.parts) + (c ? ' (y los ' + c + ' elementos que contenía)' : '') + '.'); });
    const mods = [...s1.m].filter(([k, e]) => s0.m.has(k) && !e.dir && !e.n.optNew && s0.m.get(k).t !== e.t).map(([, e]) => e);
    if (mods.length > 3) out.push('↻ Se actualizan ' + mods.length + ' archivos: ' + mods.slice(0, 4).map(e => e.n.name).join(', ') + '….');
    else mods.forEach(e => out.push('↻ Se actualiza el archivo «' + e.n.name + '» (cambia su fecha de modificación).'));
    if (X.ignNew) { const cur = get(X.termCwd || X.cwd); const ig = cur ? [...cur.kids.values()].filter(n => ignored([...(X.termCwd || X.cwd), n.name])).map(n => n.name) : []; out.push('👻 Git ignorará ' + (ig.length ? ig.join(', ') : 'lo que indican las reglas') + ': en el explorador se ven atenuados con la etiqueta «ignorado».'); }
    X.notes.forEach(n => out.push(n));
    const c1 = X.termCwd || X.cwd;
    if (key(c1) !== key(s0.cwd)) {
      const up = key(s0.cwd).startsWith(key(c1) + '/');
      out.push('📂 ' + (up ? 'Sube a «' : 'Se abre «') + titleOf(c1) + '»' + (up ? ', la carpeta de arriba.' : '.'));
    }
    return out;
  };
  /* Al reanudar, el explorador vuelve a la carpeta de la terminal */
  X.follow = function () {
    X.menu = null; X.dialog = null; X.renaming = null; X.editAddr = false; X.search = '';
    if (X.state !== 'max') X.state = 'normal';
    if (X.termCwd && get(X.termCwd)) go(X.termCwd);
    X.render();
  };
  X.busy = () => !!(X.renaming || X.menu || X.dialog || X.editAddr || (host && host.contains(document.activeElement) && document.activeElement.matches('input')));
  X.setPause = function (info) {
    X.pauseInfo = info;
    if (!host || X.state === 'closed') return;
    const b = host.querySelector('.xp-pause');
    if (!info) { if (b) b.remove(); return; }
    if (b) b.outerHTML = pauseHtml(); else host.insertAdjacentHTML('beforeend', pauseHtml());
  };
  /* Reproduce comandos sin animación (lecciones anteriores) */
  X.silent = function (fn) { const a = X.animate; X.animate = false; try { fn(); } finally { X.animate = a; } };
  X.gone = new Set();
  return X;
};
