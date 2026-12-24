// Builds index.html, a single self-contained page: node design/welcome/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { grainPattern, reseed } from './draw.mjs'
import * as scene from './scenes.mjs'

const here = (p) => new URL(p, import.meta.url)
const font = (n) => readFileSync(here(`fonts/${n}.woff2`)).toString('base64')
reseed(7)
const grain = grainPattern()
const { defs, out } = scene.house()
const parts = {
  GRAIN: grain, HOUSE_DEFS: defs, HOUSE: out, OAK: scene.oak(), LAND: scene.land(), MEADOW: scene.meadow(),
  CLOUD_A: scene.cloudShape(31), LOGO: scene.logo(), LAB: scene.labNotes(), EVENING: scene.evening(), MOON: scene.moon(),
  FONT_HAND: font('playwrite'), FONT_TEXT: font('andika'), FONT_TEXT_BOLD: font('andikab'),
}
const html = readFileSync(here('page.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in parts)) throw new Error(`Missing part: ${k}`)
  return parts[k]
})
writeFileSync(here('index.html'), html)
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`)
for (const [k, v] of Object.entries(parts)) if (v.length > 20000) console.log(`  ${k} ${(v.length / 1024).toFixed(0)} KB`)
