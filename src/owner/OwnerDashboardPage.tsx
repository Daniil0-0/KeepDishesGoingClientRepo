import { Box, Button, Stack, Typography } from "@mui/material";

export default function OwnerDashboardPage() {
    return (
        <Box sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h5">Owner dashboard</Typography>
                <Button variant="contained" onClick={() => (window.location.href = "/owner/create-restaurant")}>
                    Create restaurant - TODO: only show if the owner has no restaurant
                </Button>
                <Button variant="contained" onClick={() => (window.location.href = "/owner/create-restaurant")}>
                    Create restaurant - TODO: only show if the owner has no restaurant
                </Button>
            </Stack>

            <Typography variant="body1" color="text.secondary">
                Welcome! Choose an action from the top right.
            </Typography>
        </Box>
    );
}
