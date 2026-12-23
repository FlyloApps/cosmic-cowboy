// Runs every page: feeds planets.js each frame, and works the menu, the campfire and the little
// ship. The campfire and ship are only on the home page, so their code checks for them first.
import { createSpace } from './planets.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const rand = (a, b) => a + Math.random() * (b - a)
const root = document.documentElement
const button = $('#motion')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

let still = reduce.matches
let clock = 40 // seconds of animation so far. It stops while motion is paused.
let boost = 0 // extra spin from scrolling
let lastScroll = scrollY

// --- Layout, measured once per resize -----------------------------------
let worlds = []
let texts = []
function measure() {
  const top = scrollY
  worlds = $$('.world').map((el) => {
    const r = el.getBoundingClientRect()
    return {
      x: r.left + r.width / 2,
      y: r.top + top + r.height / 2,
      r: r.width / 2,
      kind: el.dataset.kind,
      tilt: Number(el.dataset.tilt || 0),
      drift: Number(el.dataset.drift || 0),
      rate: Number(el.dataset.rate || 0.03),
      seed: Number(el.dataset.seed || 1),
    }
  })
  texts = $$('[data-calm]').map((el) => {
    const r = el.getBoundingClientRect()
    return {
      x: r.left + r.width / 2,
      y: r.top + top + r.height / 2,
      w: r.width / 2,
      h: r.height / 2,
    }
  })
}

// --- Planets -------------------------------------------------------------
const MOONS = 7
function bodies() {
  const list = []
  for (const w of worlds) {
    const y = w.y - scrollY
    // Each planet scrolls a little slower than the page, so it feels far away.
    const b = { ...w, y: y - (y - innerHeight / 2) * w.drift, spin: (clock + boost) * w.rate }
    // This one keeps its open side toward you and only rocks back and forth.
    if (w.kind === 'layers') b.spin = Math.sin(clock * 0.16) * 0.32 + boost * 0.004
    if (w.kind !== 'moons') {
      list.push(b)
      continue
    }
    // Kungfu Kanban: one planet, many moons, each on its own job.
    const near = []
    for (let i = 0; i < MOONS; i++) {
      const orbit = 1.5 + (i % 3) * 0.42
      const angle = i * 2.4 + (clock + boost) * (0.2 - (i % 3) * 0.045)
      const ox = Math.cos(angle) * orbit
      const oy = Math.sin(angle) * orbit * Math.sin(0.36)
      const c = Math.cos(w.tilt)
      const s = Math.sin(w.tilt)
      const moon = {
        kind: 'moon',
        x: b.x + (ox * c - oy * s) * b.r,
        y: b.y - (ox * s + oy * c) * b.r,
        r: b.r * (0.07 + (i % 4) * 0.022),
        spin: angle,
        tilt: 0.2,
        seed: i * 5.1,
      }
      if (Math.sin(angle) > 0) list.push(moon)
      else near.push(moon)
    }
    list.push(b, ...near)
  }
  return list
}

// --- Light ---------------------------------------------------------------
// The sun comes up over the first planet as the page opens, then leans toward the pointer.
let dawn = still ? 1 : 0
const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
function light() {
  const ease = 1 - (1 - dawn) ** 3
  const v = [-0.78 + pointer.x * 0.35, 0.5 - pointer.y * 0.3, -0.75 + ease * 1.0]
  const n = Math.hypot(...v)
  return v.map((c) => c / n)
}

// --- Shooting stars ------------------------------------------------------
const meteor = { x: 0, y: 0, tx: 0, ty: 0, dx: 0, dy: 0, age: 9, life: 1, wait: 3, bright: 0 }
function stepMeteor(dt) {
  meteor.age += dt
  if (meteor.age > meteor.life) {
    meteor.bright = 0
    meteor.wait -= dt
    if (meteor.wait > 0) return
    const angle = rand(0.35, 0.6)
    const speed = rand(620, 980)
    Object.assign(meteor, {
      x: rand(-0.1, 0.7) * innerWidth,
      y: rand(0, 0.45) * innerHeight,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      age: 0,
      life: rand(0.8, 1.3),
      wait: rand(3, 8),
    })
  }
  meteor.x += meteor.dx * dt
  meteor.y += meteor.dy * dt
  meteor.tx = meteor.x - meteor.dx * 0.28
  meteor.ty = meteor.y - meteor.dy * 0.28
  meteor.bright = Math.max(0, Math.min(1, meteor.age * 6, (meteor.life - meteor.age) * 4)) * 0.8
}

// --- Campfire ------------------------------------------------------------
const flames = ['#f0', '#f1', '#f2'].map($)
const FLAME_SIZES = [
  [48, 132],
  [33, 92],
  [18, 54],
] // half width, height

// Five tongues of flame. Redrawn about 12 times a second, like hand-drawn animation.
function flamePath(half, tall, time, seed) {
  const tips = 5
  const step = (half * 2) / tips
  let d = `M${-half} 0`
  for (let i = 0; i < tips; i++) {
    const middle = 1 - Math.abs(i - 2) / 3.1
    const flicker =
      0.78 + 0.22 * Math.sin(time * (7 + i * 1.7) + seed + i * 2.1) + rand(-0.05, 0.05)
    const h = tall * middle * flicker
    const lean = Math.sin(time * 3.1 + seed + i) * half * 0.16
    const x = -half + step * (i + 0.5)
    const valley = i < tips - 1 ? -tall * 0.34 * middle : 0
    d += `Q${x - step * 0.75} ${-h * 0.5} ${x + lean} ${-h}Q${x + step * 0.45} ${-h * 0.62} ${-half + step * (i + 1)} ${valley}`
  }
  return d + 'Z'
}

const sparks = Array.from({ length: 14 }, () => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  $('#sparks')?.append(el)
  return {
    el,
    age: rand(0, 2.4),
    life: rand(1.6, 3.2),
    x: rand(-26, 26),
    sway: rand(8, 30),
    r: rand(1.2, 3),
  }
})

let fireVisible = false
let fireClock = 0
function stepFire(dt) {
  for (const s of sparks) {
    s.age += dt
    if (s.age > s.life) Object.assign(s, { age: 0, x: rand(-26, 26), life: rand(1.6, 3.2) })
    const p = s.age / s.life
    s.el.setAttribute('cx', 752 + s.x + Math.sin(s.age * 4 + s.sway) * s.sway * p)
    s.el.setAttribute('cy', 230 - p * 290)
    s.el.setAttribute('r', s.r * (1 - p * 0.8))
  }
  fireClock += dt
  if (fireClock < 0.085) return
  fireClock = 0
  flames.forEach((el, i) => el.setAttribute('d', flamePath(...FLAME_SIZES[i], clock, i * 1.9)))
  const k = 1 + 0.035 * Math.sin(clock * 9) + rand(-0.015, 0.015)
  $('#glow').setAttribute('transform', `translate(${752 * (1 - k)} ${290 * (1 - k)}) scale(${k})`)
}

// --- The ship on the side rail -------------------------------------------
// Each dot stands for a section. The ship rests on a dot for as long as that section fills the
// screen, then flies to the next dot while the next section scrolls in.
const stops = $$('.rail a')
const ship = $('.ship')
function moveShip() {
  if (!ship) return
  const end = root.scrollHeight - innerHeight
  const rests = stops.map((a) => {
    const box = $(a.hash).getBoundingClientRect()
    const from = Math.min(end, box.top + scrollY)
    return { from, to: Math.min(end, Math.max(from, box.bottom + scrollY - innerHeight)) }
  })
  // Where the ship is, counted in dots. 1.5 is halfway between the second dot and the third.
  let at = stops.length - 1
  for (let i = 0; i < rests.length - 1; i++) {
    if (scrollY >= rests[i + 1].from - 1) continue
    const gap = rests[i + 1].from - rests[i].to
    at = i + (gap > 0 ? Math.max(0, (scrollY - rests[i].to) / gap) : 0)
    break
  }
  const dot = (n) => stops[n].offsetTop + stops[n].offsetHeight / 2
  const low = Math.floor(at)
  const high = Math.ceil(at)
  ship.style.transform = `translateY(${dot(low) + (dot(high) - dot(low)) * (at - low)}px)`
  stops.forEach((a, n) => {
    if (n === Math.round(at)) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  })
}

// --- Menu ----------------------------------------------------------------
const bar = $('.bar')
const menu = $('#menu')
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Close' : 'Menu'
}
menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'))
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return
  openMenu(false)
  menu.focus()
})
const shadeBar = () => bar.classList.toggle('solid', scrollY > 40)

// --- Loop ----------------------------------------------------------------
const space = createSpace($('#space'))
if (!space) root.classList.add('no-webgl')

function paint() {
  space?.draw({
    time: clock,
    scroll: scrollY,
    light: light(),
    bodies: bodies(),
    texts: texts
      .map((t) => ({ ...t, y: t.y - scrollY }))
      .filter((t) => t.y + t.h > -50 && t.y - t.h < innerHeight + 50),
    meteor,
  })
}

let last = 0
let slow = 0
let frame = 0
function tick(ms) {
  const real = (ms - last) / 1000
  const dt = Math.min(0.05, real)
  last = ms
  clock += dt
  dawn = Math.min(1, dawn + Math.min(0.25, real) / 2.6) // real time, so it never drags on slow computers
  boost += Math.min(4, Math.abs(scrollY - lastScroll) * 0.012)
  lastScroll = scrollY
  pointer.x += (pointer.tx - pointer.x) * 0.04
  pointer.y += (pointer.ty - pointer.y) * 0.04
  stepMeteor(dt)
  if (fireVisible) stepFire(dt)
  paint()
  // Half a second of slow frames in a row means this computer needs less to draw.
  slow = real > 0.024 && real < 0.2 ? slow + 1 : Math.max(0, slow - 2)
  if (slow > 20) {
    space?.soften()
    slow = 0
  }
  frame = requestAnimationFrame(tick)
}

function sync() {
  cancelAnimationFrame(frame)
  root.classList.toggle('still', still)
  button.textContent = still ? 'Play motion' : 'Pause motion'
  if (still) {
    dawn = 1
    meteor.bright = 0
    paint()
    return
  }
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

button.addEventListener('click', () => {
  still = !still
  sync()
})
reduce.addEventListener('change', () => {
  still = reduce.matches
  sync()
})
addEventListener('pointermove', (e) => {
  pointer.tx = e.clientX / innerWidth - 0.5
  pointer.ty = e.clientY / innerHeight - 0.5
})
addEventListener(
  'scroll',
  () => {
    moveShip()
    shadeBar()
    if (still) paint() // planets still have to follow the page when motion is off
  },
  { passive: true },
)
const fireWatch = new IntersectionObserver(([entry]) => (fireVisible = entry.isIntersecting))
if ($('.camp')) fireWatch.observe($('.camp'))
const sizeWatch = new ResizeObserver(() => {
  space?.resize()
  measure()
  moveShip()
  if (still) paint()
})
sizeWatch.observe(document.body)
addEventListener('resize', () => {
  space?.resize()
  measure()
  if (still) paint()
})
space?.resize()
measure()
moveShip()
shadeBar()
sync()
