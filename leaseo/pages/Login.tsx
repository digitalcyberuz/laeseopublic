import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import Button from '../components/ui/Button';
import { AlertCircle, ServerCrash } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isBackendOnline } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const user = await login(email, password);
      if (user) {
        navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/lessor/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl p-10 border border-gray-100 dark:border-gray-800">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white font-black text-3xl mb-6 shadow-xl shadow-blue-600/30">
            L
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('loginTitle')}</h1>
          <p className="text-sm text-gray-500 mt-2 font-medium">Enterprise Rental Management</p>
        </div>

        {!isBackendOnline && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl flex items-center gap-3">
            <ServerCrash className="text-amber-600 shrink-0" size={20} />
            <p className="text-[11px] text-amber-800 dark:text-amber-400 font-bold leading-tight">
              API OFFLINE: Ensure you have followed the instructions to start the Node.js server.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
              {t('email')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
              placeholder="name@leaseo.com"
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
              {t('password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex items-start gap-3">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
              <span className="text-xs text-red-700 dark:text-red-400 font-bold leading-relaxed">{error}</span>
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full py-4 rounded-2xl font-black text-base shadow-xl shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]" 
            isLoading={isLoading}
          >
            {t('signIn')}
          </Button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-100 dark:border-gray-800 text-center">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Production Backend Active</p>
           <p className="text-[9px] text-gray-400 leading-relaxed px-4 italic">
             This interface is connected to the Node.js + PostgreSQL backend. No mock data is currently active.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Login;