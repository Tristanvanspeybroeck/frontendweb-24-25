// src/pages/Layout.jsx
import { Outlet, ScrollRestoration } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Box from '@mui/material/Box';

export default function Layout() {
  return (
    <Box padding='15px' >
      <Navbar />
      <Outlet />
      <ScrollRestoration/>
    </Box>
  );
}
