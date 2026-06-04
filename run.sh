#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# run.sh — Local test runner
# Usage:
#   ./run.sh                        → dev environment, load scenario
#   ./run.sh staging                → staging, load scenario
#   ./run.sh staging stress         → staging, stress scenario
#   ./run.sh prod load              → prod, load scenario
# ─────────────────────────────────────────────────────────────────────────────

ENV=${1:-dev}
SCENARIO=${2:-load}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT="reports/results_${ENV}_${SCENARIO}_${TIMESTAMP}.json"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  K6 Framework Runner"
echo "  Environment : $ENV"
echo "  Scenario    : $SCENARIO"
echo "  Report      : $REPORT"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

mkdir -p reports

k6 run \
  --env ENV=$ENV \
  --out json=$REPORT \
  scenarios/$SCENARIO.js

EXIT_CODE=$?

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $EXIT_CODE -eq 0 ]; then
  echo "  ✅ PASSED — All thresholds met"
elif [ $EXIT_CODE -eq 99 ]; then
  echo "  ❌ FAILED — Thresholds breached (exit 99)"
else
  echo "  ⚠️  ERROR  — Script error (exit $EXIT_CODE)"
fi
echo "  Results saved to: $REPORT"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

exit $EXIT_CODE
