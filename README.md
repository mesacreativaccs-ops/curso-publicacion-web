# Curso de publicación web con IA · Mesa Creativa

Material del **Curso de publicación de páginas web con IA** de Mesa Creativa. Es una página animada con **18 módulos progresivos**: empieza por la idea y el prompt de la web (estructura, colores con la regla 40-40-20, textos mínimos y fotografías) y sigue con comandos reales en **PowerShell, CMD y Linux**, Canva, Visual Studio Code, Git, Claude Code, WampServer, FileZilla, InfinityFree, WordPress, Cloudflare, seguridad web y Lighthouse.

| Módulo | Tema | Nivel |
|---|---|---|
| 1 | El prompt de tu web: idea, estructura, color, fotos y SEO | Básico |
| 2 | Canva: construir una página web desde cero con plantillas | Básico |
| 3 | Comandos básicos de terminal | Básico |
| 4 | Comandos intermedios | Intermedio |
| 5 | Prácticas de CMD y Bash: preparar una entrega | Intermedio |
| 6 | Visual Studio Code: tu editor de código | Básico |
| 7 | Git y GitHub a fondo | Intermedio |
| 8 | El archivo .gitignore | Intermedio |
| 9 | Releases con .gitignore | Avanzado |
| 10 | Claude Code a fondo | Avanzado |
| 11 | Conectores, skills y seguridad con Claude Code | Avanzado |
| 12 | WampServer: tu servidor web local | Intermedio |
| 13 | Permisos en Linux: usuarios, grupos y accesos (JSLinux) | Avanzado |
| 14 | FileZilla: publicar por FTP, FTPS y SFTP | Intermedio |
| 15 | InfinityFree, WordPress y Cloudflare: publicar gratis | Intermedio |
| 16 | Seguridad web: protege tu página, tus claves y tus datos | Avanzado |
| 17 | Lighthouse a fondo | Avanzado |
| 18 | Proyecto final: de carpeta vacía a web publicada | Proyecto |

**Ruta por bloques:** Idea y diseño (1-2) · Terminal y editor (3-6) · Control de versiones (7-9) · Claude Code (10-11) · Servidor y publicación (12-15) · Seguridad (16) · Calidad y rendimiento (17) · Proyecto final (18). Etiquetas: SEO, Canva, VS Code, Supabase, WordPress, HTTPS, RLS y Turnstile.

**Novedades de esta versión:** módulo de **Canva** (simulador del editor de sitios web y tres ejemplos de páginas sección a sección), módulo de **Visual Studio Code** (simulador con Emmet, Live Server, paleta de comandos, terminal integrada y Git), módulo de **Seguridad web** (XSS, cabeceras, claves de Supabase, RLS, alertas gratuitas de GitHub con Dependabot, escaneo de secretos y CodeQL, Cloudflare y Turnstile) y un nuevo apartado de Cloudflare Workers/Pages para publicar. El pie de página incluye un agradecimiento a las personas desarrolladoras y al Ministerio de Educación, Formación Profesional y Deportes.

**Laboratorios animados** (botones Anterior/Reproducir/Siguiente/Reiniciar) en la mayoría de los módulos, **simuladores de programas** (Canva, Visual Studio Code, WampServer, FileZilla e InfinityFree) en doble pantalla con demostración automática, y **simuladores de terminal** (PowerShell, CMD y Bash, con sistema de archivos propio y validación de cada ejercicio) en los módulos 3, 4 y 5. Los comandos se escriben sin tildes ni eñes. El progreso guardado de versiones anteriores se migra solo a la nueva numeración.

Cada módulo tiene un laboratorio animado en doble pantalla (la terminal a la izquierda y el Explorador de archivos a la derecha, que crea, mueve y borra carpetas al mismo tiempo que se escriben los comandos), explicaciones para sacarle provecho a cada herramienta y un cuestionario. El proyecto final recorre nueve pasos:

1. Preparar herramientas (Git, GitHub CLI, Node.js)
2. Crear la estructura de carpetas
3. Ver el árbol con `tree /f` o `tree -a`
4. Diseñar con Claude Code
5. Guardar en GitHub (commits, ramas y pull requests)
6. Seguridad y RLS en Supabase
7. Publicar con GitHub Pages
8. Optimizar con Lighthouse y revisar enlaces
9. Corregir un vínculo roto y republicar

También incluye una **doble pantalla** con 8 casos de vínculos rotos (código con error frente a código corregido), una chuleta de comandos y un quiz.

## Estructura

```
curso-publicacion-web/
├── .github/
│   ├── workflows/seguridad.yml    Comprobación de seguridad en cada subida
│   ├── workflows/codeql.yml       Análisis de código gratuito de GitHub (CodeQL)
│   ├── scripts/seguridad.sh       Las reglas de seguridad (también se ejecuta en local)
│   └── dependabot.yml             Avisos de acciones desactualizadas
├── .well-known/security.txt       Cómo avisar de un fallo de seguridad
├── .vscode/extensions.json        Extensiones recomendadas de VS Code (Live Server y Prettier)
├── assets/
│   ├── css/styles.css             Estilos
│   ├── img/                       Logo y favicon (SVG, PNG y ICO) de Mesa Creativa
│   └── js/
│       ├── explorer.js            Explorador de archivos que reacciona a los comandos
│       ├── modules.js             Contenido de los módulos 1 a 17
│       ├── data.js                Proyecto final: pasos, casos, chuleta y quiz
│       └── main.js                Animaciones, navegación e interacción
├── filezilla/index.html           Lección de FileZilla con dirección propia (generada, no se edita a mano)
├── guia/                          Guía de uso del curso en Word y PDF (no se publica)
├── tools/build-paginas.mjs        Genera las lecciones con página propia a partir de index.html
├── tools/build-usb.mjs            Genera la edición sin conexión para la USB
├── 404.html                       Página de error propia
├── _headers                       Cabeceras de seguridad para Cloudflare
├── _config.yml                    Ajustes de GitHub Pages (publica .well-known)
├── wrangler.jsonc                 Ajustes del espejo en Cloudflare Workers
├── .assetsignore                  Lo que Cloudflare no publica (.github, guia, tools…)
├── .gitignore                     Lo que Git no guarda (.env, claves, node_modules…)
├── google81d1f6811f514d90.html    Verificación de Google Search Console (no borrar)
├── curso-publicacion-web-mesa-creativa.html  Edición sin conexión en un solo archivo, para la USB
├── SECURITY.md                    Política de seguridad
├── favicon.ico                    Icono para navegadores que lo piden en la raíz
├── robots.txt                     Qué puede visitar Google
├── sitemap.xml                    Mapa de páginas para Google
├── index.html
└── README.md
```

Para cambiar textos, comandos o preguntas, edita `assets/js/modules.js` (módulos 1 a 17; el orden del archivo decide su número) o `assets/js/data.js` (proyecto final).

## Lecciones con página propia

El curso es una sola página: cada módulo se abre con `#modulo-N` y lo pinta el JavaScript. Para que una lección se pueda abrir, guardar y encontrar en Google directamente, tiene además su propia dirección. De momento, solo FileZilla:

- Página propia: https://mesacreativaccs-ops.github.io/curso-publicacion-web/filezilla/
- Enlace de siempre (sigue funcionando): https://mesacreativaccs-ops.github.io/curso-publicacion-web/#modulo-14

`filezilla/index.html` lleva título, descripción y canónica propios, un enlace de vuelta al índice y la lección escrita en HTML, que se lee aunque JavaScript esté desactivado. Con JavaScript se convierte en la lección interactiva, con el simulador y el cuestionario. Usa los mismos estilos y scripts del curso (`../assets/`) y comparte el progreso guardado.

No se edita a mano: se genera desde `index.html` y `assets/js/modules.js`.

1. Cambia el módulo en `assets/js/modules.js` (o la cabecera y el pie en `index.html`).
2. Ejecuta `node tools/build-paginas.mjs`.
3. Sube `filezilla/index.html` junto con lo que cambiaste.

Para dar página propia a otra lección, añade su nombre fijo (el `id` que tiene en `modules.js`, por ejemplo `wampserver`) a `PAGINAS` en `tools/build-paginas.mjs` y a `PAGES` en `assets/js/main.js`, genera la página y añádela a `sitemap.xml`. Si llegan a ser muchas, el siguiente paso sería una plantilla con Astro.

La edición sin conexión lleva la lección de FileZilla dentro, en `#modulo-14`.

## Edición sin conexión para la USB

`curso-publicacion-web-mesa-creativa.html` es el curso entero en un solo archivo: estilos, scripts e imágenes van dentro, y la CSP lleva la huella SHA-256 de cada script. No se edita a mano. Después de cambiar el curso:

```bash
node tools/build-paginas.mjs
node tools/build-usb.mjs
```

Ábrelo con doble clic para comprobarlo. Sin internet funciona igual, pero con las tipografías del sistema.

## Abrirla en Visual Studio Code

Archivo > Abrir carpeta > `curso-publicacion-web`. Si lo descargaste como ZIP desde GitHub (**Code > Download ZIP**), descomprímelo primero: la carpeta se llama `curso-publicacion-web-main`.

VS Code lee `.vscode/extensions.json` y te ofrece instalar las extensiones recomendadas: Live Server (`ritwickdey.LiveServer`) y Prettier (`esbenp.prettier-vscode`). Comprueba en el Marketplace que el autor es el correcto antes de aceptarlas. Después, con clic derecho en `index.html`, elige **Open with Live Server**.

También funciona con doble clic en `index.html`, sin servidor ni internet.

## Verla en local con Node

Necesitas Node.js. Escribe la versión de `serve` en vez de dejar que npx elija la última:

```bash
npx serve@14.2.8 .
```

La primera vez npx te pregunta si quieres descargar `serve@14.2.8`: contesta `y`. No añadas `-y`, que se salta esa pregunta. La versión 14.2.8 es la que figuraba en el registro oficial de npm (https://www.npmjs.com/package/serve) el 10 de diciembre de 2026; si quieres otra, compruébala allí antes. Abre http://localhost:3000.

## Publicarla en GitHub Pages

1. Sube la carpeta a un repositorio de GitHub (por la web: **Add file > Upload files**, o con `git push`).
2. En el repositorio, ve a **Settings > Pages** y en **Source** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Cada subida a `main` publica la web sola («pages build and deployment»). Sigue el progreso en la pestaña **Actions**.
4. Las carpetas y archivos que empiezan por punto (`.github`, `.well-known`, `.gitignore`) no se suben al arrastrar por la web: créalos con **Add file > Create new file**, escribiendo la ruta completa desde la raíz.

La web quedará en `https://mesacreativaccs-ops.github.io/NOMBRE-DEL-REPO/`. Todas las rutas son relativas, así que funciona también en un subdirectorio o con dominio propio.

## Cómo se publica

- **Qué dispara la publicación:** cada cambio que llega a la rama `main`. GitHub Pages la publica con «pages build and deployment» y Cloudflare Workers despliega el espejo desde la misma rama.
- **Qué se comprueba:** en cada pull request y en cada subida a `main` se ejecutan la comprobación de seguridad (`seguridad.yml`) y CodeQL (`codeql.yml`). Son avisos: hoy la regla `proteger-main` impide borrar `main` y reescribir su historial, pero no exige que pasen antes de fusionar. Revisa tú los cambios antes de pulsar **Merge**.
- **Cómo trabajar:** crea una rama para cada mejora, abre un pull request, mira que las comprobaciones salgan en verde, prueba la web en local y fusiona. Cuando la edición esté estable, crea una Release con su número.

## SEO y metadatos

`index.html` incluye title, meta description, Open Graph, Twitter Card, canonical y datos estructurados (JSON-LD de tipo Course). Junto a él están `robots.txt` y `sitemap.xml`.

**URL publicada:** https://mesacreativaccs-ops.github.io/curso-publicacion-web/ (ya configurada en canonical, og, robots.txt y sitemap.xml).

## Agradecimientos especiales

- Profesor: Ricardo Santiago Tome
- Institutos de formación: [FOCYL](https://www.focyl.com/) y [TRAINING CONSULTING](https://training-consulting.es/)
- Ministerio de Educación, Formación Profesional y Deportes: [educacionfpydeportes.gob.es](https://www.educacionfpydeportes.gob.es/), por la oportunidad de formación y la inclusión
- Las desarrolladoras y los desarrolladores de todo el mundo: su experiencia corrige las malas prácticas que a veces comete la IA y sigue siendo un eslabón imprescindible de la cadena


## Seguridad de esta web

- **CSP** en una etiqueta meta (`index.html` y `404.html`): solo scripts propios, sin `eval` ni código en línea, sin objetos ni formularios, y sin conexiones a servidores. El HTML único para el USB lleva la CSP con la huella SHA-256 de cada script.
- **Cabeceras para Cloudflare** en `_headers` (HSTS, `frame-ancestors`, Permissions-Policy, COOP/CORP). GitHub Pages no las lee.
- **Comprobación automática** en `.github/scripts/seguridad.sh` (se ejecuta con `bash .github/scripts/seguridad.sh`) y en el workflow `seguridad.yml`: si una subida rompe las reglas, la ejecución sale en rojo en la pestaña Actions.
- **CodeQL** (`codeql.yml`) y **Dependabot** (`dependabot.yml`) para avisos gratuitos. `SECURITY.md` y `.well-known/security.txt` explican cómo avisar de un fallo.
- **Ajustes de GitHub** que se hacen en la web: Secret scanning + Push protection, Dependabot alerts, Private vulnerability reporting, Enforce HTTPS en Pages, verificación en dos pasos y protección de la rama `main`.

## Contacto

- Web: https://mesacreativaccs.com
- Email: hola@mesacreativaccs.com
- WhatsApp: +34 668 58 02 49
- Instagram: [@mesacreativaccs](https://www.instagram.com/mesacreativaccs/)

Los usuarios, rutas y salidas de terminal que aparecen en la página son de ejemplo; los comandos son reales.

Versión espejo en Cloudflare: https://curso-publicacion-web.mesacreativaccs.workers.dev/
