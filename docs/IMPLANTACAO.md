# Implantação do psi.talk

`navegador → https://psi.talk.m3d.pro (nginx ou Caddy) → 127.0.0.1:PORTA (serviço psi-talk) → PostgreSQL`

## 1. DNS
Registro A `psi.talk` na zona `m3d.pro`, apontando para o IP da VPS (159.223.22.82, o mesmo dos outros apps). Um certificado `*.m3d.pro` não cobre `psi.talk.m3d.pro`, por isso o script pede um próprio.

## 2. Instalar
Escolha um caminho.

**Pela VPS, como root:**
```
git clone https://github.com/LACibermedicina/psi.talk /opt/psi.talk
cd /opt/psi.talk && bash deploy/psitalk-preparar.sh
```
**Pelo GitHub:** em *Settings > Secrets and variables > Actions*, crie `VPS_SSH_KEY` com a mesma chave usada pelo appet e rode *Actions > deploy > Run workflow*. Depois disso, cada push na `main` atualiza a VPS. Recomendado: crie também `VPS_KNOWN_HOSTS` com a saída de `ssh-keyscan 159.223.22.82`, conferida por você.

Opções do script: `--porta 7100`, `--dominio`, `--email` (Let's Encrypt), `--banco postgresql://…` (para usar um banco externo).

## 3. Credenciais do appet
O psi.talk lê `/etc/m3d/comum.env`. Se estiver vazio e o appet estiver em `/opt/appet`, o script importa as chaves dele. Para fazer à mão:
```
m3d-env importar /opt/appet/server/.env
systemctl restart psi-talk
```
O serviço recebe uma cópia só para ele e aproveita apenas as chaves de IA e do Stripe.

## 4. Primeiro acesso
```
cat /var/lib/psi-talk/setup-code.txt
```
Abra o endereço, informe o código e crie o administrador. **Guarde fora do servidor a `DATA_KEY`** de `/var/lib/psi-talk/config.env`: sem ela os prontuários não podem ser recuperados, nem pelas cópias.

## 5. Compra de créditos
No Stripe, crie um webhook para `https://psi.talk.m3d.pro/api/psitalk/webhook/stripe` com os eventos `checkout.session.completed` e `checkout.session.async_payment_succeeded`. Cole o segredo `whsec_…` em **Saúde mental > Credenciais**. Ele é próprio deste endereço: o do appet não serve.

## Onde fica cada coisa
| Item | Local |
|---|---|
| Código | `/opt/psi.talk` (só leitura para o serviço) |
| Porta, banco e chaves | `/var/lib/psi-talk/config.env` |
| Credenciais comuns | `/etc/m3d/comum.env` |
| Proxy | `/etc/nginx/sites-available/psi.talk.m3d.pro.conf` ou bloco no `Caddyfile` |
| Cópias do banco | `/var/backups/psi-talk` (14 dias) |
| Registros | `journalctl -u psi-talk` |

## Problemas comuns
- **503 pelo domínio:** ainda não há certificado. Confira o DNS e rode o script de novo.
- **502:** o serviço parou. Veja `journalctl -u psi-talk -n 50`.
- **Trocar a porta:** edite `PORT` em `config.env` e rode o script de novo.
