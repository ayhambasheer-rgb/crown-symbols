import { IN_CLAUDE, saveInClaude } from '@/lib/claude'

export const STYLES = ['outline', 'solid'] as const
export const WEIGHTS = ['200', '300', '400'] as const
export const SIZES = ['20', '24', '40', '48'] as const
export const BACKGROUNDS = ['white', 'ink', 'orange'] as const

export type Style = (typeof STYLES)[number]
export type Weight = (typeof WEIGHTS)[number]
export type Size = (typeof SIZES)[number]
export type Background = (typeof BACKGROUNDS)[number]

export type Icon = { name: string; en: string; ar: string; group: string; mirror_in_arabic: boolean }
/** o: outline path, s: solid path */
export type Drawing = { o: string; s: string }
export type Drawings = Record<string, Drawing>
/** The icon that stands for each category. */
export const GROUP_ICON: Record<string, string> = {
  Vehicles: 'suv', Wash: 'foam', Cafe: 'coffee', 'Booking and payment': 'pay', Places: 'location',
  'Messages and feedback': 'help', Account: 'account', 'Status and conditions': 'info', Controls: 'filter', Staff: 'staff_id',
}

export type Options = { style: Style; weight: Weight; size: Size; bg: Background }

/** Icons are white on ink, and ink on white or orange. */
export const iconColour = (bg: Background) => (bg === 'ink' ? '#FFFFFF' : '#0F1E1D')
export const SURFACE: Record<Background, string> = {
  white: 'bg-white text-ink',
  ink: 'bg-ink text-white',
  orange: 'bg-brand text-ink',
}

export const pathOf = (d: Drawing, style: Style) => (style === 'solid' ? d.s : d.o)

export const fileName = (name: string, o: Pick<Options, 'style' | 'weight' | 'size'>) =>
  `${name}_wght${o.weight}${o.style === 'solid' ? 'fill1' : ''}_${o.size}px`

/** With colour "currentColor", this is exactly the file in the repository. */
export const svgText = (path: string, size: string | number, colour: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" height="${size}" viewBox="0 -960 960 960" width="${size}"><path d="${path}" fill="${colour}"/></svg>`

export const asset = (path: string) => import.meta.env.BASE_URL + path

const cache = new Map<string, Promise<unknown>>()
function getJson<T>(url: string): Promise<T> {
  let p = cache.get(url)
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`)
      return r.json()
    })
    p.catch(() => cache.delete(url))
    cache.set(url, p)
  }
  return p as Promise<T>
}
export const loadIcons = () => getJson<Icon[]>(asset('data/icons.json'))
export const loadDrawings = (weight: Weight, size: Size) => getJson<Drawings>(asset(`data/${weight}-${size}.json`))

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export async function saveFile(blob: Blob, name: string) {
  if (IN_CLAUDE) return saveInClaude(blob, name)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export async function toPng(svg: string, px: number) {
  const img = new Image()
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg)
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = px
  canvas.getContext('2d')!.drawImage(img, 0, 0, px, px)
  return new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('PNG failed')))))
}
