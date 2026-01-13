export type Role = 'ADMIN' | 'LESSOR';

export interface User {
  id: string;
  email: string;
  fullName?: string;
  role: Role;
  isActive: boolean;
  password?: string;
}

export interface Device {
  id: string;
  name: string;
  brand: string;
  description?: string;
  imageUrl?: string;
  pricePerHour: number;
  pricePerDay: number;
  pricePerMonth: number;
  status: 'AVAILABLE' | 'RENTED' | 'MAINTENANCE';
  lessorId?: string;
}

export interface Client {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  lessorId?: string;
}

export interface Rental {
  id: string;
  deviceId: string;
  clientId: string;
  lessorId: string;
  startDate: string;
  endDate: string;
  mode: 'HOURLY' | 'DAILY' | 'MONTHLY';
  totalPrice: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface Lessor extends User {
  createdAt: string;
  lastLogin?: string;
}

export type Language = 'en' | 'uz' | 'ru';
export type Theme = 'light' | 'dark';