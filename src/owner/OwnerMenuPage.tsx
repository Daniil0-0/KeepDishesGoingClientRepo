import {
    Button,
    CircularProgress,
    Container,
    List,
    ListItem,
    ListItemText,
    Stack,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useMyDishes } from '../features/owner/hooks';

export default function OwnerMenuPage() {
    const navigate = useNavigate();
    const { data: dishes, isLoading, isError, refetch } = useMyDishes();

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h5">Menu</Typography>
                <Button variant="contained" onClick={() => navigate('/owner/dishes/new')}>
                    New dish
                </Button>
            </Stack>

            {isLoading ? (
                <Stack alignItems="center" spacing={1} py={6}>
                    <CircularProgress size={24} />
                    <Typography variant="body2">Loading…</Typography>
                </Stack>
            ) : isError ? (
                <Stack spacing={1}>
                    <Typography color="error">Could not load dishes.</Typography>
                    <Button onClick={() => refetch()}>Retry</Button>
                </Stack>
            ) : (
                <List>
                    {(dishes ?? []).map((dish) => (
                        <ListItem key={dish.id} disableGutters>
                            <ListItemText
                                primary={`${dish.name} • ${dish.type}`}
                                secondary={`${dish.price.toFixed(2)} · ${formatTags(dish.tags)}`}
                            />
                        </ListItem>
                    ))}
                    {dishes?.length === 0 && (
                        <ListItem>
                            <ListItemText primary="No dishes yet." />
                        </ListItem>
                    )}
                </List>
            )}
        </Container>
    );
}

function formatTags(tags: unknown): string {
    if (!tags || (Array.isArray(tags) && tags.length === 0)) return '—';
    if (Array.isArray(tags)) return tags.join(', ');
    return typeof tags === 'string' ? tags : JSON.stringify(tags);
}
