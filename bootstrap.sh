#!/usr/bin/env bash
set -euo pipefail

echo "=================================================================="
echo "  SIGMASPIRE v2.0 — ENTERPRISE MONOREPO & CITADEL BOOTSTRAP"
echo "=================================================================="

# 1. Create Complete Monorepo Directory Tree
mkdir -p \
  apps/web/src/app/\(dashboard\)/{studio,command-center,options-lab,terminal} \
  apps/web/src/app/\(sigmaspire-hq\)/{staff-gate,citadel} \
  apps/web/src/components/{dag,three,war-room,options-lab} \
  apps/api/app/{core,schemas,routers,seeds} \
  apps/engine/{backtest,workers,adapters} \
  apps/citadel-ai \
  packages/db/migrations \
  infra/{nginx/conf.d,terraform} \
  tests

# 2. Generate Cryptographic Keys if .env does not exist
if [ ! -f .env ]; then
  echo "[1/4] Generating AES-256-GCM Master KMS Key & Citadel HMAC Key..."
  MASTER_KEY_HEX=$(python3 -c "import secrets; print(secrets.token_hex(32))")
  CITADEL_HMAC=$(python3 -c "import secrets; print(secrets.token_hex(32))")
  DB_PASS=$(python3 -c "import secrets; print(secrets.token_urlsafe(24))")

  cat <<EOF > .env
POSTGRES_PASSWORD=${DB_PASS}
QUANTRA_MASTER_KMS_KEY_HEX=${MASTER_KEY_HEX}
CITADEL_HMAC_KEY=${CITADEL_HMAC}
SIGMASPIRE_ADMIN_TOTP_SECRET=JBSWY3DPEHPK3PXP
NEXT_PUBLIC_ADMIN_HOST=citadel.sigmaspire.internal
EOF
  echo "      -> Created .env with 256-bit AES-GCM vault keys."
fi

# 3. Boot TimescaleDB & Redis Streams
echo "[2/4] Starting TimescaleDB (PostgreSQL 16 + RLS) & Redis 7.2 Streams..."
docker compose up -d redis timescaledb

# 4. Run Vectorized Parity & SEBI Compliance Pytest Suite
echo "[3/4] Running Polars + Numba JIT Parity & SEBI Cost Engine Tests..."
pytest tests/ -v

echo "[4/4] Starting Full SigmaSpire Stack (Public SaaS + Cloaked Citadel)..."
docker compose up -d --build

echo "=================================================================="
echo "  DEPLOYMENT READY:"
echo "  • Public SaaS Portal:     https://app.sigmaspire.in"
echo "  • Staff Citadel Portal:   https://citadel.sigmaspire.internal/staff-gate"
echo "    (Accessible strictly via Whitelisted Staff WireGuard VPN IP)"
echo "=================================================================="
