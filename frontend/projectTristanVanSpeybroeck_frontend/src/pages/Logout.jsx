import { useEffect } from 'react';
import { useAuth } from '../contexts/Auth';
import { Box, Typography, CircularProgress } from '@mui/material';
import { useThemeColor } from '../contexts/Theme';

export default function Logout() {
  const { isAuthed, logout } = useAuth();
  const theme = useThemeColor();
  useEffect(() => {
    logout();
  }, [logout]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: 4,
        backgroundColor: theme.palette.background.paper,
        color: 'text.primary',
      }}
    >
      {isAuthed ? (
        <>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography variant="h5" align="center" color={theme.palette.text.primary}>
            Logging out...
          </Typography>
        </>
      ) : (
        <Typography variant="h5" align="center" color={theme.palette.text.primary}>
          You are successfully logged out
        </Typography>
      )}
    </Box>
  );
}