'use client';

import { ContinueReading, HomeActions } from './HomeActions';
import { InstallBanner } from './InstallBanner';

export function HomeToday({ day, quote, reflection, sectionId }: { day: number; quote: string; reflection: string; sectionId?: string }) {
  return (
    <>
      <InstallBanner />
      <h1>{greeting()}</h1>
      <section className="card">
        <p className="quote">“{quote}”</p>
        <p>{reflection}</p>
        <HomeActions day={day} sectionId={sectionId} shareText={`“${quote}”\n\n${reflection}`} />
      </section>
      <ContinueReading fallbackId={sectionId} />
    </>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
