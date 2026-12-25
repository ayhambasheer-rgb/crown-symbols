import { useEffect, useId, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import {
  SIZES, STYLES, SURFACE, WEIGHTS, copyText, fileName, iconColour, loadDrawings, pathOf, saveFile, svgText, toPng,
  type Drawings, type Icon, type Options,
} from '@/lib/icons'

const GRID = Array.from({ length: 25 }, (_, k) => `M${k} 0V24M0 ${k}H24`).join('')
const LABEL = { outline: 'Outline', solid: 'Solid' }

type Props = {
  icon: Icon
  options: Options
  drawings: Drawings
  onOptions: (change: Partial<Options>) => void
}

export function IconDetail({ icon, options, drawings, onOptions }: Props) {
  const { style, weight, size, bg } = options
  const [live, setLive] = useState(false)
  const [byWeight, setByWeight] = useState<Drawings[]>([])
  const [bySize, setBySize] = useState<Drawings[]>([])
  const id = useId()

  useEffect(() => {
    let on = true
    const fail = () => on && toast.error('Some previews did not load. Reload to try again.')
    Promise.all(WEIGHTS.map((w) => loadDrawings(w, size))).then((d) => on && setByWeight(d), fail)
    Promise.all(SIZES.map((s) => loadDrawings(weight, s))).then((d) => on && setBySize(d), fail)
    return () => { on = false }
  }, [weight, size])

  const path = pathOf(drawings[icon.name], style)
  const file = fileName(icon.name, options)
  const svg = svgText(path, size, live ? 'currentColor' : iconColour(bg))

  const copy = async (text: string, done: string) =>
    (await copyText(text)) ? toast.success(done) : toast.error('Copying was blocked by the browser. Use Download instead.')
  const downloadSvg = async () => {
    try {
      await saveFile(new Blob([svg + '\n'], { type: 'image/svg+xml' }), `${file}.svg`)
      toast.success(`${icon.en} downloaded`)
    } catch {
      toast.error('The SVG was not saved. You can copy it instead.')
    }
  }
  const downloadPng = async () => {
    try {
      await saveFile(await toPng(svgText(path, 512, iconColour(bg)), 512), `${file}_512.png`)
      toast.success(`${icon.en} downloaded, 512 px`)
    } catch {
      toast.error('The PNG was not saved. You can copy the SVG instead.')
    }
  }

  return (
    <div className="grid gap-3">
      <div className={cn('relative grid aspect-square place-items-center rounded-lg border max-panel:aspect-auto max-panel:h-56', SURFACE[bg])}>
        <div className="relative size-[80%] max-panel:size-48">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden className="absolute inset-0 size-full">
            <path d={GRID} strokeWidth=".05" opacity=".28" />
            <path d="M2 2H22V22H2Z" strokeWidth=".08" strokeDasharray=".4 .3" opacity=".6" />
          </svg>
          <Symbol path={path} size={24} role="img" aria-label={`${icon.en}, large preview`} className="absolute inset-0 size-full" />
        </div>
      </div>

      <Button className="h-11 text-[15px]" onClick={() => copy(svg, `${icon.en} copied`)}>
        <Symbol path={drawings.copy.o} size={20} className="size-5" />
        Copy SVG
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="h-11 text-[15px]"
          onClick={downloadSvg}
        >
          <Symbol path={drawings.download.o} size={20} className="size-5" />
          SVG
        </Button>
        <Button variant="outline" className="h-11 text-[15px]" onClick={downloadPng}>
          <Symbol path={drawings.download.o} size={20} className="size-5" />
          PNG
        </Button>
      </div>
      <Label htmlFor={id} className="min-h-11 cursor-pointer gap-2.5 text-[15px] leading-snug font-normal">
        <Checkbox id={id} checked={live} onCheckedChange={(v) => setLive(v === true)} className="size-5" />
        Use the text colour in code (currentColor)
      </Label>

      <h3 className="mt-2 text-[15px] font-bold">Every style and weight</h3>
      <div className="grid grid-cols-3 gap-2">
        {STYLES.map((s) =>
          WEIGHTS.map((w, k) => (
            <button
              key={s + w}
              type="button"
              aria-pressed={s === style && w === weight}
              onClick={() => onOptions({ style: s, weight: w })}
              className={cn(
                'grid cursor-pointer justify-items-center gap-1.5 rounded-lg border px-1 pt-3 pb-2 text-[13px] leading-tight outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground',
                SURFACE[bg],
              )}
            >
              <Symbol path={byWeight[k] && pathOf(byWeight[k][icon.name], s)} size={40} />
              {LABEL[s]} {w}
            </button>
          )),
        )}
      </div>

      <h3 className="mt-2 text-[15px] font-bold">Real size</h3>
      <div className={cn('flex items-end justify-around rounded-lg border px-4 py-4', SURFACE[bg])}>
        {SIZES.map((z, k) => (
          <div key={z} className="grid justify-items-center gap-2 text-[13px] leading-none">
            <Symbol path={bySize[k] && pathOf(bySize[k][icon.name], style)} size={Number(z)} />
            {z}
          </div>
        ))}
      </div>

      <h3 className="mt-2 text-[15px] font-bold">File name</h3>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted ps-3">
        <code className="font-mono text-[13px] [overflow-wrap:anywhere]">{file}.svg</code>
        <Button variant="ghost" size="icon" className="size-11" aria-label="Copy file name" onClick={() => copy(`${file}.svg`, 'File name copied')}>
          <Symbol path={drawings.copy.o} size={20} className="size-5" />
        </Button>
      </div>
      {icon.mirror_in_arabic && <p className="text-sm text-muted-foreground">Flip this icon left to right in Arabic layouts.</p>}
    </div>
  )
}
