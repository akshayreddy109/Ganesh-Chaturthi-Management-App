import { supabase } from '../lib/supabase';
import { formatDate } from '../utils/format';

function buildNotes({ village, receiver, notes }) {
  const parts = [];
  if (village) parts.push(`Village: ${village}`);
  if (receiver) parts.push(`Received by: ${receiver}`);
  if (notes) parts.push(notes);
  return parts.length ? parts.join('\n') : null;
}

export function parseDonationNotes(notes) {
  if (!notes) return { village: '', receiver: '', notes: '' };
  const lines = notes.split('\n');
  let village = '';
  let receiver = '';
  const rest = [];

  for (const line of lines) {
    if (line.startsWith('Village: ')) village = line.slice(9);
    else if (line.startsWith('Received by: ')) receiver = line.slice(13);
    else rest.push(line);
  }

  return { village, receiver, notes: rest.join('\n') };
}

export function mapDonation(row) {
  const { village, receiver, notes } = parseDonationNotes(row.notes);
  return {
    id: row.id,
    receiptNumber: row.receipt_number,
    name: row.donor_name,
    phone: row.phone ?? '',
    village,
    amount: row.amount,
    mode: row.payment_mode,
    receiver,
    notes,
    transactionId: row.transaction_id ?? '',
    date: formatDate(row.created_at),
    createdAt: row.created_at,
  };
}

async function getNextReceiptNumber() {
  const year = new Date().getFullYear();
  const { data, error } = await supabase
    .from('donations')
    .select('receipt_number')
    .like('receipt_number', `REC-${year}-%`)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) throw error;

  let next = 1;
  if (data?.length && data[0].receipt_number) {
    const match = data[0].receipt_number.match(/REC-\d+-(\d+)/);
    if (match) next = parseInt(match[1], 10) + 1;
  }

  return `REC-${year}-${String(next).padStart(3, '0')}`;
}

export async function fetchDonations() {
  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapDonation);
}

export async function fetchNextReceiptNumber() {
  return getNextReceiptNumber();
}

export async function createDonation({ name, phone, village, amount, mode, receiver, notes, transactionId }) {
  const receipt_number = await getNextReceiptNumber();

  const { data, error } = await supabase
    .from('donations')
    .insert({
      donor_name: name,
      phone: phone || null,
      amount: Number(amount),
      payment_mode: mode,
      transaction_id: transactionId || null,
      receipt_number,
      notes: buildNotes({ village, receiver, notes }),
    })
    .select()
    .single();

  if (error) throw error;
  return mapDonation(data);
}

export async function updateDonation(id, { name, phone, village, amount, mode, receiver, notes, transactionId }) {
  const { data, error } = await supabase
    .from('donations')
    .update({
      donor_name: name,
      phone: phone || null,
      amount: Number(amount),
      payment_mode: mode,
      transaction_id: transactionId || null,
      notes: buildNotes({ village, receiver, notes }),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapDonation(data);
}

export async function deleteDonation(id) {
  const { error } = await supabase.from('donations').delete().eq('id', id);
  if (error) throw error;
}
