import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CATEGORIES, type ExpenseType } from '@/types';

export interface TransactionFormValues {
  description: string;
  amount: number;
  type: ExpenseType;
  category: string;
  date: string; // ISO yyyy-mm-dd
}

interface Props {
  initial?: Partial<TransactionFormValues>;
  submitLabel: string;
  onSubmit: (values: TransactionFormValues) => void;
}

const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;

const parseISODate = (s: string) => new Date(`${s}T00:00:00`);

export default function TransactionForm({ initial, submitLabel, onSubmit }: Props) {
  const [description, setDescription] = useState(initial?.description ?? '');
  const [amount, setAmount] = useState(
    initial?.amount != null ? String(initial.amount) : ''
  );
  const [type, setType] = useState<ExpenseType>(initial?.type ?? 'expense');
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [date, setDate] = useState(() =>
    initial?.date ? parseISODate(initial.date) : new Date()
  );
  const [showPicker, setShowPicker] = useState(false);

  const submit = () => {
    const value = parseFloat(amount);
    if (!description.trim()) {
      Alert.alert('Missing description', 'Please enter what this transaction is for.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid amount', 'Please enter an amount greater than zero.');
      return;
    }
    onSubmit({
      description: description.trim(),
      amount: Math.round(value * 100) / 100,
      type,
      category,
      date: toISODate(date),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Groceries"
          value={description}
          onChangeText={setDescription}
          autoFocus={!initial}
        />

        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Type</Text>
        <View style={styles.segment}>
          {(['expense', 'income'] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[styles.segmentBtn, type === t && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, type === t && styles.segmentTextActive]}>
                {t === 'expense' ? 'Expense' : 'Income'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Date</Text>
        <Pressable style={styles.input} onPress={() => setShowPicker(true)}>
          <Text style={styles.dateText}>
            {date.toLocaleDateString(undefined, { dateStyle: 'long' })}
          </Text>
        </Pressable>
        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(_, selected) => {
              setShowPicker(Platform.OS === 'ios');
              if (selected) setDate(selected);
            }}
          />
        )}

        <Pressable style={styles.submit} onPress={submit}>
          <Text style={styles.submitText}>{submitLabel}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 16 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  dateText: { fontSize: 16, color: '#111827' },
  segment: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  segmentText: { fontSize: 15, color: '#374151', fontWeight: '600' },
  segmentTextActive: { color: '#fff' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  submit: {
    marginTop: 28,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
