import bcrypt from 'bcryptjs';

const COST = 12;
let dummyHash = '';

export async function preparePasswords() {
  dummyHash = await bcrypt.hash('senha-usada-apenas-para-igualar-o-tempo', COST);
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, COST);
}

export function checkPassword(password: string, passwordHash?: string) {
  return bcrypt.compare(password, passwordHash || dummyHash);
}
