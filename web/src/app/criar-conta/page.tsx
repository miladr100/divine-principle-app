'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { postAuth } from '@/lib/api';
import { carryLocalStudy } from '@/lib/carryStudy';
import { useLibrary } from '@/lib/library';

export default function CriarContaPage() {
  const { ready, account } = useLibrary();
  useEffect(() => {
    if (ready && account) window.location.href = '/conta';
  }, [ready, account]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await postAuth('/api/auth/register', { name, email, password });
      await carryLocalStudy().catch(() => undefined);
      window.location.href = '/';
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar a conta.');
      setPending(false);
    }
  }

  return (
    <AuthCard title="Criar conta" lede="A senha fica só no servidor, guardada de forma cifrada.">
      <form className="auth-form" onSubmit={submit}>
        <label>
          Nome
          <input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          E-mail
          <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <p>Use pelo menos 8 caracteres.</p>
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={pending}>{pending ? 'Criando…' : 'Criar conta'}</button>
      </form>
      <div className="auth-links">
        <Link href="/entrar">Já tenho conta</Link>
      </div>
    </AuthCard>
  );
}
