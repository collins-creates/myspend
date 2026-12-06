import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { exportExpensesCsv } from '@/lib/exportCsv';
import { useExpenses } from '@/store/ExpensesContext';
import type { Expense } from '@/types';

const money = (n: number) =>
  `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const FILTERS = ['all', 'expense', 'income'] as const;

export default function TransactionsScreen() {
  const { expenses, loaded, deleteExpense, totals } = useExpenses();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => filter === 'all' || e.type === filter)
      .filter((e) => !q || e.description.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, search, filter]);

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <SummaryCard label="Income" value={money(totals.income)} color="#059669" />
        <SummaryCard label="Expenses" value={money(totals.expense)} color="#dc2626" />
        <SummaryCard label="Balance" value={money(totals.balance)} color="#2563eb" />
      </View>

      <MonthlyChart expenses={expenses} />

      <TextInput
        style={styles.search}
        placeholder="Search transactions..."
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />

      <View style={styles.toolbarRow}>
        <View style={styles.filters}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.chip, filter === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                {f === 'all' ? 'All' : f === 'expense' ? 'Expenses' : 'Income'}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          style={styles.exportBtn}
          onPress={() => exportExpensesCsv(expenses).catch(() => {})}
        >
          <Ionicons name="download-outline" size={16} color="#2563eb" />
          <Text style={styles.exportText}>CSV</Text>
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={filtered.length === 0 && styles.emptyList}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loaded ? 'No transactions yet. Tap "Add" to create one.' : 'Loading...'}
          </Text>
        }
        renderItem={({ item }) => <TransactionRow item={item} onDelete={deleteExpense} />}
      />
    </View>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={[styles.cardValue, { color }]}>{value}</Text>
    </View>
  );
}

function TransactionRow({
  item,
  onDelete,
}: {
  item: Expense;
  onDelete: (id: string) => void;
}) {
  const isIncome = item.type === 'income';
  return (
    <Pressable
      style={styles.row}
      onPress={() =>
        router.push({ pathname: '/edit/[id]', params: { id: item.id } })
      }
    >
      <View style={styles.rowMain}>
        <Text style={styles.rowDesc} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.rowMeta}>
          {item.date} · {item.category}
        </Text>
      </View>
      <Text style={[styles.rowAmount, { color: isIncome ? '#059669' : '#dc2626' }]}>
        {isIncome ? '+' : '-'}
        {money(item.amount)}
      </Text>
      <Pressable onPress={() => onDelete(item.id)} hitSlop={8} style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={18} color="#9ca3af" />
      </Pressable>
    </Pressable>
  );
}

function MonthlyChart({ expenses }: { expenses: Expense[] }) {
  const months = useMemo(() => {
    const now = new Date();
    const result: { key: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleString(undefined, { month: 'short' }),
        total: 0,
      });
    }
    for (const e of expenses) {
      if (e.type !== 'expense') continue;
      const m = result.find((r) => r.key === e.date.slice(0, 7));
      if (m) m.total += e.amount;
    }
    return result;
  }, [expenses]);

  const max = Math.max(...months.map((m) => m.total), 1);

  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>Spending — last 6 months</Text>
      {months.map((m) => (
        <View key={m.key} style={styles.chartRow}>
          <Text style={styles.chartLabel}>{m.label}</Text>
          <View style={styles.chartTrack}>
            <View
              style={[
                styles.chartBar,
                { width: `${Math.max((m.total / max) * 100, m.total > 0 ? 3 : 0)}%` },
              ]}
            />
          </View>
          <Text style={styles.chartValue}>{money(m.total)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8', padding: 16 },
  summary: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  cardLabel: { fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardValue: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  search: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filters: { flexDirection: 'row', gap: 8, flex: 1, flexWrap: 'wrap' },
  toolbarRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  exportText: { color: '#2563eb', fontSize: 13, fontWeight: '600' },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  chartTitle: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 10 },
  chartRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  chartLabel: { width: 38, fontSize: 12, color: '#6b7280' },
  chartTrack: {
    flex: 1,
    height: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 5,
    overflow: 'hidden',
  },
  chartBar: { height: '100%', backgroundColor: '#2563eb', borderRadius: 5 },
  chartValue: { width: 64, fontSize: 11, color: '#374151', textAlign: 'right' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { fontSize: 13, color: '#374151' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  rowMain: { flex: 1 },
  rowDesc: { fontSize: 15, fontWeight: '600', color: '#111827' },
  rowMeta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  rowAmount: { fontSize: 15, fontWeight: '700' },
  deleteBtn: { padding: 4 },
  emptyList: { flexGrow: 1 },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 15 },
});
