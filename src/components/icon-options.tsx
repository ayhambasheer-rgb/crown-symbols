import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Symbol } from '@/components/symbol'
import { BACKGROUNDS, SIZES, STYLES, WEIGHTS, type Options } from '@/lib/icons'

const CHOICES = [
  { key: 'style', label: 'Style', values: STYLES },
  { key: 'weight', label: 'Weight', values: WEIGHTS },
  { key: 'size', label: 'Size', values: SIZES },
  { key: 'bg', label: 'Background', values: BACKGROUNDS },
] as const

type Props = {
  options: Options
  onOptions: (change: Partial<Options>) => void
  query: string
  onQuery: (query: string) => void
  searchIcon?: string
}

export function IconOptions({ options, onOptions, query, onQuery, searchIcon }: Props) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4">
      <Field className="w-full max-w-sm">
        <FieldLabel htmlFor="search">Search</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="search"
            type="search"
            placeholder="English or Arabic"
            autoComplete="off"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
          <InputGroupAddon>
            <Symbol path={searchIcon} />
          </InputGroupAddon>
        </InputGroup>
      </Field>
      {CHOICES.map(({ key, label, values }) => (
        <Field key={key} className="w-fit">
          <FieldLabel id={`${key}-label`}>{label}</FieldLabel>
          <ToggleGroup
            variant="outline"
            aria-labelledby={`${key}-label`}
            value={[options[key]]}
            onValueChange={([value]) => value && onOptions({ [key]: value })}
          >
            {values.map((value) => (
              <ToggleGroupItem key={value} value={value}>
                {value[0].toUpperCase() + value.slice(1)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
      ))}
    </div>
  )
}
