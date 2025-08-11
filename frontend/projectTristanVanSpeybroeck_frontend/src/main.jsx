import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import NotFound from './pages/NotFound.jsx';
import Login from './pages/Login.jsx';
import Logout from './pages/Logout.jsx';
import TournamentDetails from './pages/Tournament/TournamentDetails.jsx';
import './index.css';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import TournametsList from './pages/Tournament/TournamentsList.jsx';
import Layout from './pages/Layout.jsx';
import AddOrEditTournament from './pages/Tournament/AddOrEditTournament.jsx';
import { ThemeProvider } from './contexts/Theme.context.jsx';
import MyTournaments from './pages/Tournament/MyTournaments.jsx';
import { AuthProvider } from './contexts/Auth.context.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import Register from './pages/Register.jsx';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/logout',
    element: <Logout />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: '/',
        element: <Navigate replace to='/tournaments' />,
      },
      {
        path: '/tournaments',
        children: [
          {
            index: true,
            element: <TournametsList />,
          },

          {
            path: '',
            element: <PrivateRoute />,
            children: [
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
            ]
          },

        ],
      },
      {
        path: '/mytournaments',
        element: <PrivateRoute />,
        children: [
          {
            index: true,
            element: <MyTournaments />,
          }
        ]
      },
      { path: '*', element: <NotFound /> },

    ]
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
