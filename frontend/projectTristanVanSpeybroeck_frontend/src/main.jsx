import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/App.jsx';
import NotFound from './pages/NotFound.jsx';
import CreateTournament from './pages/Tournament/CreateTournament.jsx'
import TournamentDetails from './pages/Tournament/TournamentDetails.jsx';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom'; // 👈
import TournametsList from './pages/Tournament/TournamentsList.jsx';
import Layout from './pages/Layout.jsx';

const router = createBrowserRouter([
  {
  element: <Layout/>,
  children: [
  {
    path: '/',
    element: <App />,
  },
  {
  path: '/tournaments',
  children: [
    {
      index: true,
      element: <TournametsList />,
    },
    {
      path: ':id',
      element: <TournamentDetails />,
    },
  ],
  },
  { path: 'createTournaments', element: <CreateTournament/> },
  { path: '*', element: <NotFound /> },

  ]},
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
