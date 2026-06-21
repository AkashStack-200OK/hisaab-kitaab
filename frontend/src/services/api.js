// ─── Supabase-powered API for Hisaab-Kitaab ───
// Replaces localStorage with real Supabase database

import { supabase } from './supabaseClient.js';

let currentUserId = null;

export function setUserId(id) {
  currentUserId = id;
}

// ─── Profile (auto-created on signup) ───

export async function ensureProfile(userId, userData = {}) {
  // Try to get existing profile
  const { data: existing } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) return existing;

  // Create new profile on first app launch after Clerk signup
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      display_name: userData.fullName || userData.email || 'User',
      email: userData.email || '',
      avatar_url: userData.avatarUrl || '',
      phone: userData.phone || '',
    })
    .select()
    .single();

  if (error) {
    // Profile might have been created between check and insert (race condition)
    if (error.code === '23505') {
      const { data: raceData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      return raceData;
    }
    throw error;
  }

  return data;
}

// ─── Contacts ───

export async function fetchContacts(search = '') {
  let query = supabase
    .from('contacts')
    .select('*')
    .eq('user_id', currentUserId)
    .order('name', { ascending: true });

  if (search) {
    query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Get transaction stats for each contact
  const contactsWithStats = await Promise.all(
    (data || []).map(async (contact) => {
      const { data: txns, error: txnError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', currentUserId)
        .eq('contact_id', contact.id)
        .order('date', { ascending: false });

      if (txnError) return contact;

      const gave = (txns || []).filter(t => t.type === 'gave').reduce((s, t) => s + Number(t.amount), 0);
      const received = (txns || []).filter(t => t.type === 'received').reduce((s, t) => s + Number(t.amount), 0);
      const net = gave - received;

      return {
        ...contact,
        net_balance: net,
        total_gave: gave,
        total_received: received,
        total_transactions: (txns || []).length,
        last_activity: (txns || [])[0]?.date || null,
      };
    })
  );

  return contactsWithStats;
}

export async function createContact(body) {
  const { data, error } = await supabase
    .from('contacts')
    .insert({
      user_id: currentUserId,
      name: body.name,
      phone: body.phone || '',
      notes: body.notes || '',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteContact(id) {
  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id)
    .eq('user_id', currentUserId);

  if (error) throw error;
  return null;
}

// ─── Contact Detail ───

export async function fetchContactDetail(id) {
  const { data: contact, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', id)
    .eq('user_id', currentUserId)
    .single();

  if (error) throw error;
  if (!contact) throw new Error('Contact not found');

  const { data: txns, error: txnError } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', currentUserId)
    .eq('contact_id', id)
    .order('date', { ascending: false });

  if (txnError) throw txnError;

  const gave = (txns || []).filter(t => t.type === 'gave').reduce((s, t) => s + Number(t.amount), 0);
  const received = (txns || []).filter(t => t.type === 'received').reduce((s, t) => s + Number(t.amount), 0);

  return {
    ...contact,
    transactions: txns || [],
    net_balance: gave - received,
    stats: {
      total_gave: gave,
      total_received: received,
      pending: gave - received,
      total_transactions: (txns || []).length,
    },
  };
}

// ─── Transactions ───

export async function fetchTransactions(params = {}) {
  let query = supabase
    .from('transactions')
    .select('*, contacts!inner(name)')
    .eq('user_id', currentUserId)
    .order('date', { ascending: false });

  if (params.contact_id) {
    query = query.eq('contact_id', Number(params.contact_id));
  }
  if (params.type) {
    query = query.eq('type', params.type);
  }

  const { data, error } = await query;
  if (error) throw error;

  return {
    items: (data || []).map(t => ({
      ...t,
      contact_name: t.contacts?.name || 'Unknown',
    })),
    total: (data || []).length,
  };
}

export async function createTransaction(body) {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: currentUserId,
      contact_id: Number(body.contact_id),
      type: body.type,
      amount: Number(body.amount),
      category_id: body.category_id || null,
      notes: body.notes || '',
      date: body.date || new Date().toISOString().split('T')[0],
      location: body.location || '',
    })
    .select('*, contacts!inner(name)')
    .single();

  if (error) throw error;

  return {
    ...data,
    contact_name: data.contacts?.name || 'Unknown',
  };
}

export async function deleteTransaction(id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', currentUserId);

  if (error) throw error;
  return null;
}

// ─── Dashboard ───

export async function fetchDashboard() {
  const { data: contacts, error: cError } = await supabase
    .from('contacts')
    .select('*')
    .eq('user_id', currentUserId);

  if (cError) throw cError;

  const { data: txns, error: tError } = await supabase
    .from('transactions')
    .select('*, contacts!inner(name)')
    .eq('user_id', currentUserId)
    .order('date', { ascending: false })
    .limit(50);

  if (tError) throw tError;

  const totalGave = (txns || []).filter(t => t.type === 'gave').reduce((s, t) => s + Number(t.amount), 0);
  const totalReceived = (txns || []).filter(t => t.type === 'received').reduce((s, t) => s + Number(t.amount), 0);

  const recent = (txns || []).slice(0, 5).map(t => ({
    ...t,
    contact_name: t.contacts?.name || 'Unknown',
  }));

  return {
    total_receivable: totalGave,
    total_payable: totalReceived,
    net_balance: totalGave - totalReceived,
    total_contacts: (contacts || []).length,
    total_transactions: (txns || []).length,
    recent_transactions: recent,
  };
}

// ─── Categories ───

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('transaction_categories')
    .select('*')
    .or(`user_id.eq.${currentUserId},is_default.eq.true`)
    .order('name', { ascending: true });

  if (error) throw error;
  return data || [];
}