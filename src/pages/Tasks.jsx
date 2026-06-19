import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import TaskCard from '../components/TaskCard';
import LoadingSpinner from '../components/LoadingSpinner';
import CSVExportBtn from '../components/CSVExportBtn';
import { Plus, Kanban as BoardIcon, List, Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, X, AlertTriangle } from 'lucide-react';

const Tasks = () => {
  const {
    tasks,
    users,
    activeUser,
    createTask,
    updateTask,
    updateTaskStatusSilent,
    fetchTasks,
    loadingTasks,
    totalTasksCount,
    totalPagesCount,
    currentTasksPage
  } = useApp();

  // View Mode: 'kanban' or 'list'
  const [viewMode, setViewMode] = useState('kanban');

  // Search and Filters
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('');
  const [methodology, setMethodology] = useState('');
  const [status, setStatus] = useState(''); // Used mostly for List view
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Debounced search query
  const debouncedSearch = useDebounce(search, 400);

  // Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Form State for creating/editing task
  const [formFields, setFormFields] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Backlog',
    methodology: 'Agile',
    assignedUser: '',
    dueDate: ''
  });

  const [formErrors, setFormErrors] = useState({});

  // Sync parameters with API call
  useEffect(() => {
    const params = {
      search: debouncedSearch,
      priority,
      methodology,
      page,
      limit: viewMode === 'list' ? 10 : 'all' // In kanban, we fetch all tasks to render columns properly
    };

    if (viewMode === 'list') {
      if (status) params.status = status;
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;
    }

    fetchTasks(params);
  }, [debouncedSearch, priority, methodology, status, sortBy, sortOrder, page, viewMode]);

  // Handle pagination on filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, priority, methodology, status, viewMode]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setFormFields({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Backlog',
      methodology: 'Agile',
      assignedUser: users[0]?._id || '',
      dueDate: new Date().toISOString().split('T')[0]
    });
    setFormErrors({});
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setFormFields({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      methodology: task.methodology,
      assignedUser: task.assignedUser?._id || task.assignedUser || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
    setFormErrors({});
    setIsTaskModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormFields(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formFields.title.trim()) errors.title = 'Title is required';
    if (!formFields.assignedUser) errors.assignedUser = 'Please assign a team member';
    if (!formFields.dueDate) errors.dueDate = 'Due date is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!activeUser) {
      alert('Please configure or select an active user profile in the top navbar first.');
      return;
    }

    let success;
    if (editingTask) {
      success = await updateTask(editingTask._id, formFields);
    } else {
      success = await createTask(formFields);
    }

    if (success) {
      setIsTaskModalOpen(false);
    }
  };

  // Drag and Drop implementation
  const KANBAN_COLUMNS = ['Backlog', 'Analysis', 'Design', 'Development', 'Testing', 'Deployment', 'Completed'];

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('task-drag-over');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('task-drag-over');
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    e.currentTarget.classList.remove('task-drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    // Call state action to update task status in DB & trigger history log
    await updateTaskStatusSilent(taskId, targetStatus);
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown className="h-3 w-3 ml-1 text-slate-400" />;
    return sortOrder === 'asc'
      ? <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-xs">▲</span>
      : <span className="text-brand-600 dark:text-brand-400 font-bold ml-1 text-xs">▼</span>;
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Status-specific columns indicators
  const columnStyles = {
    Backlog: 'border-t-slate-500',
    Analysis: 'border-t-sky-500',
    Design: 'border-t-violet-500',
    Development: 'border-t-blue-500',
    Testing: 'border-t-amber-500',
    Deployment: 'border-t-pink-500',
    Completed: 'border-t-emerald-500'
  };

  // Get active filters object to pass to CSV export button
  const currentFilters = {
    search: debouncedSearch,
    priority,
    methodology,
    ...(viewMode === 'list' && { status })
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Warning if No Users exist */}
      {users.length === 0 && (
        <div className="p-4 bg-amber-55 text-amber-900 rounded-xl border border-amber-250 flex items-center space-x-3">
          <AlertTriangle className="h-6 w-6 text-amber-750 flex-shrink-0" />
          <p className="text-sm font-semibold">
            <b>Setup Required:</b> There are no users registered in the database. Please navigate to the <a href="/users" className="underline hover:text-amber-950 font-bold">Users Management Page</a> to register team profiles before creating tasks.
          </p>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Task Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track structural workflows, change SDLC status by dragging, or list all logs.</p>
        </div>
        
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* View Toggles */}
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center border border-slate-200 dark:border-slate-700/60 shadow-inner">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg flex items-center space-x-1.5 text-xs font-semibold transition ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-750 text-brand-650 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250'
              }`}
            >
              <BoardIcon className="h-4 w-4" />
              <span className="hidden md:inline">Kanban Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg flex items-center space-x-1.5 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-750 text-brand-650 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250'
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden md:inline">Grid List</span>
            </button>
          </div>

          {/* Create Task Button */}
          <button
            onClick={handleOpenCreateModal}
            disabled={users.length === 0}
            className="flex-grow sm:flex-grow-0 inline-flex items-center justify-center px-4 py-2.5 text-sm font-bold text-white bg-brand-650 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-xl shadow-md transition duration-150 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Create Task
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Section */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-grow">
          {/* Search */}
          <div className="relative w-full md:w-60">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-450 dark:text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, desc..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Priority filter */}
          <div className="relative">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-slate-350 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Methodology filter */}
          <div className="relative">
            <select
              value={methodology}
              onChange={(e) => setMethodology(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-955 dark:text-slate-350 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
            >
              <option value="">All Methodologies</option>
              <option value="Agile">Agile</option>
              <option value="Kanban">Kanban</option>
              <option value="Waterfall">Waterfall</option>
            </select>
          </div>

          {/* Status filter (List mode only) */}
          {viewMode === 'list' && (
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-955 dark:text-slate-355 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              >
                <option value="">All Statuses</option>
                {KANBAN_COLUMNS.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* CSV Export Button */}
        <div className="flex-shrink-0">
          <CSVExportBtn filters={currentFilters} />
        </div>
      </div>

      {/* Main Content: Kanban vs List */}
      {loadingTasks && tasks.length === 0 ? (
        <LoadingSpinner />
      ) : (
        <>
          {viewMode === 'kanban' ? (
            /* KANBAN BOARD VIEW */
            <div className="flex space-x-4 overflow-x-auto pb-6 select-none">
              {KANBAN_COLUMNS.map(column => {
                // Filter tasks by column
                const columnTasks = tasks.filter(t => t.status === column);

                return (
                  <div
                    key={column}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, column)}
                    className="flex-shrink-0 w-80 bg-slate-100/75 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 min-h-[500px] flex flex-col space-y-4 transition duration-150"
                  >
                    {/* Column Header */}
                    <div className={`border-t-4 ${columnStyles[column]} pt-2 flex justify-between items-center px-1`}>
                      <h3 className="text-xs font-extrabold text-slate-850 dark:text-slate-300 uppercase tracking-wider">
                        {column}
                      </h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {columnTasks.length}
                      </span>
                    </div>

                    {/* Task Cards list */}
                    <div className="flex-grow space-y-3 overflow-y-auto max-h-[600px] pr-1">
                      {columnTasks.length === 0 ? (
                        <div className="h-32 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-850 flex items-center justify-center text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                          Drop tasks here
                        </div>
                      ) : (
                        columnTasks.map(task => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={handleOpenEditModal}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* GRID LIST VIEW */
            <div className="space-y-4">
              {tasks.length === 0 ? (
                <div className="p-12 text-center bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No tasks found</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Try resetting your priority or methodology filters.</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-750 text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                          <th onClick={() => toggleSort('title')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                            <div className="flex items-center">Title {getSortIcon('title')}</div>
                          </th>
                          <th onClick={() => toggleSort('priority')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                            <div className="flex items-center">Priority {getSortIcon('priority')}</div>
                          </th>
                          <th onClick={() => toggleSort('status')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                            <div className="flex items-center">Status {getSortIcon('status')}</div>
                          </th>
                          <th className="px-6 py-4">Assigned To</th>
                          <th className="px-6 py-4">Methodology</th>
                          <th onClick={() => toggleSort('dueDate')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                            <div className="flex items-center">Due Date {getSortIcon('dueDate')}</div>
                          </th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-750 text-sm">
                        {tasks.map(task => (
                          <tr key={task._id} className="hover:bg-slate-55/50 dark:hover:bg-slate-750/30 transition">
                            <td className="px-6 py-4 font-bold text-slate-900 dark:text-white max-w-[200px] truncate">
                              {task.title}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                task.priority === 'High' ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border-red-250/20' :
                                task.priority === 'Medium' ? 'bg-amber-50 text-amber-700 dark:bg-amber-955/20 dark:text-amber-400 border-amber-250/20' :
                                'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border-green-250/20'
                              }`}>
                                {task.priority}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                              {task.status}
                            </td>
                            <td className="px-6 py-4 text-slate-650 dark:text-slate-350">
                              {task.assignedUser?.name || 'Unassigned'}
                            </td>
                            <td className="px-6 py-4 text-slate-650 dark:text-slate-350 font-medium">
                              {task.methodology}
                            </td>
                            <td className="px-6 py-4 text-slate-650 dark:text-slate-350 font-semibold">
                              {new Date(task.dueDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
                              <button
                                onClick={() => handleOpenEditModal(task)}
                                className="inline-flex items-center text-xs font-bold text-brand-650 dark:text-brand-405 hover:underline"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* List View Pagination */}
                  <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-750 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Showing page <b>{currentTasksPage}</b> of <b>{totalPagesCount}</b> &bull; Total <b>{totalTasksCount}</b> tasks
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setPage(p => Math.max(p - 1, 1))}
                        disabled={currentTasksPage === 1}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setPage(p => Math.min(p + 1, totalPagesCount))}
                        disabled={currentTasksPage === totalPagesCount}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Task Creation & Editing Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700/60 overflow-hidden transform transition-all duration-300">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800/80">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                {editingTask ? 'Edit Task Settings' : 'Create New SDLC Task'}
              </h3>
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-1.5">
                  Task Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formFields.title}
                  onChange={handleFormChange}
                  placeholder="e.g. Implement API Key middleware"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150 ${
                    formErrors.title ? 'border-red-500 focus:border-red-500' : 'border-slate-200 dark:border-slate-700/80'
                  }`}
                />
                {formErrors.title && <p className="mt-1 text-xs text-red-500 font-semibold">{formErrors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formFields.description}
                  onChange={handleFormChange}
                  placeholder="Summarize objectives, criteria..."
                  rows="3"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                    Priority Level
                  </label>
                  <select
                    name="priority"
                    value={formFields.priority}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                    Methodology
                  </label>
                  <select
                    name="methodology"
                    value={formFields.methodology}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150"
                  >
                    <option value="Agile">Agile</option>
                    <option value="Kanban">Kanban</option>
                    <option value="Waterfall">Waterfall</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                    Assignee Profile *
                  </label>
                  <select
                    name="assignedUser"
                    value={formFields.assignedUser}
                    onChange={handleFormChange}
                    className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150 ${
                      formErrors.assignedUser ? 'border-red-500' : 'border-slate-200 dark:border-slate-700/80'
                    }`}
                  >
                    <option value="" disabled>-- Choose User --</option>
                    {users.map(u => (
                      <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                  {formErrors.assignedUser && <p className="mt-1 text-xs text-red-500 font-semibold">{formErrors.assignedUser}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formFields.dueDate}
                    onChange={handleFormChange}
                    className={`w-full px-3 py-2 text-sm rounded-lg border bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition duration-150 ${
                      formErrors.dueDate ? 'border-red-500 focus:border-red-500' : 'border-slate-200 dark:border-slate-700/80'
                    }`}
                  />
                  {formErrors.dueDate && <p className="mt-1 text-xs text-red-500 font-semibold">{formErrors.dueDate}</p>}
                </div>
              </div>

              {/* Status input only visible when editing */}
              {editingTask && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-355 mb-1.5">
                    SDLC Status (Phase)
                  </label>
                  <select
                    name="status"
                    value={formFields.status}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                  >
                    {KANBAN_COLUMNS.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-700/50 mt-6">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-brand-650 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600 rounded-lg shadow-md transition"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
