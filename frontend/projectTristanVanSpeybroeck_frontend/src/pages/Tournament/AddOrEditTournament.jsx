import AsyncData from "../../components/AsyncData";
import TournamentForm from "../../components/tournaments/TournamentForm";
import useSWRMutation from 'swr/mutation';
import { useParams } from 'react-router-dom';
import { save, getById } from '../../api';
import useSWR from "swr";
import { Box } from "@mui/material";
import PageHeader from "../../components/UI/Header";
import { useThemeColor } from "../../contexts/Theme";

export default function AddOrEditTournament() {
  const { id } = useParams();
  const theme = useThemeColor();

  const {
    data: tournament,
    error: tournamentError,
    isLoading: tournamentLoading,
  } = useSWR(id ? `tournaments/${id}` : null, getById)

  const { trigger: saveTournament, error: saveError } = useSWRMutation(
    'tournaments',
    save,
  );

  return (
    <Box
      sx={{
        px: 2,
        background: theme.palette.background.paper,
        minHeight: '100vh',
      }}>
      <PageHeader name={id ? 'Edit Tournament' : 'Create Tournament'} />
      <Box data-cy='Box'
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 4,
          backgroundColor: theme.palette.background.paper,

        }}
      >
        <AsyncData error={tournamentError || saveError}
          loading={tournamentLoading}>
          <TournamentForm
            tournament={tournament}
            saveTournament={saveTournament} />
        </AsyncData>
        </Box>
      </Box>
      );
}
