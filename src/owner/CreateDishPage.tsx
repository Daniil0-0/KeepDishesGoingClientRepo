import { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Button,
    Container,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useCreateDish, useMyRestaurants } from '../features/owner/hooks';
import type { CreateDishInput } from '../features/owner/api';

export default function CreateDishPage() {
    const navigate = useNavigate();
    const { data: restaurants, isLoading: restaurantsLoading } = useMyRestaurants();
    const createDish = useCreateDish();

    const firstRestaurantId = useMemo(() => (restaurants && restaurants[0] ? restaurants[0].id : ''), [restaurants]);

    const [values, setValues] = useState<CreateDishInput>({
        name: '',
        type: '',
        price: 0,
        description: '',
        tags: [],
        restaurantId: '',
    });

    useEffect(() => {
        if (!values.restaurantId && firstRestaurantId) {
            setValues((v) => ({ ...v, restaurantId: firstRestaurantId }));
        }
    }, [firstRestaurantId, values.restaurantId]);

    function handleChange<K extends keyof CreateDishInput>(key: K, v: CreateDishInput[K]) {
        setValues((prev) => ({ ...prev, [key]: v }));
    }

    function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        createDish.mutate(values, {
            onSuccess: () => navigate('/owner/menu'),
        });
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Typography variant="h5" mb={2}>
                Create dish
            </Typography>

            <Box component="form" onSubmit={onSubmit}>
                <Stack spacing={2}>
                    <TextField
                        label="Name"
                        value={values.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        required
                    />
                    <TextField
                        label="Type"
                        value={values.type}
                        onChange={(e) => handleChange('type', e.target.value)}
                        required
                    />
                    <TextField
                        label="Price"
                        type="number"
                        inputProps={{ step: '0.01', min: '0' }}
                        value={values.price}
                        onChange={(e) => handleChange('price', Number(e.target.value))}
                        required
                    />
                    <TextField
                        label="Description"
                        value={values.description ?? ''}
                        onChange={(e) => handleChange('description', e.target.value)}
                        multiline
                        minRows={2}
                    />
                    <TextField
                        label="Tags"
                        placeholder="Comma-separated or JSON"
                        onChange={(e) => handleChange('tags', parseTags(e.target.value))}
                    />
                    <FormControl required disabled={restaurantsLoading}>
                        <InputLabel id="restaurant-select-label">Restaurant</InputLabel>
                        <Select
                            labelId="restaurant-select-label"
                            label="Restaurant"
                            value={values.restaurantId}
                            onChange={(e) => handleChange('restaurantId', e.target.value as string)}
                        >
                            {(restaurants ?? []).map((r) => (
                                <MenuItem key={r.id} value={r.id}>
                                    {r.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {createDish.isError && (
                        <Typography color="error">
                            {(createDish.error as Error)?.message ?? 'Creation failed.'}
                        </Typography>
                    )}

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button type="button" onClick={() => navigate(-1)} disabled={createDish.isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained" disabled={createDish.isPending}>
                            {createDish.isPending ? 'Saving…' : 'Create'}
                        </Button>
                    </Stack>
                </Stack>
            </Box>
        </Container>
    );
}

function parseTags(input: string): CreateDishInput['tags'] {
    const trimmed = input.trim();
    if (!trimmed) return [];
    try {
        const maybeObj = JSON.parse(trimmed);
        if (Array.isArray(maybeObj) || typeof maybeObj === 'object') return maybeObj as any;
    } catch {
        // ignore
    }
    return trimmed
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
}
