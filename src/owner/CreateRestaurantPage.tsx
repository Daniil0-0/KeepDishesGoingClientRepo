import { useState } from "react";
import {
    Box,
    Button,
    Container,
    Grid,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
import { useCreateRestaurant } from "../features/owner/hooks";
import type { CreateRestaurantInput, DayKey } from "../features/owner/api";

const DAYS: DayKey[] = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
];

export default function CreateRestaurantPage() {
    const navigate = useNavigate();
    const createRestaurant = useCreateRestaurant();

    const [values, setValues] = useState<CreateRestaurantInput>({
        name: "",
        street: "",
        number: "",
        city: "",
        zip: "",
        phone: "",
        email: "",
        website: "",
        // Minimal valid opening hours payload: all days closed
        openingHours: DAYS.map((day) => ({ day, closed: true, intervals: [] })),
    });

    function handleChange<K extends keyof CreateRestaurantInput>(
        key: K,
        v: CreateRestaurantInput[K]
    ) {
        setValues((prev) => ({ ...prev, [key]: v }));
    }

    function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        createRestaurant.mutate(values, {
            onSuccess: (created) => navigate(`/owner/restaurant/${created.id}`),
        });
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Stack direction="row" alignItems="center" spacing={1} mb={3}>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
                    Back
                </Button>
                <Typography variant="h5">Create Restaurant</Typography>
            </Stack>

            <Paper component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            label="Name"
                            value={values.name}
                            onChange={(e) => handleChange("name", e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={8}>
                        <TextField
                            label="Street"
                            value={values.street}
                            onChange={(e) => handleChange("street", e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField
                            label="Number"
                            value={values.number}
                            onChange={(e) => handleChange("number", e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={7}>
                        <TextField
                            label="City"
                            value={values.city}
                            onChange={(e) => handleChange("city", e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={5}>
                        <TextField
                            label="ZIP"
                            value={values.zip}
                            onChange={(e) => handleChange("zip", e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Phone"
                            value={values.phone ?? ""}
                            onChange={(e) => handleChange("phone", e.target.value)}
                            fullWidth
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Email"
                            type="email"
                            value={values.email ?? ""}
                            onChange={(e) => handleChange("email", e.target.value)}
                            fullWidth
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            label="Website"
                            value={values.website ?? ""}
                            onChange={(e) => handleChange("website", e.target.value)}
                            fullWidth
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <Box sx={{ borderRadius: 1, p: 2, bgcolor: "action.hover" }}>
                            <Typography variant="subtitle1" gutterBottom>
                                Opening Hours
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                For now, we’ll create the restaurant with all days closed. You can edit
                                detailed hours later in the restaurant screen.
                            </Typography>
                        </Box>
                    </Grid>

                    <Grid item xs={12}>
                        <Stack direction="row" spacing={2} justifyContent="flex-end">
                            <Button
                                type="button"
                                onClick={() => navigate(-1)}
                                disabled={createRestaurant.isPending}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<SaveIcon />}
                                disabled={createRestaurant.isPending}
                            >
                                {createRestaurant.isPending ? "Creating…" : "Create Restaurant"}
                            </Button>
                        </Stack>
                    </Grid>

                    {createRestaurant.isError && (
                        <Grid item xs={12}>
                            <Typography color="error">
                                {(createRestaurant.error as Error)?.message ?? "Creation failed."}
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </Paper>
        </Container>
    );
}
