import React from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
        <User className="w-8 h-8 text-primary-600" /> Profile
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <User className="w-12 h-12" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          {user?.name || 'User Account'}
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          {user?.email || 'user@example.com'}
        </p>
        
        <button 
          onClick={logout}
          className="px-6 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-lg font-semibold transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Profile;
