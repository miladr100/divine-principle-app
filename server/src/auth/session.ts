import crypto from 'crypto';
import type { Request, Response } from 'express';
import { Account } from '../models/Account';

const COOKIE = 'pd_session';
const SESSION_MS = 14 * 24 * 60 * 60 * 1000;

type SessionPayload = { sub: string; v: number; exp: number };

export function authSecret() {
  const value = process.env.AUTH_SECRET || '';
  if (value.length < 16) throw new Error('AUTH_SECRET precisa ter pelo menos 16 caracteres');
  return value;
}

export function signSession(userId: string, sessionVersion: number) {
  const body = Buffer.from(JSON.stringify({
    sub: userId,
    v: sessionVersion,
    exp: Date.now() + SESSION_MS
  } satisfies SessionPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', authSecret()).update(body).digest('base64url');
  return `${body}.${signature}`;
}

export function readSession(req: Request): SessionPayload | null {
  const raw = req.headers.cookie || '';
  const piece = raw.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${COOKIE}=`));
  if (!piece) return null;
  let token = piece.slice(COOKIE.length + 1);
  try { token = decodeURIComponent(token); } catch { return null; }
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = crypto.createHmac('sha256', authSecret()).update(body).digest('base64url');
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionPayload;
    if (!payload.sub || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function cookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${value}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function setSession(res: Response, userId: string, sessionVersion: number) {
  res.setHeader('Set-Cookie', cookie(signSession(userId, sessionVersion), Math.floor(SESSION_MS / 1000)));
}

export function clearSession(res: Response) {
  res.setHeader('Set-Cookie', cookie('', 0));
}

export async function accountFromRequest(req: Request) {
  const payload = readSession(req);
  if (!payload) return null;
  const account = await Account.findOne({ userId: payload.sub });
  if (!account || account.sessionVersion !== payload.v) return null;
  return account;
}

export async function anonymousOrOwner(req: Request, userId: string) {
  const account = await Account.findOne({ userId }).select('sessionVersion');
  if (!account) return true;
  const payload = readSession(req);
  return Boolean(payload && payload.sub === userId && payload.v === account.sessionVersion);
}
