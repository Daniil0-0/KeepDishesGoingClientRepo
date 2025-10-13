import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { useKeycloak } from '@react-keycloak/web';
import { useNavigate } from 'react-router-dom';
import StartAsOwnerButton from './components/StartAsOwnerButton';

export default function HomeLanding() {
    const navigate = useNavigate();
    const { keycloak, initialized } = useKeycloak();

    const username =
        (keycloak.tokenParsed?.preferred_username as string) ||
        (keycloak.tokenParsed?.email as string) ||
        '';

    const signedIn = initialized && keycloak.authenticated;

    const signOut = () => {
        keycloak.logout({ redirectUri: `${window.location.origin}/` });
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', px: 2 }}>
            <Container maxWidth="sm">
                <Stack spacing={3}>
                    <Typography variant="h4">Keep Dishes Going</Typography>
                    <Typography variant="body1" color="text.secondary">
                        Simple tools for managing a restaurant menu.
                    </Typography>

                    {signedIn ? (
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2">{username || 'Signed in'}</Typography>
                            <Button variant="outlined" size="small" onClick={signOut}>
                                Sign out
                            </Button>
                        </Stack>
                    ) : (
                        <Button
                            variant="outlined"
                            size="small"
                            disabled={!initialized}
                            onClick={() => navigate('/start-owner')}
                        >
                            Owner sign in
                        </Button>
                    )}

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                        <Button variant="contained" onClick={() => navigate('/customer')}>
                            Browse as guest
                        </Button>
                        <StartAsOwnerButton />
                    </Stack>
                </Stack>
            </Container>
        </Box>
    );
}
