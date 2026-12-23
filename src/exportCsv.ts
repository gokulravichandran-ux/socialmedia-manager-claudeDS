import { toast } from '@gokulravichandran-ux/claude-ds';

type Rows = (string | number)[][];

/** Downloads rows as a CSV file and confirms it. */
export function exportCsv(fileName: string, rows: Rows, done: string) {
  if (import.meta.env.VITE_PREVIEW) {
    toast({ title: 'Export is off in this preview', description: 'It downloads a CSV in the real app.' });
    return;
  }
  const text = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  toast({ status: 'success', title: done });
}
