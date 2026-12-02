/* Contenido del curso: pasos de terminal (PowerShell, CMD, Linux), casos de vínculos rotos, chuleta y quiz.
   Sintaxis de los guiones: "@ruta" cambia la ruta del prompt, "$ " es un comando, el resto es salida.
   Las salidas son de ejemplo; los comandos son reales. */
window.CURSO = {};

CURSO.shells = {
  ps:  { name: 'PowerShell', title: 'Windows PowerShell', prompt: p => 'PS ' + p + '> ' },
  cmd: { name: 'CMD', title: 'Símbolo del sistema', prompt: p => p + '>' },
  sh:  { name: 'Linux', title: 'ana@pc: ~/Documentos/mi-web', prompt: p => 'ana@pc:' + p + '$ ' }
};

const W_TREE = String.raw`Listado de rutas de carpetas para el volumen Windows
C:.
│   .env.example
│   .gitignore
│   index.html
│   README.md
│
├───.github
│   └───workflows
├───assets
│   ├───css
│   │       styles.css
│   │
│   ├───img
│   │       logo.png
│   │
│   └───js
│           main.js
│
├───docs
├───pages
│       contacto.html
│       servicios.html
│
└───supabase
    └───migrations`;

const L_TREE = String.raw`.
├── .env.example
├── .github
│   └── workflows
├── .gitignore
├── README.md
├── assets
│   ├── css
│   │   └── styles.css
│   ├── img
│   │   └── logo.png
│   └── js
│       └── main.js
├── docs
├── index.html
├── pages
│   ├── contacto.html
│   └── servicios.html
└── supabase
    └── migrations

10 directories, 9 files`;

const YAML = String.raw`name: Publicar en GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: .
      - uses: actions/deploy-pages@v4`;

const SQL = String.raw`alter table public.perfiles enable row level security;
create policy "Ver solo mi perfil" on public.perfiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Editar solo mi perfil" on public.perfiles
  for update to authenticated using ((select auth.uid()) = id);`;

const WP = String.raw`C:\Users\ana\Documents\mi-web`;

CURSO.steps = [
{
  t: 'Preparar herramientas',
  d: 'Instala Git, GitHub CLI y Node.js, configura tu identidad y conecta la terminal con tu cuenta de GitHub.',
  learn: 'Un gestor de paquetes instala programas con un solo comando: winget en Windows, apt en Ubuntu o Debian.',
  diff: 'winget funciona igual en PowerShell y en CMD. En Linux se instala con sudo apt, que pide tu contraseña.',
  ex: 'Ejecuta git --version y node -v. Si ves los números de versión, ya puedes seguir.',
  ps: String.raw`@C:\Users\ana
$ winget install --id Git.Git -e
Encontrado Git [Git.Git]
Instalado correctamente
$ winget install --id GitHub.cli -e
Instalado correctamente
$ winget install --id OpenJS.NodeJS.LTS -e
Instalado correctamente
$ git config --global user.name "Ana Ruiz"
$ git config --global user.email "ana@ejemplo.com"
$ gh auth login --web
✓ Logged in as ana-dev`,
  cmd: String.raw`@C:\Users\ana
$ winget install --id Git.Git -e
Encontrado Git [Git.Git]
Instalado correctamente
$ winget install --id GitHub.cli -e
Instalado correctamente
$ winget install --id OpenJS.NodeJS.LTS -e
Instalado correctamente
$ git config --global user.name "Ana Ruiz"
$ git config --global user.email "ana@ejemplo.com"
$ gh auth login --web
✓ Logged in as ana-dev`,
  sh: String.raw`@~
$ sudo apt update && sudo apt install -y git gh nodejs npm tree
Leyendo lista de paquetes... Hecho
Configurando git ...
Configurando gh ...
Configurando nodejs ...
$ git config --global user.name "Ana Ruiz"
$ git config --global user.email "ana@ejemplo.com"
$ gh auth login --web
✓ Logged in as ana-dev`
},
{
  t: 'Crear la estructura',
  d: 'Una carpeta por tipo de recurso: assets para CSS, imágenes y JS, pages para las páginas internas, supabase para la base de datos y .github para publicar.',
  learn: 'Una estructura ordenada desde el primer día evita rutas rotas: cada archivo tiene un sitio fijo y predecible.',
  diff: 'Linux necesita mkdir -p para crear carpetas anidadas y usa / en las rutas. CMD crea archivos vacíos con type nul y un bucle for.',
  ex: 'Añade una carpeta assets\\fonts y un archivo pages\\nosotros.html con el comando de tu terminal.',
  ps: String.raw`@C:\Users\ana
$ cd $HOME\Documents
@C:\Users\ana\Documents
$ mkdir mi-web | Out-Null; cd mi-web
@C:\Users\ana\Documents\mi-web
$ mkdir assets\css, assets\img, assets\js, pages, docs, supabase\migrations, .github\workflows | Out-Null
$ ni index.html, pages\servicios.html, pages\contacto.html, assets\css\styles.css, assets\js\main.js, README.md, .env.example | Out-Null
$ "node_modules/", ".env", "dist/" | Set-Content .gitignore
$ Copy-Item $HOME\Desktop\logo.PNG assets\img\logo.png`,
  cmd: String.raw`@C:\Users\ana
$ cd %USERPROFILE%\Documents
@C:\Users\ana\Documents
$ mkdir mi-web && cd mi-web
@C:\Users\ana\Documents\mi-web
$ mkdir assets\css assets\img assets\js pages docs supabase\migrations .github\workflows
$ for %f in (index.html pages\servicios.html pages\contacto.html assets\css\styles.css assets\js\main.js README.md .env.example) do @type nul > %f
$ (echo node_modules/& echo .env& echo dist/) > .gitignore
$ copy %USERPROFILE%\Desktop\logo.PNG assets\img\logo.png
        1 archivo(s) copiado(s).`,
  sh: String.raw`@~
$ cd ~/Documentos
@~/Documentos
$ mkdir mi-web && cd mi-web
@~/Documentos/mi-web
$ mkdir -p assets/{css,img,js} pages docs supabase/migrations .github/workflows
$ touch index.html pages/{servicios,contacto}.html assets/css/styles.css assets/js/main.js README.md .env.example
$ printf "node_modules/\n.env\ndist/\n" > .gitignore
$ cp ~/Escritorio/logo.png assets/img/logo.png`
},
{
  t: 'Ver el árbol',
  d: 'Comprueba con tree que todas las carpetas y archivos se han creado donde tocaba, antes de escribir una sola línea de código.',
  learn: 'tree dibuja la estructura completa. Es la forma más rápida de detectar una carpeta mal escrita o un archivo fuera de sitio.',
  diff: 'En Windows, tree /f muestra también los archivos (sin /f solo verías carpetas). En Linux, tree -a incluye los archivos ocultos que empiezan por punto.',
  ex: 'Ejecuta tree /f (o tree -a) y compara el resultado con el explorador de la derecha. ¿Coinciden las 10 carpetas y los 9 archivos?',
  tree: true,
  ps: '@' + WP + '\n$ tree /f\n' + W_TREE + '\n$ (Get-ChildItem -Recurse -File).Count\n9',
  cmd: '@' + WP + '\n$ tree /f\n' + W_TREE + '\n$ dir /s /b /a-d | find /c /v ""\n9',
  sh: '@~/Documentos/mi-web\n$ tree -a\n' + L_TREE
},
{
  t: 'Diseñar con Claude Code',
  d: 'Claude Code trabaja dentro de la carpeta del proyecto: lee la estructura, escribe los archivos y respeta las rutas relativas que le pides.',
  learn: 'Un buen prompt nombra los archivos y las reglas: rutas relativas, HTML semántico y alt en cada imagen. La IA respeta la estructura que ya creaste.',
  diff: 'El comando claude es igual en las tres terminales. npx serve levanta un servidor local para ver la web en el navegador.',
  ex: 'Pide a Claude Code una sección de servicios en pages/servicios.html que enlace bien con ../index.html.',
  ps: '@' + WP + String.raw`
$ claude
✻ Claude Code
> Crea una landing responsive en index.html con assets/css/styles.css y assets/js/main.js. Rutas relativas, etiquetas HTML5 y alt en cada imagen.
● Write(index.html)
● Write(assets/css/styles.css)
● Write(assets/js/main.js)
● Write(pages/servicios.html)
✓ Hecho: 4 archivos escritos
$ npx serve .
Serving!  Local: http://localhost:3000`,
  cmd: '@' + WP + String.raw`
$ claude
✻ Claude Code
> Crea una landing responsive en index.html con assets/css/styles.css y assets/js/main.js. Rutas relativas, etiquetas HTML5 y alt en cada imagen.
● Write(index.html)
● Write(assets/css/styles.css)
● Write(assets/js/main.js)
● Write(pages/servicios.html)
✓ Hecho: 4 archivos escritos
$ npx serve .
Serving!  Local: http://localhost:3000`,
  sh: String.raw`@~/Documentos/mi-web
$ claude
✻ Claude Code
> Crea una landing responsive en index.html con assets/css/styles.css y assets/js/main.js. Rutas relativas, etiquetas HTML5 y alt en cada imagen.
● Write(index.html)
● Write(assets/css/styles.css)
● Write(assets/js/main.js)
● Write(pages/servicios.html)
✓ Hecho: 4 archivos escritos
$ npx serve .
Serving!  Local: http://localhost:3000`
},
{
  t: 'Guardar en GitHub',
  d: 'Primer commit, repositorio creado y subido con una sola orden. Después, cada cambio va en su rama y entra en main con un pull request.',
  learn: 'Un commit es una foto del proyecto. Las ramas permiten probar sin romper la versión publicada y el pull request es el punto de revisión.',
  diff: 'Los comandos de git y gh son idénticos en las tres terminales; solo cambia cómo se ve la ruta.',
  ex: 'Crea la rama feature/nosotros, haz un commit y abre un pull request con gh pr create --fill.',
  ps: '@' + WP + String.raw`
$ git init -b main
Initialized empty Git repository in C:/Users/ana/Documents/mi-web/.git/
$ git add .
$ git commit -m "feat: estructura inicial y landing"
[main (root-commit) 3f2a9c1] feat: estructura inicial y landing
 9 files changed, 214 insertions(+)
$ gh repo create mi-web --public --source=. --remote=origin --push
✓ Created repository ana-dev/mi-web on GitHub
✓ Pushed commits to https://github.com/ana-dev/mi-web.git
$ git switch -c feature/contacto
$ git commit -am "feat: formulario de contacto"
$ git push -u origin feature/contacto
$ gh pr create --fill
https://github.com/ana-dev/mi-web/pull/1
$ gh pr merge 1 --squash --delete-branch
✓ Squashed and merged pull request #1`,
  cmd: '@' + WP + String.raw`
$ git init -b main
Initialized empty Git repository in C:/Users/ana/Documents/mi-web/.git/
$ git add .
$ git commit -m "feat: estructura inicial y landing"
[main (root-commit) 3f2a9c1] feat: estructura inicial y landing
 9 files changed, 214 insertions(+)
$ gh repo create mi-web --public --source=. --remote=origin --push
✓ Created repository ana-dev/mi-web on GitHub
✓ Pushed commits to https://github.com/ana-dev/mi-web.git
$ git switch -c feature/contacto
$ git commit -am "feat: formulario de contacto"
$ git push -u origin feature/contacto
$ gh pr create --fill
https://github.com/ana-dev/mi-web/pull/1
$ gh pr merge 1 --squash --delete-branch
✓ Squashed and merged pull request #1`,
  sh: String.raw`@~/Documentos/mi-web
$ git init -b main
Initialized empty Git repository in /home/ana/Documentos/mi-web/.git/
$ git add .
$ git commit -m "feat: estructura inicial y landing"
[main (root-commit) 3f2a9c1] feat: estructura inicial y landing
 9 files changed, 214 insertions(+)
$ gh repo create mi-web --public --source=. --remote=origin --push
✓ Created repository ana-dev/mi-web on GitHub
✓ Pushed commits to https://github.com/ana-dev/mi-web.git
$ git switch -c feature/contacto
$ git commit -am "feat: formulario de contacto"
$ git push -u origin feature/contacto
$ gh pr create --fill
https://github.com/ana-dev/mi-web/pull/1
$ gh pr merge 1 --squash --delete-branch
✓ Squashed and merged pull request #1`
},
{
  t: 'Seguridad y RLS',
  d: 'Comprueba que .env nunca se sube, activa las alertas de Dependabot y guarda las políticas RLS como migración dentro del repositorio.',
  learn: 'RLS hace que cada usuario solo vea y edite sus filas. Sin políticas, nadie accede: es seguro por defecto. Lo practicaste en el módulo 16 (Seguridad web).',
  diff: 'Para ver un archivo: Get-Content en PowerShell, type en CMD y cat en Linux. Para encadenar: ; en PowerShell 5.1 y && en CMD y Linux.',
  ex: 'Escribe una política para que cada usuario solo pueda borrar sus propias filas (for delete).',
  ps: '@' + WP + String.raw`
$ git check-ignore .env
.env
$ gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
# Alertas de Dependabot activadas
$ npx supabase init
Finished supabase init.
$ npx supabase migration new rls_perfiles
Created new migration at supabase/migrations/20261129153000_rls_perfiles.sql
$ Get-Content supabase\migrations\20261129153000_rls_perfiles.sql
` + SQL + String.raw`
$ npx supabase db push
Finished supabase db push.
$ git add supabase; git commit -m "sec: activar RLS en perfiles"; git push`,
  cmd: '@' + WP + String.raw`
$ git check-ignore .env
.env
$ gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
# Alertas de Dependabot activadas
$ npx supabase init
Finished supabase init.
$ npx supabase migration new rls_perfiles
Created new migration at supabase/migrations/20261129153000_rls_perfiles.sql
$ type supabase\migrations\20261129153000_rls_perfiles.sql
` + SQL + String.raw`
$ npx supabase db push
Finished supabase db push.
$ git add supabase && git commit -m "sec: activar RLS en perfiles" && git push`,
  sh: String.raw`@~/Documentos/mi-web
$ git check-ignore .env
.env
$ gh api -X PUT "repos/{owner}/{repo}/vulnerability-alerts"
# Alertas de Dependabot activadas
$ npx supabase init
Finished supabase init.
$ npx supabase migration new rls_perfiles
Created new migration at supabase/migrations/20261129153000_rls_perfiles.sql
$ cat supabase/migrations/20261129153000_rls_perfiles.sql
` + SQL + String.raw`
$ npx supabase db push
Finished supabase db push.
$ git add supabase && git commit -m "sec: activar RLS en perfiles" && git push`
},
{
  t: 'Publicar con GitHub Pages',
  d: 'Un flujo de GitHub Actions publica la web en cada push a main. Activas Pages una vez y sigues el despliegue desde la terminal.',
  learn: 'Con despliegue continuo no subes archivos a mano: haces push y GitHub publica. Si algo falla, el flujo se detiene y la web anterior sigue en línea.',
  diff: 'Para abrir la web: start en Windows y xdg-open en Linux.',
  ex: 'Cambia un texto de index.html, haz commit y push, y sigue el despliegue con gh run watch.',
  ps: '@' + WP + String.raw`
$ claude -p "Crea .github/workflows/deploy.yml para publicar en GitHub Pages en cada push a main"
● Write(.github/workflows/deploy.yml)
$ Get-Content .github\workflows\deploy.yml
` + YAML + String.raw`
$ gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow
  "html_url": "https://ana-dev.github.io/mi-web/",
$ git add .github; git commit -m "ci: despliegue en GitHub Pages"; git push
$ gh run watch
✓ main Publicar en GitHub Pages
✓ deploy in 34s
$ start https://ana-dev.github.io/mi-web/`,
  cmd: '@' + WP + String.raw`
$ claude -p "Crea .github/workflows/deploy.yml para publicar en GitHub Pages en cada push a main"
● Write(.github/workflows/deploy.yml)
$ type .github\workflows\deploy.yml
` + YAML + String.raw`
$ gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow
  "html_url": "https://ana-dev.github.io/mi-web/",
$ git add .github && git commit -m "ci: despliegue en GitHub Pages" && git push
$ gh run watch
✓ main Publicar en GitHub Pages
✓ deploy in 34s
$ start https://ana-dev.github.io/mi-web/`,
  sh: String.raw`@~/Documentos/mi-web
$ claude -p "Crea .github/workflows/deploy.yml para publicar en GitHub Pages en cada push a main"
● Write(.github/workflows/deploy.yml)
$ cat .github/workflows/deploy.yml
` + YAML + String.raw`
$ gh api -X POST "repos/{owner}/{repo}/pages" -f build_type=workflow
  "html_url": "https://ana-dev.github.io/mi-web/",
$ git add .github && git commit -m "ci: despliegue en GitHub Pages" && git push
$ gh run watch
✓ main Publicar en GitHub Pages
✓ deploy in 34s
$ xdg-open https://ana-dev.github.io/mi-web/`
},
{
  t: 'Optimizar y revisar',
  d: 'Lighthouse mide Performance, Accessibility, Best Practices y SEO. linkinator recorre la web publicada y encuentra un vínculo roto.',
  learn: 'Medir en la web publicada, no solo en local: allí aparecen los errores de mayúsculas y rutas que Windows perdona.',
  diff: 'Las rutas de salida usan .\\docs en Windows y docs/ en Linux; npx funciona igual en las tres.',
  ex: 'Abre docs/lighthouse.html y apunta qué sugerencia de Performance te daría más puntos.',
  ps: '@' + WP + String.raw`
$ npx lighthouse https://ana-dev.github.io/mi-web/ --output html --output-path .\docs\lighthouse.html --view
# Performance 98  Accessibility 100  Best Practices 100  SEO 100
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
[404] https://ana-dev.github.io/mi-web/assets/img/Logo.png
# 24 enlaces comprobados, 1 roto`,
  cmd: '@' + WP + String.raw`
$ npx lighthouse https://ana-dev.github.io/mi-web/ --output html --output-path .\docs\lighthouse.html --view
# Performance 98  Accessibility 100  Best Practices 100  SEO 100
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
[404] https://ana-dev.github.io/mi-web/assets/img/Logo.png
# 24 enlaces comprobados, 1 roto`,
  sh: String.raw`@~/Documentos/mi-web
$ npx lighthouse https://ana-dev.github.io/mi-web/ --output html --output-path docs/lighthouse.html --view
# Performance 98  Accessibility 100  Best Practices 100  SEO 100
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
[404] https://ana-dev.github.io/mi-web/assets/img/Logo.png
# 24 enlaces comprobados, 1 roto`
},
{
  t: 'Corregir y republicar',
  d: 'Encuentra la línea con git grep, corrige la ruta desde la terminal, publica de nuevo y confirma que ya no queda ningún vínculo roto.',
  learn: 'El ciclo completo: detectar, localizar, corregir, publicar y volver a medir. Cada arreglo queda registrado en un commit.',
  diff: 'PowerShell reemplaza texto con -replace (guarda con -Encoding utf8 para no romper tildes). CMD llama a PowerShell para lo mismo. Linux usa sed -i.',
  ex: 'Busca con git grep todas las imágenes sin alt: git grep -n "<img" y revisa cada línea.',
  ps: '@' + WP + String.raw`
$ git grep -n "Logo.png"
index.html:14:    <img src="assets/img/Logo.png" alt="Logotipo de Mi Web" width="240" height="80">
$ (Get-Content index.html) -replace 'Logo\.png', 'logo.png' | Set-Content index.html -Encoding utf8
$ git diff --stat
 index.html | 2 +-
$ git commit -am "fix: corregir ruta del logo"; git push
$ gh run watch
✓ deploy in 31s
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
# 24 enlaces comprobados, 0 rotos`,
  cmd: '@' + WP + String.raw`
$ git grep -n "Logo.png"
index.html:14:    <img src="assets/img/Logo.png" alt="Logotipo de Mi Web" width="240" height="80">
$ powershell -NoProfile -Command "(Get-Content index.html) -replace 'Logo\.png', 'logo.png' | Set-Content index.html -Encoding utf8"
$ git diff --stat
 index.html | 2 +-
$ git commit -am "fix: corregir ruta del logo" && git push
$ gh run watch
✓ deploy in 31s
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
# 24 enlaces comprobados, 0 rotos`,
  sh: String.raw`@~/Documentos/mi-web
$ git grep -n "Logo.png"
index.html:14:    <img src="assets/img/Logo.png" alt="Logotipo de Mi Web" width="240" height="80">
$ sed -i 's/Logo\.png/logo.png/' index.html
$ git diff --stat
 index.html | 2 +-
$ git commit -am "fix: corregir ruta del logo" && git push
$ gh run watch
✓ deploy in 31s
$ npx linkinator https://ana-dev.github.io/mi-web/ --recurse
# 24 enlaces comprobados, 0 rotos`
}
];

/* Árbol del explorador: [nombre, nivel, esCarpeta, paso en que aparece, paso en que se modifica] */
CURSO.tree = [
  ['mi-web', 0, 1, 1], ['.git', 1, 1, 4], ['.github', 1, 1, 1], ['workflows', 2, 1, 1], ['deploy.yml', 3, 0, 6],
  ['assets', 1, 1, 1], ['css', 2, 1, 1], ['styles.css', 3, 0, 1, 3], ['img', 2, 1, 1], ['logo.png', 3, 0, 1], ['js', 2, 1, 1], ['main.js', 3, 0, 1, 3],
  ['docs', 1, 1, 1], ['lighthouse.html', 2, 0, 7], ['pages', 1, 1, 1], ['contacto.html', 2, 0, 1, 4], ['servicios.html', 2, 0, 1, 3],
  ['supabase', 1, 1, 1], ['config.toml', 2, 0, 5], ['migrations', 2, 1, 1], ['20261129153000_rls_perfiles.sql', 3, 0, 5],
  ['.env.example', 1, 0, 1], ['.gitignore', 1, 0, 1], ['index.html', 1, 0, 1, 8], ['README.md', 1, 0, 1]
];

CURSO.status = [
  ['Herramientas instaladas', 0], ['Estructura de carpetas', 1], ['Árbol comprobado con tree', 2], ['Landing creada con IA', 3],
  ['Repositorio en GitHub', 4], ['RLS activo y .env protegido', 5], ['Publicada en GitHub Pages', 6], ['Lighthouse y enlaces revisados', 7], ['Vínculo roto corregido', 8]
];

/* Casos de la doble pantalla */
CURSO.cases = [
{
  n: 'Ruta local de Windows', f: 'index.html', lang: 'html', preview: 'logo',
  bad: String.raw`<header class="cabecera">
  <img src="C:\Users\Ana\Desktop\logo.PNG">
  <a href="index.html">Inicio</a>
</header>`, bl: [1],
  good: String.raw`<header class="cabecera">
  <img src="assets/img/logo.png"
       alt="Logotipo de Mi Web"
       width="240" height="80">
  <a href="index.html">Inicio</a>
</header>`, gl: [1, 2, 3],
  ul: 'ana-dev.github.io/mi-web/', ur: 'ana-dev.github.io/mi-web/',
  cl: 'Failed to load resource: net::ERR_UNKNOWN_URL_SCHEME', cr: '200 OK  assets/img/logo.png',
  why: 'La ruta C:\\ solo existe en tu ordenador y la barra invertida no es válida en una URL. La imagen tiene que estar dentro del proyecto y enlazarse con una ruta relativa y barras normales. Con width y height el navegador reserva el hueco y evitas saltos de diseño (CLS); con alt la imagen es accesible.',
  cmd: { ps: String.raw`Copy-Item $HOME\Desktop\logo.PNG assets\img\logo.png`, cmd: String.raw`copy %USERPROFILE%\Desktop\logo.PNG assets\img\logo.png`, sh: 'cp ~/Escritorio/logo.png assets/img/logo.png' }
},
{
  n: 'Mayúsculas y espacios', f: 'index.html', lang: 'html', preview: 'team',
  bad: String.raw`<figure>
  <img src="assets/img/Foto Equipo.JPG" alt="">
  <figcaption>Nuestro equipo</figcaption>
</figure>`, bl: [1],
  good: String.raw`<figure>
  <img src="assets/img/foto-equipo.jpg"
       alt="Las cuatro personas del equipo en la oficina"
       width="800" height="533" loading="lazy">
  <figcaption>Nuestro equipo</figcaption>
</figure>`, gl: [1, 2, 3],
  ul: 'ana-dev.github.io/mi-web/', ur: 'ana-dev.github.io/mi-web/',
  cl: 'GET https://ana-dev.github.io/mi-web/assets/img/Foto%20Equipo.JPG 404 (Not Found)', cr: '200 OK  assets/img/foto-equipo.jpg',
  why: 'El archivo real se llama «foto equipo.jpg». Windows no distingue mayúsculas, así que en tu PC se ve bien, pero GitHub Pages sí las distingue y no encuentra «Foto Equipo.JPG». Usa nombres en minúsculas, sin espacios ni tildes y con guiones. Renombra con git mv para que Git registre el cambio.',
  cmd: { ps: 'git mv "assets/img/foto equipo.jpg" assets/img/foto-equipo.jpg', cmd: 'git mv "assets/img/foto equipo.jpg" assets/img/foto-equipo.jpg', sh: 'git mv "assets/img/foto equipo.jpg" assets/img/foto-equipo.jpg' }
},
{
  n: 'Enlace entre páginas', f: 'pages/servicios.html', lang: 'html', preview: 'contact',
  bad: String.raw`<nav>
  <a href="index.html">Inicio</a>
  <a href="pages/contacto.html">Contacto</a>
  <img src="assets/img/logo.png" alt="Mi Web">
</nav>`, bl: [1, 2, 3],
  good: String.raw`<nav>
  <a href="../index.html">Inicio</a>
  <a href="contacto.html">Contacto</a>
  <img src="../assets/img/logo.png" alt="Mi Web">
</nav>`, gl: [1, 2, 3],
  ul: 'ana-dev.github.io/mi-web/pages/pages/contacto.html', ur: 'ana-dev.github.io/mi-web/pages/contacto.html',
  cl: 'GET https://ana-dev.github.io/mi-web/pages/pages/contacto.html 404 (Not Found)', cr: '200 OK  pages/contacto.html',
  why: 'Las rutas relativas parten de la carpeta del archivo en el que estás. Desde pages/ hay que subir un nivel con ../ para llegar a index.html o a assets/, y contacto.html está en la misma carpeta, así que basta con su nombre.'
},
{
  n: 'CSS y JavaScript', f: 'index.html', lang: 'html', preview: 'styled',
  bad: String.raw`<head>
  <link rel="stylesheet" href="/css/style.css">
  <script src="main.js"></script>
</head>`, bl: [1, 2],
  good: String.raw`<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="assets/css/styles.css">
  <script src="assets/js/main.js" defer></script>
</head>`, gl: [1, 2, 3, 4],
  ul: 'ana-dev.github.io/mi-web/', ur: 'ana-dev.github.io/mi-web/',
  cl: 'GET https://ana-dev.github.io/css/style.css 404 (Not Found)', cr: '200 OK  assets/css/styles.css  assets/js/main.js',
  why: 'Una ruta que empieza por / apunta a la raíz del dominio, y en GitHub Pages tu web vive en /mi-web/. Usa rutas relativas y el nombre exacto del archivo (styles.css, no style.css). Con defer el script no bloquea la carga, y las metas charset y viewport evitan tildes rotas y la vista de escritorio en el móvil.'
},
{
  n: 'Imagen dentro del CSS', f: 'assets/css/styles.css', lang: 'css', preview: 'hero',
  bad: String.raw`.hero {
  background-image: url(img/hero.jpg);
  background-size: cover;
}`, bl: [1],
  good: String.raw`.hero {
  background-image: url("../img/hero.webp");
  background-size: cover;
  background-position: center;
}`, gl: [1, 3],
  ul: 'ana-dev.github.io/mi-web/', ur: 'ana-dev.github.io/mi-web/',
  cl: 'GET https://ana-dev.github.io/mi-web/assets/css/img/hero.jpg 404 (Not Found)', cr: '200 OK  assets/img/hero.webp',
  why: 'Dentro de un archivo CSS, url() se resuelve desde la carpeta del propio CSS, no desde el HTML que lo carga. Desde assets/css/ sube un nivel con ../ para llegar a assets/img/. De paso, usa WebP: pesa menos y mejora el Performance.'
},
{
  n: 'Enlace externo', f: 'index.html', lang: 'html', preview: 'repo',
  bad: String.raw`<footer>
  <a href="www.github.com/ana-dev/mi-web" target="_blank">
    Código en GitHub
  </a>
</footer>`, bl: [1],
  good: String.raw`<footer>
  <a href="https://github.com/ana-dev/mi-web"
     target="_blank" rel="noopener noreferrer">
    Código en GitHub
  </a>
</footer>`, gl: [1, 2],
  ul: 'ana-dev.github.io/mi-web/www.github.com/ana-dev/mi-web', ur: 'github.com/ana-dev/mi-web',
  cl: 'GET https://ana-dev.github.io/mi-web/www.github.com/ana-dev/mi-web 404 (Not Found)', cr: '200 OK  abre en una pestaña nueva y segura',
  why: 'Sin https:// el navegador cree que es un archivo de tu propia web y lo busca dentro de /mi-web/. Escribe siempre la URL completa. Si abres en otra pestaña con target="_blank", añade rel="noopener noreferrer" para que la página externa no controle la tuya.'
},
{
  n: 'Ancla interna', f: 'index.html', lang: 'html', preview: 'anchor',
  bad: String.raw`<nav>
  <a href="#Contacto">Escríbenos</a>
</nav>
<section id="contacto ">
  <h2>Contacto</h2>
</section>`, bl: [1, 3],
  good: String.raw`<nav>
  <a href="#contacto">Escríbenos</a>
</nav>
<section id="contacto" aria-labelledby="titulo-contacto">
  <h2 id="titulo-contacto">Contacto</h2>
</section>`, gl: [1, 3, 4],
  ul: 'ana-dev.github.io/mi-web/#Contacto', ur: 'ana-dev.github.io/mi-web/#contacto',
  cl: 'Sin error en la consola: el clic no lleva a ninguna parte', cr: 'Salto a la sección #contacto',
  why: 'Los id distinguen mayúsculas y no pueden llevar espacios, así que #Contacto no encuentra id="contacto ". Este fallo no aparece en la consola: el clic simplemente no hace nada, por eso conviene probar cada enlace del menú. aria-labelledby une la sección con su título para los lectores de pantalla.'
},
{
  n: 'Archivo PDF con tildes', f: 'pages/servicios.html', lang: 'html', preview: 'pdf',
  bad: String.raw`<a href="docs/Catálogo de servicios 2026.PDF">
  Descargar catálogo
</a>`, bl: [0],
  good: String.raw`<a href="../docs/catalogo-servicios-2026.pdf"
   type="application/pdf" download>
  Descargar catálogo (PDF, 1,2 MB)
</a>`, gl: [0, 1, 2],
  ul: 'ana-dev.github.io/mi-web/pages/docs/Cat%C3%A1logo%20de%20servicios%202026.PDF', ur: 'ana-dev.github.io/mi-web/docs/catalogo-servicios-2026.pdf',
  cl: 'GET https://ana-dev.github.io/mi-web/pages/docs/Cat%C3%A1logo%20de%20servicios%202026.PDF 404 (Not Found)', cr: '200 OK  docs/catalogo-servicios-2026.pdf',
  why: 'Dos errores a la vez: desde pages/ falta ../ y el nombre lleva tilde, espacios y extensión en mayúsculas, que en la URL se convierten en %C3%A1 y %20. Renombra el archivo sin tildes ni espacios, indica el tipo y el peso en el texto del enlace y usa download si quieres que se descargue.',
  cmd: { ps: 'git mv "docs/Catálogo de servicios 2026.PDF" docs/catalogo-servicios-2026.pdf', cmd: 'git mv "docs/Catálogo de servicios 2026.PDF" docs/catalogo-servicios-2026.pdf', sh: 'git mv "docs/Catálogo de servicios 2026.PDF" docs/catalogo-servicios-2026.pdf' }
}
];

/* Chuleta: [acción, PowerShell, CMD, Linux] */
CURSO.cheat = [
  ['Ver la carpeta actual', 'Get-Location', 'cd', 'pwd'],
  ['Listar archivos', 'Get-ChildItem', 'dir', 'ls -la'],
  ['Crear carpetas anidadas', 'mkdir a\\b', 'mkdir a\\b', 'mkdir -p a/b'],
  ['Crear archivo vacío', 'ni archivo.txt', 'type nul > archivo.txt', 'touch archivo.txt'],
  ['Ver un archivo', 'Get-Content archivo', 'type archivo', 'cat archivo'],
  ['Copiar', 'Copy-Item a b', 'copy a b', 'cp a b'],
  ['Mover o renombrar', 'Move-Item a b', 'move a b', 'mv a b'],
  ['Borrar archivo', 'Remove-Item a', 'del a', 'rm a'],
  ['Borrar carpeta', 'Remove-Item -Recurse c', 'rmdir /s /q c', 'rm -r c'],
  ['Árbol de carpetas', 'tree /f', 'tree /f', 'tree -a'],
  ['Buscar texto', 'Select-String "img" *.html', 'findstr /n "img" *.html', 'grep -n "img" *.html'],
  ['Variable de entorno', '$env:API_URL="https://..."', 'set API_URL=https://...', 'export API_URL=https://...'],
  ['Encadenar comandos', 'a; b', 'a && b', 'a && b'],
  ['Abrir una URL', 'start URL', 'start URL', 'xdg-open URL'],
  ['Limpiar la pantalla', 'cls', 'cls', 'clear']
];

/* Quiz: [pregunta, opciones, índice correcto, explicación] */
CURSO.quiz = [
  ['¿Qué comando dibuja en Windows el árbol de carpetas incluyendo los archivos?', ['tree /f', 'dir /tree', 'ls -R', 'Get-Tree'], 0, 'tree /f funciona en PowerShell y en CMD; sin /f solo muestra carpetas.'],
  ['En Linux, ¿qué opción de mkdir crea también las carpetas intermedias?', ['/s', '-p', '-r', '--all'], 1, 'mkdir -p assets/css crea assets y css de una vez, y no falla si ya existen.'],
  ['La imagen se ve en tu PC pero no en GitHub Pages. El archivo es logo.png y el HTML dice Logo.png. ¿Por qué?', ['GitHub Pages no admite PNG', 'El servidor distingue mayúsculas y Windows no', 'Falta el atributo alt', 'Hay que vaciar la caché'], 1, 'Windows trata Logo.png y logo.png como el mismo archivo; el servidor de GitHub Pages no.'],
  ['¿Qué archivo evita que .env se suba a GitHub?', ['README.md', '.env.example', '.gitignore', 'deploy.yml'], 2, '.gitignore lista lo que Git debe ignorar. Compruébalo con git check-ignore .env.'],
  ['Desde pages/servicios.html, ¿cómo enlazas la portada index.html de la raíz?', ['index.html', '/index.html', '../index.html', 'pages/index.html'], 2, '../ sube un nivel. /index.html apuntaría a la raíz del dominio, fuera de /mi-web/.'],
  ['¿Qué hace Row Level Security en Supabase?', ['Cifra la base de datos', 'Limita qué filas puede ver o cambiar cada usuario', 'Hace copias de seguridad', 'Acelera las consultas'], 1, 'Con RLS activo y una política con auth.uid(), cada usuario solo accede a sus filas.'],
  ['En Windows PowerShell 5.1, ¿cómo encadenas dos comandos en una línea?', ['a && b', 'a ; b', 'a | b', 'a & b'], 1, 'PowerShell 5.1 usa ; para encadenar. && funciona en CMD, en Linux y en PowerShell 7.'],
  ['¿Qué añades a un enlace que abre otra pestaña con target="_blank"?', ['rel="noopener noreferrer"', 'type="external"', 'download', 'aria-hidden="true"'], 0, 'rel="noopener noreferrer" impide que la página abierta controle la tuya.']
];
