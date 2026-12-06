export type ExpenseType = 'expense' | 'income';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  type: ExpenseType;
  category: string;
  date: string; // ISO yyyy-mm-dd
}

export const CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Health',
  'Shopping',
  'Other',
];
