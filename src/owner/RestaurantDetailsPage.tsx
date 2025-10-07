import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import {
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
    Button,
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
    day: DayKey;               // server sends java.time.DayOfWeek -> uppercase string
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
            setErr("VITE_API_URL is not set. Create .env with VITE_API_URL=http://localhost:8080[/api]");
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

    const OpeningHours: React.FC<{ value: DailyOpeningHoursResponse[] }> = ({ value }) => {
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
            <Box sx={{ p: 3 }}>
                <Skeleton variant="text" width={280} height={42} />
                <Skeleton variant="rectangular" height={180} sx={{ mt: 2, borderRadius: 2 }} />
            </Box>
        );
    }

    if (err) {
        return (
            <Box sx={{ p: 3, color: "tomato" }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="h6">Error</Typography>
                    <IconButton onClick={() => void fetchMe()} size="small" title="Refresh">
                        <RefreshIcon />
                    </IconButton>
                </Stack>
                <Typography sx={{ mt: 1 }}>{err}</Typography>
                <Button
                    sx={{ mt: 2 }}
                    variant="contained"
                    onClick={() => {
                        window.location.href = "/owner/create-restaurant";
                    }}
                >
                    Create a restaurant
                </Button>
            </Box>
        );
    }

    if (!data) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography>No restaurant found for your account.</Typography>
                <Button
                    sx={{ mt: 2 }}
                    variant="contained"
                    onClick={() => {
                        window.location.href = "/owner/create-restaurant";
                    }}
                >
                    Create a restaurant
                </Button>
            </Box>
        );
    }

    const stats = [
        { label: "Today's orders", value: "24", helper: "+12% vs yesterday" },
        { label: "Draft dishes", value: "3", helper: "Review before publishing" },
        { label: "Avg. prep time", value: `${data.defaultPreparationTimeMinutes} min`, helper: "Target: 18 min" },
    ];

    const highlights = [
        {
            title: "Top dish of the week",
            description: "Truffle risotto sold 18 times – guests love its umami punch.",
        },
        {
            title: "Guest feedback",
            description: "4.8★ average rating. Guests praised the friendly service and fast takeaway handoffs.",
        },
        {
            title: "Next up",
            description: "Plan photoshoot for the new seasonal desserts before the weekend rush.",
        },
    ];

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#0f1115", minHeight: "100vh" }}>
            <Stack spacing={3}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Stack spacing={0.5}>
                        <Typography variant="h4" sx={{ color: "white", fontWeight: 600 }}>
                            {data.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                            Here is a quick overview of today's performance.
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Button
                            variant="contained"
                            color="secondary"
                            onClick={() => navigate(`/owner/restaurants/${data.id}/dishes/new`)}
                        >
                            Add dish
                        </Button>
                        <IconButton onClick={() => void fetchMe()} size="small" title="Refresh" sx={{ color: "white" }}>
                            <RefreshIcon />
                        </IconButton>
                    </Stack>
                </Stack>

                <Grid container spacing={2}>
                    {stats.map((stat) => (
                        <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
                            <Card
                                sx={{
                                    borderRadius: 3,
                                    background: "linear-gradient(135deg, rgba(76,110,245,0.14), rgba(24,28,45,0.9))",
                                    color: "white",
                                }}
                            >
                                <CardContent>
                                    <Typography variant="overline" sx={{ letterSpacing: 1.2, opacity: 0.72 }}>
                                        {stat.label}
                                    </Typography>
                                    <Typography variant="h4" sx={{ mt: 1, mb: 0.5, fontWeight: 600 }}>
                                        {stat.value}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.76 }}>
                                        {stat.helper}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Card sx={{ borderRadius: 3 }}>
                            <CardContent>
                                <Typography variant="subtitle2" color="text.secondary">
                                    Address
                                </Typography>
                                <Typography sx={{ mb: 1 }}>{address}</Typography>

                                <Typography variant="subtitle2" color="text.secondary">
                                    Contact
                                </Typography>
                                <Typography sx={{ mb: 1 }}>{data.contactEmail}</Typography>

                                <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: "wrap", gap: 1 }}>
                                    <Chip label={`Cuisine: ${data.cuisineType}`} />
                                    <Chip label={`Prep: ${data.defaultPreparationTimeMinutes} min`} />
                                </Stack>

                                {data.pictureUrls?.length ? (
                                    <>
                                        <Divider sx={{ my: 2 }} />
                                        <Typography variant="subtitle2" color="text.secondary">
                                            Pictures
                                        </Typography>
                                        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", gap: 1 }}>
                                            {data.pictureUrls.map((url, i) => (
                                                <img
                                                    key={i}
                                                    src={url}
                                                    style={{
                                                        width: 140,
                                                        height: 90,
                                                        objectFit: "cover",
                                                        borderRadius: 8,
                                                        border: "1px solid rgba(255,255,255,0.08)",
                                                    }}
                                                    alt={`restaurant-${i}`}
                                                />
                                            ))}
                                        </Stack>
                                    </>
                                ) : null}
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid size={{ xs: 12, md: 5 }}>
                        <Card sx={{ borderRadius: 3 }}>
                            <CardContent>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                                    Opening hours
                                </Typography>
                                <OpeningHours value={data.openingHours ?? []} />
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <Typography variant="subtitle1" sx={{ mb: 1 }}>
                            Highlights
                        </Typography>
                        <Grid container spacing={2}>
                            {highlights.map((item) => (
                                <Grid key={item.title} size={{ xs: 12, md: 4 }}>
                                    <Card sx={{ borderRadius: 3, height: "100%" }}>
                                        <CardContent>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                {item.title}
                                            </Typography>
                                            <Typography variant="body2" sx={{ mt: 1 }}>
                                                {item.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </CardContent>
                </Card>

                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button variant="outlined" onClick={() => navigate("/owner")}>
                        Back to dashboard
                    </Button>
                    <Button variant="contained" onClick={() => navigate(`/owner/restaurants/${data.id}/edit`)}>
                        Edit restaurant
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}
