import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { FinanceProvider } from '@/components/FinanceProvider';
import { AppShell } from '@/components/AppShell';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Smart Vin AI — Website & Aplikasi Pencatatan Keuangan Berbasis AI',
  description:
    'Website dan aplikasi pencatatan keuangan pribadi cerdas berbasis AI dengan input bahasa alami, scan struk Gemini Vision, anggaran, target tabungan, dan asisten AI.',
  icons: {
    icon: [
      { url: '/logo-smartvin.png', type: 'image/png' },
      { url: '/logo-smartfin.svg', type: 'image/svg+xml' },
    ],
    apple: '/logo-smartvin.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans antialiased">
        <AuthProvider>
          <FinanceProvider>
            <AppShell>{children}</AppShell>
          </FinanceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
