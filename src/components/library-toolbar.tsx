import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SIZES, WEIGHTS, type Options, type Size, type Style, type Weight } from '@/lib/icons'

const WEIGHT_ITEMS = WEIGHTS.map((w) => ({ value: w, label: `Weight ${w}` }))
const SIZE_ITEMS = SIZES.map((s) => ({ value: s, label: `${s} px` }))

type Props = { options: Options; onOptions: (change: Partial<Options>) => void }

export function LibraryToolbar({ options, onOptions }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tabs value={options.style} onValueChange={(v) => onOptions({ style: v as Style })}>
        <TabsList aria-label="Style">
          <TabsTrigger value="outline">Outline</TabsTrigger>
          <TabsTrigger value="solid">Solid</TabsTrigger>
        </TabsList>
      </Tabs>
      <Select items={WEIGHT_ITEMS} value={options.weight} onValueChange={(v) => v && onOptions({ weight: v as Weight })}>
        <SelectTrigger aria-label="Weight">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {WEIGHT_ITEMS.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select items={SIZE_ITEMS} value={options.size} onValueChange={(v) => v && onOptions({ size: v as Size })}>
        <SelectTrigger aria-label="Size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {SIZE_ITEMS.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
