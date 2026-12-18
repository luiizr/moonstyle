// PRÉVIA LOCAL TEMPORÁRIA: não commitar.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import Onboarding from './(onboarding)/index';

const qc = new QueryClient();
export default function P() {
  return (
    <QueryClientProvider client={qc}>
      <Onboarding />
    </QueryClientProvider>
  );
}
