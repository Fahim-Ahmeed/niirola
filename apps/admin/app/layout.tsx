import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';

import ReduxProvider from '@/providers/ReduxProvider';
import { AdminAuthProvider } from '@/features/auth/context/AdminAuthContext';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Niirola Admin',
    template: '%s | Niirola Admin',
  },
  description: 'Niirola administration dashboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F7F8F5] font-sans text-[#263A31]">
        <ReduxProvider>
          <AdminAuthProvider>{children}</AdminAuthProvider>
        </ReduxProvider>

        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={4000}
          expand={false}
          visibleToasts={4}
        />
      </body>
    </html>
  );
}
