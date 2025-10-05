// src/owner/OwnerApp.tsx (or wherever your Owner Console lives)
import { useEffect, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';

const API = import.meta.env.VITE_API_URL!;

export default function OwnerApp() {
    const { keycloak } = useKeycloak();
    const [ensured, setEnsured] = useState(false);
    const [err, setErr] = useState<string | null>(null);

    useEffect(() => {
        const run = async () => {
            try {
                await keycloak.updateToken(30);
                const res = await fetch(`${API}/owners/me/ensure`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${keycloak.token}`,
                    },
                });
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(`ensure failed: ${res.status} ${text}`);
                }
                setEnsured(true);
            } catch (e: any) {
                setErr(e?.message ?? String(e));
            }
        };
        run();
    }, [keycloak]);

    if (err) return <div style={{color:'tomato'}}>Ensure failed: {err}</div>;
    if (!ensured) return <div>Preparing your workspace…</div>;

    return (
        <div>
            {/* your actual owner dashboard UI here */}
            Owner dashboard loaded.
        </div>
    );
}
