// src/owner/OwnerApp.tsx
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { alpha, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import OwnerDashboardPage from './OwnerDashboardPage';

const API = import.meta.env.VITE_API_URL!;

export default function OwnerApp() {
    const { keycloak } = useKeycloak();
    const [ensured, setEnsured] = useState(false);
    const [err, setErr] = useState<string | null>(null);

    useEffect(() => {
        const run = async () => {
            try {
                setErr(null);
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
        void run();
    }, [keycloak]);

    if (err) {
        return (
            <StatusShell>
                <Paper sx={{ p: 5, maxWidth: 520, mx: 'auto' }}>
                    <Stack spacing={2}>
                        <Typography variant="h5">We couldn’t prepare your workspace</Typography>
                        <Typography color="text.secondary">{err}</Typography>
                        <Button
                            variant="contained"
                            startIcon={<RefreshIcon />}
                            onClick={() => window.location.reload()}
                        >
                            Try again
                        </Button>
                    </Stack>
                </Paper>
            </StatusShell>
        );
    }

    if (!ensured) {
        return (
            <StatusShell>
                <Paper sx={{ p: 5, maxWidth: 420, mx: 'auto', textAlign: 'center' }}>
                    <Stack spacing={3} alignItems="center">
                        <CircularProgress color="primary" thickness={4} />
                        <Typography variant="h6">Preparing your workspace…</Typography>
                        <Typography color="text.secondary">
                            We are syncing your owner profile and restaurants with the control centre.
                        </Typography>
                    </Stack>
                </Paper>
            </StatusShell>
        );
    }

    return <OwnerDashboardPage />;
}

function StatusShell({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `radial-gradient(circle at 20% 20%, ${alpha('#F7A5A5', 0.25)} 0, transparent 55%),` +
                    `linear-gradient(160deg, rgba(255,242,239,0.9), rgba(255,219,182,0.7))`,
                px: 2,
            }}
        >
            {children}
        </Box>
    );
}
