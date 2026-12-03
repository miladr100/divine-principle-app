import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function requireAccount() {
  const jar = await cookies();
  if (!jar.get('pd_session')?.value) redirect('/entrar');
}
