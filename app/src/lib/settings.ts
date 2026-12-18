import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePref = 'auto' | 'light' | 'dark';

type Settings = { theme: ThemePref; setTheme: (t: ThemePref) => void };

// Força claro/escuro no app inteiro, ou volta a seguir o celular.
export function applyTheme(pref: ThemePref) {
  const set = (Appearance as { setColorScheme?: (s: 'light' | 'dark' | 'unspecified' | null) => void }).setColorScheme;
  set?.(pref === 'auto' ? 'unspecified' : pref);
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      theme: 'auto',
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: 'stride-settings',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state && applyTheme(state.theme),
    },
  ),
);
