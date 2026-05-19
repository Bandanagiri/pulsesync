import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { SessionProviderWrapper } from '@/components/providers'

export const metadata: Metadata = {
  title: 'PulseSync AI — Align Goals. Accelerate Performance.',
  description: 'Enterprise goal-setting and performance tracking portal powered by Claude AI',
  icons: { icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">P</text></svg>' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ background: '#04040f' }}>
        <SessionProviderWrapper>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#111128',
                border: '1px solid rgba(255,255,255,.1)',
                color: '#e8e8ff',
                fontFamily: 'Outfit, sans-serif',
              },
            }}
          />
        </SessionProviderWrapper>
      </body>
    </html>
  )
}
