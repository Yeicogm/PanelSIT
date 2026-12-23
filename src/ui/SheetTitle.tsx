import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export interface SheetTitleProps {
  children: ReactNode;
  code?: string;
}

export function SheetTitle({ children, code }: SheetTitleProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1.25 }}>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '.16em',
          textTransform: 'uppercase',
          color: 'text.secondary'
        }}
      >
        {children}
      </Typography>
      {code && (
        <Typography
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 10,
            letterSpacing: '.06em',
            color: 'text.secondary',
            opacity: 0.75
          }}
        >
          {code}
        </Typography>
      )}
    </Box>
  );
}
