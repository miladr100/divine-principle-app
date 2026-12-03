'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useLibrary } from '@/lib/library';
import { EditorialColor, PublicParagraph, PublicRef, PublicSection, ReadingDepth } from '@/lib/public';

const COLORS: Record<EditorialColor, string> = { red: '#ff6b6b', blue: '#48b7ff', yellow: '#e5c84a', white: 'var(--text)' };
const DEPTH: Record<ReadingDepth, EditorialColor[]> = {
  red: ['red'],
  blue: ['red', 'blue'],
  yellow: ['red', 'blue', 'yellow'],
  full: ['red', 'blue', 'yellow', 'white']
};
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const CITE = /—\s*(?:[1-3]\s+|I{1,3}\s+|IV\s+)?[\p{Lu}][\p{L}.]*\s*\d+\s*:\s*\d[\d\s,.:–-]*?(?:\s+e\s+\d+)?(?:\s+cf\.\s+[\p{L}.]+\s*\d+\s*:\s*\d+(?:-\d+)?)?\.?\s*$/u;

export function Reader({ section }: { section: PublicSection }) {
  const router = useRouter();
  const library = useLibrary();
  const { settings } = library.doc;
  const [popup, setPopup] = useState<{ label: string; text: string } | null>(null);
  const [choice, setChoice] = useState<{ paragraphId: string; text: string } | null>(null);
  const [note, setNote] = useState('');
  const [noteFor, setNoteFor] = useState<{ paragraphId: string; text: string } | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [scrolling, setScrolling] = useState(false);
  const [query, setQuery] = useState('');
  const hold = useRef(false);
  const frame = useRef(0);
  const session = useRef(0);

  useEffect(() => {
    library.remember(section.id, section.paragraphs[0]?.id);
    const target = new URLSearchParams(window.location.search).get('p');
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'center' });
  }, [section.id]);

  useEffect(() => {
    if (!speaking) return;
    const mobile = window.matchMedia('(max-width: 720px), (pointer: coarse)').matches;
    if (!mobile) {
      document.getElementById(speaking)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    let attempts = 0;
    let done = false;
    const align = () => {
      if (done || attempts > 4) return;
      const element = document.getElementById(speaking);
      if (!element) return;
      const header = document.querySelector('.top');
      const headerHeight = header instanceof HTMLElement ? header.getBoundingClientRect().height : 0;
      const delta = element.getBoundingClientRect().top - headerHeight - 12;
      if (Math.abs(delta) <= 2) return;
      attempts += 1;
      window.scrollBy(0, delta);
    };
    align();
    const retry = window.setTimeout(align, 320);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', align);
    return () => {
      done = true;
      window.clearTimeout(retry);
      viewport?.removeEventListener('resize', align);
    };
  }, [speaking]);

  useEffect(() => {
    if (!scrolling) {
      cancelAnimationFrame(frame.current);
      return;
    }
    let last = performance.now();
    const scroller = () => document.scrollingElement || document.documentElement;
    let y = scroller().scrollTop;
    const tick = (now: number) => {
      const max = Math.max(0, scroller().scrollHeight - scroller().clientHeight);
      if (hold.current) {
        y = scroller().scrollTop;
        last = now;
        frame.current = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(50, now - last);
      last = now;
      if (y >= max - 1) {
        setScrolling(false);
        if (settings.scrollAtEnd === 'next' && section.nextId) router.push(`/ler/${section.nextId}`);
        return;
      }
      y = Math.min(max, y + (32 * settings.scrollSpeed * dt) / 1000);
      window.scrollTo(0, y);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    const down = () => { hold.current = true; };
    const up = () => { hold.current = false; };
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [scrolling, settings.scrollSpeed, settings.scrollAtEnd, section.nextId, router]);

  const spoken = useMemo(() => section.paragraphs.map((paragraph) => ({
    id: paragraph.id,
    text: visibleText(paragraph, settings.readingDepth)
  })).filter((item) => item.text.length > 0), [section.paragraphs, settings.readingDepth]);

  const speakFrom = (paragraphId: string) => {
    window.speechSynthesis.cancel();
    const current = ++session.current;
    const start = spoken.findIndex((item) => item.id === paragraphId);
    if (start < 0) return;
    const speakIndex = (index: number) => {
      if (current !== session.current) return;
      if (index >= spoken.length) {
        setSpeaking(null);
        if (settings.autoContinueSection && section.nextId) router.push(`/ler/${section.nextId}`);
        return;
      }
      const item = spoken[index];
      setSpeaking(item.id);
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.lang = 'pt-BR';
      utterance.rate = settings.speechRate;
      utterance.onend = () => speakIndex(index + 1);
      window.speechSynthesis.speak(utterance);
    };
    speakIndex(start);
  };

  const stop = () => {
    session.current += 1;
    window.speechSynthesis.cancel();
    setSpeaking(null);
  };

  const onSelect = () => {
    const selected = window.getSelection();
    const text = selected?.toString().trim() ?? '';
    if (!text || !selected?.anchorNode) return;
    const element = (selected.anchorNode instanceof Element ? selected.anchorNode : selected.anchorNode.parentElement)?.closest('[data-paragraph-id]');
    const paragraphId = element?.getAttribute('data-paragraph-id');
    if (paragraphId) setChoice({ paragraphId, text });
  };

  const save = (kind: 'highlight' | 'bookmark') => {
    if (!choice) return;
    const item = { id: `${kind}-${Date.now()}`, sectionId: section.id, paragraphId: choice.paragraphId, selectedText: choice.text, createdAt: new Date().toISOString() };
    if (kind === 'highlight') library.addHighlight(item);
    else library.addBookmark(item);
    setChoice(null);
  };

  return (
    <article className="reader" style={{ fontSize: settings.fontSize }} onMouseUp={onSelect}>
      <div className="eyebrow">{section.eyebrow}</div>
      <h1>{section.title}</h1>
      <p className="muted">Toque em um parágrafo para ouvir a partir dele. Selecione um trecho para estudar.</p>
      <div className="row" style={{ marginBottom: 18 }}>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nesta seção" />
      </div>
      {section.paragraphs.map((paragraph) => (
        <ParagraphView
          key={paragraph.id}
          paragraph={paragraph}
          depth={settings.readingDepth}
          showColors={settings.showEditorialColors}
          speaking={speaking === paragraph.id}
          query={query}
          highlights={library.doc.highlights.filter((item) => item.paragraphId === paragraph.id).map((item) => item.selectedText)}
          onRead={() => speakFrom(paragraph.id)}
          onFootnote={(label, text) => setPopup({ label: `Nota ${label}`, text })}
          onBible={(ref) => setPopup({ label: ref.label, text: ref.text })}
        />
      ))}
      <div className="bar">
        <button className="action icon-btn play" aria-label={speaking ? 'Parar' : 'Ouvir'} onClick={() => speaking ? stop() : speakFrom(spoken[0]?.id ?? '')}>
          {speaking ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button className="action icon-btn" aria-label="Seção anterior" disabled={!section.previousId} onClick={() => section.previousId && router.push(`/ler/${section.previousId}`)}>
          <Chevron direction="left" />
        </button>
        <div className="title">{section.title}</div>
        <button className="action icon-btn" aria-label="Próxima seção" disabled={!section.nextId} onClick={() => section.nextId && router.push(`/ler/${section.nextId}`)}>
          <Chevron direction="right" />
        </button>
        <button className="action" onClick={() => setScrolling((value) => !value)}>{scrolling ? 'Parar' : 'Rolar'}</button>
      </div>
      {popup ? (
        <div className="overlay" onClick={() => setPopup(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>{popup.label}</h2>
            <p>{popup.text}</p>
            <button className="action" onClick={() => setPopup(null)}>Fechar</button>
          </div>
        </div>
      ) : null}
      {choice ? (
        <div className="overlay" onClick={() => setChoice(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>Estudar trecho</h2>
            <p>{choice.text}</p>
            <button className="action primary" onClick={() => save('highlight')}><HighlightIcon />Destacar</button>
            <button className="action primary" onClick={() => save('bookmark')}><BookmarkIcon />Salvar</button>
            <button className="action primary" onClick={() => { setNoteFor(choice); setChoice(null); }}><NoteIcon />Nota</button>
            <button className="action primary" onClick={() => { void navigator.clipboard.writeText(passageToPaste(choice.text)); setChoice(null); }}><CopyIcon />Copiar</button>
            <button className="action primary" onClick={() => { navigator.share?.({ text: `“${choice.text}”\n— Princípio Divino` }).catch(() => navigator.clipboard.writeText(choice.text)); setChoice(null); }}><ShareIcon />Compartilhar</button>
          </div>
        </div>
      ) : null}
      {noteFor ? (
        <div className="overlay" onClick={() => setNoteFor(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>Adicionar nota</h2>
            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Escreva sua reflexão..." />
            <button className="action primary" onClick={() => {
              if (!note.trim()) return;
              library.addNote({ id: `note-${Date.now()}`, sectionId: section.id, paragraphId: noteFor.paragraphId, selectedText: noteFor.text, noteText: note.trim(), createdAt: new Date().toISOString() });
              setNote('');
              setNoteFor(null);
            }}>Salvar nota</button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M6.2 3.6v10.8c0 .7.8 1.1 1.4.7l8-5.4c.5-.4.5-1.1 0-1.5l-8-5.4c-.6-.4-1.4 0-1.4.8Z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M4.5 3.2h3.1c.4 0 .7.3.7.7v10.2c0 .4-.3.7-.7.7H4.5c-.4 0-.7-.3-.7-.7V3.9c0-.4.3-.7.7-.7Zm6 0h3.1c.4 0 .7.3.7.7v10.2c0 .4-.3.7-.7.7h-3.1c-.4 0-.7-.3-.7-.7V3.9c0-.4.3-.7.7-.7Z" fill="currentColor" />
    </svg>
  );
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  const points = direction === 'left' ? '11.2 3.4 5.2 9 11.2 14.6' : '6.8 3.4 12.8 9 6.8 14.6';
  return (
    <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden="true">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HighlightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 16.2 14.8 5.9a1.7 1.7 0 0 1 2.4 0l.9.9a1.7 1.7 0 0 1 0 2.4L7.8 19.5H4.5v-3.3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13.2 7.5 16.5 10.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.2L6 20V5.5a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5h7.2L18.5 9v10.5a1 1 0 0 1-1 1h-10.5a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 4.8V9h4.2M8.8 13h6.4M8.8 16.2h4.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8.5" y="7.5" width="11" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 15.5H6a1.5 1.5 0 0 1-1.5-1.5V5.5A1.5 1.5 0 0 1 6 4h8.5A1.5 1.5 0 0 1 16 5.5V6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="7" cy="12" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16.5" cy="7" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16.5" cy="17" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m8.9 11 5.6-3.1M8.9 13l5.6 3.1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function passageToPaste(text: string) {
  return `${text}\n\nApp do princípio Divino. Visite https://principio-divino.vercel.app`;
}

function visibleText(paragraph: PublicParagraph, depth: ReadingDepth) {
  const allowed = new Set(DEPTH[depth]);
  return paragraph.segments.filter((segment) => allowed.has(segment.editorialColor)).map((segment) => segment.text).join('').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, '').replace(/\s+/g, ' ').trim();
}

function ParagraphView({ paragraph, depth, showColors, speaking, query, highlights, onRead, onFootnote, onBible }: {
  paragraph: PublicParagraph;
  depth: ReadingDepth;
  showColors: boolean;
  speaking: boolean;
  query: string;
  highlights: string[];
  onRead: () => void;
  onFootnote: (label: string, text: string) => void;
  onBible: (ref: PublicRef) => void;
}) {
  const allowed = new Set(DEPTH[depth]);
  const segments = paragraph.segments.filter((segment) => allowed.has(segment.editorialColor) && segment.text.trim());
  if (!segments.length) return null;
  const citation = paragraph.role === 'heading' ? null : paragraph.text.match(CITE);
  const Tag = paragraph.role === 'heading' ? 'h2' : 'p';
  return (
    <Tag id={paragraph.id} data-paragraph-id={paragraph.id} className={`${citation ? 'verse' : ''} ${speaking ? 'speaking' : ''}`.trim()} onClick={(event) => {
      const target = event.target as HTMLElement;
      if (target.closest('button')) return;
      if (window.getSelection()?.toString().trim()) return;
      onRead();
    }}>
      {segments.map((segment, index) => {
        const cite = citation?.[0] ?? '';
        const split = index === segments.length - 1 && cite && segment.text.endsWith(cite);
        const body = split ? segment.text.slice(0, -cite.length) : segment.text;
        return (
          <span key={index} style={{ color: showColors ? COLORS[segment.editorialColor] : 'var(--text)' }}>
            {renderRich(markText(body, query, highlights), paragraph.footnotes, paragraph.bibleRefs, onFootnote, onBible, `${paragraph.id}-${index}`)}
            {split ? <span className="verse-cite">{renderRich(markText(cite, query, highlights), paragraph.footnotes, paragraph.bibleRefs, onFootnote, onBible, `${paragraph.id}-${index}-cite`)}</span> : null}
          </span>
        );
      })}
    </Tag>
  );
}

function markText(text: string, query: string, highlights: string[]) {
  return { text, query, highlights };
}

function renderRich(source: { text: string; query: string; highlights: string[] }, footnotes: PublicParagraph['footnotes'], refs: PublicRef[], onFootnote: (label: string, text: string) => void, onBible: (ref: PublicRef) => void, keyPrefix: string) {
  const notes = new Map(footnotes.map((note) => [note.number, note.text]));
  const pattern = /([\p{L}\p{M}'’-]{1,})(["”»')\]]*)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/gu;
  const nodes: ReactNode[] = [];
  let last = 0;
  let count = 0;
  for (const match of source.text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(...linkify(source.text.slice(last, index), source, refs, onBible, `${keyPrefix}-${count++}`));
    const digits = [...match[3]].map((glyph) => { const digit = SUPERSCRIPTS.indexOf(glyph); return digit >= 0 ? String(digit) : glyph; }).join('');
    const note = notes.get(Number(digits));
    const label = `${match[1]}${match[2] ?? ''}`;
    nodes.push(note
      ? <button key={`${keyPrefix}-f${count++}`} className="fn" onClick={() => onFootnote(digits, note)}>{label}<sup>{digits}</sup></button>
      : <span key={`${keyPrefix}-s${count++}`}>{label}<sup>{digits}</sup></span>);
    last = index + match[0].length;
  }
  if (last < source.text.length) nodes.push(...linkify(source.text.slice(last), source, refs, onBible, `${keyPrefix}-end`));
  return nodes;
}

function linkify(text: string, source: { query: string; highlights: string[] }, refs: PublicRef[], onBible: (ref: PublicRef) => void, key: string): ReactNode[] {
  const tokens = [text];
  refs.forEach((ref, refIndex) => {
    if (!ref.label) return;
    for (let index = 0; index < tokens.length; index += 1) {
      const part = tokens[index];
      if (typeof part !== 'string' || !part.includes(ref.label)) continue;
      const at = part.indexOf(ref.label);
      tokens.splice(index, 1, part.slice(0, at), `\u0000${refIndex}`, part.slice(at + ref.label.length));
    }
  });
  return tokens.filter(Boolean).map((part, index) => {
    if (part.startsWith('\u0000')) {
      const ref = refs[Number(part.slice(1))];
      return <button key={`${key}-b${index}`} className="bible" onClick={() => onBible(ref)}>{ref.label}</button>;
    }
    return <span key={`${key}-w${index}`}>{emphasize(part, source)}</span>;
  });
}

function emphasize(text: string, source: { query: string; highlights: string[] }) {
  const needles = [...source.highlights, source.query.trim()].filter((item) => item.length > 1);
  if (!needles.length) return text;
  const pattern = new RegExp(`(${needles.map(escapeRegExp).join('|')})`, 'gi');
  return text.split(pattern).map((part, index) => needles.some((needle) => needle.toLowerCase() === part.toLowerCase()) ? <mark key={index}>{part}</mark> : part);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
