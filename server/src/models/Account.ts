import mongoose, { Schema } from 'mongoose';

const AccountSchema = new Schema({
  email: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  userId: { type: String, required: true, unique: true, index: true },
  sessionVersion: { type: Number, required: true, default: 0 },
  failedLogins: { type: Number, required: true, default: 0 },
  lockedUntil: { type: Date }
}, { timestamps: true });

export const Account = mongoose.model('Account', AccountSchema);
