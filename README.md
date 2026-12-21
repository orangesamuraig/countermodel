<p align="center">
  <img src="public/icons/icon-192.png" width="96" alt="Countermodel app icon">
</p>

<h1 align="center">Countermodel</h1>

<p align="center">
  A trainer for proving first-order logic arguments invalid.<br>
  Build a model by tapping, check it instantly, and get endless new arguments by domain size (1, 2 or 3).<br>
  Installs full screen on your phone.
</p>

<p align="center">
  <a href="https://orangesamuraig.github.io/countermodel/"><b>Open the app →</b></a>
</p>

<p align="center">
  <img src="screenshots/home.png" width="180" alt="Home screen with the daily goal, daily argument and endless mode">
  <img src="screenshots/endless.png" width="180" alt="A freshly generated argument with the model builder">
  <img src="screenshots/fail.png" width="180" alt="Feedback explaining why each line is true or false">
  <img src="screenshots/solved.png" width="180" alt="A solved argument with the ⊭ stamp">
  <img src="screenshots/pass.png" width="180" alt="The result sheet with each line explained">
  <img src="screenshots/sets.png" width="180" alt="Problem sets">
  <img src="screenshots/learn.png" width="180" alt="The Learn tab">
</p>

## What it is

An argument is invalid when some model makes every premise true and the conclusion false. That model is a **countermodel**. Countermodel turns building them into a quick, tap-based practice habit, the same way the LSAT logic games trainer does for logic games.

You pick the domain size, say which object each constant names, and tap objects (or pairs of objects) into each predicate's extension. The app evaluates every line and tells you, in plain words, why each one comes out true or false.

## Modes

| Mode | What it is |
| --- | --- |
| **Endless** | Brand-new arguments generated on the spot, back to back, by **domain size 1, 2 or 3**: the smallest countermodel has exactly that many objects. It never runs out. |
| **Daily argument** | One generated argument a day, the same all day, worth double XP. |
| **Problem sets** | 36 hand-picked arguments: a 10-problem practice set, the 10 course-sheet questions, and 16 drills. Your in-progress models are saved. |
| **Symbolize** | 60 English sentences to translate into predicate logic, in five sets: names and connectives; all, some, no; tricky words like *only* and *unless*; relations; identity and counting. Type with a symbol keypad, ASCII (`->`, `&`, `~`) or textbook shorthand (`Fx`, `Rxy`). Any equivalent formula counts: the app compares yours with the answer key in every small model, and when they differ it shows a situation where the sentence and your formula disagree. |
| **Learn** | The four-step method, the seven tricks that solve most problems, and the common symbolizing patterns. |

## How random arguments are made

The generator in `src/lib/generator.js` builds each argument from about 60 formula patterns: universal and existential statements, conditionals, biconditionals, relations with quantifier order and symmetry or transitivity, constants, and identity. Then it checks every candidate with a brute-force model search and keeps it only if all of these hold:

- **It is invalid.** The solver finds an actual countermodel, at most 3 objects.
- **It looks valid.** The conclusion is true in at least half of the small models where the premises are true, so it isn't obviously broken.
- **No filler.** No premise is a tautology, the conclusion isn't one of the premises, every premise shares a letter with the conclusion, and the conclusion only uses letters that appear in the premises.

Difficulty is **measured** from the result, not guessed from the pattern. The score counts the size of the smallest countermodel, how rare countermodels are, binary relations, nested quantifiers, identity, constants and the number of premises. In Endless you pick the domain size, and the generator keeps only arguments whose smallest countermodel has exactly that many objects.

Generation runs in a Web Worker, and the next argument is pre-built while you solve the current one, so there's no waiting.

## Features

- **Tap-to-build model board.** A domain of 1 to 5 objects, constant pickers, toggles for one-place predicates, and a matrix for relations.
- **Line-by-line explanations.** For example: "Fails at x = 1: ∃y T(y, 1) is false. No object works for y."
- **Live truth values.** An optional mode that shows each line's value as you build, for half XP.
- **Three hints.** Name the trick, give the smallest domain size, then load a full countermodel.
- **Minimality check.** It tells you when no smaller countermodel exists, or that a smaller one does.
- **Progress.** XP, levels and ranks (Novice up to Tarski), a daily goal, day streaks, a weekly chart and 12 badges.
- **Look and feel.** Arguments are typeset like a textbook exercise in STIX Two, with truth values marked in the margin. The interface is quiet graphite with one ink-blue accent, and a ⊭ stamp marks a solved argument. Light, Dark and Auto themes, with sounds and haptics.
- **Works offline** after the first visit, through a service worker.

## Put it on your phone

**iPhone:** open **https://orangesamuraig.github.io/countermodel/** in **Safari**, tap **Share**, then **Add to Home Screen**, then **Add**.
**Android:** open it in **Chrome**, tap the **⋮** menu, then **Add to Home screen** or **Install app**.

It launches full screen, like a regular app. Progress is saved on your device in the browser's local storage.

## Tech stack

- **React 18** and **Vite 5**
- **Tailwind CSS 3** for styling, with the color tokens as CSS variables
- **Framer Motion** for animation, **Lucide** for icons
- **Instrument Sans** for the interface and **STIX Two Text** for formulas, bundled through Fontsource, with logic symbols cut from STIX Two Math
- The logic engine (parser, evaluator, explainer, model search and generator) is plain JavaScript with no dependencies

## Project structure

```
src/App.jsx                     Tabs, theme, saved progress
src/components/Home.jsx         Daily goal, daily argument, continue, endless
src/components/Solve.jsx        Loads or generates an argument; the board, checking, hints, results
src/components/ModelBuilder.jsx Tap-to-build domain, constants and extensions
src/components/Sets.jsx         Problem sets
src/components/Learn.jsx        Method and tricks
src/components/Progress.jsx     Level, stats, badges, settings
src/lib/logic.js                Parser, evaluator, explanations, countermodel search
src/lib/generator.js            Random argument generator and difficulty scoring
src/lib/sentences.js            Symbolization sentences, keys and answers
src/lib/symbolize.js            Reads typed formulas and checks them against the answer key
src/lib/gen.worker.js           Runs the generator off the main thread
src/lib/genClient.js            Worker client with pre-building
src/lib/problems.js             The 36 hand-picked arguments and the seven tricks
scripts/test-logic.mjs          Checks every argument and 75 generated ones
```

## Develop and deploy

```bash
npm install
npm run dev      # local dev server
npm test         # every built-in and generated argument has a countermodel
npm run build    # production build in dist/
npm run deploy   # build and publish dist/ to the gh-pages branch
```

GitHub Pages serves the app from the `gh-pages` branch.

## License

GPL-3.0. See [LICENSE](LICENSE).
