# Rank 1 prep

A preparation site for the RBI Grade A (General) exam. The Reasoning section is ready. The other sections of the paper are listed on the Grade A page and are not built yet.

It is a plain static site: no build step, no server, no account. Open `index.html`, or run `npm start` and open the address it prints.

## What is in it

- **A map of 21 stops** in four lines: quick marks, figure it out, puzzles, read and judge.
- **Each stop** has a model to play with, a Concepts page, one-line rules, and drills at three levels.
- **Questions**: inequality, syllogism, coding, series, words, machine input, direction, relations, ranking and data sufficiency are generated, so every round is new. There are 293 puzzle sets and 171 written critical reasoning questions.
- **Build a set** mixes topics. **Mocks** follow the Grade A and Grade B patterns.
- **A report after every set**: total time, time for each question against a target, and the question itself on tap.

## Progress

Progress is kept in the browser (localStorage, with a second copy in IndexedDB). It stays when the browsing history is cleared. Clearing cookies and site data erases it, so the Progress page can save a file and restore from it. In Chrome and Edge on a computer it can also keep that file up to date by itself.

## Files

| Path | What it holds |
| --- | --- |
| `js/engine.js`, `js/engine2.js` | Question generators. A question is rebuilt from a short key such as `n:dir:2:12345` |
| `data/judge.js`, `data/judge2.js` | Written questions. Add new ones at the end only: saved mistakes point to them by number |
| `data/puzzles.js`, `data/puzzles2.js` | Puzzle sets. The second file is made by `node tools/make-puzzles.js` |
| `data/stops.js`, `data/notes.js` | Topics, rules and concept pages |
| `js/board.js`, `js/board-ui.js` | Clue checker and puzzle board |
| `js/store.js` | Progress, copies and the progress file |
| `js/session.js` | Drills, puzzle sets, mocks and the report |
| `js/pages.js` | Pages and navigation |

## Tests

`npm test` works out the answers a second way: it reads the question text, tries all the cases and compares. It also checks that every puzzle has exactly one arrangement and that questions saved by the first version still open. The browser tests run when Playwright is installed.

```
PLAYWRIGHT=/path/to/playwright CHROME=/path/to/chrome npm test
```

`node tools/make-puzzles.js row` prints new sets for one layout without writing them.
Two sets in `data/puzzles2.js` had wording corrected after the file was made (`n2-group-unc-1`, `n3-group-unc-1`), so running the tool again changes a few of their options.

## Put it on the web

In the repository settings on GitHub, open **Pages** and choose the `main` branch and the root folder. GitHub serves Pages from a private repository only on a paid plan.
