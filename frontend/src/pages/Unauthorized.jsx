// File: src/pages/Unauthorized.tsx
import { Stack, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <Stack alignItems="center" mt={6} gap={2}>
      <Typography variant="h5">Unauthorized</Typography>
      <Typography color="text.secondary">
        You don’t have permission to view this page.
      </Typography>
      <Button component={RouterLink} to="/dashboard" variant="outlined">
        Go to Dashboard
      </Button>
    </Stack>
  );
}