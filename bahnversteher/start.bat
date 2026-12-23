@echo off
cd /d "%~dp0"
echo Starting BahnVersteher local server on http://127.0.0.1:3456 ...
start "" "http://127.0.0.1:3456"
node server.js
