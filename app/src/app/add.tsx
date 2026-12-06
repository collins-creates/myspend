import { router } from 'expo-router';
import React from 'react';
import TransactionForm from '@/components/TransactionForm';
import { useExpenses } from '@/store/ExpensesContext';

export default function AddScreen() {
  const { addExpense } = useExpenses();

  return (
    <TransactionForm
      submitLabel="Add Transaction"
      onSubmit={(values) => {
        addExpense(values);
        router.back();
      }}
    />
  );
}
