import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { useKeycloak } from "@react-keycloak/web";
import {
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Skeleton,
    Stack,
    Typography,
    Button,
} from "@mui/material";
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
        // build quick lookup map by day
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

    return (
        <Box sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="h5">{data.name}</Typography>
                <IconButton onClick={() => void fetchMe()} size="small" title="Refresh">
                    <RefreshIcon />
                </IconButton>
            </Stack>

            <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={7}>
                            <Typography variant="subtitle2" color="text.secondary">
                                Address
                            </Typography>
                            <Typography sx={{ mb: 1 }}>{address}</Typography>

                            <Typography variant="subtitle2" color="text.secondary">
                                Contact
                            </Typography>
                            <Typography sx={{ mb: 1 }}>{data.contactEmail}</Typography>

                            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                                <Chip label={`Cuisine: ${data.cuisineType}`} />
                                <Chip label={`Prep: ${data.defaultPreparationTimeMinutes} min`} />
                                {/* removed ID chip on purpose */}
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
                        </Grid>

                        <Grid item xs={12} md={5}>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                                Opening hours
                            </Typography>
                            <OpeningHours value={data.openingHours ?? []} />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                <Button
                    variant="outlined"
                    onClick={() => {
                        window.location.href = "/owner";
                    }}
                >
                    Back to dashboard
                </Button>
                <Button
                    variant="contained"
                    onClick={() => {
                        window.location.href = `/owner/restaurants/${data.id}/edit`;
                    }}
                >
                    Edit restaurant
                </Button>
            </Stack>
        </Box>
    );
}
