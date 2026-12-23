# Cosmic Cowboy

The website for my apps. IOSpec is for sale, the rest are free. Built with Astro.

```
src/data/apps.ts         everything the site says about each app
src/pages/index.astro    the home page
src/pages/[app].astro    one page per app, made from apps.ts
src/pages/404.astro      page not found
src/layouts/Page.astro   what every page shares: nav, footer, fonts, the space canvas
src/components/          nav, side rail, planet boxes, the campfire
src/scripts/planets.js   draws space: planets, stars, star dust, shooting stars
src/scripts/main.js      feeds planets.js each frame, runs the menu, fire and side rail
src/styles/global.css    colors, type, layout
```

## Work on it

You need Node 22.23 or later and pnpm.

```sh
pnpm install   # first time only
pnpm dev       # http://localhost:4180
```

Save a file and the page updates by itself. Stop the server with Ctrl+C.

`pnpm build` writes the finished site to `dist/`, `pnpm preview` serves that copy, and `pnpm format` runs Prettier.

## Add or change an app

Edit `src/data/apps.ts`. The nav, the home page, the side rail, the footer and the app's own page all read from it. A new app also needs a planet kind and its position rules (`.at-<slug>` and `.on-<slug>`) in `global.css`.

## How the planets work

`<World>` puts an empty box on the page. CSS sets where the box sits and how big it is, and `planets.js` draws a planet in it. To move a planet, change its `.w-` rule in `global.css`.

| Kind     | Used for        | Why                                                |
| -------- | --------------- | -------------------------------------------------- |
| `gas`    | top of the home | the big opening shot                               |
| `ember`  | IOSpec          | it watches heat                                    |
| `record` | Musimo          | the rings are record grooves, and they turn        |
| `layers` | DeskNotes       | cut open to show the five layers a note can sit on |
| `moons`  | Kungfu Kanban   | one planet, many moons, each on its own job        |
| `moon`   | extra moons     |                                                    |

`tilt` leans it, `rate` is how fast it turns, `seed` picks its surface pattern, and `drift` is how much slower than the page it scrolls. The planet colors are near the top of the shader in `planets.js`. Text marked `data-calm` keeps stars and lines faint behind it.

## Rules worth knowing

- Orange (`--planet`) means money: prices and the buy button. Links and other buttons are blue (`--sky`). Artwork can use any color.
- Headlines use Stint Ultra Expanded, which has one thin weight. To make one stronger, make it bigger. Prices use the reading font in bold so they don't look faint.
- The page is dark only. Shading comes from lines, the way old prints do it, with no gradients or glows.
- Planets stay dim. The words and screenshots come first.
- Planets and the campfire are decoration, so they are hidden from screen readers.
- Motion stops with the Pause motion button, and starts paused if the system asks for reduced motion. New animation has to respect both.
- On slow computers the planets drop to a lower resolution by themselves.
- IOSpec's price is in `apps.ts`. If it changes in the IOSpec site's `site.ts`, change it here too.
