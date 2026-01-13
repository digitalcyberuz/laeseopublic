export type Role = 'ADMIN' | 'LESSOR';

export interface User {
  id: string;
  email: string;
  fullName?: string;
  role: Role;
  isActive: boolean;
  password?: string; // For mock auth only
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
  lessorId?: string; // For simulation
}

export interface Client {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  lessorId?: string; // The lessor who manages this client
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