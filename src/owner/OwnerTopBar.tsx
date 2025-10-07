import { AppBar, Toolbar, Button, Stack, Typography } from "@mui/material";
import AddBusinessIcon from "@mui/icons-material/AddBusiness";
import { Link as RouterLink, NavLink } from "react-router-dom";
import { useKeycloak } from "@react-keycloak/web";

export default function OwnerTopBar() {
    const { keycloak } = useKeycloak();
    const ownerId = keycloak?.tokenParsed?.sub as string | undefined;

    return (
        <AppBar position="sticky" elevation={0} color="transparent">
            <Toolbar sx={{ justifyContent: "flex-end", gap: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    {ownerId && (
                        <Typography
                            component={NavLink}
                            to={`/owner/${ownerId}/menu`}
                            color="white"
                            sx={{
                                textDecoration: "none",
                                cursor: "pointer",
                                "&.active": { fontWeight: 700, borderBottom: "2px solid currentColor" },
                            }}
                        >
                            Menu
                        </Typography>
                    )}

                    <Button
                        component={RouterLink}
                        to="/owner/restaurant"
                        variant="outlined"
                        color="inherit"
                    >
                        Restaurant details
                    </Button>

                    <Button
                        component={RouterLink}
                        to="/owner/create-restaurant"
                        variant="contained"
                        startIcon={<AddBusinessIcon />}
                    >
                        Create restaurant
                    </Button>
                </Stack>
            </Toolbar>
        </AppBar>
    );
}
