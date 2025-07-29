import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/App.jsx';
import NotFound from './pages/NotFound.jsx';
import TournamentDetails from './pages/Tournament/TournamentDetails.jsx';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import TournametsList from './pages/Tournament/TournamentsList.jsx';
import Layout from './pages/Layout.jsx';
import AddOrEditTransaction from './pages/Tournament/AddOrEditTournament.jsx';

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
            element: <AddOrEditTransaction />
          },
          {
            path: 'edit/:id',
            element: <AddOrEditTransaction />
          },
        ],
      },
      { path: '*', element: <NotFound /> },

    ]
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
