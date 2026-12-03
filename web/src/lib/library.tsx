'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { API } from './api';
import { UserDocument, Settings, StudyItem, emptyDocument } from './public';

type Account = { email: string; name: string };

type LibraryValue = {
  ready: boolean;
  account: Account | null;
  doc: UserDocument;
  logout: () => Promise<void>;
  rename: (name: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  toggleLike: (day: number) => void;
  remember: (sectionId: string, paragraphId?: string) => void;
  addHighlight: (item: StudyItem) => void;
  addBookmark: (item: StudyItem) => void;
  addNote: (item: StudyItem) => void;
  removeStudyItem: (kind: 'highlights' | 'bookmarks' | 'notes', id: string) => void;
};

const LibraryContext = createContext<LibraryValue | null>(null);

function storageKey(userId: string) {
  return `pd-user:${userId}`;
}

function localId() {
  let id = localStorage.getItem('pd-user-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('pd-user-id', id);
  }
  return id;
}

function readLocal(id: string) {
  const raw = localStorage.getItem(storageKey(id));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserDocument;
  } catch {
    return null;
  }
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [doc, setDoc] = useState<UserDocument>(emptyDocument);
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  const userId = useRef('');
  const authed = useRef(false);

  useEffect(() => {
    let cancel = false;
    (async () => {
      let me: (Account & { userId: string }) | null = null;
      try {
        const response = await fetch(`${API}/api/auth/me`, { credentials: 'include', signal: AbortSignal.timeout(4000) });
        if (response.ok) me = await response.json();
      } catch {
        me = null;
      }
      if (cancel) return;
      const id = me?.userId || localId();
      userId.current = id;
      authed.current = Boolean(me);
      setAccount(me ? { email: me.email, name: me.name } : null);
      const local = readLocal(id);
      const url = me ? `${API}/api/me/sync` : `${API}/api/sync/${id}`;
      try {
        const response = await fetch(url, { credentials: 'include', signal: AbortSignal.timeout(4000) });
        const remote = response.ok ? await response.json() as (UserDocument & { settings?: Partial<Settings> }) | null : null;
        const localTime = Date.parse(local?.updatedAt || '') || 0;
        const remoteTime = Date.parse(remote?.updatedAt || '') || 0;
        const chosen = remote && remoteTime >= localTime ? normalize(remote) : local ? normalize(local) : emptyDocument();
        if (!cancel) setDoc(chosen);
      } catch {
        if (!cancel && local) setDoc(normalize(local));
      } finally {
        if (!cancel) setReady(true);
      }
    })();
    return () => { cancel = true; };
  }, []);

  useEffect(() => {
    if (!ready || !userId.current) return;
    localStorage.setItem(storageKey(userId.current), JSON.stringify(doc));
    const url = authed.current ? `${API}/api/me/sync` : `${API}/api/sync/${userId.current}`;
    const timer = window.setTimeout(() => {
      fetch(url, {
        method: 'PUT',
        credentials: 'include',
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
    account,
    doc,
    logout: async () => {
      await fetch(`${API}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => undefined);
      window.location.href = '/';
    },
    rename: (name) => setAccount((current) => current ? { ...current, name } : current),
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
    addNote: (item) => setDoc((current) => ({ ...current, notes: [item, ...current.notes] })),
    removeStudyItem: (kind, id) => {
      const updatedAt = new Date().toISOString();
      setDoc((current) => ({
        ...current,
        [kind]: current[kind].filter((item) => item.id !== id),
        updatedAt
      }));
    }
  }), [account, doc, ready]);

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
