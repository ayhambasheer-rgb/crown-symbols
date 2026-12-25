/** Support for the private preview inside Claude ("npm run build:claude"). The public site never uses it. */
export const IN_CLAUDE = import.meta.env.MODE === 'claude'

type Downloads = { save(file: { filename: string; data: Blob }): Promise<unknown> }
type ClaudeWindow = Window & { claude?: { use(name: 'downloads'): Promise<Downloads | null> } }

const downloads = IN_CLAUDE ? ((window as ClaudeWindow).claude?.use('downloads').catch(() => null) ?? Promise.resolve(null)) : null

/** Claude asks the person before saving, and they may decline. */
export async function saveInClaude(data: Blob, filename: string) {
  const d = await Promise.race([downloads, new Promise<null>((r) => setTimeout(() => r(null), 5000))])
  if (!d) throw new Error('Downloads are not available here')
  await d.save({ filename, data })
}

/** Claude marks the page root with the theme the person uses. */
export function watchTheme(onChange: () => void) {
  const o = new MutationObserver(onChange)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => o.disconnect()
}
export const readTheme = () => (IN_CLAUDE ? document.documentElement.dataset.theme : undefined)
