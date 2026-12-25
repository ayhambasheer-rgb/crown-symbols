import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { IconDetail } from '@/components/icon-detail'
import { IconGrid } from '@/components/icon-grid'
import { LibrarySidebar } from '@/components/library-sidebar'
import { LibraryToolbar } from '@/components/library-toolbar'
import { Symbol } from '@/components/symbol'
import { useMediaQuery } from '@/hooks/use-media-query'
import { IN_CLAUDE } from '@/lib/claude'
import {
  BACKGROUNDS, SIZES, STYLES, WEIGHTS, loadDrawings, loadIcons,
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
  return { icon: q.get('icon') ?? 'sport_car', group: q.get('category'), options }
}

export default function App() {
  const [start] = useState(fromLink)
  const [options, setOptions] = useState(start.options)
  const [selected, setSelected] = useState(start.icon)
  const [group, setGroup] = useState(start.group)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [icons, setIcons] = useState<Icon[]>([])
  const [drawings, setDrawings] = useState<Drawings>()
  const [failed, setFailed] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const hasPanel = useMediaQuery('(min-width: 1280px)')
  const isPhone = useMediaQuery('(max-width: 767px)')

  const change = useCallback((c: Partial<Options>) => setOptions((o) => ({ ...o, ...c })), [])
  const select = useCallback((name: string) => {
    setSelected(name)
    setOpen(true)
  }, [])
  const showGroup = useCallback((g: string | null) => {
    setGroup(g)
    setQuery('')
    window.scrollTo({ top: 0 })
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
    history.replaceState(null, '', '#' + new URLSearchParams({ icon: selected, ...(group && { category: group }), ...options }))
  }, [selected, group, options])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || (e.target as HTMLElement).closest('input,textarea')) return
      e.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const words = query.toLowerCase().replaceAll('_', ' ').split(/\s+/).filter(Boolean)
  const searching = words.length > 0
  const category = icons.some((i) => i.group === group) ? group : null
  const found = useMemo(() => {
    if (!searching) return category ? icons.filter((i) => i.group === category) : icons
    const matches = (text: (i: Icon) => string) =>
      icons.filter((i) => words.every((w) => text(i).toLowerCase().replaceAll('_', ' ').includes(w)))
    const byName = matches((i) => `${i.en} ${i.name} ${i.ar}`)
    // Fall back to the category, so "payment" still finds something
    return byName.length ? byName : matches((i) => `${i.en} ${i.name} ${i.ar} ${i.group}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icons, query, category])
  const icon = icons.find((i) => i.name === selected) ?? icons[0]
  const ready = icon && drawings
  const title = searching ? 'Search results' : (category ?? 'All icons')
  const detail = ready && <IconDetail icon={icon} options={options} drawings={drawings} onOptions={change} />

  return (
    <SidebarProvider>
      <LibrarySidebar icons={icons} drawings={drawings} group={searching ? '' : category} onGroup={showGroup} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4! self-center!" />
          <Breadcrumb className="max-sm:hidden">
            <BreadcrumbList>
              {title === 'All icons' ? (
                <BreadcrumbItem>
                  <BreadcrumbPage>Icons</BreadcrumbPage>
                </BreadcrumbItem>
              ) : (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<button type="button" onClick={() => showGroup(null)} />}>Icons</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{title}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          <InputGroup className="ml-auto max-w-xs">
            <InputGroupInput
              ref={search}
              role="searchbox"
              aria-label="Search icons in English or Arabic"
              placeholder="Search icons"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <InputGroupAddon>
              <Symbol path={drawings?.search.o} />
            </InputGroupAddon>
            {query ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('')
                    search.current?.focus()
                  }}
                >
                  <Symbol path={drawings?.close.o} />
                </InputGroupButton>
              </InputGroupAddon>
            ) : (
              <InputGroupAddon align="inline-end" className="max-md:hidden">
                <Kbd>/</Kbd>
              </InputGroupAddon>
            )}
          </InputGroup>
        </header>

        <div className="flex flex-1 flex-col gap-8 p-4 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
              <p role="status" className="text-sm text-muted-foreground">
                {ready ? (found.length === 1 ? '1 icon' : `${found.length} icons`) : 'Loading'}
              </p>
            </div>
            <LibraryToolbar options={options} onOptions={change} />
          </div>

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
            <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-4">
              {Array.from({ length: 24 }, (_, k) => (
                <Skeleton key={k} className="h-22 w-full" />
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
            <IconGrid
              icons={found}
              drawings={drawings}
              style={options.style}
              selected={hasPanel || open ? icon.name : ''}
              onSelect={select}
              headings={searching || !category}
            />
          )}
        </div>
      </SidebarInset>

      {hasPanel && (
        <Sidebar
          side="right"
          collapsible="none"
          aria-label="Selected icon"
          className="sticky top-0 h-svh border-l"
          style={{ '--sidebar-width': '20rem' } as React.CSSProperties}
        >
          <SidebarHeader className="h-14 justify-center border-b px-4">
            <h2 className="font-heading font-semibold">{icon?.en}</h2>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup className="p-4">{detail || <Skeleton className="aspect-square w-full" />}</SidebarGroup>
          </SidebarContent>
        </Sidebar>
      )}
      {!hasPanel && !isPhone && ready && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{icon.en}</SheetTitle>
              <SheetDescription>{icon.group}</SheetDescription>
            </SheetHeader>
            <div className="overflow-y-auto px-4 pb-6">{detail}</div>
          </SheetContent>
        </Sheet>
      )}
      {isPhone && ready && (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{icon.en}</DrawerTitle>
              <DrawerDescription>{icon.group}</DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto p-4">{detail}</div>
          </DrawerContent>
        </Drawer>
      )}
    </SidebarProvider>
  )
}
