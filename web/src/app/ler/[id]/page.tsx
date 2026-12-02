import { notFound } from 'next/navigation';
import { loadSection } from '@/lib/book';
import { Reader } from '@/components/Reader';

export default async function ReaderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ p?: string }> }) {
  const { id } = await params;
  await searchParams;
  const section = loadSection(id);
  if (!section) notFound();
  return <Reader section={section} />;
}
