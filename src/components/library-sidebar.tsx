import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar,
} from '@/components/ui/sidebar'
import { Symbol } from '@/components/symbol'
import { IN_CLAUDE } from '@/lib/claude'
import { GROUP_ICON, asset, type Drawings, type Icon } from '@/lib/icons'

type Props = {
  icons: Icon[]
  drawings?: Drawings
  /** null shows every category */
  group: string | null
  onGroup: (group: string | null) => void
}

export function LibrarySidebar({ icons, drawings, group, onGroup }: Props) {
  const { setOpenMobile } = useSidebar()
  const counts = new Map<string, number>()
  for (const i of icons) counts.set(i.group, (counts.get(i.group) ?? 0) + 1)
  const go = (g: string | null) => {
    onGroup(g)
    setOpenMobile(false)
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => go(null)}>
              <img src={asset('favicon.svg')} alt="" className="size-8" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-heading font-semibold">Crown Symbols</span>
                <span className="truncate text-xs text-muted-foreground">Icon library 1.0</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={group === null} onClick={() => go(null)}>
                  <Symbol path={drawings?.grid_view.o} />
                  <span>All icons</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{icons.length || ''}</SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Categories</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {[...counts].map(([g, n]) => (
                <SidebarMenuItem key={g}>
                  <SidebarMenuButton isActive={group === g} onClick={() => go(g)}>
                    <Symbol path={drawings?.[GROUP_ICON[g]]?.o} />
                    <span>{g}</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{n}</SidebarMenuBadge>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!IN_CLAUDE && (
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href={asset('crown-symbols.zip')} download />}>
                <Symbol path={drawings?.download.o} />
                <span>Download all icons</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  )
}
