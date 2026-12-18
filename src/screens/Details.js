import React, { useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase';
import { loadAll, today, dueFromToday, overdueDays, penaltyOf, statusOf, peso } from '../lib';
import { PENALTY_PER_DAY, C, serif } from '../theme';
import { Page, Card, Btn, Badge, H, useUI } from '../ui';

const Row = ({ k, v }) => (
  <View style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line }}>
    <Text style={{ width: 120, color: C.muted }}>{k}</Text>
    <Text style={{ flex: 1, color: C.ink, fontWeight: '600' }}>{v}</Text>
  </View>
);

export default function Details({ route, navigation }) {
  const { type, id } = route.params;
  const { toast, confirm } = useUI();
  const [d, setD] = useState(null);
  const [pick, setPick] = useState(null);
  const reload = () => loadAll().then(setD);
  useFocusEffect(useCallback(() => { reload(); }, []));
  if (!d) return <Page><Text>Loading…</Text></Page>;

  const book = (bid) => d.books.find((b) => b.id === bid);
  const person = (pid) => d.borrowers.find((b) => b.id === pid);

  async function borrow(b) {
    if (!pick) { toast('Select a borrower first.', 'error'); return; }
    if (b.available <= 0) { console.log('Borrow blocked: no copies'); toast('No copies available to borrow.', 'error'); return; }
    const dup = d.loans.find((l) => l.book_id === b.id && l.borrower_id === pick && !l.returned_at);
    if (dup) { console.log('Borrow blocked: duplicate'); toast('This borrower already has this book.', 'error'); return; }
    const { error } = await supabase.from('loans').insert({ book_id: b.id, borrower_id: pick, due_date: dueFromToday() });
    if (error) { toast(error.message, 'error'); return; }
    await supabase.from('books').update({ available: b.available - 1 }).eq('id', b.id);
    console.log('Borrowed. Due:', dueFromToday());
    toast(`Borrowed. Due on ${dueFromToday()}.`);
    setPick(null); reload();
  }

  async function giveBack(l) {
    const late = overdueDays(l);
    const fine = late > 0 ? late * PENALTY_PER_DAY : 0;
    const { error } = await supabase.from('loans').update({ returned_at: today(), penalty: fine }).eq('id', l.id);
    if (error) { toast(error.message, 'error'); return; }
    const b = book(l.book_id);
    if (b) await supabase.from('books').update({ available: b.available + 1 }).eq('id', b.id);
    console.log('Returned. Late days:', late, 'Penalty:', fine);
    toast(fine > 0 ? `Returned. Penalty: ${peso(fine)}` : 'Returned on time. No penalty.');
    reload();
  }

  async function remove(table, hasActive, name) {
    if (hasActive) { toast('Some books are not returned yet. Return them first.', 'error'); return; }
    const ok = await confirm('Delete record?', `"${name}" and its history will be permanently deleted.`);
    if (!ok) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { toast(error.message, 'error'); return; }
    toast('Record deleted.'); navigation.goBack();
  }

  if (type === 'book') {
    const b = book(id);
    if (!b) return <Page><Text>Record not found.</Text></Page>;
    const history = d.loans.filter((l) => l.book_id === id);
    return (
      <Page>
        <H style={{ fontSize: 26 }}>{b.title}</H>
        <Row k="Author" v={b.author} /><Row k="ISBN" v={b.isbn || '—'} />
        <Row k="Copies" v={`${b.available} available of ${b.copies}`} />
        <View style={{ marginVertical: 18 }}>
          <H>Borrow this book</H>
          {d.borrowers.length === 0 && <Text style={{ color: C.muted }}>Add a borrower first from the Borrowers page.</Text>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {d.borrowers.map((r) => (
              <Pressable key={r.id} onPress={() => setPick(r.id)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: pick === r.id ? C.navy : C.card, borderWidth: 1, borderColor: C.navy }}>
                <Text style={{ color: pick === r.id ? C.white : C.navy, fontWeight: '600' }}>{r.name}</Text>
              </Pressable>
            ))}
          </View>
          <Btn title={`Borrow (due in 7 days)`} onPress={() => borrow(b)} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <Btn title="Edit" kind="navy" style={{ flex: 1 }} onPress={() => navigation.navigate('Form', { type: 'book', id })} />
          <Btn title="Delete" kind="danger" style={{ flex: 1 }} onPress={() => remove('books', b.available < b.copies, b.title)} />
        </View>
        <H>History</H>
        {history.length === 0 && <Text style={{ color: C.muted }}>No borrowing history yet.</Text>}
        {history.map((l) => (
          <Card key={l.id} onPress={() => navigation.push('Details', { type: 'loan', id: l.id })}>
            <Text style={{ fontWeight: '700' }}>{person(l.borrower_id)?.name}</Text>
            <Text style={{ color: C.muted }}>{statusOf(l)} · due {l.due_date}</Text>
          </Card>
        ))}
      </Page>
    );
  }

  if (type === 'borrower') {
    const r = person(id);
    if (!r) return <Page><Text>Record not found.</Text></Page>;
    const mine = d.loans.filter((l) => l.borrower_id === id);
    const owed = mine.reduce((s, l) => s + penaltyOf(l), 0);
    return (
      <Page>
        <H style={{ fontSize: 26 }}>{r.name}</H>
        <Row k="Contact" v={r.contact} /><Row k="Total penalties" v={peso(owed)} />
        <View style={{ flexDirection: 'row', gap: 10, marginVertical: 18 }}>
          <Btn title="Edit" kind="navy" style={{ flex: 1 }} onPress={() => navigation.navigate('Form', { type: 'borrower', id })} />
          <Btn title="Delete" kind="danger" style={{ flex: 1 }} onPress={() => remove('borrowers', mine.some((l) => !l.returned_at), r.name)} />
        </View>
        <H>Borrowed books</H>
        {mine.length === 0 && <Text style={{ color: C.muted }}>No borrowed books yet.</Text>}
        {mine.map((l) => (
          <Card key={l.id} onPress={() => navigation.push('Details', { type: 'loan', id: l.id })}>
            <Text style={{ fontWeight: '700' }}>{book(l.book_id)?.title}</Text>
            <Text style={{ color: C.muted }}>{statusOf(l)} · due {l.due_date}</Text>
          </Card>
        ))}
      </Page>
    );
  }

  const l = d.loans.find((x) => x.id === id);
  if (!l) return <Page><Text>Record not found.</Text></Page>;
  const st = statusOf(l);
  return (
    <Page>
      <H style={{ fontSize: 26 }}>{book(l.book_id)?.title || 'Unknown book'}</H>
      <View style={{ marginBottom: 10 }}><Badge text={st} color={st === 'Overdue' ? C.red : st === 'Returned' ? C.green : C.navy3} /></View>
      <Row k="Borrower" v={person(l.borrower_id)?.name || 'Unknown'} />
      <Row k="Borrowed" v={l.borrowed_at} /><Row k="Due date" v={l.due_date} />
      <Row k="Returned" v={l.returned_at || '—'} />
      <Row k="Days late" v={l.returned_at ? (l.penalty > 0 ? l.penalty / PENALTY_PER_DAY : 0) : overdueDays(l)} />
      <Row k={`Penalty (${peso(PENALTY_PER_DAY)}/day)`} v={peso(penaltyOf(l))} />
      {!l.returned_at && <Btn title="Mark as returned" onPress={() => giveBack(l)} style={{ marginTop: 20 }} />}
    </Page>
  );
}
