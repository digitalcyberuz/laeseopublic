import React from 'react';
import { X, Clock, Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { Client, Rental, Device } from '../types';
import { useStore } from '../lib/store';
import { formatCurrency, formatDate } from '../lib/utils';
import Button from './ui/Button';

interface ClientDetailsModalProps {
  client: Client;
  onClose: () => void;
}

const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({ client, onClose }) => {
  const { rentals, devices, lessors } = useStore();

  const clientRentals = rentals.filter(r => r.clientId === client.id).sort((a, b) => 
    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  const getDevice = (id: string) => devices.find(d => d.id === id);
  const getLessorName = (id: string) => lessors.find(l => l.id === id)?.fullName || 'Unknown';

  const calculateUsage = (start: string, end: string, status: string) => {
    const startDate = new Date(start);
    // If active, calculate time until now
    const endDate = status === 'ACTIVE' ? new Date() : new Date(end);
    
    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs < 0) return 'Not started';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} days ${hours % 24} hrs`;
    return `${hours} hours`;
  };

  const calculateDynamicPrice = (rental: Rental, device: Device | undefined) => {
    if (!device) return rental.totalPrice;
    if (rental.status === 'COMPLETED') return rental.totalPrice;

    // For active rentals, calculate current accrued cost
    const start = new Date(rental.startDate);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    
    // Minimum 1 hour charge
    const hours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
    const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    let price = 0;
    if (rental.mode === 'HOURLY') price = hours * device.pricePerHour;
    if (rental.mode === 'DAILY') price = days * device.pricePerDay;
    if (rental.mode === 'MONTHLY') price = Math.ceil(days / 30) * device.pricePerMonth;

    return price;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
        
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{client.fullName}</h2>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                📞 {client.phone}
              </span>
              {client.email && (
                <span className="flex items-center gap-1">
                  📧 {client.email}
                </span>
              )}
              {client.lessorId && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                   Managed by: {getLessorName(client.lessorId)}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Rental History
          </h3>

          {clientRentals.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
              <p className="text-gray-500">No rental history found for this client.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {clientRentals.map((rental) => {
                const device = getDevice(rental.deviceId);
                const currentPrice = calculateDynamicPrice(rental, device);
                const usage = calculateUsage(rental.startDate, rental.endDate, rental.status);
                const isActive = rental.status === 'ACTIVE';

                return (
                  <div key={rental.id} className={`flex flex-col sm:flex-row gap-4 p-4 rounded-xl border transition-all ${
                    isActive 
                      ? 'bg-blue-50/50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800' 
                      : 'bg-white border-gray-200 dark:bg-gray-900 dark:border-gray-800'
                  }`}>
                    {/* Device Image */}
                    <div className="w-full sm:w-32 h-32 sm:h-24 bg-gray-200 dark:bg-gray-800 rounded-lg flex-shrink-0 overflow-hidden">
                      {device?.imageUrl ? (
                        <img src={device.imageUrl} alt={device.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                            {device?.name || 'Unknown Device'}
                          </h4>
                          <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                            isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                            {rental.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{device?.brand}</p>
                        
                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                          <div className="text-gray-500">Start:</div>
                          <div className="text-gray-900 dark:text-white font-medium">
                            {new Date(rental.startDate).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                          </div>
                          
                          <div className="text-gray-500">
                             {isActive ? 'Current Time:' : 'Return:'}
                          </div>
                          <div className={`font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}>
                            {isActive 
                              ? "Ongoing"
                              : new Date(rental.endDate).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
                            }
                          </div>
                        </div>
                      </div>

                      {/* Pricing & Usage */}
                      <div className="flex flex-col justify-center bg-white dark:bg-gray-950/50 rounded-lg p-3 border border-gray-100 dark:border-gray-800">
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Usage Duration</span>
                           <span className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-1">
                             <Clock size={14} /> {usage}
                           </span>
                         </div>
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Pricing Mode</span>
                           <span className="text-sm font-medium text-gray-900 dark:text-white">
                             {rental.mode}
                           </span>
                         </div>
                         <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                           <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total Amount</span>
                           <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                             {formatCurrency(currentPrice)}
                           </span>
                         </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
          <Button onClick={onClose} variant="secondary">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ClientDetailsModal;