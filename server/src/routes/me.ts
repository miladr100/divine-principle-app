import { Router } from 'express';
import { UserData } from '../models/UserData';
import { accountFromRequest } from '../auth/session';

export const meRouter = Router();

meRouter.use(async (req, res, next) => {
  const account = await accountFromRequest(req);
  if (!account) {
    res.status(401).json({ message: 'Entre para continuar.' });
    return;
  }
  res.locals.userId = account.userId;
  next();
});

meRouter.get('/sync', async (req, res) => {
  const data = await UserData.findOne({ userId: res.locals.userId }).lean();
  res.json(data ?? null);
});

meRouter.put('/sync', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
  delete body.userId;
  delete body._id;
  delete body.__v;
  const data = await UserData.findOneAndUpdate(
    { userId: res.locals.userId },
    { ...body, userId: res.locals.userId },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  res.json(data);
});
