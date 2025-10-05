import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import StartAsOwnerButton from "./components/StartAsOwnerButton";
import { useKeycloak } from "@react-keycloak/web";
import LogoutIcon from "@mui/icons-material/Logout";

import {
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    Container,
    Stack,
    Typography,
    createTheme,
    ThemeProvider,
} from "@mui/material";
import Grid from "@mui/material/Grid";

// --- inline noise texture (encoded to avoid TSX parsing issues) ---
const NOISE_SVG = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>
     <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/></filter>
     <rect width='100%' height='100%' filter='url(#n)' opacity='0.35'/>
   </svg>`
);

export default function HomeLanding() {
    const navigate = useNavigate();
    const { keycloak, initialized } = useKeycloak();

    const username =
        (keycloak.tokenParsed?.preferred_username as string) ||
        (keycloak.tokenParsed?.email as string) ||
        "";

    const signOut = () => {
        keycloak.logout({ redirectUri: `${window.location.origin}/` });
    };

    // --- Gourmet dark theme with gold accents ---
    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: "dark",
                    primary: { main: "#C9A227" }, // gold
                    secondary: { main: "#8B5CF6" },
                    background: { default: "#0A0A0B", paper: "#121214" },
                    text: { primary: "#FFFFFF", secondary: "rgba(255,255,255,.82)" },
                },
                shape: { borderRadius: 16 },
                typography: {
                    fontFamily:
                        "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
                    h1: {
                        fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
                        fontWeight: 600,
                        letterSpacing: ".2px",
                    },
                    h2: {
                        fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
                        fontWeight: 600,
                    },
                    button: { textTransform: "none", fontWeight: 700 },
                },
                components: {
                    MuiButton: {
                        styleOverrides: {
                            root: { borderRadius: 999 },
                            containedPrimary: {
                                boxShadow: "0 8px 28px rgba(201,162,39,.25)",
                            },
                            outlinedInherit: {
                                borderColor: "rgba(255,255,255,.28)",
                                ":hover": { borderColor: "rgba(255,255,255,.5)" },
                            },
                        },
                    },
                    MuiCard: {
                        styleOverrides: {
                            root: {
                                border: "1px solid rgba(255,255,255,.08)",
                                backgroundImage: "none",
                            },
                        },
                    },
                },
            }),
        []
    );

    return (
        <ThemeProvider theme={theme}>
            <Box
                sx={{
                    width: "100%",
                    height: "100lvh",
                    minHeight: "100vh",
                    position: "relative",
                    overflow: "hidden",
                    color: "text.primary",
                    display: "flex",
                    alignItems: "center",
                    backgroundImage: `
            radial-gradient(1200px 600px at 10% 0%, rgba(201,162,39,.18) 0%, rgba(201,162,39,0) 55%),
            linear-gradient(180deg, rgba(0,0,0,.6), rgba(0,0,0,.82)),
            url(https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop)
          `,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                {/* top-right header actions */}
                <Box
                    sx={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        zIndex: 20,
                    }}
                >
                    {initialized && keycloak.authenticated ? (
                        <>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                {username ? `Signed in as ${username}` : "Signed in"}
                            </Typography>
                            <Button
                                size="small"
                                variant="outlined"
                                color="inherit"
                                startIcon={<LogoutIcon />}
                                onClick={signOut}
                                sx={{
                                    borderColor: "rgba(255,255,255,.28)",
                                    ":hover": { borderColor: "rgba(255,255,255,.6)" },
                                    backdropFilter: "blur(6px)",
                                }}
                            >
                                Sign out
                            </Button>
                        </>
                    ) : (
                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            onClick={() => navigate("/start-owner")}
                            sx={{
                                borderColor: "rgba(255,255,255,.28)",
                                ":hover": { borderColor: "rgba(255,255,255,.6)" },
                                backdropFilter: "blur(6px)",
                            }}
                        >
                            Owner sign in
                        </Button>
                    )}
                </Box>

                {/* subtle noise overlay */}
                <Box
                    aria-hidden
                    sx={{
                        pointerEvents: "none",
                        position: "absolute",
                        inset: 0,
                        opacity: 0.08,
                        backgroundImage: `url("data:image/svg+xml,${NOISE_SVG}")`,
                        backgroundSize: "auto 100%",
                        mixBlendMode: "overlay",
                    }}
                />

                {/* content container */}
                <Container
                    maxWidth="xl"
                    sx={{
                        px: { xs: 2, sm: 4, md: 6 },
                        height: "100%",
                    }}
                >
                    <Grid
                        container
                        alignItems="center"
                        sx={{ height: "100%", m: 0 }}
                        rowSpacing={0}
                        columnSpacing={{ xs: 0, md: 8 }}
                        role="presentation"
                    >
                        {/* Left: copy + CTAs */}
                        <Grid
                            container
                            alignItems="center"
                            sx={{ height: "100%", m: 0 }}
                            rowSpacing={0}
                            columnSpacing={{ xs: 0, md: 8 }}
                            role="presentation"
                        >
                            <Stack spacing={3}>
                                <Typography
                                    variant="overline"
                                    sx={{ color: "primary.main", letterSpacing: 3 }}
                                >
                                    FINE &amp; DELICIOUS FOOD
                                </Typography>
                                <Typography
                                    variant="h1"
                                    sx={{
                                        fontSize: { xs: 40, sm: 52, md: 64 },
                                        lineHeight: 1.06,
                                    }}
                                >
                                    Taste the Difference
                                </Typography>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: "text.secondary",
                                        maxWidth: 740,
                                        fontWeight: 500,
                                    }}
                                >
                                    Seasonal ingredients, honest techniques, unforgettable plates.
                                    Order as a customer or manage your restaurant as an owner.
                                </Typography>

                                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                                    <Button
                                        size="large"
                                        variant="contained"
                                        color="primary"
                                        onClick={() => navigate("/customer")}
                                    >
                                        Start as Customer
                                    </Button>
                                    <StartAsOwnerButton />
                                </Stack>
                            </Stack>
                        </Grid>

                        {/* Right: luxe role cards */}
                        <Grid
                            container
                            alignItems="center"
                            sx={{ height: "100%", m: 0 }}
                            rowSpacing={0}
                            columnSpacing={{ xs: 0, md: 8 }}
                            role="presentation"
                        >
                            <Stack spacing={3}>
                                <RoleCard
                                    title="I’m hungry — let’s order"
                                    subtitle="Explore restaurants, filter by cuisine & price, build your basket."
                                    emoji="🍽️"
                                    onClick={() => navigate("/customer")}
                                    // dark photo with warm overlay
                                    bg="url(https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop)"
                                />
                                <RoleCard
                                    title="I’m an owner — let’s manage"
                                    subtitle="Create your restaurant, control dishes, publish changes."
                                    emoji="👩‍🍳"
                                    onClick={() => navigate("/start-owner")} // go to Auth landing
                                    bg="url(https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop)"
                                />
                            </Stack>
                        </Grid>
                    </Grid>
                </Container>

                {/* thin gold divider at bottom */}
                <Box
                    aria-hidden
                    sx={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 10,
                        background:
                            "repeating-linear-gradient(90deg, rgba(201,162,39,.35) 0 12px, transparent 12px 24px)",
                    }}
                />
            </Box>
        </ThemeProvider>
    );
}

interface RoleCardProps {
    title: string;
    subtitle: string;
    emoji: string;
    onClick: () => void;
    bg: string; // background image url(...)
}

function RoleCard({ title, subtitle, emoji, onClick, bg }: RoleCardProps) {
    return (
        <Card
            variant="outlined"
            sx={{
                backgroundColor: "background.paper",
                border: "1px solid rgba(255,255,255,.1)",
                overflow: "hidden",
            }}
        >
            <CardActionArea
                onClick={onClick}
                sx={{
                    p: 2.25,
                    "&:hover .cardBg": { transform: "scale(1.02)" },
                }}
                component="div"
            >
                <Box
                    className="cardBg"
                    sx={{
                        position: "relative",
                        borderRadius: 3,
                        p: { xs: 3, sm: 4 },
                        overflow: "hidden",
                        minHeight: 150,
                        display: "flex",
                        alignItems: "center",
                        transform: "scale(1)",
                        transition: "transform .25s ease",
                        backgroundImage: `
              linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.6)),
              ${bg}
            `,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    {/* soft gold glow */}
                    <Box
                        aria-hidden
                        sx={{
                            position: "absolute",
                            inset: 0,
                            background:
                                "radial-gradient(800px 300px at 0% 0%, rgba(201,162,39,.25) 0%, transparent 55%)",
                            mixBlendMode: "soft-light",
                        }}
                    />
                    <Stack spacing={0.75} sx={{ position: "relative" }}>
                        <Typography component="div" sx={{ fontSize: 34, lineHeight: 1 }}>
                            {emoji}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800 }}>
                            {title}
                        </Typography>
                        <Typography sx={{ color: "rgba(255,255,255,.9)" }}>
                            {subtitle}
                        </Typography>
                    </Stack>
                </Box>

                <CardContent sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Button size="large" color="primary" variant="text">
                        Continue
                    </Button>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        No account needed to browse.
                    </Typography>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}
