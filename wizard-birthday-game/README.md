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
- Guitar: `guitarButtons` (6 buttons + pitches) and `puzzles.guitar.rounds` (notes per round + one lyric syllable per note in `words`, highlighted as he plays each note right). Paste your syllables into `words`.
