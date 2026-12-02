# Política de seguridad

Este repositorio es la web de un curso: es estática, no tiene servidor, base de datos, cuentas de usuario ni cookies. Aun así se cuida como cualquier otra.

## Cómo avisar de un fallo

Si encuentras algo que no debería pasar (un script que se ejecuta donde no debe, una clave expuesta, un enlace malicioso), **no lo publiques en una Issue abierta**. Avisa en privado:

1. Entra en la pestaña **Security** del repositorio y pulsa **Report a vulnerability** (informe privado de vulnerabilidades de GitHub).
2. O escribe a Mesa Creativa por WhatsApp (+34 668 58 02 49) o desde https://mesacreativaccs.com.

Responderemos lo antes posible, corregiremos el fallo y te daremos las gracias por el aviso.

## Qué protege esta web

- Política de seguridad de contenido (CSP) en una etiqueta meta: solo se ejecutan scripts propios, sin `eval` ni código en línea.
- Todo texto escrito por la persona que usa el curso se escapa antes de mostrarse.
- Sin cookies, sin formularios que envíen datos y sin conexiones a servidores propios.
- Una comprobación automática (`.github/workflows/seguridad.yml`) falla si se añade código en línea, `eval`, una clave con forma real o se quita la CSP.
- Dependabot (acciones de GitHub), CodeQL, Secret scanning y Push protection, como se explica en el módulo 16.

## Qué no cubre

GitHub Pages no permite cabeceras HTTP. Con Cloudflare, el archivo `_headers` añade HSTS, `frame-ancestors` y el resto.
