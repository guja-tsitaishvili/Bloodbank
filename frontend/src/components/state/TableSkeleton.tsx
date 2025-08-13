// components/state/TableSkeleton.tsx
import { Skeleton, Box } from "@mui/material";
export default function TableSkeleton() {
  return (
    <Box sx={{ p: 2 }}>
      {[...Array(6)].map((_, i) => (
        <Skeleton key={i} variant="rectangular" height={40} sx={{ mb: 1 }} />
      ))}
    </Box>
  );
}
