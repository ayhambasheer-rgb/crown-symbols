import { memo } from 'react'
import { Item, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import { pathOf, type Drawings, type Icon, type Style } from '@/lib/icons'

type TileProps = { icon: Icon; path?: string; selected: boolean; onSelect: (name: string) => void }

const Tile = memo(function Tile({ icon, path, selected, onSelect }: TileProps) {
  return (
    <Item
      variant={selected ? 'muted' : 'default'}
      className="flex-col flex-nowrap justify-start pt-4"
      render={
        <a
          href={`#${icon.name}`}
          data-icon-name={icon.name}
          aria-current={selected || undefined}
          onClick={(e) => {
            e.preventDefault()
            onSelect(icon.name)
          }}
        />
      }
    >
      <ItemMedia className={cn(selected && 'text-selected')}>
        <Symbol path={path} className="size-8" />
      </ItemMedia>
      <ItemTitle className={cn('line-clamp-2 text-center', !selected && 'font-normal text-muted-foreground')}>{icon.en}</ItemTitle>
    </Item>
  )
})

type GridProps = {
  icons: Icon[]
  drawings: Drawings
  style: Style
  selected: string
  onSelect: (name: string) => void
  /** Show category headings */
  headings: boolean
}

export function IconGrid({ icons, drawings, style, selected, onSelect, headings }: GridProps) {
  const groups = [...new Set(icons.map((i) => i.group))]
  return groups.map((group) => (
    <section key={group} aria-label={group} className="flex flex-col gap-2">
      {headings && <h2 className="text-sm font-medium">{group}</h2>}
      <ItemGroup className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-1">
        {icons
          .filter((i) => i.group === group)
          .map((i) => (
            <Tile key={i.name} icon={i} path={pathOf(drawings[i.name], style)} selected={i.name === selected} onSelect={onSelect} />
          ))}
      </ItemGroup>
    </section>
  ))
}
