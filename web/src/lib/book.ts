import fs from 'fs';
import path from 'path';
import { BOOK_ROOTS, firstReadable, getBookNode, getBreadcrumb, getNextReadable, getPreviousReadable, nodeEyebrow, nodeLabel, readerHeading } from './bookCatalog';
import { BookNode } from './types';
import { DailyCard, IndexNode, PublicSection, SearchHit } from './public';

export function getSection(sectionId: string) {
  const node = getBookNode(sectionId);
  return node ? firstReadable(node) ?? node : undefined;
}

function toIndex(node: BookNode): IndexNode {
  const children = node.children.map(toIndex);
  return {
    id: node.id,
    label: nodeLabel(node),
    readable: node.paragraphs.length > 0,
    count: node.paragraphs.length + children.reduce((sum, child) => sum + child.count, 0),
    children
  };
}

export function indexTree(): IndexNode[] {
  return BOOK_ROOTS.map(toIndex);
}

export function loadSection(sectionId: string): PublicSection | null {
  const node = getSection(sectionId);
  if (!node || node.paragraphs.length === 0) return null;
  return {
    id: node.id,
    eyebrow: nodeEyebrow(node),
    title: readerHeading(node),
    previousId: getPreviousReadable(node.id)?.id,
    nextId: getNextReadable(node.id)?.id,
    paragraphs: node.paragraphs.map((paragraph) => ({
      id: paragraph.id,
      role: paragraph.role,
      text: paragraph.text,
      segments: paragraph.segments.map((segment) => ({ text: segment.text, editorialColor: segment.editorialColor })),
      bibleRefs: (paragraph.bibleRefs ?? []).map((ref) => ({ id: ref.id, label: ref.label, text: ref.text })),
      footnotes: (paragraph.footnotes ?? []).map((note) => ({ number: note.number, text: note.text }))
    }))
  };
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function searchBook(query: string): SearchHit[] {
  const term = normalize(query);
  if (term.length < 2) return [];
  const hits: SearchHit[] = [];
  const visit = (node: BookNode) => {
    for (const paragraph of node.paragraphs) {
      if (!paragraph.searchText.includes(term) && !normalize(paragraph.text).includes(term)) continue;
      const trail = getBreadcrumb(node.id);
      const chapter = [...trail].reverse().find((item) => item.type === 'chapter' || item.type === 'part' || item.type === 'preface' || item.type === 'introduction');
      hits.push({
        paragraphId: paragraph.id,
        sectionId: node.id,
        title: chapter ? nodeLabel(chapter) : node.title,
        meta: nodeLabel(node),
        text: paragraph.text
      });
      if (hits.length >= 60) return;
    }
    for (const child of node.children) {
      if (hits.length >= 60) return;
      visit(child);
    }
  };
  for (const root of BOOK_ROOTS) {
    if (hits.length >= 60) break;
    visit(root);
  }
  return hits;
}

type RawReflection = { dia: number; trecho: string; reflexao: string };

const reflectionFile = path.join(process.cwd(), '..', 'mobile', 'principio-divino-365-reflexoes.json');
const reflectionSource = JSON.parse(fs.readFileSync(reflectionFile, 'utf8')) as { volumes: { reflexoes: RawReflection[] }[] };
const reflections = reflectionSource.volumes.flatMap((volume) => volume.reflexoes);
const byDay = new Map(reflections.map((item) => [item.dia, item]));

let paragraphIndex: { sectionId: string; text: string }[] | null = null;

function findSection(trecho: string) {
  const text = normalize(trecho);
  if (text.length < 24) return undefined;
  if (!paragraphIndex) {
    paragraphIndex = [];
    const visit = (node: BookNode) => {
      for (const paragraph of node.paragraphs) paragraphIndex?.push({ sectionId: node.id, text: paragraph.searchText || normalize(paragraph.text) });
      node.children.forEach(visit);
    };
    BOOK_ROOTS.forEach(visit);
  }
  for (let start = 0; start < text.length; start += 18) {
    const slice = text.slice(start, start + 52);
    if (slice.length < 28) break;
    const found = paragraphIndex.find((paragraph) => paragraph.text.includes(slice));
    if (found) return found.sectionId;
  }
}

export function reflectionForDate(date = new Date()): DailyCard {
  const start = Date.UTC(date.getFullYear(), 0, 1);
  const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const day = Math.min(365, Math.floor((current - start) / 86400000) + 1);
  const item = byDay.get(day) ?? reflections[Math.min(Math.max(day, 1), reflections.length) - 1];
  return { dia: item.dia, trecho: item.trecho, reflexao: item.reflexao, sectionId: findSection(item.trecho) };
}

export function sectionLabel(sectionId: string) {
  const node = getBookNode(sectionId);
  return node ? nodeLabel(node) : 'Trecho';
}

export function locationTitles() {
  const titles: Record<string, string> = {};
  const walk = (nodes: IndexNode[]) => {
    for (const node of nodes) {
      titles[node.id] = node.label;
      walk(node.children);
    }
  };
  walk(indexTree());
  return titles;
}
