// src/owner/CreateRestaurantPage.tsx
import type { ChangeEvent, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import {
    Alert,
    alpha,
    Box,
    Card,
    CardContent,
    Chip,
    Container,
    Divider,
    FormControlLabel,
    Stack,
    TextField,
    MenuItem,
    Typography,
    Button,
    Checkbox,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import CelebrationIcon from '@mui/icons-material/Celebration';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PaletteIcon from '@mui/icons-material/Palette';
import OwnerTopBar from "./OwnerTopBar.tsx";

const API = import.meta.env.VITE_API_URL as string;

type DayKey =
    | 'MONDAY'
    | 'TUESDAY'
    | 'WEDNESDAY'
    | 'THURSDAY'
    | 'FRIDAY'
    | 'SATURDAY'
    | 'SUNDAY';

const DAYS: DayKey[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

type DayHours = { closed: boolean; open: string; close: string };
type OpeningHoursForm = Record<DayKey, DayHours>;

type FormValues = {
    name: string;
    street: string;
    number: string;
    postalCode: string;
    city: string;
    country: string;
    contactEmail: string;
    defaultPreparationTimeMinutes: number;
    cuisineType: string;
    pictureUrlsCsv: string;
    opening: OpeningHoursForm;
};

export default function CreateRestaurantPage() {
    const { keycloak } = useKeycloak();
    const [ensured, setEnsured] = useState(false);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [okMsg, setOkMsg] = useState<string | null>(null);

    const defaultOpening = useMemo<OpeningHoursForm>(() => ({
        MONDAY: { closed: false, open: '09:00', close: '17:00' },
        TUESDAY: { closed: false, open: '09:00', close: '17:00' },
        WEDNESDAY: { closed: false, open: '09:00', close: '17:00' },
        THURSDAY: { closed: false, open: '09:00', close: '17:00' },
        FRIDAY: { closed: false, open: '09:00', close: '17:00' },
        SATURDAY: { closed: true, open: '09:00', close: '17:00' },
        SUNDAY: { closed: true, open: '09:00', close: '17:00' },
    }), []);

    useEffect(() => {
        if (!API) {
            setErr('VITE_API_URL is not set. Create .env with VITE_API_URL=http://localhost:8080[/api]');
            return;
        }
        const run = async () => {
            try {
                setErr(null);
                await keycloak.updateToken(30);
                const res = await fetch(`${API}/owners/me/ensure`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${keycloak.token}`,
                    },
                });
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(`ensure owner failed: ${res.status} ${text}`);
                }
                setEnsured(true);
            } catch (e: any) {
                setErr(e?.message ?? String(e));
            }
        };
        void run();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keycloak]);

    if (err && !ensured) {
        return (
            <StatusView
                title="We couldn’t open the studio"
                message={err}
                actionLabel="Try again"
                onAction={() => window.location.reload()}
            />
        );
    }

    if (!ensured) {
        return (
            <StatusView
                title="Setting your stage"
                message="We are verifying your owner profile before the form appears."
            />
        );
    }

    const defaultEmail =
        (keycloak.tokenParsed?.email as string) ??
        (keycloak.tokenParsed?.preferred_username as string) ??
        '';

    const fetchMyRestaurantWithRetry = async (attempts = 6, delayMs = 400) => {
        for (let i = 0; i < attempts; i++) {
            await keycloak.updateToken(30);
            const res = await fetch(`${API}/restaurants/me`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });

            if (res.ok) {
                return res.json() as Promise<{ id: string }>;
            }

            if (res.status !== 404 || i === attempts - 1) {
                const text = await res.text().catch(() => '');
                throw new Error(`GET /restaurants/me -> ${res.status} ${text}`);
            }

            await new Promise((r) => setTimeout(r, delayMs));
        }

        throw new Error('retry exhausted');
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                py: { xs: 6, md: 8 },
                background: `radial-gradient(circle at 20% 0%, ${alpha('#F7A5A5', 0.25)} 0, transparent 55%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.92), rgba(255,219,182,0.6))`,
            }}
        >
            <Container maxWidth="lg">
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Card>
                            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
                                <Stack spacing={3}>
                                    <Stack spacing={1}>
                                        <Chip
                                            label="Create your restaurant"
                                            sx={{
                                                alignSelf: 'flex-start',
                                                backgroundColor: alpha('#5D688A', 0.12),
                                                color: '#5D688A',
                                                fontWeight: 600,
                                                px: 1.5,
                                            }}
                                        />
                                        <Typography variant="h5">Share your concept with guests</Typography>
                                        <Typography color="text.secondary">
                                            Complete the essentials below. You can fine tune your menu once
                                            the venue is live.
                                        </Typography>
                                    </Stack>

                                    <RestaurantForm
                                        defaultEmail={defaultEmail}
                                        defaultOpening={defaultOpening}
                                        saving={saving}
                                        okMsg={okMsg}
                                        onSubmit={async (form) => {
                                            try {
                                                setSaving(true);
                                                setOkMsg(null);
                                                setErr(null);

                                                const ownerId = keycloak.tokenParsed?.sub as string | undefined;
                                                if (!ownerId) throw new Error('Missing owner id from token');

                                                const openingHours: Record<string, Array<{ open: string; close: string }>> = {};
                                                for (const day of DAYS) {
                                                    const d = form.opening[day];
                                                    openingHours[day] = d.closed ? [] : [{ open: d.open, close: d.close }];
                                                }

                                                const pictureUrls = form.pictureUrlsCsv
                                                    .split(',')
                                                    .map((s) => s.trim())
                                                    .filter(Boolean);

                                                await keycloak.updateToken(30);
                                                const payload = {
                                                    ownerId,
                                                    name: form.name,
                                                    street: form.street,
                                                    number: form.number,
                                                    postalCode: form.postalCode,
                                                    city: form.city,
                                                    country: form.country,
                                                    contactEmail: form.contactEmail,
                                                    pictureUrls,
                                                    defaultPreparationTimeMinutes: form.defaultPreparationTimeMinutes,
                                                    cuisineType: form.cuisineType,
                                                    openingHours,
                                                };

                                                const res = await fetch(`${API}/restaurants`, {
                                                    method: 'POST',
                                                    headers: {
                                                        'Content-Type': 'application/json',
                                                        Authorization: `Bearer ${keycloak.token}`,
                                                    },
                                                    body: JSON.stringify(payload),
                                                });
                                                if (!res.ok) {
                                                    const text = await res.text().catch(() => '');
                                                    throw new Error(`create failed: ${res.status} ${text}`);
                                                }

                                                const me = await fetchMyRestaurantWithRetry();

                                                setOkMsg('Restaurant created! Redirecting…');
                                                setTimeout(() => {
                                                    window.location.replace(`/owner/restaurants/${me.id}`);
                                                }, 600);
                                            } catch (e: any) {
                                                setErr(e?.message ?? String(e));
                                            } finally {
                                                setSaving(false);
                                            }
                                        }}
                                    />
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <Stack spacing={3}>
                            <Card>
                                <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                                    <Stack spacing={2}>
                                        <Typography variant="subtitle1">Launch checklist</Typography>
                                        <Stack spacing={1.5}>
                                            <InfoLine
                                                icon={<CelebrationIcon color="secondary" />}
                                                text="Define your signature story—guests love a hook."
                                            />
                                            <InfoLine
                                                icon={<AccessTimeIcon color="primary" />}
                                                text="Dial prep times so couriers stay in sync."
                                            />
                                            <InfoLine
                                                icon={<PaletteIcon sx={{ color: '#5D688A' }} />}
                                                text="Add a few mood-setting images to seal the vibe."
                                            />
                                        </Stack>
                                    </Stack>
                                </CardContent>
                            </Card>

                            {err && (
                                <Alert severity="error" variant="outlined">
                                    {err}
                                </Alert>
                            )}
                            {okMsg && (
                                <Alert severity="success" icon={<CelebrationIcon />}>
                                    {okMsg}
                                </Alert>
                            )}
                        </Stack>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}

function StatusView({
    title,
    message,
    actionLabel,
    onAction,
}: {
    title: string;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
}) {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 2,
                background: `radial-gradient(circle at 25% 0%, ${alpha('#F7A5A5', 0.25)} 0, transparent 55%),` +
                    `linear-gradient(180deg, rgba(255,242,239,0.92), rgba(255,219,182,0.6))`,
            }}
        >
            <Card sx={{ maxWidth: 440 }}>
                <CardContent sx={{ p: 4 }}>
                    <Stack spacing={2}>
                        <Typography variant="h5">{title}</Typography>
                        <Typography color="text.secondary">{message}</Typography>
                        {actionLabel && onAction ? (
                            <Button variant="contained" onClick={onAction}>
                                {actionLabel}
                            </Button>
                        ) : null}
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}

function InfoLine({ icon, text }: { icon: ReactNode; text: string }) {
    return (
        <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
                sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '14px',
                    display: 'grid',
                    placeItems: 'center',
                    background: alpha('#5D688A', 0.12),
                }}
            >
                {icon}
            </Box>
            <Typography variant="body2" color="text.secondary">
                {text}
            </Typography>
        </Stack>
    );
}

function RestaurantForm({
    defaultEmail,
    defaultOpening,
    saving,
    okMsg,
    onSubmit,
}: {
    defaultEmail: string;
    defaultOpening: OpeningHoursForm;
    saving: boolean;
    okMsg: string | null;
    onSubmit: (form: FormValues) => Promise<void>;
}) {
    const [form, setForm] = useState<FormValues>({
        name: 'My Test Restaurant',
        street: 'Main Street',
        number: '1',
        postalCode: '1000',
        city: 'Brussels',
        country: 'Belgium',
        contactEmail: defaultEmail || 'owner@example.com',
        defaultPreparationTimeMinutes: 20,
        cuisineType: 'ITALIAN',
        pictureUrlsCsv: '',
        opening: defaultOpening,
    });

    const onChangeText =
        (k: keyof FormValues) => (e: ChangeEvent<HTMLInputElement>) =>
            setForm((f) => ({
                ...f,
                [k]: k === 'defaultPreparationTimeMinutes' ? (Number(e.target.value) as any) : e.target.value,
            }));

    const onChangeDay =
        (day: DayKey, field: keyof DayHours) => (e: ChangeEvent<HTMLInputElement>, checked?: boolean) => {
            setForm((f) => ({
                ...f,
                opening: {
                    ...f.opening,
                    [day]: {
                        ...f.opening[day],
                        [field]: field === 'closed' ? !!checked : e.target.value,
                    } as DayHours,
                },
            }));
        };

    return (
        <>
            <OwnerTopBar></OwnerTopBar>
        <form
            onSubmit={(e) => {
                e.preventDefault();
                void onSubmit(form);
            }}
        >
            <Stack spacing={3}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        label="Restaurant name"
                        value={form.name}
                        onChange={onChangeText('name')}
                        fullWidth
                        required
                    />
                    <TextField
                        label="Cuisine"
                        select
                        value={form.cuisineType}
                        onChange={onChangeText('cuisineType')}
                        sx={{ minWidth: { xs: '100%', md: 220 } }}
                    >
                        {['ITALIAN', 'ASIAN', 'MEXICAN', 'BELGIAN', 'INDIAN', 'AMERICAN'].map((c) => (
                            <MenuItem key={c} value={c}>
                                {c}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        label="Street"
                        value={form.street}
                        onChange={onChangeText('street')}
                        fullWidth
                        required
                    />
                    <TextField
                        label="No."
                        value={form.number}
                        onChange={onChangeText('number')}
                        sx={{ width: { xs: '100%', md: 160 } }}
                        required
                    />
                    <TextField
                        label="Postal code"
                        value={form.postalCode}
                        onChange={onChangeText('postalCode')}
                        sx={{ width: { xs: '100%', md: 160 } }}
                        required
                    />
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        label="City"
                        value={form.city}
                        onChange={onChangeText('city')}
                        fullWidth
                        required
                    />
                    <TextField
                        label="Country"
                        value={form.country}
                        onChange={onChangeText('country')}
                        sx={{ width: { xs: '100%', md: 240 } }}
                    />
                </Stack>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                        type="email"
                        label="Contact email"
                        value={form.contactEmail}
                        onChange={onChangeText('contactEmail')}
                        fullWidth
                        required
                    />
                    <TextField
                        type="number"
                        label="Default prep time (min)"
                        value={form.defaultPreparationTimeMinutes}
                        onChange={onChangeText('defaultPreparationTimeMinutes')}
                        sx={{ width: { xs: '100%', md: 260 } }}
                        inputProps={{ min: 0 }}
                    />
                </Stack>

                <TextField
                    label="Picture URLs (comma separated)"
                    value={form.pictureUrlsCsv}
                    onChange={onChangeText('pictureUrlsCsv')}
                    placeholder="https://img1.jpg, https://img2.jpg"
                    fullWidth
                />

                <Divider textAlign="left" sx={{ borderColor: alpha('#5D688A', 0.2) }}>
                    Opening hours
                </Divider>

                <Stack spacing={1.5}>
                    {DAYS.map((day) => {
                        const d = form.opening[day];
                        return (
                            <Stack key={day} direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                                <Typography sx={{ width: { xs: '100%', md: 120 }, fontWeight: 600 }}>{day}</Typography>
                                <FormControlLabel
                                    control={<Checkbox checked={d.closed} onChange={onChangeDay(day, 'closed')} />}
                                    label="Closed"
                                />
                                <TextField
                                    type="time"
                                    label="Open"
                                    value={d.open}
                                    onChange={onChangeDay(day, 'open')}
                                    sx={{ width: { xs: '100%', md: 160 } }}
                                    disabled={d.closed}
                                    inputProps={{ step: 60 * 5 }}
                                />
                                <TextField
                                    type="time"
                                    label="Close"
                                    value={d.close}
                                    onChange={onChangeDay(day, 'close')}
                                    sx={{ width: { xs: '100%', md: 160 } }}
                                    disabled={d.closed}
                                    inputProps={{ step: 60 * 5 }}
                                />
                            </Stack>
                        );
                    })}
                </Stack>

                <Stack direction="row" justifyContent="flex-end">
                    <Button type="submit" variant="contained" size="large" disabled={saving || !!okMsg}>
                        {saving ? 'Saving…' : 'Create restaurant'}
                    </Button>
                </Stack>
            </Stack>
        </form>
        </>
    );
}
