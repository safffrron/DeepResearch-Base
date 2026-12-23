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
3. Write the body as HTML. The title, the landscape, the contents list, the parts to tick off, the
   links to the next chapter and the footer are added for you. The chapter now counts as written
   everywhere.

`content/template.html` shows every part a chapter can use, and
http://localhost:4173/DeepResearch-Base/template/ shows how each one looks:

| Part | Markup |
| --- | --- |
| Section (listed in the contents) | `<h2 id="name">Title</h2>` |
| Math in a sentence, on its own line | `<span class="m">x^2</span>`, `<div class="eq">x^2</div>` |
| Part of an equation tied to a word | `\term{q}{Q}` in the equation, `<span class="term" data-term="q">query</span>` in the text |
| Side note | `<span class="side">…</span>` inside a paragraph |
| Definition, theorem, proof | `<div class="statement">`, with the proof in `<details>` |
| Question to answer from memory | `<details>` inside `<div class="recall">` |
| Interactive figure | `<figure class="fig" data-figure="name">` |
| Puzzle | `<div class="puzzle" data-part="puzzle/14">`, with the hint and answer in `<details>`; 14 is its number on Brainstellar |

A figure's code goes in `src/js/figures/name.js`, which exports one function that receives the
`<figure>`. `src/js/kit.js` has the canvas, sliders, choices and draggable points, and
`src/js/figures/plane.js` is a complete example.

## Change the topics

Names, order, one-line descriptions, each topic's color, and the words on the front page and in the
footer are in `content/site.mjs`. What each chapter covers is in `content/outline.mjs`, and an
unwritten chapter shows that outline.

## Progress

Readers tick off the sections of a chapter, or the puzzles in quant puzzles. A chapter is a star,
which lights up when everything in it is ticked, and `/progress/` shows the whole sky.

Ticks are kept in the reader's browser and are never sent anywhere. On `/progress/` they can be saved
as a Markdown checklist or copied as a link, and added to another browser from either. Ticks are
remembered by name, so when you rename a section, keep its old name next to the new one: the top of
`content/outline.mjs` says how. `src/js/progress.js` keeps them, `src/js/carry.js` turns them into a
file or a link, and `src/js/stars.js` draws the constellations.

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
