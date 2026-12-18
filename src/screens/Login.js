import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { supabase } from '../supabase';
import { Page, Field, Btn } from '../ui';
import { C, serif } from '../theme';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setErr('');
    if (!email.trim() || !password) { setErr('Email and password are required.'); return; }
    if (!/\S+@\S+\.\S+/.test(email.trim())) { setErr('Invalid email format.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      console.log('Login failed:', error.message);
      setErr('Invalid email or password. Please try again.');
    } else {
      console.log('Login success');
    }
  }

  return (
    <Page>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 24 }}>
        <View style={{ backgroundColor: C.navy2, borderRadius: 14, padding: 28, marginBottom: 28 }}>
          <Text style={{ fontFamily: serif, fontSize: 34, lineHeight: 40, color: C.white, fontWeight: '700' }}>Every book, accounted for.</Text>
          <Text style={{ color: '#D5DACF', marginTop: 10, fontSize: 15, lineHeight: 22 }}>Sign in to record borrowing, returns and penalties for your library.</Text>
        </View>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@school.edu" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" onSubmitEditing={submit} />
        {!!err && (
          <View style={{ backgroundColor: '#F6DEDA', borderLeftWidth: 4, borderLeftColor: C.red, padding: 12, borderRadius: 6, marginBottom: 14 }}>
            <Text style={{ color: C.red, fontWeight: '600' }}>{err}</Text>
          </View>
        )}
        <Btn title="Log in" onPress={submit} loading={busy} />
        <Pressable onPress={() => navigation.navigate('Register')} style={{ marginTop: 18, alignItems: 'center' }}>
          <Text style={{ color: C.muted }}>No account yet? <Text style={{ color: C.ink, fontWeight: '700' }}>Create one</Text></Text>
        </Pressable>
      </View>
    </Page>
  );
}
