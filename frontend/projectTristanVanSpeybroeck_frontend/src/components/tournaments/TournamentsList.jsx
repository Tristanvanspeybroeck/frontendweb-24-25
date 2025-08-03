import Tournament from "./Tournament";
import { Grid, Alert, Box } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';

export default function TournamentsList ({ tournaments, onDelete }) {
  const theme = useThemeColor();

  if (tournaments.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 3, backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }}>
        There are no tournaments yet.
      </Alert>
    );
  }
  
  return (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={3}>
        {tournaments.map((t) => (
          <Grid item key={t.id} xs={12} sm={4} md={4} lg={3}>
            <Tournament {...t} onDelete={onDelete} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
