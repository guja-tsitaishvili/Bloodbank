// components/MatchesTable.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Paper, Alert, Chip, Typography,
  Table, TableHead, TableRow, TableCell, TableBody, TableSortLabel, Stack, Button
} from "@mui/material";
import TableSkeleton from "@/components/state/TableSkeleton"; 
import EmptyState from "@/components/state/EmptyState";
import ErrorState from "@/components/state/ErrorState";    

function timeAgo(ts) {
  if (!ts) return "";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

export default function MatchesTable({
  items = [],
  loading = false,
  error = null,              // { code, message, retryAfter? }
  selectedId = null,
  hasActiveFilters = false,
  lastFetchedAt = null,
  isStale = false,
  isOffline = false,
  onRetry,
  onReloadRequests
}) {
  const [orderBy, setOrderBy] = useState("score");
  const [order, setOrder] = useState("desc");

  const handleSort = (key) => {
    if (orderBy === key) setOrder(order === "asc" ? "desc" : "asc");
    else { setOrderBy(key); setOrder("asc"); }
  };

  // Support both { donor, score } and { organ, score }
  const getType = (m) => m?.organ?.type || m?.donor?.blood_type || m?.blood_type || "—";
  const getCity = (m) =>
    m?.organ?.location?.city ||
    m?.donor?.location?.city ||
    m?.donor?.city || m?.location?.city || "—";
  const getViableUntil = (m) => m?.organ?.viable_until || null;
  const getStatus = (m) => m?.organ?.status || m?.status || (m?.donor ? "donor" : "—");

  const getVal = (m, key) => {
    switch (key) {
      case "score": return Number(m.score ?? 0);
      case "type": return String(getType(m));
      case "city": return String(getCity(m));
      case "viableUntil": return getViableUntil(m) ? new Date(getViableUntil(m)).getTime() : 0;
      case "status": return String(getStatus(m));
      default: return "";
    }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(items) ? [...items] : [];
    rows.sort((a, b) => {
      const av = getVal(a, orderBy);
      const bv = getVal(b, orderBy);
      if (av < bv) return order === "asc" ? -1 : 1;
      if (av > bv) return order === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [items, orderBy, order]);

  // 429 countdown
  const [retryLeft, setRetryLeft] = useState(null);
  useEffect(() => {
    if (error?.code === 429 && Number.isFinite(error.retryAfter)) {
      setRetryLeft(error.retryAfter);
    } else {
      setRetryLeft(null);
    }
  }, [error]);
  useEffect(() => {
    if (retryLeft == null) return;
    const t = setInterval(() => setRetryLeft((x) => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [retryLeft]);

  const renderStatusChip = (s) => {
    const val = (s || "").toLowerCase();
    let color = "default";
    if (["ready", "compatible", "ok", "available", "donor"].includes(val)) color = "success";
    else if (["pending", "review", "matching"].includes(val)) color = "warning";
    else if (["expired", "rejected", "unavailable"].includes(val)) color = "error";
    return <Chip label={s || "—"} color={color} size="small" />;
  };

  const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

  // ---- TOP-LEVEL STATES ----
  return (
    <Paper sx={{ p: 2, minHeight: 260 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">Matches {(!loading && !error) ? `(${items?.length || 0})` : ""}</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          {isStale && <Chip size="small" label={`Stale • updated ${timeAgo(lastFetchedAt)}`} />}
          {lastFetchedAt && !isStale && <Chip size="small" variant="outlined" label={`Updated ${timeAgo(lastFetchedAt)}`} />}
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
        // Specialized errors
        const code = error.code;
        if (code === 'NETWORK') {
          return (
            <ErrorState
              message="Cannot reach the API (is the backend running on http://localhost:3001?)."
              onRetry={onRetry}
            />
          );
        }
        if (code === 'TIMEOUT') {
          return <ErrorState message="The match request timed out. Try again." onRetry={onRetry} />;
        }
        if (code === 404) {
          return (
            <Stack spacing={1} sx={{ mt: 1 }}>
              <ErrorState message="Request not found. Your request list may be stale." />
              {onReloadRequests && <Button onClick={onReloadRequests} variant="outlined">Reload requests</Button>}
            </Stack>
          );
        }
        if (code === 401 || code === 403) {
          return <ErrorState message="You don’t have permission to view matches. Please sign in or use a role with access." />;
        }
        if (code === 429) {
          return (
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Alert severity="warning">
                Rate limited. {retryLeft ? `Retry in ${retryLeft}s.` : 'Please wait before retrying.'}
              </Alert>
              <Button variant="outlined" disabled={retryLeft > 0} onClick={onRetry}>
                Retry
              </Button>
            </Stack>
          );
        }
        // 5xx or anything else
        return <ErrorState message={error.message || "Server error"} onRetry={onRetry} />;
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
          onAction={() => { /* clear your filters */ }}
        />
      )}

      {!loading && !error && selectedId && items && items.length > 0 && (
        <Table size="small" sx={{ mt: 1 }}>
          <TableHead>
            <TableRow>
              <TableCell sortDirection={orderBy === "score" ? order : false}>
                <TableSortLabel
                  active={orderBy === "score"}
                  direction={orderBy === "score" ? order : "asc"}
                  onClick={() => handleSort("score")}
                >
                  Score
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === "type" ? order : false}>
                <TableSortLabel
                  active={orderBy === "type"}
                  direction={orderBy === "type" ? order : "asc"}
                  onClick={() => handleSort("type")}
                >
                  Type
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === "city" ? order : false}>
                <TableSortLabel
                  active={orderBy === "city"}
                  direction={orderBy === "city" ? order : "asc"}
                  onClick={() => handleSort("city")}
                >
                  City
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === "viableUntil" ? order : false}>
                <TableSortLabel
                  active={orderBy === "viableUntil"}
                  direction={orderBy === "viableUntil" ? order : "asc"}
                  onClick={() => handleSort("viableUntil")}
                >
                  Viable Until
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={orderBy === "status" ? order : false}>
                <TableSortLabel
                  active={orderBy === "status"}
                  direction={orderBy === "status" ? order : "asc"}
                  onClick={() => handleSort("status")}
                >
                  Status
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sorted.map((m, i) => {
              const type   = getType(m);
              const city   = getCity(m);
              const viable = formatDate(getViableUntil(m));
              const status = getStatus(m);
              return (
                <TableRow key={i}>
                  <TableCell><Chip label={m.score ?? "—"} size="small" variant="outlined" /></TableCell>
                  <TableCell>{type}</TableCell>
                  <TableCell>{city}</TableCell>
                  <TableCell>{viable}</TableCell>
                  <TableCell>{renderStatusChip(status)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Paper>
  );
}
