import { createTheme } from '@mui/material';
import { useContext } from 'react';
import { ThemeContext } from './Theme.context';

export const themes = {
  light: createTheme({
    palette: {
      mode: 'light',
      primary: {
        main: '#FF4C05', 
      },
      secondary: {
        main: '#FFA21A', 
      },
      background: {
        default: '#ffffff',
        paper: '#FFEADE',
      },
      text: {
        primary: '#000000',
        secondary: '#333333',
      },
      error: {
        main: '#FF0000'
      },
    },
  }),

  dark: createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: '#d32f2f', 
      },
      secondary: {
        main: '#e57373',
      },
      background: {
        default: '#121212',
        paper: '#1e1e1e',
      },
      text: {
        primary: '#ffffff',
        secondary: '#bbbbbb',
      },
      error: {
        main: '#FF0000'
      },
    },
  }),
};

export const useTheme = () => useContext(ThemeContext);

export const useThemeColor = () => {
  const { theme } = useContext(ThemeContext);
  return theme;
};
