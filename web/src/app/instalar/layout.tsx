import type { Metadata } from 'next';
import { requireAccount } from '@/lib/requireAccount';

export const metadata: Metadata = {
  title: 'Instalar o site — Princípio Divino'
};

export default async function InstallLayout({ children }: { children: React.ReactNode }) {
  await requireAccount();
  return children;
}
