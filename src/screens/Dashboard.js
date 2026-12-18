import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase';
import { loadAll, overdueDays, penaltyOf, peso } from '../lib';
import { Page, Card, H, Badge, Btn, Cover } from '../ui';
import { C, serif } from '../theme';

const Stat = ({ label, value, warn }) => (
  <View style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: C.card, borderRadius: 10, borderWidth: 1, borderColor: C.line, padding: 16 }}>
    <Text style={{ fontFamily: serif, fontSize: 30, color: warn ? C.red : C.ink, fontWeight: '700' }}>{value}</Text>
    <Text style={{ color: C.muted, marginTop: 2 }}>{label}</Text>
  </View>
);

export default function Dashboard({ navigation }) {
  const [d, setD] = useState({ books: [], borrowers: [], loans: [] });
  const [name, setName] = useState('');
  useFocusEffect(useCallback(() => {
    loadAll().then(setD);
    supabase.auth.getUser().then(({ data }) => setName((data.user?.user_metadata?.name || '').split(' ')[0]));
  }, []));

  const active = d.loans.filter((l) => !l.returned_at);
  const overdue = active.filter((l) => overdueDays(l) > 0);
  const fines = d.loans.reduce((sum, l) => sum + penaltyOf(l), 0);
  const copies = d.books.reduce((sum, b) => sum + b.available, 0);
  const title = (id) => d.books.find((b) => b.id === id)?.title || 'Unknown book';
  const who = (id) => d.borrowers.find((b) => b.id === id)?.name || 'Unknown';

  return (
    <Page>
      <View style={{ backgroundColor: C.navy2, borderRadius: 14, padding: 24, marginBottom: 16 }}>
        <Text style={{ fontFamily: serif, fontSize: 30, color: C.white, fontWeight: '700' }}>Hello{name ? `, ${name}` : ''}</Text>
        <Text style={{ color: '#D5DACF', marginTop: 8, marginBottom: 18, fontSize: 15, lineHeight: 22 }}>
          {active.length === 0 ? 'No books are out right now.' : `${active.length} book(s) out, ${overdue.length} overdue.`}
        </Text>
        <Btn title="View loans" kind="light" style={{ alignSelf: 'flex-start', paddingHorizontal: 22 }} onPress={() => navigation.navigate('Loans')} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <Stat label="Book titles" value={d.books.length} />
        <Stat label="Copies on shelf" value={copies} />
        <Stat label="Currently borrowed" value={active.length} />
        <Stat label="Overdue" value={overdue.length} warn={overdue.length > 0} />
      </View>
      <Text style={{ color: C.muted, marginBottom: 24 }}>Total penalties: <Text style={{ color: C.ink, fontWeight: '700' }}>{peso(fines)}</Text></Text>

      <H>On the shelf</H>
      {d.books.length === 0 && <Text style={{ color: C.muted, marginBottom: 20 }}>Your shelf is empty. Add your first book from the Books page.</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
        {d.books.slice(0, 12).map((b) => (
          <Pressable key={b.id} onPress={() => navigation.navigate('Details', { type: 'book', id: b.id })} style={{ width: 112, marginRight: 14 }}>
            <Cover title={b.title} w={112} h={150} />
            <Text numberOfLines={2} style={{ fontWeight: '600', color: C.ink, marginTop: 8, fontSize: 13 }}>{b.title}</Text>
            <Text numberOfLines={1} style={{ color: C.muted, fontSize: 12 }}>{b.author}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <H>Overdue books</H>
      {overdue.length === 0 && <Text style={{ color: C.muted }}>Nothing is overdue. Nice work.</Text>}
      {overdue.map((l) => (
        <Card key={l.id} onPress={() => navigation.navigate('Details', { type: 'loan', id: l.id })} style={{ borderLeftWidth: 4, borderLeftColor: C.red }}>
          <Text style={{ fontWeight: '700', color: C.ink }}>{title(l.book_id)}</Text>
          <Text style={{ color: C.muted, marginVertical: 4 }}>{who(l.borrower_id)}, due {l.due_date}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge text={`${overdueDays(l)} day(s) late`} color={C.red} />
            <Badge text={peso(penaltyOf(l))} color={C.navy2} />
          </View>
        </Card>
      ))}
    </Page>
  );
}
