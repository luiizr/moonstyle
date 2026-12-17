import { useEffect, useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { API_URL } from '@/lib/api';
import { colors } from '@/theme/colors';
import { LOGO_PATH } from '@/theme/logo-path';

type Health = { api: string; banco: string; tabelas?: number };

// Tela provisória: confirma que o app fala com a API. As telas aprovadas entram no lugar dela.
export default function Index() {
  const c = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setError(true));
  }, []);

  const status = error
    ? 'API fora do ar'
    : !health
      ? 'Conectando…'
      : `API ${health.api} · banco ${health.banco}`;

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <Svg width={96} height={96} viewBox="0 0 160 160">
        <Path d={LOGO_PATH} fill={c.ink} fillRule="evenodd" />
      </Svg>
      <Text style={[styles.title, { color: c.ink }]}>MoonStyle</Text>
      <Text style={{ color: c.muted }}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontFamily: 'Georgia', fontSize: 30 },
});
