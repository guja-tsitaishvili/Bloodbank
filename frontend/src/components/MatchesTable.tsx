import { useMemo, useState } from "react";
import {
  Paper, Alert, Chip, Typography,
  Table, TableHead, TableRow, TableCell, TableBody, TableSortLabel, Stack, Button
} from "@mui/material";
import type { ChipProps } from "@mui/material";
import TableSkeleton from "@/components/state/TableSkeleton";
import EmptyState from "@/components/state/EmptyState";
import ErrorState from "@/components/state/ErrorState";
import useRetryAfter from "@/hooks/useRetryAfter";
import type { ApiError, ID } from "@/types/domain";

type SortKey = "score" | "type" | "city" | "viableUntil" | "status";
type SortDir = "asc" | "desc";

interface LocationLike { city?: string }
interface OrganLike { type?: string; location?: LocationLike; viable_until?: string; status?: string }
interface DonorLike { blood_type?: string; location?: LocationLike; city?: string }

export interface MatchLike {
  id?: ID;
  score?: number;
  city?: string;
  blood_type?: string;
  organ_type?: string;
  status?: string;
  viableUntil?: string;

  organ?: OrganLike;
  donor?: DonorLike;
  location?: LocationLike;
}

function timeAgo(ts: number | Date | null | undefined): string {
  if (!ts) return "";
  const t = ts instanceof Date ? ts.getTime() : ts;
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

interface Props {
  items?: MatchLike[];
  loading?: boolean;
  error?: ApiError | null;
  selectedId?: ID | null;
  hasActiveFilters?: boolean;
  lastFetchedAt?: number | Date | null;
  isStale?: boolean;
  isOffline?: boolean;
  onRetry?: () => void;
  onReloadRequests?: () => void;
}

export default function MatchesTable({
  items = [],
  loading = false,
  error = null,
  selectedId = null,
  hasActiveFilters = false,
  lastFetchedAt = null,
  isStale = false,
  isOffline = false,
  onRetry,
  onReloadRequests
}: Props) {
  const [orderBy, setOrderBy] = useState<SortKey>("score");
  const [order, setOrder] = useState<SortDir>("desc");
  const retryLeft = useRetryAfter(error);

  const handleSort = (key: SortKey) => {
    if (orderBy === key) setOrder(order === "asc" ? "desc" : "asc");
    else { setOrderBy(key); setOrder("asc"); }
  };

  const getType = (m: MatchLike) => m?.organ?.type || m?.donor?.blood_type || m?.blood_type || "—";
  const getCity = (m: MatchLike) =>
    m?.organ?.location?.city ||
    m?.donor?.location?.city ||
    m?.donor?.city || m?.location?.city || "—";
  const getViableUntil = (m: MatchLike) => m?.organ?.viable_until || null;
  const getStatus = (m: MatchLike) => m?.organ?.status || m?.status || (m?.donor ? "donor" : "—");

  const getVal = (m: MatchLike, key: SortKey): number | string => {
    switch (key) {
      case "score": return Number(m.score ?? 0);
      case "type": return String(getType(m));
      case "city": return String(getCity(m));
      case "viableUntil": return getViableUntil(m) ? new Date(getViableUntil(m)!).getTime() : 0;
      case "status": return String(getStatus(m));
      default: return "";
    }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(items) ? [...items] : [];
    rows.sort((a, b) => {
      const av = getVal(a, orderBy) as any;
      const bv = getVal(b, orderBy) as any;
      if (av < bv) return order === "asc" ? -1 : 1;
      if (av > bv) return order === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [items, orderBy, order]);

  return (
    <Paper sx={{ p: 2, minHeight: 260 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">
          Matches {(!loading && !error) ? `(${items?.length || 0})` : ""}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          {isStale && <Chip size="small" label={`Stale • updated ${timeAgo(lastFetchedAt)}`} />}
          {lastFetchedAt && !isStale && (
            <Chip size="small" variant="outlined" label={`Updated ${timeAgo(lastFetchedAt)}`} />
          )}
        </Stack>
      </Stack>

      {isOffline && (
        <Alert severity="warning" sx={{ mt: 1, mb: 1 }}>
          You’re offline. New matches can’t be fetched. {items?.length ? "Showing last loaded results." : ""}
        </Alert>
      )}

      {!selectedId && !loading && !error && (
        <EmptyState title="No request selected" subtitle="Choose a request on the left and click Match." />
      )}

      {loading && <TableSkeleton />}

    {!loading && error && (() => {
  const codeStr = String(error.code ?? '');

  if (codeStr === 'NETWORK') {
    return (
      <ErrorState
        message="Cannot reach the API (is the backend running on http://localhost:3001?)."
        onRetry={() => onRetry?.()}
      />
    );
  }
  if (codeStr === 'TIMEOUT') {
    return <ErrorState message="The match request timed out. Try again." onRetry={() => onRetry?.()} />;
  }

  // Normalize to a number when possible
  const codeNum = Number(codeStr);

  if (codeNum === 404) {
    return (
      <Stack spacing={1} sx={{ mt: 1 }}>
        <ErrorState message="Request not found. Your request list may be stale." />
        {onReloadRequests && <Button onClick={() => onReloadRequests()} variant="outlined">Reload requests</Button>}
      </Stack>
    );
  }
  if (codeNum === 401 || codeNum === 403) {
    return <ErrorState message="You don’t have permission to view matches. Please sign in or use a role with access." />;
  }
  if (codeNum === 429) {
    return (
      <Stack spacing={1} sx={{ mt: 1 }}>
        <Alert severity="warning">
          Rate limited. {retryLeft ? `Retry in ${retryLeft}s.` : 'Please wait before retrying.'}
        </Alert>
        <Button variant="outlined" disabled={!!retryLeft && retryLeft > 0} onClick={() => onRetry?.()}>
          Retry
        </Button>
      </Stack>
    );
  }
  return <ErrorState message={error.message || "Server error"} onRetry={() => onRetry?.()} />;
})()}


      {!loading && !error && selectedId && items && items.length === 0 && (
        <EmptyState
          title={hasActiveFilters ? "No results with current filters" : "No matches"}
          subtitle={
            hasActiveFilters
              ? "No results for your filters. Try clearing them."
              : "No compatible donors/organs found for this request."
          }
          actionLabel={hasActiveFilters ? "Reset filters" : undefined}
          onAction={() => {}}
        />
      )}

      {!loading && !error && selectedId && items && items.length > 0 && (
        <Table size="small" sx={{ mt: 1 }}>
          <TableHead>
            <TableRow>
              {([
                ['score','Score'],
                ['type','Type'],
                ['city','City'],
                ['viableUntil','Viable Until'],
                ['status','Status'],
              ] as const).map(([key,label]) => (
                <TableCell key={key} sortDirection={orderBy === key ? order : false}>
                  <TableSortLabel
                    active={orderBy === key}
                    direction={orderBy === key ? order : 'asc'}
                    onClick={() => handleSort(key)}
                  >
                    {label}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.map((m, i) => {
              const type   = getType(m);
              const city   = getCity(m);
              const viable = getViableUntil(m) ? new Date(getViableUntil(m)!).toLocaleString() : '—';
              const status = getStatus(m);
              const isSuccessLike = ['ready','compatible','ok','available','donor'].includes((status||'').toLowerCase());
              const isWarningLike = ['pending','review','matching'].includes((status||'').toLowerCase());
              const isErrorLike   = ['expired','rejected','unavailable'].includes((status||'').toLowerCase());
              const chipColor: ChipProps['color'] =
                isSuccessLike ? 'success' : isWarningLike ? 'warning' : isErrorLike ? 'error' : 'default';

              return (
                <TableRow key={i}>
                  <TableCell><Chip label={m.score ?? "—"} size="small" variant="outlined" /></TableCell>
                  <TableCell>{type}</TableCell>
                  <TableCell>{city}</TableCell>
                  <TableCell>{viable}</TableCell>
                  <TableCell><Chip label={status || '—'} color={chipColor} size="small" /></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Paper>
  );
}
