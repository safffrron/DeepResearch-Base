# DeepResearch-Base

Deep learning research, from the base up: long, interactive explainers, written as I learn.

The site is plain HTML, CSS and JavaScript, built into `docs/` by one script with no dependencies.

## Preview it

```bash
npm run dev
```

Then open http://localhost:4173/DeepResearch-Base/. It rebuilds whenever you save a file.
`npm run build` builds once.

## Write a chapter

1. Find the chapter in `content/site.mjs`. Its address gives you the file name.
2. Create `content/chapters/<topic>/<chapter>.html`, for example
   `content/chapters/foundations/linear-algebra.html`.
3. Write the body as HTML. The title, the landscape, what it builds on, the contents list, the parts
   to tick off, the links to the next chapter and the footer are added for you. The chapter now
   counts as written everywhere.
4. Give each section of the outline a heading, with its name in small letters and dashes as the id:
   "Open sets and compactness" is `<h2 id="open-sets-and-compactness">`. Search leads there.
5. Say which topics of the outline a heading explains, as in
   `<h3 data-covers="Cholesky factorisation">`, with `; ` between several. Search jumps straight there.
6. End with questions, at least one about every section. They come back when that section fades. The
   build tells you which sections and topics have no heading or no question yet.

`content/template.html` shows every part a chapter can use, and
http://localhost:4173/DeepResearch-Base/template/ shows how each one looks:

| Part | Markup |
| --- | --- |
| Section (listed in the contents) | `<h2 id="name">Title</h2>` |
| Math in a sentence, on its own line | `$x^2$`, `$$x^2$$`, with `A\T` for a transpose and `\norm{x}` for a norm (the list is in `src/js/chapter.js`) |
| Part of an equation tied to a word | `\term{q}{Q}` in the equation, `<span class="term" data-term="q">query</span>` in the text |
| Side note | `<span class="side">…</span>` inside a paragraph |
| Definition, theorem, proof | `<div class="statement">`, with the proof in `<details>` |
| Question to answer from memory | `<details data-about="id-of-its-section">` inside `<div class="recall">` |
| Interactive figure | `<figure class="fig" data-figure="name">` |
| Problem | `<div class="problem">`, with a title in `<h4>` and the hint and solution in `<details>` |
| Puzzle | `<div class="puzzle" data-part="puzzle/14">`, with the hint and answer in `<details>`; 14 is its number on Brainstellar |

A figure's code goes in `src/js/figures/name.js`, which exports one function that receives the
`<figure>`. `src/js/kit.js` has the canvas, sliders, choices and draggable points, and
`src/js/figures/plane.js` is a complete example.

## Change the topics

Names, order, one-line descriptions, each topic's color, and the words on the front page and in the
footer are in `content/site.mjs`. So is `needs`, the chapters each one builds on: it makes the line
under the title and decides what the progress page suggests next. The build stops if chapters need
each other in a circle. What each chapter covers is in `content/outline.mjs`, and an unwritten
chapter shows that outline.

## Progress

Readers tick off the sections of a chapter, or the puzzles in quant puzzles. A chapter is a star,
which lights up when everything in it is ticked, and `/progress/` shows the whole sky.

What was learned fades. A part has lost half its light two weeks after it was ticked, and then it
comes back on `/progress/`, five parts a day at most, with the questions its chapter asks about it
(or its list of topics, until the chapter is written). Each time it is still known it lasts longer:
a month, ten weeks, six months, a year. The numbers are at the end of `src/js/progress.js`, and the
daily round is `src/js/again.js`.

Ticks are kept in the reader's browser and are never sent anywhere. On `/progress/` they can be saved
as a Markdown checklist or copied as a link, and added to another browser from either. Ticks are
remembered by name, so when you rename a section, keep its old name next to the new one: the top of
`content/outline.mjs` says how. `src/js/progress.js` keeps them, `src/js/carry.js` turns them into a
file or a link, and `src/js/stars.js` draws the constellations.

## Search

Search opens from the bar, with `/`, or with Cmd or Ctrl and K. It knows every topic, chapter, section
and puzzle, and leads to the exact place on a page. It also understands American spelling, initials
such as "svd", and small typing mistakes. `src/js/find.js` does the matching and has a short list of
abbreviations to add to, and `src/js/search.js` is the box.

## The front page changes

The puzzle of the day comes from the quant puzzles that can be read somewhere: here if their chapter
is written, or else on Brainstellar. Everyone gets the same one, each comes round once before any
comes back, and a reader who has already solved it gets another (`src/js/today.js`). The maze beside it
is new every day (`src/js/maze.js`), and ticking the puzzle shows the way to its middle.

The sky at the top keeps the reader's own time, with a sunrise, a sunset and a moon in its real
phase. To see another hour, add it to the address: `?hour=18` is sunset. The colors of each hour are
at the end of `src/js/inks.js`.

## The landscapes

Each topic has a place: old columns, balloons in the mist, a tree in blossom, a mountain and its
reflection, a lighthouse, a viaduct, a maze. The front page and the footer show the research
station, by day and by night.

A place is two small pictures in `src/img/scenes/`: how bright every point is, and what it is made
of. The browser prints them as dots of ink (`src/js/print.js`). To change the colors, edit
`src/js/inks.js`. To change a place or add one, edit `tools/scenes/scenes.glsl`, then run
`npm run scenes` and save the result.

## Publish it

In the repository's settings, under Pages, deploy from the `main` branch and the `/docs` folder.
After that, building, committing and pushing is enough.
