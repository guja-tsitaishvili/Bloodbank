// components/state/EmptyState.tsx
import { Box, Typography, Button } from "@mui/material";
import InboxIcon from "@mui/icons-material/Inbox";

export default function EmptyState({
  title = "Nothing here yet",
  subtitle = "Try adjusting filters or create new data.",
  actionLabel,
  onAction
}: {
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>
      <InboxIcon fontSize="large" />
      <Typography variant="h6" sx={{ mt: 1, color: "text.primary" }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        {subtitle}
      </Typography>
      {actionLabel && onAction && (
        <Button sx={{ mt: 2 }} variant="contained" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
