import { TableRow, TableCell, IconButton } from '@mui/material';
import { memo } from 'react';
import { useThemeColor } from '../../contexts/Theme';

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const MemberRow = memo(function Member({
  name,
  email,
  registrationDate,
  }) {
  const theme = useThemeColor();

  return (
    <TableRow data-cy="member_row">
      <TableCell 
      data-cy="member_row_name"
      sx={{ color: theme.palette.text.primary }}>
        {name}
      </TableCell>

      <TableCell 
      data-cy="member_row_email"
      sx={{ color: theme.palette.text.primary }}>
        {email}
      </TableCell>

      <TableCell 
      data-cy="member_row_reg"
      align="left" sx={{ color: theme.palette.text.primary }}>
        {dateFormat.format(new Date(registrationDate))}
      </TableCell>
    </TableRow>
  );
});

export default MemberRow;