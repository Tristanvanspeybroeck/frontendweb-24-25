// src/App.jsx
import { Link } from 'react-router-dom'; // 👈

const App = () => {
  return (
    <div>
      <h1>Welkom!</h1>
      <p>Kies één van de volgende links:</p>
      <ul>
        <li>
          <Link to='/tournaments'>Tournaments</Link> {/* 👈 */}
        </li>
        <li>
          <Link to='/createTournaments'>CreateTournament</Link> {/* 👈 */}
        </li>
      </ul>
    </div>
  );
}
export default App;
