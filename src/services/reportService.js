import { supabase } from '../lib/supabase';
import { formatCurrency } from '../utils/format';

function sumAmounts(rows) {
  return rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

function groupByDate(rows) {
  const groups = {};
  for (const row of rows) {
    const date = new Date(row.created_at).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    if (!groups[date]) groups[date] = { donations: 0, expenses: 0 };
    groups[date].donations += Number(row.amount || 0);
  }
  return groups;
}

function groupByMonth(rows) {
  const groups = {};
  for (const row of rows) {
    const month = new Date(row.created_at).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
    if (!groups[month]) groups[month] = { donations: 0, expenses: 0 };
    groups[month].donations += Number(row.amount || 0);
  }
  return groups;
}

export async function fetchSummary() {
  const [donationsRes, expensesRes] = await Promise.all([
    supabase.from('donations').select('amount, donor_name, created_at'),
    supabase.from('expenses').select('amount, created_at'),
  ]);

  if (donationsRes.error) throw donationsRes.error;
  if (expensesRes.error) throw expensesRes.error;

  const donations = donationsRes.data ?? [];
  const expenses = expensesRes.data ?? [];
  const totalDonations = sumAmounts(donations);
  const totalExpenses = sumAmounts(expenses);
  const uniqueDonors = new Set(donations.map((d) => d.donor_name?.toLowerCase())).size;

  return {
    totalDonations,
    totalExpenses,
    balance: totalDonations - totalExpenses,
    donorCount: uniqueDonors,
    formatted: {
      totalDonations: formatCurrency(totalDonations),
      totalExpenses: formatCurrency(totalExpenses),
      balance: formatCurrency(totalDonations - totalExpenses),
    },
  };
}

export async function fetchRecentTransactions(limit = 5) {
  const [donationsRes, expensesRes] = await Promise.all([
    supabase.from('donations').select('id, donor_name, amount, payment_mode, receipt_number, created_at').order('created_at', { ascending: false }).limit(limit),
    supabase.from('expenses').select('id, title, amount, created_at').order('created_at', { ascending: false }).limit(limit),
  ]);

  if (donationsRes.error) throw donationsRes.error;
  if (expensesRes.error) throw expensesRes.error;

  const transactions = [
    ...(donationsRes.data ?? []).map((d) => ({
      id: d.id,
      type: 'donation',
      name: d.donor_name,
      amount: d.amount,
      mode: d.payment_mode,
      ref: d.receipt_number,
      createdAt: d.created_at,
    })),
    ...(expensesRes.data ?? []).map((e) => ({
      id: e.id,
      type: 'expense',
      name: e.title,
      amount: e.amount,
      createdAt: e.created_at,
    })),
  ];

  return transactions
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
}

export async function fetchDonationReport() {
  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return {
    rows: data ?? [],
    total: sumAmounts(data ?? []),
    count: (data ?? []).length,
  };
}

export async function fetchExpenseReport() {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return {
    rows: data ?? [],
    total: sumAmounts(data ?? []),
    count: (data ?? []).length,
  };
}

export async function fetchDailyReport() {
  const [donationsRes, expensesRes] = await Promise.all([
    supabase.from('donations').select('amount, created_at'),
    supabase.from('expenses').select('amount, created_at'),
  ]);

  if (donationsRes.error) throw donationsRes.error;
  if (expensesRes.error) throw expensesRes.error;

  const daily = {};
  const addRow = (row, type) => {
    const date = new Date(row.created_at).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    if (!daily[date]) daily[date] = { date, donations: 0, expenses: 0 };
    daily[date][type] += Number(row.amount || 0);
  };

  (donationsRes.data ?? []).forEach((r) => addRow(r, 'donations'));
  (expensesRes.data ?? []).forEach((r) => addRow(r, 'expenses'));

  return Object.values(daily).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}

export async function fetchMonthlyReport() {
  const [donationsRes, expensesRes] = await Promise.all([
    supabase.from('donations').select('amount, created_at'),
    supabase.from('expenses').select('amount, created_at'),
  ]);

  if (donationsRes.error) throw donationsRes.error;
  if (expensesRes.error) throw expensesRes.error;

  const monthly = {};
  const addRow = (row, type) => {
    const month = new Date(row.created_at).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
    if (!monthly[month]) monthly[month] = { month, donations: 0, expenses: 0 };
    monthly[month][type] += Number(row.amount || 0);
  };

  (donationsRes.data ?? []).forEach((r) => addRow(r, 'donations'));
  (expensesRes.data ?? []).forEach((r) => addRow(r, 'expenses'));

  return Object.values(monthly);
}

export async function fetchSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateSettings(updates) {
  const existing = await fetchSettings();

  if (existing?.id) {
    const { data, error } = await supabase
      .from('settings')
      .update(updates)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('settings')
    .insert(updates)
    .select()
    .single();
  if (error) throw error;
  return data;
}
