# CSS Grid Maker

Draw a page layout by painting named areas on a grid, and copy clean `grid-template-areas` CSS plus matching HTML. Includes a stacked layout for phones.

**Live demo:** https://itsmefaijas.github.io/css-grid-maker/

## Features

- 1–12 columns and rows, each with its own size (`1fr`, `240px`, `auto`, `minmax(200px, 1fr)`, `fit-content(…)`), validated as you type
- Paint areas by clicking or dragging; colour chips for each area; eraser
- Checks that every area is a solid rectangle with a valid name, like the browser requires
- Live preview with real CSS grid
- Templates: holy grail, sidebar, dashboard, landing page, product card
- Optional media query that stacks areas in order on small screens
- Copy CSS (with `grid-area` rules) and an HTML skeleton

## Use it in code

```js
const GridMaker = require('./grid.js');
GridMaker.validate([['header', 'header'], ['nav', 'main']]); // []
GridMaker.css({ cols: ['200px', '1fr'], rows: ['auto', '1fr'], areas: [['header', 'header'], ['nav', 'main']], colGap: '16px', rowGap: '16px' });
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
