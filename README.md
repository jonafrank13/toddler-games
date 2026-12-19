# Tiny Flyers

**Play it:** https://jonafrank13.github.io/toddler-games/

Little games for toddlers that work with no internet, made for long flights and car rides.

Nine games, each training a different skill:

| Game | Skill | How it plays |
| --- | --- | --- |
| **Picture cards** | Words | A big picture asks "What is this?". Tap the card to see the word and hear it. |
| **Shadow match** | Shapes | A shadow shows who is hiding. Tap the picture that fits. |
| **Find it** | Listening | One kind of answer per round, named in the question: "Find the colour: red", "Find the shape: circle", "Find the animal: duck". |
| **Memory pairs** | Memory | Flip cards to find two the same. Starts with 2 pairs, grows to 6. |
| **Odd one out** | Spotting | Three the same and one different. Tap the different one. |
| **Count with me** | Numbers | Tap each picture and the voice counts along. |
| **Little racer** | Hand and eye | A 2D race on a three-lane road. Tap a lane to steer, catch stars, pass slow cars, reach the flag. |
| **Colouring** | Colours | Seven line drawings and a 10-colour palette. Tap a part to paint it. |
| **Trace and colour** | Drawing | Follow a dotted outline roughly with a finger; once it's drawn, colour it in with 5 colours. |

There are no fail screens: a wrong tap just fades that picture so the right one is easier to find. Every success gets a cheer ("Good job!", "Awesome!", "Great work!" and more) said aloud, with confetti for the big ones.
Games that grow in difficulty add more pictures after 3 right answers in a row and ease off after 2 misses.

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
| `app.js` | Shared helpers, cheers, the first six games, settings, offline download, install button |
| `play.js` | Little racer, Colouring, and Trace and colour |
| `data.js` | Picture sets: emoji, word and fun line for each picture |
| `assets.js` | Generated list of files to save for offline use |
| `sw.js` | Service worker that keeps everything on the device |
| `img/` | Picture files (Noto Emoji, Apache 2.0) |

When you change files, bump `CACHE` in both `sw.js` and `app.js` (for example `tf-v4`). Devices download the new version in the background and switch to it the next time they show the home screen.

## Credits
Pictures: Noto Emoji by Google (Apache License 2.0). Font: Fredoka (SIL Open Font License). See `LICENSES.md`.
