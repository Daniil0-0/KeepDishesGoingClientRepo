import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import StartAsOwnerButton from './components/StartAsOwnerButton';
import { useKeycloak } from '@react-keycloak/web';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import LocalDiningIcon from '@mui/icons-material/LocalDining';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';

import {
    alpha,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Divider,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';

const palette = {
    ink: '#5D688A',
    blush: '#F7A5A5',
    sorbet: '#FFDBB6',
    cream: '#FFF2EF',
};

const heroHighlights = [
    {
        icon: <RestaurantMenuIcon />,
        title: 'Curated restaurants',
        caption: 'Browse chef-led kitchens with bold seasonal menus.',
    },
    {
        icon: <LocalDiningIcon />,
        title: 'Owner cockpit',
        caption: 'Launch dishes, tweak hours and sync with guests instantly.',
    },
    {
        icon: <TipsAndUpdatesIcon />,
        title: 'Realtime insights',
        caption: 'See what is trending before the dinner rush hits.',
    },
];

export default function HomeLanding() {
    const navigate = useNavigate();
    const { keycloak, initialized } = useKeycloak();

    const username =
        (keycloak.tokenParsed?.preferred_username as string) ||
        (keycloak.tokenParsed?.email as string) ||
        '';

    const signOut = () => {
        keycloak.logout({ redirectUri: `${window.location.origin}/` });
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
                background: `radial-gradient(circle at 0% 0%, ${alpha(palette.blush, 0.36)} 0%, transparent 55%),
                             radial-gradient(circle at 100% 0%, ${alpha(palette.ink, 0.32)} 0%, transparent 50%),
                             linear-gradient(160deg, ${palette.cream} 0%, ${palette.sorbet} 85%)`,
            }}
        >
            <OrbCollection />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, py: { xs: 8, md: 12 } }}>
                <Stack spacing={6}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6" sx={{ letterSpacing: '0.28em', fontWeight: 800 }}>
                            KEEP DISHES GOING
                        </Typography>

                        <Paper elevation={0} sx={{ px: 2, py: 1.25, borderRadius: 999, display: 'flex', gap: 2, alignItems: 'center' }}>
                            {initialized && keycloak.authenticated ? (
                                <>
                                    <Chip label={username || 'Signed in'} color="primary" variant="outlined" />
                                    <Button
                                        size="small"
                                        variant="text"
                                        endIcon={<LogoutIcon />}
                                        onClick={signOut}
                                        sx={{ fontWeight: 600 }}
                                    >
                                        Sign out
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="secondary"
                                    onClick={() => navigate('/start-owner')}
                                >
                                    Owner sign in
                                </Button>
                            )}
                        </Paper>
                    </Stack>

                    <Grid container spacing={6} alignItems="center">
                        <Grid size={{ xs: 12, md: 7 }}>
                            <Stack spacing={4}>
                                <Stack spacing={2}>
                                    <Chip
                                        label="Where culinary ideas stay in motion"
                                        sx={{
                                            alignSelf: 'flex-start',
                                            px: 2,
                                            py: 0.75,
                                            fontWeight: 600,
                                            backgroundColor: alpha(palette.ink, 0.12),
                                            color: palette.ink,
                                        }}
                                    />
                                    <Typography
                                        variant="h1"
                                        sx={{
                                            fontSize: { xs: 48, md: 64 },
                                            lineHeight: 1.1,
                                        }}
                                    >
                                        A pastel playground for restaurants & food lovers.
                                    </Typography>
                                    <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: 520 }}>
                                        Explore indie eateries with cinematic menus or step into the
                                        owner cockpit to orchestrate your kitchen, hours and hero dishes
                                        without missing a beat.
                                    </Typography>
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <Button
                                        size="large"
                                        variant="contained"
                                        color="primary"
                                        endIcon={<ArrowForwardIcon />}
                                        onClick={() => navigate('/customer')}
                                        sx={{ boxShadow: '0 24px 44px rgba(93,104,138,0.25)' }}
                                    >
                                        Start as customer
                                    </Button>
                                    <StartAsOwnerButton />
                                </Stack>

                                <Divider flexItem sx={{ my: 2, borderColor: alpha(palette.ink, 0.2) }} />

                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5}>
                                    {heroHighlights.map((item) => (
                                        <Card key={item.title} sx={{ flex: 1, minWidth: 220 }}>
                                            <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                                                <IconBubble>{item.icon}</IconBubble>
                                                <Typography variant="subtitle1">{item.title}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {item.caption}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </Stack>
                            </Stack>
                        </Grid>

                        <Grid size={{ xs: 12, md: 5 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: { xs: 3, md: 4 },
                                    position: 'relative',
                                    overflow: 'hidden',
                                    backgroundImage:
                                        `linear-gradient(160deg, ${alpha(palette.cream, 0.95)}, ${alpha(palette.blush, 0.6)})`,
                                    border: '1px solid rgba(93,104,138,0.2)',
                                }}
                            >
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        inset: 16,
                                        borderRadius: 20,
                                        border: `1px dashed ${alpha(palette.ink, 0.25)}`,
                                        pointerEvents: 'none',
                                    }}
                                />
                                <Stack spacing={3} sx={{ position: 'relative' }}>
                                    <Typography variant="overline" sx={{ letterSpacing: 4, color: alpha(palette.ink, 0.7) }}>
                                        LIVE ORDER FLOW
                                    </Typography>
                                    <Typography variant="h4" sx={{ lineHeight: 1.2 }}>
                                        Watch orders dance across your kitchen timeline.
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Owners get a multi-sensory dashboard to edit dishes, adjust
                                        prep-times and share mood boards with the service team. Customers
                                        glide through curated menus styled for every craving.
                                    </Typography>
                                    <Stack spacing={1.5}>
                                        {[
                                            'Animate prep windows with colour-coded cards.',
                                            'Set seasonal availability in one sweep.',
                                            'Instantly share updates with your crew.',
                                        ].map((line) => (
                                            <Stack key={line} direction="row" spacing={1.5} alignItems="center">
                                                <Bullet />
                                                <Typography variant="body2" color="text.primary">
                                                    {line}
                                                </Typography>
                                            </Stack>
                                        ))}
                                    </Stack>
                                </Stack>
                            </Paper>
                        </Grid>
                    </Grid>
                </Stack>
            </Container>
        </Box>
    );
}

function OrbCollection() {
    return (
        <>
            <Box
                aria-hidden
                sx={{
                    position: 'absolute',
                    width: 380,
                    height: 380,
                    top: -90,
                    left: -120,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 30% 30%, rgba(247,165,165,0.55), transparent 60%)',
                }}
            />
            <Box
                aria-hidden
                sx={{
                    position: 'absolute',
                    width: 320,
                    height: 320,
                    bottom: -120,
                    right: -80,
                    borderRadius: '45% 55% 65% 35%',
                    background: 'radial-gradient(circle at 20% 40%, rgba(93,104,138,0.5), transparent 70%)',
                }}
            />
            <Box
                aria-hidden
                sx={{
                    position: 'absolute',
                    width: 220,
                    height: 220,
                    bottom: 80,
                    left: '55%',
                    transform: 'translateX(-50%) rotate(18deg)',
                    borderRadius: '48% 52% 60% 40%',
                    background: 'linear-gradient(135deg, rgba(255,219,182,0.7), rgba(247,165,165,0.4))',
                    filter: 'blur(0.2px)',
                }}
            />
        </>
    );
}

function IconBubble({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                background: alpha('#5D688A', 0.12),
                color: '#5D688A',
            }}
        >
            {children}
        </Box>
    );
}

function Bullet() {
    return (
        <Box
            sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #5D688A, #F7A5A5)',
                boxShadow: '0 0 0 4px rgba(93,104,138,0.15)',
            }}
        />
    );
}
