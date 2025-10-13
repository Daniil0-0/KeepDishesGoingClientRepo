import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeycloak } from '@react-keycloak/web';
import {
    Box,
    Button,
    Container,
    List,
    ListItem,
    ListItemText,
    Stack,
    Typography,
} from '@mui/material';

const API = import.meta.env.VITE_API_URL as string;

type DayKey =
    | 'MONDAY'
    | 'TUESDAY'
    | 'WEDNESDAY'
    | 'THURSDAY'
    | 'FRIDAY'
    | 'SATURDAY'
    | 'SUNDAY';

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

const DAYS_ORDER: DayKey[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export default function RestaurantDetailsPage() {
    const { keycloak, initialized } = useKeycloak();
    const navigate = useNavigate();
    const [data, setData] = useState<RestaurantResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);

    const address = useMemo(() => {
        if (!data) return '';
        const parts = [
            `${data.street} ${data.number}`.trim(),
            `${data.postalCode} ${data.city}`.trim(),
            data.country,
        ].filter(Boolean);
        return parts.join(', ');
    }, [data]);

    const fetchMe = async (): Promise<void> => {
        if (!API) {
            setErr('VITE_API_URL is not set.');
            setLoading(false);
            return;
        }
        try {
            setErr(null);
            setLoading(true);
            await keycloak.updateToken(30);
            const res = await fetch(`${API}/restaurants/me`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });
            if (!res.ok) {
                const text = await res.text().catch(() => '');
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
            setErr('You are not authenticated');
            setLoading(false);
            return;
        }
        void fetchMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialized, keycloak.authenticated]);

    if (loading) {
        return (
            <StatusPanel>
                <Typography>Loading…</Typography>
            </StatusPanel>
        );
    }

    if (err) {
        return (
            <StatusPanel>
                <Typography color="error">{err}</Typography>
                <Button variant="contained" onClick={() => void fetchMe()}>
                    Retry
                </Button>
                <Button onClick={() => navigate('/owner/create-restaurant')}>Create restaurant</Button>
            </StatusPanel>
        );
    }

    if (!data) {
        return (
            <StatusPanel>
                <Typography>No restaurant found.</Typography>
                <Button variant="contained" onClick={() => navigate('/owner/create-restaurant')}>
                    Create restaurant
                </Button>
            </StatusPanel>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Stack spacing={2}>
                <Typography variant="h5">{data.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {address}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {data.contactEmail}
                </Typography>

                <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={() => navigate(`/owner/restaurants/${data.id}/dishes/new`)}>
                        Add dish
                    </Button>
                    <Button onClick={() => navigate('/owner')}>Back</Button>
                </Stack>

                <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                        Opening hours
                    </Typography>
                    <OpeningHours value={data.openingHours ?? []} />
                </Box>
            </Stack>
        </Container>
    );
}

function OpeningHours({ value }: { value: DailyOpeningHoursResponse[] }) {
    const byDay: Partial<Record<DayKey, DailyOpeningHoursResponse>> = {};
    for (const d of value ?? []) {
        byDay[(d.day as string).toUpperCase() as DayKey] = d;
    }

    return (
        <List dense>
            {DAYS_ORDER.map((day) => {
                const d = byDay[day];
                const label = !d || d.closed || (d.intervals?.length ?? 0) === 0
                    ? 'Closed'
                    : d.intervals.map((r) => `${r.open} - ${r.close}`).join(', ');
                return (
                    <ListItem key={day} sx={{ py: 0 }}>
                        <ListItemText primary={day} secondary={label} />
                    </ListItem>
                );
            })}
        </List>
    );
}

function StatusPanel({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
            <Stack spacing={1} alignItems="center">
                {children}
            </Stack>
        </Box>
    );
}
