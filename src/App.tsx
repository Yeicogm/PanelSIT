import { useMemo } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { ProjectProvider } from './state/ProjectContext';
import { buildTheme } from './theme';
import { Workspace } from './ui/Workspace';

export default function App() {
  const theme = useMemo(() => buildTheme(), []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ProjectProvider>
        <Workspace />
      </ProjectProvider>
    </ThemeProvider>
  );
}
