import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

import { API_URL } from './api';

export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({
      scheme: 'moonstyle',
      storagePrefix: 'moonstyle',
      storage: SecureStore,
    }),
  ],
});

// Mensagens do Better Auth em português.
export function authErrorMessage(error: { code?: string; status?: number } | null | undefined) {
  const code = error?.code ?? '';
  if (code.includes('ALREADY_EXISTS')) return 'Já existe uma conta com esse e-mail.';
  if (code.includes('INVALID_EMAIL_OR_PASSWORD')) return 'E-mail ou senha incorretos.';
  if (code.includes('INVALID_EMAIL')) return 'Esse e-mail não parece válido.';
  if (code.includes('PASSWORD_TOO_SHORT')) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (error?.status === 429) return 'Muitas tentativas. Espere um pouco e tente de novo.';
  return 'Não foi possível concluir. Verifique sua conexão e tente de novo.';
}
