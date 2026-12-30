#!/usr/bin/env bash
# Instalação sem Docker, em um servidor Debian/Ubuntu. Rode como root, de dentro da pasta do projeto.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "rode como root" >&2; exit 1; }
command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || { echo "Instale o Node 22 ou superior antes (https://nodejs.org)." >&2; exit 1; }
command -v npm >/dev/null || { echo "npm não encontrado" >&2; exit 1; }
id psitalk >/dev/null 2>&1 || useradd --system --home /opt/psi-talk --shell /usr/sbin/nologin psitalk
mkdir -p /opt/psi-talk /var/lib/psi-talk /etc/psi-talk
cp -a . /opt/psi-talk/ && cd /opt/psi-talk && npm install --omit=dev
npm install -g oxmgr                                    # gerenciador de processos
chown -R psitalk:psitalk /var/lib/psi-talk; chmod 700 /var/lib/psi-talk
oxmgr validate /opt/psi-talk/deploy/oxmgr/oxfile.toml
cp deploy/oxmgr/psi-talk-oxmgr.service /etc/systemd/system/ && systemctl daemon-reload && systemctl enable --now psi-talk-oxmgr
echo "Pronto. Código de instalação: journalctl -u psi-talk | grep INSTALAÇÃO   — abra http://IP-DO-SERVIDOR:3000 (ou publique atrás do Caddy)."
