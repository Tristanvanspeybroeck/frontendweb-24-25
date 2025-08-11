import TournamentRow from "./TournamentRow";
import { TableCell, Alert, Box, TableContainer, Table, Paper, TableHead, TableRow, TableBody, TableSortLabel } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';
import { useState } from "react";
import TableHeader from "../UI/TableHeader";

export default function TournamentsTable({ tournaments, onDelete }) {
  const theme = useThemeColor();

  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedTournaments = [...tournaments].sort((a, b) => {
    const valueA = a[orderBy];
    const valueB = b[orderBy];

    if (valueA < valueB) return order === 'asc' ? -1 : 1;
    if (valueA > valueB) return order === 'asc' ? 1 : -1;
    return 0;
  });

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
          <Table data-cy="tournament_table">
            <TableHead  >
              <TableRow >
                <TableHeader
                  name="Name"
                  columnKey="name"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}
                />
                <TableHeader
                  name="Game"
                  columnKey="game"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}

                />
                <TableHeader
                  name="Price money"
                  columnKey="priceMoney"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}
                />
                <TableHeader
                  name="Date"
                  columnKey="date"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}
                  />
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedTournaments.map((t) => (
                <TournamentRow key={t.id}  {...t} onDelete={onDelete} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};
