import { AppBar, Toolbar, Button, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useKeycloak } from '@react-keycloak/web';

export default function OwnerTopBar() {
    const { keycloak } = useKeycloak();
    const ownerId = keycloak?.tokenParsed?.sub as string | undefined;

    return (
        <AppBar position="static" color="default" elevation={0}>
            <Toolbar sx={{ justifyContent: 'flex-end' }}>
                <Stack direction="row" spacing={1}>
                    {ownerId && (
                        <Button component={RouterLink} to={`/owner/${ownerId}/menu`}>
                            Menu
                        </Button>
                    )}
                    <Button component={RouterLink} to="/owner/restaurant">
                        Restaurant
                    </Button>
                    <Button component={RouterLink} to="/owner/create-restaurant" variant="contained">
                        Create
                    </Button>
                </Stack>
            </Toolbar>
        </AppBar>
    );
}
