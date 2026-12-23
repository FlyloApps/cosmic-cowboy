// Everything the site says about each app. The home page, the nav and the app pages all read this.
import type { ImageMetadata } from 'astro'
import desknotes from '../assets/desknotes.webp'
import iospec from '../assets/iospec.webp'
import kungfu from '../assets/kungfu-kanban.webp'
import musimo from '../assets/musimo.webp'

type Link = { label: string; href: string }

export type Planet = {
  /** Which drawing to use. The list is in scripts/planets.js. */
  kind: 'gas' | 'ember' | 'record' | 'layers' | 'moon' | 'moons'
  /** Lean, in radians. */
  tilt: number
  /** How fast it turns. */
  rate: number
  /** Picks the surface pattern, so a planet looks the same on every page. */
  seed: number
}

export type App = {
  slug: string
  name: string
  lead: string
  body: string
  /** Only paid apps have a price. */
  price?: { amount: string; terms: string }
  note: string
  get: Link
  more?: Link
  shot: { src: ImageMetadata; alt: string }
  planet: Planet
  features: { title: string; text: string }[]
  facts: { label: string; value: string }[]
}

export const apps: App[] = [
  {
    slug: 'iospec',
    name: 'IOSpec',
    lead: 'Know if an AI model fits before it slows your Mac down.',
    body: 'It sits in the menu bar and shows memory, heat and every local model your Mac is running. Works with Ollama, LM Studio and MLX.',
    // Same prices as PLANS in the IOSpec site's app/lib/site.ts. Change both together.
    price: { amount: '$9.99', terms: 'a year for 1 Mac, or $14.99 for 3' },
    note: 'The basic monitor stays free. AI model features are free for 14 days. Needs macOS 26 and Apple Silicon.',
    get: { label: 'Buy IOSpec', href: 'https://iospec.app/#pricing' },
    more: { label: 'Try it free first', href: 'https://iospec.app/download' },
    shot: {
      src: iospec,
      alt: "IOSpec's panel listing the AI models loaded on a Mac and how much memory each one uses",
    },
    planet: { kind: 'ember', tilt: 0.3, rate: 0.03, seed: 8.7 },
    features: [
      {
        title: 'Will it fit?',
        text: 'See if a model fits in your GPU memory before it loads, and keep an eye on it while it runs.',
      },
      {
        title: 'Every model, one list',
        text: 'Loaded models and their sizes come straight from Ollama, LM Studio and your other runners.',
      },
      {
        title: 'Heat, load and memory',
        text: 'Load, temperatures, fans and memory pressure, updated every second.',
      },
      {
        title: 'Stays on your Mac',
        text: 'Readings never leave your Mac. The app checks its license at most weekly, and you can turn off the anonymous usage counts.',
      },
    ],
    facts: [
      { label: 'Runs on', value: 'macOS 26 or later, Apple Silicon' },
      { label: 'Cost', value: '$9.99 a year for 1 Mac, $14.99 for 3' },
      { label: 'Try it', value: 'AI features free for 14 days' },
    ],
  },
  {
    slug: 'musimo',
    name: 'Musimo',
    lead: 'Your music, at home.',
    body: 'A music app for the collection you own. It runs on your computer and plays in any browser, on your desktop or your phone.',
    note: 'Free and open source. Runs in Docker.',
    get: { label: 'Get Musimo on GitHub', href: 'https://github.com/LeahyCC/musimo' },
    shot: {
      src: musimo,
      alt: 'Musimo playing a track, with album art on the left and the queue on the right',
    },
    planet: { kind: 'record', tilt: 0.24, rate: 0.22, seed: 12.4 },
    features: [
      {
        title: 'Plays your whole collection',
        text: 'Gapless playback, crossfade, lyrics that follow along, a sleep timer, playlists and likes.',
      },
      {
        title: 'Know if you have it',
        text: 'Every search result is checked against your library: you own it, you own another edition, or it is missing.',
      },
      {
        title: 'Ask for a mix',
        text: 'Ask for "an hour of 90s rock" and Octive builds a queue from your library, using a model you run yourself.',
      },
      {
        title: 'Two layouts',
        text: 'Classic has a sidebar. The Listening room keeps the player beside whatever you browse. Each has its own phone design.',
      },
    ],
    facts: [
      { label: 'Runs on', value: 'Any computer with Docker' },
      { label: 'Plays in', value: 'Any browser, desktop or phone' },
      { label: 'Cost', value: 'Free, MIT license' },
    ],
  },
  {
    slug: 'desknotes',
    name: 'DeskNotes',
    lead: 'Sticky notes that know which layer they belong on.',
    body: 'Pin one on top of everything, or let it sit behind your windows with the wallpaper showing through. Every note picks its own of five layers.',
    note: 'Free and open source. For Windows 11.',
    get: {
      label: 'Download DeskNotes',
      href: 'https://github.com/LeahyCC/desk-notes/releases/latest',
    },
    shot: { src: desknotes, alt: 'Six see-through sticky notes on a Windows desktop' },
    planet: { kind: 'layers', tilt: 0, rate: 0, seed: 16.1 },
    features: [
      {
        title: 'Five layers',
        text: 'From always on top, down to the desktop itself, where a note stays put even when you show the desktop.',
      },
      {
        title: 'Glass',
        text: 'Set how see-through each note is: clear, glass, frosted or solid. It fills in while you type.',
      },
      {
        title: 'Click right through',
        text: 'Let the mouse pass through a note to whatever is under it.',
      },
      {
        title: 'Just files',
        text: 'Every note is a plain markdown file in one folder. Deleted notes go to a trash folder, never gone for good.',
      },
    ],
    facts: [
      { label: 'Runs on', value: 'Windows 11' },
      { label: 'Install', value: 'None. It is one file you run' },
      { label: 'Cost', value: 'Free, MIT license' },
    ],
  },
  {
    slug: 'kungfu-kanban',
    name: 'Kungfu Kanban',
    lead: 'Hand out the work. Get back pull requests.',
    body: 'A task board where every card is a Claude Code agent. You keep the plan, and each card goes off and does its own job.',
    note: 'Free and open source. Runs on your own machine with Node 20 or later.',
    get: { label: 'Visit kungfu-kanban.com', href: 'https://kungfu-kanban.com' },
    more: { label: 'See the code', href: 'https://github.com/LeahyCC/kungfu-kanban' },
    shot: { src: kungfu, alt: 'Kungfu Kanban board with five columns of agent cards' },
    planet: { kind: 'moons', tilt: -0.3, rate: 0.04, seed: 19.8 },
    features: [
      {
        title: 'Your session stays small',
        text: 'Each card runs in its own fresh session. Yours only holds the plan and the results.',
      },
      {
        title: 'Real pull requests',
        text: 'Every card works in its own copy of the repo and opens a pull request. The board watches its checks.',
      },
      {
        title: 'Cards wait their turn',
        text: 'A card that depends on another one waits until that one has merged.',
      },
      {
        title: 'No surprise bill',
        text: 'It runs on your Claude subscription, with no API keys and no per-token billing.',
      },
    ],
    facts: [
      { label: 'Needs', value: 'Node 20, git and Claude Code' },
      { label: 'Runs on', value: 'Your own machine, just for you' },
      { label: 'Cost', value: 'Free, MIT license' },
    ],
  },
]
