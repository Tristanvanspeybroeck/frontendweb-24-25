// src/components/TournamentRow.jsx
import { TableRow, TableCell, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { memo } from 'react';
import { useThemeColor } from '../../contexts/Theme';
import { useNavigate } from 'react-router';

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const amountFormat = new Intl.NumberFormat('nl-BE', {
  currency: 'EUR',
  style: 'currency',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const TournamentRow = memo(function Tournament({
  id,
  name,
  game = 'Unknown game',
  priceMoney = 0,
  date,
  onDelete }) {
  const theme = useThemeColor();
  const navigate = useNavigate();

  const goToDetailPage = () => {
    navigate(`/tournaments/${id}`);
  };

  return (
    <TableRow hover key={id} onClick={goToDetailPage}>
      <TableCell sx={{ color: theme.palette.text.primary }}>
        {name}
      </TableCell>

      <TableCell sx={{ color: theme.palette.text.primary }}>
        {game}
      </TableCell>

      <TableCell sx={{ color: theme.palette.text.primary }}>
        {amountFormat.format(priceMoney)}
      </TableCell>

      <TableCell align="center" sx={{ color: theme.palette.text.primary }}>
        {dateFormat.format(new Date(date))}
      </TableCell>

      <TableCell>
        <IconButton
          size="small"
          sx={{ color: theme.palette.primary.main }}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
});

export default TournamentRow;