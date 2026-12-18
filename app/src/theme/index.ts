import { Platform, TextStyle, useColorScheme } from "react-native";

import { colors } from "./colors";

export { muscleTag } from "./colors";

export type Theme = (typeof colors)["light"] & { dark: boolean };

export function useTheme(): Theme {
  const dark = useColorScheme() === "dark";
  return { ...colors[dark ? "dark" : "light"], dark };
}

// Fontes do design: Newsreader nos títulos e Plus Jakarta Sans no resto.
export const fonts = {
  serif: "Newsreader_500Medium",
  serifRegular: "Newsreader_400Regular",
  serifSemi: "Newsreader_600SemiBold",
  sans: "PlusJakartaSans_400Regular",
  sansMedium: "PlusJakartaSans_500Medium",
  sansSemi: "PlusJakartaSans_600SemiBold",
  sansBold: "PlusJakartaSans_700Bold",
};

// Escala de texto igual à do Stitch (tamanho, altura de linha e espaçamento).
const ls = (em: number, size: number) => em * size;
export const type = {
  displayLgMobile: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: ls(-0.02, 34),
  },
  headlineLg: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: ls(-0.015, 36),
  },
  headlineLgMobile: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: ls(-0.015, 28),
  },
  headlineMd: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: ls(-0.01, 24),
  },
  headlineSm: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 26 },
  titleLg: { fontFamily: fonts.sansSemi, fontSize: 18, lineHeight: 24 },
  titleMd: { fontFamily: fonts.sansSemi, fontSize: 16, lineHeight: 22 },
  bodyLg: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  labelLg: {
    fontFamily: fonts.sansSemi,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: ls(0.02, 13),
  },
  labelSm: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: ls(0.04, 11),
  },
} satisfies Record<string, TextStyle>;

// Sombra suave dos cards (no Android, a elevação faz o papel).
export function cardShadow(t: Theme, strength: "card" | "post" = "card") {
  return Platform.select({
    web: {
      boxShadow:
        strength === "post"
          ? `0 4px 20px ${t.shadow}`
          : `0 2px 12px ${t.shadow}`,
    },
    default: {
      shadowColor: "#1B1C1A",
      shadowOpacity: t.dark ? 0.25 : 0.04,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
    },
  }) as object;
}
