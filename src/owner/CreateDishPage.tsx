import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Container,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
import { useCreateDish, useMyRestaurants } from "../features/owner/hooks";
import type { CreateDishInput } from "../features/owner/api";

export default function CreateDishPage() {
    const navigate = useNavigate();
    const { data: restaurants, isLoading: restaurantsLoading } = useMyRestaurants();
    const createDish = useCreateDish();

    const firstRestaurantId = useMemo(
        () => (restaurants && restaurants[0] ? restaurants[0].id : ""),
        [restaurants]
    );

    const [values, setValues] = useState<CreateDishInput>({
        name: "",
        type: "",
        price: 0,
        description: "",
        tags: [],
        restaurantId: "",
    });

    // Default to first restaurant once loaded
    useEffect(() => {
        if (!values.restaurantId && firstRestaurantId) {
            setValues((v) => ({ ...v, restaurantId: firstRestaurantId }));
        }
    }, [firstRestaurantId, values.restaurantId]);

    function handleChange<K extends keyof CreateDishInput>(
        key: K,
        v: CreateDishInput[K]
    ) {
        setValues((prev) => ({ ...prev, [key]: v }));
    }

    function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        createDish.mutate(values, {
            onSuccess: () => navigate("/owner/menu"),
        });
    }

    // Allow user to type comma-separated tags or JSON object
    function parseTags(input: string): CreateDishInput["tags"] {
        const trimmed = input.trim();
        if (!trimmed) return [];
        try {
            const maybeObj = JSON.parse(trimmed);
            if (Array.isArray(maybeObj) || typeof maybeObj === "object") return maybeObj as any;
        } catch {
            // not JSON -> treat as comma-separated list
        }
        return trimmed.split(",").map((t) => t.trim()).filter(Boolean);
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Stack direction="row" alignItems="center" spacing={1} mb={3}>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
                    Back
                </Button>
                <Typography variant="h5">Create Dish</Typography>
            </Stack>

            <Paper component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
                <Stack spacing={2}>
                    <TextField
                        label="Name"
                        value={values.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        fullWidth
                        required
                    />
                    <TextField
                        label="Type"
                        placeholder="e.g. MAIN, STARTER, DESSERT"
                        value={values.type}
                        onChange={(e) => handleChange("type", e.target.value)}
                        fullWidth
                        required
                    />
                    <TextField
                        label="Price"
                        type="number"
                        inputProps={{ step: "0.01", min: "0" }}
                        value={values.price}
                        onChange={(e) => handleChange("price", Number(e.target.value))}
                        fullWidth
                        required
                    />
                    <TextField
                        label="Description"
                        value={values.description ?? ""}
                        onChange={(e) => handleChange("description", e.target.value)}
                        multiline
                        minRows={2}
                        fullWidth
                    />

                    <TextField
                        label="Tags"
                        placeholder='Comma-separated (e.g. "vegan, spicy") or JSON (e.g. {"allergen":"nuts"})'
                        onChange={(e) => handleChange("tags", parseTags(e.target.value))}
                        fullWidth
                    />

                    <FormControl fullWidth required disabled={restaurantsLoading}>
                        <InputLabel id="restaurant-select-label">Restaurant</InputLabel>
                        <Select
                            labelId="restaurant-select-label"
                            label="Restaurant"
                            value={values.restaurantId}
                            onChange={(e) => handleChange("restaurantId", e.target.value as string)}
                        >
                            {(restaurants ?? []).map((r) => (
                                <MenuItem key={r.id} value={r.id}>
                                    {r.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {createDish.isError && (
                        <Box>
                            <Typography color="error">
                                {(createDish.error as Error)?.message ?? "Creation failed."}
                            </Typography>
                        </Box>
                    )}

                    <Stack direction="row" spacing={2} justifyContent="flex-end">
                        <Button type="button" onClick={() => navigate(-1)} disabled={createDish.isPending}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={<SaveIcon />}
                            disabled={createDish.isPending}
                        >
                            {createDish.isPending ? "Creating…" : "Create Dish"}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Container>
    );
}
