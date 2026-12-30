#!/usr/bin/env bash
# Cópia diária do banco do psi.talk (14 dias). O conteúdo clínico já sai cifrado, mas a cópia só serve com a DATA_KEY:
# guarde a DATA_KEY (em /var/lib/psi-talk/config.env) fora deste servidor.
set -euo pipefail
CFG=/var/lib/psi-talk/config.env; D=/var/backups/psi-talk
URL="$(grep -E '^DATABASE_URL=' "$CFG" | tail -1 | cut -d= -f2- | sed 's/^"//;s/"$//')"
install -d -m 700 "$D"; umask 077; F="$D/psitalk-$(date +%F).sql.gz"
# a senha vai pelo ambiente, para não aparecer na lista de processos
[[ $URL =~ ^postgres(ql)?://([^:@/]+):([^@]*)@([^:/?]+)(:([0-9]+))?/([^?]+)(\?(.*))?$ ]] || { echo "DATABASE_URL em formato inesperado" >&2; exit 1; }
dec(){ printf '%b' "${1//%/\\x}"; }
export PGUSER PGPASSWORD PGHOST="${BASH_REMATCH[4]}" PGPORT="${BASH_REMATCH[6]:-5432}" PGDATABASE="${BASH_REMATCH[7]}"
PGUSER="$(dec "${BASH_REMATCH[2]}")"; PGPASSWORD="$(dec "${BASH_REMATCH[3]}")"
[[ ${URL#*\?} =~ sslmode=([a-z-]+) ]] && export PGSSLMODE="${BASH_REMATCH[1]}"
pg_dump --no-owner | gzip > "$F.tmp"; mv "$F.tmp" "$F"
find "$D" -name 'psitalk-*.sql.gz' -mtime +14 -delete
echo "$(date -Is) $F $(stat -c %s "$F") bytes"
