import { alpha, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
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
                <CircularProgress />
                <Typography mt={2}>Setting up your owner profile…</Typography>
            </Centered>
        );
    }

    if (isError) {
        return (
            <Centered>
                <Paper sx={{ p: 3 }}>
                    <Stack spacing={2}>
                        <Typography>We couldn’t complete your owner setup.</Typography>
                        <Button startIcon={<RefreshIcon />} onClick={() => reset()} variant="contained">
                            Try again
                        </Button>
                    </Stack>
                </Paper>
            </Centered>
        );
    }

    return <OwnerDashboardPage />;
}

function Centered({ children }: { children: React.ReactNode }) {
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
