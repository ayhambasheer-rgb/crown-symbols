import type { ComponentProps } from 'react'

/** One Crown icon, in the text colour around it. */
export function Symbol({ path, ...props }: { path?: string } & ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden={props['aria-label'] ? undefined : true} {...props}>
      {path && <path d={path} />}
    </svg>
  )
}
