import { useState, useMemo, useEffect, useCallback } from 'react';
import AsyncData from "../../components/AsyncData";
import useSWR from 'swr';
import useSWRMutation from "swr/mutation";
import TournamentsTable from "../../components/tournaments/TournamentTable";
import { getAll, deleteById } from "../../api";

export default function MyTournaments() {

  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useSWR('tournaments', getAll);

  const { trigger: deleteTournament, error: deleteError } = useSWRMutation(
    'tournaments',
    deleteById,
  );

  const handleDeleteTournament = useCallback(async (id) => {
    await deleteTournament(id);
    alert('Tournament is removed');
  }, [deleteTournament]);

  return (
    <AsyncData loading={isLoading} error={error || deleteError}>
      {!error && (
        <TournamentsTable tournaments={tournaments} onDelete={handleDeleteTournament} />
      )}
    </AsyncData>
  )
}