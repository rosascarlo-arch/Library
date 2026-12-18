import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { loadAll } from '../lib';
import { Page, Field, Btn, useUI } from '../ui';

export default function Form({ route, navigation }) {
  const { type, id } = route.params;
  const { toast } = useUI();
  const isBook = type === 'book';
  const [f, setF] = useState({ a: '', b: '', c: '', d: '1' }); // book: title, author, isbn, copies | borrower: name, contact
  const [e, setE] = useState({});
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });

  useEffect(() => {
    navigation.setOptions({ title: `${id ? 'Edit' : 'Add'} ${isBook ? 'book' : 'borrower'}` });
    if (!id) return;
    loadAll().then((d) => {
      if (isBook) {
        const b = d.books.find((x) => x.id === id);
        if (b) { setF({ a: b.title, b: b.author, c: b.isbn || '', d: String(b.copies) }); setActive(b.copies - b.available); }
      } else {
        const r = d.borrowers.find((x) => x.id === id);
        if (r) setF({ a: r.name, b: r.contact, c: '', d: '' });
      }
    });
  }, []);

  async function save() {
    const er = {};
    if (!f.a.trim()) er.a = isBook ? 'Title is required.' : 'Name is required.';
    if (!f.b.trim()) er.b = isBook ? 'Author is required.' : 'Contact is required.';
    const copies = parseInt(f.d, 10);
    if (isBook) {
      if (isNaN(copies) || copies < 1) er.d = 'Copies must be a number, at least 1.';
      else if (id && copies < active) er.d = `Copies cannot be fewer than ${active} (currently borrowed).`;
    }
    setE(er);
    if (Object.keys(er).length) { console.log('Form invalid:', er); return; }

    setBusy(true);
    const payload = isBook
      ? { title: f.a.trim(), author: f.b.trim(), isbn: f.c.trim() || null, copies, available: copies - active }
      : { name: f.a.trim(), contact: f.b.trim() };
    const table = isBook ? 'books' : 'borrowers';
    const { error } = id ? await supabase.from(table).update(payload).eq('id', id) : await supabase.from(table).insert(payload);
    setBusy(false);
    if (error) { toast(error.message, 'error'); return; }
    toast(id ? 'Changes saved.' : 'Record added.');
    navigation.goBack();
  }

  return (
    <Page>
      <Field label={isBook ? 'Title' : 'Full name'} value={f.a} onChangeText={set('a')} error={e.a} autoCapitalize="words" />
      <Field label={isBook ? 'Author' : 'Contact (phone or email)'} value={f.b} onChangeText={set('b')} error={e.b} autoCapitalize={isBook ? 'words' : 'none'} />
      {isBook && <Field label="ISBN (optional)" value={f.c} onChangeText={set('c')} />}
      {isBook && <Field label="Number of copies" value={f.d} onChangeText={set('d')} error={e.d} keyboardType="number-pad" />}
      <Btn title="Save" onPress={save} loading={busy} />
    </Page>
  );
}
