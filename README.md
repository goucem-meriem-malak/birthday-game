# Wizard's Birthday Mystery

A mobile-first pixel birthday game. Vanilla HTML/CSS/JS, no install, works offline.

## Run locally
- Windows: double-click `start.bat`. Mac/Linux: `sh start.sh`.
- It starts a local server (python3, or `npx serve` as a fallback) and opens http://localhost:8080.
- Why localhost: browsers only allow the microphone (candle blowing) on `localhost` or `https`, not on a plain `file://` page. Without the mic the game still works through the "Tap to blow" button.

## Deploy free (send him a link)
- Netlify Drop: drag the whole `wizard-birthday-game` folder onto the Netlify Drop page. You get an https link.
- Or GitHub Pages: push the folder to a repo, then Settings > Pages > deploy from the main branch.




## Edit things (all in `config.js`)
- Messages, dialogue, birthday message and signature: `finale`, `cake`, `poison`, `hubTaunt`.
- Answers and hints: `puzzles.honey.answer`, `puzzles.lock.answer`, and the hint texts next to them.
- Fail teases: the `teases` list (add as many as you like).
- Guitar riff: `guitarRiff` (list of pad indexes 0 to 3, 6 to 8 notes). The placeholder is NOT the real song: replace it with the riff, one pad per note (`padNotes` sets the 4 pitches to match). `padNotes` sets the 4 pad pitches.
