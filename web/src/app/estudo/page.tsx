import { locationTitles } from '@/lib/book';
import StudyCollection from './StudyCollection';

export default function StudyPage() {
  return <StudyCollection titles={locationTitles()} />;
}
