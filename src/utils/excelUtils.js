/**
 * excelUtils.js — SheetJS export and import logic
 */
import * as XLSX from 'xlsx';

const HEADERS = ['Task Name', 'Date', 'Start Time', 'End Time', 'Effort (hrs)', 'Category', 'Status', 'Notes'];

/**
 * Export tasks to an .xlsx file
 * @param {Array} tasks - Array of task objects
 * @param {string} filename - Output filename
 */
export function exportTasksToExcel(tasks, filename) {
  const data = tasks.map(t => ([
    t.taskName,
    t.date,
    t.startTime,
    t.endTime,
    Number(Number(t.effortHours).toFixed(2)),
    t.category,
    t.status,
    t.notes || '',
  ]));

  const ws = XLSX.utils.aoa_to_sheet([HEADERS, ...data]);

  /* Auto-width columns based on content */
  const colWidths = HEADERS.map((h, i) => {
    const maxLen = Math.max(
      h.length,
      ...data.map(row => String(row[i] ?? '').length)
    );
    return { wch: Math.min(maxLen + 4, 50) };
  });
  ws['!cols'] = colWidths;

  /* Freeze top row */
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  if (!ws['!views']) ws['!views'] = [{}];
  ws['!views'][0].state = 'frozen';
  ws['!views'][0].ySplit = 1;

  /* Bold header row */
  HEADERS.forEach((_, i) => {
    const cell = ws[XLSX.utils.encode_cell({ r: 0, c: i })];
    if (cell) {
      cell.s = { font: { bold: true } };
    }
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Tasks');
  XLSX.writeFile(wb, filename);
}

/**
 * Import tasks from an .xlsx file
 * @param {File} file - File object from input
 * @returns {Promise<{tasks: Array, skipped: number}>}
 */
export function importTasksFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (rows.length < 2) {
          resolve({ tasks: [], skipped: 0 });
          return;
        }

        /* Find header row and map columns */
        const headerRow = rows[0].map(h => String(h).trim().toLowerCase());
        const colMap = {};
        const expectedCols = {
          'task name': 'taskName',
          'date': 'date',
          'start time': 'startTime',
          'end time': 'endTime',
          'effort (hrs)': 'effortHours',
          'category': 'category',
          'status': 'status',
          'notes': 'notes',
        };

        headerRow.forEach((h, i) => {
          if (expectedCols[h]) colMap[expectedCols[h]] = i;
        });

        const tasks = [];
        let skipped = 0;

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) { skipped++; continue; }

          const taskName = colMap.taskName !== undefined ? String(row[colMap.taskName] || '').trim() : '';
          if (!taskName) { skipped++; continue; }

          const validCategories = ['Work', 'Personal', 'Learning', 'Meeting', 'Other'];
          const validStatuses = ['Todo', 'In Progress', 'Done'];

          let category = colMap.category !== undefined ? String(row[colMap.category] || '') : 'Other';
          if (!validCategories.includes(category)) category = 'Other';

          let status = colMap.status !== undefined ? String(row[colMap.status] || '') : 'Todo';
          if (!validStatuses.includes(status)) status = 'Todo';

          let dateVal = colMap.date !== undefined ? row[colMap.date] : '';
          if (typeof dateVal === 'number') {
            const d = XLSX.SSF.parse_date_code(dateVal);
            dateVal = `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
          }
          dateVal = String(dateVal || '').trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
            dateVal = new Date().toISOString().split('T')[0];
          }

          const task = {
            id: crypto.randomUUID(),
            taskName,
            date: dateVal,
            startTime: colMap.startTime !== undefined ? String(row[colMap.startTime] || '09:00') : '09:00',
            endTime: colMap.endTime !== undefined ? String(row[colMap.endTime] || '10:00') : '10:00',
            effortHours: colMap.effortHours !== undefined ? Number(row[colMap.effortHours]) || 1 : 1,
            category,
            status,
            notes: colMap.notes !== undefined ? String(row[colMap.notes] || '') : '',
            createdAt: new Date().toISOString(),
          };

          tasks.push(task);
        }

        resolve({ tasks, skipped });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}
