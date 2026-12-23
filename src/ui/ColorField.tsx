import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { htmlInputProps } from './testId';

export interface ColorFieldProps {
  label: string;
  value: string;
  testId?: string;
  onChange: (value: string) => void;
}

const HEX_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function ColorField({ label, value, testId, onChange }: ColorFieldProps) {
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
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase())}
          {...htmlInputProps(testId ? testId + '-picker' : undefined)}
          style={{
            width: 44,
            height: 34,
            padding: 0,
            border: '1px solid rgba(128,128,128,0.45)',
            borderRadius: 8,
            background: 'none',
            cursor: 'pointer'
          }}
        />
        <TextField
          size="small"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commit();
              (event.target as HTMLInputElement).blur();
            }
          }}
          slotProps={{ htmlInput: htmlInputProps(testId ? testId + '-text' : undefined) }}
          sx={{ width: 108 }}
        />
      </Stack>
    </Box>
  );
}
