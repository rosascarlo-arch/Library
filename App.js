import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from './src/supabase';
import { UIProvider, useUI } from './src/ui';
import { C, serif } from './src/theme';
import Login from './src/screens/Login';
import Register from './src/screens/Register';
import Dashboard from './src/screens/Dashboard';
import Shelf from './src/screens/Shelf';
import Details from './src/screens/Details';
import Form from './src/screens/Form';
import Profile from './src/screens/Profile';

const navRef = createNavigationContainerRef();
const Stack = createNativeStackNavigator();
const MENU = [
  ['Dashboard', 'grid-outline'], ['Books', 'book-outline'], ['Borrowers', 'people-outline'],
  ['Loans', 'swap-horizontal-outline'], ['Profile', 'person-circle-outline'],
];
const header = {
  headerStyle: { backgroundColor: C.paper }, headerShadowVisible: false, headerTintColor: C.ink,
  headerTitleStyle: { fontFamily: serif, fontWeight: '700', fontSize: 20 }, contentStyle: { backgroundColor: C.paper },
};

// Drawer navigation (slide-in menu)
function DrawerHost({ open, onClose, current, name }) {
  const { confirm } = useUI();
  const insets = useSafeAreaInsets();
  const x = useRef(new Animated.Value(-300)).current;
  const [visible, setVisible] = useState(false);
  const native = Platform.OS !== 'web';

  useEffect(() => {
    if (open) { setVisible(true); Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: native }).start(); }
    else Animated.timing(x, { toValue: -300, duration: 180, useNativeDriver: native }).start(() => setVisible(false));
  }, [open]);

  if (!visible) return null;
  const go = (n) => { onClose(); if (n !== current) navRef.reset({ index: 0, routes: [{ name: n }] }); };
  async function logout() {
    const ok = await confirm('Log out?', 'You will return to the login screen.', 'Log out');
    if (ok) { onClose(); await supabase.auth.signOut(); console.log('Logged out'); }
  }
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,22,18,0.5)' }]} onPress={onClose} />
      <Animated.View style={{ width: 280, height: '100%', backgroundColor: C.paper, transform: [{ translateX: x }] }}>
        <View style={{ backgroundColor: C.navy2, padding: 22, paddingTop: insets.top + 28 }}>
          <Text style={{ fontFamily: serif, fontSize: 26, fontWeight: '700', color: C.white }}>Library Desk</Text>
          <Text style={{ color: '#D5DACF', marginTop: 4 }}>{name || 'Librarian'}</Text>
        </View>
        <View style={{ padding: 12, flex: 1 }}>
          {MENU.map(([n, icon]) => (
            <Pressable key={n} onPress={() => go(n)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 8, backgroundColor: current === n ? C.line : 'transparent' }}>
              <Ionicons name={icon} size={22} color={C.ink} />
              <Text style={{ fontSize: 16, color: C.ink, fontWeight: current === n ? '700' : '500' }}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={logout} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 22, paddingBottom: insets.bottom + 22, borderTopWidth: 1, borderTopColor: C.line }}>
          <Ionicons name="log-out-outline" size={22} color={C.red} />
          <Text style={{ fontSize: 16, color: C.red, fontWeight: '600' }}>Log out</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('Dashboard');
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); setOpen(false); });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <View style={{ flex: 1, backgroundColor: C.paper, justifyContent: 'center' }}><ActivityIndicator color={C.navy2} size="large" /></View>;
  }
  const top = {
    headerLeft: () => (
      <Pressable onPress={() => setOpen(true)} style={{ paddingRight: 14, paddingVertical: 4 }}>
        <Ionicons name="menu" size={26} color={C.ink} />
      </Pressable>
    ),
  };
  return (
    <SafeAreaProvider>
      <UIProvider>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <NavigationContainer ref={navRef} onStateChange={() => setCurrent(navRef.getCurrentRoute()?.name)}>
            <Stack.Navigator screenOptions={header}>
              {session ? (
                <>
                  <Stack.Screen name="Dashboard" component={Dashboard} options={top} />
                  <Stack.Screen name="Books" component={Shelf} options={top} />
                  <Stack.Screen name="Borrowers" component={Shelf} options={top} />
                  <Stack.Screen name="Loans" component={Shelf} options={top} />
                  <Stack.Screen name="Profile" component={Profile} options={top} />
                  <Stack.Screen name="Details" component={Details} />
                  <Stack.Screen name="Form" component={Form} />
                </>
              ) : (
                <>
                  <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
                  <Stack.Screen name="Register" component={Register} options={{ title: 'Create account' }} />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
          {session && <DrawerHost open={open} onClose={() => setOpen(false)} current={current} name={session.user?.user_metadata?.name} />}
        </View>
      </UIProvider>
    </SafeAreaProvider>
  );
}
