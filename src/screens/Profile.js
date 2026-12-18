import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { supabase } from '../supabase';
import { Page, Btn, useUI } from '../ui';
import { C, serif } from '../theme';

export default function Profile() {
  const { confirm } = useUI();
  const [user, setUser] = useState(null);
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setUser(data.user)); }, []);

  async function logout() {
    const ok = await confirm('Log out?', 'You will return to the login screen.', 'Log out');
    if (ok) { await supabase.auth.signOut(); console.log('Logged out'); }
  }
  const line = { height: 1, backgroundColor: C.line, marginVertical: 14 };
  return (
    <Page>
      <View style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderTopWidth: 28, borderTopColor: C.navy, borderRadius: 6, padding: 20, marginBottom: 24 }}>
        <Text style={{ fontFamily: serif, fontSize: 13, color: C.muted }}>Librarian card</Text>
        <Text style={{ fontFamily: serif, fontSize: 26, fontWeight: '700', color: C.navy, marginTop: 6 }}>{user?.user_metadata?.name || '—'}</Text>
        <View style={line} />
        <Text style={{ color: C.muted }}>Email</Text>
        <Text style={{ color: C.ink, fontWeight: '600', marginBottom: 4 }}>{user?.email}</Text>
        <View style={line} />
        <Text style={{ color: C.muted }}>Member since</Text>
        <Text style={{ color: C.ink, fontWeight: '600' }}>{user?.created_at?.slice(0, 10)}</Text>
      </View>
      <Btn title="Log out" kind="navy" onPress={logout} />
    </Page>
  );
}
