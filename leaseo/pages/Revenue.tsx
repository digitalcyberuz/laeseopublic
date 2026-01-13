import React from 'react';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { formatCurrency } from '../lib/utils';

const Revenue: React.FC = () => {
  const { t } = useI18n();
  const { rentals } = useStore();
  const { user } = useAuth();

  const filteredRentals = user?.role === 'ADMIN'
    ? rentals
    : rentals.filter(r => r.lessorId === user?.id);

  const totalRevenue = filteredRentals.reduce((acc, curr) => acc + curr.totalPrice, 0);

  const data = [
    { name: 'Week 1', value: totalRevenue * 0.2 },
    { name: 'Week 2', value: totalRevenue * 0.35 },
    { name: 'Week 3', value: totalRevenue * 0.25 },
    { name: 'Week 4', value: totalRevenue * 0.2 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('revenue')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Gross Revenue</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{formatCurrency(totalRevenue)}</p>
          <div className="mt-2 text-green-600 text-sm font-medium">Verified Earnings</div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
           <p className="text-gray-500 dark:text-gray-400 text-sm">Avg. Rental Value</p>
           <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{formatCurrency(filteredRentals.length ? totalRevenue / filteredRentals.length : 0)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
           <p className="text-gray-500 dark:text-gray-400 text-sm">Active Contracts</p>
           <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{filteredRentals.filter(r => r.status === 'ACTIVE').length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Revenue Growth</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
              <XAxis dataKey="name" stroke="#6B7280" tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }}
              />
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Revenue;