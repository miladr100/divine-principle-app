export const API = process.env.NEXT_PUBLIC_API_URL ?? '';

export async function postAuth(path: string, body: unknown) {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000)
    });
  } catch {
    throw new Error('Não foi possível falar com o servidor.');
  }
  const data = await response.json().catch(() => ({} as { message?: string; name?: string }));
  if (!response.ok) throw new Error(data.message || 'Não foi possível concluir.');
  return data;
}
