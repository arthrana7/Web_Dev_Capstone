import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
export async function authenticate(req,_res,next){try{const h=req.headers.authorization||'';const token=h.startsWith('Bearer ')?h.slice(7):null;if(!token)throw new ApiError(401,'Authentication required');const payload=jwt.verify(token,process.env.JWT_ACCESS_SECRET);const user=await User.findById(payload.sub);if(!user||!user.isActive)throw new ApiError(401,'Account is unavailable');req.user=user;next();}catch(e){next(e instanceof ApiError?e:new ApiError(401,'Access token is invalid or expired'));}}
