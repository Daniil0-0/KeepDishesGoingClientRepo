import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import {
    Alert,
    Box,
    Breadcrumbs,
    Button,
    Card,
    CardContent,
    Chip,
    IconButton,
    Link,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Link as RouterLink } from "react-router-dom";
const API = import.meta.env.VITE_API_URL as string;

type DishResponse = {
    id: string;
    name: string;
    type: string;
    tags: string[] | Record<string, string> | null;
    description: string | null;
    price: number | string;
    pictureUrl: string | null;
    state: string;
    inStock: boolean;
};

const formatLabel = (value: string | null | undefined) => {
    if (!value) return "";
    return value
        .toLowerCase()
        .split(/[ _-]+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
};

const toTagList = (tags: DishResponse["tags"]) => {
    if (!tags) return [] as string[];
    if (Array.isArray(tags)) return tags;
    return Object.values(tags);
};

export default function OwnerMenuPage() {
    const { keycloak, initialized } = useKeycloak();
    const ownerId = keycloak.tokenParsed?.sub
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();


    const [dishes, setDishes] = useState<DishResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);

    const euroFormatter = useMemo(
        () =>
            new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "EUR",
                minimumFractionDigits: 2,
            }),
        []
    );

    const fetchDishes = useCallback(async () => {
        if (!API) {
            setErr("VITE_API_URL is not set. Create .env with VITE_API_URL=http://localhost:8080[/api]");
            setLoading(false);
            return;
        }

        try {
            setErr(null);
            setLoading(true);
            await keycloak.updateToken(30);
            const res = await fetch(`${API}/owners/me/dishes`, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });

            if (!res.ok) {
                const text = await res.text().catch(() => "");
                throw new Error(`GET /owners/me/dishes failed: ${res.status} ${text}`);
            }

            const payload: DishResponse[] = await res.json();
            setDishes(payload ?? []);
        } catch (e: any) {
            setErr(e?.message ?? String(e));
        } finally {
            setLoading(false);
        }
    }, [keycloak]);

    useEffect(() => {
        if (!initialized) return;

        if (!keycloak.authenticated) {
            setErr("You are not authenticated");
            setLoading(false);
            return;
        }

        void fetchDishes();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialized, keycloak.authenticated]);

    const content = () => {
        if (loading) {
            return (
                <Grid container spacing={2}>
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <Grid key={idx} size={{ xs: 12, md: 6 }}>
                            <Card sx={{ borderRadius: 3, bgcolor: "rgba(22,27,34,0.9)" }}>
                                <CardContent>
                                    <Skeleton variant="text" width="60%" height={28} sx={{ bgcolor: "rgba(255,255,255,0.12)" }} />
                                    <Skeleton variant="text" width="40%" height={24} sx={{ bgcolor: "rgba(255,255,255,0.12)", mt: 1 }} />
                                    <Skeleton
                                        variant="rectangular"
                                        height={96}
                                        sx={{ mt: 2, borderRadius: 2, bgcolor: "rgba(255,255,255,0.08)" }}
                                    />
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            );
        }

        if (err) {
            return (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => void fetchDishes()}>
                            Retry
                        </Button>
                    }
                >
                    {err}
                </Alert>
            );
        }

        if (!dishes.length) {
            return (
                <Card sx={{ borderRadius: 3, background: "linear-gradient(135deg,#1b2735,#090a0f)", color: "white" }}>
                    <CardContent>
                        <Typography variant="h6">No dishes yet</Typography>
                        <Typography sx={{ mt: 1, color: "rgba(255,255,255,0.75)" }}>
                            Start building your menu by adding your signature dishes.
                        </Typography>
                        {id && (
                            <Button
                                sx={{ mt: 2 }}
                                variant="contained"
                                color="secondary"
                                onClick={() => navigate(`/owner/restaurants/${id}/dishes/new`)}
                            >
                                Add your first dish
                            </Button>
                        )}
                    </CardContent>
                </Card>
            );
        }

        return (
            <Grid container spacing={2}>
                {dishes.map((dish) => {
                    const priceNumber = typeof dish.price === "number" ? dish.price : Number(dish.price);
                    const formattedPrice = Number.isFinite(priceNumber) ? euroFormatter.format(priceNumber) : String(dish.price);
                    const tags = toTagList(dish.tags);

                    return (
                        <Grid key={dish.id} size={{ xs: 12, md: 6 }}>
                            <Card
                                sx={{
                                    borderRadius: 3,
                                    background: "linear-gradient(135deg, rgba(76,110,245,0.18), rgba(24,28,45,0.92))",
                                    color: "white",
                                    overflow: "hidden",
                                }}
                            >
                                <CardContent>
                                    <Stack spacing={1.5}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                {dish.name}
                                            </Typography>
                                            <Typography variant="h6" sx={{ color: "#a6f0c6" }}>
                                                {formattedPrice}
                                            </Typography>
                                        </Stack>

                                        <Typography sx={{ color: "rgba(255,255,255,0.78)" }}>
                                            {dish.description?.trim() || "This dish doesn’t have a description yet."}
                                        </Typography>

                                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                                            <Chip label={formatLabel(dish.type)} size="small" color="secondary" variant="outlined" />
                                            {tags.map((tag) => (
                                                <Chip key={tag} label={formatLabel(tag)} size="small" variant="outlined" />
                                            ))}
                                        </Stack>

                                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                                            <Chip
                                                label={formatLabel(dish.state)}
                                                size="small"
                                                color={dish.state === "PUBLISHED" ? "success" : "default"}
                                            />
                                            <Chip
                                                label={dish.inStock ? "In stock" : "Out of stock"}
                                                size="small"
                                                color={dish.inStock ? "success" : "warning"}
                                            />
                                        </Stack>

                                        {dish.pictureUrl ? (
                                            <Box
                                                component="img"
                                                src={dish.pictureUrl}
                                                alt={`${dish.name} picture`}
                                                sx={{
                                                    mt: 1,
                                                    width: "100%",
                                                    height: 180,
                                                    borderRadius: 2,
                                                    objectFit: "cover",
                                                    border: "1px solid rgba(255,255,255,0.12)",
                                                }}
                                            />
                                        ) : null}
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>
        );
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#0f1115", minHeight: "100vh" }}>
            <Stack spacing={3} maxWidth={1080} mx="auto">
                <Breadcrumbs sx={{ color: "rgba(255,255,255,0.72)" }}>
                    <Link
                        underline="hover"
                        color="inherit"
                        component="button"
                        onClick={() => navigate("/owner")}
                        sx={{ cursor: "pointer" }}
                    >
                        Owner console
                    </Link>
                    {id && (
                        <Link
                            underline="hover"
                            color="inherit"
                            component="button"
                            onClick={() => navigate(`/owner/restaurants/${id}`)}
                            sx={{ cursor: "pointer" }}
                        >
                            Restaurant dashboard
                        </Link>
                    )}
                    <Typography
                        component={RouterLink}
                        to={`/owner/${ownerId}/menu`}
                        color="white"
                        sx={{ textDecoration: "none", cursor: "pointer" }}
                    >
                        Menu
                    </Typography>
                </Breadcrumbs>

                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack spacing={0.5}>
                        <Typography variant="h4" sx={{ color: "white", fontWeight: 600 }}>
                            Menu overview
                        </Typography>
                        <Typography sx={{ color: "rgba(255,255,255,0.7)" }}>
                            Browse every dish you have created and keep your offering in sync.
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                        {id && (
                            <Button
                                variant="contained"
                                color="secondary"
                                onClick={() => navigate(`/owner/restaurants/${id}/dishes/new`)}
                            >
                                Add dish
                            </Button>
                        )}
                        <IconButton
                            onClick={() => void fetchDishes()}
                            size="small"
                            title="Refresh"
                            sx={{ color: "white", border: "1px solid rgba(255,255,255,0.24)", borderRadius: 2 }}
                        >
                            <RefreshIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                </Stack>

                {content()}
            </Stack>
        </Box>
    );
}
