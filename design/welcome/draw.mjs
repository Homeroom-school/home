// Pencil-and-crayon SVG helpers. Every line is jittered from a fixed seed, so
// rebuilding the page always gives the same drawing.
export const INK = '#23443a'
export const PAPER = '#fffefa'

let seed = 7
export const reseed = (n) => { seed = n }
export const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export const j = (n) => (rnd() - 0.5) * 2 * n
const f = (n) => Math.round(n * 10) / 10

export function line(x1, y1, x2, y2, amp = 1.4) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const a = Math.min(amp, len / 14)
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len
  const p = j(a * 1.4), q = j(a * 1.4)
  const at = (t, o) => `${f(x1 + (x2 - x1) * t + nx * o)} ${f(y1 + (y2 - y1) * t + ny * o)}`
  return `M${f(x1 + j(a))} ${f(y1 + j(a))}C${at(0.33, p)} ${at(0.67, q)} ${f(x2 + j(a))} ${f(y2 + j(a))}`
}

/** Closed or open polygon with slightly bowed sides. */
export function poly(pts, closed = true, amp = 1.2) {
  const P = pts.map(([x, y]) => [x + j(amp * 0.7), y + j(amp * 0.7)])
  let d = `M${f(P[0][0])} ${f(P[0][1])}`
  const n = closed ? P.length : P.length - 1
  for (let i = 0; i < n; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]
    const len = Math.hypot(x2 - x1, y2 - y1) || 1
    const o = j(Math.min(amp, len / 16) * 2)
    d += `Q${f((x1 + x2) / 2 - ((y2 - y1) / len) * o)} ${f((y1 + y2) / 2 + ((x2 - x1) / len) * o)} ${f(x2)} ${f(y2)}`
  }
  return closed ? d + 'Z' : d
}
export const rect = (x, y, w, h, amp) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, amp)

/** Smooth curve through points. */
export function curve(pts, closed = false, amp = 0.6) {
  const P = pts.map(([x, y]) => [x + j(amp), y + j(amp)])
  const n = P.length
  const g = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))])
  let d = `M${f(P[0][0])} ${f(P[0][1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return closed ? d + 'Z' : d
}
export function oval(cx, cy, rx, ry = rx, amp = 0.05) {
  const pts = []
  const start = rnd() * 6
  for (let i = 0; i < 8; i++) {
    const t = start + (i / 8) * Math.PI * 2
    const r = 1 + j(amp)
    pts.push([cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r])
  }
  return curve(pts, true, 0)
}
/** Bumpy outline for leaves, curls and smoke. */
export function cloud(cx, cy, rx, ry, n = 11, bump = 0.32) {
  let d = ''
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + j(0.12)
    pts.push([cx + Math.cos(t) * rx * (1 + j(0.07)), cy + Math.sin(t) * ry * (1 + j(0.07))])
  }
  pts.forEach(([x, y], i) => {
    const [x2, y2] = pts[(i + 1) % n]
    if (i === 0) d += `M${f(x)} ${f(y)}`
    const r = (Math.hypot(x2 - x, y2 - y) / 2) * (1 + bump * rnd())
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(x2)} ${f(y2)}`
  })
  return d + 'Z'
}
/** Back-and-forth crayon stroke that covers a box. */
export function scribble(x, y, w, h, gap = 17) {
  const pts = []
  const slant = h * 0.35
  let left = true
  for (let yy = y - slant - 14; yy < y + h + 24; yy += gap) {
    const l = [x - 16 + j(5), yy + slant + j(3)], r = [x + w + 16 + j(5), yy + j(3)]
    pts.push(...(left ? [l, r] : [r, l]))
    left = !left
  }
  return 'M' + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')
}

export const ink = (d, w = 1.8, c = INK, extra = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra ? ' ' + extra : ''}/>`
export const fill = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra ? ' ' + extra : ''}/>`
/** Crayon fill for scenery: flat color, pencil grain, then an outline that misses it slightly. */
export const crayon = (d, c, w = 1.8, line = INK) =>
  `<g transform="translate(${f(j(2))} ${f(j(1.5))})">${fill(d, c)}${fill(d, 'url(#grain)')}</g>${w ? ink(d, w, line) : ''}`

/** Paper gaps and heavier strokes that make a flat color look like colored pencil. */
export function grainPattern() {
  let s = ''
  for (let i = 0; i < 46; i++) {
    const y = i * 3.6 + j(1.6), x = rnd() * 160, l = 50 + rnd() * 110
    const white = i % 3 !== 0
    for (const o of [0, -160]) {
      s += `<path d="M${f(x + o)} ${f(y)}l${f(l)} ${f(j(2))}" stroke="${white ? '#fff' : '#1d3a30'}" stroke-opacity="${f(white ? 0.2 + rnd() * 0.25 : 0.1)}" stroke-width="${f(0.8 + rnd() * 1.4)}"/>`
    }
  }
  return `<pattern id="grain" width="160" height="165" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">${s}</pattern>`
}

/** A sketch that can be printed twice: once as a pencil outline, once colored. */
export class Sketch {
  items = []
  add(d, color, w = 1.7, c = INK) { this.items.push({ d, color, w, c }); return this }
  ink(d, w = 1.7, c = INK) { this.items.push({ d, w, c }); return this }
  raw(pencil, colored = pencil) { this.items.push({ pencil, colored }); return this }
  /** Move everything drawn since item `from`. */
  shift(from, dx, dy) {
    const inner = this.items.splice(from)
    const part = new Sketch()
    part.items = inner
    const wrap = (c) => `<g transform="translate(${dx} ${dy})">${part.print(c)}</g>`
    return this.raw(wrap(false), wrap(true))
  }
  print(colored) {
    return this.items.map((i) => {
      if ('pencil' in i) return colored ? i.colored : i.pencil
      const stroke = i.w ? ` stroke="${colored || i.c === INK ? i.c : '#aebbb3'}" stroke-width="${i.w}"` : ''
      return `<path d="${i.d}" fill="${i.color ? (colored ? i.color : PAPER) : 'none'}"${stroke}/>`
    }).join('')
  }
}
