import { useMemo, useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ProjectProvider } from './state/ProjectContext';
import { buildTheme, type ThemeMode } from './theme';
import { Workspace } from './ui/Workspace';

export default function App() {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [mode] = useState<ThemeMode>(() => (prefersDark ? 'dark' : 'light'));
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ProjectProvider>
        <Workspace />
      </ProjectProvider>
    </ThemeProvider>
  );
}
