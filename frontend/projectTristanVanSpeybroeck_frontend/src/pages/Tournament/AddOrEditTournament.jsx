import AsyncData from "../../components/AsyncData";
import TournamentForm from "../../components/tournaments/TournamentForm";
import useSWRMutation from 'swr/mutation'; // 👈 1
import { getAll, save } from '../../api'; // 👈 1

export default function AddOrEditTournament() {
    const { trigger: saveTournament, error: saveError } = useSWRMutation(
    'tournaments',
    save,
  );

  return (
    <AsyncData error={saveError}>
      <TournamentForm saveTournament={saveTournament}/>
    </AsyncData>
  );
}
