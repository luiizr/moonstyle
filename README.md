# MoonStyle

App de treino gratuito, em português.

- `app/`: aplicativo mobile (Expo, iOS e Android)
- `api/`: API em Express, publicada na Vercel, com banco Postgres no Neon

## API

```bash
cd api
npm install
cp .env.example .env   # preencha DATABASE_URL e BETTER_AUTH_SECRET
npm run dev            # http://localhost:3000
```

Na Vercel, o projeto usa `api` como Root Directory. A cada deploy, o `npm run build`
aplica as migrações da pasta `api/drizzle` no Neon.

Mudou o schema? Rode `npm run db:generate` e faça commit da nova migração.

## App

```bash
cd app
npm install
cp .env.example .env   # EXPO_PUBLIC_API_URL com o endereço da API
npx expo start         # abra no celular com o Expo Go
```
