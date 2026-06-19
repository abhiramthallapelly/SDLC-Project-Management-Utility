import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Sun, Moon, User, Layers, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { theme, toggleTheme, users, activeUser, changeActiveUser } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeLinkClass = ({ isActive }) =>
    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'border-brand-500 text-slate-900 dark:text-white'
        : 'border-transparent text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-700 dark:hover:text-slate-200'
    }`;

  const mobileActiveLinkClass = ({ isActive }) =>
    `block pl-3 pr-4 py-2 border-l-4 text-base font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-brand-50 dark:bg-brand-950/20 border-brand-500 text-brand-700 dark:text-brand-400'
        : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-slate-300 hover:text-slate-700'
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            {/* Logo */}
            <NavLink to="/" className="flex-shrink-0 flex items-center space-x-2">
              <Layers className="h-6 w-6 text-brand-600 dark:text-brand-400" />
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 bg-clip-text text-transparent">
                SDLC PM Utility
              </span>
            </NavLink>

            {/* Desktop Navigation Links */}
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <NavLink to="/" className={activeLinkClass}>
                Home
              </NavLink>
              <NavLink to="/dashboard" className={activeLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/tasks" className={activeLinkClass}>
                Tasks (Kanban)
              </NavLink>
              <NavLink to="/users" className={activeLinkClass}>
                Users
              </NavLink>
              <NavLink to="/history" className={activeLinkClass}>
                Audit History
              </NavLink>
            </div>
          </div>

          <div className="hidden sm:flex sm:items-center sm:space-x-4">
            {/* Active Profile Selection Dropdown */}
            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/60">
              <User className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Profile:</span>
              <select
                value={activeUser?._id || ''}
                onChange={(e) => {
                  const selected = users.find(u => u._id === e.target.value);
                  changeActiveUser(selected || null);
                }}
                className="bg-transparent border-none text-xs font-semibold text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer max-w-[140px] truncate"
              >
                {users.length === 0 ? (
                  <option value="" disabled>No users created</option>
                ) : (
                  <>
                    {users.map(user => (
                      <option key={user._id} value={user._id} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">
                        {user.name} ({user.role})
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors duration-150"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-indigo-600" />}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg mr-2"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-indigo-600" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg">
          <div className="pt-2 pb-3 space-y-1">
            <NavLink
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileActiveLinkClass}
            >
              Home
            </NavLink>
            <NavLink
              to="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileActiveLinkClass}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/tasks"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileActiveLinkClass}
            >
              Tasks (Kanban)
            </NavLink>
            <NavLink
              to="/users"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileActiveLinkClass}
            >
              Users
            </NavLink>
            <NavLink
              to="/history"
              onClick={() => setIsMobileMenuOpen(false)}
              className={mobileActiveLinkClass}
            >
              Audit History
            </NavLink>
          </div>
          <div className="pt-4 pb-4 border-t border-slate-200 dark:border-slate-800 px-4">
            <div className="flex items-center space-x-3 mb-2">
              <User className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Active Profile</span>
            </div>
            <select
              value={activeUser?._id || ''}
              onChange={(e) => {
                const selected = users.find(u => u._id === e.target.value);
                changeActiveUser(selected || null);
              }}
              className="w-full bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 rounded-lg text-sm p-2 text-slate-800 dark:text-slate-100 focus:outline-none"
            >
              {users.length === 0 ? (
                <option value="" disabled>No users created</option>
              ) : (
                users.map(user => (
                  <option key={user._id} value={user._id}>
                    {user.name} ({user.role})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
