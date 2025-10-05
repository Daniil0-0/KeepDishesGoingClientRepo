import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import { keycloak } from './keycloak';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <ReactKeycloakProvider
        authClient={keycloak}
        initOptions={{
            onLoad: 'check-sso',
            pkceMethod: 'S256',
            checkLoginIframe: false,
            flow: 'standard',          // <—
            responseMode: 'query',     // <—
            silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        }}
    >
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </ReactKeycloakProvider>
);
