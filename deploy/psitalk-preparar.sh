#!/usr/bin/env bash
# Instala ou atualiza o psi.talk numa VPS Ubuntu/Debian, atrás de proxy reverso com HTTPS.
# Uso (root), na pasta do app:
#   bash deploy/psitalk-preparar.sh [--dominio psi.talk.m3d.pro] [--porta 7100] [--email voce@exemplo.com] [--banco postgresql://...] [--env-comum ARQUIVO]
# Pode rodar quantas vezes quiser. Não mexe nos outros apps da VPS:
#   1. Node.js 22;  2. porta livre acima de 1000 (escolhida na 1ª vez e mantida), presa em 127.0.0.1;
#   3. banco PostgreSQL próprio e chaves (geradas uma única vez);  4. serviço systemd "psi-talk";
#   5. proxy reverso (nginx ou Caddy) e HTTPS;  6. cópia diária do banco e conferência.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || exec sudo -E bash "$0" "$@"
cd "$(dirname "$0")/.."; APP_DIR="$(pwd)"
DOMINIO="psi.talk.m3d.pro"; EMAIL=""; PORTA_PEDIDA=""; BANCO=""; ENV_COMUM=""
while [ $# -gt 0 ]; do case "$1" in
  --dominio) DOMINIO="${2:?}"; shift 2 ;; --email) EMAIL="${2:-}"; shift 2 ;; --porta) PORTA_PEDIDA="${2:?}"; shift 2 ;;
  --banco) BANCO="${2:?}"; shift 2 ;; --env-comum) ENV_COMUM="${2:?}"; shift 2 ;;
  -h|--help) sed -n '2,8p' "$0"; exit 0 ;; *) echo "Opção desconhecida: $1" >&2; exit 2 ;;
esac; done
[[ $DOMINIO =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$ ]] || { echo "Domínio inválido: $DOMINIO" >&2; exit 2; }
URL="https://$DOMINIO"; USUARIO=psitalk; DADOS=/var/lib/psi-talk; CFG="$DADOS/config.env"
ok(){ printf '\033[32m✔\033[0m %s\n' "$*"; }; av(){ printf '\033[33m!\033[0m %s\n' "$*"; }; erro(){ printf '\033[31m✘\033[0m %s\n' "$*" >&2; }
titulo(){ printf '\n== %s ==\n' "$*"; }
export DEBIAN_FRONTEND=noninteractive
apt_instalar(){ command -v apt-get >/dev/null || { erro "Sem apt-get: instale manualmente: $*"; return 1; }; apt-get update -qq >/dev/null; apt-get install -y -qq "$@" >/dev/null; }

titulo "DNS de $DOMINIO"
command -v curl >/dev/null || apt_instalar curl ca-certificates
command -v openssl >/dev/null || apt_instalar openssl
command -v ss >/dev/null || apt_instalar iproute2
IP_VPS="$(curl -fsS4 --max-time 6 https://api.ipify.org 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || true)"
IP_DNS="$({ getent ahostsv4 "$DOMINIO" 2>/dev/null || true; } | awk 'NR==1{print $1}')"
DNS_OK=0; if [ -n "$IP_DNS" ] && [ "$IP_DNS" = "$IP_VPS" ]; then DNS_OK=1; ok "$DOMINIO -> $IP_VPS"; else av "$DOMINIO resolve para '${IP_DNS:-nada}'; esta VPS é $IP_VPS. O HTTPS sai quando o registro A apontar para cá."; fi

titulo "Node.js"
# O serviço roda sem acesso a /root e /home, então um Node do nvm não serve para ele.
serve(){ local p; p="$(readlink -f "$1" 2>/dev/null)" || return 1; [ -x "$p" ] || return 1; case "$p" in /root/*|/home/*) return 1 ;; esac; [ "$("$p" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge 22 ] && [ -e "$(dirname "$1")/npm" ]; }
NODE_DIR=/opt/psi-talk-node; NODE=""
for c in "$NODE_DIR/bin/node" /usr/bin/node /usr/local/bin/node "$(command -v node || true)"; do if [ -n "$c" ] && serve "$c"; then NODE="$c"; break; fi; done
if [ -z "$NODE" ]; then
  av "Instalando um Node 22 só para o psi.talk em $NODE_DIR (o dos outros apps não muda)…"
  case "$(uname -m)" in x86_64) A=x64 ;; aarch64) A=arm64 ;; *) erro "Arquitetura sem Node pronto: $(uname -m)"; exit 1 ;; esac
  T="$(mktemp -d)"; B="${NODE_ESPELHO:-https://nodejs.org/dist/latest-v22.x}"
  curl -fsSL "$B/SHASUMS256.txt" -o "$T/SOMAS"; N="$(awk -v a="linux-$A.tar.gz" 'index($2,a){print $2;exit}' "$T/SOMAS")"
  [ -n "$N" ] || { erro "Não encontrei o Node 22 em $B"; exit 1; }
  curl -fsSL "$B/$N" -o "$T/$N"; (cd "$T" && grep " $N\$" SOMAS | sha256sum -c --quiet -)
  rm -rf "$NODE_DIR"; mkdir -p "$NODE_DIR"; tar -xzf "$T/$N" -C "$NODE_DIR" --strip-components=1 --no-same-owner; chmod -R go=rX "$NODE_DIR"; rm -rf "$T"
  NODE="$NODE_DIR/bin/node"
fi
export PATH="$(dirname "$NODE"):$PATH"
ok "Node $("$NODE" -v) em $NODE"
id "$USUARIO" >/dev/null 2>&1 || useradd --system --home-dir "$DADOS" --shell /usr/sbin/nologin "$USUARIO"
install -d -m 700 -o "$USUARIO" -g "$USUARIO" "$DADOS"
setpriv --reuid "$USUARIO" --regid "$USUARIO" --clear-groups "$NODE" -v >/dev/null || { erro "O usuário $USUARIO não consegue executar $NODE"; exit 1; }

titulo "Porta, banco e chaves"
[ -f "$CFG" ] || install -m 600 -o "$USUARIO" -g "$USUARIO" /dev/null "$CFG"
ler(){ { grep -E "^$1=" "$CFG" || true; } | tail -1 | cut -d= -f2- | sed 's/^"//;s/"$//'; }
gravar(){ local t; t="$(mktemp)"; { grep -vE "^$1=" "$CFG" || true; printf '%s=%s\n' "$1" "$2"; } > "$t"; cat "$t" > "$CFG"; rm -f "$t"; }
ocupada(){ ss -ltnH 2>/dev/null | awk '{print $4}' | grep -qE "[:.]$1\$"; }
reservada(){ grep -rqsE "127\.0\.0\.1:$1([^0-9]|$)|localhost:$1([^0-9]|$)" /etc/nginx/sites-enabled /etc/nginx/conf.d /etc/caddy; }   # app parado, mas já com proxy
PORTA="$(ler PORT)"
if [ -z "$PORTA" ]; then
  if [ -n "$PORTA_PEDIDA" ]; then
    [[ $PORTA_PEDIDA =~ ^[0-9]+$ ]] && [ "$PORTA_PEDIDA" -gt 1000 ] && [ "$PORTA_PEDIDA" -lt 65536 ] || { erro "--porta deve ficar entre 1001 e 65535"; exit 2; }
    if ocupada "$PORTA_PEDIDA" || reservada "$PORTA_PEDIDA"; then erro "A porta $PORTA_PEDIDA já está em uso."; exit 1; fi; PORTA="$PORTA_PEDIDA"
  else PORTA=7100; while ocupada "$PORTA" || reservada "$PORTA"; do PORTA=$((PORTA+1)); done; fi
  gravar PORT "$PORTA"
elif [ -n "$PORTA_PEDIDA" ] && [ "$PORTA_PEDIDA" != "$PORTA" ]; then av "Mantida a porta $PORTA (para trocar, edite PORT em $CFG e rode de novo)."; fi
gravar HOST 127.0.0.1; gravar APP_ORIGIN "$URL"; [ -n "$(ler TZ)" ] || gravar TZ America/Sao_Paulo
ok "Porta interna $PORTA (só 127.0.0.1)"
if [ -n "$BANCO" ]; then gravar DATABASE_URL "$BANCO"; fi
if [ -z "$(ler DATABASE_URL)" ]; then
  command -v psql >/dev/null && [ -d /etc/postgresql ] || { av "Instalando o PostgreSQL…"; apt_instalar postgresql; }
  systemctl start postgresql >/dev/null 2>&1 || true
  P(){ (cd / && sudo -u postgres psql -qtAX -v ON_ERROR_STOP=1 "$@"); }
  for _ in $(seq 1 15); do P -c 'select 1' >/dev/null 2>&1 && break; sleep 1; done
  if [ "$(P -c "select 1 from pg_database where datname='psitalk'")" = 1 ]; then
    erro "Já existe um banco 'psitalk', mas $CFG não tem a senha nem a DATA_KEY dele. Recupere a cópia de config.env ou informe --banco."; exit 1
  fi
  SENHA="$(openssl rand -hex 24)"
  if [ "$(P -c "select 1 from pg_roles where rolname='psitalk'")" = 1 ]; then ACAO=ALTER; else ACAO=CREATE; fi
  printf "%s ROLE psitalk LOGIN PASSWORD '%s';\n" "$ACAO" "$SENHA" | P >/dev/null
  P -c 'CREATE DATABASE psitalk OWNER psitalk' >/dev/null
  gravar DATABASE_URL "postgresql://psitalk:$SENHA@127.0.0.1:$(P -c 'show port')/psitalk"; gravar PGSSL false; ok "Banco 'psitalk' criado neste servidor"
else ok "Banco já configurado"; fi
NOVA=0
[ -n "$(ler JWT_SECRET)" ] || gravar JWT_SECRET "$(openssl rand -hex 48)"
[ -n "$(ler DATA_KEY)" ] || { gravar DATA_KEY "$(openssl rand -base64 32)"; NOVA=1; }
chown "$USUARIO:$USUARIO" "$CFG"; chmod 600 "$CFG"
install -m 755 deploy/m3d-env.sh /usr/local/bin/m3d-env
if [ -n "$ENV_COMUM" ] && [ -f "$ENV_COMUM" ]; then /usr/local/bin/m3d-env carregar "$ENV_COMUM" >/dev/null && ok "Credenciais comuns atualizadas"; rm -f "$ENV_COMUM"; fi
contar(){ /usr/local/bin/m3d-env | grep -cE '^  [A-Z]' || true; }
# arquivo comum vazio e appet nesta VPS: copia as chaves comuns do .env dele (o .env do appet não é alterado)
if [ "$(contar)" = 0 ] && [ -r /opt/appet/server/.env ]; then /usr/local/bin/m3d-env importar /opt/appet/server/.env || av "Não consegui importar as credenciais do appet."; fi
N="$(/usr/local/bin/m3d-env | grep -cE '^  [A-Z]' || true)"
if [ "$N" -gt 0 ]; then ok "Credenciais comuns m3d: $N chaves"; else av "/etc/m3d/comum.env está vazio. Para usar as credenciais do appet: m3d-env importar /opt/appet/server/.env && systemctl restart psi-talk"; fi

titulo "Serviço psi-talk"
"$(dirname "$NODE")/npm" install --omit=dev --no-audit --no-fund --no-package-lock --loglevel=error >/dev/null
chown -R root:root "$APP_DIR"; chmod -R u=rwX,go=rX "$APP_DIR"   # o serviço só lê o código
VS="$(systemctl --version | awk 'NR==1{print int($2)}')"
sed -e "s#__DIR__#$APP_DIR#g" -e "s#^ExecStart=/usr/bin/env node#ExecStart=$NODE#" deploy/psi-talk.service > /etc/systemd/system/psi-talk.service
[ "$VS" -ge 247 ] || sed -i 's#^LoadCredential=.*#EnvironmentFile=-/etc/m3d/comum.env#' /etc/systemd/system/psi-talk.service
systemctl daemon-reload; systemctl reset-failed psi-talk >/dev/null 2>&1 || true; systemctl enable psi-talk >/dev/null 2>&1; systemctl restart psi-talk
SAUDE=0; for _ in $(seq 1 45); do if curl -fsS --max-time 3 "http://127.0.0.1:$PORTA/api/health" >/dev/null 2>&1; then SAUDE=1; break; fi; sleep 2; done
[ "$SAUDE" = 1 ] || { erro "O app não respondeu em 127.0.0.1:$PORTA"; journalctl -u psi-talk -n 30 --no-pager || true; exit 1; }
ok "App responde em 127.0.0.1:$PORTA"

titulo "Proxy reverso $DOMINIO -> 127.0.0.1:$PORTA"
ativo(){ systemctl is-active --quiet "$1" 2>/dev/null; }
if ativo nginx; then MODO=nginx; elif ativo caddy; then MODO=caddy
elif ocupada 80 || ocupada 443; then erro "As portas 80/443 estão com outro programa. Aponte nele $DOMINIO -> http://127.0.0.1:$PORTA"; exit 1
else av "Instalando o nginx…"; apt_instalar nginx; systemctl enable --now nginx >/dev/null 2>&1; MODO=nginx; fi
if [ "$MODO" = nginx ]; then
  if [ -d /etc/nginx/sites-available ]; then CONF="/etc/nginx/sites-available/$DOMINIO.conf"; LINK="/etc/nginx/sites-enabled/$DOMINIO.conf"; else CONF="/etc/nginx/conf.d/$DOMINIO.conf"; LINK=""; fi
  CERT="/etc/letsencrypt/live/$DOMINIO"; mkdir -p /var/www/html
  V80=''; V443=''; if [ -s /proc/net/if_inet6 ]; then V80=' listen [::]:80;'; V443=1; fi   # IPv6 só se a VPS tiver
  H2="listen 443 ssl;${V443:+ listen [::]:443 ssl;} http2 on;"
  proxy(){ cat <<P
    client_max_body_size 64m;
    location / {
        proxy_pass http://127.0.0.1:$PORTA;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \$psitalk_conexao;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 180s;
    }
P
  }
  conf(){
    echo "# psi.talk: gerado por deploy/psitalk-preparar.sh (regravado a cada atualização)"
    echo "map \$http_upgrade \$psitalk_conexao { default upgrade; '' close; }"
    echo "server {"; echo "    listen 80;$V80 server_name $DOMINIO;"; echo "    location /.well-known/acme-challenge/ { root /var/www/html; }"
    if [ -f "$CERT/fullchain.pem" ]; then
      echo "    location / { return 301 https://\$host\$request_uri; }"; echo "}"
      echo "server {"; echo "    $H2 server_name $DOMINIO;"; echo "    ssl_certificate $CERT/fullchain.pem; ssl_certificate_key $CERT/privkey.pem;"
      if [ -f /etc/letsencrypt/options-ssl-nginx.conf ]; then echo "    include /etc/letsencrypt/options-ssl-nginx.conf;"; fi
      proxy
    else echo "    location / { return 503; }"; fi   # nada de senha ou dado clínico sem HTTPS
    echo "}"
  }
  aplicar(){
    local ant=""; if [ -f "$CONF" ]; then ant="$(mktemp)"; cp "$CONF" "$ant"; fi
    conf > "$CONF"; if [ -n "$LINK" ]; then ln -sf "$CONF" "$LINK"; fi
    if ! nginx -t >/dev/null 2>&1; then H2="listen 443 ssl http2;${V443:+ listen [::]:443 ssl http2;}"; conf > "$CONF"; fi
    if ! nginx -t >/dev/null 2>&1; then
      nginx -t || true; if [ -n "$ant" ]; then cp "$ant" "$CONF"; else rm -f "$CONF" ${LINK:+"$LINK"}; fi
      erro "O nginx recusou a configuração; a anterior foi mantida e os outros sites não foram afetados."; exit 1
    fi
    if [ -n "$ant" ]; then rm -f "$ant"; fi; systemctl reload nginx
  }
  aplicar
  if [ ! -f "$CERT/fullchain.pem" ]; then
    if [ "$DNS_OK" = 1 ]; then
      command -v certbot >/dev/null || apt_instalar certbot
      if [ -n "$EMAIL" ]; then M=(-m "$EMAIL"); else M=(--register-unsafely-without-email); fi
      if certbot certonly --webroot -w /var/www/html -d "$DOMINIO" --non-interactive --agree-tos "${M[@]}" --deploy-hook 'systemctl reload nginx'; then aplicar; ok "HTTPS ativo"
      else av "O certificado não saiu agora. Confira a porta 80 e o DNS e rode de novo."; fi
    else av "Sem HTTPS por enquanto: o site responde 503 até o DNS apontar para cá. Depois, rode de novo."; fi
  else ok "Certificado já existente"; fi
  ok "nginx: $CONF"
else
  CF=/etc/caddy/Caddyfile; T="$(mktemp)"; sed '/# psitalk-inicio/,/# psitalk-fim/d' "$CF" > "$T"
  printf '# psitalk-inicio (gerado por deploy/psitalk-preparar.sh)\n%s {\n\treverse_proxy 127.0.0.1:%s\n}\n# psitalk-fim\n' "$DOMINIO" "$PORTA" >> "$T"
  caddy validate --config "$T" --adapter caddyfile >/dev/null 2>&1 || { rm -f "$T"; erro "O Caddy recusou a configuração; nada foi alterado."; exit 1; }
  cat "$T" > "$CF"; rm -f "$T"; systemctl reload caddy; ok "Caddy configurado (ele cuida do HTTPS)"
fi
if command -v ufw >/dev/null && ufw status 2>/dev/null | grep -q 'Status: active'; then ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; fi

titulo "Cópia diária do banco"
install -m 755 deploy/psitalk-backup.sh /usr/local/bin/psitalk-backup
echo '40 3 * * * root /usr/local/bin/psitalk-backup >> /var/log/psitalk-backup.log 2>&1' > /etc/cron.d/psitalk-backup; chmod 644 /etc/cron.d/psitalk-backup
if /usr/local/bin/psitalk-backup >/dev/null 2>&1; then ok "Cópia feita e agendada (03:40, 14 dias, /var/backups/psi-talk)"; else av "A cópia falhou: rode psitalk-backup para ver o motivo (pg_dump precisa ser da mesma versão do banco ou mais novo)."; fi

titulo "Pronto"
if curl -fsS --max-time 15 "$URL/api/health" >/dev/null 2>&1; then ok "$URL no ar · demonstração em $URL/demo"; else av "$URL ainda não abre de fora (DNS ou HTTPS)."; fi
if [ "$NOVA" = 1 ]; then av "Guarde fora deste servidor a DATA_KEY que está em $CFG. Sem ela, os prontuários não podem ser recuperados."; fi
if [ -s "$DADOS/setup-code.txt" ]; then av "Primeiro acesso: o código de instalação está em $DADOS/setup-code.txt (leia no servidor, como root)."; fi
