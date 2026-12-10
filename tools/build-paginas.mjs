// Genera las lecciones con página propia (p. ej. filezilla/index.html) a partir de index.html.
//
// Por qué: el curso es una sola página y cada módulo se abre con #modulo-N. El servidor
// entrega siempre index.html y es el JavaScript el que pinta el módulo. Una lección con
// dirección propia (/filezilla/) se puede abrir, guardar y encontrar en Google directamente.
//
// Qué hace, para cada lección de PAGINAS:
//   - copia index.html y le pone título, descripción y canónica propios;
//   - corrige las rutas (assets/ -> ../assets/) y los enlaces del menú (#x -> ../#x);
//   - escribe el contenido de la lección en HTML (se lee aunque JavaScript esté desactivado);
//   - main.js, al ver data-solo, lo sustituye por la lección interactiva con su simulador.
//
// Uso, desde la carpeta del curso:  node tools/build-paginas.mjs
// Ejecútalo después de cambiar index.html o el módulo en assets/js/modules.js.

import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mesacreativaccs-ops.github.io/curso-publicacion-web/';
const PAGINAS = ['filezilla']; // nombre fijo del módulo (slug) = carpeta de la página

// 1. Datos del curso, tal como los ve el navegador
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['data.js', 'modules.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js', f), 'utf8'), ctx, { filename: f });
const CURSO = ctx.CURSO;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function sub1(text, from, to) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error('Se esperaba una vez y aparece ' + n + ' veces: ' + from.slice(0, 80));
  return text.replace(from, to);
}

// 2. La lección en HTML sencillo (lo que ve quien no ejecuta JavaScript)
function bloque(b) {
  const t = b.title ? '<h3>' + esc(b.title) + '</h3>' : '';
  switch (b.type) {
    case 'note': return '<div class="card">' + t + '<p>' + esc(b.text) + '</p>' + (b.href ? '<p><a href="' + esc(b.href) + '">' + esc(b.label || b.href) + '</a></p>' : '') + '</div>';
    case 'table': return '<div class="card">' + t + '<div class="tablew"><table><thead><tr>' + b.head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      b.rows.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></div>';
    case 'code': return '<div class="card">' + t + (b.note ? '<p>' + esc(b.note) + '</p>' : '') + '<pre><code>' + esc(b.code) + '</code></pre></div>';
    case 'tips': return '<div class="card">' + t + '<ul>' + b.items.map(i => '<li>' + (Array.isArray(i) ? '<strong>' + esc(i[0]) + '</strong>: ' + esc(i[1]) : esc(i)) + '</li>').join('') + '</ul></div>';
    case 'ftpsec': return '<div class="card">' + t + '<div class="tablew"><table><thead><tr><th>Protocolo</th><th>Puerto</th><th>¿Cifra los datos?</th><th>Cuándo usarlo</th></tr></thead><tbody>' +
      b.protos.map(p => '<tr><td>' + esc(p.n) + '</td><td>' + esc(p.port) + '</td><td>' + esc(p.enc) + '</td><td>' + esc(p.use) + '</td></tr>').join('') + '</tbody></table></div></div>';
    default: return b.title ? '<div class="card">' + t + (b.text ? '<p>' + esc(b.text) + '</p>' : '') + '</div>' : '';
  }
}

function estatica(m) {
  return '<div class="solo-static">' +
    '<section class="band top hero-b"><div class="wrap">' +
    '<p class="solo-back"><a href="../#ruta">← Índice del curso</a></p>' +
    '<div class="mtop"><span class="chip-b">Módulo ' + m.n + ' de ' + CURSO.total + '</span><span class="chip-b">' + esc(m.level) + '</span><span class="chip-b">' + esc(m.time) + '</span></div>' +
    '<h1>' + esc(m.title) + '</h1><p class="lead">' + esc(m.goal) + '</p>' +
    '<p class="lead">' + esc(m.intro) + '</p>' +
    '<p class="solo-link"><a href="../#' + m.id + '">Ver esta lección dentro del curso</a></p>' +
    '</div></section>' +
    '<section class="band"><div class="wrap"><h2>Ejercicio paso a paso</h2>' +
    m.lessons.map((l, i) => '<div class="card"><h3>' + (i + 1) + '. ' + esc(l.t) + '</h3>' + (l.intro ? '<p>' + esc(l.intro) + '</p>' : '') +
      '<ol class="steps-s">' + (l.steps || []).map(s => '<li>' + esc(s.d) + (s.x ? '<span>' + esc(s.x) + '</span>' : '') + '</li>').join('') + '</ol>' +
      (l.end ? '<p><strong>Resultado:</strong> ' + esc(l.end) + '</p>' : '') + '</div>').join('') +
    '</div></section>' +
    '<section class="band alt"><div class="wrap blocks">' + m.blocks.map(bloque).join('') + '</div></section>' +
    '</div>';
}

// 3. Página completa a partir de index.html
const base = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const slug of PAGINAS) {
  const m = CURSO.modules.find(x => x.slug === slug);
  if (!m) throw new Error('No hay ningún módulo con el nombre ' + slug);
  const url = SITE + slug + '/';
  const titulo = m.title + ' · Curso de publicación web con IA';
  let h = base;

  h = h.replace(/<title>[^<]*<\/title>/, '<title>' + esc(titulo) + '</title>');
  h = h.replace(/(<meta name="description" content=")[^"]*/, '$1' + esc(m.goal));
  h = h.replace(/(<link rel="canonical" href=")[^"]*/, '$1' + url);
  h = h.replace(/(<link rel="alternate" hreflang="es" href=")[^"]*/, '$1' + url);
  h = h.replace(/(<meta property="og:url" content=")[^"]*/, '$1' + url);
  h = h.replace(/(<meta property="og:title" content=")[^"]*/, '$1' + esc(m.title + ' | Mesa Creativa'));
  h = h.replace(/(<meta name="twitter:title" content=")[^"]*/, '$1' + esc(m.title + ' | Mesa Creativa'));
  h = h.replace(/(<meta property="og:description" content=")[^"]*/, '$1' + esc(m.goal));
  h = h.replace(/(<meta name="twitter:description" content=")[^"]*/, '$1' + esc(m.goal));
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '<script type="application/ld+json">\n' + JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LearningResource', name: m.title, description: m.goal, inLanguage: 'es',
    educationalLevel: m.level, url,
    isPartOf: { '@type': 'Course', name: 'Curso de publicación de páginas web con IA', url: SITE },
    provider: { '@type': 'Organization', name: 'Mesa Creativa' }
  }, null, 2) + '\n</script>');

  // Rutas de archivos y enlaces del menú: la página vive una carpeta más abajo
  h = h.replace(/(href|src)="assets\//g, '$1="../assets/');
  h = h.replace(/href="#/g, 'href="../#');

  // Marca la página, oculta la portada y escribe la lección
  h = sub1(h, '<body>', '<body data-solo="' + slug + '">');
  h = sub1(h, '<div class="view" data-view="inicio">', '<div class="view" data-view="inicio" hidden>');
  h = sub1(h, '<div class="view" data-view="modulo" id="mod-view" hidden></div>', '<div class="view" data-view="modulo" id="mod-view">' + estatica(m) + '</div>');
  h = sub1(h, '<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Generado con tools/build-paginas.mjs a partir de index.html y assets/js/modules.js. No lo edites a mano. -->\n');

  fs.mkdirSync(path.join(ROOT, slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, slug, 'index.html'), h);
  console.log(slug + '/index.html generado (módulo ' + m.n + ': ' + m.title + ')');
}
