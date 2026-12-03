import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { preparePasswords } from './auth/passwords';
import { authRouter } from './routes/auth';
import { meRouter } from './routes/me';
import { syncRouter } from './routes/sync';

let ready: Promise<void> | null = null;

function missingConfig() {
  const missing: string[] = [];
  if (!process.env.MONGODB_URI) missing.push('MONGODB_URI');
  if ((process.env.AUTH_SECRET || '').length < 16) missing.push('AUTH_SECRET');
  return missing;
}

function connect() {
  if (!ready) {
    ready = (async () => {
      const missing = missingConfig();
      if (missing.length) throw new Error(`Variáveis ausentes: ${missing.join(', ')}`);
      await mongoose.connect(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 8000 });
      await preparePasswords();
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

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

app.get('/health', async (_req, res) => {
  const missing = missingConfig();
  if (missing.length) {
    res.status(503).json({ ok: false, missing });
    return;
  }
  try {
    await connect();
    res.json({ ok: true, database: mongoose.connection.name });
  } catch (error) {
    console.error(error);
    res.status(503).json({ ok: false, error: 'Sem conexão com o banco de dados' });
  }
});

app.use('/api', async (_req, res, next) => {
  try {
    await connect();
    next();
  } catch (error) {
    console.error(error);
    res.status(503).json({ message: 'Serviço indisponível. Tente de novo em instantes.' });
  }
});
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/sync', syncRouter);

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 4000);
  connect().catch((error) => console.error(error));
  app.listen(port, () => console.log(`API em http://localhost:${port}`));
}

export default app;
