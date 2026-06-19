import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import UserModal from '../components/UserModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { Plus, Edit2, Trash2, Search, UserCheck } from 'lucide-react';

const Users = () => {
  const { users, deleteUser, loadingUsers } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleEditClick = (user) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (user) => {
    if (window.confirm(`Are you sure you want to delete user ${user.name}? This will remove them from the system.`)) {
      deleteUser(user._id);
    }
  };

  // Filter users based on search
  const filteredUsers = users.filter(user => {
    const query = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query) ||
      user.department.toLowerCase().includes(query)
    );
  });

  // Badge styles for roles
  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Project Manager':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-250/20';
      case 'Developer':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-450 border border-blue-250/20';
      case 'QA Tester':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-250/20';
      case 'UI/UX Designer':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-450 border border-purple-250/20';
      default:
        return 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-200/50';
    }
  };

  if (loadingUsers && users.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">User Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Register new team members, adjust roles, and manage departments.</p>
        </div>
        <button
          onClick={handleAddClick}
          className="inline-flex items-center px-4.5 py-2.5 text-sm font-bold text-white bg-brand-650 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-md transition duration-150 transform hover:-translate-y-0.5"
        >
          <Plus className="h-4.5 w-4.5 mr-2" />
          Add Team Member
        </button>
      </div>

      {/* Search and Overview Controls */}
      <div className="flex items-center bg-white dark:bg-slate-850 px-4 py-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm max-w-md">
        <Search className="h-5 w-5 text-slate-400 mr-3 flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search team members by name, email, role..."
          className="w-full bg-transparent border-none text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl">
          <UserCheck className="h-12 w-12 mx-auto text-slate-350 dark:text-slate-555 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No team members found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Try refining your search keyword or create a new user profile.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-750 text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-750 text-sm">
                {filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-750/30 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-slate-650 dark:text-slate-300 font-medium">
                      {user.email}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${getRoleBadgeStyle(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-650 dark:text-slate-350 font-medium">
                      {user.department}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleEditClick(user)}
                        className="inline-flex p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-650 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg transition"
                        title="Edit User"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(user)}
                        className="inline-flex p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-650 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg transition"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Registration Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editUserObj={editingUser}
      />
    </div>
  );
};

export default Users;
