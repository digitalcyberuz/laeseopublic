import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { t } = useI18n();

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('profile')}</h1>
      
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-8 text-center">
        <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900 mx-auto flex items-center justify-center text-3xl font-bold text-blue-700 dark:text-blue-300 mb-4">
          {user.email[0].toUpperCase()}
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.fullName || 'Admin User'}</h2>
        <p className="text-gray-500">{user.email}</p>
        <div className="mt-4">
          <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            {user.role}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Profile;