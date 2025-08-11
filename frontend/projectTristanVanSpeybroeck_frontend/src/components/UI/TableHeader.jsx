import { TableCell, TableSortLabel } from "@mui/material";
import { useThemeColor } from "../../contexts/Theme";

export default function TableHeader({ name, columnKey, orderBy, order, handleSort }) {
  const theme = useThemeColor();

  return (
    <TableCell>
      <TableSortLabel
        active={orderBy === columnKey}
        direction={orderBy === columnKey ? order : 'asc'}
        onClick={() => handleSort(columnKey)}
        data-cy={`tournament_header_${columnKey}`}
        sx={{
          color: theme.palette.text.primary,
          fontWeight: 'bold',
          '&:hover': {
            color: theme.palette.text.primary,
          },
          '&.Mui-active': {
            color: theme.palette.text.primary,
          },
          '&.Mui-active .MuiTableSortLabel-icon': {
            color: theme.palette.text.primary,
            opacity: 1,
          },
        }}
      >
        {name}
      </TableSortLabel>
    </TableCell>
  );
}
