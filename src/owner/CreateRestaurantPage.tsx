import { useState } from 'react';
import {
    Box,
    Button,
    Container,
    FormControlLabel,
    MenuItem,
    Stack,
    Switch,
    TextField,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useCreateRestaurant } from '../features/owner/hooks';
import type { CreateRestaurantInput, DayKey } from '../features/owner/api';
import { useKeycloak } from '@react-keycloak/web';

const DAYS: DayKey[] = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const CUISINES = ['ITALIAN','FRENCH','JAPANESE','CHINESE','INDIAN','MEXICAN','AMERICAN','OTHER'] as const;

// Default: Mon–Fri 09:00–17:00 open, Sat–Sun closed
const defaultOpeningHours = DAYS.map((day, idx) =>
    idx < 5
        ? { day, closed: false, intervals: [{ start: '09:00', end: '17:00' }] }
        : { day, closed: true, intervals: [] }
);

// Convert UI opening hours (array) into backend wire format (map) and rename start/end -> open/close
function toOpeningHoursMap(
    ui: { day: DayKey; closed: boolean; intervals: { start: string; end: string }[] }[]
) {
    return Object.fromEntries(
        ui.map(({ day, closed, intervals }) => [
            day,
            closed ? [] : intervals.map(({ start, end }) => ({ open: start, close: end })),
        ])
    );
}

export default function CreateRestaurantPage() {
    const navigate = useNavigate();
    const createRestaurant = useCreateRestaurant();
    const { keycloak } = useKeycloak();

    // keep your existing fields
    const [values, setValues] = useState<CreateRestaurantInput>({
        name: '',
        street: '',
        number: '',
        city: '',
        zip: '',
        phone: '',
        email: '',
        website: '',
        openingHours: defaultOpeningHours,
    });

    // simple states for backend-only fields + defaults
    const [country, setCountry] = useState('Belgium');
    const [prepMinutes, setPrepMinutes] = useState<number>(15);
    const [cuisineType, setCuisineType] = useState<(typeof CUISINES)[number]>('OTHER');
    const [pictureUrlsText, setPictureUrlsText] = useState<string>(''); // comma-separated

    function handleChange<K extends keyof CreateRestaurantInput>(key: K, v: CreateRestaurantInput[K]) {
        setValues((prev) => ({ ...prev, [key]: v }));
    }

    function updateDay(day: DayKey, patch: Partial<{ closed: boolean; start: string; end: string }>) {
        setValues((prev) => ({
            ...prev,
            openingHours: prev.openingHours.map((entry) => {
                if (entry.day !== day) return entry;
                if ('closed' in patch) {
                    return patch.closed
                        ? { ...entry, closed: true, intervals: [] }
                        : {
                            ...entry,
                            closed: false,
                            intervals: entry.intervals.length ? entry.intervals : [{ start: '09:00', end: '17:00' }],
                        };
                }
                if (entry.closed) return entry;
                const current = entry.intervals[0] ?? { start: '09:00', end: '17:00' };
                return {
                    ...entry,
                    intervals: [{ start: patch.start ?? current.start, end: patch.end ?? current.end }],
                };
            }),
        }));
    }

    function onSubmit(e: React.FormEvent) {
        e.preventDefault();

        // ownerId from Keycloak (subject). Assumes your Owner IDs equal Keycloak user UUIDs.
        const ownerId = (keycloak?.tokenParsed?.sub as string | undefined) ?? null;

        const payload = {
            ownerId, // <-- REQUIRED by your backend use case
            name: values.name,
            street: values.street,
            number: values.number,
            postalCode: values.zip,
            city: values.city,
            country,
            contactEmail: values.email ?? '',
            pictureUrls: pictureUrlsText
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            defaultPreparationTimeMinutes: Math.max(1, Number(prepMinutes) || 15),
            cuisineType, // must match enum
            openingHours: toOpeningHoursMap(values.openingHours),
        };

        createRestaurant.mutate(payload as any, {
            onSuccess: (created) => navigate(`/owner/restaurant/${created.id}`),
        });
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Typography variant="h5" mb={2}>
                Create restaurant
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
                        label="Street"
                        value={values.street}
                        onChange={(e) => handleChange('street', e.target.value)}
                        required
                    />
                    <TextField
                        label="Number"
                        value={values.number}
                        onChange={(e) => handleChange('number', e.target.value)}
                        required
                    />
                    <TextField
                        label="City"
                        value={values.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        required
                    />
                    <TextField
                        label="ZIP"
                        value={values.zip}
                        onChange={(e) => handleChange('zip', e.target.value)}
                        required
                    />

                    {/* Country (default Belgium) */}
                    <TextField label="Country" value={country} onChange={(e) => setCountry(e.target.value)} />

                    <TextField
                        label="Phone"
                        value={values.phone ?? ''}
                        onChange={(e) => handleChange('phone', e.target.value)}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        value={values.email ?? ''}
                        onChange={(e) => handleChange('email', e.target.value)}
                    />
                    <TextField
                        label="Website"
                        value={values.website ?? ''}
                        onChange={(e) => handleChange('website', e.target.value)}
                    />

                    {/* Default preparation time */}
                    <TextField
                        label="Default preparation time (minutes)"
                        type="number"
                        inputProps={{ min: 1 }}
                        value={prepMinutes}
                        onChange={(e) => setPrepMinutes(Number(e.target.value))}
                        required
                    />

                    {/* Cuisine type */}
                    <TextField
                        select
                        label="Cuisine type"
                        value={cuisineType}
                        onChange={(e) => setCuisineType(e.target.value as (typeof CUISINES)[number])}
                        required
                    >
                        {CUISINES.map((c) => (
                            <MenuItem key={c} value={c}>
                                {c}
                            </MenuItem>
                        ))}
                    </TextField>

                    {/* Picture URLs (comma-separated) */}
                    <TextField
                        label="Picture URLs (comma separated)"
                        value={pictureUrlsText}
                        onChange={(e) => setPictureUrlsText(e.target.value)}
                    />

                    {/* Opening hours (one interval per day for simplicity) */}
                    <Stack spacing={1}>
                        <Typography variant="subtitle1">Opening hours</Typography>
                        {values.openingHours.map(({ day, closed, intervals }) => {
                            const current = intervals[0] ?? { start: '09:00', end: '17:00' };
                            return (
                                <Stack key={day} direction="row" spacing={2} alignItems="center">
                                    <Typography sx={{ width: 100 }}>
                                        {day.slice(0, 1) + day.slice(1).toLowerCase()}
                                    </Typography>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={!closed}
                                                onChange={(e) => updateDay(day, { closed: !e.target.checked })}
                                            />
                                        }
                                        label={closed ? 'Closed' : 'Open'}
                                    />
                                    <TextField
                                        type="time"
                                        label="Open"
                                        value={current.start}
                                        onChange={(e) => updateDay(day, { start: e.target.value })}
                                        disabled={closed}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                    <TextField
                                        type="time"
                                        label="Close"
                                        value={current.end}
                                        onChange={(e) => updateDay(day, { end: e.target.value })}
                                        disabled={closed}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Stack>
                            );
                        })}
                    </Stack>

                    {createRestaurant.isError && (
                        <Typography color="error">
                            {(createRestaurant.error as Error)?.message ?? 'Creation failed.'}
                        </Typography>
                    )}

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button type="button" onClick={() => navigate(-1)} disabled={createRestaurant.isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained" disabled={createRestaurant.isPending}>
                            {createRestaurant.isPending ? 'Saving…' : 'Create'}
                        </Button>
                    </Stack>
                </Stack>
            </Box>
        </Container>
    );
}
