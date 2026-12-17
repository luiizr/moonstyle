import { Platform } from 'react-native';

const PRODUCTION_API = 'https://moonstyle-api.vercel.app';

// Endereço da API.
// - No celular: a API publicada (ou EXPO_PUBLIC_API_URL, para testar uma API local).
// - Na versão web publicada: o próprio site, que repassa /api para a API (app/vercel.json).
//   Assim o login usa cookies do mesmo domínio.
function resolveApiUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const { hostname, origin } = window.location;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') return origin;
  }
  return PRODUCTION_API;
}

export const API_URL = resolveApiUrl();
