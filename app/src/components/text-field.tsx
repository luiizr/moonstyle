import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { forwardRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputInstance,
  TextInputProps,
  View,
} from 'react-native';

import { type, useTheme } from '@/theme';

type Props = TextInputProps & {
  label: string;
  state?: 'default' | 'ok' | 'error';
  password?: boolean;
  // 'inside': rótulo pequeno dentro da caixa (login). 'outside': rótulo acima da caixa (cadastro).
  variant?: 'inside' | 'outside';
};

// Campo do design: caixa branca, rótulo pequeno em cima e borda que escurece no foco.
export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  { label, state = 'default', password, variant = 'inside', style, ...rest },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const outside = variant === 'outside';
  const focusColor = outside ? t.goldText : t.ink;
  const borderColor = state === 'ok' ? t.ok : state === 'error' ? t.danger : focused ? focusColor : t.hairline;

  const box = (
    <View
      style={[
        styles.box,
        outside && styles.boxOutside,
        { backgroundColor: t.surface, borderColor },
        outside && focused && state === 'default' && ringStyle(focusColor),
      ]}>
      <View style={styles.flex}>
        {outside ? null : <Text style={[type.labelSm, { color: t.muted, marginBottom: 4 }]}>{label}</Text>}
        <TextInput
          ref={ref}
          placeholderTextColor={t.subtle}
          secureTextEntry={password && hidden}
          autoCapitalize={password ? 'none' : rest.autoCapitalize}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[outside ? type.bodyMd : type.bodyLg, styles.input, { color: t.ink }, style]}
          {...rest}
        />
      </View>
      {password ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Mostrar senha' : 'Esconder senha'}
          hitSlop={12}
          style={outside ? styles.eyeOutside : styles.eye}
          onPress={() => setHidden((h) => !h)}>
          <MaterialIcons name={hidden ? 'visibility-off' : 'visibility'} size={outside ? 20 : 24} color={t.subtle} />
        </Pressable>
      ) : null}
    </View>
  );

  if (!outside) return box;
  return (
    <View>
      <Text style={[type.labelLg, { color: t.ink, marginBottom: 4 }]}>{label}</Text>
      {box}
    </View>
  );
});

const ringStyle = (color: string) =>
  Platform.OS === 'web' ? ({ boxShadow: `0 0 0 1px ${color}` } as object) : { borderWidth: 2, margin: -1 };

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  boxOutside: { borderRadius: 8, paddingVertical: 12 },
  eye: { padding: 4 },
  eyeOutside: { padding: 0 },
  // No navegador, o contorno de foco fica na caixa inteira, não só no texto.
  input: { padding: 0, ...(Platform.OS === 'web' ? { outlineWidth: 0 } : null) },
});
