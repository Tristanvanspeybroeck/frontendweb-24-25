import Tournament from "../components/tournaments/Tournament";
import {TOURNAMENT_DATA} from "../api/mock_data";
import TournametsList from "../components/tournaments/TournamentsList";

function App() {
  // const tourn = TOURNAMENT_DATA[0];
  return (
    <div >
      <TournametsList/>
    </div>
  );
}

export default App;