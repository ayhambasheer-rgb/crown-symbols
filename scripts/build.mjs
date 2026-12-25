// Builds the website into dist/ from icons/ and icons.json. No dependencies.
// Stops with an error if any icon file is missing or malformed.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs'
import { deflateRawSync, crc32 } from 'node:zlib'

export const STYLES = { outline: '', solid: 'fill1' }
export const WEIGHTS = [200, 300, 400]
export const SIZES = [20, 24, 40, 48]

const icons = JSON.parse(readFileSync('icons.json', 'utf8'))
const path = (style, w, z, n) => `icons/${style}/${w}/${z}px/${n}_wght${w}${STYLES[style]}_${z}px.svg`
const parse = f => {
  const s = readFileSync(f, 'utf8')
  const p = [...s.matchAll(/<path d="([^"]+)" fill="([^"]+)"\/>/g)].map(m => ({ d: m[1], fill: m[2] }))
  if (!p.length || !s.includes('viewBox="0 -960 960 960"')) throw new Error('Malformed icon: ' + f)
  return p
}

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/data', { recursive: true })
cpSync('site', 'dist', { recursive: true })
writeFileSync('dist/data/icons.json', JSON.stringify(icons))

const zip = []
for (const w of WEIGHTS) for (const z of SIZES) {
  const out = {}
  for (const { name } of icons) {
    out[name] = { o: parse(path('outline', w, z, name))[0].d, s: parse(path('solid', w, z, name))[0].d }
    for (const st in STYLES) { const f = path(st, w, z, name); zip.push(['crown-symbols/' + f, readFileSync(f)]) }
  }
  writeFileSync(`dist/data/${w}-${z}.json`, JSON.stringify(out))
}
zip.push(['crown-symbols/icons.json', readFileSync('icons.json')])
writeFileSync('dist/crown-symbols.zip', makeZip(zip))
console.log(`Built ${icons.length} icons, ${zip.length - 1} files`)

function makeZip(files) {
  const local = [], central = []; let offset = 0
  for (const [name, data] of files) {
    const n = Buffer.from(name), body = deflateRawSync(data), h = Buffer.alloc(30), c = Buffer.alloc(46), sum = crc32(data) >>> 0
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x5C21, 12)
    h.writeUInt32LE(sum, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26)
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(0x5C21, 14)
    c.writeUInt32LE(sum, 16); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(offset, 42)
    local.push(h, n, body); central.push(c, n); offset += 30 + n.length + body.length
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16)
  return Buffer.concat([...local, dir, end])
}
