import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { COLORS } from '../../lib/theme/colors';
import type { ColorScheme } from '../../lib/theme/colors';

interface ThemeContextType {
  colors: (typeof COLORS)[ColorScheme];
  scheme: ColorScheme;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: COLORS.light,
  scheme: 'light',
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [scheme, setScheme] = useState<ColorScheme>(
    systemScheme === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    if (systemScheme === 'dark' || systemScheme === 'light') {
      setScheme(systemScheme);
    }
  }, [systemScheme]);

  const toggle = () => {
    setScheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ colors: COLORS[scheme], scheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
