import { useParams } from "react-router"
import { Box } from "@mui/material"
import Details from "../../components/tournaments/TournamentDetails"
import useSWR from "swr"
import useSWRMutation from 'swr/mutation';
import { getById, getAll, save, deleteSelf } from "../../api"
import AsyncData from "../../components/AsyncData"
import MemberTable from "../../components/members/MemberTable"
import PageHeader from "../../components/UI/Header"
import { useEffect, useState } from 'react';
import { useAuth } from "../../Contexts/Auth";
import { mutate } from "swr";




export default function TournamentDetails() {
  const [isRegistered, setIsRegistered] = useState(false);

  const { id } = useParams();
  const { user: currentUser } = useAuth()

  const {
    data: tournament,
    isLoading,
    error,
  } = useSWR(`tournaments/${id}`, getById);

  const {
    data: members = [],
    isLoading: membersLoading,
    error: membersError,
  } = useSWR(`tournaments/${id}/members`, getAll);

  const {
    data: member,
    isLoading: memberLoading,
    error: memberError,
  } = useSWR(
    currentUser?.id ? `tournaments/${id}/members/${currentUser.id}` : null,
    getById
  );

  const { trigger: registerMember, error: registerError } = useSWRMutation(
    `tournaments/${id}/members`,
    save,
  );

  const { trigger: unRegisterMember, error: unRegisterError } = useSWRMutation(
    `tournaments/${id}/members`,
    deleteSelf,
  );

  const handleRegister = async () => {
    await registerMember({});
    await mutate(`tournaments/${id}/members/${currentUser.id}`, undefined, { revalidate: true });
    await mutate(`tournaments/${id}/members`, undefined, { revalidate: true });
  };

  const handleUnregister = async () => {
    await unRegisterMember();
    await mutate(`tournaments/${id}/members/${currentUser.id}`, undefined, { revalidate: true });
    await mutate(`tournaments/${id}/members`, undefined, { revalidate: true });
  };


  useEffect(() => {
    if (member) {
      setIsRegistered(true);
    } else if (memberError?.status === 404) {
      setIsRegistered(false);
    }
  }, [member, memberError]);

  if (!tournament) {
    return (
      <Box>
        <Box component='h1'>Tournament not found</Box>
        <p>No tournament found with id {id}</p>
      </Box>
    )
  }
  return (
    <>
      <PageHeader name='Details tournament' />
      <AsyncData loading={isLoading || membersLoading || memberLoading} error={error || membersError || registerError || unRegisterError}>
        {!error && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 4,
              px: 4,
              py: 4,
            }}
          >
            <Box sx={{ minWidth: 300, }}>
              <Details {...tournament} registerMember={handleRegister} unRegisterMember={handleUnregister} isRegistered={isRegistered} />
            </Box>
            <Box sx={{ minWidth: 500 }}>
              <MemberTable members={members} />
            </Box>
          </Box>
        )}
      </AsyncData>
    </>
  );

}