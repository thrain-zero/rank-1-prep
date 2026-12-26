# Rank 1 prep

A preparation site for the RBI Grade A (General) exam. The Reasoning, Quant and English sections are ready. The other sections of the paper are listed on the Grade A page and are not built yet.

It also holds a separate section for the GATE CSE 2027 exam in `gate-cse/`: C programming, data structures, algorithms, mathematics and general aptitude, from zero. See [GATE CSE](#gate-cse) below.

It is a plain static site: no build step, and no account needed. Open `index.html`, or run `npm start` and open the address it prints.

## What is in it

- **The home page** has one card for each exam. Everything for RBI Grade A is inside `#rbi-grade-a`: the days left, the paper as a line that turns red as stops are cleared, the three sections, the latest reports and the plan to exam day.
- **Three maps, 72 stops.** Reasoning has 21 stops: quick marks, figure it out, puzzles, read and judge. Quant has 27: quick marks, money and shares, rate, shape and chance, data. English has 24: grammar, words, sentences, passages.
- **Each stop** has a model to play with, a Concepts page, one-line rules, and drills at three levels.
- **Questions**: inequality, syllogism, coding, series, words, machine input, direction, relations, ranking and data sufficiency are generated, so every round is new. There are 293 puzzle sets and 171 written critical reasoning questions.
- **Quant questions**: 393 question types and 37 kinds of data set (tables, bar and line graphs, pie charts, caselets, mixed sets), all generated with new numbers every time. Each stop lists every type, solved, and the formulas to know.
- **English questions**: about 3,400 questions, all written for this site: 269 grammar sentences, 197 words, 81 idioms, 72 phrasal verbs, fillers, links, orders, and 63 passages and main idea texts. Each stop lists its words with meanings, or its questions solved.
- **Build a set** mixes topics. **Mocks** follow the Grade A and Grade B patterns.
- **A report after every set**: total time, time for each question against a target, and the question itself on tap.

## Progress

Progress is kept in the browser (localStorage, with a second copy in IndexedDB). It stays when the browsing history is cleared. Clearing cookies and site data erases it, so the Progress page can save a file and restore from it. In Chrome and Edge on a computer it can also keep that file up to date by itself.

Each person can set a daily time goal and change it at any time. The site counts the time it is open in front of the person and stops when the tab is hidden or nothing is touched for 5 minutes (10 minutes in a set). The time is stored for each day and each device, so joining two copies never counts a minute twice.

**On all devices.** People who sign in with Google on the Progress page get their progress on every device. It is optional. Each save goes to the browser first; the copy is sent every 2 minutes and when the page is left, and copies from different devices are joined. The service stores the Google account number, name, email and progress (`privacy.html`). GATE CSE progress is not synced.

## Files

| Path | What it holds |
| --- | --- |
| `js/engine.js`, `js/engine2.js` | Question generators. A question is rebuilt from a short key such as `n:dir:2:12345` |
| `data/judge.js`, `data/judge2.js` | Written questions. Add new ones at the end only: saved mistakes point to them by number |
| `data/puzzles.js`, `data/puzzles2.js` | Puzzle sets. The second file is made by `node tools/make-puzzles.js` |
| `data/stops.js`, `data/notes.js` | Topics, rules and concept pages |
| `js/quant.js`, `js/quant2.js`, `js/quant3.js` | Quant generators. Keys: `q:percent:change:12345` for a question, `d:table:plain:12345:0` for the first question of a data set. New types can be added freely. Changing a type changes the questions that people saved |
| `data/quant.js` | Quant map, rules, formulas and concept pages |
| `js/qtoys.js` | The models on the Quant stops |
| `data/en-*.js` | English sentences, words and passages. Add new ones at the end of a list only: saved mistakes point to them by number. `CLASH`, `IDNO`, `PHNO` and `SWNO` name choices that must never stand together, because both could be right |
| `js/english.js` | Makes the English questions. Keys: `e:idioms:12i:12345` for a question, `r:longread:3p:12345:0` for the first question of a passage |
| `data/english.js`, `js/etoys.js` | English map, rules and concept pages, and the models on the stops |
| `js/board.js`, `js/board-ui.js` | Clue checker and puzzle board |
| `js/store.js` | Progress, copies and the progress file |
| `js/time.js` | Daily goal, time on the site and the Your time page |
| `js/session.js` | Drills, puzzle sets, mocks and the report |
| `js/pages.js` | Pages and navigation |
| `js/sync.js` | Google sign-in and sync. Loads last; the site works without it |
| `worker/` | The sync service: a Cloudflare Worker and its D1 tables |

## GATE CSE

`gate-cse/index.html` is its own page with its own scripts. It uses `css/site.css` and `js/time.js` from the main site, and nothing else. Its progress is kept apart: the names in localStorage start with `gate-`, and it has its own database and its own progress file (`gate-cse-progress.json`).

- **The same pages as RBI Grade A, in the same order.** The start page has the paper as a line that turns red, the sections, the latest reports and the way to exam day. `#computer-science` and `#aptitude` each hold one map, and `#mathematics` one map for each part. `test/ui-gate.test.js` compares the layout of both exams.
- **Three sections, 116 stops.** Computer science has 31 stops in 6 lines: foundations (no computer science needed), C, C inside memory, data structures, algorithms, graphs. General aptitude has 32 stops in 6 lines: verbal, numbers, series and chance, shape and data, reasoning, space. Together these cover the whole official aptitude syllabus. Mathematics is one section with 53 stops in four parts, the whole official syllabus of engineering mathematics: discrete mathematics (30 stops in 7 lines: logic, sets and relations, groups, counting, recurrences, graphs, tours and colours), linear algebra (7), calculus (7), probability and statistics (9). Each stop names the stops to know first.
- **Each stop** has a step-by-step model, a lesson from zero, rules, every kind of question solved, and drills at three levels.
- **Questions**: computer science has 310 generated kinds and 124 written ones, in the three GATE forms (MCQ, MSQ and typed number). General aptitude has 325 kinds and 128 written ones, all with four options and one answer, as in the official CS papers of 2022 to 2026. Discrete mathematics has 337 kinds and 120 written ones, the rest of mathematics 254 kinds and 94 written ones, in all three forms. They are made for this site. They are not past papers.
- **The study plan** (`#plan`) covers every subject of the CS paper, also those that are not built yet. It starts from today each time, shares out the days that are left, and keeps the hours and the ticks with the progress.
- **Tests** use the GATE marks: a wrong MCQ costs a third of its marks, and a wrong MSQ or number costs nothing. One of them is a general aptitude test (10 questions, 15 marks) and one a mathematics test (15 questions, 25 marks).

| Path | What it holds |
| --- | --- |
| `gate-cse/js/core.js` | Seeded random numbers, question shapes, drawings |
| `gate-cse/js/gen-*.js` | Generators. Key: `g:stop:level:kind:seed`, where kind is the place in its level |
| `gate-cse/data/written.js` | Written questions. Key: `w:stop:number:seed` |
| `gate-cse/data/stops.js`, `gate-cse/data/notes.js` | Map, rules and lessons |
| `gate-cse/data/plan.js` | Subjects of the study plan: order, marks, hours, topics. Add topics at the end of a list only, because ticks are stored by position |
| `gate-cse/js/plan.js` | Shares out the days, and the Plan page |
| `gate-cse/js/ga-*.js` | General aptitude: `ga-core` and `ga-draw` hold shared parts and drawings, `ga-verbal`, `ga-read`, `ga-list` words and texts, `ga-quant`, `ga-data` numbers and charts, `ga-reason`, `ga-space` the rest |
| `gate-cse/data/stops-ga.js`, `notes-ga.js`, `written-ga.js` | Map, lessons and written questions of general aptitude |
| `gate-cse/js/dm-*.js` | Discrete mathematics: `dm-core` holds shared parts (formulas, truth tables, pictures of graphs), the others the questions |
| `gate-cse/data/stops-dm.js`, `notes-dm.js`, `notes-dm2.js`, `written-dm.js` | Map, lessons and written questions of discrete mathematics. A line with `track: 'ma'` belongs to the Mathematics section, and its `part` says to which part |
| `gate-cse/js/em-*.js` | Linear algebra (`em-lin`, `em-eig`), calculus (`em-calc`, `em-area`), probability and statistics (`em-prob`, `em-dist`). `em-core` holds matrices, polynomials, fractions and graphs |
| `gate-cse/data/stops-em.js`, `notes-em.js`, `notes-em2.js`, `notes-em3.js`, `written-em.js` | Their map, lessons and written questions |
| `gate-cse/js/toys.js`, `toys-ga.js`, `toys-dm.js`, `toys-em.js` | The models |
| `gate-cse/js/store.js`, `session.js`, `pages.js` | Progress, drills and tests, pages |

Saved mistakes hold only the key. So add new kinds and new written questions **at the end** of their list only, and never change an old one. The lists of written items inside a `ga-*`, `dm-*` or `em-*` kind stay as long as they are, because their length decides which item a key opens. Put new items into a new kind. `test/gate-keys.test.js` checks this; after adding, run `UPDATE=1 node --test test/gate-keys.test.js`.

## Tests

`npm test` works out the answers a second way: it reads the question text, tries all the cases and compares. It also checks that every puzzle has exactly one arrangement and that questions saved by the first version still open. For Quant, `test/quant/` holds a separate solver for every question type and every kind of data set: exactly one of the five options may pass. For English, `test/english.test.js` puts every answer back into its sentence, order or passage. `test/english-keys.json` holds the questions as they are now; after adding new ones, run `WRITE_KEYS=1 node --test test/english.test.js`. `SEEDS=300 npm test` checks more questions of each type. The browser tests run when Playwright is installed.

For GATE, `test/gate-c.test.js` compiles every generated C program, every program in the lessons and the written questions with `gcc` and compares the real output (skipped when there is no `gcc`). `test/gate-answers.test.js` works out the other answers a second way, and `test/gate-toys.test.js` does the same for the models. `test/gate-ga.test.js` does both for general aptitude: `test/ga-solve-num.js` and `test/ga-solve-mind.js` read each question from its words and its picture and solve it again, for example by trying every seating, folding the paper or folding the net. `test/gate-dm.test.js` does the same for discrete mathematics with `test/dm-solve-*.js`: they read the formulas, tables and drawn graphs and try all cases. `test/gate-em.test.js` does it for the rest of mathematics with `test/em-solve-*.js`: they multiply matrices back, measure slopes and areas by numbers and list all cases of a chance. `ROUNDS=100` checks more.

```
PLAYWRIGHT=/path/to/playwright CHROME=/path/to/chrome npm test
```

The sync tests also need Miniflare 4 (`MINIFLARE=/path/to/miniflare`). They run the real worker with a test database and never touch the live one.

`node tools/make-puzzles.js row` prints new sets for one layout without writing them.
Two sets in `data/puzzles2.js` had wording corrected after the file was made (`n2-group-unc-1`, `n3-group-unc-1`), so running the tool again changes a few of their options.

## Put it on the web

In the repository settings on GitHub, open **Pages** and choose the `main` branch and the root folder. GitHub serves Pages from a private repository only on a paid plan.
