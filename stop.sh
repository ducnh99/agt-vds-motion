#!/usr/bin/env bash
set -e

echo "========================================"
echo "  VDS Motion - Stopping Local Servers..."
echo "========================================"
echo ""

FOUND=0
for PORT in 3001 3002 3000; do
  PIDS=$(lsof -ti tcp:"$PORT" 2>/dev/null || true)
  if [ -n "$PIDS" ]; then
    echo "[STOP] Killing PID(s) $PIDS on port $PORT..."
    kill -9 $PIDS 2>/dev/null || true
    FOUND=1
  fi
done

if [ "$FOUND" -eq 0 ]; then
  echo "[INFO] No VDS Motion server was running on ports 3001, 3002, or 3000."
else
  echo ""
  echo "[OK] VDS Motion stopped cleanly."
fi
