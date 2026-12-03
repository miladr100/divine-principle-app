import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { Account } from '../models/Account';
import { UserData } from '../models/UserData';
import { limited } from '../auth/limit';
import { checkPassword, hashPassword } from '../auth/passwords';
import { accountFromRequest, clearSession, setSession } from '../auth/session';

export const authRouter = Router();

const emailSchema = z.string().trim().email('Informe um e-mail válido.').max(120).transform((value) => value.toLowerCase());
const passwordSchema = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(72, 'A senha pode ter no máximo 72 caracteres.');
function fail(error: z.ZodError) {
  return error.issues[0]?.message || 'Dados inválidos.';
}

function publicAccount(account: { email: string; name: string; userId: string }) {
  return { email: account.email, name: account.name, userId: account.userId };
}

authRouter.post('/register', async (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2, 'Informe seu nome.').max(80, 'O nome pode ter no máximo 80 caracteres.'),
    email: emailSchema,
    password: passwordSchema
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: fail(parsed.error) });
    return;
  }
  if (limited(`register:${req.ip}`, 10, 60 * 60 * 1000)) {
    res.status(429).json({ message: 'Muitas contas criadas a partir daqui. Espere um pouco e tente de novo.' });
    return;
  }
  const userId = crypto.randomUUID();
  try {
    const account = await Account.create({
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash: await hashPassword(parsed.data.password),
      userId
    });
    try {
      await UserData.create({ userId });
    } catch (error) {
      await Account.deleteOne({ _id: account._id });
      throw error;
    }
    setSession(res, account.userId, account.sessionVersion);
    res.status(201).json(publicAccount(account));
  } catch (error) {
    if (isDuplicate(error)) {
      res.status(409).json({ message: 'Já existe uma conta com este e-mail. Entre com ela.' });
      return;
    }
    console.error(error);
    res.status(500).json({ message: 'Não foi possível criar a conta agora.' });
  }
});

authRouter.post('/login', async (req, res) => {
  const parsed = z.object({ email: emailSchema, password: passwordSchema }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: fail(parsed.error) });
    return;
  }
  if (limited(`login:${req.ip}`, 20, 15 * 60 * 1000)) {
    res.status(429).json({ message: 'Muitas tentativas. Espere alguns minutos.' });
    return;
  }
  try {
    const account = await Account.findOne({ email: parsed.data.email });
    if (account?.lockedUntil && account.lockedUntil.getTime() > Date.now()) {
      res.status(429).json({ message: 'Muitas tentativas. Espere alguns minutos.' });
      return;
    }
    const matches = await checkPassword(parsed.data.password, account?.passwordHash);
    if (!account || !matches) {
      if (account) {
        account.failedLogins += 1;
        if (account.failedLogins >= 8) {
          account.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
          account.failedLogins = 0;
        }
        await account.save();
      }
      res.status(401).json({ message: 'E-mail ou senha incorretos.' });
      return;
    }
    await Account.updateOne({ _id: account._id }, { $set: { failedLogins: 0 }, $unset: { lockedUntil: 1 } });
    setSession(res, account.userId, account.sessionVersion);
    res.json(publicAccount(account));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Não foi possível entrar agora.' });
  }
});

authRouter.post('/logout', (_req, res) => {
  clearSession(res);
  res.status(204).end();
});

authRouter.get('/me', async (req, res) => {
  const account = await accountFromRequest(req);
  if (!account) {
    res.status(401).json({ message: 'Entre para continuar.' });
    return;
  }
  res.json(publicAccount(account));
});

authRouter.post('/name', async (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2, 'Informe seu nome.').max(80, 'O nome pode ter no máximo 80 caracteres.')
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: fail(parsed.error) });
    return;
  }
  try {
    const account = await accountFromRequest(req);
    if (!account) {
      res.status(401).json({ message: 'Entre para continuar.' });
      return;
    }
    await Account.updateOne({ _id: account._id }, { $set: { name: parsed.data.name } });
    res.json({ ...publicAccount(account), name: parsed.data.name, message: 'Nome atualizado.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Não foi possível atualizar o nome.' });
  }
});

authRouter.post('/password', async (req, res) => {
  const parsed = z.object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: fail(parsed.error) });
    return;
  }
  if (parsed.data.currentPassword === parsed.data.newPassword) {
    res.status(400).json({ message: 'Escolha uma senha diferente da atual.' });
    return;
  }
  try {
    const account = await accountFromRequest(req);
    if (!account) {
      res.status(401).json({ message: 'Entre para continuar.' });
      return;
    }
    const matches = await checkPassword(parsed.data.currentPassword, account.passwordHash);
    if (!matches) {
      res.status(401).json({ message: 'A senha atual está incorreta.' });
      return;
    }
    const sessionVersion = account.sessionVersion + 1;
    await Account.updateOne({ _id: account._id }, {
      $set: { passwordHash: await hashPassword(parsed.data.newPassword), sessionVersion }
    });
    setSession(res, account.userId, sessionVersion);
    res.json({ message: 'Senha atualizada.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Não foi possível atualizar a senha.' });
  }
});

function isDuplicate(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code: number }).code === 11000;
}
