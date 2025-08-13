// src/layouts/AppLayout.jsx
import { useSelector } from 'react-redux';
import { selectSim } from '@/store/simSlice';
import useOnlineStatus from '@/hooks/useOnlineStatus';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import OfflineBanner from '@/components/OfflineBanner';
import { Stack } from '@mui/material';

export default function AppLayout({ children }) {
  const sim = useSelector(selectSim);
  const isOffline = useOnlineStatus();
  return (
    <ErrorBoundary>
      <Stack gap={2} sx={{ p: 2 }}>
        {(isOffline || sim?.offline) && <OfflineBanner simulated={!!sim?.offline} />}
        {children}
      </Stack>
    </ErrorBoundary>
  );
}
