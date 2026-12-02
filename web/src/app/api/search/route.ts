import { searchBook } from '@/lib/book';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q') ?? '';
  return Response.json(searchBook(query));
}
