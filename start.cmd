@echo off
title NABARD site - keep this window open
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is missing. Install it from https://nodejs.org and try again. & pause & exit /b)
node --no-warnings local.mjs
pause
