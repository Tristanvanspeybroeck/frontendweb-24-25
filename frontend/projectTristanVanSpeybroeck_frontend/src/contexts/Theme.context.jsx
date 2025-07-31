import { createContext, useState, useCallback, useMemo } from 'react';
import { themes } from './Theme';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(
        sessionStorage.getItem('themeMode') === 'light' ? themes.light : themes.dark,
    );

    const toggleTheme = useCallback(() => {
        const newTheme = theme === themes.dark ? themes.light : themes.dark;
        setTheme(newTheme);
        sessionStorage.setItem('themeMode', newTheme === themes.dark ? 'dark' : 'light');
    }, [theme]);

    const value = useMemo(() => ({
        theme,
        toggleTheme,
        mode: theme === themes.dark ? 'dark' : 'light',
    }), [theme, toggleTheme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};