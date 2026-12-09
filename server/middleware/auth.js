import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'freshzo_dev_secret_key_change_in_production';

export function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
}

async function resolveUser(id) {
  if (isMongoConnected()) {
    return User.findById(id).select('-passwordHash');
  }
  const user = localStore.findUserById(id);
  if (!user) return null;
  const { passwordHash: _pw, ...safe } = user;
  return safe;
}

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Please log in to continue.' });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await resolveUser(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await resolveUser(decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // Guest fallback
  }
  next();
}
