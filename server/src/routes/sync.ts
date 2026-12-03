import { Router } from 'express';
import { anonymousOrOwner } from '../auth/session';
import { UserData } from '../models/UserData';

export const syncRouter = Router();

function userIdOf(value: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

syncRouter.get('/:userId', async (req, res) => {
  const userId = userIdOf(req.params.userId);
  if (!(await anonymousOrOwner(req, userId))) {
    res.status(401).json({ message: 'Entre para continuar.' });
    return;
  }
  const data = await UserData.findOne({ userId }).lean();
  res.json(data ?? null);
});

syncRouter.put('/:userId', async (req, res) => {
  const userId = userIdOf(req.params.userId);
  if (!(await anonymousOrOwner(req, userId))) {
    res.status(401).json({ message: 'Entre para continuar.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? { ...req.body } : {};
  delete body._id;
  delete body.__v;
  const data = await UserData.findOneAndUpdate(
    { userId },
    { ...body, userId },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  res.json(data);
});
