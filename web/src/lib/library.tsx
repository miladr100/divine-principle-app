'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { UserDocument, Settings, StudyItem, emptyDocument } from './public';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type LibraryValue = {
  ready: boolean;
  doc: UserDocument;
  setSettings: (patch: Partial<Settings>) => void;
  toggleLike: (day: number) => void;
  remember: (sectionId: string, paragraphId?: string) => void;
  addHighlight: (item: StudyItem) => void;
  addBookmark: (item: StudyItem) => void;
  addNote: (item: StudyItem) => void;
};

const LibraryContext = createContext<LibraryValue | null>(null);

function storageKey(userId: string) {
  return `pd-user:${userId}`;
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [doc, setDoc] = useState<UserDocument>(emptyDocument);
  const [ready, setReady] = useState(false);
  const userId = useRef('');

  useEffect(() => {
    let id = localStorage.getItem('pd-user-id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('pd-user-id', id);
    }
    userId.current = id;
    const raw = localStorage.getItem(storageKey(id));
    const local = raw ? JSON.parse(raw) as UserDocument : null;
    fetch(`${API}/api/sync/${id}`)
      .then(async (response) => {
        const remote = response.ok ? await response.json() as (UserDocument & { settings?: Partial<Settings> }) | null : null;
        const localTime = Date.parse(local?.updatedAt || '') || 0;
        const remoteTime = Date.parse(remote?.updatedAt || '') || 0;
        const chosen = remote && remoteTime >= localTime ? normalize(remote) : local ? normalize(local) : emptyDocument();
        setDoc(chosen);
      })
      .catch(() => {
        if (local) setDoc(normalize(local));
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready || !userId.current) return;
    localStorage.setItem(storageKey(userId.current), JSON.stringify(doc));
    const timer = window.setTimeout(() => {
      fetch(`${API}/api/sync/${userId.current}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...doc, userId: userId.current, settings: { ...doc.settings, darkMode: doc.settings.appearance !== 'light' } })
      }).catch(() => undefined);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [doc, ready]);

  useEffect(() => {
    document.documentElement.dataset.appearance = doc.settings.appearance;
  }, [doc.settings.appearance]);

  const value = useMemo<LibraryValue>(() => ({
    ready,
    doc,
    setSettings: (patch) => setDoc((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
    toggleLike: (day) => setDoc((current) => ({
      ...current,
      likedDays: current.likedDays.includes(day) ? current.likedDays.filter((item) => item !== day) : [...current.likedDays, day]
    })),
    remember: (sectionId, paragraphId) => setDoc((current) => ({
      ...current,
      lastLocation: { sectionId, paragraphId, updatedAt: new Date().toISOString() }
    })),
    addHighlight: (item) => setDoc((current) => ({ ...current, highlights: [item, ...current.highlights] })),
    addBookmark: (item) => setDoc((current) => ({ ...current, bookmarks: [item, ...current.bookmarks] })),
    addNote: (item) => setDoc((current) => ({ ...current, notes: [item, ...current.notes] }))
  }), [doc, ready]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('useLibrary fora do provedor');
  return value;
}

function normalize(value: UserDocument): UserDocument {
  const base = emptyDocument();
  return {
    ...base,
    ...value,
    completedSectionIds: value.completedSectionIds ?? [],
    highlights: value.highlights ?? [],
    notes: value.notes ?? [],
    bookmarks: value.bookmarks ?? [],
    likedDays: value.likedDays ?? [],
    settings: { ...base.settings, ...value.settings }
  };
}
