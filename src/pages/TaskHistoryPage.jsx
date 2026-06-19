import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Clock, ArrowRight, User, Calendar, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';

const TaskHistoryPage = () => {
  const { tasks } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Selected task state
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Get taskId from query parameters if present
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const qTaskId = queryParams.get('taskId');
    if (qTaskId) {
      setSelectedTaskId(qTaskId);
    } else if (tasks.length > 0 && !selectedTaskId) {
      // Default to first task if none selected in query
      setSelectedTaskId(tasks[0]._id);
    }
  }, [location, tasks]);

  // Fetch history when selected task changes
  const fetchHistory = async (taskId) => {
    if (!taskId) return;
    setLoadingHistory(true);
    try {
      const response = await api.get(`/history/${taskId}`);
      if (response.data.success) {
        setHistoryList(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching task history:', error);
      toast.error('Failed to load audit history for this task.');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (selectedTaskId) {
      fetchHistory(selectedTaskId);
      // Sync URL query param
      navigate(`/history?taskId=${selectedTaskId}`, { replace: true });
    }
  }, [selectedTaskId]);

  const handleTaskChange = (e) => {
    setSelectedTaskId(e.target.value);
  };

  const getActionBadgeColor = (action) => {
    switch (action) {
      case 'CREATED':
        return 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-400 border border-green-200/30';
      case 'STATUS_UPDATED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200/30';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400 border border-slate-700/30';
    }
  };

  // Find currently selected task object
  const activeTaskObj = tasks.find(t => t._id === selectedTaskId);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Audit Timeline Logs</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">View chronological histories and status transition trails of tasks.</p>
        </div>
        
        {/* Task Selection Dropdown */}
        <div className="flex items-center space-x-2 w-full sm:w-auto bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Selected Task:</span>
          <select
            value={selectedTaskId}
            onChange={handleTaskChange}
            className="bg-transparent border-none text-xs font-bold text-slate-800 dark:text-white focus:ring-0 cursor-pointer w-full sm:w-48 truncate"
          >
            {tasks.length === 0 ? (
              <option value="">No tasks created</option>
            ) : (
              tasks.map(task => (
                <option key={task._id} value={task._id}>
                  {task.title}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Task Summary Details */}
      {activeTaskObj && (
        <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm space-y-3">
          <div className="flex justify-between items-start">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeTaskObj.title}</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-650 dark:bg-brand-950/20 dark:text-brand-450 border border-brand-200/20">
              {activeTaskObj.methodology} Method
            </span>
          </div>
          {activeTaskObj.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">{activeTaskObj.description}</p>
          )}
          <div className="border-t border-slate-100 dark:border-slate-700/50 pt-3 flex flex-wrap gap-y-2 gap-x-6 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center"><User className="h-3.5 w-3.5 mr-1" /> Assignee: <b className="ml-1 text-slate-700 dark:text-slate-300">{activeTaskObj.assignedUser?.name || 'Unassigned'}</b></span>
            <span className="flex items-center"><Calendar className="h-3.5 w-3.5 mr-1" /> Due Date: <b className="ml-1 text-slate-700 dark:text-slate-300">{new Date(activeTaskObj.dueDate).toLocaleDateString()}</b></span>
            <span className="flex items-center"><MessageSquare className="h-3.5 w-3.5 mr-1" /> Current Phase: <b className="ml-1 text-brand-600 dark:text-brand-400 uppercase">{activeTaskObj.status}</b></span>
          </div>
        </div>
      )}

      {/* Timeline Layout */}
      {selectedTaskId === '' ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl">
          <Clock className="h-12 w-12 mx-auto text-slate-350 dark:text-slate-555 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No tasks selected</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Please create tasks to view historical audit logs.</p>
        </div>
      ) : loadingHistory ? (
        <LoadingSpinner />
      ) : historyList.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl">
          <AlertCircle className="h-12 w-12 mx-auto text-slate-350 dark:text-slate-555 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No audit logs found</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">There are no documented edits or transitions for this task.</p>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 border-l border-slate-200 dark:border-slate-800 space-y-8 py-2">
          {historyList.map((log, index) => {
            const isCreated = log.action === 'CREATED';
            
            return (
              <div key={log._id} className="relative group">
                {/* Timeline node dot */}
                <span className={`absolute -left-10 sm:-left-12 top-1.5 h-7 w-7 rounded-full flex items-center justify-center border-4 border-slate-50 dark:border-slate-900 shadow-sm ${
                  isCreated ? 'bg-emerald-500 text-white' : 'bg-brand-500 text-white'
                }`}>
                  {isCreated ? (
                    <span className="text-[9px] font-bold">★</span>
                  ) : (
                    <RefreshCw className="h-2.5 w-2.5 animate-spin-hover" />
                  )}
                </span>

                {/* Audit Item Card */}
                <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 hover:shadow-md transition duration-150 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getActionBadgeColor(log.action)}`}>
                        {log.action}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
                        {new Date(log.timestamp).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Transition statement */}
                  <div className="text-sm font-bold text-slate-850 dark:text-slate-100 flex items-center flex-wrap">
                    {isCreated ? (
                      <span className="text-slate-800 dark:text-slate-200">
                        Task created and assigned initial status: <b className="text-emerald-600 dark:text-emerald-400 uppercase">{log.newStatus}</b>
                      </span>
                    ) : (
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="text-slate-500 line-through mr-1 uppercase">{log.previousStatus}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-brand-600 dark:text-brand-400 uppercase">{log.newStatus}</span>
                      </div>
                    )}
                  </div>

                  {/* Auditor Details */}
                  <div className="border-t border-slate-100 dark:border-slate-700/50 pt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-450">
                    <span className="flex items-center">
                      <User className="h-3.5 w-3.5 mr-1" />
                      Updated By:
                      <b className="ml-1 text-slate-700 dark:text-slate-350">
                        {log.updatedBy?.name || 'Unknown User'}
                      </b>
                      <span className="hidden sm:inline ml-1">
                        ({log.updatedBy?.role || 'N/A'}, {log.updatedBy?.department || 'N/A'})
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TaskHistoryPage;
