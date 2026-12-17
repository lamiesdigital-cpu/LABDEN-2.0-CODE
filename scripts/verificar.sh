#!/usr/bin/env bash
set -euo pipefail

echo "==> Lint"
npm run lint

echo "==> Typecheck"
npm run typecheck

echo "==> Tests"
npm run test

echo "==> Verificación local OK"
