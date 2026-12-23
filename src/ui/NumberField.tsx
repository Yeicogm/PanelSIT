import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { htmlInputProps } from './testId';

export interface NumberFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  testId?: string;
  onCommit: (value: number) => void;
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  disabled,
  testId,
  onCommit
}: NumberFieldProps) {
  const [text, setText] = useState(String(value));
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(String(value));
  }

  const commit = () => {
    const parsed = Number(text);
    if (!Number.isFinite(parsed)) {
      setText(String(value));
      return;
    }
    let next = Math.round(parsed);
    if (min !== undefined) {
      next = Math.max(min, next);
    }
    if (max !== undefined) {
      next = Math.min(max, next);
    }
    setText(String(next));
    if (next !== value) {
      onCommit(next);
    }
  };

  return (
    <Box sx={{ minWidth: 96 }}>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mb: 0.25,
          fontSize: 10,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          color: 'text.secondary'
        }}
      >
        {label}
      </Typography>
      <Box
        component="input"
        type="number"
        value={text}
        disabled={disabled}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            commit();
            (event.target as HTMLInputElement).blur();
          }
        }}
        {...htmlInputProps(testId)}
        min={min}
        max={max}
        step={step}
        sx={{
          width: '100%',
          border: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'transparent',
          color: 'text.primary',
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 14,
          textAlign: 'right',
          py: 0.25,
          '&:focus': { outline: 'none', borderColor: 'primary.main' }
        }}
      />
    </Box>
  );
}
