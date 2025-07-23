import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/App.jsx';
import NotFound from './pages/NotFound.jsx';
import CreateTournament from './pages/CreateTournament.jsx'
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom'; // 👈
import TournametsList from './pages/TournamentsList.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  { path: 'tournaments', element: <TournametsList /> },
  { path: 'createTournaments', element: <CreateTournament/> },
  { path: '*', element: <NotFound /> },

]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
