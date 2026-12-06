import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { ExpensesProvider } from '@/store/ExpensesContext';

export default function RootLayout() {
  return (
    <ExpensesProvider>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: '#2563eb' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          tabBarActiveTintColor: '#2563eb',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Transactions',
            headerTitle: 'MySpend',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="wallet-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: 'Add',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="add-circle-outline" size={size} color={color as string} />
            ),
          }}
        />
        <Tabs.Screen
          name="edit/[id]"
          options={{
            title: 'Edit Transaction',
            href: null,
            tabBarStyle: { display: 'none' },
          }}
        />
      </Tabs>
    </ExpensesProvider>
  );
}
