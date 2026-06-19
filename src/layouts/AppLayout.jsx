import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ToastContainer } from 'react-toastify';
import { Layers } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';

const AppLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      {/* Navigation Header */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Global Toast Notifications Container */}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      {/* Styled Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-brand-650 dark:text-brand-500" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
              SDLC Project Management Utility
            </span>
          </div>
          <p className="text-center text-xs text-slate-450 dark:text-slate-500">
            &copy; {new Date().getFullYear()} SDLC PM Utility. Created as an Internship Assignment.
          </p>
          <div className="flex space-x-6 text-slate-400 dark:text-slate-500 text-xs">
            <span className="hover:text-brand-600 dark:hover:text-brand-400 transition cursor-default">Privacy Policy</span>
            <span className="hover:text-brand-600 dark:hover:text-brand-400 transition cursor-default">Terms of Service</span>
            <span className="hover:text-brand-600 dark:hover:text-brand-400 transition cursor-default">Documentation</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
