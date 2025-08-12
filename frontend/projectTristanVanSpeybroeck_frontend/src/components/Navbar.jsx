import NavbarButton from './UI/navbarButton';
import { AppBar, Toolbar, Box, Avatar, Menu, MenuItem, ListItemIcon, Divider, IconButton, Tooltip, Switch } from '@mui/material';
import { Login as LoginIcon, Logout, SportsEsportsOutlined as SportsEsportsIcon } from '@mui/icons-material';
import { useTheme, useThemeColor } from '../contexts/Theme';
import * as React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/Auth';

export default function Navbar() {
  const { mode, toggleTheme } = useTheme();
  const theme = useThemeColor();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const { isAuthed } = useAuth();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar
      position="static"
      color="default"
      elevation={1}
      sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.text.primary }}
    >
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
          <NavbarButton link='/tournaments' name='Tournaments' />
          <NavbarButton link='/tournaments/add' name='create' />

        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Switch
          checked={mode === 'dark'}
          onChange={toggleTheme}
          sx={{
            '& .MuiSwitch-switchBase.Mui-checked': {
              color: theme.palette.primary.main,
            },
            '& .MuiSwitch-track': {
              backgroundColor: mode === 'dark' ? '#2E2E2E' : '#BDBDBD',
            },
            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
              backgroundColor: theme.palette.secondary.main,
            },
            '& .MuiSwitch-thumb': {
              boxShadow: mode === 'dark'
                ? '0 2px 6px rgba(0,0,0,0.5)'
                : '0 2px 6px rgba(0,0,0,0.3)',
            },
          }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
          <Tooltip title="Account settings">
            <IconButton
              onClick={handleClick}
              size="small"
              sx={{ ml: 2 }}
              aria-controls={open ? 'account-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.secondary.main }} />
            </IconButton>
          </Tooltip>
        </Box>

        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={open}
          onClose={handleClose}
          onClick={handleClose}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                bgcolor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                '&::before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: theme.palette.background.paper,
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleClose}>
            <Avatar sx={{ bgcolor: theme.palette.secondary.main }} /> Profile
          </MenuItem>
          <Divider />
          {isAuthed ? (
            <>
              <MenuItem component={NavLink}
                to="/mytournaments"
                onClick={handleClose}>
                <ListItemIcon>
                  <SportsEsportsIcon fontSize="small" sx={{ color: theme.palette.primary.main }} />
                </ListItemIcon >
                My tournaments
              </MenuItem>
              <MenuItem component={NavLink} to="/logout" onClick={handleClose} data-cy="logout_btn"
              >
                <ListItemIcon>
                  <Logout fontSize="small" sx={{ color: theme.palette.primary.main }} />
                </ListItemIcon>
                Logout
              </MenuItem>
            </>
          ) : (
            <MenuItem component={NavLink} to="/login" onClick={handleClose}>
              <ListItemIcon>
                <LoginIcon fontSize="small" sx={{ color: theme.palette.primary.main }} />
              </ListItemIcon>
              Login
            </MenuItem>
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
