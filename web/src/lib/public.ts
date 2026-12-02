export type Appearance = 'light' | 'blue' | 'dark';
export type ReadingDepth = 'red' | 'blue' | 'yellow' | 'full';
export type ScrollAtEnd = 'stop' | 'next';
export type EditorialColor = 'red' | 'blue' | 'yellow' | 'white';

export type PublicSegment = { text: string; editorialColor: EditorialColor };
export type PublicRef = { id: string; label: string; text: string };
export type PublicFootnote = { number: number; text: string };

export type PublicParagraph = {
  id: string;
  role?: 'heading';
  text: string;
  segments: PublicSegment[];
  bibleRefs: PublicRef[];
  footnotes: PublicFootnote[];
};

export type PublicSection = {
  id: string;
  eyebrow: string;
  title: string;
  previousId?: string;
  nextId?: string;
  paragraphs: PublicParagraph[];
};

export type IndexNode = {
  id: string;
  label: string;
  readable: boolean;
  count: number;
  children: IndexNode[];
};

export type SearchHit = {
  paragraphId: string;
  sectionId: string;
  title: string;
  meta: string;
  text: string;
};

export type DailyCard = {
  dia: number;
  trecho: string;
  reflexao: string;
  sectionId?: string;
};

export type Settings = {
  fontSize: number;
  speechRate: number;
  autoContinueSection: boolean;
  showEditorialColors: boolean;
  readingDepth: ReadingDepth;
  appearance: Appearance;
  scrollSpeed: number;
  scrollAtEnd: ScrollAtEnd;
};

export type StudyItem = {
  id: string;
  sectionId: string;
  paragraphId: string;
  selectedText: string;
  noteText?: string;
  createdAt: string;
};

export type UserDocument = {
  lastLocation?: { sectionId: string; paragraphId?: string; updatedAt: string };
  completedSectionIds: string[];
  highlights: StudyItem[];
  notes: StudyItem[];
  bookmarks: StudyItem[];
  likedDays: number[];
  settings: Settings;
  updatedAt?: string;
};

export const defaultSettings: Settings = {
  fontSize: 19,
  speechRate: 1,
  autoContinueSection: true,
  showEditorialColors: true,
  readingDepth: 'full',
  appearance: 'blue',
  scrollSpeed: 1,
  scrollAtEnd: 'stop'
};

export function emptyDocument(): UserDocument {
  return {
    completedSectionIds: [],
    highlights: [],
    notes: [],
    bookmarks: [],
    likedDays: [],
    settings: { ...defaultSettings }
  };
}
