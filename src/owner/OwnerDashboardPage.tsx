import { Button, CircularProgress, Container, Stack, Typography, Paper, List, ListItem, ListItemText } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useNavigate } from "react-router-dom";
import { useMyRestaurants } from "../features/owner/hooks";

export default function OwnerDashboardPage() {
    const navigate = useNavigate();
    const { data: restaurants, isLoading, isError, refetch, isFetching } = useMyRestaurants();

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Your Restaurants</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/owner/restaurants/new")}
                >
                    New Restaurant
                </Button>
            </Stack>

            {isLoading ? (
                <Stack alignItems="center" py={6} spacing={2}>
                    <CircularProgress />
                    <Typography>Loading restaurants…</Typography>
                </Stack>
            ) : isError ? (
                <Paper sx={{ p: 3 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Typography flex={1}>Couldn’t load your restaurants.</Typography>
                        <Button startIcon={<RefreshIcon />} onClick={() => refetch()}>
                            Retry
                        </Button>
                    </Stack>
                </Paper>
            ) : (
                <Paper sx={{ p: 0 }}>
                    <List dense>
                        {(restaurants ?? []).map((r) => (
                            <ListItem
                                key={r.id}
                                button
                                onClick={() => navigate(`/owner/restaurant/${r.id}`)}
                                secondaryAction={
                                    <Typography variant="caption" color="text.secondary">
                                        {r.city} {r.zip}
                                    </Typography>
                                }
                            >
                                <ListItemText
                                    primary={r.name}
                                    secondary={`${r.street} ${r.number}`}
                                />
                            </ListItem>
                        ))}
                        {restaurants?.length === 0 && (
                            <ListItem>
                                <ListItemText
                                    primary="No restaurants yet"
                                    secondary="Create your first restaurant to get started."
                                />
                            </ListItem>
                        )}
                    </List>
                </Paper>
            )}

            {isFetching && !isLoading && (
                <Typography variant="caption" color="text.secondary" mt={2} display="block">
                    Refreshing…
                </Typography>
            )}
        </Container>
    );
}
