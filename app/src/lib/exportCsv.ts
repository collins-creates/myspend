import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { Expense } from '@/types';

export async function exportExpensesCsv(expenses: Expense[]) {
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [...expenses]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) =>
      [e.date, escape(e.description), e.category, e.type, e.amount.toFixed(2)].join(',')
    );
  const csv = ['Date,Description,Category,Type,Amount', ...rows].join('\n');

  const fileName = `myspend-export-${new Date().toISOString().slice(0, 10)}.csv`;
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  await file.write(csv);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export expenses',
    });
  }
}
