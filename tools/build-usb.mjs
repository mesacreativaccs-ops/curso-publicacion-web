// Genera la edicion sin conexion (un solo archivo HTML para la USB) a partir de index.html y assets/.
// Uso: node tools/build-usb.mjs
// - Mete dentro los estilos, los scripts y las imagenes (data:).
// - Calcula la huella SHA-256 de cada script y de cada estilo para la CSP: sin 'self', solo lo que va dentro.
// - Las fuentes de Google se siguen pidiendo a internet; sin conexion se usan las del sistema.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = 'curso-publicacion-web-mesa-creativa.html';
const read = f => readFileSync(join(ROOT, f), 'utf8');
const sha = s => "'sha256-" + createHash('sha256').update(s, 'utf8').digest('base64') + "'";
const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const dataUri = f => 'data:' + MIME[extname(f)] + ';base64,' + readFileSync(join(ROOT, f)).toString('base64');

let html = read('index.html');
const scriptHashes = [], styleHashes = [];

// Estilos
html = html.replace(/<link rel="stylesheet" href="assets\/css\/styles\.css">/, () => {
  const css = '\n' + read('assets/css/styles.css') + '\n';
  styleHashes.push(sha(css));
  return '<style>' + css + '</style>';
});
// Imagenes e iconos propios (src y href que empiezan por assets/img/)
html = html.replace(/(src|href)="(assets\/img\/[^"]+)"/g, (m, a, f) => a + '="' + dataUri(f) + '"');
// Antes de meter los scripts (que hablan de rutas en sus lecciones), no debe quedar ninguna ruta propia
if (/(src|href)="assets\/(?!js\/)/.test(html)) throw new Error('Queda alguna ruta a assets/ sin meter dentro');
// Scripts: dentro de una cadena, </script cerraria la etiqueta; se parte como </scr${'ipt'} (todas estan en plantillas `...`)
html = html.replace(/<script src="(assets\/js\/[^"]+)" defer><\/script>/g, (m, f) => {
  const js = '\n' + read(f).replace(/<\/script/gi, "</scr${'ipt'}") + '\n';
  scriptHashes.push(sha(js));
  return '<script>' + js + '</script>';
});

// CSP: se cambia script-src 'self' por las huellas y se quita 'self' de style-src
html = html.replace(/script-src 'self';/, 'script-src ' + scriptHashes.join(' ') + ';')
           .replace(/style-src 'self' /, 'style-src ' + styleHashes.join(' ') + ' ');
if (!html.includes(scriptHashes[0])) throw new Error('No se pudo escribir la CSP');

writeFileSync(join(ROOT, OUT), html);
console.log(OUT + ' generado: ' + scriptHashes.length + ' scripts, ' + Math.round(html.length / 1024) + ' KB');
