import { supabase } from './supabase';
import { LOAN_DAYS, PENALTY_PER_DAY } from './theme';

export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
export const dueFromToday = () => addDays(today(), LOAN_DAYS);

// if/else business rules: overdue + penalty
export function overdueDays(loan) {
  if (loan.returned_at) return 0;
  const diff = Math.floor((new Date(today()) - new Date(loan.due_date)) / 86400000);
  if (diff > 0) return diff;
  return 0;
}
export function penaltyOf(loan) {
  if (loan.returned_at) return Number(loan.penalty || 0);
  return overdueDays(loan) * PENALTY_PER_DAY;
}
export function statusOf(loan) {
  if (loan.returned_at) return 'Returned';
  if (overdueDays(loan) > 0) return 'Overdue';
  return 'Borrowed';
}
export const peso = (n) => '₱' + Number(n).toFixed(2);

export async function loadAll() {
  const [b, r, l] = await Promise.all([
    supabase.from('books').select('*').order('title'),
    supabase.from('borrowers').select('*').order('name'),
    supabase.from('loans').select('*').order('created_at', { ascending: false }),
  ]);
  return { books: b.data || [], borrowers: r.data || [], loans: l.data || [] };
}
