# Curso de publicación web con IA · Mesa Creativa

Material del **Curso de publicación de páginas web con IA** de Mesa Creativa. Es una página animada con **15 módulos progresivos**: empieza por la idea y el prompt de la web (estructura, colores con la regla 40-40-20, textos mínimos y fotografías) y sigue con comandos reales en **PowerShell, CMD y Linux**, Git, Claude Code, Lighthouse, WampServer, FileZilla, InfinityFree y WordPress.

| Módulo | Tema | Nivel |
|---|---|---|
| 1 | El prompt de tu web: idea, estructura, color, fotos y SEO | Básico |
| 2 | Comandos básicos de terminal | Básico |
| 3 | Comandos intermedios | Intermedio |
| 4 | Prácticas de CMD y Bash: preparar una entrega | Intermedio |
| 5 | Git y GitHub a fondo | Intermedio |
| 6 | El archivo .gitignore | Intermedio |
| 7 | Releases con .gitignore | Avanzado |
| 8 | Claude Code a fondo | Avanzado |
| 9 | Conectores, skills y seguridad con Claude Code | Avanzado |
| 10 | WampServer: tu servidor web local | Intermedio |
| 11 | Permisos en Linux: usuarios, grupos y accesos (JSLinux) | Avanzado |
| 12 | FileZilla: publicar por FTP, FTPS y SFTP | Intermedio |
| 13 | InfinityFree y WordPress: publicar gratis con un subdominio | Intermedio |
| 14 | Lighthouse a fondo | Avanzado |
| 15 | Proyecto final: de carpeta vacía a web publicada | Proyecto |

**Ruta por bloques:** Idea y diseño (1) · Terminal (2-4) · Control de versiones (5-7) · Claude Code (8-9) · Servidor y publicación (10-13) · Calidad y rendimiento (14) · Proyecto final (15). Etiquetas: SEO, RLS y WordPress.

**Laboratorios animados** (botones Anterior/Reproducir/Siguiente/Reiniciar) en los módulos 3, 5, 6, 7, 8, 9, 10, 11, 12, 13 y 14, y **simuladores de terminal** (PowerShell, CMD y Bash, con sistema de archivos propio y validación de cada ejercicio) en los módulos 2, 3 y 4. Los comandos se escriben sin tildes ni eñes. El progreso guardado de versiones anteriores se migra solo a la nueva numeración.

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
flujos-terminal/
├── .github/workflows/deploy.yml   Publicación automática en GitHub Pages
├── .vscode/                       Ajustes y extensiones recomendadas de VS Code
├── assets/
│   ├── css/styles.css             Estilos
│   ├── img/                       Logo y favicon (SVG, PNG y ICO) de Mesa Creativa
│   └── js/
│       ├── explorer.js            Explorador de archivos que reacciona a los comandos
│       ├── modules.js             Contenido de los módulos 1 a 14
│       ├── data.js                Proyecto final: pasos, casos, chuleta y quiz
│       └── main.js                Animaciones, navegación e interacción
├── 404.html                       Página de error propia
├── favicon.ico                    Icono para navegadores que lo piden en la raíz
├── robots.txt                     Qué puede visitar Google
├── sitemap.xml                    Mapa de páginas para Google
├── index.html
└── README.md
```

Para cambiar textos, comandos o preguntas, edita `assets/js/modules.js` (módulos 1 a 14; el orden del archivo decide su número) o `assets/js/data.js` (proyecto final).

## Abrirla en Visual Studio Code

Archivo > Abrir carpeta > `flujos-terminal`. Acepta las extensiones recomendadas (Live Server y Prettier) y, con clic derecho en `index.html`, elige **Open with Live Server**.

También funciona con doble clic en `index.html`, sin servidor ni internet.

## Verla en local con Node

```bash
npx serve .
```

Abre http://localhost:3000. No hace falta instalar nada más.

## Publicarla en GitHub Pages

1. Sube la carpeta a un repositorio de GitHub (por la web: **Add file > Upload files**, o con `git push`).
2. En el repositorio, ve a **Settings > Pages** y en **Source** elige **GitHub Actions**.
3. Cada push a `main` publica la web automáticamente. Sigue el progreso en la pestaña **Actions**.

La web quedará en `https://mesacreativaccs-ops.github.io/NOMBRE-DEL-REPO/`. Todas las rutas son relativas, así que funciona también en un subdirectorio o con dominio propio.

## SEO y metadatos

`index.html` incluye title, meta description, Open Graph, Twitter Card, canonical y datos estructurados (JSON-LD de tipo Course). Junto a él están `robots.txt` y `sitemap.xml`.

**Antes de publicar:** sustituye `mesacreativaccs-ops.github.io/curso-publicacion-web/` por la dirección real de la web en `index.html` (canonical, og:url, og:image y twitter:image), `robots.txt` y `sitemap.xml`. La imagen para compartir es `assets/img/og-image.jpg` (1200 x 630).

## Agradecimientos especiales

- Profesor: Ricardo Santiago Tome
- Institutos de formación: [FOCYL](https://www.focyl.com/) y [TRAINING CONSULTING](https://training-consulting.es/)

## Contacto

- Web: https://mesacreativaccs.com
- Email: hola@mesacreativaccs.com
- WhatsApp: +34 668 58 02 49
- Instagram: [@mesacreativaccs](https://www.instagram.com/mesacreativaccs/)

Los usuarios, rutas y salidas de terminal que aparecen en la página son de ejemplo; los comandos son reales.
