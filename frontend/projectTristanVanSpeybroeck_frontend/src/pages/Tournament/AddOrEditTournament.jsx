import AsyncData from "../../components/AsyncData";
import TournamentForm from "../../components/tournaments/TournamentForm";
import useSWRMutation from 'swr/mutation';
import { useParams } from 'react-router-dom';
import { save, getById } from '../../api';
import useSWR from "swr";

export default function AddOrEditTournament() {
  const { id } = useParams();

  const {
    data: tournament,
    error: tournamentError,
    isloading: tournamentLoading,
  } = useSWR(id ? `tournaments/${id}` : null, getById)

  const { trigger: saveTournament, error: saveError } = useSWRMutation(
    'tournaments',
    save,
  );

  return (
    <AsyncData error={tournamentError || saveError}
      loading={tournamentLoading}>
      <TournamentForm
        tournament={tournament}
        saveTournament={saveTournament} />
    </AsyncData>
  );
}
