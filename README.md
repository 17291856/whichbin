# WhichBin ("Which bin?")

Type what you are holding. Get the bin, the prep step, and an honest "not sure".
A tiny neural network that trains in your browser. No server, no account, works offline.

Live demo: open `index.html` (or the GitHub Pages link in the Devpost entry).
Built for Arbiter Hacks V1, Rethinking Waste track.

## Why
Putting the wrong thing in the recycling bin contaminates the load. People guess, because the rules
are confusing and different in every city. WhichBin answers fast, shows the prep step
("rinse it", "tape the ends"), and says "not sure" instead of guessing.

## How it works
- `core.js`: hashed character n-gram features -> 40 tanh units -> softmax over 5 bins, written from scratch, trained with SGD in about 0.3 s.
- Exact-match rules beat the model. A rule pack is a small JSON file (bin names + rules), so a city could ship its own.
- Pressing "wrong?" stores your correction on your device and retrains instantly. Nothing is uploaded.
- It abstains when its top probability is below 0.6 or no training item looks similar.
- English and Traditional Chinese interface and items.

## Honest numbers (run `node test.js`)
- 376 training items, hand-labelled by one person in a generic curbside style. Not an official dataset.
- 5-fold cross-validation on items the model had never seen: about 67% (random is about 23%). When it chose to answer: about 82% (256 of 376 items).
- 44 fresh variants written afterwards (spelling variants and near-neighbours): about 89%. This is the friendlier number.
- The page can re-measure all of this in your browser ("How accurate is it?").
- Bin names and rules are examples (the Taiwan-style pack only renames bins). Confirm with your local authority.

## AI disclosure
Written with Claude (an AI assistant). The data labels were written by the AI and have not been reviewed by a waste authority.

## Run
```
node test.js        # model tests
open index.html     # or serve the folder with any static server
```
License: MIT
