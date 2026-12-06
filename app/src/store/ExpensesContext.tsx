import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Expense } from '@/types';

const STORAGE_KEY = 'myspend.expenses.v1';

interface ExpensesContextValue {
  expenses: Expense[];
  loaded: boolean;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, updates: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  totals: { income: number; expense: number; balance: number };
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

export function ExpensesProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setExpenses(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)).catch(() => {});
  }, [expenses, loaded]);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setExpenses((prev) => [
      { ...expense, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
      ...prev,
    ]);
  }, []);

  const updateExpense = useCallback((id: string, updates: Omit<Expense, 'id'>) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of expenses) {
      if (e.type === 'income') income += e.amount;
      else expense += e.amount;
    }
    return { income, expense, balance: income - expense };
  }, [expenses]);

  const value = useMemo(
    () => ({ expenses, loaded, addExpense, updateExpense, deleteExpense, totals }),
    [expenses, loaded, addExpense, updateExpense, deleteExpense, totals]
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpensesProvider');
  return ctx;
}
