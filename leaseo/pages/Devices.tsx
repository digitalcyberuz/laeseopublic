
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Smartphone, 
  ChevronUp, 
  ChevronDown,
  Filter,
  DollarSign,
  TrendingUp
} from 'lucide-react';
import Button from '../components/ui/Button';
import { formatCurrency } from '../lib/utils';
import { Device } from '../types';

type SortKey = 'name' | 'brand' | 'status' | 'pricePerDay' | 'revenue';

const Devices: React.FC = () => {
  const { devices, deleteDevice, rentals } = useStore();
  const { user } = useAuth();
  const { t } = useI18n();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  const getDeviceRevenue = (deviceId: string) => {
    return rentals
      .filter(r => r.deviceId === deviceId && r.status === 'COMPLETED')
      .reduce((sum, r) => sum + r.totalPrice, 0);
  };

  // Fix: Renamed filteredDevices to enrichedDevices to match its usage in the JSX (lines 135 and 182)
  const enrichedDevices = useMemo(() => {
    let result = user?.role === 'ADMIN' 
      ? devices 
      : devices.filter(d => d.lessorId === user?.id);

    // Attach calculated revenue for sorting
    let enriched = result.map(d => ({ ...d, revenue: getDeviceRevenue(d.id) }));

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      enriched = enriched.filter(d => 
        d.name.toLowerCase().includes(lower) || 
        d.brand.toLowerCase().includes(lower)
      );
    }

    enriched.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      const order = sortConfig.direction === 'asc' ? 1 : -1;
      
      if (aValue === undefined || bValue === undefined) return 0;
      return aValue < bValue ? -1 * order : 1 * order;
    });

    return enriched;
  }, [devices, user, searchTerm, sortConfig, rentals]);

  const toggleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortConfig.key !== column) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} className="inline ml-1" /> : <ChevronDown size={14} className="inline ml-1" />;
  };

  const newDevicePath = user?.role === 'ADMIN' ? "/admin/devices/new" : "/lessor/devices/new";

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('devices')}</h1>
          <p className="text-sm text-gray-500">Manage your asset catalog and monitor performance.</p>
        </div>
        <Link to={newDevicePath}>
          <Button className="shadow-lg shadow-blue-600/20 font-bold">
            <Plus className="mr-2 h-4 w-4" />
            {t('addDevice')}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input 
            type="text" 
            placeholder={t('search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
          />
        </div>
        <Button variant="secondary" className="px-6 rounded-lg text-xs font-bold uppercase tracking-widest">
           Advanced Filters
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800">
              <tr>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer" onClick={() => toggleSort('name')}>
                  Asset {sortConfig.key === 'name' && <SortIcon column="name" />}
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer" onClick={() => toggleSort('brand')}>
                  Brand {sortConfig.key === 'brand' && <SortIcon column="brand" />}
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer" onClick={() => toggleSort('revenue')}>
                  Earnings {sortConfig.key === 'revenue' && <SortIcon column="revenue" />}
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer" onClick={() => toggleSort('status')}>
                  Status {sortConfig.key === 'status' && <SortIcon column="status" />}
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {enrichedDevices.map((device) => (
                <tr key={device.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden border border-gray-200 dark:border-gray-700">
                        <img src={device.imageUrl} alt={device.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900 dark:text-white leading-none">{device.name}</span>
                        <span className="text-[10px] text-gray-400 mt-1 uppercase font-black tracking-tighter">Day: {formatCurrency(device.pricePerDay)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-tight">{device.brand}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(device.revenue)}</span>
                      <div className="flex items-center text-[9px] text-gray-400 font-bold uppercase mt-0.5">
                        <TrendingUp size={10} className="mr-1 text-emerald-500" /> Lifetime
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      device.status === 'AVAILABLE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      device.status === 'RENTED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {device.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to={user?.role === 'ADMIN' ? `/admin/devices/${device.id}` : `/lessor/devices/${device.id}`}>
                        <Button variant="ghost" className="h-9 w-9 p-0 text-gray-500 hover:bg-gray-100 rounded-xl">
                          <Edit2 size={14} />
                        </Button>
                      </Link>
                      <Button variant="ghost" className="h-9 w-9 p-0 text-red-500 hover:bg-red-50 rounded-xl" onClick={() => deleteDevice(device.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {enrichedDevices.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <Smartphone size={40} className="mx-auto mb-4 opacity-10 text-gray-400" />
                    <p className="text-lg font-bold text-gray-400 tracking-tight">Catalog is empty</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Devices;
