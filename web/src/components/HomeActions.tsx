'use client';

import Link from 'next/link';
import { useLibrary } from '@/lib/library';

export function ContinueReading({ fallbackId }: { fallbackId?: string }) {
  const { doc } = useLibrary();
  const sectionId = doc.lastLocation?.sectionId || fallbackId;
  const paragraph = doc.lastLocation?.paragraphId;
  const href = sectionId ? `/ler/${sectionId}${paragraph ? `?p=${paragraph}` : ''}` : '/indice';
  return (
    <>
      <h2>Continuar</h2>
      <Link className="card continue" href={href}>
        <strong>{doc.lastLocation ? 'De onde você parou' : 'Leitura de hoje'}</strong>
        <span className="muted">Abrir o texto</span>
      </Link>
    </>
  );
}

export function HomeActions({ day, sectionId, shareText }: { day: number; sectionId?: string; shareText: string }) {
  const { doc, toggleLike } = useLibrary();
  const liked = doc.likedDays.includes(day);
  return (
    <div className="hero-actions">
      <button type="button" onClick={() => toggleLike(day)}>
        <span className={`hero-icon${liked ? ' on' : ''}`} aria-hidden="true">{liked ? '♥' : '♡'}</span>
        <span>{liked ? 'Curtido' : 'Curtir'}</span>
      </button>
      <button type="button" onClick={() => navigator.share?.({ text: shareText }).catch(() => navigator.clipboard.writeText(shareText))}>
        <span className="hero-icon" aria-hidden="true">↗</span>
        <span>Enviar</span>
      </button>
      <Link href={sectionId ? `/ler/${sectionId}` : '/indice'}>
        <span className="hero-icon" aria-hidden="true">▤</span>
        <span>Livro</span>
      </Link>
    </div>
  );
}
