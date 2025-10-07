import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";
import {
    Alert,
    Box,
    Breadcrumbs,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Link,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

const API = import.meta.env.VITE_API_URL as string;

type RestaurantSummary = {
    id: string;
    name: string;
    cuisineType: string;
    city: string;
};

type DishFormState = {
    name: string;
    type: string;
    tagsCsv: string;
    description: string;
    price: string;
    pictureUrl: string;
};

const DISH_TYPES = [
    "STARTER",
    "MAIN",
    "DESSERT",
    "SIDE",
    "DRINK",
];

export default function CreateDishPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { keycloak } = useKeycloak();
    const [restaurant, setRestaurant] = useState<RestaurantSummary | null>(null);
    const [loadingRestaurant, setLoadingRestaurant] = useState(true);
    const [err, setErr] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState<DishFormState>({
        name: "Signature Pasta",
        type: "MAIN",
        tagsCsv: "VEGETARIAN, SEASONAL",
        description: "Rich tomato sauce, basil oil, toasted pine nuts, parmesan flakes.",
        price: "14.90",
        pictureUrl: "https://images.unsplash.com/photo-1473093226795-af9932fe5856",
    });

    useEffect(() => {
        if (!API || !id) {
            setErr("Missing configuration or restaurant id");
            setLoadingRestaurant(false);
            return;
        }

        const fetchRestaurant = async () => {
            try {
                setErr(null);
                setLoadingRestaurant(true);
                await keycloak.updateToken(30);
                const res = await fetch(`${API}/restaurants/me`, {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${keycloak.token}`,
                    },
                });

                if (!res.ok) {
                    const text = await res.text().catch(() => "");
                    throw new Error(`GET /restaurants/me -> ${res.status} ${text}`);
                }

                const payload: RestaurantSummary = await res.json();
                if (id && payload.id !== id) {
                    setErr("This restaurant does not belong to your account.");
                    setRestaurant(null);
                } else {
                    setRestaurant(payload);
                }
            } catch (e: any) {
                setErr(e?.message ?? String(e));
            } finally {
                setLoadingRestaurant(false);
            }
        };

        void fetchRestaurant();
    }, [id, keycloak]);

    const tagsPreview = useMemo(() => {
        return form.tagsCsv
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
    }, [form.tagsCsv]);

    const handleChange = (field: keyof DishFormState) => (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!API) {
            setErr("VITE_API_URL is not configured");
            return;
        }

        try {
            setSaving(true);
            setSuccess(null);
            setErr(null);

            const tags = form.tagsCsv
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((t) => t.toUpperCase().replace(/\s+/g, "_"));

            const priceNumber = Number(form.price);
            if (Number.isNaN(priceNumber)) {
                throw new Error("Price must be a number");
            }

            await keycloak.updateToken(30);
            const res = await fetch(`${API}/dishes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${keycloak.token}`,
                },
                body: JSON.stringify({
                    name: form.name,
                    type: form.type,
                    tags,
                    description: form.description,
                    price: priceNumber,
                    pictureUrl: form.pictureUrl,
                }),
            });

            if (!res.ok) {
                const text = await res.text().catch(() => "");
                throw new Error(`create dish failed: ${res.status} ${text}`);
            }

            setSuccess("Dish created successfully! Redirecting to your dashboard…");
            setTimeout(() => {
                navigate(`/owner/restaurants/${id}`);
            }, 900);
        } catch (e: any) {
            setErr(e?.message ?? String(e));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#0f1115", minHeight: "100vh" }}>
            <Stack spacing={3} maxWidth={960} mx="auto">
                <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ color: "rgba(255,255,255,0.72)" }}>
                    <Link
                        underline="hover"
                        color="inherit"
                        component="button"
                        onClick={() => navigate("/owner")}
                        sx={{ cursor: "pointer" }}
                    >
                        Owner console
                    </Link>
                    <Link
                        underline="hover"
                        color="inherit"
                        component="button"
                        onClick={() => navigate(`/owner/restaurants/${id}`)}
                        sx={{ cursor: "pointer" }}
                    >
                        Restaurant dashboard
                    </Link>
                    <Typography color="white">Add dish</Typography>
                </Breadcrumbs>

                <Typography variant="h4" sx={{ color: "white", fontWeight: 600 }}>
                    Create a new dish
                </Typography>

                {restaurant && (
                    <Card sx={{ borderRadius: 3, background: "linear-gradient(135deg,#1b2735,#090a0f)" }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="rgba(255,255,255,0.62)" sx={{ textTransform: "uppercase", letterSpacing: 1 }}>
                                {restaurant.cuisineType} cuisine
                            </Typography>
                            <Typography variant="h5" sx={{ color: "white", mt: 0.5 }}>
                                {restaurant.name}
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.75)", mt: 1 }}>
                                Serving happy guests in {restaurant.city}
                            </Typography>
                        </CardContent>
                    </Card>
                )}

                {err && <Alert severity="error">{err}</Alert>}
                {success && <Alert severity="success">{success}</Alert>}

                <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                        <form onSubmit={handleSubmit}>
                            <Stack spacing={3}>
                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, md: 7 }}>
                                        <TextField
                                            label="Dish name"
                                            value={form.name}
                                            onChange={handleChange("name")}
                                            fullWidth
                                            required
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 5 }}>
                                        <TextField
                                            label="Type"
                                            select
                                            value={form.type}
                                            onChange={handleChange("type")}
                                            fullWidth
                                        >
                                            {DISH_TYPES.map((type) => (
                                                <MenuItem key={type} value={type}>
                                                    {type}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                </Grid>

                                <TextField
                                    label="Short description"
                                    multiline
                                    minRows={3}
                                    value={form.description}
                                    onChange={handleChange("description")}
                                    placeholder="Tell guests what makes this dish unforgettable"
                                />

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <TextField
                                            label="Tags (comma separated)"
                                            value={form.tagsCsv}
                                            onChange={handleChange("tagsCsv")}
                                            helperText="Example: spicy, gluten free, chef special"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 3 }}>
                                        <TextField
                                            label="Price (EUR)"
                                            value={form.price}
                                            onChange={handleChange("price")}
                                            type="number"
                                            inputProps={{ step: "0.10", min: 0 }}
                                            required
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 3 }}>
                                        <TextField
                                            label="Picture URL"
                                            value={form.pictureUrl}
                                            onChange={handleChange("pictureUrl")}
                                            placeholder="https://"
                                            fullWidth
                                        />
                                    </Grid>
                                </Grid>

                                {tagsPreview.length > 0 && (
                                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                                        {tagsPreview.map((tag) => (
                                            <Chip key={tag} label={tag} color="secondary" variant="outlined" />
                                        ))}
                                    </Stack>
                                )}

                                <Divider sx={{ my: 1 }} />

                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="body2" color="text.secondary">
                                        We will publish the dish as draft so you can perfect it later.
                                    </Typography>
                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            type="button"
                                            variant="text"
                                            onClick={() => navigate(-1)}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit" variant="contained" size="large" disabled={saving || loadingRestaurant}>
                                            {saving ? "Creating…" : "Create dish"}
                                        </Button>
                                    </Stack>
                                </Stack>
                            </Stack>
                        </form>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}
