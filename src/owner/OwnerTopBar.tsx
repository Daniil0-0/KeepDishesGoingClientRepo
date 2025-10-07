import { AppBar, Toolbar, Button, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";

export default function OwnerTopBar() {
    const navigate = useNavigate();
    return (
        <AppBar position="sticky" elevation={0} color="transparent">
            <Toolbar sx={{ justifyContent: "flex-end", gap: 1 }}>
                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" onClick={() => navigate("/owner/menu")}>
                        Menu
                    </Button>
                    <Button variant="outlined" onClick={() => navigate("/owner/restaurant")}>
                        Restaurant details
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddBusinessIcon />}
                        onClick={() => navigate("/owner/create-restaurant")}
                    >
                        Create restaurant
                    </Button>
                </Stack>
            </Toolbar>
        </AppBar>
    );
}
