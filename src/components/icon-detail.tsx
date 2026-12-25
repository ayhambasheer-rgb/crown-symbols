import { useEffect, useId, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import {
  SIZES, STYLES, SURFACE, WEIGHTS, copyText, fileName, iconColour, loadDrawings, pathOf, saveFile, svgText, toPng,
  type Drawings, type Icon, type Options,
} from '@/lib/icons'

const GRID = Array.from({ length: 25 }, (_, k) => `M${k} 0V24M0 ${k}H24`).join('')
const LABEL = { outline: 'Outline', solid: 'Solid' }

type Props = { icon: Icon; options: Options; drawings: Drawings }

export function IconDetail({ icon, options, drawings }: Props) {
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
    return () => {
      on = false
    }
  }, [weight, size])

  const path = pathOf(drawings[icon.name], style)
  const file = fileName(icon.name, options)
  const svg = svgText(path, size, live ? 'currentColor' : iconColour(bg))

  const copy = async (text: string, done: string) =>
    (await copyText(text)) ? toast.success(done) : toast.error('Copying was blocked by the browser. Use Download instead.')
  const download = async (kind: 'SVG' | 'PNG') => {
    try {
      if (kind === 'SVG') await saveFile(new Blob([svg + '\n'], { type: 'image/svg+xml' }), `${file}.svg`)
      else await saveFile(await toPng(svgText(path, 512, iconColour(bg)), 512), `${file}_512.png`)
      toast.success(`${icon.en} downloaded`)
    } catch {
      toast.error(`The ${kind} was not saved. You can copy the SVG instead.`)
    }
  }

  return (
    <FieldGroup>
      <div className={cn('relative mx-auto aspect-square w-full max-w-xs rounded-lg border', SURFACE[bg])}>
        <svg viewBox="-3 -3 30 30" fill="none" stroke="currentColor" aria-hidden className="absolute inset-0">
          <path d={GRID} strokeWidth=".05" opacity=".28" />
          <path d="M2 2H22V22H2Z" strokeWidth=".08" strokeDasharray=".4 .3" opacity=".6" />
        </svg>
        <Symbol path={path} viewBox="-120 -1080 1200 1200" role="img" aria-label={`${icon.en}, large preview`} className="absolute inset-0" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => copy(svg, `${icon.en} copied`)}>
          <Symbol path={drawings.copy.o} data-icon="inline-start" />
          Copy SVG
        </Button>
        <Button variant="outline" onClick={() => download('SVG')}>
          <Symbol path={drawings.download.o} data-icon="inline-start" />
          SVG
        </Button>
        <Button variant="outline" onClick={() => download('PNG')}>
          <Symbol path={drawings.download.o} data-icon="inline-start" />
          PNG
        </Button>
      </div>

      <Field orientation="horizontal">
        <Checkbox id={`${id}-live`} checked={live} onCheckedChange={(v) => setLive(v === true)} />
        <FieldLabel htmlFor={`${id}-live`} className="font-normal">
          Use the text colour in code
        </FieldLabel>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${id}-file`}>File name</FieldLabel>
        <InputGroup>
          <InputGroupInput id={`${id}-file`} value={`${file}.svg`} readOnly />
          <InputGroupAddon align="inline-end">
            <InputGroupButton aria-label="Copy file name" title="Copy" size="icon-xs" onClick={() => copy(`${file}.svg`, 'File name copied')}>
              <Symbol path={drawings.copy.o} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {icon.mirror_in_arabic && <FieldDescription>Flip this icon left to right in Arabic layouts.</FieldDescription>}
      </Field>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Weight</TableHead>
            {WEIGHTS.map((w) => (
              <TableHead key={w}>{w}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {STYLES.map((s) => (
            <TableRow key={s}>
              <TableCell className="font-medium">{LABEL[s]}</TableCell>
              {WEIGHTS.map((w, k) => (
                <TableCell key={w}>
                  <Symbol path={byWeight[k] && pathOf(byWeight[k][icon.name], s)} className="size-8" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Size</TableHead>
            {SIZES.map((z) => (
              <TableHead key={z}>{z}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">{LABEL[style]}</TableCell>
            {SIZES.map((z, k) => (
              <TableCell key={z}>
                <Symbol path={bySize[k] && pathOf(bySize[k][icon.name], style)} width={z} height={z} />
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </FieldGroup>
  )
}
