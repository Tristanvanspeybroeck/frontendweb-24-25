import Tournament from "./components/tournaments/Tournament";
import {TOURNAMENT_DATA} from "./api/mock_data";
import TournametsList from "./components/tournaments/TournamentsList";

function App() {
  // const tourn = TOURNAMENT_DATA[0];
  return (
    <div className="App">
      {TOURNAMENT_DATA.map((tourn) => (
        <Tournament 
      key={tourn.id}
      {...tourn}
      // name={tourn.name}
      // description={tourn.description}
      // game={tourn.game}
      // priceMoney={tourn.priceMoney}/>
      />
      ))}
      <TournametsList/>
    
    </div>
  );
}

export default App;