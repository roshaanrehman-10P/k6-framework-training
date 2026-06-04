@echo off
REM ─────────────────────────────────────────────────────────────────────────────
REM run.bat — Local test runner for Windows
REM Usage:
REM   run.bat                     → dev environment, load scenario
REM   run.bat staging             → staging, load scenario
REM   run.bat staging stress      → staging, stress scenario
REM ─────────────────────────────────────────────────────────────────────────────

SET ENV=%1
SET SCENARIO=%2

IF "%ENV%"==""      SET ENV=dev
IF "%SCENARIO%"=="" SET SCENARIO=load

echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   K6 Framework Runner
echo   Environment : %ENV%
echo   Scenario    : %SCENARIO%
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

IF NOT EXIST reports mkdir reports

k6 run --env ENV=%ENV% scenarios/%SCENARIO%.js

IF %ERRORLEVEL% EQU 0 (
    echo   ✅ PASSED - All thresholds met
) ELSE IF %ERRORLEVEL% EQU 99 (
    echo   ❌ FAILED - Thresholds breached
) ELSE (
    echo   ⚠️  ERROR - Script error
)
