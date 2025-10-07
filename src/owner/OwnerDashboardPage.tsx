import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    alpha,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Divider,
    Stack,
    Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import TimelineIcon from '@mui/icons-material/Timeline';
import PaletteIcon from '@mui/icons-material/Palette';
import OwnerTopBar from "./OwnerTopBar.tsx";

const moodboard = [
    { label: "Tonight's vibe", description: 'Soft jazz, pastel plating, 3-course tasting.' },
    { label: 'Prep cues', description: 'Batch focaccia at 16:00 • Chill rosé at 6°C.' },
    { label: 'Team pulse', description: 'Floor fully staffed, pastry staging new sorbet.' },
];

export default function OwnerDashboardPage() {
    const navigate = useNavigate();

    return (

        <Box
            sx={{
                minHeight: '100vh',
                py: { xs: 6, md: 10 },
                background:
                    `radial-gradient(circle at 0% 0%, ${alpha('#F7A5A5', 0.32)} 0, transparent 50%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.92), rgba(255,219,182,0.6))`,
            }}
        >
            <OwnerTopBar />

            <Container maxWidth="lg">
                <Stack spacing={4}>
                    <Card
                        sx={{
                            p: { xs: 3, md: 4 },
                            background: 'linear-gradient(135deg, rgba(255,242,239,0.8), rgba(247,165,165,0.45))',
                        }}
                    >
                        <Stack
                            direction={{ xs: 'column', md: 'row' }}
                            spacing={3}
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Stack spacing={1.5}>
                                <Chip
                                    label="Owner dashboard"
                                    sx={{
                                        alignSelf: 'flex-start',
                                        backgroundColor: alpha('#5D688A', 0.12),
                                        color: '#5D688A',
                                        fontWeight: 600,
                                        px: 1.5,
                                    }}
                                />
                                <Typography variant="h4" sx={{ lineHeight: 1.2 }}>
                                    Welcome back. Let’s keep the dishes going.
                                </Typography>
                                <Typography color="text.secondary" sx={{ maxWidth: 520 }}>
                                    Launch a new restaurant profile, curate dishes or review the evening
                                    moodboard before doors open.
                                </Typography>
                            </Stack>

                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Button
                                    variant="outlined"
                                    onClick={() => navigate('/owner/restaurant')} // 👈 route that renders RestaurantDetailsPage
                                >
                                    Restaurant details
                                </Button>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    startIcon={<AddBusinessIcon />}
                                    onClick={() => navigate('/owner/create-restaurant')}
                                    sx={{ whiteSpace: 'nowrap' }}
                                >
                                    Create restaurant
                                </Button>
                            </Stack>
                        </Stack>
                    </Card>

                    <Grid container spacing={3}>
                        <Grid xs={12} md={4}>
                            <Card>
                                <CardContent>
                                    <Stack spacing={2}>
                                        <Typography variant="overline" sx={{ letterSpacing: 2 }}>
                                            Momentum
                                        </Typography>
                                        <Typography variant="h3">+18%</Typography>
                                        <Typography color="text.secondary">
                                            Week-on-week growth in returning guests. Keep the cadence steady!
                                        </Typography>
                                        <Divider sx={{ borderStyle: 'dashed', borderColor: alpha('#5D688A', 0.2) }} />
                                        <Stack spacing={1}>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <TimelineIcon color="primary" />
                                                <Typography variant="body2">Service pace: 8 min average fire time</Typography>
                                            </Stack>
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <PaletteIcon color="secondary" />
                                                <Typography variant="body2">Seasonal menu edit saved 2h prep</Typography>
                                            </Stack>
                                        </Stack>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid xs={12} md={8}>
                            <Card>
                                <CardContent>
                                    <Stack spacing={2.5}>
                                        <Typography variant="subtitle1">Tonight’s moodboard</Typography>
                                        <Grid container spacing={2}>
                                            {moodboard.map((item) => (
                                                <Grid key={item.label} xs={12} sm={4}>
                                                    <PaperVariant>
                                                        <Typography variant="subtitle2">{item.label}</Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {item.description}
                                                        </Typography>
                                                    </PaperVariant>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Stack>
            </Container>
        </Box>
    );
}

function PaperVariant({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                borderRadius: 18,
                p: 2.5,
                height: '100%',
                background: alpha('#FFF2EF', 0.85),
                border: '1px solid rgba(93,104,138,0.14)',
                boxShadow: '0 18px 32px rgba(93,104,138,0.12)',
            }}
        >
            {children}
        </Box>
    );
}
