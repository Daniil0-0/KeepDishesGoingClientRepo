import Keycloak, { type KeycloakConfig } from 'keycloak-js';

const config: KeycloakConfig = {
    url: 'http://localhost:8180',     // no trailing slash is fine too
    realm: 'keepdishesgoing',
    clientId: 'keepdishesgoing-frontend',
};

let _kc: Keycloak | null = null;

// Ensure singleton across HMR/reloads
export const keycloak = (() => {
    if (!_kc) _kc = new Keycloak(config);
    return _kc;
})();
