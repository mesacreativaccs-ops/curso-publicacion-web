#!/usr/bin/env bash
# Comprobacion de seguridad de la web del curso. Falla (exit 1) si alguna regla no se cumple.
# Se puede ejecutar en local:  bash .github/scripts/seguridad.sh
cd "$(dirname "$0")/../.." || exit 1
fallos=0
fallo() { echo "FALLO: $1"; fallos=$((fallos+1)); }
ok() { echo "ok: $1"; }

# 1) La CSP existe y no abre la puerta a scripts en linea ni a eval
for f in index.html 404.html; do
  csp=$(grep -o 'Content-Security-Policy" content="[^"]*' "$f" | head -1)
  [ -n "$csp" ] || { fallo "$f no tiene la meta Content-Security-Policy"; continue; }
  script=$(echo "$csp" | grep -o "script-src [^;]*")
  case "$script" in *unsafe-inline*|*unsafe-eval*|*'*'*|*http:*) fallo "$f: script-src demasiado abierto ($script)";; *) ok "$f: script-src cerrado";; esac
  echo "$csp" | grep -q "object-src 'none'" && ok "$f: object-src none" || fallo "$f: falta object-src 'none'"
done

# 2) Sin manejadores en linea (onclick=, onload=...) ni javascript: en la web ni en los scripts propios
# (modules.js, data.js y glossary.js se omiten: contienen ejemplos de ataque escritos como texto del curso)
propios="index.html 404.html assets/js/main.js assets/js/sims.js assets/js/explorer.js assets/js/sencillo.js assets/js/glosario-ui.js"
if grep -nE "[[:space:]]on[a-z]+=[\"']|javascript:" $propios | grep -v "danger = " ; then fallo "manejadores en linea o javascript:"; else ok "sin manejadores en linea"; fi
if grep -nE "(^|[^.A-Za-z0-9_])eval\(|new Function\(|document\.write\(" $propios | grep -v "danger = "; then fallo "eval, new Function o document.write"; else ok "sin eval ni document.write"; fi

# 3) Scripts en linea del HTML: solo el JSON-LD (datos, no se ejecuta) y, en 404.html, el que lleva su huella en la CSP
n=$(grep -c "<script>" index.html)
[ "$n" -eq 0 ] && ok "index.html sin scripts en linea" || fallo "index.html tiene $n script en linea"

# 4) Claves con forma real (los ejemplos del curso usan nombres falsos y no coinciden)
patron='ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50,}|AKIA[0-9A-Z]{16}|sk-ant-[A-Za-z0-9_-]{30,}|sk_live_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.'
if grep -rnE "$patron" --exclude-dir=.git --exclude-dir=.github .; then fallo "hay una clave con forma real en el repositorio"; else ok "sin claves con forma real"; fi

# 5) Ningun recurso externo salvo Google Fonts en el HTML
ext=$(grep -oE '(src|href)="https?://[^"]+' index.html | grep -vE 'fonts\.(googleapis|gstatic)\.com|mesacreativaccs|wa\.me|instagram\.com|focyl\.com|training-consulting\.es|educacionfpydeportes|github\.io|github\.com' || true)
[ -z "$ext" ] && ok "sin recursos externos inesperados" || { echo "$ext"; fallo "recursos externos inesperados"; }

[ "$fallos" -eq 0 ] && { echo "Todo correcto."; exit 0; } || { echo "$fallos regla(s) incumplida(s)."; exit 1; }
