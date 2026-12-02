import type { Metadata } from 'next';
import './globals.css';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: 'Princípio Divino',
  description: 'Leitura do Princípio Divino na web',
  appleWebApp: { capable: true, title: 'Princípio Divino', statusBarStyle: 'default' },
  icons: { apple: '/book-icon.png' }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-appearance="blue">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
