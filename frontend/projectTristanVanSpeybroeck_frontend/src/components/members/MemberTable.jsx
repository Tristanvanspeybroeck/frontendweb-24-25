
import MemberRow from "./MemberRow";
import { Alert, Box, TableContainer, Table, Paper, TableHead, TableRow, TableBody, TableSortLabel } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';
import { useState } from "react";
import TableHeader from "../UI/TableHeader";

export default function MemberTable({ members }) {
  const theme = useThemeColor();

  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedMembers = [...members].sort((a, b) => {
    const valueA = a[orderBy];
    const valueB = b[orderBy];

    if (valueA < valueB) return order === 'asc' ? -1 : 1;
    if (valueA > valueB) return order === 'asc' ? 1 : -1;
    return 0;
  });

  if (members.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 3, backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }}>
        There are no members registered yet.
      </Alert>
    );
  }

  return (
    <Box sx={{
      minHeight: '70vh',
      display: 'flex',
      justifyContent: 'right',
      alignItems: 'center',
      px: 2,
      backgroundColor: theme.palette.background.paper,
    }}>
      <Paper >
        <TableContainer sx={{ bgcolor: theme.palette.background.default }}>
          <Table >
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
                  name="Email"
                  columnKey="email"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}
                />
                <TableHeader
                  name="Registration date"
                  columnKey="registrationDate"
                  orderBy={orderBy}
                  order={order}
                  handleSort={handleSort}
                />
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedMembers.map((m) => (
                <MemberRow key={m.id} {...m} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};
