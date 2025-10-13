import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import OwnerDashboardPage from './OwnerDashboardPage';
import { useEnsureOwner } from '../features/owner/hooks';
import { useEffect } from 'react';
import { useKeycloak } from '@react-keycloak/web';

export default function OwnerApp() {
    const { keycloak } = useKeycloak();
    const { mutate, isPending, isError, error, reset } = useEnsureOwner();

    useEffect(() => {
        if (keycloak.authenticated) mutate();
    }, [keycloak.authenticated, mutate]);

    if (isPending) {
        return (
            <Centered>
                <CircularProgress size={24} />
                <Typography variant="body2">Preparing owner area…</Typography>
            </Centered>
        );
    }

    if (isError) {
        return (
            <Centered>
                <Typography color="error" sx={{ mb: 1 }}>
                    {(error as Error)?.message ?? 'Setup failed.'}
                </Typography>
                <Button variant="contained" onClick={() => reset()}>
                    Try again
                </Button>
            </Centered>
        );
    }

    return <OwnerDashboardPage />;
}

function Centered({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
            <Stack spacing={1} alignItems="center">
                {children}
            </Stack>
        </Box>
    );
}
