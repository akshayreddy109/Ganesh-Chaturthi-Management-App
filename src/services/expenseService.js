import { supabase } from '../lib/supabase';
import { formatDate } from '../utils/format';

function buildDescription({ paidTo, notes }) {
  const parts = [];
  if (paidTo) parts.push(`Paid to: ${paidTo}`);
  if (notes) parts.push(notes);
  return parts.length ? parts.join('\n') : null;
}

export function parseExpenseDescription(description) {
  if (!description) return { paidTo: '', notes: '' };
  const lines = description.split('\n');
  let paidTo = '';
  const rest = [];

  for (const line of lines) {
    if (line.startsWith('Paid to: ')) paidTo = line.slice(9);
    else rest.push(line);
  }

  return { paidTo, notes: rest.join('\n') };
}

export function mapExpense(row) {
  const { paidTo, notes } = parseExpenseDescription(row.description);
  return {
    id: row.id,
    name: row.title,
    paidTo,
    category: row.category ?? '',
    amount: row.amount,
    notes,
    billImage: row.bill_image ?? '',
    date: formatDate(row.created_at),
    createdAt: row.created_at,
  };
}

export async function fetchExpenses() {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapExpense);
}

export async function createExpense({ name, paidTo, category, amount, notes, billImage }) {
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      title: name,
      category: category || null,
      amount: Number(amount),
      description: buildDescription({ paidTo, notes }),
      bill_image: billImage || null,
    })
    .select()
    .single();

  if (error) throw error;
  return mapExpense(data);
}

export async function updateExpense(id, { name, paidTo, category, amount, notes, billImage }) {
  const { data, error } = await supabase
    .from('expenses')
    .update({
      title: name,
      category: category || null,
      amount: Number(amount),
      description: buildDescription({ paidTo, notes }),
      bill_image: billImage || null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapExpense(data);
}

export async function deleteExpense(id) {
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw error;
}
