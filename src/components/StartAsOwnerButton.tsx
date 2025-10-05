// src/components/StartAsOwnerButton.tsx
import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';

export default function StartAsOwnerButton() {
    const navigate = useNavigate();
    return (
        <Button variant="contained" size="large" onClick={() => navigate('/start-owner')}>
            Start as owner
        </Button>
    );
}
