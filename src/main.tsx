import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ReactKeycloakProvider, type Tokens } from '@react-keycloak/web';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { keycloak } from './keycloak';
import { queryClient } from './lib/queryClient';
import { setTokenProvider } from './lib/api';
import App from './App';
import theme from './theme';

// keep your existing token provider
setTokenProvider(async () => {
    await keycloak.updateToken(30);
    return keycloak.token ?? null;
});

// --- NEW: call /api/owners/me/ensure once per browser session ---
let __ownerEnsured = false;
async function ensureOwnerWithToken(token?: string | null) {
    if (!token || __ownerEnsured) return;
    __ownerEnsured = true; // prevent repeats this session
    try {
        await fetch('/api/owners/me/ensure', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: '{}',
        });
    } catch {
        // ignore; endpoint is idempotent and will run again next login
    }
}
// ----------------------------------------------------------------

ReactDOM.createRoot(document.getElementById('root')!).render(
    <ReactKeycloakProvider
        authClient={keycloak}
        initOptions={{
            onLoad: 'check-sso',            // keep your current mode
            pkceMethod: 'S256',
            checkLoginIframe: false,
            flow: 'standard',
            responseMode: 'query',
            silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        }}
        // NEW: triggers after sign-in and on token refresh
        onTokens={(tokens: Tokens) => ensureOwnerWithToken(tokens?.token)}
    >
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
                <ReactQueryDevtools initialIsOpen={false} />
            </QueryClientProvider>
        </ThemeProvider>
    </ReactKeycloakProvider>
);
