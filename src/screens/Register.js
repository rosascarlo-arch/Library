import React, { useState } from 'react';
import { Text } from 'react-native';
import { supabase } from '../supabase';
import { Page, Field, Btn, useUI } from '../ui';

export default function Register({ navigation }) {
  const { toast } = useUI();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });

  async function submit() {
    const er = {};
    if (!f.name.trim()) er.name = 'Name is required.';
    if (!f.email.trim()) er.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(f.email.trim())) er.email = 'Invalid email format.';
    if (!f.password) er.password = 'Password is required.';
    else if (f.password.length < 6) er.password = 'Password must be at least 6 characters.';
    if (!f.confirm) er.confirm = 'Confirm your password.';
    else if (f.confirm !== f.password) er.confirm = 'Passwords do not match.';
    setE(er);
    if (Object.keys(er).length) { console.log('Register invalid:', er); return; }

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(), password: f.password, options: { data: { name: f.name.trim() } },
    });
    setBusy(false);
    if (error) { setE({ email: error.message }); return; }
    if (!data.session) { toast('Account created. Check your email to confirm it, then log in.'); navigation.navigate('Login'); }
  }

  return (
    <Page>
      <Field label="Full name" value={f.name} onChangeText={set('name')} error={e.name} autoCapitalize="words" />
      <Field label="Email" value={f.email} onChangeText={set('email')} error={e.email} keyboardType="email-address" />
      <Field label="Password" value={f.password} onChangeText={set('password')} error={e.password} secureTextEntry />
      <Field label="Confirm password" value={f.confirm} onChangeText={set('confirm')} error={e.confirm} secureTextEntry />
      <Btn title="Create account" onPress={submit} loading={busy} kind="navy" />
    </Page>
  );
}
