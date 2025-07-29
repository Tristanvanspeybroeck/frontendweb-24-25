import { useState, useMemo, useEffect } from 'react';
import TournamentsList from "../../components/tournaments/TournamentsList";
import AsyncData from '../../components/AsyncData';
import useSWR from 'swr';
import { getAll, deleteById } from '../../api';
import useSWRMutation from 'swr/mutation';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

export default function TournametsListPage() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useSWR('tournaments', getAll)

  const { trigger: deleteTournament, error: deleteError } = useSWRMutation(
    'tournaments',
    deleteById,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text)
    }, 500)
    return () => clearTimeout(timer)
  }, [text])

  const filteredTournaments = useMemo(
    () =>
      tournaments.filter((t) => {
        return t.name.toLowerCase().includes(search.toLowerCase());
      }),
    [search, tournaments],
  );

  return (
    <Box sx={{ px: 2 }}>
      <Typography variant="h4" component="h1" sx={{ padding: 1.5 }}>
        Tournaments
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ maxWidth: 500 }}>
        <TextField
          label="Search"
          variant="outlined"
          value={text}
          onChange={(e) => setText(e.target.value)}
          fullWidth
        />
      </Stack>

      <Box sx={{ mt: 4 }}>
        <AsyncData loading={isLoading} error={error || deleteError}>
          {!error && (
            <TournamentsList tournaments={filteredTournaments} onDelete={deleteTournament} />
          )}
        </AsyncData>
      </Box>
    </Box>
  );
}