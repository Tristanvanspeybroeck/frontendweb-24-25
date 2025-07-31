import { createTheme } from '@mui/material';
import { useContext } from 'react';
import { ThemeContext } from './Theme.context';

export const themes = {
    light: createTheme({
        palette: {
            mode: 'light',
            primary: {
                main: '#1976d2', // Blauw
            },
            secondary: {
                main: '#f50057', // Neon roze
            },
            background: {
                default: '#ffffff',
                paper: '#f5f5f5',
            },
            text: {
                primary: '#000000',
                secondary: '#555555',
            },
        },
    }),

    dark: createTheme({
        palette: {
            mode: 'dark',
            primary: {
                main: '#90caf9', // Lichter blauw voor dark mode
            },
            secondary: {
                main: '#ff4081', // Fel roze voor dark mode
            },
            background: {
                default: '#121212',
                paper: '#1e1e1e',
            },
            text: {
                primary: '#ffffff',
                secondary: '#bbbbbb',
            },
        },
    }),
};


export const useTheme = () => useContext(ThemeContext);

export const useThemeColor = () => {
    const {theme} = useContext(ThemeContext);
    return theme;
};