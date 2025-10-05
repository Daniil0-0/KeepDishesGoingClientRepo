// src/owner/OwnerRoute.tsx
import { useKeycloak } from '@react-keycloak/web';
import type {ReactNode} from "react";

export default function OwnerRoute({ children }: { children: ReactNode }) {
    const { keycloak, initialized } = useKeycloak();

    // Are we currently returning from Keycloak with params?
    const hasAuthParams =
        window.location.search.includes('code=') ||               // code flow
        window.location.search.includes('session_state=') ||
        window.location.hash.includes('access_token=') ||         // (if implicit ever sneaks in)
        window.location.hash.includes('id_token=') ||
        window.location.hash.includes('session_state=');

    if (!initialized) return null; // or a spinner

    if (!keycloak.authenticated) {
        // If we have auth params, let keycloak-js finish parsing instead of re-logging
        if (hasAuthParams) return null;

        keycloak.login({ redirectUri: window.location.href });
        return null;
    }

    return <>{children}</>;
}
