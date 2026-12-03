'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { postAuth } from '@/lib/api';
import { carryLocalStudy } from '@/lib/carryStudy';
import { useLibrary } from '@/lib/library';

export default function EntrarPage() {
  const { ready, account } = useLibrary();
  useEffect(() => {
    if (ready && account) window.location.href = '/conta';
  }, [ready, account]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await postAuth('/api/auth/login', { email, password });
      await carryLocalStudy().catch(() => undefined);
      window.location.href = '/';
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível entrar.');
      setPending(false);
    }
  }

  return (
    <AuthCard title="Entrar" lede="Seus destaques, notas e o ponto da leitura acompanham a sua conta.">
      <form className="auth-form" onSubmit={submit}>
        <label>
          E-mail
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <div className="auth-links">
        <Link href="/criar-conta">Criar conta</Link>
      </div>
    </AuthCard>
  );
}
