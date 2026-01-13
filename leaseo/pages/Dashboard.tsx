import React from 'react';
import { useI18n } from '../context/I18nContext';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { DollarSign, Smartphone, Users, CalendarDays, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { formatCurrency } from '../lib/utils';

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue }: any) => (
  <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
        {trend && (
          <div className="flex items-center mt-2">
            {trend === 'up' ? (
              <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded">
                <ArrowUpRight size={14} className="mr-1" /> {trendValue}
              </span>
            ) : (
              <span className="flex items-center text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded">
                <ArrowDownRight size={14} className="mr-1" /> {trendValue}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-2">vs last month</span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color} text-white shadow-lg`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const { t } = useI18n();
  const { rentals, devices, clients } = useStore();
  const { user } = useAuth();

  const filteredRentals = user?.role === 'ADMIN' 
    ? rentals 
    : rentals.filter(r => r.lessorId === user?.id);

  const filteredDevices = user?.role === 'ADMIN'
    ? devices
    : devices.filter(d => d.lessorId === user?.id);

  const uniqueClientIds = new Set(filteredRentals.map(r => r.clientId));
  const filteredClientsCount = user?.role === 'ADMIN' ? clients.length : uniqueClientIds.size;

  const totalRevenue = filteredRentals.reduce((sum, r) => sum + r.totalPrice, 0);
  const activeRentals = filteredRentals.filter(r => r.status === 'ACTIVE').length;
  const availableDevices = filteredDevices.filter(d => d.status === 'AVAILABLE').length;

  const chartData = [
    { name: 'Mon', revenue: 400 },
    { name: 'Tue', revenue: 300 },
    { name: 'Wed', revenue: 550 },
    { name: 'Thu', revenue: 450 },
    { name: 'Fri', revenue: 700 },
    { name: 'Sat', revenue: 900 },
    { name: 'Sun', revenue: 600 },
  ];

  const deviceStatusData = [
    { name: 'Available', value: filteredDevices.filter(d => d.status === 'AVAILABLE').length, color: '#10B981' },
    { name: 'Rented', value: filteredDevices.filter(d => d.status === 'RENTED').length, color: '#3B82F6' },
    { name: 'Maintenance', value: filteredDevices.filter(d => d.status === 'MAINTENANCE').length, color: '#EF4444' },
  ];

  const getClientName = (id: string) => clients.find(c => c.id === id)?.fullName || 'Client';

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('dashboard')}</h1>
          <p className="text-gray-500 text-sm">Welcome back, {user?.fullName || 'User'}. Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm">
           <TrendingUp size={16} className="text-green-500" />
           <span>Growth: +12.5%</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('totalRevenue')} 
          value={formatCurrency(totalRevenue)} 
          icon={DollarSign} 
          color="bg-emerald-500" 
          trend="up" 
          trendValue="8.2%"
        />
        <StatCard 
          title={t('activeRentals')} 
          value={activeRentals} 
          icon={CalendarDays} 
          color="bg-blue-500" 
          trend="up" 
          trendValue="4.1%"
        />
        <StatCard 
          title={t('availableDevices')} 
          value={availableDevices} 
          icon={Smartphone} 
          color="bg-indigo-500" 
          trend="down" 
          trendValue="2.4%"
        />
        <StatCard 
          title={t('totalClients')} 
          value={filteredClientsCount} 
          icon={Users} 
          color="bg-amber-500" 
          trend="up" 
          trendValue="12%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Revenue Overview</h3>
            <select className="text-xs bg-gray-50 dark:bg-gray-800 border-none rounded-md px-2 py-1 outline-none text-gray-500">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                  contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '12px', color: '#F3F4F6', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 5 ? '#3B82F6' : '#93C5FD'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device Distribution */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Device Status</h3>
          <div className="h-64 flex flex-col items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={deviceStatusData}
                   innerRadius={60}
                   outerRadius={80}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {deviceStatusData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <Tooltip />
               </PieChart>
             </ResponsiveContainer>
             <div className="flex flex-wrap justify-center gap-4 mt-4">
               {deviceStatusData.map((item) => (
                 <div key={item.name} className="flex items-center gap-1.5">
                   <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                   <span className="text-xs text-gray-500 font-medium">{item.name}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Rentals */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 dark:border-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('recentRentals')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Mode</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredRentals.slice(0, 5).map((rental) => (
                  <tr key={rental.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">
                          {getClientName(rental.clientId).charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{getClientName(rental.clientId)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{rental.mode}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(rental.totalPrice)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rental.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {rental.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredRentals.length === 0 && (
                   <tr><td colSpan={4} className="px-6 py-10 text-gray-500 text-center italic">No rental activity recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions / Tips */}
        <div className="bg-blue-600 rounded-2xl p-8 text-white flex flex-col justify-between shadow-xl shadow-blue-600/20">
          <div>
            <h3 className="text-xl font-bold mb-2">Grow your business</h3>
            <p className="text-blue-100 text-sm leading-relaxed">
              Add more devices to your catalog to increase visibility and rental opportunities. Our analytics show that tech accessories rent 40% faster.
            </p>
          </div>
          <button className="mt-6 bg-white text-blue-600 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors w-full sm:w-auto">
             List New Device
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;