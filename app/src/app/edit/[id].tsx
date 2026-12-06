import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import TransactionForm from '@/components/TransactionForm';
import { useExpenses } from '@/store/ExpensesContext';

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { expenses, updateExpense } = useExpenses();
  const expense = expenses.find((e) => e.id === id);

  if (!expense) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Transaction not found.</Text>
      </View>
    );
  }

  return (
    <TransactionForm
      key={expense.id}
      initial={{
        description: expense.description,
        amount: expense.amount,
        type: expense.type,
        category: expense.category,
        date: expense.date,
      }}
      submitLabel="Save Changes"
      onSubmit={(values) => {
        updateExpense(expense.id, values);
        router.back();
      }}
    />
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingText: { color: '#6b7280', fontSize: 16 },
});
