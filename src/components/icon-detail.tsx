import { useEffect, useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import {
  SIZES, STYLES, SURFACE, WEIGHTS, copyText, fileName, iconColour, loadDrawings, pathOf, saveFile, svgText, toPng,
  type Background, type Drawings, type Icon, type Options,
} from '@/lib/icons'

const GRID = Array.from({ length: 25 }, (_, k) => `M${k} 0V24M0 ${k}H24`).join('')
const LABEL = { outline: 'Outline', solid: 'Solid' }

type Props = { icon: Icon; options: Options; drawings: Drawings; onOptions: (change: Partial<Options>) => void }

/** Everything about one icon: preview, copy and download, and its other versions. */
export function IconDetail({ icon, options, drawings, onOptions }: Props) {
  const { style, weight, size, bg } = options
  const [byWeight, setByWeight] = useState<Drawings[]>([])
  const [bySize, setBySize] = useState<Drawings[]>([])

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
  const svg = (colour = iconColour(bg)) => svgText(path, size, colour)

  const copy = async (text: string, done: string) =>
    (await copyText(text)) ? toast.success(done) : toast.error('Copying was blocked by the browser. Use Download instead.')
  const download = async (kind: 'SVG' | 'PNG') => {
    try {
      if (kind === 'SVG') await saveFile(new Blob([svg() + '\n'], { type: 'image/svg+xml' }), `${file}.svg`)
      else await saveFile(await toPng(svgText(path, 512, iconColour(bg)), 512), `${file}_512.png`)
      toast.success(`${icon.en} downloaded`)
    } catch {
      toast.error(`The ${kind} was not saved. You can copy the SVG instead.`)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className={cn('relative mx-auto aspect-square w-full max-w-xs rounded-lg border', SURFACE[bg])}>
          <svg viewBox="-3 -3 30 30" fill="none" stroke="currentColor" aria-hidden className="absolute inset-0">
            <path d={GRID} strokeWidth=".04" opacity=".18" />
            <path d="M2 2H22V22H2Z" strokeWidth=".07" strokeDasharray=".4 .3" opacity=".5" />
          </svg>
          <Symbol path={path} viewBox="-120 -1080 1200 1200" role="img" aria-label={`${icon.en}, large preview`} className="absolute inset-0" />
        </div>
        <Tabs value={bg} onValueChange={(v) => onOptions({ bg: v as Background })}>
          <TabsList aria-label="Background" className="w-full">
            <TabsTrigger value="white">White</TabsTrigger>
            <TabsTrigger value="ink">Ink</TabsTrigger>
            <TabsTrigger value="orange">Orange</TabsTrigger>
          </TabsList>
        </Tabs>
        <ButtonGroup className="w-full">
          <Button className="flex-1" onClick={() => copy(svg(), `${icon.en} copied`)}>
            <Symbol path={drawings.copy.o} data-icon="inline-start" />
            Copy SVG
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size="icon" aria-label="More ways to copy and download" />}>
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => copy(svg('currentColor'), `${icon.en} copied for code`)}>
                  <Symbol path={drawings.copy.o} />
                  Copy for code (currentColor)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => copy(`${file}.svg`, 'File name copied')}>
                  <Symbol path={drawings.document.o} />
                  Copy file name
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => download('SVG')}>
                  <Symbol path={drawings.download.o} />
                  Download SVG
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => download('PNG')}>
                  <Symbol path={drawings.download.o} />
                  Download PNG, 512 px
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>

      <Table>
        <TableBody>
          <TableRow>
            <TableCell className="text-muted-foreground">Arabic name</TableCell>
            <TableCell className="text-end" lang="ar">{icon.ar}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="text-muted-foreground">Category</TableCell>
            <TableCell className="text-end">{icon.group}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="text-muted-foreground">Code name</TableCell>
            <TableCell className="text-end">{icon.name}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="text-muted-foreground">In Arabic layouts</TableCell>
            <TableCell className="text-end">{icon.mirror_in_arabic ? 'Flip' : 'Keep as is'}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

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
              <TableCell className="text-muted-foreground">{LABEL[s]}</TableCell>
              {WEIGHTS.map((w, k) => (
                <TableCell key={w}>
                  <Symbol path={byWeight[k] && pathOf(byWeight[k][icon.name], s)} className="size-6" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Table>
        <TableHeader>
          <TableRow>
            {SIZES.map((z) => (
              <TableHead key={z}>{z} px</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            {SIZES.map((z, k) => (
              <TableCell key={z}>
                <Symbol path={bySize[k] && pathOf(bySize[k][icon.name], style)} width={z} height={z} />
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}
