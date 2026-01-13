
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { Plus, CheckCircle2, Clock, X, Calculator, Search, Filter, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import { formatCurrency, formatDate } from '../lib/utils';
import { Rental, Device } from '../types';

const Rentals: React.FC = () => {
  const { rentals, devices, clients, completeRental, cancelRental } = useStore();
  const { user } = useAuth();
  const { t } = useI18n();

  const [searchTerm, setSearchTerm] = useState('');
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().slice(0, 16));

  const filteredRentals = useMemo(() => {
    let result = user?.role === 'ADMIN' ? rentals : rentals.filter(r => r.lessorId === user?.id);
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(r => {
        const dName = devices.find(d => d.id === r.deviceId)?.name.toLowerCase() || '';
        const cName = clients.find(c => c.id === r.clientId)?.fullName.toLowerCase() || '';
        return dName.includes(lower) || cName.includes(lower);
      });
    }
    return result;
  }, [rentals, user, searchTerm, devices, clients]);

  const getDevice = (id: string) => devices.find(d => d.id === id);
  const getClientName = (id: string) => clients.find(c => c.id === id)?.fullName || 'Unknown';

  const calculateCost = (rental: Rental, end: string) => {
    const device = getDevice(rental.deviceId);
    if (!device) return 0;

    const start = new Date(rental.startDate);
    const endDate = new Date(end);
    const diffMs = Math.max(0, endDate.getTime() - start.getTime());
    
    // Billing logic: Partial units are rounded up
    if (rental.mode === 'HOURLY') {
      const hours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
      return hours * device.pricePerHour;
    }
    if (rental.mode === 'DAILY') {
      const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      return days * device.pricePerDay;
    }
    if (rental.mode === 'MONTHLY') {
      const months = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 30)));
      return months * device.pricePerMonth;
    }
    return 0;
  };

  const handleComplete = () => {
    if (selectedRental) {
      const cost = calculateCost(selectedRental, returnDate);
      completeRental(selectedRental.id, returnDate, cost);
      setIsCompleteModalOpen(false);
      setSelectedRental(null);
    }
  };

  const newRentalPath = user?.role === 'ADMIN' ? '/admin/rentals/new' : '/lessor/rentals/new';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('rentals')}</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage active rental periods and finalize billings.</p>
        </div>
        <Link to={newRentalPath}>
          <Button className="shadow-lg shadow-blue-600/30 font-bold px-6">
            <Plus className="mr-2 h-5 w-5" />
            {t('addRental')}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input 
            type="text" 
            placeholder="Search by client or asset..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
          />
        </div>
        <Button variant="secondary" className="px-6 rounded-xl font-bold">
           <Filter className="mr-2 h-4 w-4" /> Filter
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Handover</th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Plan</th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Session Time</th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Settlement</th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredRentals.map((rental) => {
                const device = getDevice(rental.deviceId);
                return (
                  <tr key={rental.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden border border-gray-200 dark:border-gray-700">
                           <img src={device?.imageUrl} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-gray-900 dark:text-white truncate">{device?.name}</span>
                          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-tighter">{getClientName(rental.clientId)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className="text-[9px] font-black text-gray-500 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md uppercase tracking-widest border border-gray-200 dark:border-gray-700">
                        {rental.mode}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-xs font-bold text-gray-900 dark:text-gray-200">
                          <Clock size={12} className="mr-2 text-indigo-500" /> {new Date(rental.startDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                        {rental.endDate ? (
                          <div className="flex items-center text-xs text-gray-400 font-medium">
                             <ArrowRight size={12} className="mr-2" /> {new Date(rental.endDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </div>
                        ) : (
                          <div className="flex items-center text-[9px] text-emerald-500 font-black uppercase tracking-widest animate-pulse">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" /> Handed Over
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className={`text-sm font-black ${rental.status === 'ACTIVE' ? 'text-gray-400' : 'text-emerald-600'}`}>
                          {rental.totalPrice > 0 ? formatCurrency(rental.totalPrice) : '---'}
                        </span>
                        <span className={`inline-flex items-center w-fit px-2 py-0.5 mt-1 rounded text-[9px] font-black uppercase tracking-widest ${
                          rental.status === 'ACTIVE' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30' : 
                          rental.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30' : 
                          'bg-red-100 text-red-700 dark:bg-red-900/30'
                        }`}>
                          {rental.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      {rental.status === 'ACTIVE' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="primary" 
                            className="h-9 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 border-none shadow-md shadow-indigo-600/20"
                            onClick={() => { 
                              setSelectedRental(rental); 
                              setReturnDate(new Date().toISOString().slice(0, 16));
                              setIsCompleteModalOpen(true); 
                            }}
                          >
                            Return Asset
                          </Button>
                          <Button 
                            variant="ghost" 
                            className="h-9 w-9 p-0 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl"
                            onClick={() => window.confirm('Cancel rental agreement?') && cancelRental(rental.id)}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-400 italic">Historical Record</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Calculation Modal */}
      {isCompleteModalOpen && selectedRental && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-800 p-10 overflow-hidden relative">
             <div className="flex flex-col items-center text-center mb-8">
               <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 rotate-3">
                 <Calculator size={32} />
               </div>
               <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Settle Rental</h2>
               <p className="text-sm text-gray-500 mt-2 font-medium leading-relaxed">Confirm return time to finalize billing based on {selectedRental.mode} interval.</p>
             </div>

             <div className="space-y-6">
               <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-4">
                 <div className="flex justify-between items-center text-xs">
                   <span className="text-gray-400 font-bold uppercase tracking-widest">Start Time</span>
                   <span className="text-gray-900 dark:text-white font-black">{new Date(selectedRental.startDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                 </div>
                 <div className="h-px bg-gray-200 dark:bg-gray-700" />
                 <div className="flex justify-between items-center text-xs">
                   <span className="text-gray-400 font-bold uppercase tracking-widest">Asset</span>
                   <span className="text-gray-900 dark:text-white font-black">{getDevice(selectedRental.deviceId)?.name}</span>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Actual Return Date & Time</label>
                 <input 
                   type="datetime-local" 
                   value={returnDate}
                   onChange={(e) => setReturnDate(e.target.value)}
                   className="w-full px-5 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none font-bold shadow-sm"
                 />
               </div>

               <div className="bg-emerald-50 dark:bg-emerald-900/10 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-900/20 text-center">
                 <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1">Calculated Total Price</p>
                 <p className="text-5xl font-black text-emerald-700 dark:text-emerald-400 tracking-tighter">
                   {formatCurrency(calculateCost(selectedRental, returnDate))}
                 </p>
               </div>
             </div>

             <div className="flex flex-col gap-3 mt-8">
               <Button onClick={handleComplete} className="w-full py-4 rounded-2xl font-black text-base shadow-xl shadow-emerald-600/30 bg-emerald-600 hover:bg-emerald-700 border-none transition-all hover:scale-[1.02] active:scale-[0.98]">
                 Finalize & Return Device
               </Button>
               <Button onClick={() => setIsCompleteModalOpen(false)} variant="secondary" className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest">
                 Cancel Settlement
               </Button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rentals;
