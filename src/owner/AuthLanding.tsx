import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { useKeycloak } from '@react-keycloak/web';

export default function AuthLanding() {
    const { keycloak, initialized } = useKeycloak();
    const afterAuthUri = `${window.location.origin}/owner/create-restaurant`;

    const signIn = () => {
        if (!initialized) return;
        keycloak.login({ redirectUri: afterAuthUri });
    };

    const signUp = async () => {
        if (!initialized) return;
        if (keycloak.authenticated) {
            await keycloak.logout({ redirectUri: `${window.location.origin}/start-owner` });
        }
        keycloak.register({ redirectUri: afterAuthUri });
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', px: 2 }}>
            <Container maxWidth="sm">
                <Stack spacing={3}>
                    <Typography variant="h5">Owner access</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Sign in with Keycloak to manage your restaurant.
                    </Typography>
                    <Stack spacing={1}>
                        <Button variant="contained" onClick={signIn} disabled={!initialized}>
                            Sign in
                        </Button>
                        <Button variant="outlined" onClick={signUp} disabled={!initialized}>
                            Create account
                        </Button>
                    </Stack>
                </Stack>
            </Container>
        </Box>
    );
}
