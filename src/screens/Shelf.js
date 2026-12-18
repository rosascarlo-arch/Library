import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadAll, statusOf, penaltyOf, peso } from '../lib';
import { Page, Card, Badge, Btn, Cover } from '../ui';
import { C } from '../theme';

const Chip = ({ text, on, onPress }) => (
  <Pressable onPress={onPress} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: on ? C.navy : C.card, borderWidth: 1, borderColor: on ? C.navy : C.line }}>
    <Text style={{ color: on ? C.white : C.ink, fontWeight: '600' }}>{text}</Text>
  </Pressable>
);
const sColor = { Borrowed: C.navy3, Overdue: C.red, Returned: C.green };

// One screen used for Books, Borrowers and Loans (the route name decides which)
export default function Shelf({ route, navigation }) {
  const tab = route.name.toLowerCase();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [d, setD] = useState({ books: [], borrowers: [], loans: [] });
  useFocusEffect(useCallback(() => { loadAll().then(setD); }, []));

  const has = (s) => (s || '').toLowerCase().includes(q.trim().toLowerCase());
  const title = (id) => d.books.find((b) => b.id === id)?.title || 'Unknown book';
  const who = (id) => d.borrowers.find((b) => b.id === id)?.name || 'Unknown';
  const go = (type, id) => navigation.navigate('Details', { type, id });

  let rows = [];
  if (tab === 'books') {
    rows = d.books.filter((b) => has(b.title) || has(b.author) || has(b.isbn)).filter((b) => filter === 'All' || (filter === 'Available' ? b.available > 0 : b.available === 0));
  } else if (tab === 'borrowers') {
    rows = d.borrowers.filter((b) => has(b.name) || has(b.contact));
  } else {
    rows = d.loans.filter((l) => has(title(l.book_id)) || has(who(l.borrower_id))).filter((l) => filter === 'All' || statusOf(l) === filter);
  }
  const filters = tab === 'books' ? ['All', 'Available', 'Out'] : tab === 'loans' ? ['All', 'Borrowed', 'Overdue', 'Returned'] : [];

  return (
    <Page>
      <TextInput value={q} onChangeText={setQ} placeholder={`Search ${tab}…`} placeholderTextColor={C.muted}
        style={{ backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 13, marginBottom: 12, fontSize: 16 }} />
      {filters.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          {filters.map((f) => <Chip key={f} text={f} on={filter === f} onPress={() => setFilter(f)} />)}
        </View>
      )}
      {tab !== 'loans' && <Btn title={tab === 'books' ? 'Add a book' : 'Add a borrower'} style={{ marginBottom: 16 }}
        onPress={() => navigation.navigate('Form', { type: tab === 'books' ? 'book' : 'borrower' })} />}

      {rows.length === 0 && <Text style={{ color: C.muted, marginTop: 8 }}>
        {tab === 'loans' ? 'No loans yet. Open a book and choose Borrow to record one.' : 'Nothing found. Add a record or change your search.'}
      </Text>}

      {tab === 'books' && rows.map((b) => (
        <Card key={b.id} onPress={() => go('book', b.id)} style={{ flexDirection: 'row', gap: 14 }}>
          <Cover title={b.title} />
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{b.title}</Text>
            <Text style={{ color: C.muted, marginVertical: 4 }}>{b.author}</Text>
            <Badge text={b.available > 0 ? `${b.available} of ${b.copies} available` : 'All copies borrowed'} color={b.available > 0 ? C.green : C.red} />
          </View>
        </Card>
      ))}
      {tab === 'borrowers' && rows.map((b) => (
        <Card key={b.id} onPress={() => go('borrower', b.id)}>
          <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{b.name}</Text>
          <Text style={{ color: C.muted, marginTop: 2 }}>{b.contact}</Text>
        </Card>
      ))}
      {tab === 'loans' && rows.map((l) => (
        <Card key={l.id} onPress={() => go('loan', l.id)} style={{ borderLeftWidth: 4, borderLeftColor: sColor[statusOf(l)] }}>
          <Text style={{ fontWeight: '700', color: C.ink }}>{title(l.book_id)}</Text>
          <Text style={{ color: C.muted, marginVertical: 4 }}>{who(l.borrower_id)}, due {l.due_date}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge text={statusOf(l)} color={sColor[statusOf(l)]} />
            {penaltyOf(l) > 0 && <Badge text={`Penalty ${peso(penaltyOf(l))}`} color={C.navy2} />}
          </View>
        </Card>
      ))}
    </Page>
  );
}
