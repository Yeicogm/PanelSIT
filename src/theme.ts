import { createTheme, type Theme } from '@mui/material/styles';

export const INK = '#14181c';
export const CARTULINA = '#f4f1ea';
export const BOARD = '#e9e5dc';
export const TEAL = '#0090b1';
export const PAPER_TEAL = '#c9edf5';
export const TEAL_TEXT = '#00718f';
export const HAIRLINE = '#d5cfc2';
export const INK_SOFT = '#6f6a5f';

export const MONO = "'IBM Plex Mono', ui-monospace, monospace";

export const ENTITY_INKS = [TEAL, INK, CARTULINA, '#ffffff', PAPER_TEAL];

export function buildTheme(): Theme {
  return createTheme({
    palette: {
      mode: 'light',
      primary: { main: TEAL, contrastText: INK },
      background: {
        default: PAPER_TEAL,
        paper: '#ffffff'
      },
      divider: HAIRLINE,
      text: {
        primary: INK,
        secondary: INK_SOFT,
        disabled: 'rgba(20,24,28,.58)'
      }
    },
    shape: { borderRadius: 3 },
    typography: {
      fontFamily: "'Archivo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      fontSize: 13
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 500,
            letterSpacing: '.01em',
            '&.Mui-disabled': {
              color: 'rgba(20,24,28,.58)'
            }
          }
        }
      },
      MuiIconButton: {
        styleOverrides: { root: { borderRadius: 2 } }
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } }
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider'
          }
        }
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 2 } }
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { borderRadius: 2 } }
      }
    }
  });
}
