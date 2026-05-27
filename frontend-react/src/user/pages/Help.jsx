import React from 'react';
import { HeadphonesIcon } from 'lucide-react';

const Help = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
        <HeadphonesIcon className="w-8 h-8 text-primary-600" /> Help & Support
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center shadow-sm border border-gray-100 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          If you need help, please contact our support team. This feature is coming soon!
        </p>
      </div>
    </div>
  );
};

export default Help;
