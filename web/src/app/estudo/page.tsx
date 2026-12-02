'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useLibrary } from '@/lib/library';
import { StudyItem } from '@/lib/public';

const KINDS = [
  { key: 'highlights', label: 'Destaques', empty: 'Nenhum destaque ainda.' },
  { key: 'bookmarks', label: 'Salvos', empty: 'Nenhum trecho salvo ainda.' },
  { key: 'notes', label: 'Notas', empty: 'Nenhuma nota ainda.' }
] as const;

export default function StudyPage() {
  const { doc } = useLibrary();
  const [open, setOpen] = useState<typeof KINDS[number]['key'] | null>(null);
  const items: StudyItem[] = open ? doc[open] : [];
  return (
    <>
      <h1>Meu Estudo</h1>
      {KINDS.map((kind) => (
        <button key={kind.key} className="card" onClick={() => setOpen(open === kind.key ? null : kind.key)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
          <strong>{kind.label}</strong>
          <span>{doc[kind.key].length}</span>
        </button>
      ))}
      {open && items.length === 0 ? <p className="muted">{KINDS.find((kind) => kind.key === open)?.empty}</p> : null}
      {items.map((item) => (
        <Link key={item.id} className="hit" href={`/ler/${item.sectionId}?p=${item.paragraphId}`}>
          <p>{item.selectedText}</p>
          {item.noteText ? <p><em>{item.noteText}</em></p> : null}
        </Link>
      ))}
    </>
  );
}
