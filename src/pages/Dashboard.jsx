import React from 'react';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Briefcase, CheckCircle, Clock, AlertCircle, FileSpreadsheet, User } from 'lucide-react';

const Dashboard = () => {
  const { tasks, activeUser, loadingTasks } = useApp();

  // If loading and no tasks, show spinner
  if (loadingTasks && tasks.length === 0) {
    return <LoadingSpinner />;
  }

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'Development').length;
  const pendingTasks = totalTasks - completedTasks - inProgressTasks;

  // Filter tasks assigned to active user
  const myAssignedTasks = activeUser
    ? tasks.filter(t => t.assignedUser && t.assignedUser._id === activeUser._id)
    : [];

  // Recharts Data preparation: 1. Tasks by Status
  const statusCounts = {
    Backlog: 0,
    Analysis: 0,
    Design: 0,
    Development: 0,
    Testing: 0,
    Deployment: 0,
    Completed: 0
  };

  tasks.forEach(t => {
    if (statusCounts[t.status] !== undefined) {
      statusCounts[t.status]++;
    }
  });

  const statusChartData = Object.keys(statusCounts).map(status => ({
    name: status,
    value: statusCounts[status]
  }));

  // Recharts Data preparation: 2. Tasks by Priority
  const priorityCounts = {
    Low: 0,
    Medium: 0,
    High: 0
  };

  tasks.forEach(t => {
    if (priorityCounts[t.priority] !== undefined) {
      priorityCounts[t.priority]++;
    }
  });

  const priorityChartData = Object.keys(priorityCounts).map(priority => ({
    name: priority,
    value: priorityCounts[priority]
  }));

  // Chart Styling config
  const STATUS_COLORS = {
    Backlog: '#64748B',      // slate
    Analysis: '#0EA5E9',     // sky
    Design: '#8B5CF6',       // violet
    Development: '#3B82F6',  // blue
    Testing: '#F59E0B',      // amber
    Deployment: '#EC4899',   // pink
    Completed: '#10B981'     // emerald
  };

  const PRIORITY_COLORS = {
    Low: '#10B981',    // green
    Medium: '#F59E0B', // amber
    High: '#EF4444'    // red
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'High': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-250/25';
      case 'Medium': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-250/25';
      default: return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-250/25';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'Development': return 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400';
      case 'Testing': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-450';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Project Analytics Dashboard</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">High-level metrics, delivery status counts, and workload charts.</p>
        </div>
        {activeUser && (
          <div className="flex items-center space-x-2 bg-brand-50 dark:bg-brand-950/15 border border-brand-100 dark:border-brand-900/30 px-4 py-2 rounded-xl">
            <User className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
              Viewing Workload for: {activeUser.name}
            </span>
          </div>
        )}
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Tasks Card */}
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-4 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-700/40 text-slate-600 dark:text-slate-400 flex items-center justify-center">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Tasks</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalTasks}</h3>
          </div>
        </div>

        {/* Completed Tasks Card */}
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-4 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 flex items-center justify-center">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Completed</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{completedTasks}</h3>
          </div>
        </div>

        {/* In Progress Tasks Card */}
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-4 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-405 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">In Development</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{inProgressTasks}</h3>
          </div>
        </div>

        {/* Pending Tasks Card */}
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center space-x-4 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-450 flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pending Phases</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{pendingTasks}</h3>
          </div>
        </div>
      </div>

      {/* Recharts Data Visualizations */}
      {totalTasks === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 rounded-3xl">
          <FileSpreadsheet className="h-12 w-12 mx-auto text-slate-350 dark:text-slate-550 mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No chart data available</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Please create tasks in the Tasks Management page to populate analytics.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tasks by SDLC Phase (Bar Chart) */}
          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Tasks by SDLC Phase</h3>
            <div className="h-80 w-full text-slate-800 dark:text-slate-200">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" fontSize={11} stroke="#94A3B8" />
                  <YAxis fontSize={11} allowDecimals={false} stroke="#94A3B8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      color: '#0F172A'
                    }}
                  />
                  <Bar dataKey="value" name="Task Count" radius={[4, 4, 0, 0]}>
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#3B66FF'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tasks by Priority (Pie Chart) */}
          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Tasks by Priority Distribution</h3>
            <div className="h-80 w-full flex flex-col sm:flex-row items-center justify-center">
              <div className="h-60 w-60 sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {priorityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name] || '#3B66FF'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="sm:w-1/2 mt-4 sm:mt-0 flex flex-col space-y-2">
                {priorityChartData.map((entry, index) => {
                  const pct = totalTasks > 0 ? ((entry.value / totalTasks) * 100).toFixed(0) : 0;
                  return (
                    <div key={entry.name} className="flex items-center space-x-3 text-sm">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: PRIORITY_COLORS[entry.name] }}></div>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 w-16">{entry.name}:</span>
                      <span className="text-slate-900 dark:text-white font-bold">{entry.value}</span>
                      <span className="text-xs text-slate-400">({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* "My Assigned Tasks" Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          My Assigned Tasks ({myAssignedTasks.length})
        </h3>

        {!activeUser ? (
          <div className="p-8 text-center bg-slate-100 dark:bg-slate-800/40 border border-slate-200/30 dark:border-slate-800 rounded-2xl">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-450">
              No active profile selected. Create or select a user profile in the top navbar to filter your assigned task workload.
            </p>
          </div>
        ) : myAssignedTasks.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-800 border border-slate-250/20 dark:border-slate-700/60 rounded-2xl">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              You currently do not have any tasks assigned to your profile. Go to <b>Tasks (Kanban)</b> to assign or create a task for yourself.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {myAssignedTasks.map(task => (
              <div
                key={task._id}
                className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 shadow-sm hover:shadow-md transition duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadgeClass(task.priority)}`}>
                      {task.priority} Priority
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${getStatusBadgeClass(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">{task.title}</h4>
                  {task.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  )}
                </div>
                <div className="border-t border-slate-100 dark:border-slate-700/50 pt-3 flex justify-between items-center text-[11px] font-medium text-slate-450 dark:text-slate-400">
                  <span>Methodology: <b>{task.methodology}</b></span>
                  <span>Due: <b>{new Date(task.dueDate).toLocaleDateString()}</b></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
