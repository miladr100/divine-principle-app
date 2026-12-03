import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { preparePasswords } from './auth/passwords';
import { authSecret } from './auth/session';
import { authRouter } from './routes/auth';
import { meRouter } from './routes/me';
import { syncRouter } from './routes/sync';

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI não configurada');
  authSecret();
  await mongoose.connect(process.env.MONGODB_URI);
  await preparePasswords();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:3000';
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origin === webOrigin) callback(null, true);
      else callback(null, false);
    },
    credentials: true
  }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(express.json({ limit: '2mb' }));
  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRouter);
  app.use('/api/me', meRouter);
  app.use('/api/sync', syncRouter);
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(`API em http://localhost:${port}`));
}

main().catch((err) => { console.error(err); process.exit(1); });
