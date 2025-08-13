// src/components/OfflineBanner.jsx
import { Alert } from '@mui/material';
export default function OfflineBanner({ simulated }) {
  return (
    <Alert severity="warning">
      You’re offline{simulated ? ' (simulated)' : ''}. Showing cached data if available.
    </Alert>
  );
}