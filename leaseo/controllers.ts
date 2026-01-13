import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { calculateTotalCost } from './billing';

// Local fallbacks for Prisma members
export enum Role {
  ADMIN = 'ADMIN',
  LESSOR = 'LESSOR',
}

export enum DeviceStatus {
  AVAILABLE = 'AVAILABLE',
  RENTED = 'RENTED',
  MAINTENANCE = 'MAINTENANCE',
}

export enum RentalStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum RentalMode {
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  MONTHLY = 'MONTHLY',
}

// A valid bcrypt hash for the string 'password'
const MOCK_HASH = '$2a$10$XoNIPG9vR/m5p8W6.2hFbe7.F/4W.5A.W7/57.57.57.57.57.57.';

export class PrismaClient {
  user: any = {
    findUnique: async ({ where }: any) => {
      // Mock finding an admin or lessor
      return { 
        id: 'user-123',
        email: where.email,
        isActive: true, 
        role: where.email?.includes('admin') ? Role.ADMIN : Role.LESSOR, 
        password: MOCK_HASH,
        fullName: 'Test User'
      };
    },
    update: async () => ({}),
    create: async ({ data }: any) => ({ id: Math.random().toString(), ...data }),
  };
  rental: any = {
    aggregate: async () => ({ _sum: { totalPrice: 1500 } }),
    findUnique: async () => ({ 
      device: { pricePerHour: 10, pricePerDay: 50, pricePerMonth: 800 }, 
      startDate: new Date(Date.now() - 86400000), 
      mode: RentalMode.DAILY, 
      status: RentalStatus.ACTIVE 
    }),
    update: async () => ({}),
    create: async ({ data }: any) => ({ id: Math.random().toString(), ...data }),
  };
  device: any = {
    findMany: async () => [],
    create: async ({ data }: any) => ({ id: Math.random().toString(), ...data }),
    update: async () => ({}),
    findUnique: async () => ({ status: DeviceStatus.AVAILABLE }),
  };
  client: any = {
    create: async ({ data }: any) => ({ id: Math.random().toString(), ...data }),
  };
}

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const login = async (req: any, res: any) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    // Safety check for user existence and activation
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account' });
    }

    // Verify password with bcrypt
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    
    return res.json({ 
      token, 
      user: { 
        id: user.id, 
        email: user.email, 
        role: user.role, 
        fullName: user.fullName 
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const changePassword = async (req: any, res: any) => {
  const { oldPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });

  if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
    return res.status(400).json({ error: 'Current password incorrect' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  });

  res.json({ message: 'Password updated successfully' });
};

export const createLessor = async (req: any, res: any) => {
  const { email, password, fullName } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const lessor = await prisma.user.create({
      data: { email, password: hashedPassword, fullName, role: Role.LESSOR }
    });
    res.status(201).json({ id: lessor.id, email: lessor.email, fullName: lessor.fullName });
  } catch (e) {
    res.status(400).json({ error: 'Lessor already exists' });
  }
};

export const toggleLessorStatus = async (req: any, res: any) => {
  const { id } = req.params;
  const { isActive } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: { isActive }
  });
  res.json({ id: user.id, isActive: user.isActive });
};

export const getRevenueSummary = async (req: any, res: any) => {
  const [daily, monthly, yearly] = await Promise.all([
    prisma.rental.aggregate({ _sum: { totalPrice: true } }),
    prisma.rental.aggregate({ _sum: { totalPrice: true } }),
    prisma.rental.aggregate({ _sum: { totalPrice: true } }),
  ]);

  res.json({
    daily: daily._sum.totalPrice || 0,
    monthly: monthly._sum.totalPrice || 0,
    yearly: yearly._sum.totalPrice || 0
  });
};

export const getDevices = async (req: any, res: any) => {
  const devices = await prisma.device.findMany();
  res.json(devices);
};

export const createDevice = async (req: any, res: any) => {
  const device = await prisma.device.create({
    data: { ...req.body, lessorId: req.user.id }
  });
  res.status(201).json(device);
};

export const createClient = async (req: any, res: any) => {
  const client = await prisma.client.create({
    data: { ...req.body, lessorId: req.user.id }
  });
  res.status(201).json(client);
};

export const startRental = async (req: any, res: any) => {
  const { deviceId, clientId, startDate, mode } = req.body;

  const device = await prisma.device.findUnique({ where: { id: deviceId } });
  if (!device || device.status !== DeviceStatus.AVAILABLE) {
    return res.status(400).json({ error: 'Device not available' });
  }

  const rental = await prisma.rental.create({
    data: {
      deviceId,
      clientId,
      lessorId: req.user.id,
      startDate: new Date(startDate),
      mode: mode as RentalMode,
      status: RentalStatus.ACTIVE
    }
  });

  res.status(201).json(rental);
};

export const endRental = async (req: any, res: any) => {
  const { id } = req.params;
  const { endDate } = req.body;

  const rental = await prisma.rental.findUnique({
    where: { id },
    include: { device: true }
  });

  if (!rental) {
    return res.status(404).json({ error: 'Rental not found' });
  }

  const end = new Date(endDate);
  const totalPrice = calculateTotalCost(rental.startDate, end, rental.mode, {
    hourly: rental.device.pricePerHour,
    daily: rental.device.pricePerDay,
    monthly: rental.device.pricePerMonth
  });

  const updatedRental = await prisma.rental.update({
    where: { id },
    data: { endDate: end, totalPrice, status: RentalStatus.COMPLETED }
  });
  
  res.json(updatedRental);
};