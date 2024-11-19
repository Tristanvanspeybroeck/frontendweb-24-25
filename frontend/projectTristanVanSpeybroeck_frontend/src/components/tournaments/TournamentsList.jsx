import { TOURNAMENT_DATA } from "../../api/mock_data";
import Tournament from "./Tournament";
import { useState, useMemo } from "react";

const TournametsList = () => {
  const [tournaments, setTournaments] = useState(TOURNAMENT_DATA);
  const [text, setText] = useState('');
  const [search, setSearch] = useState(''); 

  const filteredTournaments = useMemo(
    () =>
      TOURNAMENT_DATA.filter((t) => {
        console.log('filtering...');
        return t.name.toLowerCase().includes(search.toLowerCase());
      }),
    [search],[tournaments],
  );

  const handleDeleteTournament = (id) => {
    setTournaments((tournaments) => tournaments.filter((t) => t.id !== id));
  }
  return (
    <>
    <div className='input-group mb-3 w-50'>
        <input
          type='search'
          id='search'
          className='form-control rounded'
          placeholder='Search'
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button 
        type='button' 
        className='btn btn-outline-primary'
        onClick={() => setSearch(text)}>
          Search
        </button>

      </div>
    <div className='grid mt-3'>
    {/* <TournamentsTable tournaments={filteredTournaments} /> */}
      <div className='row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xxl-4 g-3'>
        {filteredTournaments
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
    </>
  );
}

export default TournametsList;
