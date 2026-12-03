import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Criar conta — Princípio Divino', robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
