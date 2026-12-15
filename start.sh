#!/bin/sh
cd "$(dirname "$0")"
URL=http://localhost:8080
( sleep 1; (command -v open >/dev/null 2>&1 && open "$URL") || (command -v xdg-open >/dev/null 2>&1 && xdg-open "$URL") ) &
if command -v python3 >/dev/null 2>&1; then python3 -m http.server 8080; else npx serve -l 8080 .; fi
