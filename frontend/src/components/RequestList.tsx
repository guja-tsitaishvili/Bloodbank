import { Paper, Stack, Typography, Button, Skeleton, Alert } from '@mui/material';
import EmptyState from '@/components/state/EmptyState';
import type { ApiError, ID } from '@/types/domain';

interface RequestListItem {
  id: ID;
  kind: string;               // 'blood' | 'organ'
  blood_type?: string;
  organ_type?: string;
  urgency?: string | number;  // ← accept both
}

interface Props {
  items: RequestListItem[];
  loading: boolean;
  error: ApiError | null;
  selectedId?: ID | null;
  onSelect: (id: ID) => void;
  onMatch: (id: ID) => void;
  onRetry: () => void;
}

export default function RequestList({
  items,
  loading,
  error,
  selectedId,
  onSelect,
  onMatch,
  onRetry
}: Props) {
  return (
    <Paper sx={{ p:2 }}>
      {loading ? (
        <Skeleton variant="rectangular" height={220} />
      ) : error ? (
        <Stack gap={2} sx={{ py: 1 }}>
          <Alert severity="error">{error.message}</Alert>
          <Button variant="outlined" onClick={() => onRetry()}>Retry</Button>
        </Stack>
      ) : items.length === 0 ? (
        <EmptyState
          title="No requests yet"
          subtitle="Create a new request to start matching."
          actionLabel="Refresh"
          onAction={onRetry}
        />
      ) : (
        <Stack gap={2}>
          {items.map(r => (
            <Stack
              key={String(r.id)}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                p: 1,
                borderRadius: 1,
                border: '1px solid',
                borderColor: r.id === selectedId ? 'primary.main' : 'divider',
              }}
            >
              <Stack>
                <Typography fontWeight={700}>
                  {r.kind.toUpperCase()} • {r.blood_type || r.organ_type}
                </Typography>
                <Typography variant="caption">Urgency: {r.urgency}</Typography>
              </Stack>
              <Button
                size="small"
                variant="contained"
                type="button"
                onClick={(e) => { e.preventDefault(); onSelect(r.id); onMatch(r.id); }}
              >
                Match
              </Button>
            </Stack>
          ))}
        </Stack>
      )}
    </Paper>
  );
}