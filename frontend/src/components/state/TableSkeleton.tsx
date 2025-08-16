import { Table, TableHead, TableRow, TableCell, TableBody, Skeleton } from '@mui/material';

type Props = {
  /** Number of skeleton rows to render (default 5) */
  rows?: number;
  /** Number of columns to render (default 5) */
  cols?: number;
};

/** Generic table skeleton used across pages. */
export default function TableSkeleton({ rows = 5, cols = 5 }: Props) {
  const r = Array.from({ length: rows });
  const c = Array.from({ length: cols });

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          {c.map((_, i) => (
            <TableCell key={`h-${i}`}>
              <Skeleton variant="text" />
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {r.map((_, ri) => (
          <TableRow key={`r-${ri}`}>
            {c.map((__, ci) => (
              <TableCell key={`c-${ri}-${ci}`}>
                <Skeleton variant="text" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
