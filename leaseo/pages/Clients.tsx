import React, { useState, useMemo } from 'react';
import { useStore } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import Button from '../components/ui/Button';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  User, 
  Phone, 
  Mail, 
  Activity, 
  CheckCircle2, 
  Clock,
  ChevronRight
} from 'lucide-react';
import ClientDetailsModal from '../components/ClientDetailsModal';

const Clients: React.FC = () => {
  const { clients, lessors, addClient, rentals } = useStore();
  const { user } = useAuth();
  const { t } = useI18n();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLessorFilter, setSelectedLessorFilter] = useState<string>('ALL');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ fullName: '', phone: '', email: '' });

  // Filter Logic
  const filteredClients = useMemo(() => {
    let result = clients;

    if (user?.role === 'LESSOR') {
      result = result.filter(c => c.lessorId === user.id);
    } 

    if (user?.role === 'ADMIN' && selectedLessorFilter !== 'ALL') {
      result = result.filter(c => c.lessorId === selectedLessorFilter);
    }

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(c => 
        c.fullName.toLowerCase().includes(lower) || 
        c.phone.includes(lower) ||
        (c.email && c.email.toLowerCase().includes(lower))
      );
    }

    return result;
  }, [clients, user, selectedLessorFilter, searchTerm]);

  const getLessorName = (id?: string) => {
    if (!id) return 'Unknown';
    return lessors.find(l => l.id === id)?.fullName || 'Unknown';
  };

  const getClientStats = (clientId: string) => {
    const clientRentals = rentals.filter(r => r.clientId === clientId);
    const active = clientRentals.filter(r => r.status === 'ACTIVE').length;
    return {
      total: clientRentals.length,
      active
    };
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    addClient({
      id: Math.random().toString(),
      ...newClient,
      lessorId: user?.id
    });
    setAddModalOpen(false);
    setNewClient({ fullName: '', phone: '', email: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('clients')}</h1>
          <p className="text-sm text-gray-500">Track customer relationships and rental history.</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} className="shadow-lg shadow-blue-600/20">
          <Plus className="mr-2 h-4 w-4" />
          {t('addClient')}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input 
            type="text" 
            placeholder="Search by name, phone or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {user?.role === 'ADMIN' && (
          <select 
            value={selectedLessorFilter}
            onChange={(e) => setSelectedLessorFilter(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="ALL">All Lessors</option>
            {lessors.map(l => (
              <option key={l.id} value={l.id}>{l.fullName}</option>
            ))}
          </select>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Client</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Contact</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Rentals</th>
                {user?.role === 'ADMIN' && (
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Owner</th>
                )}
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredClients.map((client) => {
                const stats = getClientStats(client.id);
                return (
                  <tr 
                    key={client.id} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer group"
                    onClick={() => setSelectedClient(client.id)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                          {client.fullName.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">{client.fullName}</span>
                          <span className="text-[10px] text-gray-400 uppercase tracking-tighter">Member since {new Date().getFullYear()}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                          <Phone size={12} className="mr-1.5 opacity-50" /> {client.phone}
                        </div>
                        {client.email && (
                          <div className="flex items-center text-xs text-gray-500">
                            <Mail size={12} className="mr-1.5 opacity-50" /> {client.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{stats.total}</span>
                          <span className="text-[10px] text-gray-400 uppercase">Total</span>
                        </div>
                        <div className="flex flex-col border-l border-gray-100 dark:border-gray-800 pl-4">
                          <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{stats.active}</span>
                          <span className="text-[10px] text-gray-400 uppercase">Active</span>
                        </div>
                      </div>
                    </td>
                    {user?.role === 'ADMIN' && (
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex items-center text-xs bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-md border border-gray-100 dark:border-gray-700 w-fit">
                          <User size={10} className="mr-1" /> {getLessorName(client.lessorId)}
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-right">
                       <Button 
                         variant="ghost" 
                         className="h-8 w-8 p-0 text-gray-400 group-hover:text-blue-500 transition-colors"
                       >
                         <ChevronRight size={18} />
                       </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedClient && (
        <ClientDetailsModal 
          client={clients.find(c => c.id === selectedClient)!} 
          onClose={() => setSelectedClient(null)} 
        />
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-8 border border-gray-200 dark:border-gray-800">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6 tracking-tight">{t('addClient')}</h2>
            <form onSubmit={handleAddClient} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t('name')}</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. John Wick"
                  value={newClient.fullName}
                  onChange={e => setNewClient({...newClient, fullName: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                <input 
                  type="tel" 
                  required
                  placeholder="+998 90 123 45 67"
                  value={newClient.phone}
                  onChange={e => setNewClient({...newClient, phone: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email (Optional)</label>
                <input 
                  type="email" 
                  placeholder="john@example.com"
                  value={newClient.email}
                  onChange={e => setNewClient({...newClient, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex flex-col gap-2 pt-4">
                <Button type="submit" className="w-full py-3 rounded-xl font-bold">{t('create')}</Button>
                <Button type="button" variant="secondary" className="w-full py-3 rounded-xl" onClick={() => setAddModalOpen(false)}>{t('cancel')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;