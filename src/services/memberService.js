import { supabase } from '../lib/supabase';

export function mapMember(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? '',
    role: row.address ?? '',
    initial: row.name.trim().charAt(0).toUpperCase(),
    createdAt: row.created_at,
  };
}

export async function fetchMembers() {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapMember);
}

export async function createMember({ name, phone, role }) {
  const { data, error } = await supabase
    .from('members')
    .insert({
      name,
      phone: phone || null,
      address: role || null,
    })
    .select()
    .single();

  if (error) throw error;
  return mapMember(data);
}

export async function updateMember(id, { name, phone, role }) {
  const { data, error } = await supabase
    .from('members')
    .update({
      name,
      phone: phone || null,
      address: role || null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapMember(data);
}

export async function deleteMember(id) {
  const { error } = await supabase.from('members').delete().eq('id', id);
  if (error) throw error;
}
