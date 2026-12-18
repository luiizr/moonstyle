import { forwardRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputInstance,
  TextInputProps,
  View,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";

import { useTheme } from "@/theme";

type Props = TextInputProps & {
  label: string;
  state?: "default" | "ok" | "error";
  password?: boolean;
};

export const TextField = forwardRef<TextInputInstance, Props>(
  function TextField(
    { label, state = "default", password, style, ...rest },
    ref,
  ) {
    const t = useTheme();
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(true);
    const borderColor =
      state === "ok"
        ? t.ok
        : state === "error"
          ? t.danger
          : focused
            ? t.ink
            : t.line;

    return (
      <View style={[styles.box, { backgroundColor: t.surface, borderColor }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: t.muted }]}>{label}</Text>
          <TextInput
            ref={ref}
            placeholderTextColor={t.muted}
            secureTextEntry={password && hidden}
            autoCapitalize={password ? "none" : rest.autoCapitalize}
            onFocus={(e) => {
              setFocused(true);
              rest.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              rest.onBlur?.(e);
            }}
            style={[styles.input, { color: t.ink }, style]}
            {...rest}
          />
        </View>
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Mostrar senha" : "Esconder senha"}
            hitSlop={12}
            onPress={() => setHidden((h) => !h)}
          >
            <Feather
              name={hidden ? "eye" : "eye-off"}
              size={18}
              color={t.muted}
            />
          </Pressable>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 10,
  },
  label: { fontSize: 12 },
  // No navegador, o contorno de foco fica na caixa inteira, não só no texto.
  input: {
    fontSize: 16,
    paddingVertical: 2,
    paddingHorizontal: 0,
    ...(Platform.OS === "web" ? { outlineWidth: 0 } : null),
  },
});
