# Cosmic Cowboy

The website for my apps. IOSpec is for sale, the rest are free. Built with Astro.

```
src/data/apps.ts              everything the site says about each app
src/pages/index.astro         the home page
src/pages/[app].astro         one page per app, made from apps.ts
src/pages/404.astro           page not found
src/layouts/Page.astro        what every page shares: top bar, footer, fonts
src/components/Nav.astro      the top bar
src/components/Mark.astro     the logo, a planet in a cowboy hat
src/components/Sunset.astro   the sunset on the home page and the 404 page
src/components/Shot.astro     a screenshot in its frame
src/styles/global.css         colors, type, layout, planets
astro.config.mjs              the two fonts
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

Edit `src/data/apps.ts`. The top bar, the home page, the footer and the app's own page all read from it.

A new app picks a `paint` (the color of its band) and a `planet` (the drawing behind it) from the ones already in `global.css`. For a new paint or planet, write a `.paint-<name>` or `.p-<name>` rule there and add the name to the type in `apps.ts`.

You don't have to place the screenshot. `Shot.astro` looks at the picture's size: a tall one is kept narrow, and a very wide one gets a full row under the words.

## How the look works

The look is a 70s sunset poster. Color is flat and every edge is hard.

```
home page                 app page
+------------------+      +------------------+
| sunset           |      | the app's band   |
+------------------+      +------------------+
| band: IOSpec     |      | what it does     |
| band: Musimo     |      +------------------+
| band: DeskNotes  |      | price and facts  |
| band: Kungfu     |      +------------------+
+------------------+      | next stop        |
                          +------------------+
```

A band is a strip across the page in one paint. The words go on one side, the screenshot on the other, and a planet hangs half off the edge. Bands swap sides as they go down the home page, and an app's own page opens with the same band.

| App           | Paint    | Planet   | Why that planet                             |
| ------------- | -------- | -------- | ------------------------------------------- |
| IOSpec        | `orange` | `ember`  | it watches heat                             |
| Musimo        | `plum`   | `record` | a vinyl record                              |
| DeskNotes     | `teal`   | `layers` | rings, for the layers a note can sit on     |
| Kungfu Kanban | `rose`   | `moons`  | one planet, many moons, each on its own job |

An app page puts its paint on `<body>`. That is how the top bar knows whether to use dark or light text.

## Rules worth knowing

- Nothing blends. Gradients have hard stops, shadows are flat blocks, and nothing glows or blurs. Planets are solid at every size.
- Colors come from the eight at the top of `global.css`. The in-between shades are only for the sunset sky and the planets.
- A price sits on a ticket stub, and only an app that costs money gets one. Its tag is filled in dark. Free apps get an outline tag.
- Headlines use Caprasimo, which has one weight. To make one stronger, make it bigger.
- The fonts are listed in `astro.config.mjs`. Astro downloads them when it builds and serves them from the site, so a page never calls Google. The first build on a new machine needs the internet.
- The sunset stops about three quarters of the way down the screen, so the first app shows under it. If you add words to it, check that is still true.
- A planet or the sun must never sit behind words, at any screen size. Several rules in `global.css` move them out of the way, mostly on phones.
- Screenshots are tilted on the home page and straight on an app page, where people want to read them.
- A button's focus ring takes the band's text color (`--on`), because the button's own color can match the band and vanish.
- The home page top bar shows only the hat, since the headline already says the name.
- On a phone the top links fold into an Apps button. It uses the browser's popover, so the site still ships no JavaScript.
- The little motion there is (buttons, the screenshot tilt, an app's name sliding between pages) is CSS, and it stops when the system asks for reduced motion.
- The sunset and the planets are decoration, so they are hidden from screen readers. So is the screenshot on the home page, because the link beside it goes to the same place.
- IOSpec's price is in `apps.ts`. If it changes in the IOSpec site's `site.ts`, change it here too.
