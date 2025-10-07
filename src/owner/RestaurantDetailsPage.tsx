import * as React from "react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import {
    alpha,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Container,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import RefreshIcon from "@mui/icons-material/Refresh";

const API = import.meta.env.VITE_API_URL as string;

type DayKey =
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";

type OpeningInterval = { open: string; close: string };

type DailyOpeningHoursResponse = {
    day: DayKey;
    closed: boolean;
    intervals: OpeningInterval[];
};

type RestaurantResponse = {
    id: string;
    name: string;
    street: string;
    number: string;
    postalCode: string;
    city: string;
    country: string;
    contactEmail: string;
    pictureUrls: string[];
    defaultPreparationTimeMinutes: number;
    cuisineType: string;
    openingHours: DailyOpeningHoursResponse[];
};

const DAYS_ORDER: DayKey[] = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
];

export default function RestaurantDetailsPage() {
    const { keycloak, initialized } = useKeycloak();
    const navigate = useNavigate();
    const [data, setData] = useState<RestaurantResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);

    const address = useMemo(() => {
        if (!data) return "";
        const parts = [
            `${data.street} ${data.number}`.trim(),
            `${data.postalCode} ${data.city}`.trim(),
            data.country,
        ].filter(Boolean);
        return parts.join(", ");
    }, [data]);

    const fetchMe = async (): Promise<void> => {
        if (!API) {
            setErr(
                "VITE_API_URL is not set. Create .env with VITE_API_URL=http://localhost:8080[/api]"
            );
            setLoading(false);
            return;
        }
        try {
            setErr(null);
            setLoading(true);
            await keycloak.updateToken(30);
            const res = await fetch(`${API}/restaurants/me`, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });
            if (!res.ok) {
                const text = await res.text().catch(() => "");
                throw new Error(`GET /restaurants/me failed: ${res.status} ${text}`);
            }
            const payload: RestaurantResponse = await res.json();
            setData(payload);
        } catch (e: any) {
            setErr(e?.message ?? String(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!initialized) return;
        if (!keycloak.authenticated) {
            setErr("You are not authenticated");
            setLoading(false);
            return;
        }
        void fetchMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialized, keycloak.authenticated]);

    const OpeningHours: React.FC<{ value: DailyOpeningHoursResponse[] }> = ({
                                                                                value,
                                                                            }) => {
        const byDay = useMemo(() => {
            const m: Partial<Record<DayKey, DailyOpeningHoursResponse>> = {};
            for (const d of value ?? []) {
                const key = (d.day as string).toUpperCase() as DayKey;
                m[key] = d;
            }
            return m;
        }, [value]);

        return (
            <List dense sx={{ py: 0 }}>
                {DAYS_ORDER.map((day) => {
                    const d = byDay[day];
                    const label =
                        !d || d.closed || (d.intervals?.length ?? 0) === 0
                            ? "Closed"
                            : d.intervals.map((r) => `${r.open} – ${r.close}`).join(", ");
                    return (
                        <ListItem key={day} sx={{ py: 0.5 }}>
                            <ListItemText
                                primaryTypographyProps={{ fontSize: 14 }}
                                secondaryTypographyProps={{ fontSize: 13 }}
                                primary={day}
                                secondary={label}
                            />
                        </ListItem>
                    );
                })}
            </List>
        );
    };

    if (loading) {
        return (
            <StatusPanel>
                <Skeleton variant="text" width={280} height={42} />
                <Skeleton
                    variant="rectangular"
                    height={180}
                    sx={{ mt: 2, borderRadius: 2 }}
                />
            </StatusPanel>
        );
    }

    if (err) {
        return (
            <StatusPanel>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="h6">We hit a snag</Typography>
                    <IconButton onClick={() => void fetchMe()} size="small" title="Refresh">
                        <RefreshIcon />
                    </IconButton>
                </Stack>
                <Typography color="text.secondary">{err}</Typography>
                <Button
                    variant="contained"
                    onClick={() => {
                        window.location.href = "/owner/create-restaurant";
                    }}
                >
                    Create a restaurant
                </Button>
            </StatusPanel>
        );
    }

    if (!data) {
        return (
            <StatusPanel>
                <Typography variant="h6">No restaurant found for your account</Typography>
                <Typography color="text.secondary">
                    Launch your first concept to unlock the dashboard.
                </Typography>
                <Button
                    variant="contained"
                    onClick={() => {
                        window.location.href = "/owner/create-restaurant";
                    }}
                >
                    Create a restaurant
                </Button>
            </StatusPanel>
        );
    }

    const stats = [
        { label: "Today's orders", value: "24", helper: "+12% vs yesterday" },
        { label: "Draft dishes", value: "3", helper: "Review before publishing" },
        {
            label: "Avg. prep time",
            value: `${data.defaultPreparationTimeMinutes} min`,
            helper: "Target: 18 min",
        },
    ];

    const highlights = [
        {
            title: "Top dish of the week",
            description: "Truffle risotto sold 18 times – guests love its umami punch.",
        },
        {
            title: "Guest feedback",
            description:
                "4.8★ average rating. Guests praised the friendly service and fast takeaway handoffs.",
        },
        {
            title: "Next up",
            description:
                "Plan photoshoot for the new seasonal desserts before the weekend rush.",
        },
    ];

    return (
        <Box
            sx={{
                minHeight: "100vh",
                py: { xs: 6, md: 8 },
                background:
                    `radial-gradient(circle at 10% 0%, ${alpha("#F7A5A5", 0.25)} 0, transparent 55%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.92), rgba(255,219,182,0.6))`,
            }}
        >
            <Container maxWidth="lg">
                <Stack spacing={4}>
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        alignItems={{ xs: "flex-start", md: "center" }}
                        justifyContent="space-between"
                        spacing={3}
                    >
                        <Stack spacing={0.5}>
                            <Typography variant="h4">{data.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Here is a quick overview of today's performance.
                            </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Button
                                variant="contained"
                                color="secondary"
                                onClick={() =>
                                    navigate(`/owner/restaurants/${data.id}/dishes/new`)
                                }
                            >
                                Add dish
                            </Button>
                            <IconButton
                                onClick={() => void fetchMe()}
                                size="small"
                                title="Refresh"
                            >
                                <RefreshIcon />
                            </IconButton>
                        </Stack>
                    </Stack>

                    <Grid container spacing={3}>
                        {stats.map((stat) => (
                            <Grid key={stat.label} xs={12} sm={4}>
                                <Card
                                    sx={{
                                        background:
                                            "linear-gradient(135deg, rgba(255,242,239,0.9), rgba(247,165,165,0.45))",
                                        border: "1px solid rgba(93,104,138,0.18)",
                                    }}
                                >
                                    <CardContent>
                                        <Typography
                                            variant="overline"
                                            sx={{ letterSpacing: 1.2, color: alpha("#5D688A", 0.7) }}
                                        >
                                            {stat.label}
                                        </Typography>
                                        <Typography
                                            variant="h4"
                                            sx={{ mt: 1, mb: 0.5, fontWeight: 600 }}
                                        >
                                            {stat.value}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {stat.helper}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>

                    <Grid container spacing={3}>
                        <Grid xs={12} md={7}>
                            <Card>
                                <CardContent>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Address
                                    </Typography>
                                    <Typography sx={{ mb: 1 }}>{address}</Typography>

                                    <Typography variant="subtitle2" color="text.secondary">
                                        Contact
                                    </Typography>
                                    <Typography sx={{ mb: 1 }}>{data.contactEmail}</Typography>

                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        sx={{ mb: 1, flexWrap: "wrap", gap: 1 }}
                                    >
                                        <Chip
                                            label={`Cuisine: ${data.cuisineType}`}
                                            variant="outlined"
                                        />
                                        <Chip
                                            label={`Prep: ${data.defaultPreparationTimeMinutes} min`}
                                            variant="outlined"
                                        />
                                    </Stack>

                                    {data.pictureUrls?.length ? (
                                        <>
                                            <Divider
                                                sx={{ my: 2, borderColor: alpha("#5D688A", 0.2) }}
                                            />
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Pictures
                                            </Typography>
                                            <Stack
                                                direction="row"
                                                spacing={1}
                                                sx={{ mt: 1, flexWrap: "wrap", gap: 1 }}
                                            >
                                                {data.pictureUrls.map((url, i) => (
                                                    <Box
                                                        key={i}
                                                        component="img"
                                                        src={url}
                                                        alt={`restaurant-${i}`}
                                                        sx={{
                                                            width: 140,
                                                            height: 90,
                                                            objectFit: "cover",
                                                            borderRadius: 2,
                                                            border: "1px solid rgba(93,104,138,0.18)",
                                                        }}
                                                    />
                                                ))}
                                            </Stack>
                                        </>
                                    ) : null}
                                </CardContent>
                            </Card>
                        </Grid>

                        <Grid xs={12} md={5}>
                            <Card>
                                <CardContent>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                        sx={{ mb: 1 }}
                                    >
                                        Opening hours
                                    </Typography>
                                    <OpeningHours value={data.openingHours ?? []} />
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                Highlights
                            </Typography>
                            <Grid container spacing={3}>
                                {highlights.map((item) => (
                                    <Grid key={item.title} xs={12} md={4}>
                                        <Card sx={{ height: "100%", background: alpha("#FFF2EF", 0.85) }}>
                                            <CardContent
                                                sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                                            >
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    {item.title}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {item.description}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </CardContent>
                    </Card>

                    <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={() => navigate("/owner")}
                            sx={{ borderColor: alpha("#5D688A", 0.4) }}
                        >
                            Back to dashboard
                        </Button>
                        <Button
                            variant="contained"
                            onClick={() => navigate(`/owner/restaurants/${data.id}/edit`)}
                        >
                            Edit restaurant
                        </Button>
                    </Stack>
                </Stack>
            </Container>
        </Box>
    );
}

function StatusPanel({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 2,
                background:
                    `radial-gradient(circle at 20% 0%, ${alpha("#F7A5A5", 0.25)} 0, transparent 55%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.92), rgba(255,219,182,0.6))`,
            }}
        >
            <Card sx={{ maxWidth: 520, width: "100%" }}>
                <CardContent sx={{ p: 4 }}>
                    <Stack spacing={2}>{children}</Stack>
                </CardContent>
            </Card>
        </Box>
    );
}
