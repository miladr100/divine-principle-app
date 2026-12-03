'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { postAuth } from '@/lib/api';
import { useLibrary } from '@/lib/library';

export default function ContaPage() {
  const { ready, account, logout, rename } = useLibrary();
  const [name, setName] = useState('');

  useEffect(() => {
    if (account?.name) setName(account.name);
  }, [account?.name]);
  const [nameError, setNameError] = useState('');
  const [nameMessage, setNameMessage] = useState('');
  const [namePending, setNamePending] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordPending, setPasswordPending] = useState(false);

  if (!ready) return <p className="auth-wait">Carregando…</p>;

  if (!account) {
    return (
      <AuthCard title="Conta" lede="Entre para atualizar o nome e a senha.">
        <div className="auth-links">
          <Link href="/entrar">Entrar</Link>
          <Link href="/criar-conta">Criar conta</Link>
        </div>
      </AuthCard>
    );
  }

  async function saveName(event: FormEvent) {
    event.preventDefault();
    setNamePending(true);
    setNameError('');
    setNameMessage('');
    try {
      const data = await postAuth('/api/auth/name', { name });
      const nextName = typeof data.name === 'string' ? data.name : name.trim();
      rename(nextName);
      setName(nextName);
      setNameMessage(data.message || 'Nome atualizado.');
    } catch (cause) {
      setNameError(cause instanceof Error ? cause.message : 'Não foi possível atualizar o nome.');
    } finally {
      setNamePending(false);
    }
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    if (newPassword !== confirm) {
      setPasswordError('As senhas não coincidem.');
      setPasswordMessage('');
      return;
    }
    setPasswordPending(true);
    setPasswordError('');
    setPasswordMessage('');
    try {
      const data = await postAuth('/api/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setPasswordMessage(data.message || 'Senha atualizada.');
    } catch (cause) {
      setPasswordError(cause instanceof Error ? cause.message : 'Não foi possível atualizar a senha.');
    } finally {
      setPasswordPending(false);
    }
  }

  return (
    <AuthCard title="Conta">
      <form className="auth-form" onSubmit={saveName}>
        <label>
          E-mail
          <input type="email" value={account.email} readOnly aria-readonly="true" />
        </label>
        <label>
          Nome
          <input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        {nameError ? <p className="auth-error">{nameError}</p> : null}
        {nameMessage ? <p className="auth-ok">{nameMessage}</p> : null}
        <button type="submit" disabled={namePending}>{namePending ? 'Salvando…' : 'Atualizar nome'}</button>
      </form>
      <form className="auth-form" onSubmit={savePassword}>
        <label>
          Senha atual
          <input type="password" autoComplete="current-password" required minLength={8} value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </label>
        <label>
          Nova senha
          <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        </label>
        <label>
          Confirmar nova senha
          <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        </label>
        {passwordError ? <p className="auth-error">{passwordError}</p> : null}
        {passwordMessage ? <p className="auth-ok">{passwordMessage}</p> : null}
        <button type="submit" disabled={passwordPending}>{passwordPending ? 'Salvando…' : 'Atualizar senha'}</button>
      </form>
      <button type="button" className="auth-quiet" onClick={() => { void logout(); }}>Sair</button>
    </AuthCard>
  );
}
