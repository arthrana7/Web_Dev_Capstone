import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
export const signAccess = user => jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m' });
export const signRefresh = user => jwt.sign({ sub: user._id.toString(), jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' });
export const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');
export const refreshExpiry = () => { const value = process.env.REFRESH_TOKEN_EXPIRY || '7d'; const amount = Number.parseInt(value, 10) || 7; const unit = value.slice(-1); const ms = unit === 'h' ? 3600000 : unit === 'm' ? 60000 : 86400000; return new Date(Date.now() + amount * ms); };
