import { memo } from 'react'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from '@/components/ui/item'
import { Symbol } from '@/components/symbol'
import { cn } from '@/lib/utils'
import { SURFACE, pathOf, type Background, type Drawings, type Icon, type Style } from '@/lib/icons'

type TileProps = { icon: Icon; path?: string; bg: Background; selected: boolean; onSelect: (name: string) => void }

const Tile = memo(function Tile({ icon, path, bg, selected, onSelect }: TileProps) {
  return (
    <Item
      variant={selected ? 'muted' : 'outline'}
      render={<button type="button" data-icon-name={icon.name} aria-pressed={selected} onClick={() => onSelect(icon.name)} />}
    >
      <ItemHeader>
        <div className={cn('grid aspect-square w-full place-items-center rounded-sm', SURFACE[bg])}>
          <Symbol path={path} className="size-12" />
        </div>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>{icon.en}</ItemTitle>
        <ItemDescription lang="ar">{icon.ar}</ItemDescription>
      </ItemContent>
    </Item>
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
    <section key={group} aria-label={group} className="flex flex-col gap-4">
      <h2 className="font-heading text-xl font-bold">{group}</h2>
      <ItemGroup className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]">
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
      </ItemGroup>
    </section>
  ))
}
