import { useState, useMemo} from 'react';
import TournametsList from "../../components/tournaments/TournamentsList";
import AsyncData from '../../components/AsyncData';
import useSWR from 'swr';
import { getAll } from '../../api';

export default function TournametsListPage (){
  // const [tournaments, setTournaments] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  // const [loading, setLoading] = useState(true);
  // const [error, setError] = useState(null);

  const {
    data: tournaments = [],
    isLoading,
    error,
  } = useSWR('tournaments', getAll)

    const filteredTournaments = useMemo(
    () =>
      tournaments.filter((t) => {
        return t.name.toLowerCase().includes(search.toLowerCase());
      }),
    [search, tournaments],
  );
  
  return (
    <>
      <h1>Tournaments</h1>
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
          onClick={() => setSearch(text)}
        >
          Search
        </button>
      </div>

      <div className='mt-4'>
        <AsyncData loading={isLoading} error={error}>
          {!error ? (
            <TournametsList tournaments={filteredTournaments} />
          ) : null}
        </AsyncData>
      </div>
    </>
  );
}