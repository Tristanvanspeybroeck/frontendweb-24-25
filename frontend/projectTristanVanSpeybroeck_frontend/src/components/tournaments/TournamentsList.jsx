import Tournament from "./Tournament";
import { Grid, Alert, Box } from "@mui/material";
import { useThemeColor } from '../../contexts/Theme';

export default function TournamentsList ({ tournaments }) {
  const theme = useThemeColor();

  if (tournaments.length === 0) {
    return (
      <Alert data-cy="tournaments_not_found" severity="info" sx={{ mt: 3, backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }}>
        There are no tournaments yet.
      </Alert>
    );
  }
  
  return (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={3}>
        {tournaments.map((t) => (
          <Grid key={t.id} data-cy="tournament_list">
            <Tournament {...t} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
