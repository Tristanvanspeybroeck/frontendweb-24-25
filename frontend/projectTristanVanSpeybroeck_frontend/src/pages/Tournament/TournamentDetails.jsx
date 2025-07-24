import { useParams } from "react-router"
import { TOURNAMENT_DATA } from "../../api/mock_data"

const TournamentDetials = () => { 

  const {id} = useParams()
  const idAsNum = Number(id)

  const tournament = TOURNAMENT_DATA.find(p => p.id === idAsNum)

  if(!tournament){
    return (
      <div>
        <h1>Tournament not found</h1>
        <p>No tournament found with id {id}</p>
      </div>
    )
  }
  return (
    <div>
      <h1>{tournament.name}</h1>
      <p>Here comes the details from tournament {tournament.name}</p>
    </div>
  )
}

export default TournamentDetials