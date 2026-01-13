import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Device, Client, Rental, Lessor } from '../types';

// Initial Mock Data (only used if storage is empty)
const MOCK_DEVICES: Device[] = [
  { id: '1', name: 'PlayStation 5', brand: 'Sony', pricePerHour: 5, pricePerDay: 25, pricePerMonth: 400, status: 'AVAILABLE', imageUrl: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&q=80&w=400', lessorId: 'l1' },
  { id: '2', name: 'MacBook Pro M3', brand: 'Apple', pricePerHour: 15, pricePerDay: 80, pricePerMonth: 1500, status: 'RENTED', imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?auto=format&fit=crop&q=80&w=400', lessorId: 'l1' },
  { id: '3', name: 'Canon R5', brand: 'Canon', pricePerHour: 20, pricePerDay: 100, pricePerMonth: 2000, status: 'AVAILABLE', imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400', lessorId: 'l2' },
  { id: '4', name: 'DJI Mavic 3', brand: 'DJI', pricePerHour: 10, pricePerDay: 50, pricePerMonth: 900, status: 'MAINTENANCE', imageUrl: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&q=80&w=400', lessorId: 'l1' },
];

const MOCK_CLIENTS: Client[] = [
  { id: '1', fullName: 'John Doe', phone: '+123456789', email: 'john@example.com', lessorId: 'l1' },
  { id: '2', fullName: 'Jane Smith', phone: '+987654321', email: 'jane@example.com', lessorId: 'l2' },
  { id: '3', fullName: 'Alice Johnson', phone: '+112233445', email: 'alice@example.com', lessorId: 'l1' },
];

const MOCK_RENTALS: Rental[] = [
  { id: '1', deviceId: '2', clientId: '1', lessorId: 'l1', startDate: '2025-01-01T10:00:00', endDate: '2025-01-05T10:00:00', mode: 'DAILY', totalPrice: 320, status: 'ACTIVE' },
  { id: '2', deviceId: '3', clientId: '2', lessorId: 'l2', startDate: '2024-12-20T09:00:00', endDate: '2024-12-25T18:00:00', mode: 'DAILY', totalPrice: 500, status: 'COMPLETED' },
];

const MOCK_LESSORS: Lessor[] = [
  { id: 'l1', fullName: 'Partner One', email: 'partner1@leaseo.com', role: 'LESSOR', isActive: true, createdAt: '2024-10-10', lastLogin: '2024-12-20T08:30:00Z', password: 'password' },
  { id: 'l2', fullName: 'Partner Two', email: 'partner2@leaseo.com', role: 'LESSOR', isActive: false, createdAt: '2024-11-05', lastLogin: undefined, password: 'password' },
];

interface AppState {
  devices: Device[];
  clients: Client[];
  rentals: Rental[];
  lessors: Lessor[];
  addDevice: (device: Device) => void;
  updateDevice: (id: string, device: Partial<Device>) => void;
  deleteDevice: (id: string) => void;
  addRental: (rental: Rental) => void;
  completeRental: (id: string, endDate: string, totalPrice: number) => void;
  cancelRental: (id: string) => void;
  addClient: (client: Client) => void;
  
  // Lessor Management
  addLessor: (lessor: Omit<Lessor, 'id' | 'createdAt' | 'role' | 'isActive'> & { password?: string }) => void;
  updateLessor: (id: string, data: Partial<Lessor>) => void;
  deleteLessor: (id: string) => void;
  toggleLessorStatus: (id: string) => void;
  updateLessorPassword: (id: string, newPassword: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      devices: MOCK_DEVICES,
      clients: MOCK_CLIENTS,
      rentals: MOCK_RENTALS,
      lessors: MOCK_LESSORS,
      addDevice: (device) => set((state) => ({ devices: [...state.devices, device] })),
      updateDevice: (id, updated) => set((state) => ({
        devices: state.devices.map(d => d.id === id ? { ...d, ...updated } : d)
      })),
      deleteDevice: (id) => set((state) => ({ devices: state.devices.filter(d => d.id !== id) })),
      addRental: (rental) => set((state) => ({ rentals: [rental, ...state.rentals] })),
      completeRental: (id, endDate, totalPrice) => set((state) => {
        const rental = state.rentals.find(r => r.id === id);
        if (!rental) return state;
        
        return {
          rentals: state.rentals.map(r => r.id === id ? { ...r, endDate, totalPrice, status: 'COMPLETED' } : r),
          devices: state.devices.map(d => d.id === rental.deviceId ? { ...d, status: 'AVAILABLE' } : d)
        };
      }),
      cancelRental: (id) => set((state) => {
        const rental = state.rentals.find(r => r.id === id);
        if (!rental) return state;
        
        return {
          rentals: state.rentals.map(r => r.id === id ? { ...r, status: 'CANCELLED' } : r),
          devices: state.devices.map(d => d.id === rental.deviceId ? { ...d, status: 'AVAILABLE' } : d)
        };
      }),
      addClient: (client) => set((state) => ({ clients: [...state.clients, client] })),
      
      // Lessor Actions
      addLessor: (data) => set((state) => {
        const newLessor: Lessor = {
          id: Math.random().toString(36).substring(7),
          fullName: data.fullName || 'Unknown',
          email: data.email,
          role: 'LESSOR',
          isActive: true,
          createdAt: new Date().toISOString(),
          lastLogin: undefined,
          password: data.password || 'password'
        };
        return { lessors: [...state.lessors, newLessor] };
      }),
      updateLessor: (id, data) => set((state) => ({
        lessors: state.lessors.map(l => l.id === id ? { ...l, ...data } : l)
      })),
      deleteLessor: (id) => set((state) => ({ 
        lessors: state.lessors.filter(l => l.id !== id) 
      })),
      toggleLessorStatus: (id) => set((state) => ({
        lessors: state.lessors.map(l => l.id === id ? { ...l, isActive: !l.isActive } : l)
      })),
      updateLessorPassword: (id, newPassword) => set((state) => ({
        lessors: state.lessors.map(l => l.id === id ? { ...l, password: newPassword } : l)
      }))
    }),
    {
      name: 'leaseo-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);