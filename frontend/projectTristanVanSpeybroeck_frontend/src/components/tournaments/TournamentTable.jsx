import TournamentRow from "./TournamentRow";
import { TableCell, Alert, Box, TableContainer, Table, Paper, TableHead, TableRow, TableBody, TableSortLabel } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';
import { useState } from "react";

export default function TournamentsTable({ tournaments, onDelete }) {
  const theme = useThemeColor();

  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  if (tournaments.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 3, backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }}>
        There are no tournaments yet.
      </Alert>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Paper >
        <TableContainer sx={{ bgcolor: theme.palette.background.default }}>
          <Table >
            <TableHead  >
              <TableRow >
                <TableCell >
                  <TableSortLabel
                    active={orderBy === 'name'}
                    direction={orderBy === 'name' ? order : 'asc'}
                    onClick={() => handleSort('name')}
                    sx={{
                      // basis-kleur
                      color: theme.palette.text.primary,
                      fontWeight: 'bold',

                      // hover en actieve staat overnemen
                      '&:hover': {
                        color: theme.palette.text.primary,
                      },
                      '&.Mui-active': {
                        color: theme.palette.text.primary,
                      },
                      '&.Mui-active .MuiTableSortLabel-icon': {
                        color: theme.palette.text.primary,
                        opacity: 1,
                      }
                    }}
                  >
                    Name
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
                  Game
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
                  Price money
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
                  Date
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tournaments.map((t) => (
                <TournamentRow key={t.id}  {...t} onDelete={onDelete} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};
