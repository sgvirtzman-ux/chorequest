/**
 * ChoreQuest pixel-art generator.
 *
 * Keep committed PNGs as the source of truth. Use legacy grids only for
 * missing files. Refresh the favicon and preview from the actual sprites.
 *
 * Usage: npm run gen:art
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'
import { PALETTE } from './palette.mjs'
import choreIcons from './sprites/chore-icons.mjs'
import prizeIcons from './sprites/prize-icons.mjs'
import avatars from './sprites/avatars.mjs'
import decor from './sprites/decor.mjs'
import logo from './sprites/logo.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ASSETS = join(ROOT, 'src', 'assets')
const DEFAULT_SCALE = 4 // 32x32 grid -> 128x128 png

const collections = { ...choreIcons, ...prizeIcons, ...avatars, ...decor, ...logo }

function validate(name, rows) {
  const width = rows[0].length
  rows.forEach((row, j) => {
    if (row.length !== width) {
      throw new Error(`${name}: row ${j} is ${row.length} wide, expected ${width}`)
    }
    for (const ch of row) {
      if (!(ch in PALETTE)) {
        throw new Error(`${name}: unknown palette char "${ch}" in row ${j}`)
      }
    }
  })
}

function renderPng(rows, scale) {
  const w = rows[0].length
  const h = rows.length
  const png = new PNG({ width: w * scale, height: h * scale })
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const [r, g, b, a] = PALETTE[rows[j][i]]
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const idx = ((j * scale + sy) * w * scale + (i * scale + sx)) * 4
          png.data[idx] = r
          png.data[idx + 1] = g
          png.data[idx + 2] = b
          png.data[idx + 3] = a
        }
      }
    }
  }
  return png
}

let count = 0
for (const [name, { dir, rows, scale = DEFAULT_SCALE }] of Object.entries(collections)) {
  const outDir = join(ASSETS, dir)
  if (existsSync(join(outDir, name + '.png'))) continue
  validate(name, rows)
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, `${name}.png`), PNG.sync.write(renderPng(rows, scale)))
  count++
}

function thumbnail(path) {
  const image = PNG.sync.read(readFileSync(path))
  const tile = new PNG({ width: 64, height: 64 })
  const scale = Math.max(image.width, image.height) / 64
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const u = Math.floor((x - 31.5) * scale + image.width / 2)
      const v = Math.floor((y - 31.5) * scale + image.height / 2)
      if (u < 0 || u >= image.width || v < 0 || v >= image.height) continue
      const src = (v * image.width + u) * 4
      image.data.copy(tile.data, (y * 64 + x) * 4, src, src + 4)
    }
  }
  return tile
}

const mascot = thumbnail(join(ASSETS, 'avatars', 'unicorn.png'))
writeFileSync(join(ROOT, 'public', 'favicon.png'), PNG.sync.write(mascot))

const sprites = ['avatars', 'icons/chores', 'icons/prizes', 'decor'].flatMap(dir =>
  readdirSync(join(ASSETS, dir)).filter(file => file.endsWith('.png'))
    .map(file => join(ASSETS, dir, file)),
)
const cols = 6
const cell = 80
const sheet = new PNG({ width: cols * cell, height: Math.ceil(sprites.length / cols) * cell })
sprites.forEach((path, index) => {
  const x = (index % cols) * cell + 8
  const y = Math.floor(index / cols) * cell + 8
  PNG.bitblt(thumbnail(path), sheet, 0, 0, 64, 64, x, y)
})
writeFileSync(join(ROOT, 'contact-sheet.png'), PNG.sync.write(sheet))
console.log('Restored', count, 'missing sprites and refreshed favicon and contact-sheet.png')
