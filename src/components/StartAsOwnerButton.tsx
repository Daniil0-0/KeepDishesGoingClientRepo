import { useNavigate } from 'react-router-dom';
import { Button } from '@mui/material';

export default function StartAsOwnerButton() {
    const navigate = useNavigate();
    return (
        <Button variant="outlined" onClick={() => navigate('/start-owner')}>
            Owner area
        </Button>
    );
}
