import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { IconDetail } from '@/components/icon-detail'
import { IconGrid } from '@/components/icon-grid'
import { OptionGroup } from '@/components/option-group'
import { Symbol } from '@/components/symbol'
import { IN_CLAUDE } from '@/lib/claude'
import { cn } from '@/lib/utils'
import {
  BACKGROUNDS, SIZES, STYLES, WEIGHTS, asset, loadDrawings, loadIcons,
  type Drawings, type Icon, type Options,
} from '@/lib/icons'

const plain = (v: readonly string[]) => v.map((x) => ({ value: x, label: x }))
const swatch = (colour: string, label: string) => (
  <>
    <span className="size-3.5 rounded-[2px] border border-input" style={{ background: colour }} />
    {label}
  </>
)
const STYLE_OPTIONS = [{ value: 'outline', label: 'Outline' }, { value: 'solid', label: 'Solid' }] as const
const BG_OPTIONS = [
  { value: 'white', label: swatch('#fff', 'White') },
  { value: 'ink', label: swatch('#0F1E1D', 'Ink') },
  { value: 'orange', label: swatch('#F65A00', 'Orange') },
] as const

const pick = <T extends string>(v: string | null, all: readonly T[], or: T) => (all.includes(v as T) ? (v as T) : or)
function fromLink() {
  const q = new URLSearchParams(location.hash.slice(1))
  const options: Options = {
    style: pick(q.get('style'), STYLES, 'outline'),
    weight: pick(q.get('weight'), WEIGHTS, '300'),
    size: pick(q.get('size'), SIZES, '24'),
    bg: pick(q.get('bg'), BACKGROUNDS, 'white'),
  }
  return { icon: q.get('icon') ?? 'sport_car', options }
}

const wide = window.matchMedia('(min-width: 56rem)')
const useWide = () =>
  useSyncExternalStore((f) => { wide.addEventListener('change', f); return () => wide.removeEventListener('change', f) }, () => wide.matches)

export default function App() {
  const [start] = useState(fromLink)
  const [options, setOptions] = useState(start.options)
  const [selected, setSelected] = useState(start.icon)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [icons, setIcons] = useState<Icon[]>([])
  const [drawings, setDrawings] = useState<Drawings>()
  const [failed, setFailed] = useState(false)
  const isWide = useWide()

  const change = useCallback((c: Partial<Options>) => setOptions((o) => ({ ...o, ...c })), [])
  const select = useCallback((name: string) => { setSelected(name); setOpen(true) }, [])

  useEffect(() => { loadIcons().then(setIcons, () => setFailed(true)) }, [])
  useEffect(() => {
    let on = true
    loadDrawings(options.weight, options.size).then(
      (d) => { if (on) { setDrawings(d); setFailed(false) } },
      () => { if (on) { setFailed(true); toast.error('The icons did not load. Check your connection.') } },
    )
    return () => { on = false }
  }, [options.weight, options.size])
  useEffect(() => {
    if (IN_CLAUDE) return
    history.replaceState(null, '', '#' + new URLSearchParams({ icon: selected, ...options }))
  }, [selected, options])

  const found = useMemo(() => {
    const words = query.toLowerCase().replaceAll('_', ' ').split(/\s+/).filter(Boolean)
    return icons.filter((i) => {
      const text = `${i.en} ${i.name} ${i.ar} ${i.group}`.toLowerCase().replaceAll('_', ' ')
      return words.every((w) => text.includes(w))
    })
  }, [icons, query])
  const icon = icons.find((i) => i.name === selected) ?? icons[0]
  const detail = icon && drawings && <IconDetail icon={icon} options={options} drawings={drawings} onOptions={change} />

  return (
    <>
      <header className="flex items-center gap-3 bg-brand px-4 py-3 text-ink sm:gap-4 sm:px-6">
        <img src={asset('crown-logo.svg')} alt="Crown Car Wash & Cafe" className="box-content h-6 w-auto rounded-sm bg-white p-2 sm:h-9 sm:px-3" />
        <h1 className="me-auto text-xl font-extrabold sm:text-3xl">Symbols</h1>
        {!IN_CLAUDE && <a
          href={asset('crown-symbols.zip')}
          download
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 border-ink bg-transparent px-3 text-[15px] text-ink hover:bg-ink hover:text-white dark:border-ink dark:bg-transparent dark:hover:bg-ink')}
        >
          Download all
        </a>}
      </header>

      <div className="z-10 flex flex-wrap items-end gap-x-5 gap-y-3 border-b bg-background px-4 py-3.5 sm:px-6 panel:sticky panel:top-0">
        <InputGroup className="h-11 w-full panel:w-72 panel:flex-1 panel:max-w-sm">
          <InputGroupInput
            type="search"
            aria-label="Search icons"
            placeholder="Search in English or Arabic"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="text-base md:text-base"
          />
          <InputGroupAddon><Symbol path={drawings?.search.o} size={20} className="size-5" /></InputGroupAddon>
        </InputGroup>
        <OptionGroup label="Style" value={options.style} options={STYLE_OPTIONS} onChange={(style) => change({ style })} />
        <OptionGroup label="Weight" value={options.weight} options={plain(WEIGHTS) as never} onChange={(weight) => change({ weight })} />
        <OptionGroup label="Size" value={options.size} options={plain(SIZES) as never} onChange={(size) => change({ size })} />
        <OptionGroup label="Background" value={options.bg} options={BG_OPTIONS} onChange={(bg) => change({ bg })} />
      </div>

      <div className="grid items-start panel:grid-cols-[minmax(0,1fr)_23rem]">
        <main className="px-4 pt-4 pb-16 sm:px-6">
          <p role="status" className="text-[15px] text-muted-foreground">
            {found.length > 0 && (found.length === 1 ? '1 icon' : `${found.length} icons`)}
          </p>
          {failed && !drawings ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>The icons did not load</EmptyTitle>
                <EmptyDescription>Check your connection, then try again.</EmptyDescription>
              </EmptyHeader>
              <Button className="h-11" onClick={() => location.reload()}>Try again</Button>
            </Empty>
          ) : icons.length > 0 && found.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No icons found</EmptyTitle>
                <EmptyDescription>Try another word, such as “car”, “pay” or “قهوة”.</EmptyDescription>
              </EmptyHeader>
              <Button variant="outline" className="h-11" onClick={() => setQuery('')}>Clear search</Button>
            </Empty>
          ) : (
            <IconGrid icons={found} drawings={drawings} style={options.style} bg={options.bg} selected={icon?.name ?? ''} onSelect={select} />
          )}
        </main>

        {isWide && icon && (
          <aside aria-label="Selected icon" className="sticky top-24 max-h-[calc(100dvh-6rem)] overflow-y-auto p-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-bold">{icon.en}</CardTitle>
                <CardDescription className="text-base"><span lang="ar" dir="rtl">{icon.ar}</span></CardDescription>
              </CardHeader>
              <CardContent>{detail}</CardContent>
            </Card>
          </aside>
        )}
      </div>

      {!isWide && icon && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="max-h-[88dvh] gap-0 overflow-y-auto [&>[data-slot=sheet-close]]:size-11 pb-[env(safe-area-inset-bottom)]">
            <SheetHeader>
              <SheetTitle className="text-2xl font-bold">{icon.en}</SheetTitle>
              <SheetDescription className="text-base"><span lang="ar" dir="rtl">{icon.ar}</span></SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-6">{detail}</div>
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}
