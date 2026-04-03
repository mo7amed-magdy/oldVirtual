//app/layout.tsx
import type { Metadata } from 'next'
<<<<<<< HEAD
import { Analytics } from '@vercel/analytics/next'
=======
import { Inter } from 'next/font/google'
>>>>>>> 36521d8ea464c7f34954c0d153d695e850192a3f
import './globals.css'
import { ThemeProvider } from '@/components/theme-context'

export const metadata: Metadata = {
  title: 'Virtual Tracker - Time Tracking & Productivity',
  description: 'Track time, monitor productivity, and manage your remote team with Virtual Tracker.',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased" style={{ fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
