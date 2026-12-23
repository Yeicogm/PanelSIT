import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { htmlInputProps } from './testId';

export interface ColorFieldProps {
  label: string;
  value: string;
  swatches?: string[];
  testId?: string;
  onChange: (value: string) => void;
}

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function ColorField({ label, value, swatches, testId, onChange }: ColorFieldProps) {
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value);
  }

  const commit = () => {
    const candidate = text.trim().startsWith('#') ? text.trim() : '#' + text.trim();
    if (HEX_PATTERN.test(candidate)) {
      const normalized = candidate.toLowerCase();
      setText(normalized);
      if (normalized !== value) {
        onChange(normalized);
      }
      return;
    }
    setText(value);
  };

  return (
    <Box>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mb: 0.75,
          fontSize: 11,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          color: 'text.secondary'
        }}
      >
        {label}
      </Typography>
      {swatches && swatches.length > 0 && (
        <Stack direction="row" spacing={0.75} sx={{ mb: 1, flexWrap: 'wrap', rowGap: 0.75 }}>
          {swatches.map((swatch) => {
            const active = swatch.toLowerCase() === value.toLowerCase();
            return (
              <Box
                key={swatch}
                component="button"
                type="button"
                aria-label={'Usar el color ' + swatch}
                onClick={() => onChange(swatch.toLowerCase())}
                data-testid={testId ? testId + '-swatch-' + swatch.replace('#', '') : undefined}
                sx={{
                  width: 24,
                  height: 24,
                  p: 0,
                  cursor: 'pointer',
                  background: swatch,
                  border: '1px solid rgba(20,24,28,.35)',
                  borderRadius: 0,
                  transform: active ? 'translateY(-3px)' : 'none',
                  boxShadow: active ? '0 3px 7px rgba(20,24,28,.3)' : 'none',
                  transition: 'transform .18s cubic-bezier(.2,.8,.3,1), box-shadow .18s cubic-bezier(.2,.8,.3,1)'
                }}
              />
            );
          })}
        </Stack>
      )}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Box
          component="input"
          type="color"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase())}
          {...htmlInputProps(testId ? testId + '-picker' : undefined)}
          sx={{
            width: 26,
            height: 24,
            p: 0,
            border: '1px solid rgba(20,24,28,.35)',
            borderRadius: 0,
            background: 'none',
            cursor: 'pointer'
          }}
        />
        <Box
          component="input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commit();
              (event.target as HTMLInputElement).blur();
            }
          }}
          {...htmlInputProps(testId ? testId + '-text' : undefined)}
          sx={{
            width: 92,
            border: 0,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'transparent',
            color: 'text.primary',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 13,
            py: 0.25,
            '&:focus': { outline: 'none', borderColor: 'primary.main' }
          }}
        />
      </Stack>
    </Box>
  );
}
