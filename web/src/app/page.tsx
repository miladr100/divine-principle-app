import { locationTitles, reflectionForDate } from '@/lib/book';
import { HomeSwitch } from '@/components/HomeSwitch';

export default function HomePage() {
  const reflection = reflectionForDate();
  return (
    <HomeSwitch
      day={reflection.dia}
      quote={reflection.trecho}
      reflection={reflection.reflexao}
      sectionId={reflection.sectionId}
      titles={locationTitles()}
    />
  );
}
