import { API } from './api';
import { UserDocument, emptyDocument } from './public';

export async function carryLocalStudy() {
  const id = localStorage.getItem('pd-user-id');
  if (!id) return;
  const raw = localStorage.getItem(`pd-user:${id}`);
  if (!raw) return;
  let local: UserDocument;
  try {
    local = JSON.parse(raw) as UserDocument;
  } catch {
    return;
  }
  const hasStudy = Boolean(local.lastLocation?.sectionId)
    || (local.highlights?.length ?? 0) > 0
    || (local.notes?.length ?? 0) > 0
    || (local.bookmarks?.length ?? 0) > 0
    || (local.likedDays?.length ?? 0) > 0
    || (local.completedSectionIds?.length ?? 0) > 0;
  if (!hasStudy) return;
  const response = await fetch(`${API}/api/me/sync`, { credentials: 'include' });
  const remote = response.ok ? await response.json() as UserDocument | null : null;
  await fetch(`${API}/api/me/sync`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mergeStudy(remote, local))
  });
}

function mergeStudy(remote: UserDocument | null, local: UserDocument): UserDocument {
  const base = emptyDocument();
  const source = remote ?? base;
  const localTime = Date.parse(local.lastLocation?.updatedAt || '') || 0;
  const remoteTime = Date.parse(source.lastLocation?.updatedAt || '') || 0;
  return {
    ...source,
    lastLocation: localTime > remoteTime ? local.lastLocation : source.lastLocation,
    completedSectionIds: unique([...(source.completedSectionIds || []), ...(local.completedSectionIds || [])]),
    likedDays: unique([...(source.likedDays || []), ...(local.likedDays || [])]),
    highlights: union(source.highlights, local.highlights),
    notes: union(source.notes, local.notes),
    bookmarks: union(source.bookmarks, local.bookmarks),
    settings: source.settings?.appearance ? source.settings : (local.settings ?? base.settings)
  };
}

function union<T extends { id: string }>(remote: T[] = [], local: T[] = []) {
  const seen = new Set(remote.map((item) => item.id));
  return [...remote, ...local.filter((item) => item.id && !seen.has(item.id))];
}

function unique<T>(values: T[]) {
  return [...new Set(values)];
}
