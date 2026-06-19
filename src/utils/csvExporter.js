export const exportTasksToCSV = (tasks) => {
  if (!tasks || tasks.length === 0) {
    return false;
  }

  // Define headers
  const headers = [
    'Task ID',
    'Title',
    'Description',
    'Priority',
    'Status',
    'Assigned User',
    'Assigned User Email',
    'Department',
    'Methodology',
    'Current Phase',
    'Due Date',
    'Created At'
  ];

  // Helper to escape values for CSV safety
  const escapeValue = (val) => {
    if (val === null || val === undefined) return '';
    let stringVal = String(val);
    // Replace double quotes with escaped double quotes
    stringVal = stringVal.replace(/"/g, '""');
    // If the value contains commas, double quotes, or new lines, wrap it in double quotes
    if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
      return `"${stringVal}"`;
    }
    return stringVal;
  };

  // Convert task records to CSV lines
  const rows = tasks.map(task => {
    return [
      task._id,
      task.title,
      task.description || '',
      task.priority,
      task.status,
      task.assignedUser?.name || 'Unassigned',
      task.assignedUser?.email || 'N/A',
      task.assignedUser?.department || 'N/A',
      task.methodology,
      task.currentPhase,
      task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '',
      task.createdAt ? new Date(task.createdAt).toLocaleDateString() : ''
    ].map(escapeValue);
  });

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // Create Blob and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `SDLC_Tasks_Export_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  return true;
};
