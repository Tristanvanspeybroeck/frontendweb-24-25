import { TOURNAMENT_DATA } from "../../api/mock_data";
import Tournament from "./Tournament";
import { useState } from "react";

const TournametsList = () => {
  const [tournaments, setTournaments] = useState(TOURNAMENT_DATA);

  const handleDeleteTournament = (id) => {
    setTournaments((tournaments) => tournaments.filter((t) => t.id !== id));
  }
  return (
    <div className='grid mt-3'>
      <div className='row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xxl-4 g-3'>
        {tournaments
          .sort((a, b) =>
            a.name.toUpperCase().localeCompare(b.name.toUpperCase()),
          )
          .map((t) => (
            <div className='col' key={t.id}>
              <Tournament {...t} onDelete={handleDeleteTournament} />
            </div>
          ))}
      </div>
    </div>
  );
}

export default TournametsList;
