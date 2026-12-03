'use client';

import { useLibrary } from '@/lib/library';
import { HomeLanding } from './HomeLanding';
import { HomeToday } from './HomeToday';

export function HomeSwitch({ day, quote, reflection, sectionId, titles }: { day: number; quote: string; reflection: string; sectionId?: string; titles: Record<string, string> }) {
  const { ready, account } = useLibrary();
  if (!ready) return <p className="muted">Carregando…</p>;
  if (account) return <HomeToday day={day} quote={quote} reflection={reflection} sectionId={sectionId} titles={titles} />;
  return <HomeLanding day={day} quote={quote} reflection={reflection} sectionId={sectionId} />;
}
