// components/state/ErrorState.tsx
import { Alert, Button, Stack } from "@mui/material";

export default function ErrorState({
  message = "We couldn’t load data.",
  onRetry
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Stack sx={{ p: 2 }} spacing={2}>
      <Alert severity="error">{message}</Alert>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry}>
          Retry
        </Button>
      )}
    </Stack>
  );
}
