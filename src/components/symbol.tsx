import type { ComponentProps } from 'react'

/** One Crown icon, in the text colour around it. */
export function Symbol({ path, size, ...props }: { path?: string; size: number } & ComponentProps<'svg'>) {
  return (
    <svg width={size} height={size} viewBox="0 -960 960 960" fill="currentColor" aria-hidden={props['aria-label'] ? undefined : true} {...props}>
      {path && <path d={path} />}
    </svg>
  )
}
