import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, Modal, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { C, COVERS, serif } from './theme';

const Ctx = createContext();
export const useUI = () => useContext(Ctx);

// Toast + confirm modal that work on both phone and web (Alert.alert does not work on web)
export function UIProvider({ children }) {
  const [t, setT] = useState(null);
  const [dlg, setDlg] = useState(null);
  const toast = useCallback((text, type = 'ok') => { setT({ text, type }); setTimeout(() => setT(null), 3000); }, []);
  const confirm = useCallback((title, msg, okLabel = 'Delete') => new Promise((res) => setDlg({ title, msg, okLabel, res })), []);
  const close = (v) => { dlg.res(v); setDlg(null); };
  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      {t && <View style={[s.toast, { backgroundColor: t.type === 'error' ? C.red : C.navy2 }]}><Text style={s.toastT}>{t.text}</Text></View>}
      <Modal transparent visible={!!dlg} animationType="fade">
        <View style={s.overlay}>
          <View style={s.dlg}>
            <Text style={s.dlgTitle}>{dlg?.title}</Text>
            <Text style={s.dlgMsg}>{dlg?.msg}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              <Btn title="Cancel" kind="ghost" style={{ flex: 1 }} onPress={() => close(false)} />
              <Btn title={dlg?.okLabel} kind="danger" style={{ flex: 1 }} onPress={() => close(true)} />
            </View>
          </View>
        </View>
      </Modal>
    </Ctx.Provider>
  );
}

export const Page = ({ children, scroll = true }) => {
  const inner = <View style={s.inner}>{children}</View>;
  return scroll
    ? <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView>
    : <View style={{ flex: 1, backgroundColor: C.paper }}>{inner}</View>;
};

export const Field = ({ label, error, ...p }) => (
  <View style={{ marginBottom: 14 }}>
    <Text style={s.label}>{label}</Text>
    <TextInput placeholderTextColor={C.muted} autoCapitalize="none" style={[s.input, error && { borderColor: C.red }]} {...p} />
    {!!error && <Text style={s.err}>{error}</Text>}
  </View>
);

export const Btn = ({ title, onPress, kind = 'primary', loading, style }) => {
  const look = {
    primary: { bg: C.navy, fg: C.white, bd: C.navy }, navy: { bg: C.navy2, fg: C.white, bd: C.navy2 },
    ghost: { bg: 'transparent', fg: C.ink, bd: C.ink }, light: { bg: 'transparent', fg: C.white, bd: C.white },
    danger: { bg: C.red, fg: C.white, bd: C.red },
  }[kind];
  return (
    <Pressable onPress={loading ? undefined : onPress} style={[s.btn, { backgroundColor: look.bg, borderColor: look.bd }, style]}>
      {loading ? <ActivityIndicator color={look.fg} /> : <Text style={[s.btnT, { color: look.fg }]}>{title}</Text>}
    </Pressable>
  );
};

export const Card = ({ children, onPress, style }) => <Pressable onPress={onPress} style={[s.card, style]}>{children}</Pressable>;

export const Badge = ({ text, color }) => (
  <View style={{ backgroundColor: color, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, alignSelf: 'flex-start' }}>
    <Text style={{ color: C.white, fontSize: 12, fontWeight: '600' }}>{text}</Text>
  </View>
);

export const H = ({ children, style }) => <Text style={[{ fontFamily: serif, fontSize: 22, color: C.ink, fontWeight: '700', marginBottom: 10 }, style]}>{children}</Text>;

// Book "cover" made from the title, so no images are needed
export const Cover = ({ title = '', w = 56, h = 78, style }) => {
  const i = [...title].reduce((a, c) => a + c.charCodeAt(0), 0) % COVERS.length;
  return (
    <View style={[{ width: w, height: h, backgroundColor: COVERS[i], borderRadius: 4, padding: w > 80 ? 10 : 6, justifyContent: 'flex-end' }, style]}>
      <View style={{ height: 2, width: '40%', backgroundColor: C.brass, marginBottom: 5 }} />
      <Text numberOfLines={4} style={{ fontFamily: serif, color: C.white, fontSize: w > 80 ? 14 : 8, fontWeight: '700' }}>{title}</Text>
    </View>
  );
};

const s = StyleSheet.create({
  inner: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 18, flexGrow: 1 },
  label: { fontSize: 13, color: C.muted, marginBottom: 6, fontWeight: '600' },
  input: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 13, fontSize: 16, color: C.ink },
  err: { color: C.red, marginTop: 5, fontSize: 13 },
  btn: { padding: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  btnT: { fontSize: 15, fontWeight: '600' },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 14, marginBottom: 10 },
  toast: { position: 'absolute', top: 60, alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 8, maxWidth: '90%', zIndex: 99 },
  toastT: { color: C.white, fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: 'rgba(20,22,18,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  dlg: { backgroundColor: C.card, borderRadius: 12, padding: 22, width: '100%', maxWidth: 380 },
  dlgTitle: { fontFamily: serif, fontSize: 20, fontWeight: '700', color: C.ink },
  dlgMsg: { color: C.ink, marginTop: 8, fontSize: 15 },
});
