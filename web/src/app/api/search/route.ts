import { searchBook } from '@/lib/book';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const jar = await cookies();
  if (!jar.get('pd_session')?.value) return Response.json({ message: 'Entre para continuar.' }, { status: 401 });
  const query = request.nextUrl.searchParams.get('q') ?? '';
  return Response.json(searchBook(query));
}
