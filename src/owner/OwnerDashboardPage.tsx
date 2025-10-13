import {
    Button,
    CircularProgress,
    Container,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Stack,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useMyRestaurants } from '../features/owner/hooks';

export default function OwnerDashboardPage() {
    const navigate = useNavigate();
    const { data: restaurants, isLoading, isError, refetch, isFetching } = useMyRestaurants();

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h5">Restaurants</Typography>
                <Button variant="contained" onClick={() => navigate('/owner/create-restaurant')}>
                    New
                </Button>
            </Stack>

            {isLoading ? (
                <Stack alignItems="center" spacing={1} py={6}>
                    <CircularProgress size={24} />
                    <Typography variant="body2">Loading…</Typography>
                </Stack>
            ) : isError ? (
                <Stack spacing={1}>
                    <Typography color="error">Could not load restaurants.</Typography>
                    <Button onClick={() => refetch()}>Retry</Button>
                </Stack>
            ) : (
                <List>
                    {(restaurants ?? []).map((r) => (
                        <ListItem disablePadding key={r.id}>
                            <ListItemButton onClick={() => navigate(`/owner/restaurant/${r.id}`)}>
                                <ListItemText primary={r.name} secondary={`${r.street} ${r.number}`} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                    {restaurants?.length === 0 && (
                        <ListItem>
                            <ListItemText primary="No restaurants yet." />
                        </ListItem>
                    )}
                </List>
            )}

            {isFetching && !isLoading && (
                <Typography variant="caption" color="text.secondary" mt={2} display="block">
                    Refreshing…
                </Typography>
            )}
        </Container>
    );
}
