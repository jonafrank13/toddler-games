# Tiny Flyers

**Play it:** https://jonafrank13.github.io/toddler-games/

Little games for toddlers and young children that work with no internet. Made for long flights and car rides.

Nineteen games in four groups:

### Words and talking
| Game | How it plays |
| --- | --- |
| **Picture cards** | A big picture asks "What is this?". Tap the card to see the word and hear it. 280+ pictures in 13 sets. |
| **Find it** | Each question names the kind of answer: "Find the colour: red", "Find the animal: duck", "Find what we wear: hat". |
| **Baby phone** | Dial any number (or none) and press call. Grandma, Teddy, a robot, a lion and others pick up, chat, and ask simple questions with a pause for the child to answer. |

### Thinking games
| Game | How it plays |
| --- | --- |
| **Shadow match** | A shadow shows who is hiding. Tap the picture that fits. |
| **Odd one out** | Three the same and one different. |
| **Memory pairs** | Flip cards to find two the same. Starts with 2 pairs, grows to 6. |
| **Count with me** | Tap each picture and the voice counts along. |
| **Patterns** \* | What comes next? AB, ABC and ABCD picture patterns, then number patterns and missing numbers. |
| **Number fun** \* | Counting, more or fewer, adding and taking away, then two-digit sums without carrying. |
| **Jigsaw** \* | Drag the pieces into the picture. From 2 pieces up to a 4 × 4 grid. |
| **Maze** \* | Drag the animal to its food with a finger. From 3 × 3 up to 10 × 10. |
| **Block puzzle** \* | Fill the box with all the coloured blocks. Bigger boxes and trickier shapes at higher levels. |

\* Has a level picker: Toddler (2–3), Pre-KG (3–4), LKG (4–5), UKG (5–6), 1st std and 2nd std. Each game remembers its level.

### Make and play
| Game | How it plays |
| --- | --- |
| **Colouring** | 18 detailed drawings (cat, house, rocket, elephant, train, dinosaur and more) and a 10-colour palette. Tap a part to paint it. |
| **Trace and colour** | Follow a dotted outline roughly with a finger; the rest of the picture appears, then colour it with 5 colours. |
| **Little racer** | A 2D race on a three-lane road. Tap a lane to steer, catch stars, reach the flag. |
| **Cooking** | Pick the right ingredients for a dish, stir the pot, cook it, then eat it up. 8 recipes. |
| **Make-up and dress-up** | Lipstick, blush, eye shadow, hair colour and style, skin tone, shirts, stickers, hats and glasses. Wash it all off and start again. |

### Good habits
| Game | How it plays |
| --- | --- |
| **Good or not good** | 30 little scenes about sharing, kindness, saying sorry and thank you, safety, eating well and sleeping on time. Tap 👍 or 👎 and hear why. |
| **My day** \* | Put the day in order: wake up, brush teeth, breakfast, play, lunch, nap, dinner, bath, sleep. |

**Meal and bedtime reminders:** at breakfast, lunch and dinner time a friendly screen says it's time to eat (tap OK). After bedtime a night screen says good night; a grown-up can press and hold to keep playing for 30 more minutes. Times can be changed or turned off in settings.

There are no fail screens: a wrong tap just fades that choice. Every success gets a cheer ("Good job!", "Awesome!", "Great work!"), with confetti for the big ones.
Pictures, drawings, callers, recipes and scenes are remembered per device, so the child sees new ones first; the rest come in a fresh shuffle.

## Languages
The voice can speak **English, Hindi (हिन्दी) or Tamil (தமிழ்)**. Picture-card words, questions and cheers are translated.
Speech uses the voices installed on the device, so a language works offline only if the device has an offline voice for it. Settings show the state for each language on that device: *Works offline*, *Online only* or *Not on this device*.

- Android: Settings → Accessibility → Text-to-speech output → engine settings → Install voice data → Hindi or Tamil.
- iPhone and iPad: Settings → Accessibility → Spoken Content → Voices (Hindi is available; Tamil may not be).

If no voice is available for the language, the words still show in that language and the English voice speaks.

It runs in any modern browser on phones, iPads and computers and can be installed as an app (PWA).
Before a trip, open it once while online and press **Download for offline** on the home screen. Everything (all pictures and drawings) is stored on the device, about 1.4 MB.

## Grown-up settings
Press and hold the slider button (top right) for picture sets, voice language, voice, speed, letter style, number of choices, reminders, and "Show everything again from the start".

## Privacy
No ads, no accounts, no analytics. Stars, levels, settings and the list of pictures already seen are kept only in the browser on that device.

## How it's built
Plain HTML, CSS and JavaScript with no build step.

| File | What it does |
| --- | --- |
| `index.html` | Layout and styles for the home screen, the first games and settings |
| `more.css` | Styles for the newer games and the home sections |
| `app.js` | Shared helpers, speech and languages, cheers, seen-tracking, the first six games, settings, offline download |
| `play.js` | Little racer, Colouring, and Trace and colour |
| `brain.js` | Patterns, Number fun, Jigsaw, Maze and Block puzzle |
| `life.js` | Baby phone, Cooking, Make-up and dress-up, Good or not good, My day, reminders |
| `data.js` | Picture sets: emoji, word and fun line for each picture |
| `drawings.js` | The 18 colouring and tracing drawings as SVG paths |
| `lang.js` | Hindi and Tamil words |
| `assets.js` | Generated list of files to save for offline use |
| `sw.js` | Service worker that keeps everything on the device |
| `img/` | Picture files (Noto Emoji, Apache 2.0) |

When you change files, bump `CACHE` in both `sw.js` and `app.js` (for example `tf-v6`). Devices download the new version in the background and switch to it the next time they show the home screen.

## Credits
Made by [Jona](https://jonafrank13.github.io/), 2026.
Pictures: Noto Emoji by Google (Apache License 2.0). Font: Fredoka (SIL Open Font License). See `LICENSES.md`.
