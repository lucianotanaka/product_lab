#!/usr/bin/env bash
# =============================================================================
# deploy_prod.sh — Deploy do Product Lab em produção (CentOS)
#
# Uso:
#   chmod +x deploy_prod.sh
#   ./deploy_prod.sh
#   ./deploy_prod.sh --skip-frontend    # pula build do frontend
#   ./deploy_prod.sh --skip-backend     # pula restart do backend
#
# Requisitos:
#   - Executado no servidor de produção
#   - Repo clonado em /opt/product_lab
#   - Branch: main
#   - Usuário do repo: productlab
#   - Frontend buildado em /var/www/productlab/
# =============================================================================

set -euo pipefail

# ── Configurações ──────────────────────────────────────────────────────────────
REPO_DIR="/opt/product_lab"
REPO_USER="productlab"
FRONTEND_DIR="$REPO_DIR/frontend"
FRONTEND_DIST="$FRONTEND_DIR/dist"
FRONTEND_DEST="/var/www/productlab"
BACKEND_SERVICE="productlab-backend"
BRANCH="main"

SKIP_FRONTEND=false
SKIP_BACKEND=false

# ── Cores para output ──────────────────────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

info()    { echo -e "${CYAN}[INFO]${NC}  $*"; }
ok()      { echo -e "${GREEN}[OK]${NC}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }
header()  { echo -e "\n${CYAN}═══════════════════════════════════════════════════${NC}"; echo -e "${CYAN}  $*${NC}"; echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"; }
run_as_repo_user() {
  local cmd="$1"
  if [[ "$(id -un)" == "$REPO_USER" ]]; then
    bash -lc "$cmd"
  else
    sudo -u "$REPO_USER" bash -lc "$cmd"
  fi
}

# ── Argumentos ─────────────────────────────────────────────────────────────────
for arg in "$@"; do
  case $arg in
    --skip-frontend) SKIP_FRONTEND=true ;;
    --skip-backend)  SKIP_BACKEND=true  ;;
    *) warn "Argumento desconhecido: $arg" ;;
  esac
done

# ── Início ─────────────────────────────────────────────────────────────────────
header "Product Lab :: Deploy de Produção"
info "Iniciado em: $(date '+%Y-%m-%d %H:%M:%S')"
info "Repo: $REPO_DIR"
info "Branch: $BRANCH"
echo ""

# ── 1. Atualizar código do GitHub ──────────────────────────────────────────────
header "1 / 4 — Atualizando código via git pull"

[[ -d "$REPO_DIR" ]] || error "Diretório $REPO_DIR não encontrado."

info "Executando git fetch..."
run_as_repo_user "git -C '$REPO_DIR' fetch --all"

info "Executando git checkout $BRANCH..."
run_as_repo_user "git -C '$REPO_DIR' checkout '$BRANCH'"

info "Executando git pull origin $BRANCH..."
run_as_repo_user "git -C '$REPO_DIR' pull origin '$BRANCH'"
ok "git pull concluído."

# ── 2. Build do frontend ───────────────────────────────────────────────────────
if [[ "$SKIP_FRONTEND" == false ]]; then
  header "2 / 4 — Build do frontend (React/Vite)"

  [[ -d "$FRONTEND_DIR" ]] || error "Diretório $FRONTEND_DIR não encontrado."
  [[ -f "$FRONTEND_DIR/package.json" ]] || error "package.json não encontrado em $FRONTEND_DIR."

  info "Instalando dependências..."
  run_as_repo_user "cd '$FRONTEND_DIR' && npm ci --silent"

  info "Executando build..."
  run_as_repo_user "cd '$FRONTEND_DIR' && npm run build"

  [[ -d "$FRONTEND_DIST" ]] || error "Build falhou — diretório $FRONTEND_DIST não foi gerado."

  info "Copiando arquivos para $FRONTEND_DEST..."
  sudo rm -rf "$FRONTEND_DEST"
  sudo cp -r "$FRONTEND_DIST" "$FRONTEND_DEST"
  sudo chown -R nginx:nginx "$FRONTEND_DEST" 2>/dev/null || sudo chown -R root:root "$FRONTEND_DEST"

  # SELinux context para Nginx servir arquivos estáticos
  if command -v restorecon &>/dev/null; then
    sudo restorecon -R "$FRONTEND_DEST" 2>/dev/null || true
  fi

  ok "Frontend publicado em $FRONTEND_DEST"
else
  warn "Build do frontend pulado (--skip-frontend)."
fi

# ── 3. Dependências do backend ─────────────────────────────────────────────────
header "3 / 4 — Dependências do backend"

VENV="$REPO_DIR/backend/.venv"
REQUIREMENTS="$REPO_DIR/backend/requirements.txt"

[[ -d "$VENV" ]] || error "Virtualenv não encontrado em $VENV."
[[ -f "$REQUIREMENTS" ]] || error "requirements.txt não encontrado."

info "Atualizando pip..."
run_as_repo_user "'$VENV/bin/pip' install -q --upgrade pip"

info "Instalando requirements..."
run_as_repo_user "'$VENV/bin/pip' install -q -r '$REQUIREMENTS'"
ok "Dependências Python atualizadas."

# ── 4. Reiniciar backend ───────────────────────────────────────────────────────
if [[ "$SKIP_BACKEND" == false ]]; then
  header "4 / 4 — Reiniciando backend"

  sudo systemctl restart "$BACKEND_SERVICE"
  sleep 4

  STATUS=$(systemctl is-active "$BACKEND_SERVICE" 2>/dev/null || echo "unknown")
  if [[ "$STATUS" == "active" ]]; then
    ok "Serviço $BACKEND_SERVICE está ATIVO."
  else
    error "Serviço $BACKEND_SERVICE NÃO subiu (status: $STATUS). Verifique: journalctl -u $BACKEND_SERVICE -n 50 --no-pager"
  fi

  info "Recarregando Nginx..."
  sudo systemctl reload nginx
  ok "Nginx recarregado."
else
  warn "Restart do backend pulado (--skip-backend)."
fi

# ── 5. Validação final ─────────────────────────────────────────────────────────
header "Validação"

HEALTH_URL="http://127.0.0.1:8000/api/v1/health"
info "Verificando: $HEALTH_URL"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_URL" 2>/dev/null || echo "000")

if [[ "$HTTP_CODE" == "200" ]]; then
  ok "API respondeu HTTP $HTTP_CODE — backend OK."
else
  warn "API retornou HTTP $HTTP_CODE — verifique o backend."
fi

echo ""
header "Deploy Concluído"
info "Finalizado em: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""
