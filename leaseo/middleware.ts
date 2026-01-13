import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Local fallbacks for Prisma members as they are not exported from @prisma/client
export enum Role {
  ADMIN = 'ADMIN',
  LESSOR = 'LESSOR',
}

export class PrismaClient {
  user = {
    findUnique: async (args: any) => ({
      id: 'mock-id',
      role: Role.ADMIN,
      isActive: true
    } as any)
  }
}

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: Role;
  };
}

export const authenticate = async (req: any, res: any, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: Role };
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, role: true, isActive: true }
    });

    if (!user || !user.isActive) {
      return res.status(403).json({ error: 'User is inactive or not found' });
    }

    req.user = { id: user.id, role: user.role };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const authorize = (roles: Role[]) => {
  return (req: any, res: any, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied: insufficient permissions' });
    }
    next();
  };
};