'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SearchHit } from '@/lib/public';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);

  const search = async (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) {
      setHits([]);
      return;
    }
    const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
    setHits(await response.json());
  };

  return (
    <>
      <h1>Pesquisa</h1>
      <input type="search" value={query} placeholder="Pesquisar no Princípio Divino" onChange={(event) => search(event.target.value)} />
      <div>
        {hits.map((hit) => (
          <Link key={hit.paragraphId} className="hit" href={`/ler/${hit.sectionId}?p=${hit.paragraphId}`}>
            <strong>{hit.title}</strong>
            <span className="muted">{hit.meta}</span>
            <p>{hit.text.slice(0, 220)}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
