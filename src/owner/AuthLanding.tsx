// src/owner/AuthLanding.tsx
import type { ReactNode } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import {
    alpha,
    Box,
    Button,
    Chip,
    Container,
    Divider,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import ShieldIcon from '@mui/icons-material/Shield';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

export default function AuthLanding() {
    const { keycloak, initialized } = useKeycloak();
    const afterAuthUri = `${window.location.origin}/owner/create-restaurant`;

    const logoutThen = async (next: () => void) => {
        try {
            await keycloak.logout({ redirectUri: `${window.location.origin}/start-owner` });
            setTimeout(next, 50);
        } catch {
            next();
        }
    };

    const signIn = async () => {
        if (!initialized) return;
        keycloak.login({
            redirectUri: afterAuthUri,
            prompt: 'login',
            scope: 'openid email profile',
        });
    };

    const signUp = async () => {
        if (!initialized) return;

        const goRegister = () =>
            keycloak.register({
                redirectUri: afterAuthUri,
                prompt: 'login',
                scope: 'openid email profile',
            });

        if (keycloak.authenticated) {
            await logoutThen(goRegister);
        } else {
            goRegister();
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                py: { xs: 8, md: 12 },
                background: `radial-gradient(circle at 10% 20%, ${alpha('#F7A5A5', 0.35)} 0, transparent 55%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.95), rgba(255,219,182,0.65))`,
            }}
        >
            <Container maxWidth="md">
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 4, md: 6 },
                        position: 'relative',
                        overflow: 'hidden',
                        border: '1px solid rgba(93,104,138,0.15)',
                    }}
                >
                    <Box
                        aria-hidden
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            background:
                                'radial-gradient(circle at 0% 100%, rgba(93,104,138,0.2) 0, transparent 55%),' +
                                'radial-gradient(circle at 100% 0%, rgba(247,165,165,0.25) 0, transparent 60%)',
                            opacity: 0.7,
                        }}
                    />

                    <Grid container spacing={4} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={3}>
                                <Chip
                                    label="Owner console"
                                    sx={{
                                        alignSelf: 'flex-start',
                                        backgroundColor: alpha('#5D688A', 0.12),
                                        color: '#5D688A',
                                        fontWeight: 600,
                                        px: 1.5,
                                    }}
                                />
                                <Typography variant="h4" sx={{ lineHeight: 1.2 }}>
                                    Your backstage pass to orchestrate extraordinary service.
                                </Typography>
                                <Typography variant="body1" color="text.secondary">
                                    Secure authentication is powered by Keycloak. Sign in to continue
                                    building your restaurant presence or create an account if you are
                                    opening your first digital venue.
                                </Typography>

                                <Stack spacing={2}>
                                    <Button
                                        size="large"
                                        variant="contained"
                                        endIcon={<LoginIcon />}
                                        disabled={!initialized}
                                        onClick={signIn}
                                    >
                                        Sign in
                                    </Button>
                                    <Button
                                        size="large"
                                        variant="outlined"
                                        color="primary"
                                        endIcon={<PersonAddAltIcon />}
                                        disabled={!initialized}
                                        onClick={signUp}
                                    >
                                        Create account
                                    </Button>
                                </Stack>

                                <Typography variant="caption" color="text.secondary">
                                    You’ll be redirected to our secure identity page to finish.
                                </Typography>
                            </Stack>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={3}>
                                <FeatureBlock
                                    icon={<ShieldIcon />}
                                    title="Enterprise-grade protection"
                                    description="Multi-factor ready and battle-tested for hospitality operations."
                                />
                                <Divider flexItem sx={{ borderStyle: 'dashed', borderColor: alpha('#5D688A', 0.2) }} />
                                <FeatureBlock
                                    icon={<AutoAwesomeIcon />}
                                    title="Designed for modern teams"
                                    description="Invite chefs, managers and floor staff with precise permissions."
                                />
                            </Stack>
                        </Grid>
                    </Grid>
                </Paper>
            </Container>
        </Box>
    );
}

function FeatureBlock({
    icon,
    title,
    description,
}: {
    icon: ReactNode;
    title: string;
    description: string;
}) {
    return (
        <Stack direction="row" spacing={2.5} alignItems="flex-start">
            <Box
                sx={{
                    width: 56,
                    height: 56,
                    borderRadius: '18px',
                    display: 'grid',
                    placeItems: 'center',
                    background: alpha('#5D688A', 0.12),
                    color: '#5D688A',
                }}
            >
                {icon}
            </Box>
            <Stack spacing={0.5}>
                <Typography variant="subtitle1">{title}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            </Stack>
        </Stack>
    );
}
