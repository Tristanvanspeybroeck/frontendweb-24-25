// src/components/TournamentRow.jsx
import { TableRow, TableCell, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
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

  const handleEdit = () => {
    navigate(`/tournaments/edit/${id}`)
  }

  return (
    <TableRow key={id} onClick={goToDetailPage}
    data-cy="tournament_row"
      sx={{
        '&:hover': {
          cursor: 'pointer',
          backgroundColor: theme.palette.background.paper
        }
      }}
    >
      <TableCell data-cy="tournament_name" sx={{ color: theme.palette.text.primary }}>
        {name}
      </TableCell>

      <TableCell data-cy="tournament_game" sx={{ color: theme.palette.text.primary }}>
        {game}
      </TableCell>

      <TableCell data-cy="tournament_priceMoney" sx={{ color: theme.palette.text.primary }}>
        {amountFormat.format(priceMoney)}
      </TableCell>

      <TableCell data-cy="tournament_date" align="left" sx={{ color: theme.palette.text.primary }}>
        {dateFormat.format(new Date(date))}
      </TableCell>

      <TableCell data-cy="delete_tournament_btn">
        <IconButton
          size="small"
          sx={{
            color: theme.palette.primary.main,
            '&:hover': {
              backgroundColor: theme.palette.text.primary,
              opacity: 0.8,
            },
          }}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </TableCell>
      <TableCell >
        <IconButton
          data-cy="edit_tournament_btn"
          size="small"
          sx={{
            color: theme.palette.secondary.main,
            '&:hover': {
              backgroundColor: theme.palette.text.primary,
              opacity: 0.8,
            },
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleEdit();
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
});

export default TournamentRow;