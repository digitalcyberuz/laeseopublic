
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import Button from '../components/ui/Button';
import { ArrowLeft, Play } from 'lucide-react';
import { Rental } from '../types';

const RentalForm: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { user } = useAuth();
  const { devices, clients, addRental, updateDevice } = useStore();

  const [formData, setFormData] = useState({
    deviceId: '',
    clientId: '',
    startDate: new Date().toISOString().slice(0, 16),
    mode: 'DAILY' as 'HOURLY' | 'DAILY' | 'MONTHLY',
  });

  const relevantDevices = user?.role === 'ADMIN' ? devices : devices.filter(d => d.lessorId === user?.id);
  const relevantClients = user?.role === 'ADMIN' ? clients : clients.filter(c => c.lessorId === user?.id);
  
  const availableDevices = relevantDevices.filter(d => d.status === 'AVAILABLE');
  const backPath = user?.role === 'ADMIN' ? '/admin/rentals' : '/lessor/rentals';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rental: Rental = {
      id: Math.random().toString(36).substring(7),
      ...formData,
      endDate: '', // Set when returned
      lessorId: user?.id || 'admin',
      totalPrice: 0, // Calculated upon completion
      status: 'ACTIVE'
    };
    addRental(rental);
    updateDevice(formData.deviceId, { status: 'RENTED' });
    navigate(backPath);
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all";

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <Button variant="ghost" onClick={() => navigate(backPath)} className="pl-0 text-gray-500">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Rentals
      </Button>

      <div className="space-y-1">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Open Rental Session</h1>
        <p className="text-gray-500 font-medium">Capture the start time; the final cost is settled upon return.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Asset</label>
            <select name="deviceId" value={formData.deviceId} onChange={handleChange} required className={inputClass}>
              <option value="">Select available device</option>
              {availableDevices.map(d => (
                <option key={d.id} value={d.id}>{d.brand} {d.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Assign to Client</label>
            <select name="clientId" value={formData.clientId} onChange={handleChange} required className={inputClass}>
              <option value="">Select client</option>
              {relevantClients.map(c => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Billing Interval</label>
            <select name="mode" value={formData.mode} onChange={handleChange} className={inputClass}>
              <option value="HOURLY">Hourly Billing</option>
              <option value="DAILY">Daily Billing</option>
              <option value="MONTHLY">Monthly Billing</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Handover Timestamp</label>
            <input type="datetime-local" name="startDate" value={formData.startDate} onChange={handleChange} required className={inputClass} />
          </div>
        </div>

        <div className="pt-4">
          <Button type="submit" disabled={availableDevices.length === 0} className="w-full py-4 rounded-2xl font-black text-base shadow-xl shadow-blue-600/20">
            <Play className="mr-2 h-5 w-5 fill-current" /> Initialize Rental Session
          </Button>
        </div>
      </form>
    </div>
  );
};

export default RentalForm;
