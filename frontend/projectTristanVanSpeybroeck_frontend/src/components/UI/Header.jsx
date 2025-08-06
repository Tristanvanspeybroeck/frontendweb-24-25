import { Typography } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';

export default function PageHeader({name}) {
  const theme = useThemeColor();
  return (
    <Typography
      variant="h4"
      component="h1"
      sx={{
        padding: 1.5,
        color: theme.palette.primary.main,
        borderBottom: `2px solid ${theme.palette.primary.main}`,
        fontWeight: 'bold',
      }}
    >
      {name}
    </Typography>
  );
}