# Knightian Uncertainty vs. Risk: 30-minute presentation

Slide-style web presentation (HTML, CSS and JS, no build step) for GitHub Pages.
The $5M Fund game is embedded from its own repository (`eduardo-lopez-17/juego-5m`) and is not modified here.
Both sites are served from `eirenehome.me` (http), so the game is embedded from the same origin: `/juego-5m/game/`. Opened locally, the page loads it from `http://eirenehome.me/juego-5m/game/`.

## Use
- Open `index.html` (or the GitHub Pages URL).
- **→ / Space / PageDown**: next slide. **← / PageUp**: previous slide. **Home / End**: first / last.
- **P**: presentation mode (full screen, controls hide; move the mouse to the bottom to show them).
- **F**: full screen only. **S**: start / stop the timer. **?**: shortcuts.
- Timer: Start, Stop, Reset. It shows whether you are ahead of or behind the 30-minute plan for the current slide, and it survives a page reload.
- `#7` at the end of the URL jumps to slide 7.
- `?room=NAME` picks the game room (default `class`). The QR code on the Hook slide and the embedded game use the same room.

## Timetable
| Min | Segment | Speaker | Slides |
|---|---|---|---|
| 00–05 | AI Transparency & Prep Disclosure | Hayato | 1–4 |
| 05–10 | Hook & Problem Statement | Krishiv | 5–6 |
| 10–18 | Applied Analysis & Frameworks | Chloe | 7–11 |
| 18–24 | Interactive Class Activity | Angel | 12 |
| 24–27 | Entrepreneurial Playbook | Hayato | 13–14 |
| 27–30 | Q&A (sources: Hayato) | Everyone | 15 |

Per-slide timing lives in each slide's `data-min` attribute in `index.html`.

## Publish on GitHub Pages
Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Files
- `index.html`: all slides
- `css/style.css`: design
- `js/deck.js`: navigation, timer, presentation mode, game embed, QR code
- `js/qrcode.js`: QR code generator (MIT, Kazuhiko Arase)
