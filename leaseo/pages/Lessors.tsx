
import React, { useState, useMemo } from 'react';
import { useStore } from '../lib/store';
import { useI18n } from '../context/I18nContext';
import Button from '../components/ui/Button';
import { 
  UserCheck, 
  UserX, 
  Plus, 
  Trash2, 
  X, 
  Pencil, 
  Search, 
  BarChart3, 
  ChevronUp, 
  ChevronDown,
  Calendar,
  Smartphone,
  Activity,
  DollarSign,
  AlertCircle,
  Users,
  Clock
} from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { Lessor, Rental, Device } from '../types';

type SortKey = 'fullName' | 'isActive' | 'createdAt' | 'lastLogin';

const Lessors: React.FC = () => {
  const { 
    lessors, 
    toggleLessorStatus, 
    deleteLessor, 
    addLessor, 
    updateLessor,
    devices,
    rentals,
    clients
  } = useStore();
  const { t } = useI18n();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'createdAt',
    direction: 'desc'
  });

  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isSummaryModalOpen, setSummaryModalOpen] = useState(false);
  const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
  const [selectedLessor, setSelectedLessor] = useState<Lessor | null>(null);

  const [newLessor, setNewLessor] = useState({ fullName: '', email: '', password: '' });
  const [editLessorData, setEditLessorData] = useState({ fullName: '', email: '' });

  const globalStats = useMemo(() => {
    const active = lessors.filter(l => l.isActive).length;
    const totalRev = rentals.reduce((acc, curr) => acc + curr.totalPrice, 0);
    return {
      total: lessors.length,
      active,
      totalRev
    };
  }, [lessors, rentals]);

  // Fix: Added handleAddLessor to manage form submission for new lessors
  const handleAddLessor = (e: React.FormEvent) => {
    e.preventDefault();
    addLessor(newLessor);
    setAddModalOpen(false);
    setNewLessor({ fullName: '', email: '', password: '' });
  };

  // Fix: Added openSummaryModal to handle showing lessor details
  const openSummaryModal = (lessor: Lessor) => {
    setSelectedLessor(lessor);
    setSummaryModalOpen(true);
  };

  // Fix: Added openConfirmDeactivate to handle deactivation confirmation
  const openConfirmDeactivate = (lessor: Lessor) => {
    setSelectedLessor(lessor);
    setConfirmModalOpen(true);
  };

  const processedLessors = useMemo(() => {
    let result = [...lessors];
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(l => 
        l.fullName?.toLowerCase().includes(lowerSearch) || 
        l.email.toLowerCase().includes(lowerSearch)
      );
    }
    result.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue === bValue) return 0;
      if (aValue === undefined) return 1;
      if (bValue === undefined) return -1;
      const order = sortConfig.direction === 'asc' ? 1 : -1;
      return aValue < bValue ? -1 * order :  order;
    });
    return result;
  }, [lessors, searchTerm, sortConfig]);

  const toggleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const lessorDetails = useMemo(() => {
    if (!selectedLessor) return null;
    const lDevices = devices.filter(d => d.lessorId === selectedLessor.id);
    const lRentals = rentals.filter(r => r.lessorId === selectedLessor.id);
    const activeRentals = lRentals.filter(r => r.status === 'ACTIVE');
    const revenue = lRentals.reduce((sum, r) => sum + r.totalPrice, 0);
    const lastRental = [...lRentals].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
    return {
      devicesCount: lDevices.length,
      activeRentalsCount: activeRentals.length,
      revenue,
      lastRentalDate: lastRental ? lastRental.startDate : null,
      recentActivity: lRentals.slice(0, 3),
      recentDevices: lDevices.slice(0, 3)
    };
  }, [selectedLessor, devices, rentals]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{t('lessors')}</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Platform partner directory and performance overview.</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} className="shadow-lg shadow-blue-600/30 font-bold px-6">
          <Plus className="mr-2 h-5 w-5" />
          {t('addLessor')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Users size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('activePartners')}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{globalStats.active} / {globalStats.total}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('totalEarnings')}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(globalStats.totalRev)}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Contracts</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{rentals.filter(r => r.status === 'ACTIVE').length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input 
              type="text" 
              placeholder={t('search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-gray-400 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest cursor-pointer" onClick={() => toggleSort('fullName')}>
                  {t('name')} {sortConfig.key === 'fullName' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} className="inline ml-1" /> : <ChevronDown size={12} className="inline ml-1" />)}
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('email')}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('partnerSince')}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('status')}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {processedLessors.map((lessor) => (
                <tr key={lessor.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                        {(lessor.fullName || 'U').charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white leading-none">{lessor.fullName}</span>
                        <span className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-tighter">ID: {lessor.id.slice(0, 8)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 font-medium">{lessor.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{formatDate(lessor.createdAt)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      lessor.isActive 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-2 ${lessor.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                      {lessor.isActive ? t('active') : t('inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" className="h-9 w-9 p-0 text-blue-600 rounded-xl" onClick={() => openSummaryModal(lessor)}><BarChart3 size={16}/></Button>
                      <Button variant="ghost" className="h-9 w-9 p-0 text-gray-500 rounded-xl" onClick={() => { setSelectedLessor(lessor); setEditLessorData({fullName: lessor.fullName||'', email: lessor.email}); setEditModalOpen(true); }}><Pencil size={16}/></Button>
                      <Button variant="ghost" className={`h-9 w-9 p-0 rounded-xl ${lessor.isActive ? 'text-orange-500' : 'text-green-500'}`} onClick={() => lessor.isActive ? openConfirmDeactivate(lessor) : toggleLessorStatus(lessor.id)}>{lessor.isActive ? <UserX size={16}/> : <UserCheck size={16}/>}</Button>
                      <Button variant="ghost" className="h-9 w-9 p-0 text-red-500 rounded-xl" onClick={() => window.confirm('Delete?') && deleteLessor(lessor.id)}><Trash2 size={16}/></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isSummaryModalOpen && selectedLessor && lessorDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-200 dark:border-gray-800 p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedLessor.fullName} Snapshot</h2>
              <button onClick={() => setSummaryModalOpen(false)}><X size={24} className="text-gray-400"/></button>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Devices</p>
                <p className="text-2xl font-bold mt-1">{lessorDetails.devicesCount}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Active</p>
                <p className="text-2xl font-bold mt-1">{lessorDetails.activeRentalsCount}</p>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/20">
                <p className="text-[10px] font-bold text-emerald-600 uppercase">Revenue</p>
                <p className="text-2xl font-bold mt-1 text-emerald-700">{formatCurrency(lessorDetails.revenue)}</p>
              </div>
            </div>
            <Button onClick={() => setSummaryModalOpen(false)} variant="secondary" className="w-full">Close</Button>
          </div>
        </div>
      )}

      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md p-8 text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 mx-auto mb-6"><AlertCircle size={32}/></div>
            <h2 className="text-xl font-bold mb-2">Suspend Access?</h2>
            <p className="text-sm text-gray-500 mb-8">They will lose dashboard access immediately.</p>
            <div className="flex flex-col gap-2">
              <Button variant="danger" onClick={() => { toggleLessorStatus(selectedLessor!.id); setConfirmModalOpen(false); }}>Yes, Suspend</Button>
              <Button variant="secondary" onClick={() => setConfirmModalOpen(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">New Partner</h2>
            <form onSubmit={handleAddLessor} className="space-y-4">
              <input type="text" placeholder="Full Name" required value={newLessor.fullName} onChange={e => setNewLessor({...newLessor, fullName: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 dark:bg-gray-800 outline-none"/>
              <input type="email" placeholder="Email" required value={newLessor.email} onChange={e => setNewLessor({...newLessor, email: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 dark:bg-gray-800 outline-none"/>
              <input type="password" placeholder="Password" required value={newLessor.password} onChange={e => setNewLessor({...newLessor, password: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 dark:bg-gray-800 outline-none"/>
              <Button type="submit" className="w-full py-4">Create Account</Button>
              <Button type="button" variant="secondary" className="w-full" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lessors;
