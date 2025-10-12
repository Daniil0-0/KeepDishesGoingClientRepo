import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { keycloak } from './keycloak';
import { queryClient } from './lib/queryClient';
import { setTokenProvider } from './lib/api';
import App from './App';
import theme from './theme';

setTokenProvider(async () => {
    await keycloak.updateToken(30);
    return keycloak.token ?? null;
});

ReactDOM.createRoot(document.getElementById('root')!).render(
    <ReactKeycloakProvider
        authClient={keycloak}
        initOptions={{
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            checkLoginIframe: false,
            flow: 'standard',
            responseMode: 'query',
            silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        }}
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
