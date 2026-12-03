import type { Metadata } from 'next';
import { requireAccount } from '@/lib/requireAccount';

export const metadata: Metadata = { title: 'Conta — Princípio Divino', robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAccount();
  return children;
}
