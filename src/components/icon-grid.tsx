import { memo } from 'react'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import { SURFACE, pathOf, type Background, type Drawings, type Icon, type Style } from '@/lib/icons'

type TileProps = { icon: Icon; path?: string; bg: Background; selected: boolean; onSelect: (name: string) => void }

const Tile = memo(function Tile({ icon, path, bg, selected, onSelect }: TileProps) {
  return (
    <li>
      <button
        type="button"
        data-icon-name={icon.name}
        aria-pressed={selected}
        onClick={() => onSelect(icon.name)}
        className="group flex size-full cursor-pointer flex-col items-center overflow-hidden rounded-lg border bg-card pb-2.5 text-center outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:ring-2 aria-pressed:ring-foreground"
      >
        <span className={cn('mb-2 grid h-22 w-full place-items-center border-b', SURFACE[bg])}>
          <Symbol path={path} size={44} />
        </span>
        <span className="px-1.5 text-sm leading-snug font-medium">{icon.en}</span>
        <span lang="ar" dir="rtl" className="px-1.5 text-[13px] leading-normal text-muted-foreground">
          {icon.ar}
        </span>
      </button>
    </li>
  )
})

type GridProps = {
  icons: Icon[]
  drawings?: Drawings
  style: Style
  bg: Background
  selected: string
  onSelect: (name: string) => void
}

export function IconGrid({ icons, drawings, style, bg, selected, onSelect }: GridProps) {
  const groups = [...new Set(icons.map((i) => i.group))]
  return groups.map((group) => (
    <section key={group} className="mt-7 first:mt-4">
      <h2 className="mb-3 text-xl font-bold">{group}</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))]">
        {icons
          .filter((i) => i.group === group)
          .map((i) => (
            <Tile
              key={i.name}
              icon={i}
              path={drawings && pathOf(drawings[i.name], style)}
              bg={bg}
              selected={i.name === selected}
              onSelect={onSelect}
            />
          ))}
      </ul>
    </section>
  ))
}
