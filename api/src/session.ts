import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';

import { auth } from './auth.js';

type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

declare module 'express-serve-static-core' {
  interface Request {
    session?: Session;
  }
}

// Bloqueia a rota para quem não está logado.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) {
    res.status(401).json({ error: 'Faça login para continuar.' });
    return;
  }
  req.session = session;
  next();
}
