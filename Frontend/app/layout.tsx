//app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider, AuthProvider, MotionConfigProvider } from '@/components/providers'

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
          <MotionConfigProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </MotionConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
