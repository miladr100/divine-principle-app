'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { useLibrary } from '@/lib/library';
import type { StudyItem } from '@/lib/public';
import styles from './study.module.css';

const categories = {
  bookmarks: { label: 'Salvos', itemLabel: 'Salvo', empty: 'Nenhum trecho salvo ainda.', hint: 'Selecione uma frase durante a leitura e toque em Salvar.' },
  highlights: { label: 'Destaques', itemLabel: 'Destaque', empty: 'Nenhum destaque ainda.', hint: 'Selecione uma frase durante a leitura para destacá-la.' },
  notes: { label: 'Notas', itemLabel: 'Nota', empty: 'Nenhuma nota ainda.', hint: 'Selecione uma frase durante a leitura para adicionar uma nota.' }
} as const;
type Kind = keyof typeof categories;
type Filter = 'all' | Kind;
type IconName = Filter | 'search' | 'arrow';
const kinds: Kind[] = ['bookmarks', 'highlights', 'notes'];
const filters: Filter[] = ['all', ...kinds];
const paths: Record<IconName, string> = {
  all: 'M4 5h16M4 12h16M4 19h16',
  bookmarks: 'M6 4h12v17l-6-4-6 4z',
  highlights: 'm4 15 10-10 5 5L9 20H4zM12 7l5 5M3 22h18',
  notes: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6',
  search: 'M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6'
};
const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' });

function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function searchable(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export default function StudyCollection({ titles }: { titles: Record<string, string> }) {
  const { doc, ready, removeStudyItem } = useLibrary();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const items = useMemo(() => kinds.flatMap((kind) =>
    doc[kind].map((item: StudyItem) => ({
      kind,
      item,
      title: titles[item.sectionId] || 'Trecho do livro',
      date: Date.parse(item.createdAt)
    }))
  ).sort((a, b) => (b.date || 0) - (a.date || 0)), [doc, titles]);

  const terms = searchable(query).trim().split(/\s+/).filter(Boolean);
  const visible = items.filter(({ kind, item, title }) => {
    if (filter !== 'all' && kind !== filter) return false;
    if (!terms.length) return true;
    const text = searchable([title, item.selectedText, item.noteText].join(' '));
    return terms.every((term) => text.includes(term));
  });
  const category = filter === 'all' ? undefined : categories[filter];

  return (
    <div className={styles.study}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Biblioteca pessoal</p>
        <h1>Meu Estudo</h1>
        <p>Reveja seus trechos salvos, destaques e notas em um só lugar.</p>
      </header>

      <div className={styles.filters} role="group" aria-label="Filtrar por tipo">
        {filters.map((kind) => (
          <button key={kind} type="button" aria-pressed={filter === kind} onClick={() => { setFilter(kind); setPending(null); }}>
            <Icon name={kind} />
            <span>{kind === 'all' ? 'Todos' : categories[kind].label}</span>
            <span className={styles.count}>{ready ? (kind === 'all' ? items.length : doc[kind].length) : '–'}</span>
          </button>
        ))}
      </div>

      <search className={styles.search}>
        <Icon name="search" />
        <input type="search" aria-label="Buscar no meu estudo" placeholder="Buscar nos seus itens" value={query} onChange={(event) => { setQuery(event.target.value); setPending(null); }} />
      </search>

      <section aria-labelledby="study-results" aria-busy={!ready}>
        <div className={styles.resultsHeading}>
          <h2 id="study-results" ref={resultsHeading} tabIndex={-1}>{terms.length ? 'Resultados da busca' : category?.label ?? 'Itens recentes'}</h2>
          {ready && <span>{visible.length} {visible.length === 1 ? 'item' : 'itens'}</span>}
        </div>
        <span className={styles.srOnly} role="status">{announcement}</span>
        {!ready ? <p className={styles.empty} role="status">Carregando seu estudo…</p> : visible.length === 0 ? (
          <div className={styles.empty}>
            <Icon name={terms.length ? 'search' : filter} />
            <h3>{terms.length ? 'Nenhum resultado' : category?.empty ?? 'Sua coleção começa na leitura'}</h3>
            <p>{terms.length ? 'Tente outra palavra ou selecione “Todos” para ampliar a busca.' : category?.hint ?? 'Selecione uma frase no livro para salvar, destacar ou anotar.'}</p>
            {terms.length
              ? <button type="button" onClick={() => { setQuery(''); resultsHeading.current?.focus(); }}>Limpar busca</button>
              : <Link href="/indice">Explorar o livro <Icon name="arrow" /></Link>}
          </div>
        ) : (
          <ul className={styles.items}>
            {visible.map(({ kind, item, title, date }) => {
              const key = `${kind}:${item.id}`;
              return (
                <li className={styles.card} key={key} data-kind={kind}>
                  <div className={styles.meta}>
                    <span className={styles.badge}><Icon name={kind} /> {categories[kind].itemLabel}</span>
                    {Number.isFinite(date) && <time dateTime={item.createdAt}>{dateFormat.format(date)}</time>}
                  </div>
                  <h3>{title}</h3>
                  <blockquote>{item.selectedText}</blockquote>
                  {item.noteText && <p className={styles.note}><strong>Minha nota</strong>{item.noteText}</p>}
                  <div className={styles.actions}>
                    <Link href={{ pathname: `/ler/${item.sectionId}`, query: { p: item.paragraphId } }}>Abrir na leitura <Icon name="arrow" /></Link>
                    <button type="button" aria-expanded={pending === key} onClick={() => { setPending(pending === key ? null : key); setAnnouncement(''); }}>{pending === key ? 'Cancelar' : 'Remover'}</button>
                  </div>
                  {pending === key && (
                    <div className={styles.confirm}>
                      <span>Remover este item do seu estudo?</span>
                      <button type="button" onClick={() => {
                        removeStudyItem(kind, item.id);
                        setPending(null);
                        setAnnouncement('Item removido.');
                        resultsHeading.current?.focus();
                      }}>Confirmar remoção</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
