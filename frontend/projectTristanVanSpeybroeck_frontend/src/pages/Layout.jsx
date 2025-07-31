// src/pages/Layout.jsx
import { Outlet, ScrollRestoration } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Box from '@mui/material/Box';
import { useThemeColor } from '../contexts/Theme';

export default function Layout() {
  const theme = useThemeColor()
  return (
    <Box padding='15px' sx={{
      bgcolor: theme.palette.background.paper, minHeight: '100vh', fontStyle: 'normal',
    }} >
      <Navbar />
      <Outlet />
      <ScrollRestoration />
    </Box>
  );
}
