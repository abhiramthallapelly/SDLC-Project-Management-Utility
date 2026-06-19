import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Global States
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Pagination & Filtering helper states
  const [totalTasksCount, setTotalTasksCount] = useState(0);
  const [totalPagesCount, setTotalPagesCount] = useState(1);
  const [currentTasksPage, setCurrentTasksPage] = useState(1);

  // Apply Theme class to document root
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Toggle Theme
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // 1. USER ACTIONS
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await api.get('/users');
      if (response.data.success) {
        const fetchedUsers = response.data.data;
        setUsers(fetchedUsers);
        
        // Auto-select first user as active profile if none selected
        if (fetchedUsers.length > 0 && !activeUser) {
          // Look for local storage active user id
          const savedActiveId = localStorage.getItem('activeUserId');
          const matchedUser = fetchedUsers.find(u => u._id === savedActiveId);
          setActiveUser(matchedUser || fetchedUsers[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const createUser = async (userData) => {
    try {
      const response = await api.post('/users', userData);
      if (response.data.success) {
        const newUser = response.data.data;
        setUsers(prev => [newUser, ...prev]);
        
        // If there was no active user, make this new user the active one
        if (!activeUser) {
          changeActiveUser(newUser);
        }
        
        toast.success('User registered successfully!');
        return newUser;
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(error.response?.data?.message || 'Failed to create user');
      return null;
    }
  };

  const updateUser = async (id, userData) => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      if (response.data.success) {
        const updated = response.data.data;
        setUsers(prev => prev.map(u => (u._id === id ? updated : u)));
        
        // Sync active user if it's the updated one
        if (activeUser && activeUser._id === id) {
          setActiveUser(updated);
        }
        
        toast.success('User updated successfully!');
        return updated;
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.response?.data?.message || 'Failed to update user');
      return null;
    }
  };

  const deleteUser = async (id) => {
    try {
      const response = await api.delete(`/users/${id}`);
      if (response.data.success) {
        setUsers(prev => prev.filter(u => u._id !== id));
        
        // If deleted user was active user, switch active user
        if (activeUser && activeUser._id === id) {
          const remainingUsers = users.filter(u => u._id !== id);
          changeActiveUser(remainingUsers.length > 0 ? remainingUsers[0] : null);
        }
        
        toast.success('User deleted successfully!');
        return true;
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.message || 'Failed to delete user');
      return false;
    }
  };

  const changeActiveUser = (user) => {
    setActiveUser(user);
    if (user) {
      localStorage.setItem('activeUserId', user._id);
      toast.info(`Switched Active Profile to: ${user.name}`);
    } else {
      localStorage.removeItem('activeUserId');
    }
  };

  // 2. TASK ACTIONS
  const fetchTasks = async (params = {}) => {
    setLoadingTasks(true);
    try {
      const response = await api.get('/tasks', { params });
      if (response.data.success) {
        const { tasks: fetchedTasks, totalTasks, totalPages, currentPage } = response.data.data;
        setTasks(fetchedTasks);
        setTotalTasksCount(totalTasks);
        setTotalPagesCount(totalPages);
        setCurrentTasksPage(currentPage);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoadingTasks(false);
    }
  };

  const createTask = async (taskData) => {
    try {
      // Append the active user as the updatedBy auditor
      const payload = {
        ...taskData,
        updatedBy: activeUser?._id
      };

      const response = await api.post('/tasks', payload);
      if (response.data.success) {
        const newTask = response.data.data;
        
        // Fetch new task user populates from local memory since server returns task with user ObjectId
        const matchedAssigned = users.find(u => u._id === newTask.assignedUser);
        const populatedTask = {
          ...newTask,
          assignedUser: matchedAssigned || { _id: newTask.assignedUser, name: 'Assigned User' }
        };

        setTasks(prev => [populatedTask, ...prev]);
        toast.success('Task created and added to Backlog!');
        return populatedTask;
      }
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error(error.response?.data?.message || 'Failed to create task');
      return null;
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      // Append the active user as the updatedBy auditor
      const payload = {
        ...taskData,
        updatedBy: activeUser?._id
      };

      const response = await api.put(`/tasks/${id}`, payload);
      if (response.data.success) {
        const updated = response.data.data;
        
        // Update local tasks array
        setTasks(prev => prev.map(t => (t._id === id ? updated : t)));
        toast.success('Task updated successfully!');
        return updated;
      }
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error(error.response?.data?.message || 'Failed to update task');
      return null;
    }
  };

  const updateTaskStatusSilent = async (id, newStatus) => {
    // Used specifically for quick drag and drop response to avoid heavy full updates
    try {
      if (!activeUser) {
        toast.warn('Please create and select an active profile in the navbar to log actions!');
        return null;
      }
      
      const payload = {
        status: newStatus,
        updatedBy: activeUser._id
      };

      const response = await api.put(`/tasks/${id}`, payload);
      if (response.data.success) {
        const updated = response.data.data;
        setTasks(prev => prev.map(t => (t._id === id ? updated : t)));
        toast.success(`Task moved to ${newStatus}`);
        return updated;
      }
    } catch (error) {
      console.error('Error updates task status:', error);
      toast.error(error.response?.data?.message || 'Failed to update task status');
      return null;
    }
  };

  const deleteTask = async (id) => {
    try {
      const response = await api.delete(`/tasks/${id}`);
      if (response.data.success) {
        setTasks(prev => prev.filter(t => t._id !== id));
        toast.success('Task and its audit history deleted!');
        return true;
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error(error.response?.data?.message || 'Failed to delete task');
      return false;
    }
  };

  // Initial load
  useEffect(() => {
    fetchUsers();
    // Default fetch tasks for first page
    fetchTasks({ page: 1, limit: 10 });
  }, []);

  return (
    <AppContext.Provider
      value={{
        users,
        tasks,
        activeUser,
        theme,
        loadingTasks,
        loadingUsers,
        totalTasksCount,
        totalPagesCount,
        currentTasksPage,
        toggleTheme,
        fetchUsers,
        createUser,
        updateUser,
        deleteUser,
        changeActiveUser,
        fetchTasks,
        createTask,
        updateTask,
        updateTaskStatusSilent,
        deleteTask
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
