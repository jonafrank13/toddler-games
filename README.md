# Tiny Flyers

**Play it:** https://jonafrank13.github.io/toddler-games/

Little games for toddlers that work with no internet, made for long flights and car rides.

- **Picture cards**: a big picture asks "What is this?". Tap the card to see the word and hear it said aloud.
- **Shadow match**: a shadow shows who is hiding. Tap the picture that fits. It starts with 2 choices and grows to 4.

It runs in any modern browser on phones, iPads and computers and can be installed as an app (PWA).
Before a trip, open it once while online and press **Download for offline** on the home screen.

## Grown-up settings
Press and hold the slider button (top right) for picture sets, voice, speed, letter style and the number of choices.
Voices come from the device itself, so they work offline. Check with aeroplane mode on before you fly.

## Privacy
No ads, no accounts, no analytics. Stars and settings are kept only in the browser on that device.

## How it's built
Plain HTML, CSS and JavaScript with no build step.

| File | What it does |
| --- | --- |
| `index.html` | Layout and styles for the home screen, both games and settings |
| `app.js` | Game logic, speech, offline download, install button |
| `data.js` | Picture sets: emoji, word and fun line for each picture |
| `assets.js` | Generated list of files to save for offline use |
| `sw.js` | Service worker that keeps everything on the device |
| `img/` | Picture files (Noto Emoji, Apache 2.0) |

When you change files, bump `CACHE` in both `sw.js` and `app.js` (for example `tf-v2`) so devices pick up the new version.

## Credits
Pictures: Noto Emoji by Google (Apache License 2.0). Font: Fredoka (SIL Open Font License). See `LICENSES.md`.
