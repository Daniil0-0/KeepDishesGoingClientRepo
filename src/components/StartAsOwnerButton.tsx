// src/components/StartAsOwnerButton.tsx
import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';

export default function StartAsOwnerButton() {
    const navigate = useNavigate();
    return (
        <Button
            variant="contained"
            color="secondary"
            size="large"
            onClick={() => navigate('/start-owner')}
            sx={{
                px: 4,
                boxShadow: '0 18px 40px rgba(247,165,165,0.38)',
            }}
        >
            Start as owner
        </Button>
    );
}
