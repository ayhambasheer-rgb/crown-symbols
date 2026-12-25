import { StrictMode, useSyncExternalStore, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'next-themes'
import App from '@/App'
import { readTheme, watchTheme } from '@/lib/claude'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import '@/index.css'

function Theme({ children }: { children: ReactNode }) {
  const forced = useSyncExternalStore(watchTheme, readTheme)
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem forcedTheme={forced}>{children}</ThemeProvider>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme>
      <TooltipProvider>
        <App />
      </TooltipProvider>
      <Toaster position="bottom-center" />
    </Theme>
  </StrictMode>,
)
