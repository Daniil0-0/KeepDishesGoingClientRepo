// src/owner/CreateRestaurantPage.tsx
import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import {
    Box, Card, CardContent, Stack, TextField, MenuItem,
    Typography, Button, FormControlLabel, Checkbox, Divider
} from '@mui/material';

const API = import.meta.env.VITE_API_URL as string;

type DayKey =
    | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

const DAYS: DayKey[] = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];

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
    pictureUrlsCsv: string; // comma separated -> List<string>
    opening: OpeningHoursForm;
};

export default function CreateRestaurantPage() {
    const { keycloak } = useKeycloak();
    const [ensured, setEnsured] = useState(false);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [okMsg, setOkMsg] = useState<string | null>(null);

    // simple defaults for opening hours: Mon–Fri 09:00–17:00, weekend closed
    const defaultOpening = useMemo<OpeningHoursForm>(() => ({
        MONDAY:    { closed: false, open: '09:00', close: '17:00' },
        TUESDAY:   { closed: false, open: '09:00', close: '17:00' },
        WEDNESDAY: { closed: false, open: '09:00', close: '17:00' },
        THURSDAY:  { closed: false, open: '09:00', close: '17:00' },
        FRIDAY:    { closed: false, open: '09:00', close: '17:00' },
        SATURDAY:  { closed: true,  open: '09:00', close: '17:00' },
        SUNDAY:    { closed: true,  open: '09:00', close: '17:00' },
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

    if (err) return <Box sx={{ p: 3, color: 'tomato' }}>Error: {err}</Box>;
    if (!ensured) return <Box sx={{ p: 3 }}>Preparing your account…</Box>;

    // default contact email: take from token if available
    const defaultEmail =
        (keycloak.tokenParsed?.email as string) ??
        (keycloak.tokenParsed?.preferred_username as string) ?? '';

    // --- NEW: fetch /restaurants/me with small retry (handles eventual consistency) ---
    // stronger retry + better error propagation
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

            // If read model isn't ready yet, backend may return 404.
            // Only retry on 404; otherwise surface the error.
            if (res.status !== 404 || i === attempts - 1) {
                const text = await res.text().catch(() => '');
                throw new Error(`GET /restaurants/me -> ${res.status} ${text}`);
            }

            await new Promise(r => setTimeout(r, delayMs));
        }

        // should never get here
        throw new Error('retry exhausted');
    };


    return (
        <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center', bgcolor: '#0f1115', p: 2 }}>
            <Card sx={{ width: 960, borderRadius: 3 }}>
                <CardContent sx={{ p: 4 }}>
                    <Typography variant="h5" sx={{ mb: 2 }}>Create your restaurant</Typography>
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

                                // Build openingHours DTO: Map<DayOfWeek, List<TimeRangeRequest>>
                                // => in JSON: { MONDAY: [{open,close}] or [] }
                                const openingHours: Record<string, Array<{ open: string; close: string }>> = {};
                                for (const day of DAYS) {
                                    const d = form.opening[day];
                                    openingHours[day] = d.closed ? [] : [{ open: d.open, close: d.close }];
                                }

                                const pictureUrls = form.pictureUrlsCsv
                                    .split(',')
                                    .map(s => s.trim())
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

                                // CREATE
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

// READ (JWT-based)
                                const me = await fetchMyRestaurantWithRetry();

                                setOkMsg('Restaurant created! Redirecting…');
// full reload is fine; if you use react-router, use navigate instead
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
                    {err && <Typography sx={{ mt: 2 }} color="error">Error: {err}</Typography>}
                    {okMsg && <Typography sx={{ mt: 2 }} color="success.main">{okMsg}</Typography>}
                </CardContent>
            </Card>
        </Box>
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
        (k: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm(f => ({ ...f, [k]: (k === 'defaultPreparationTimeMinutes') ? Number(e.target.value) as any : e.target.value }));

    const onChangeDay =
        (day: DayKey, field: keyof DayHours) => (e: React.ChangeEvent<HTMLInputElement>, checked?: boolean) => {
            setForm(f => ({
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
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
            <Stack spacing={3}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField label="Restaurant name" value={form.name} onChange={onChangeText('name')} fullWidth required />
                    <TextField label="Cuisine" select value={form.cuisineType} onChange={onChangeText('cuisineType')} sx={{ minWidth: 220 }}>
                        {['ITALIAN','ASIAN','MEXICAN','BELGIAN','INDIAN','AMERICAN'].map(c =>
                            <MenuItem key={c} value={c}>{c}</MenuItem>
                        )}
                    </TextField>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField label="Street" value={form.street} onChange={onChangeText('street')} fullWidth required />
                    <TextField label="No." value={form.number} onChange={onChangeText('number')} sx={{ width: 160 }} required />
                    <TextField label="Postal code" value={form.postalCode} onChange={onChangeText('postalCode')} sx={{ width: 180 }} required />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField label="City" value={form.city} onChange={onChangeText('city')} fullWidth required />
                    <TextField label="Country" value={form.country} onChange={onChangeText('country')} sx={{ width: 240 }} />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField type="email" label="Contact email" value={form.contactEmail} onChange={onChangeText('contactEmail')} fullWidth required />
                    <TextField
                        type="number"
                        label="Default prep time (min)"
                        value={form.defaultPreparationTimeMinutes}
                        onChange={onChangeText('defaultPreparationTimeMinutes')}
                        sx={{ width: 260 }}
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

                <Divider textAlign="left">Opening hours</Divider>

                <Stack spacing={1.5}>
                    {DAYS.map((day) => {
                        const d = form.opening[day];
                        return (
                            <Stack key={day} direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                                <Typography sx={{ width: 120 }}>{day}</Typography>
                                <FormControlLabel
                                    control={<Checkbox checked={d.closed} onChange={onChangeDay(day, 'closed')} />}
                                    label="Closed"
                                />
                                <TextField
                                    type="time"
                                    label="Open"
                                    value={d.open}
                                    onChange={onChangeDay(day, 'open')}
                                    sx={{ width: 160 }}
                                    disabled={d.closed}
                                    inputProps={{ step: 60 * 5 }}
                                />
                                <TextField
                                    type="time"
                                    label="Close"
                                    value={d.close}
                                    onChange={onChangeDay(day, 'close')}
                                    sx={{ width: 160 }}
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
    );
}
