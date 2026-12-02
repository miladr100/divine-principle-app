import { indexTree } from '@/lib/book';
import { IndexList } from '@/components/IndexList';

export default function IndexPage() {
  return (
    <>
      <h1>Índice</h1>
      <p className="muted">Navegue pela estrutura do livro. Cada seção abre o texto correspondente.</p>
      <IndexList nodes={indexTree()} />
    </>
  );
}
