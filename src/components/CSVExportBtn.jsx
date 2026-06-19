import React, { useState } from 'react';
import { Download } from 'lucide-react';
import api from '../services/api';
import { exportTasksToCSV } from '../utils/csvExporter';
import { toast } from 'react-toastify';

const CSVExportBtn = ({ filters = {} }) => {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Request all records matching the filters without pagination limits
      const response = await api.get('/tasks', {
        params: {
          ...filters,
          limit: 'all'
        }
      });

      if (response.data.success) {
        const allTasks = response.data.data.tasks;
        if (allTasks.length === 0) {
          toast.warn('No tasks found matching the current filters to export.');
        } else {
          const success = exportTasksToCSV(allTasks);
          if (success) {
            toast.success(`Successfully exported ${allTasks.length} tasks to CSV!`);
          } else {
            toast.error('Failed to generate CSV export file.');
          }
        }
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Failed to export tasks. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 dark:bg-green-700 hover:bg-green-700 dark:hover:bg-green-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 disabled:opacity-50"
    >
      <Download className={`h-4 w-4 mr-2 ${exporting ? 'animate-bounce' : ''}`} />
      {exporting ? 'Exporting...' : 'Export CSV'}
    </button>
  );
};

export default CSVExportBtn;
