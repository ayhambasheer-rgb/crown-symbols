import { useId, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type Props<T extends string> = {
  label: string
  value: T
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}

/** A single choice. One option is always on. */
export function OptionGroup<T extends string>({ label, value, options, onChange }: Props<T>) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <span id={id} className="text-[13px] leading-none font-semibold text-muted-foreground">
        {label}
      </span>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        spacing={0}
        value={[value]}
        onValueChange={(v) => v[0] && onChange(v[0] as T)}
      >
        {options.map((o) => (
          <ToggleGroupItem
            key={o.value}
            value={o.value}
            className="h-11 gap-2 text-[15px] group-data-[spacing=0]/toggle-group:px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
