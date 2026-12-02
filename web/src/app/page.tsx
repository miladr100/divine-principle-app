import { reflectionForDate } from '@/lib/book';
import { ContinueReading, HomeActions } from '@/components/HomeActions';

export default function HomePage() {
  const reflection = reflectionForDate();
  return (
    <>
      <h1>{greeting()}</h1>
      <section className="card">
        <p className="quote">“{reflection.trecho}”</p>
        <p>{reflection.reflexao}</p>
        <HomeActions day={reflection.dia} sectionId={reflection.sectionId} shareText={`“${reflection.trecho}”\n\n${reflection.reflexao}`} />
      </section>
      <ContinueReading fallbackId={reflection.sectionId} />
    </>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
