import { useState, useMemo, useEffect, useCallback } from 'react';
import TournamentsList from "../../components/tournaments/TournamentsList";
import AsyncData from '../../components/AsyncData';
import useSWR from 'swr';
import { getAll, deleteById } from '../../api';
import useSWRMutation from 'swr/mutation';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useThemeColor } from '../../contexts/Theme';
import { Grid } from '@mui/material';

export default function TournametsListPage() {
  const theme = useThemeColor();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useSWR('tournaments', getAll);

  const { trigger: deleteTournament, error: deleteError } = useSWRMutation(
    'tournaments',
    deleteById,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text);
    }, 500);
    return () => clearTimeout(timer);
  }, [text]);

  const filteredTournaments = useMemo(
    () =>
      tournaments.filter((t) => {
        return t.name.toLowerCase().includes(search.toLowerCase());
      }),
    [search, tournaments],
  );

  const handleDeleteTournament = useCallback(async (id) => {
    await deleteTournament(id);
    alert('Tournament is removed');
  }, [deleteTournament]);


  return (
    <Box
      sx={{
        px: 2,
        background: theme.palette.background.paper,
        minHeight: '100vh',
      }}
    >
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
        Tournaments
      </Typography>

      <Grid
        container
        spacing={2}
        sx={{
          maxWidth: 500,
          mt: 3,
        }}
      >
        <TextField
          label="Search"
          variant="outlined"
          value={text}
          onChange={(e) => setText(e.target.value)}
          fullWidth
          sx={{
            '& label.Mui-focused': {
              color: theme.palette.secondary.main,
            },
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: theme.palette.primary.main,
                color: theme.palette.text.primary,
              },
              '&:hover fieldset': {
                borderColor: theme.palette.secondary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.secondary.main,
              },
            },
            '& .MuiOutlinedInput-input': {
              color: theme.palette.text.primary,
            },
            '& label': {
              color: theme.palette.text.secondary,
            },
          }}
        />
      </Grid>

      <Box sx={{ mt: 4 }}>
        <AsyncData loading={isLoading} error={error || deleteError}>
          {!error && (
            <TournamentsList tournaments={filteredTournaments} onDelete={handleDeleteTournament} />
          )}
        </AsyncData>
      </Box>
    </Box>
  );
}
