import { useCallback } from 'react';
import AsyncData from "../../components/AsyncData";
import useSWR from 'swr';
import { mutate } from 'swr';
import useSWRMutation from "swr/mutation";
import TournamentsTable from "../../components/tournaments/TournamentTable";
import { getAll, deleteById } from "../../api";
import { Box } from '@mui/material';
import PageHeader from '../../components/UI/Header';
import { useThemeColor } from '../../contexts/Theme';

export default function MyTournaments() {
  const theme = useThemeColor();

  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useSWR('tournaments/me', getAll);

  const { trigger: deleteTournament, error: deleteError } = useSWRMutation(
    'tournaments',
    deleteById,
  );

  const handleDeleteTournament = useCallback(async (id) => {
    await deleteTournament(id);
    mutate('tournaments/me');
    alert('Tournament is removed');
  }, [deleteTournament]);

  return (
    <Box
      sx={{
        px: 2,
        background: theme.palette.background.paper,
        minHeight: '100vh',
      }}>
      <PageHeader name='My Tournaments' />

      <AsyncData loading={isLoading} error={error || deleteError}>
        {!error && (
          <TournamentsTable tournaments={tournaments} onDelete={handleDeleteTournament} />
        )}
      </AsyncData>
    </Box>
  )
}