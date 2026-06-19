import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Edit, Trash, History, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TaskCard = ({ task, onEdit }) => {
  const { deleteTask } = useApp();
  const navigate = useNavigate();

  // Drag start handler
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task._id);
    e.dataTransfer.effectAllowed = 'move';
    // Add drag styling effect if needed
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
      deleteTask(task._id);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(task);
  };

  const handleHistory = (e) => {
    e.stopPropagation();
    navigate(`/history?taskId=${task._id}`);
  };

  // Color config for priority
  const priorityStyles = {
    Low: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250/20 dark:border-emerald-800/20',
    Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-250/20 dark:border-amber-800/20',
    High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border-rose-250/20 dark:border-rose-800/20'
  };

  // Color config for methodologies
  const methodologyStyles = {
    Agile: 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200 dark:border-blue-800/20',
    Kanban: 'bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 border-purple-200 dark:border-purple-800/20',
    Waterfall: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/20'
  };

  // Check if task is overdue
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';
  
  // Format due date
  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'No due date';

  // Get user initials
  const getUserInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow border border-slate-200/80 dark:border-slate-700/60 hover:shadow-md hover:border-brand-300 dark:hover:border-brand-500/50 transition duration-150 cursor-grab active:cursor-grabbing group"
    >
      <div className="flex items-start justify-between mb-2">
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priorityStyles[task.priority] || priorityStyles.Medium}`}>
          {task.priority}
        </span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${methodologyStyles[task.methodology] || methodologyStyles.Agile}`}>
          {task.methodology}
        </span>
      </div>

      <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
        {task.title}
      </h4>

      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Divider */}
      <div className="border-t border-slate-100 dark:border-slate-700/50 my-3"></div>

      <div className="flex items-center justify-between">
        {/* Assignee initials badge */}
        <div className="flex items-center space-x-1.5" title={`${task.assignedUser?.name || 'Unassigned'} (${task.assignedUser?.role || 'N/A'})`}>
          {task.assignedUser ? (
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded-full bg-brand-100 dark:bg-brand-950/40 text-brand-700 dark:text-brand-400 flex items-center justify-center text-[10px] font-bold border border-brand-200/50 dark:border-brand-800/40">
                {getUserInitials(task.assignedUser.name)}
              </div>
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-350 max-w-[80px] truncate">
                {task.assignedUser.name}
              </span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-slate-400">
              <User className="h-3.5 w-3.5" />
              <span className="text-[10px]">Unassigned</span>
            </div>
          )}
        </div>

        {/* Due Date Indicator */}
        <div className={`flex items-center space-x-1 text-[11px] font-semibold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-450 dark:text-slate-400'}`}>
          <Calendar className="h-3.5 w-3.5" />
          <span title={isOverdue ? 'Overdue!' : 'Due Date'}>{formattedDueDate}</span>
        </div>
      </div>

      {/* Card Actions overlaying or showing on hover */}
      <div className="flex items-center justify-end space-x-2 border-t border-slate-100 dark:border-slate-700/50 mt-3 pt-2 text-slate-455 dark:text-slate-400 opacity-80 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleEdit}
          className="p-1 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded transition"
          title="Edit Task"
        >
          <Edit className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={handleHistory}
          className="p-1 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded transition"
          title="Audit History"
        >
          <History className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={handleDelete}
          className="p-1 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700/40 rounded transition"
          title="Delete Task"
        >
          <Trash className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
