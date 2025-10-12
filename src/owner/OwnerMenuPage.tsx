import {
    Button,
    CircularProgress,
    Container,
    Paper,
    Stack,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useNavigate } from "react-router-dom";
import { useMyDishes } from "../features/owner/hooks";

export default function OwnerMenuPage() {
    const navigate = useNavigate();
    const { data: dishes, isLoading, isError, refetch } = useMyDishes();

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Menu</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate("/owner/dishes/new")}
                >
                    New Dish
                </Button>
            </Stack>

            {isLoading ? (
                <Stack alignItems="center" py={6} spacing={2}>
                    <CircularProgress />
                    <Typography>Loading dishes…</Typography>
                </Stack>
            ) : isError ? (
                <Paper sx={{ p: 3 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <Typography flex={1}>Couldn’t load the menu.</Typography>
                        <Button startIcon={<RefreshIcon />} onClick={() => refetch()}>
                            Retry
                        </Button>
                    </Stack>
                </Paper>
            ) : (
                <Paper sx={{ p: 0, overflowX: "auto" }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Price</TableCell>
                                <TableCell>Tags</TableCell>
                                <TableCell>Description</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(dishes ?? []).map((d) => (
                                <TableRow key={d.id} hover>
                                    <TableCell>{d.name}</TableCell>
                                    <TableCell>{d.type}</TableCell>
                                    <TableCell>{d.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                        {Array.isArray(d.tags)
                                            ? d.tags.join(", ")
                                            : d.tags
                                                ? JSON.stringify(d.tags)
                                                : "—"}
                                    </TableCell>
                                    <TableCell sx={{ maxWidth: 400 }}>
                                        <Typography variant="body2" noWrap title={d.description ?? ""}>
                                            {d.description ?? "—"}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {dishes?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5}>
                                        <Typography>No dishes yet. Create your first dish.</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Paper>
            )}
        </Container>
    );
}
