import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { IconDetail } from '@/components/icon-detail'
import { IconGrid } from '@/components/icon-grid'
import { IconOptions } from '@/components/icon-options'
import { Symbol } from '@/components/symbol'
import { useMediaQuery } from '@/hooks/use-media-query'
import { IN_CLAUDE } from '@/lib/claude'
import {
  BACKGROUNDS, SIZES, STYLES, WEIGHTS, asset, loadDrawings, loadIcons,
  type Drawings, type Icon, type Options,
} from '@/lib/icons'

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

export default function App() {
  const [start] = useState(fromLink)
  const [options, setOptions] = useState(start.options)
  const [selected, setSelected] = useState(start.icon)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [icons, setIcons] = useState<Icon[]>([])
  const [drawings, setDrawings] = useState<Drawings>()
  const [failed, setFailed] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const change = useCallback((c: Partial<Options>) => setOptions((o) => ({ ...o, ...c })), [])
  const select = useCallback((name: string) => {
    setSelected(name)
    setOpen(true)
  }, [])

  useEffect(() => {
    loadIcons().then(setIcons, () => setFailed(true))
  }, [])
  useEffect(() => {
    let on = true
    loadDrawings(options.weight, options.size).then(
      (d) => on && setDrawings(d),
      () => {
        if (!on) return
        setFailed(true)
        toast.error('The icons did not load. Check your connection.')
      },
    )
    return () => {
      on = false
    }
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
  const ready = icon && drawings

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center gap-3 bg-brand px-4 py-3 text-ink md:px-6">
        <img src={asset('crown-logo.svg')} alt="Crown" className="h-8 w-auto md:h-10" />
        <h1 className="font-heading text-xl font-bold md:text-2xl">Symbols</h1>
        {!IN_CLAUDE && (
          <a href={asset('crown-symbols.zip')} download className={buttonVariants({ className: 'ms-auto' })}>
            <Symbol path={drawings?.download.o} data-icon="inline-start" />
            <span className="max-sm:sr-only">Download all</span>
          </a>
        )}
      </header>

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <IconOptions options={options} onOptions={change} query={query} onQuery={setQuery} searchIcon={drawings?.search.o} />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <main className="flex flex-col gap-8">
            <p role="status" className="text-sm text-muted-foreground">
              {ready && (found.length === 1 ? '1 icon' : `${found.length} icons`)}
            </p>
            {failed && !ready ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>The icons did not load</EmptyTitle>
                  <EmptyDescription>Check your connection, then try again.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button onClick={() => location.reload()}>Try again</Button>
                </EmptyContent>
              </Empty>
            ) : !ready ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
                {Array.from({ length: 12 }, (_, k) => (
                  <Skeleton key={k} className="aspect-square w-full" />
                ))}
              </div>
            ) : found.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Symbol path={drawings.search.o} />
                  </EmptyMedia>
                  <EmptyTitle>No icons found</EmptyTitle>
                  <EmptyDescription>Try another word, such as “car”, “pay” or “قهوة”.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <IconGrid icons={found} drawings={drawings} style={options.style} bg={options.bg} selected={icon.name} onSelect={select} />
            )}
          </main>

          {isDesktop && ready && (
            <aside aria-label="Selected icon" className="sticky top-6 max-h-[calc(100svh-3rem)] overflow-y-auto rounded-xl p-px">
              <Card>
                <CardHeader>
                  <CardTitle>{icon.en}</CardTitle>
                  <CardDescription lang="ar">{icon.ar}</CardDescription>
                </CardHeader>
                <CardContent>
                  <IconDetail icon={icon} options={options} drawings={drawings} />
                </CardContent>
              </Card>
            </aside>
          )}
        </div>
      </div>

      {!isDesktop && ready && (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{icon.en}</DrawerTitle>
              <DrawerDescription lang="ar">{icon.ar}</DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto p-4">
              <IconDetail icon={icon} options={options} drawings={drawings} />
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
