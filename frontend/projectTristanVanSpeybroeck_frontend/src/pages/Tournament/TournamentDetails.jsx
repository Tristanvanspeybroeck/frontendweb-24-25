import { useParams } from "react-router"
import { Box } from "@mui/material"
import Details from "../../components/tournaments/TournamentDetails"
import useSWR from "swr"
import useSWRMutation from 'swr/mutation';
import { getById, getAll, save } from "../../api"
import AsyncData from "../../components/AsyncData"
import MemberTable from "../../components/members/MemberTable"
import { useThemeColor } from "../../contexts/Theme"
import PageHeader from "../../components/UI/Header"


export default function TournamentDetails() {
  const { id } = useParams();
  const theme = useThemeColor();

  const {
    data: tournament,
    isLoading,
    error,
  } = useSWR(`tournaments/${id}`, getById);

  const {
    data: members = [],
    isLoading: membersLoading,
    error: memberError,
  } = useSWR(`tournaments/${id}/members`, getAll);

  const { trigger: registerMember, error: registerError } = useSWRMutation(
    `tournaments/${id}/members`,
    save,
  );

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
      <AsyncData loading={isLoading || membersLoading} error={error || memberError || registerError}>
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
            <Box sx={{minWidth: 300, }}>
              <Details {...tournament} registerMember={registerMember} />
            </Box>
            <Box sx={{minWidth: 500 }}>
              <MemberTable members={members} />
            </Box>
          </Box>
        )}
      </AsyncData>
    </>
  );

}