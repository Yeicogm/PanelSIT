import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

export function buildTheme(mode: ThemeMode): Theme {
  return createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#38bdf8' : '#0369a1' },
      secondary: { main: mode === 'dark' ? '#f472b6' : '#be185d' },
      background: {
        default: mode === 'dark' ? '#0b1120' : '#eef2f7',
        paper: mode === 'dark' ? '#111827' : '#ffffff'
      }
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      fontSize: 14
    },
    components: {
      MuiToolbar: {
        defaultProps: { disableGutters: false, variant: 'dense' }
      }
    }
  });
}
