import type { Metadata } from 'next';
import { Fraunces, Archivo_Black, Archivo, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
});

const archivoBlack = Archivo_Black({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-archivo-black',
});

const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-archivo',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'QA Autopilot Platform',
  description: 'Zero-Script QA Autopilot Platform',
};

import { SidebarProvider } from '@/components/SidebarProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${archivoBlack.variable} ${archivo.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background text-on-surface antialiased font-sans" suppressHydrationWarning>
        <ThemeProvider>
          <SidebarProvider>
            {children}
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
