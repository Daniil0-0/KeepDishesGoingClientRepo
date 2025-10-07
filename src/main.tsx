import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { keycloak } from './keycloak';
import App from './App';
import theme from './theme';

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
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </ThemeProvider>
    </ReactKeycloakProvider>
);
