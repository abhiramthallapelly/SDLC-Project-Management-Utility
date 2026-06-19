import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6 px-4">
      <div className="h-16 w-16 bg-brand-50 dark:bg-brand-950/40 text-brand-650 dark:text-brand-405 rounded-2xl flex items-center justify-center border border-brand-200/50 dark:border-brand-900/30 shadow-md">
        <Layers className="h-8 w-8" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300">Page Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          The requested section or address does not exist. Check the URL path or click the action button to return home.
        </p>
      </div>

      <div className="pt-4">
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 text-sm font-bold text-white bg-brand-650 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-md transition duration-150 transform hover:-translate-y-0.5"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
