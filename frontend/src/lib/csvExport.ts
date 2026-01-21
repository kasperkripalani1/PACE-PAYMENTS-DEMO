/**
 * CSV Export Utilities
 * Helper functions for generating and downloading CSV files
 */

/**
 * Generate CSV content from headers and rows
 */
export const generateCSV = (headers: string[], rows: (string | number)[][]): string => {
  const escapeCsvValue = (value: string | number): string => {
    const stringValue = String(value);
    // Escape quotes and wrap in quotes if contains comma, quote, or newline
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const csvHeaders = headers.map(escapeCsvValue).join(',');
  const csvRows = rows.map(row => row.map(escapeCsvValue).join(',')).join('\n');

  return `${csvHeaders}\n${csvRows}`;
};

/**
 * Download CSV content as a file
 */
export const downloadCSV = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();

  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Generate filename with current date
 */
export const generateFilenameWithDate = (prefix: string): string => {
  const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return `${prefix}_${date}.csv`;
};
