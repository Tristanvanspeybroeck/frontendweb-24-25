import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/App.jsx';
import NotFound from './pages/NotFound.jsx';
import TournamentDetails from './pages/Tournament/TournamentDetails.jsx';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import TournametsList from './pages/Tournament/TournamentsList.jsx';
import Layout from './pages/Layout.jsx';
import AddOrEditTournament from './pages/Tournament/AddOrEditTournament.jsx';
import { ThemeProvider } from './contexts/Theme.context.jsx';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { be } from 'date-fns/locale';
import { patch } from '@mui/material';
import MyTournaments from './pages/Tournament/MyTournaments.jsx';

const router = createBrowserRouter([
  {
    element: <Layout />,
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
          {
            path: 'add',
            element: <AddOrEditTournament />
          },
          {
            path: 'edit/:id',
            element: <AddOrEditTournament />
          },
        ],
      },
      {
        path: '/mytournaments',
        element: <MyTournaments />
      },
      { path: '*', element: <NotFound /> },

    ]
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
